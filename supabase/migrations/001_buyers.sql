-- Pack Professor Cansado — login por comprador
-- Migration 001: compradores, pedidos e eventos de webhook.
-- Rodar no SQL Editor do Supabase (projeto do Pack).
-- RLS ligado e SEM políticas de acesso público: só a service_role
-- (usada pela Edge Function) lê/escreve. O navegador nunca toca
-- nestas tabelas diretamente — o login passa pelo Supabase Auth.

-- Compradores: 1 linha por e-mail. É a fonte de verdade do acesso.
create table if not exists public.buyers (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  full_name text,
  auth_user_id uuid,
  status text not null default 'active' check (status in ('active', 'revoked')),
  product_id text,
  last_order_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index if not exists buyers_email_idx on public.buyers (email);
create index if not exists buyers_auth_user_idx on public.buyers (auth_user_id);

-- Pedidos: 1 linha por pedido da Kiwify (fonte ou reembolso).
create table if not exists public.orders (
  order_id text primary key,
  buyer_email citext not null,
  order_status text not null,
  product_id text,
  product_name text,
  amount_cents integer,
  payment_method text,
  approved_at timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  raw jsonb not null default '{}'::jsonb
);
create index if not exists orders_buyer_email_idx on public.orders (buyer_email);

-- Eventos de webhook já processados (idempotência: a Kiwify reenvia).
create table if not exists public.webhook_events (
  order_id text not null,
  webhook_event_type text not null,
  received_at timestamptz not null default now(),
  primary key (order_id, webhook_event_type)
);

-- RLS: ligado, sem políticas -> ninguém (anon nem authenticated)
-- lê ou escreve. A service_role passa por cima do RLS.
alter table public.buyers enable row level security;
alter table public.orders enable row level security;
alter table public.webhook_events enable row level security;

-- updated_at automático.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists buyers_set_updated_at on public.buyers;
create trigger buyers_set_updated_at
  before update on public.buyers
  for each row execute function public.set_updated_at();
drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();
