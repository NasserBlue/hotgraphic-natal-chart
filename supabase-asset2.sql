-- Run this ONCE in Supabase -> SQL Editor -> New Query -> Run
-- Adds 1 Free Compatibility Match credit for every new user (alongside 2 Free Single Report credits)

alter table public.user_credits
  add column if not exists match_credits integer not null default 1;

-- Give existing users 1 free compatibility match credit to try Asset #2!
update public.user_credits set match_credits = 1 where match_credits is null;
