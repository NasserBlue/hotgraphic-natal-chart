-- Run this ONCE in Supabase -> SQL Editor -> New Query -> Run
-- Adds permanent cloud storage for AI-generated SEO marketing articles on chart.hotgraphicksa.com

create table if not exists public.seo_articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  meta_description text default '',
  language text not null default 'ar',
  keywords text default '',
  body_html text not null,
  created_at timestamptz not null default now()
);

create index if not exists seo_articles_created_idx on public.seo_articles (created_at desc);

alter table public.seo_articles enable row level security;

drop policy if exists "Public read seo articles" on public.seo_articles;
create policy "Public read seo articles"
  on public.seo_articles for select
  using (true);

grant usage on schema public to anon, authenticated, service_role;
grant select on public.seo_articles to anon, authenticated;
grant all on public.seo_articles to service_role;
