-- Stay Delusional: Garmin watch app.
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.

-- 1. One row per person: the next week's runs, ready for the watch. The app writes it, the "watch" function reads it.
--    [{id, d:"2026-12-29", n:"Easy run", h:"5 km", f:"<the workout file, base64>"}]. Planned runs only: no results, no health data.
create table if not exists public.watch_plan (
  user_id    uuid primary key references auth.users on delete cascade default auth.uid(),
  runs       jsonb not null default '[]'::jsonb check (jsonb_typeof(runs) = 'array' and length(runs::text) < 60000),
  updated_at timestamptz not null default now()
);
alter table public.watch_plan enable row level security;
drop policy if exists "own watch plan" on public.watch_plan;
create policy "own watch plan" on public.watch_plan for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2. Watches. A new watch gets a secret (only its hash is kept here) and a 6-character code to type into the app.
--    No policies: nobody can read or write this from the browser. Only the "watch" Edge Function touches it.
create table if not exists public.watch_links (
  token_hash text primary key,
  user_id    uuid references auth.users on delete cascade,
  code       text unique,
  code_until timestamptz,
  created_at timestamptz not null default now(),
  seen_at    timestamptz
);
create index if not exists watch_links_user on public.watch_links (user_id);
alter table public.watch_links enable row level security;
revoke all on table public.watch_links from anon, authenticated;

-- 3. Gym sessions finished on the watch, waiting for the app to log them: the exercises, weights and reps. "got" is set once the app has them,
--    and the function clears anything older than a month. No policies: only the "watch" Edge Function touches it.
create table if not exists public.watch_log (
  user_id    uuid not null references auth.users on delete cascade,
  at         bigint not null,
  sid        text not null default '',
  w          jsonb not null check (length(w::text) < 20000),
  got        boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, at)
);
alter table public.watch_log enable row level security;
revoke all on table public.watch_log from anon, authenticated;
