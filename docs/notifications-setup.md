# Turning on notifications: Strava syncs and reminders (about 15 minutes)

When you upload a run to Strava, Strava tells our server, the server sends a notification to your phone, and tapping it opens the app, where the recap asks for your photo.

Needs Strava already connected (docs/strava-setup.md). On iPhone, notifications only work when Main character is added to the Home Screen (Share → Add to Home Screen) and opened from there (iOS 16.4 or later).

## 1. Make the keys (on your Mac)
1. Open `tools/vapid-keys.html` in Safari or Chrome (double-click it in Finder).
2. Tap **Make keys**. Keep the tab open for steps 2 and 4.
   - **Public key:** safe to share. You can send it to Claude.
   - **Private key:** a password. Only ever paste it into Supabase (step 2).

## 2. Add the secrets in Supabase
Supabase → **Edge Functions** → **Secrets**. Add:
- `VAPID_PUBLIC_KEY` = the public key
- `VAPID_PRIVATE_KEY` = the private key
- `VAPID_SUBJECT`: skip it. No email is needed: the functions use the app's web address. (If you added one already, it's fine to leave it or delete it.)
- `STRAVA_VERIFY_TOKEN` = any long random word you make up (Strava echoes it back once)

`STRAVA_CLIENT_ID` and `STRAVA_CLIENT_SECRET` are already there from the Strava setup.

## 3. Create the table
SQL Editor → **New query** → paste everything from `supabase/push.sql` → **Run**.

## 4. Deploy the function
1. **Edge Functions** → **Deploy a new function** → **Via Editor**, name it exactly `strava-hook`.
2. Paste everything from `supabase/functions/strava-hook/index.ts` → **Deploy function**.
3. Open the function's settings and turn **Verify JWT OFF** (Strava calls it directly and can't send a token; the function checks callers itself).

## 4b. Reminders (meals, log your workout, evening check-ins)
1. **SQL Editor** → **New query** → paste everything from `supabase/reminders.sql` → **Run**. This creates the `push_plan` table and a job that runs every 15 minutes. If it complains about `pg_cron` or `pg_net`, switch both on under **Database → Extensions**, then run it again.
2. **Edge Functions** → **Deploy a new function** → **Via Editor**, name it exactly `reminders`, paste everything from `supabase/functions/reminders/index.ts` → **Deploy function**.
3. Turn **Verify JWT OFF** for it, as with `strava-hook`. It's safe to leave open: each nudge goes out once a day at most, inside its own time window, so extra calls send nothing extra.

It uses the same VAPID secrets as step 2. Everyone picks their nudges in **Settings → Connections → Notifications**.

## 5. Put the public key in the app
Send Claude the **public** key (or paste it into `website/config.js` as `VAPID_PUBLIC_KEY`), and push the site.

## 6. Turn it on, on your phone
Open the app from the Home Screen → Settings (gear) → **Connections** → **Notifications** → **Turn on** → Allow.
That also registers the Strava webhook (once for the whole app) and sends you a test notification.

## If it doesn't work
- No test notification: check the four secrets are spelled exactly, then turn it off and on again.
- Test works but no notification after a run: the webhook didn't register. Turn notifications off and on again (it retries the registration), or check the function's logs in Supabase.
