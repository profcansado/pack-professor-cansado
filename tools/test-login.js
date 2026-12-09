// ============================================================
// Pack Professor Cansado — testes do login por comprador.
// Roda com:  node tools/test-login.js
// Sem dependências: usa o crypto nativo do Node e importa o
// handler TypeScript direto (Node 22.6+ remove os tipos).
// Não toca em rede nem em serviços reais: o Supabase é um
// fake em memória; o site é carregado num contexto `vm`.
// ============================================================
"use strict";

const assert = require("node:assert/strict");
const { createHmac } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const SITE = path.join(__dirname, "..");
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
      arrayBuffer: async () => new TextEncoder().encode(typeof data === "string" ? data : JSON.stringify(data)).buffer,
      headers: { get: () => "application/javascript" },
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
    // Auth: validar sessão (serve-data)
    if (url.pathname === "/auth/v1/user" && method === "GET") {
      const token = (init.headers || {}).Authorization || "";
      const m = token.match(/^Bearer valid-(.+)$/);
      if (!m) return res(401, { msg: "Invalid token" });
      return res(200, { email: decodeURIComponent(m[1]) });
    }
    // Storage privado (serve-data)
    if (url.pathname.startsWith("/storage/v1/object/authenticated/pack-data/")) {
      return res(200, "// pack-data: " + url.pathname.split("/").pop());
    }
    return res(404, { msg: "rota não mapeada no fake: " + method + " " + url.pathname });
  }
  return { db, calls, fetch };
}

function hmacSha1(token, body) {
  return createHmac("sha1", token).update(body).digest("hex");
}

const TOKEN = "kiwify-token-de-teste";
const ENV = {
  SUPABASE_URL: "https://fake.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-fake",
  SUPABASE_ANON_KEY: "anon-fake",
  KIWIFY_WEBHOOK_TOKEN: TOKEN,
  PACK_PRODUCT_ID: "prod-pack-1",
};

function kiwifyPayload(overrides = {}) {
  return {
    order_id: "order-1",
    order_ref: "ABC123",
    order_status: "paid",
    webhook_event_type: "order_approved",
    payment_method: "pix",
    approved_date: "2026-12-09 02:00",
    refunded_at: null,
    Product: { product_id: "prod-pack-1", product_name: "Pack Professor Cansado" },
    Customer: { full_name: "Maria Professora", email: "maria@exemplo.com", mobile: "+5554999999999", CPF: "12345678900" },
    Commissions: { charge_amount: 3700 },
    ...overrides,
  };
}

async function callWebhook(handler, fake, payload, token = TOKEN) {
  const rawBody = JSON.stringify(payload);
  const sig = hmacSha1(token, rawBody);
  const req = new Request("https://fake.supabase.co/functions/v1/kiwify-webhook?signature=" + sig, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: rawBody,
  });
  const res = await handler.handleKiwifyWebhook(req, { env: ENV, fetch: fake.fetch });
  return { status: res.status, body: JSON.parse(await res.text()) };
}

