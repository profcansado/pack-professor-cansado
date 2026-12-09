# Backend do login por comprador — Supabase (plano gratuito)

## 1. Criar o projeto (só o Igor)

1. https://supabase.com → **New project** → plano **Free**. Nome: `pack-professor-cansado`.
2. Anotar a **URL** (`https://<ref>.supabase.co`) e a **anon key** (Project Settings → API → `anon public`).
3. Anotar a **service_role key** (mesma página, `service_role secret`) — ela **nunca** vai para o repositório nem para o navegador.

## 2. Banco

No Supabase → SQL Editor → colar e rodar `supabase/migrations/001_buyers.sql`.

## 3. Publicar as funções

Com o Supabase CLI instalado e logado (`supabase login`):

```bash
cd site   # este repositório
supabase link --project-ref <ref-do-projeto>
supabase functions deploy kiwify-webhook
supabase functions deploy serve-data
```

## 4. Segredos (nunca no repositório)

```bash
supabase secrets set \
  SUPABASE_URL="https://<ref>.supabase.co" \
  SUPABASE_ANON_KEY="<anon key>" \
  SUPABASE_SERVICE_ROLE_KEY="<service_role key>" \
  KIWIFY_WEBHOOK_TOKEN="<token criado no webhook da Kiwify>" \
  PACK_PRODUCT_ID="<id do produto Pack na Kiwify>"
```

## 5. Auth

Authentication → URL Configuration:
- **Site URL:** `https://profcansado.github.io/pack-professor-cansado/`
- **Redirect URLs:** a mesma URL.
- Opcional: JWT expiry 900 s (sessão de reembolsado morre em 15 min em vez de 1 h).
- Quando o volume de e-mails crescer: Authentication → SMTP Settings → SMTP próprio (ex.: Gmail), porque o e-mail do Auth no plano free tem limite baixo.

## 6. Webhook na Kiwify (só o Igor)

Apps → Webhooks → Criar webhook:
- Nome: `Pack — login por comprador`
- URL: `https://<ref>.supabase.co/functions/v1/kiwify-webhook`
- Produtos: só o **Pack Professor Cansado**
- Gatilhos: **Compra aprovada**, **Compra reembolsada**, **Chargeback**
- Token: o mesmo valor de `KIWIFY_WEBHOOK_TOKEN` (≥ 16 caracteres)
- **Testar Webhook** para cada evento e conferir os logs em Edge Functions → kiwify-webhook → Logs.

## 7. Fase 2 (trancar os dados — quando o Igor decidir)

1. Storage → criar bucket privado `pack-data`.
2. Subir `site/data/` inteiro para o bucket (mesma estrutura: `manifest.js`, `volumes/*.js`…).
3. Em `site/js/config.js`, ligar `SERVE_DATA: true`.
4. Publicar o site. A partir daí nenhum `data/*.js` é servido sem login válido.
