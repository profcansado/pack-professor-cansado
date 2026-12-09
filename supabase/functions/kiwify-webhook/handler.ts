// ============================================================
// Pack Professor Cansado — webhook da Kiwify (lógica pura)
// ------------------------------------------------------------
// Sem imports externos e sem APIs do Deno: só Web Crypto e
// fetch (presentes no Deno e no Node 18+). Por isso este arquivo
// pode ser testado em Node com `node tools/test-login.js`.
// O invólucro Deno fica em index.ts.
// ------------------------------------------------------------
// Contrato da Kiwify (docs.kiwify.com.br — "Receber e validar
// webhooks"): POST JSON + ?signature=HMAC-SHA1(corpo cru,
// chave = token do webhook), hex minúsculo. Resposta 2xx confirma.
// Eventos usados: order_approved (paid), order_refunded
// (refunded), chargeback (chargedback). Idempotência por
// order_id + webhook_event_type.
// ============================================================

export type Env = {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_ANON_KEY: string;
  KIWIFY_WEBHOOK_TOKEN: string;
  PACK_PRODUCT_ID: string;
};

export type FetchFn = (input: string, init?: Record<string, unknown>) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
  text: () => Promise<string>;
}>;

type Deps = { env: Env; fetch: FetchFn };

const BAN_DURATION = "87600h"; // ~10 anos = bloqueio "permanente" até nova compra.

function hex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Comparação em tempo constante (evita ataque de temporização).
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// HMAC-SHA1 do corpo cru com o token do webhook.
export async function verifySignature(
  token: string,
  rawBody: string,
  signature: string | null,
): Promise<boolean> {
  if (!token || !signature) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(token),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  return timingSafeEqual(hex(mac), signature.toLowerCase());
}

export function randomPassword(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".charAt(b % 62))
    .join("");
}

type KiwifyPayload = {
  order_id?: string;
  order_status?: string;
  webhook_event_type?: string;
  payment_method?: string;
  approved_date?: string | null;
  refunded_at?: string | null;
  Product?: { product_id?: string; product_name?: string };
  Customer?: { full_name?: string; email?: string; mobile?: string; CPF?: string };
  Commissions?: { charge_amount?: number };
};

// ---- Supabase via REST (sem SDK: só fetch) ----

function sbHeaders(env: Env): Record<string, string> {
  return {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
    "Content-Type": "application/json",
  };
}

async function rest(deps: Deps, path: string, init: Record<string, unknown>): Promise<{ ok: boolean; status: number; data: unknown }> {
  const res = await deps.fetch(deps.env.SUPABASE_URL.replace(/\/$/, "") + path, {
    ...init,
    headers: { ...sbHeaders(deps.env), ...((init.headers as Record<string, string>) || {}) },
  });
  let data: unknown = null;
  try { data = await res.json(); } catch (_e) { /* corpo vazio */ }
  return { ok: res.ok, status: res.status, data };
}

// GET único: devolve o primeiro registro ou null.
async function restOne(deps: Deps, path: string): Promise<Record<string, unknown> | null> {
  const r = await rest(deps, path, { method: "GET" });
  if (!r.ok || !Array.isArray(r.data) || r.data.length === 0) return null;
  return r.data[0] as Record<string, unknown>;
}

async function eventAlreadySeen(deps: Deps, orderId: string, eventType: string): Promise<boolean> {
  const row = await restOne(
    deps,
    "/rest/v1/webhook_events?select=order_id&order_id=eq." + encodeURIComponent(orderId) +
      "&webhook_event_type=eq." + encodeURIComponent(eventType),
  );
  return row !== null;
}

async function markEventSeen(deps: Deps, orderId: string, eventType: string): Promise<void> {
  await rest(deps, "/rest/v1/webhook_events", {
    method: "POST",
    headers: { Prefer: "resolution=ignore-duplicates" },
    body: JSON.stringify({ order_id: orderId, webhook_event_type: eventType }),
  });
}

async function findAuthUserByEmail(deps: Deps, email: string): Promise<string | null> {
  // 1) Via buyers (caminho normal: guardamos o auth_user_id na criação).
  const buyer = await restOne(
    deps,
    "/rest/v1/buyers?select=auth_user_id&email=eq." + encodeURIComponent(email),
  );
  if (buyer && typeof buyer.auth_user_id === "string" && buyer.auth_user_id) {
    return buyer.auth_user_id as string;
  }
  // 2) Fallback: lista usuários do Auth e filtra (poucos usuários no começo).
  const r = await rest(deps, "/auth/v1/admin/users?page=1&per_page=1000", { method: "GET" });
  const users = (r.data as { users?: Array<{ id: string; email?: string }> } | null)?.users || [];
  const found = users.find((u) => (u.email || "").toLowerCase() === email.toLowerCase());
  return found ? found.id : null;
}

async function createAuthUser(deps: Deps, email: string, fullName: string): Promise<string | null> {
  const r = await rest(deps, "/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email,
      password: randomPassword(),
      email_confirm: true,
      user_metadata: { full_name: fullName },
    }),
  });
  const user = r.data as { id?: string } | null;
  return user && typeof user.id === "string" ? user.id : null;
}

