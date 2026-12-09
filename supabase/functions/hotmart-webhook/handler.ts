// ============================================================
// Pack Professor Cansado — webhook da Hotmart (lógica pura)
// ------------------------------------------------------------
// Sem imports externos e sem APIs do Deno: só Web Crypto e
// fetch (presentes no Deno e no Node 18+). Por isso este arquivo
// pode ser testado em Node com `node tools/test-hotmart-webhook.js`.
// O invólucro Deno fica em index.ts.
// ------------------------------------------------------------
// Contrato da Hotmart (webhook 2.0.0 — developers.hotmart.com,
// "Webhook / Request events", e guias de integração):
// POST JSON { id, creation_date, event, version, data: {
//   product: { id, ucode, name },
//   buyer: { name, first_name, email },
//   purchase: { transaction, status, approved_date,
//     payment: { type }, price: { value, currency_value },
//     full_price: { value, currency_value },
//     offer: { code, name },
//     order_bump: { is_order_bump, parent_purchase_transaction } } } }
// Eventos usados: PURCHASE_APPROVED e PURCHASE_COMPLETE
// (concedem acesso), PURCHASE_REFUNDED, PURCHASE_CHARGEBACK e
// PURCHASE_CANCELED (revogam). Idempotência por transaction +
// evento, na mesma tabela webhook_events da Kiwify (order_id com
// o prefixo "hotmart:", para não colidir com pedidos da Kiwify).
//
// VALIDAÇÃO — CORREÇÃO IMPORTANTE: a Hotmart NÃO assina o corpo
// com HMAC. Ela envia o token da conta ("hottok") no header
// X-HOTMART-HOTTOK de cada envio, e recomenda conferir esse
// token antes de processar. A checagem aqui é a comparação do
// header com o segredo HOTMART_WEBHOOK_TOKEN, em tempo constante.
// Como fallback, aceitamos também o campo `hottok` no corpo
// (formato 1.0.0, que o envia no payload). Sem token configurado
// no ambiente, nada é processado (falha fechada → 401).
// O hottok é emitido pela Hotmart (aba Authentication do webhook)
// e copiado para o segredo — ele não é inventado por nós.
// ============================================================

export type Env = {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_ANON_KEY: string;
  HOTMART_WEBHOOK_TOKEN: string;
  HOTMART_PRODUCT_ID: string;
};

export type FetchFn = (input: string, init?: Record<string, unknown>) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
  text: () => Promise<string>;
}>;

type Deps = { env: Env; fetch: FetchFn };

const BAN_DURATION = "87600h"; // ~10 anos = bloqueio "permanente" até nova compra.

// Comparação em tempo constante (evita ataque de temporização).
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Valida o hottok: header X-HOTMART-HOTTOK (2.0.0) ou campo
// `hottok` no corpo (1.0.0). Sem segredo configurado, recusa tudo.
export function verifyHottok(
  token: string,
  headerHottok: string | null,
  bodyHottok: unknown,
): boolean {
  if (!token) return false;
  if (headerHottok && timingSafeEqual(headerHottok, token)) return true;
  if (typeof bodyHottok === "string" && bodyHottok && timingSafeEqual(bodyHottok, token)) return true;
  return false;
}

export function randomPassword(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".charAt(b % 62))
    .join("");
}

type HotmartPayload = {
  id?: string;
  creation_date?: number;
  event?: string;
  version?: string;
  hottok?: string;
  data?: {
    product?: { id?: number | string; ucode?: string; name?: string };
    buyer?: { name?: string; first_name?: string; email?: string };
    purchase?: {
      transaction?: string;
      status?: string;
      approved_date?: string;
      payment?: { type?: string };
      price?: { value?: number; currency_value?: string };
      full_price?: { value?: number; currency_value?: string };
      offer?: { code?: string; name?: string };
      order_bump?: { is_order_bump?: boolean; parent_purchase_transaction?: string };
    };
  };
};

// ---- Supabase via REST (sem SDK: só fetch) ----
// (Cópia intencional dos helpers da kiwify-webhook: cada Edge
// Function é publicada sozinha e não pode importar da outra.)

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

// Normaliza o payload 2.0.0 para o formato da tabela `orders`
// (mesmas colunas usadas pela Kiwify).
function orderRow(p: HotmartPayload, orderId: string, refundedAt: string | null = null): Record<string, unknown> {
  const d = p.data || {};
  const purchase = d.purchase || {};
  // Hotmart manda decimal (37.0 = R$ 37,00); a tabela guarda centavos.
  const total = purchase.full_price?.value ?? purchase.price?.value ?? null;
  const amountCents = typeof total === "number" ? Math.round(total * 100) : null;
  return {
    order_id: orderId,
    buyer_email: (d.buyer?.email || "").toLowerCase(),
    order_status: purchase.status || null,
    product_id: d.product?.id != null ? String(d.product.id) : null,
    product_name: d.product?.name || null,
    amount_cents: amountCents,
    payment_method: purchase.payment?.type || null,
    approved_at: purchase.approved_date || null,
    refunded_at: refundedAt,
    raw: p,
  };
}

