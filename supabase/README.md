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
supabase functions deploy hotmart-webhook
supabase functions deploy serve-data
```

## 4. Segredos (nunca no repositório)

```bash
supabase secrets set \
  SUPABASE_URL="https://<ref>.supabase.co" \
  SUPABASE_ANON_KEY="<anon key>" \
  SUPABASE_SERVICE_ROLE_KEY="<service_role key>" \
  KIWIFY_WEBHOOK_TOKEN="<token criado no webhook da Kiwify>" \
  PACK_PRODUCT_ID="<id do produto Pack na Kiwify>" \
  HOTMART_WEBHOOK_TOKEN="<hottok copiado da aba Authentication do webhook da Hotmart>" \
  HOTMART_PRODUCT_ID="9183223"
```

> `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` já são
> injetados automaticamente pelo Supabase nas Edge Functions — o CLI
> avisa que nomes com prefixo `SUPABASE_` são ignorados no `secrets set`.
> Eles estão listados aqui só como referência; os que realmente precisam
> ser definidos são `KIWIFY_WEBHOOK_TOKEN`, `PACK_PRODUCT_ID`,
> `HOTMART_WEBHOOK_TOKEN` e `HOTMART_PRODUCT_ID`.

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

## 7. Webhook na Hotmart (só o Igor)

A função `hotmart-webhook` espelha a da Kiwify: compra aprovada cria o
acesso, reembolso/chargeback/cancelamento revogam e banem, recompra
reativa. Mesmas tabelas (`buyers`, `orders`, `webhook_events`); o pedido
da Hotmart é gravado com o prefixo `hotmart:` no `order_id`
(`hotmart:HP...`) para não colidir com pedidos da Kiwify.

**Validação — diferente da Kiwify:** a Hotmart **não assina o corpo com
HMAC**. Ela envia o token da conta ("hottok") no header
`X-HOTMART-HOTTOK` de cada envio, e a função confere esse token em tempo
constante com o segredo `HOTMART_WEBHOOK_TOKEN`. (O plano original dizia
"HMAC-SHA256" — estava errado; conferido na doc oficial da Hotmart,
developers.hotmart.com, "Webhook / Request events".) Como fallback, a
função aceita também o campo `hottok` no corpo (formato 1.0.0).

**Payload 2.0.0** (o que a função lê): `event`
(`PURCHASE_APPROVED`, `PURCHASE_COMPLETE`, `PURCHASE_REFUNDED`,
`PURCHASE_CHARGEBACK`, `PURCHASE_CANCELED` e outros, ignorados com 200),
`data.product.id` (número — o Pack é `9183223`) e `data.product.name`,
`data.buyer.email` e `data.buyer.name`,
`data.purchase.transaction` (ex.: `HP02316330308193`),
`data.purchase.status`, `data.purchase.approved_date`,
`data.purchase.payment.type`, `data.purchase.price.value` e
`data.purchase.full_price.value` (**decimal**, ex.: `37.0` = R$ 37,00 —
a função converte para centavos ao gravar). Order bumps chegam como
compras separadas, com o produto do bump — o filtro por
`HOTMART_PRODUCT_ID` impede que deem acesso.

**Decisões documentadas na função:**
- `PURCHASE_COMPLETE` também concede (é a mesma venda do
  `PURCHASE_APPROVED`; se o approve se perder, o complete recupera).
- `PURCHASE_CANCELED` também revoga: uma compra aprovada e depois
  cancelada perde o acesso; uma compra cancelada antes de pagar nunca
  teve acesso — revogar não muda nada, e a recompra reativa.
- Na concessão, `PURCHASE_APPROVED` exige `status = APPROVED` (quando
  informado) — o erro perigoso é liberar quem não pagou. Na revogação,
  roteia só pelo nome do evento — o erro perigoso é não bloquear quem
  foi reembolsado.

**Registrar (Ferramentas → Webhook (API e notificações) → Registrar webhook):**
- Nome: `Pack — login por comprador`
- Versão: **2.0.0**
- URL: `https://<ref>.supabase.co/functions/v1/hotmart-webhook`
- Produtos: só o **Pack Professor Cansado** (a função filtra pelo id
  mesmo se o webhook for registrado para todos os produtos)
- Eventos: **Compra aprovada, Compra completa, Compra reembolsada,
  Chargeback, Compra cancelada** (os demais eventos chegam e são
  ignorados com 200 — boleto impresso, protesto, expiração etc. não
  mudam o acesso)
- **Hottok:** na aba **Authentication** do webhook, copie o hottok da
  conta e guarde como segredo `HOTMART_WEBHOOK_TOKEN` (ele é emitido
  pela Hotmart, não inventado — o valor é o mesmo nos dois lados).
- Use **Enviar teste** (ou equivalente) para cada evento e confira os
  logs em Edge Functions → hotmart-webhook → Logs. Atenção: o teste da
  Hotmart usa dados fictícios — confira o `HOTMART_PRODUCT_ID`
  (`9183223`) no primeiro payload real.

**Testes locais:** `node tools/test-hotmart-webhook.js` (33 checagens:
hottok válido/inválido/ausente e fallback no corpo, approve cria
usuário+comprador, refund/chargeback/cancel revogam+banem, recompra
reativa, dedup, outro produto e order bump ignorados, complete concede,
eventos irrelevantes ignorados, approve com status não aprovado
recusado, corpo inválido → 400).

## 8. Fase 2 (trancar os dados — quando o Igor decidir)

1. Storage → criar bucket privado `pack-data`.
2. Subir `site/data/` inteiro para o bucket (mesma estrutura: `manifest.js`, `volumes/*.js`…).
3. Em `site/js/config.js`, ligar `SERVE_DATA: true`.
4. Publicar o site. A partir daí nenhum `data/*.js` é servido sem login válido.