async function setUserBan(deps: Deps, userId: string, banned: boolean): Promise<boolean> {
  const r = await rest(deps, "/auth/v1/admin/users/" + encodeURIComponent(userId), {
    method: "PUT",
    body: JSON.stringify({ ban_duration: banned ? BAN_DURATION : "none" }),
  });
  return r.ok;
}

async function upsertBuyer(
  deps: Deps,
  fields: Record<string, unknown>,
): Promise<void> {
  await rest(deps, "/rest/v1/buyers?on_conflict=email", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(fields),
  });
}

async function upsertOrder(deps: Deps, p: KiwifyPayload): Promise<void> {
  await rest(deps, "/rest/v1/orders?on_conflict=order_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({
      order_id: p.order_id,
      buyer_email: (p.Customer?.email || "").toLowerCase(),
      order_status: p.order_status || null,
      product_id: p.Product?.product_id || null,
      product_name: p.Product?.product_name || null,
      amount_cents: p.Commissions?.charge_amount ?? null,
      payment_method: p.payment_method || null,
      approved_at: p.approved_date || null,
      refunded_at: p.refunded_at || null,
      raw: p,
    }),
  });
}

// ---- Roteamento de eventos ----

export async function handleEvent(deps: Deps, p: KiwifyPayload): Promise<{ status: number; body: Record<string, unknown> }> {
  const eventType = p.webhook_event_type || "";
  const orderId = p.order_id || "";
  if (!orderId || !eventType) return { status: 400, body: { error: "payload sem order_id ou webhook_event_type" } };

  // Filtro de produto (quando configurado): order bumps são produtos
  // separados e não dão acesso à plataforma.
  if (deps.env.PACK_PRODUCT_ID && p.Product?.product_id && p.Product.product_id !== deps.env.PACK_PRODUCT_ID) {
    return { status: 200, body: { ok: true, ignored: "outro produto" } };
  }

  // Idempotência: reenvio da Kiwify não executa duas vezes.
  if (await eventAlreadySeen(deps, orderId, eventType)) {
    return { status: 200, body: { ok: true, deduped: true } };
  }
  await markEventSeen(deps, orderId, eventType);

  const email = (p.Customer?.email || "").trim().toLowerCase();
  const name = (p.Customer?.full_name || "").trim();

  // Eventos que só registramos (sem efeito no acesso).
  if (eventType === "order_rejected" || eventType.startsWith("subscription_") ||
      eventType === "billet_created" || eventType === "pix_created") {
    if (email) await upsertOrder(deps, p);
    return { status: 200, body: { ok: true, ignored: eventType } };
  }

  if (eventType === "order_approved" && p.order_status === "paid") {
    if (!email) return { status: 200, body: { ok: true, ignored: "sem e-mail" } };
    await upsertOrder(deps, p);
    let userId = await findAuthUserByEmail(deps, email);
    if (!userId) {
      userId = await createAuthUser(deps, email, name);
      if (!userId) return { status: 500, body: { error: "não consegui criar o usuário Auth" } };
    } else {
      // Recompra após reembolso: desbane e reativa.
      await setUserBan(deps, userId, false);
    }
    await upsertBuyer(deps, {
      email,
      full_name: name || undefined,
      auth_user_id: userId,
      status: "active",
      product_id: p.Product?.product_id || null,
      last_order_id: orderId,
      revoked_at: null,
    });
    return { status: 200, body: { ok: true, action: "granted", email } };
  }

  if ((eventType === "order_refunded" && p.order_status === "refunded") ||
      (eventType === "chargeback" && p.order_status === "chargedback")) {
    if (!email) return { status: 200, body: { ok: true, ignored: "sem e-mail" } };
    await upsertOrder(deps, p);
    const userId = await findAuthUserByEmail(deps, email);
    if (userId) await setUserBan(deps, userId, true);
    await upsertBuyer(deps, {
      email,
      full_name: name || undefined,
      auth_user_id: userId || undefined,
      status: "revoked",
      product_id: p.Product?.product_id || null,
      last_order_id: orderId,
      revoked_at: new Date().toISOString(),
    });
    return { status: 200, body: { ok: true, action: "revoked", email } };
  }

  return { status: 200, body: { ok: true, ignored: "evento não tratado: " + eventType } };
}

// ---- Entrada HTTP ----

export async function handleKiwifyWebhook(req: Request, deps: Deps): Promise<Response> {
  const json = (obj: unknown, status: number): Response =>
    new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
  try {
    const url = new URL(req.url);
    const signature = url.searchParams.get("signature");
    const rawBody = await req.text();
    if (!(await verifySignature(deps.env.KIWIFY_WEBHOOK_TOKEN, rawBody, signature))) {
      return json({ error: "assinatura inválida" }, 401);
    }
    let payload: KiwifyPayload;
    try {
      payload = JSON.parse(rawBody) as KiwifyPayload;
    } catch (_e) {
      return json({ error: "corpo não é JSON" }, 400);
    }
    const out = await handleEvent(deps, payload);
    return json(out.body, out.status);
  } catch (e) {
    return json({ error: "erro interno", detail: String(e) }, 500);
  }
}
