-- Run this ONCE in Supabase -> SQL Editor -> New Query -> Run
-- Stores permanent state for the Autonomous SEO Marketing Agent (Phase 1 Salla Queue + Phase 2 Customer Profile & Hooks)

create table if not exists public.seo_agent_state (
  id text primary key,
  state_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.seo_agent_state enable row level security;

grant usage on schema public to service_role;
grant all on public.seo_agent_state to service_role;
