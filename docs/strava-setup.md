# Connecting Strava (about 10 minutes)

Works on a phone or a Mac. Most Garmin, Coros and Apple watches already sync to Strava, so this covers Garmin as well.

The **Client ID** is public, so you can share it with Claude.
The **Client Secret** is a password. Never paste it into a chat, a file or config.js. It only goes in Supabase (step d).

## a. Create the Strava app

1. Sign in at https://www.strava.com/settings/api
2. Fill in the form exactly like this:
   - **Application Name:** `Main character`
   - **Category:** `Training`
   - **Club:** leave blank
   - **Website:** `https://alexmcfatty.github.io/main-character/`
   - **Application Description:** `Gamified self-improvement app. Counts your workouts as training.`
   - **Authorization Callback Domain:** `alexmcfatty.github.io` (just the domain: no https://, no slash)
3. Tick the terms box and tap **Create**. If it asks for an icon, upload `website/pwa/icon-512.png`.
4. You'll see **Client ID** (a short number) and **Client Secret** (a long code, hidden). Keep this page open for step d.

## b. Create the table

1. Open https://supabase.com/dashboard/project/dfqnzshyxxysrmofgsfq
2. Left menu: **SQL Editor** → **New query**.
3. Paste everything from `supabase/strava.sql` → **Run**. It should say "Success. No rows returned".

## c. Add the function

1. Left menu: **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Name it exactly `strava`.
3. Delete the sample code, paste everything from `supabase/functions/strava/index.ts`, then tap **Deploy function**.
4. Leave **Verify JWT** (sometimes labelled "Enforce JWT verification") **on**.

## d. Add the two secrets

1. **Edge Functions** → **Secrets** (in some dashboards: Project Settings → Edge Functions).
2. Add a secret: name `STRAVA_CLIENT_ID`, value = the Client ID from step a.
3. Add another: name `STRAVA_CLIENT_SECRET`, value = the Client Secret from step a. (Tap "Show" on the Strava page, copy, paste here only.)
4. **Save**. You don't need to add SUPABASE_URL or the service role key: Supabase provides those to the function itself.

## e. Tell Claude the Client ID

Send Claude the **Client ID** (the number, not the secret). Claude adds it to `website/config.js`, and Connect with Strava appears in **Settings → Connections** and on **You → Body**. Until then the app shows "Coming soon".

## After it's live

- Open the website in Safari or Chrome (not the home-screen app) for the first **Connect with Strava**. After that it also works in the home-screen app, because the connection is saved to your account.
- On Strava's screen, keep **"View data about your activities"** ticked, or nothing can sync.
- **If Connect fails with "Invalid JWT" (401):** your project uses the newer JWT signing keys. Turn Verify JWT off for the `strava` function. It's still safe: the function checks every caller's sign-in itself.
- To disconnect: Settings → Connections → Disconnect. That also removes access on Strava's side.
