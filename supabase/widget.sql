-- Stay Delusional: Home Screen widget.
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.

-- 1. One row per person: the next 7 days of planned meals and sessions. The app writes it, the "widget" function reads it.
--    {v:1, days:{"2026-12-31":{g:[kcal,protein] target, e:[kcal,protein] eaten, m:[{i,t,s,n,k,p,z?}] meals, r:[{k,n,h,z?}] sessions}}}
create table if not exists public.widget_plan (
  user_id    uuid primary key references auth.users on delete cascade default auth.uid(),
  data       jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and length(data::text) < 40000),
  updated_at timestamptz not null default now()
);
alter table public.widget_plan enable row level security;
drop policy if exists "own widget plan" on public.widget_plan;
create policy "own widget plan" on public.widget_plan for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2. "Ate it" and "Undo" taps, waiting for the app to open and write them into the food log. Only the "widget" function adds them;
--    the app reads its own and removes them once they're in the log.
create table if not exists public.widget_taps (
  user_id uuid not null references auth.users on delete cascade,
  day     date not null,
  pk      text not null check (length(pk) <= 90),
  eaten   boolean not null,
  at      timestamptz not null,
  meal    jsonb,
  primary key (user_id, day, pk)
);
alter table public.widget_taps enable row level security;
drop policy if exists "own widget taps read" on public.widget_taps;
drop policy if exists "own widget taps remove" on public.widget_taps;
create policy "own widget taps read"   on public.widget_taps for select to authenticated using (user_id = auth.uid());
create policy "own widget taps remove" on public.widget_taps for delete to authenticated using (user_id = auth.uid());

-- 3. Linked widgets. Only the hash of a widget's secret is kept. No policies: only the "widget" function touches it.
create table if not exists public.widget_links (
  token_hash text primary key,
  user_id    uuid references auth.users on delete cascade,
  code       text unique,
  code_until timestamptz,
  created_at timestamptz not null default now(),
  seen_at    timestamptz
);
create index if not exists widget_links_user on public.widget_links (user_id);
alter table public.widget_links enable row level security;
revoke all on table public.widget_links from anon, authenticated;
revoke all on table public.widget_plan, public.widget_taps from anon;
