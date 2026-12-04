-- Run this ONCE in your Supabase Project -> SQL Editor -> New Query -> Run
-- Creates permanent tables for Saved User Character Profiles + Owner Analytics & Logs

create table if not exists public.saved_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  user_email text,
  person_name text not null,
  gender text not null default 'male',
  birth_date text not null,
  birth_city text default '',
  language text not null default 'ar',
  sun_sign text default '',
  moon_sign text default '',
  report_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_reports_user_id on public.saved_reports (user_id, created_at desc);

create table if not exists public.usage_logs (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  mode text default '',
  visitor_id text default '',
  user_id uuid,
  user_email text default '',
  person_name text default '',
  gender text default '',
  city text default '',
  language text default '',
  sun_sign text default '',
  moon_sign text default '',
  revenue_usd numeric(10,2) default 0,
  details text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_usage_logs_created_at on public.usage_logs (created_at desc);

-- Enable Row Level Security so users can ONLY see their own saved reports
alter table public.saved_reports enable row level security;
alter table public.usage_logs enable row level security;

drop policy if exists "Users read own reports" on public.saved_reports;
create policy "Users read own reports"
  on public.saved_reports for select
  using (auth.uid() = user_id);

drop policy if exists "Users delete own reports" on public.saved_reports;
create policy "Users delete own reports"
  on public.saved_reports for delete
  using (auth.uid() = user_id);

-- Grant explicit table permissions for service_role & authenticated users
grant usage on schema public to service_role, authenticated;
grant all on public.saved_reports to service_role;
grant all on public.usage_logs to service_role;
grant select, insert, delete on public.saved_reports to authenticated;
