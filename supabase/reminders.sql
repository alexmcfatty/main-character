-- Stay Delusional: reminders (today's session, log your workout, meals, Dojo, Vault, Sanctum, streak, weekly).
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.
-- Needs push.sql first (the push_subs table).

-- 1. One small row per person. The app writes it whenever it's open, the reminders job reads it.
--    It holds only what's needed to decide on a nudge: time zone, switches, the week's planned sessions and times,
--    whether each was done, how many foods were logged today, and when the app was last open. No food names, no journal.
create table if not exists public.push_plan (
  user_id    uuid primary key references auth.users on delete cascade default auth.uid(),
  tz         text not null default 'Australia/Sydney',
  prefs      jsonb not null default '{}'::jsonb,   -- {strava, plan, train, meals, dojo, vault, sanctum, streak, checkin, weekly}: false = off
  days       jsonb not null default '{}'::jsonb,   -- {"2026-12-23": {"tr": "Run · 5 km easy", "at": "06:00", "done": false}}
  food       jsonb not null default '{}'::jsonb,   -- {"2026-12-23": [1,0,0,0]}  foods logged at breakfast, lunch, snack, dinner
  lab        boolean not null default true,        -- the Lab is switched on
  t          jsonb not null default '{}'::jsonb,   -- today's state: {d, q:{std,sn,track}, streak, left, z:{zone:on}, ck:{k,n,m}, pw:{z,n,at} (photo waiting), chk (workout to check), hb:[done,due], pl (protein left, g)}
  opened_at  timestamptz,
  sent       jsonb not null default '{}'::jsonb,   -- written by the job: {"d": "2026-12-23", "k": ["food"]}
  updated_at timestamptz default now()
);
alter table public.push_plan add column if not exists t jsonb not null default '{}'::jsonb;
alter table public.push_plan enable row level security;
drop policy if exists "own push plan" on public.push_plan;
create policy "own push plan" on public.push_plan for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2. Run the "reminders" Edge Function every 15 minutes.
--    (Database → Extensions: turn on pg_cron and pg_net first if this errors.)
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('reminders') where exists (select 1 from cron.job where jobname = 'reminders');
select cron.schedule('reminders', '*/15 * * * *', $$
  select net.http_post(
    url     := 'https://dfqnzshyxxysrmofgsfq.supabase.co/functions/v1/reminders',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body    := '{}'::jsonb
  );
$$);
