-- Main character: Garmin (owner only).
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.
--
-- One row (id = 1) holding the 24-hour Garmin access token and when the last sync ran. Row level security is ON
-- and there are NO policies, so nobody can read or write this table from the browser, not even the owner.
-- Only the "garmin" Edge Function (service role) touches it. The personal API key itself is never stored here:
-- it lives only in Edge Functions → Secrets (GARMIN_PERSONAL_KEY).

create table if not exists public.garmin_cache (
  id            int primary key default 1 check (id = 1),
  access_token  text,
  expires_at    bigint,                      -- unix seconds (the token's "exp")
  issued_at     bigint,                      -- unix seconds (the token's "iat")
  last_sync     timestamptz,
  updated_at    timestamptz default now()
);

alter table public.garmin_cache enable row level security;
revoke all on table public.garmin_cache from anon, authenticated;