async function main() {
  const handler = await import("../supabase/functions/kiwify-webhook/handler.ts");
  const serveData = await import("../supabase/functions/serve-data/handler.ts");

  // ---- 1. Vetor oficial da Kiwify (docs) ----
  const vecBody = '{"order_id":"9b1c2d3e-0000-4000-8000-000000000001","order_status":"paid","webhook_event_type":"order_approved"}';
  const vecOk = await handler.verifySignature("kiwify-token-de-teste", vecBody, "bf18f352a4f981b91dfa3f6d8742a81080ab8c86");
  check("HMAC-SHA1: vetor oficial da Kiwify confere", vecOk === true);
  const vecBad = await handler.verifySignature("kiwify-token-de-teste", vecBody, "0000000000000000000000000000000000000000");
  check("HMAC-SHA1: assinatura errada é recusada", vecBad === false);

  // ---- 2. Compra aprovada cria conta e ativa comprador ----
  const fake = makeSupabaseFake();
  let r = await callWebhook(handler, fake, kiwifyPayload());
  check("approve: 200 + granted", r.status === 200 && r.body.action === "granted", JSON.stringify(r.body));
  check("approve: comprador ativo", fake.db.buyers.get("maria@exemplo.com")?.status === "active");
  check("approve: usuário Auth criado", fake.db.authUsers.length === 1 && fake.db.authUsers[0].email === "maria@exemplo.com");
  check("approve: pedido gravado", fake.db.orders.get("order-1")?.order_status === "paid");

  // ---- 3. Reenvio duplicado: idempotente ----
  r = await callWebhook(handler, fake, kiwifyPayload());
  check("approve duplicado: deduped, sem 2º usuário", r.status === 200 && r.body.deduped === true && fake.db.authUsers.length === 1);

  // ---- 4. Reembolso revoga + bane ----
  r = await callWebhook(handler, fake, kiwifyPayload({ order_id: "order-1", order_status: "refunded", webhook_event_type: "order_refunded", refunded_at: "2026-12-09 03:00" }));
  check("refund: 200 + revoked", r.status === 200 && r.body.action === "revoked");
  check("refund: comprador revogado", fake.db.buyers.get("maria@exemplo.com")?.status === "revoked");
  check("refund: usuário banido", fake.db.authUsers[0].banned === true);

  // ---- 5. Chargeback também revoga ----
  const fake2 = makeSupabaseFake();
  await callWebhook(handler, fake2, kiwifyPayload());
  r = await callWebhook(handler, fake2, kiwifyPayload({ order_id: "order-1", order_status: "chargedback", webhook_event_type: "chargeback" }));
  check("chargeback: revoked + banido", r.body.action === "revoked" && fake2.db.authUsers[0].banned === true);

  // ---- 6. Recompra desbane e reativa ----
  r = await callWebhook(handler, fake, kiwifyPayload({ order_id: "order-2", order_status: "paid", webhook_event_type: "order_approved" }));
  check("recompra: reativado e desbanido", r.body.action === "granted" && fake.db.buyers.get("maria@exemplo.com")?.status === "active" && fake.db.authUsers[0].banned === false);
  check("recompra: não cria 2º usuário", fake.db.authUsers.length === 1);

  // ---- 7. Assinatura errada, produto errado, recusada ----
  r = await callWebhook(handler, fake, kiwifyPayload({ order_id: "order-3" }), "token-errado");
  check("assinatura errada: 401", r.status === 401);
  r = await callWebhook(handler, fake, kiwifyPayload({ order_id: "order-3", Product: { product_id: "prod-bump-enem", product_name: "Kit ENEM" } }));
  check("outro produto: ignorado sem criar conta", r.status === 200 && r.body.ignored === "outro produto" && !fake.db.orders.get("order-3"));
  r = await callWebhook(handler, fake, kiwifyPayload({ order_id: "order-4", order_status: "refused", webhook_event_type: "order_rejected" }));
  check("compra recusada: só registra, sem acesso", r.status === 200 && !fake.db.buyers.get("maria@exemplo.com")?.last_order_id?.includes("order-4") && fake.db.authUsers.length === 1);

  // ---- 8. serve-data (fase 2) ----
  const sdEnv = { SUPABASE_URL: "https://fake.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-role-fake", SUPABASE_ANON_KEY: "anon-fake" };
  async function callServe(file, token) {
    const req = new Request("https://fake.supabase.co/functions/v1/serve-data?file=" + encodeURIComponent(file), {
      headers: token ? { Authorization: "Bearer " + token } : {},
    });
    const res = await serveData.handleServeData(req, { env: sdEnv, fetch: fake.fetch });
    return { status: res.status, text: await res.text() };
  }
  let s = await callServe("data/volumes/1o-ano-arte.js", null);
  check("serve-data: sem token -> 401", s.status === 401);
  s = await callServe("../segredo.js", "valid-maria@exemplo.com");
  check("serve-data: path traversal recusado -> 400", s.status === 400);
  s = await callServe("data/volumes/1o-ano-arte.js", "valid-maria@exemplo.com");
  check("serve-data: comprador ativo recebe o arquivo", s.status === 200 && s.text.includes("pack-data"), s.text.slice(0, 60));
  // Revoga e tenta de novo.
  await callWebhook(handler, fake, kiwifyPayload({ order_id: "order-2", order_status: "refunded", webhook_event_type: "order_refunded" }));
  s = await callServe("data/volumes/1o-ano-arte.js", "valid-maria@exemplo.com");
  check("serve-data: comprador revogado -> 403", s.status === 403);
  s = await callServe("data/volumes/1o-ano-arte.js", "token-invalido");
  check("serve-data: JWT inválido -> 401", s.status === 401);

  // ---- 9. Cliente Auth (js/auth.js) no navegador simulado ----
  await testAuthClient();

  console.log("\n" + pass + " passaram, " + fail + " falharam.");
  process.exit(fail ? 1 : 0);
}

