// ============================================================
// Pack Professor Cansado — servir dados SÓ para quem está
// logado e com compra ativa (FASE 2 — desligada por padrão).
// ------------------------------------------------------------
// GET /functions/v1/serve-data?file=data/volumes/<id>.js
//   Header: Authorization: Bearer <access_token do comprador>
// Passos: valida o JWT no Auth, confere buyers.status = active,
// busca o arquivo no bucket privado `pack-data` e devolve os
// bytes. Sem JWT válido ou com compra revogada -> 401/403.
// O `file` é validado por lista branca (sem path traversal).
// Sem imports externos e sem APIs do Deno: testável em Node.
// ============================================================

export type Env = {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_ANON_KEY: string;
};

export type FetchFn = (input: string, init?: Record<string, unknown>) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
  text: () => Promise<string>;
  arrayBuffer: () => Promise<ArrayBuffer>;
  headers: { get: (name: string) => string | null };
}>;

type Deps = { env: Env; fetch: FetchFn };

const ALLOWED_FILE = /^(data\/(manifest|search-index|extras|prompts)\.js|data\/volumes\/[a-z0-9][a-z0-9-]*\.js)$/;

const CONTENT_TYPE: Record<string, string> = {
  ".js": "application/javascript; charset=utf-8",
};

export async function handleServeData(req: Request, deps: Deps): Promise<Response> {
  const base = deps.env.SUPABASE_URL.replace(/\/$/, "");
  const json = (obj: unknown, status: number): Response =>
    new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
  try {
    const url = new URL(req.url);
    const file = url.searchParams.get("file") || "";
    if (!ALLOWED_FILE.test(file)) return json({ error: "arquivo inválido" }, 400);

    const auth = req.headers.get("authorization") || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!token) return json({ error: "sem token" }, 401);

    // 1) O JWT é de quem? (Auth valida o token.)
    const me = await deps.fetch(base + "/auth/v1/user", {
      method: "GET",
      headers: { apikey: deps.env.SUPABASE_ANON_KEY, Authorization: "Bearer " + token },
    });
    if (!me.ok) return json({ error: "sessão inválida" }, 401);
    const user = (await me.json()) as { email?: string };
    const email = (user.email || "").toLowerCase();
    if (!email) return json({ error: "sessão sem e-mail" }, 401);

    // 2) A compra deste e-mail está ativa?
    const buyerRes = await deps.fetch(
      base + "/rest/v1/buyers?select=status&email=eq." + encodeURIComponent(email),
      {
        method: "GET",
        headers: {
          apikey: deps.env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: "Bearer " + deps.env.SUPABASE_SERVICE_ROLE_KEY,
        },
      },
    );
    const buyers = (await buyerRes.json()) as Array<{ status?: string }>;
    if (!buyerRes.ok || buyers.length === 0 || buyers[0].status !== "active") {
      return json({ error: "acesso bloqueado" }, 403);
    }

    // 3) Busca o arquivo no bucket privado.
    const stored = file.replace(/^data\//, "");
    const fileRes = await deps.fetch(
      base + "/storage/v1/object/authenticated/pack-data/" + stored,
      {
        method: "GET",
        headers: { Authorization: "Bearer " + deps.env.SUPABASE_SERVICE_ROLE_KEY },
      },
    );
    if (!fileRes.ok) return json({ error: "arquivo não encontrado" }, 404);
    const buf = await fileRes.arrayBuffer();
    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": CONTENT_TYPE[".js"],
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (e) {
    return json({ error: "erro interno", detail: String(e) }, 500);
  }
}
