-- Run this ONCE in Supabase -> SQL Editor -> New Query -> Run
-- Adds permanent user report credits & idempotent payment order records for Lemon Squeezy (Visa / Apple Pay / Google Pay)

create table if not exists public.user_credits (
  user_id uuid primary key,
  user_email text default '',
  credits integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_orders (
  order_id text primary key,
  provider text not null default 'lemonsqueezy',
  user_id uuid,
  user_email text default '',
  amount_usd numeric(10,2) not null default 0,
  credits_granted integer not null default 1,
  created_at timestamptz not null default now()
);

alter table public.user_credits enable row level security;
alter table public.payment_orders enable row level security;

drop policy if exists "Users read own credits" on public.user_credits;
create policy "Users read own credits"
  on public.user_credits for select
  using (auth.uid() = user_id);

grant usage on schema public to service_role, authenticated;
grant all on public.user_credits to service_role;
grant all on public.payment_orders to service_role;
grant select on public.user_credits to authenticated;
