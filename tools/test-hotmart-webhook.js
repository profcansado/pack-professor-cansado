// ============================================================
// Pack Professor Cansado — testes do webhook da Hotmart.
// Roda com:  node tools/test-hotmart-webhook.js
// Sem dependências: usa o crypto nativo do Node e importa o
// handler TypeScript direto (Node 22.6+ remove os tipos).
// Não toca em rede nem em serviços reais: o Supabase é um
// fake em memória, no mesmo padrão de tools/test-login.js.
// ============================================================
"use strict";

const assert = require("node:assert/strict");

let pass = 0;
let fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log(" PASS  " + name + (extra ? " — " + extra : "")); }
  else { fail++; console.log(" FAIL  " + name + (extra ? " — " + extra : "")); }
}

// ---------- fake do Supabase (REST em memória) ----------
function makeSupabaseFake() {
  const db = {
    buyers: new Map(), // email -> row
    orders: new Map(), // order_id -> row
    events: new Set(), // order_id + "|" + event
    authUsers: [], // { id, email, banned }
  };
  let nextUser = 1;
  const calls = [];
  function res(status, data) {
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => data,
      text: async () => (typeof data === "string" ? data : JSON.stringify(data)),
    };
  }
  async function fetch(input, init = {}) {
    const url = new URL(input, "https://fake.supabase.co");
    const method = (init.method || "GET").toUpperCase();
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ method, path: url.pathname + url.search });
    const q = url.searchParams;

    // PostgREST: webhook_events
    if (url.pathname === "/rest/v1/webhook_events") {
      if (method === "GET") {
        const key = q.get("order_id").replace(/^eq\./, "") + "|" + q.get("webhook_event_type").replace(/^eq\./, "");
        return res(200, db.events.has(key) ? [{ order_id: q.get("order_id").replace(/^eq\./, "") }] : []);
      }
      if (method === "POST") { db.events.add(body.order_id + "|" + body.webhook_event_type); return res(201, {}); }
    }
    // PostgREST: buyers
    if (url.pathname === "/rest/v1/buyers") {
      if (method === "GET") {
        const email = (q.get("email") || "").replace(/^eq\./, "");
        const row = db.buyers.get(decodeURIComponent(email));
        return res(200, row ? [row] : []);
      }
      if (method === "POST") {
        const prev = db.buyers.get(body.email) || {};
        db.buyers.set(body.email, { ...prev, ...body });
        return res(201, {});
      }
    }
    // PostgREST: orders
    if (url.pathname === "/rest/v1/orders" && method === "POST") {
      db.orders.set(body.order_id, body);
      return res(201, {});
    }
    // Auth Admin: criar usuário
    if (url.pathname === "/auth/v1/admin/users" && method === "POST") {
      const id = "user-" + nextUser++;
      db.authUsers.push({ id, email: body.email, banned: false });
      return res(200, { id, email: body.email });
    }
    // Auth Admin: listar usuários
    if (url.pathname === "/auth/v1/admin/users" && method === "GET") {
      return res(200, { users: db.authUsers.map((u) => ({ id: u.id, email: u.email })) });
    }
    // Auth Admin: banir/desbanir
    const ban = url.pathname.match(/^\/auth\/v1\/admin\/users\/(.+)$/);
    if (ban && method === "PUT") {
      const u = db.authUsers.find((x) => x.id === decodeURIComponent(ban[1]));
      if (!u) return res(404, { msg: "User not found" });
      u.banned = body.ban_duration !== "none";
      return res(200, { id: u.id });
    }
    return res(404, { msg: "rota não mapeada no fake: " + method + " " + url.pathname });
  }
  return { db, calls, fetch };
}

const HOTTOK = "hottok-de-teste";
const PRODUCT_ID = "9183223";
const ENV = {
  SUPABASE_URL: "https://fake.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-fake",
  SUPABASE_ANON_KEY: "anon-fake",
  HOTMART_WEBHOOK_TOKEN: HOTTOK,
  HOTMART_PRODUCT_ID: PRODUCT_ID,
};

// Payload 2.0.0 realista (campos confirmados na doc oficial).
function hotmartPayload(overrides = {}) {
  const base = {
    id: "evt-1",
    creation_date: 1795800000000,
    event: "PURCHASE_APPROVED",
    version: "2.0.0",
    data: {
      product: { id: 9183223, ucode: "X1Y2Z3", name: "Pack Professor Cansado" },
      buyer: { name: "Maria Professora", first_name: "Maria", email: "maria@exemplo.com" },
      purchase: {
        transaction: "HP02316330308193",
        status: "APPROVED",
        approved_date: "2026-12-09T02:00:00.000-03:00",
        payment: { type: "PIX" },
        price: { value: 37.0, currency_value: "BRL" },
        full_price: { value: 37.0, currency_value: "BRL" },
        offer: { code: "xirzgpho", name: "Oferta principal" },
        order_bump: { is_order_bump: false, parent_purchase_transaction: "HP02316330308193" },
      },
    },
  };
  // Merge raso no topo + merge de data/purchase quando informados.
  const out = { ...base, ...overrides };
  if (overrides.data) {
    out.data = { ...base.data, ...overrides.data };
    if (overrides.data.purchase) out.data.purchase = { ...base.data.purchase, ...overrides.data.purchase };
    if (overrides.data.product) out.data.product = { ...base.data.product, ...overrides.data.product };
    if (overrides.data.buyer) out.data.buyer = { ...base.data.buyer, ...overrides.data.buyer };
  }
  return out;
}

