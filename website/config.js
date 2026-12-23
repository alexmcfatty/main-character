// Stay Delusional: which Supabase project the website talks to.
// Both values are meant to be public: the database rules (schema.sql) decide what anyone can read or write.
// Never put the secret / service_role key or the database password in this file.
window.MC_CONFIG = {
  SUPABASE_URL: 'https://dfqnzshyxxysrmofgsfq.supabase.co',
  SUPABASE_KEY: 'sb_publishable_wxpi6TJorF0wvD42dHMGmA_CDCyB3-s',
  // Strava: the Client ID from strava.com/settings/api (public, safe here). Leave '' to hide the Strava feature.
  // The Client Secret is never put here: it lives only in Supabase → Edge Functions → Secrets.
  STRAVA_CLIENT_ID: '310912',
  // Push notifications: the VAPID PUBLIC key from tools/vapid-keys.html (public, safe here). Leave '' to hide the switch.
  // The private key never goes here: only in Supabase → Edge Functions → Secrets (VAPID_PRIVATE_KEY).
  VAPID_PUBLIC_KEY: 'BJRTMH9pnw8DmwfCRuT17xFmK6PxaB3wxmi92lGBFlCFIw_JcTygjR11ZizCNb0j48zIlG7YCo_iYuuc-fpNUHU',
};
// the "strava" Edge Function, on the same Supabase project
window.MC_CONFIG.STRAVA_FN = window.MC_CONFIG.SUPABASE_URL + '/functions/v1/strava';
// the "strava-hook" Edge Function: Strava's webhook, and the push notification sender
window.MC_CONFIG.HOOK_FN = window.MC_CONFIG.SUPABASE_URL + '/functions/v1/strava-hook';