async function testAuthClient() {
  const store = {};
  const sandbox = {
    console,
    location: { hash: "#/", pathname: "/", search: "" },
    history: { replaceState: () => {} },
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
    URLSearchParams,
  };
  sandbox.window = sandbox;
  // fetch fake do GoTrue.
  sandbox.fetch = async (url, init = {}) => {
    const u = new URL(url);
    const body = init.body ? JSON.parse(init.body) : {};
    const ok = (data) => ({ ok: true, status: 200, json: async () => data });
    const err = (status, data) => ({ ok: false, status, json: async () => data });
    if (u.pathname === "/auth/v1/token" && u.searchParams.get("grant_type") === "password") {
      if (body.email === "banida@exemplo.com") return err(400, { msg: "User is banned" });
      if (body.email === "maria@exemplo.com" && body.password === "senha123") {
        return ok({ access_token: "tok-1", refresh_token: "ref-1", expires_in: 3600, user: { id: "user-1", email: body.email } });
      }
      return err(400, { error: "invalid_grant", error_description: "Invalid login credentials" });
    }
    if (u.pathname === "/auth/v1/token" && u.searchParams.get("grant_type") === "refresh_token") {
      if (body.refresh_token === "ref-1") return ok({ access_token: "tok-2", refresh_token: "ref-2", expires_in: 3600, user: { id: "user-1", email: "maria@exemplo.com" } });
      return err(400, { error: "invalid_grant" });
    }
    if (u.pathname === "/auth/v1/user" && (init.method || "GET") === "GET") {
      const t = (init.headers || {}).Authorization || "";
      if (t === "Bearer tok-1" || t === "Bearer tok-2") return ok({ id: "user-1", email: "maria@exemplo.com" });
      return err(401, { msg: "Invalid token" });
    }
    if (u.pathname === "/auth/v1/recover") return ok({});
    if (u.pathname === "/auth/v1/user" && init.method === "PUT") return ok({ id: "user-1", email: "maria@exemplo.com" });
    if (u.pathname === "/auth/v1/logout") return ok({});
    return err(404, { msg: "rota não mapeada: " + u.pathname });
  };
  const ctx = vm.createContext(sandbox);
  const load = (rel) => vm.runInContext(fs.readFileSync(path.join(SITE, rel), "utf8"), ctx);
  load("js/config.js");
  load("js/auth.js");
  const A = vm.runInContext("PackAuth", ctx);

  check("auth: sem config real -> não configurado", A.configured() === false);
  check("auth: sem config real -> login recusado como unconfigured", (await A.login("maria@exemplo.com", "x")).error === "unconfigured");
  // Config de teste (o config.js traz placeholders).
  vm.runInContext("window.PACK_CONFIG = { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_ANON_KEY: 'anon-fake', AUTH_MODE: 'supabase', SERVE_DATA: false };", ctx);
  check("auth: configurado", A.configured() === true);
  let r = await A.login("maria@exemplo.com", "senha-errada");
  check("auth: senha errada -> invalid", r.ok === false && r.error === "invalid");
  r = await A.login("banida@exemplo.com", "qualquer");
  check("auth: conta banida -> banned", r.ok === false && r.error === "banned");
  r = await A.login("maria@exemplo.com", "senha123");
  check("auth: login ok guarda sessão", r.ok === true && A.isLoggedIn() === true);
  check("auth: getUser devolve o e-mail", A.getUser()?.email === "maria@exemplo.com");
  // Sessão expirada + refresh válido.
  const sess = JSON.parse(store["pack-auth-session"]);
  sess.expires_at = Date.now() - 1000;
  store["pack-auth-session"] = JSON.stringify(sess);
  check("auth: sessão expirada não está logada", A.isLoggedIn() === false);
  check("auth: ensureSession renova com refresh", (await A.ensureSession()) === true && A.isLoggedIn() === true);
  // Sessão expirada + refresh inválido.
  const sess2 = JSON.parse(store["pack-auth-session"]);
  sess2.refresh_token = "ref-ruim";
  sess2.expires_at = Date.now() - 1000;
  store["pack-auth-session"] = JSON.stringify(sess2);
  check("auth: refresh inválido -> sem sessão", (await A.ensureSession()) === false);
  // Recuperação de senha.
  r = await A.requestPasswordReset("maria@exemplo.com");
  check("auth: pedir link de recuperação ok", r.ok === true);
  // Link de recuperação no hash.
  sandbox.location.hash = "#access_token=tok-1&refresh_token=ref-1&type=recovery";
  const tokens = A.recoveryTokens();
  check("auth: detecta tokens de recuperação no hash", !!tokens && tokens.access_token === "tok-1");
  r = await A.setPasswordWithRecovery(tokens, "nova-senha-123");
  check("auth: definir senha pelo link loga", r.ok === true && A.isLoggedIn() === true);
  sandbox.location.hash = "#/";
  check("auth: sem recovery no hash normal", A.recoveryTokens() === null);
  await A.logout();
  check("auth: logout limpa a sessão", A.isLoggedIn() === false);
}

main().catch((e) => { console.error(e); process.exit(1); });