async function callWebhook(handler, fake, payload, opts = {}) {
  const rawBody = typeof payload === "string" ? payload : JSON.stringify(payload);
  const headers = { "Content-Type": "application/json" };
  if (opts.hottok !== false) headers["X-HOTMART-HOTTOK"] = opts.hottok || HOTTOK;
  const req = new Request("https://fake.supabase.co/functions/v1/hotmart-webhook", {
    method: "POST",
    headers,
    body: rawBody,
  });
  const res = await handler.handleHotmartWebhook(req, { env: opts.env || ENV, fetch: fake.fetch });
  let body = null;
  try { body = JSON.parse(await res.text()); } catch (_e) { /* sem corpo */ }
  return { status: res.status, body };
}

async function main() {
  const handler = await import("../supabase/functions/hotmart-webhook/handler.ts");

  // ---- 1. Validação do hottok ----
  const fake0 = makeSupabaseFake();
  let r = await callWebhook(handler, fake0, hotmartPayload(), { hottok: "token-errado" });
  check("hottok errado: 401", r.status === 401, JSON.stringify(r.body));
  r = await callWebhook(handler, fake0, hotmartPayload(), { hottok: false });
  check("hottok ausente: 401", r.status === 401);
  r = await callWebhook(handler, fake0, hotmartPayload(), { hottok: HOTTOK });
  check("hottok válido no header: 200 + granted", r.status === 200 && r.body.action === "granted", JSON.stringify(r.body));
  check("sem segredo no ambiente: 401 mesmo com header certo",
    (await callWebhook(handler, fake0, hotmartPayload({ id: "evt-x" }),
      { env: { ...ENV, HOTMART_WEBHOOK_TOKEN: "" } })).status === 401);
  // Fallback 1.0.0: hottok no corpo, sem header.
  const fake0b = makeSupabaseFake();
  r = await callWebhook(handler, fake0b, { ...hotmartPayload(), hottok: HOTTOK }, { hottok: false });
  check("hottok no corpo (fallback 1.0.0): 200 + granted", r.status === 200 && r.body.action === "granted", JSON.stringify(r.body));

  // ---- 2. Compra aprovada cria conta e ativa comprador ----
  const fake = makeSupabaseFake();
  r = await callWebhook(handler, fake, hotmartPayload());
  check("approve: 200 + granted", r.status === 200 && r.body.action === "granted", JSON.stringify(r.body));
  check("approve: comprador ativo", fake.db.buyers.get("maria@exemplo.com")?.status === "active");
  check("approve: usuário Auth criado", fake.db.authUsers.length === 1 && fake.db.authUsers[0].email === "maria@exemplo.com");
  const order = fake.db.orders.get("hotmart:HP02316330308193");
  check("approve: pedido gravado com prefixo hotmart:", !!order && order.order_status === "APPROVED");
  check("approve: valor decimal vira centavos (37.0 -> 3700)", order?.amount_cents === 3700, "amount_cents=" + order?.amount_cents);
  check("approve: pagamento registrado", order?.payment_method === "PIX");

  // ---- 3. Reenvio duplicado: idempotente ----
  r = await callWebhook(handler, fake, hotmartPayload());
  check("approve duplicado: deduped, sem 2º usuário", r.status === 200 && r.body.deduped === true && fake.db.authUsers.length === 1);

  // ---- 4. Reembolso revoga + bane ----
  r = await callWebhook(handler, fake, hotmartPayload({
    id: "evt-2",
    event: "PURCHASE_REFUNDED",
    data: { purchase: { status: "REFUNDED" } },
  }));
  check("refund: 200 + revoked", r.status === 200 && r.body.action === "revoked", JSON.stringify(r.body));
  check("refund: comprador revogado", fake.db.buyers.get("maria@exemplo.com")?.status === "revoked");
  check("refund: usuário banido", fake.db.authUsers[0].banned === true);
  check("refund: refunded_at preenchido", !!fake.db.orders.get("hotmart:HP02316330308193")?.refunded_at);

  // ---- 5. Chargeback também revoga ----
  const fake2 = makeSupabaseFake();
  await callWebhook(handler, fake2, hotmartPayload());
  r = await callWebhook(handler, fake2, hotmartPayload({
    id: "evt-2",
    event: "PURCHASE_CHARGEBACK",
    data: { purchase: { status: "CHARGEBACK" } },
  }));
  check("chargeback: revoked + banido", r.body.action === "revoked" && fake2.db.authUsers[0].banned === true);

  // ---- 6. Cancelamento também revoga ----
  const fake3 = makeSupabaseFake();
  await callWebhook(handler, fake3, hotmartPayload());
  r = await callWebhook(handler, fake3, hotmartPayload({
    id: "evt-2",
    event: "PURCHASE_CANCELED",
    data: { purchase: { status: "CANCELED" } },
  }));
  check("canceled: revoked + banido", r.body.action === "revoked" && fake3.db.authUsers[0].banned === true);

  // ---- 7. Recompra desbane e reativa ----
  r = await callWebhook(handler, fake, hotmartPayload({
    id: "evt-3",
    data: { purchase: { transaction: "HP02316330309999" } },
  }));
  check("recompra: reativado e desbanido", r.body.action === "granted" && fake.db.buyers.get("maria@exemplo.com")?.status === "active" && fake.db.authUsers[0].banned === false);
  check("recompra: não cria 2º usuário", fake.db.authUsers.length === 1);

  // ---- 8. Outro produto e order bump: ignorados ----
  r = await callWebhook(handler, fake, hotmartPayload({
    id: "evt-4",
    data: {
      product: { id: 9188541, name: "Kit ENEM" },
      purchase: { transaction: "HP02316330307777" },
    },
  }));
  check("outro produto: ignorado sem criar conta nem pedido",
    r.status === 200 && r.body.ignored === "outro produto" &&
    !fake.db.orders.get("hotmart:HP02316330307777") && fake.db.authUsers.length === 1);
  r = await callWebhook(handler, fake, hotmartPayload({
    id: "evt-5",
    data: {
      product: { id: 9188730, name: "Caderno de Atividades Extra" },
      purchase: {
        transaction: "HP02316330306666",
        order_bump: { is_order_bump: true, parent_purchase_transaction: "HP02316330308193" },
      },
    },
  }));
  check("order bump: ignorado (produto do bump, não o Pack)",
    r.status === 200 && r.body.ignored === "outro produto" && !fake.db.orders.get("hotmart:HP02316330306666"));

  // ---- 9. PURCHASE_COMPLETE concede (recupera approve perdido) ----
  const fake4 = makeSupabaseFake();
  r = await callWebhook(handler, fake4, hotmartPayload({
    id: "evt-1",
    event: "PURCHASE_COMPLETE",
    data: { purchase: { status: "COMPLETE" } },
  }));
  check("complete: concede acesso mesmo sem approve anterior",
    r.status === 200 && r.body.action === "granted" && fake4.db.authUsers.length === 1, JSON.stringify(r.body));

  // ---- 10. Eventos irrelevantes: 200, sem acesso ----
  r = await callWebhook(handler, fake4, hotmartPayload({
    id: "evt-9",
    event: "PURCHASE_BILLET_PRINTED",
    data: { purchase: { transaction: "HP02316330305555", status: "WAITING_PAYMENT" } },
  }));
  check("boleto impresso: ignorado, sem criar conta",
    r.status === 200 && r.body.ignored === "PURCHASE_BILLET_PRINTED" && fake4.db.authUsers.length === 1);
  r = await callWebhook(handler, fake4, hotmartPayload({
    id: "evt-10",
    event: "PURCHASE_PROTEST",
    data: { purchase: { transaction: "HP02316330304444", status: "DISPUTE" } },
  }));
  check("protesto: ignorado, sem revogar", r.status === 200 && fake4.db.buyers.get("maria@exemplo.com")?.status === "active");

  // ---- 11. Approve com status não aprovado: não libera ----
  const fake5 = makeSupabaseFake();
  r = await callWebhook(handler, fake5, hotmartPayload({
    data: { purchase: { status: "WAITING_PAYMENT" } },
  }));
  check("approve com WAITING_PAYMENT: ignorado, sem conta",
    r.status === 200 && r.body.ignored && r.body.ignored.startsWith("status não aprovado") && fake5.db.authUsers.length === 0, JSON.stringify(r.body));

  // ---- 12. Payload inválido ----
  r = await callWebhook(handler, fake5, "{não é json");
  check("corpo não-JSON: 400", r.status === 400);
  r = await callWebhook(handler, fake5, hotmartPayload({ data: { purchase: { transaction: "" } } }));
  check("sem transaction: 400", r.status === 400);
  r = await callWebhook(handler, fake5, hotmartPayload({ event: "" }));
  check("sem event: 400", r.status === 400);

  // ---- 13. verifyHottok direto ----
  check("verifyHottok: header certo aceita", handler.verifyHottok(HOTTOK, HOTTOK, undefined) === true);
  check("verifyHottok: corpo certo aceita", handler.verifyHottok(HOTTOK, null, HOTTOK) === true);
  check("verifyHottok: errado recusa", handler.verifyHottok(HOTTOK, "x", "y") === false);
  check("verifyHottok: sem segredo recusa tudo", handler.verifyHottok("", HOTTOK, HOTTOK) === false);

  console.log("\n" + pass + " passaram, " + fail + " falharam.");
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