async function upsertOrder(deps: Deps, p: HotmartPayload, orderId: string, refundedAt: string | null = null): Promise<void> {
  await rest(deps, "/rest/v1/orders?on_conflict=order_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(orderRow(p, orderId, refundedAt)),
  });
}

// ---- Roteamento de eventos ----

const GRANT_EVENTS = ["PURCHASE_APPROVED", "PURCHASE_COMPLETE"];
const REVOKE_EVENTS = ["PURCHASE_REFUNDED", "PURCHASE_CHARGEBACK", "PURCHASE_CANCELED"];

export async function handleEvent(deps: Deps, p: HotmartPayload): Promise<{ status: number; body: Record<string, unknown> }> {
  const eventType = p.event || "";
  const transaction = p.data?.purchase?.transaction || "";
  if (!transaction || !eventType) return { status: 400, body: { error: "payload sem transaction ou event" } };
  const orderId = "hotmart:" + transaction;

  // Filtro de produto (quando configurado): order bumps são
  // produtos separados na Hotmart e não dão acesso à plataforma.
  const productId = p.data?.product?.id != null ? String(p.data.product.id) : "";
  if (deps.env.HOTMART_PRODUCT_ID && productId && productId !== deps.env.HOTMART_PRODUCT_ID) {
    return { status: 200, body: { ok: true, ignored: "outro produto" } };
  }

  // Idempotência: reenvio da Hotmart não executa duas vezes.
  if (await eventAlreadySeen(deps, orderId, eventType)) {
    return { status: 200, body: { ok: true, deduped: true } };
  }
  await markEventSeen(deps, orderId, eventType);

  const email = (p.data?.buyer?.email || "").trim().toLowerCase();
  const name = (p.data?.buyer?.name || "").trim();
  const status = (p.data?.purchase?.status || "").toUpperCase();

  // Eventos que só registramos (sem efeito no acesso): boleto/Pix
  // aguardando pagamento, protesto, expiração, atraso e qualquer
  // outro evento que não mude o acesso.
  if (!GRANT_EVENTS.includes(eventType) && !REVOKE_EVENTS.includes(eventType)) {
    if (email) await upsertOrder(deps, p, orderId);
    return { status: 200, body: { ok: true, ignored: eventType } };
  }

  if (GRANT_EVENTS.includes(eventType)) {
    // Na concessão, o erro perigoso é liberar quem não pagou:
    // PURCHASE_APPROVED exige status APPROVED (quando informado).
    // PURCHASE_COMPLETE é a mesma venda já paga (se o APPROVED se
    // perdeu no caminho, o COMPLETE recupera o acesso).
    if (eventType === "PURCHASE_APPROVED" && status && status !== "APPROVED") {
      return { status: 200, body: { ok: true, ignored: "status não aprovado: " + status } };
    }
    if (!email) return { status: 200, body: { ok: true, ignored: "sem e-mail" } };
    await upsertOrder(deps, p, orderId);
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
      product_id: productId || null,
      last_order_id: orderId,
      revoked_at: null,
    });
    return { status: 200, body: { ok: true, action: "granted", email } };
  }

  // REVOKE_EVENTS: na revogação, o erro perigoso é NÃO bloquear
  // quem foi reembolsado — por isso roteamos pelo nome do evento,
  // sem exigir um status exato no payload.
  if (!email) return { status: 200, body: { ok: true, ignored: "sem e-mail" } };
  // Data do reembolso/chargeback: creation_date do evento (ms).
  const refundedAt = new Date(p.creation_date || Date.now()).toISOString();
  await upsertOrder(deps, p, orderId, refundedAt);
  const userId = await findAuthUserByEmail(deps, email);
  if (userId) await setUserBan(deps, userId, true);
  // PURCHASE_CANCELED: uma compra aprovada e depois cancelada
  // perde o acesso; uma compra cancelada antes de pagar nunca
  // teve acesso — revogar não muda nada, e a recompra reativa.
  await upsertBuyer(deps, {
    email,
    full_name: name || undefined,
    auth_user_id: userId || undefined,
    status: "revoked",
    product_id: productId || null,
    last_order_id: orderId,
    revoked_at: new Date().toISOString(),
  });
  return { status: 200, body: { ok: true, action: "revoked", email } };
}

// ---- Entrada HTTP ----

export async function handleHotmartWebhook(req: Request, deps: Deps): Promise<Response> {
  const json = (obj: unknown, status: number): Response =>
    new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
  try {
    let payload: HotmartPayload;
    try {
      payload = JSON.parse(await req.text()) as HotmartPayload;
    } catch (_e) {
      return json({ error: "corpo não é JSON" }, 400);
    }
    // A Hotmart não assina o corpo: a validação é o hottok.
    const headerHottok = req.headers.get("X-HOTMART-HOTTOK");
    if (!verifyHottok(deps.env.HOTMART_WEBHOOK_TOKEN, headerHottok, payload.hottok)) {
      return json({ error: "hottok inválido" }, 401);
    }
    const out = await handleEvent(deps, payload);
    return json(out.body, out.status);
  } catch (e) {
    return json({ error: "erro interno", detail: String(e) }, 500);
  }
}
