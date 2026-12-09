// Invólucro Deno — só liga a lógica pura (handler.ts) ao servidor.
// Segredos via `supabase secrets set` (nunca no repositório).
import { handleHotmartWebhook } from "./handler.ts";
import type { Env } from "./handler.ts";

function readEnv(): Env {
  const get = (k: string): string => Deno.env.get(k) ?? "";
  return {
    SUPABASE_URL: get("SUPABASE_URL"),
    SUPABASE_SERVICE_ROLE_KEY: get("SUPABASE_SERVICE_ROLE_KEY"),
    SUPABASE_ANON_KEY: get("SUPABASE_ANON_KEY"),
    HOTMART_WEBHOOK_TOKEN: get("HOTMART_WEBHOOK_TOKEN"),
    HOTMART_PRODUCT_ID: get("HOTMART_PRODUCT_ID"),
  };
}

Deno.serve((req: Request) =>
  handleHotmartWebhook(req, { env: readEnv(), fetch }),
);
