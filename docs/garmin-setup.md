# Connecting your own Garmin (owner only, about 10 minutes)

This uses Garmin's **Personal API**: a key you make for your own Garmin data. Garmin says it's not for apps serving other people and the key must never be shared, so in Main character it works **only for your account**. Everyone else sees a "Coming soon" Garmin row that points them to Strava.

**The key is a password.** Don't paste it into a chat (including Claude), a file, `config.js` or GitHub. It only goes in Supabase (step d).

## a. Create your personal API key

1. On a computer, sign in at https://connect.garmin.com/app/settings/personalApiToken
2. Tap **Create Key**.
3. Read and accept the terms.
4. Expiry: choose **1 year**. Write the expiry date down; you'll use it in step d.
5. Tap **Create**. Garmin shows the key **once only**. Copy it and keep that tab open until step d. Don't send it to Claude.
6. Tap **Done**.

## b. Find your Supabase user id

1. Open https://supabase.com/dashboard/project/dfqnzshyxxysrmofgsfq
2. Left menu: **Authentication** → **Users**.
3. Find your email, tap the row, and copy the **UID** (a long id like `1a2b3c4d-…`).

## c. Create the table

1. Left menu: **SQL Editor** → **New query**.
2. Paste everything from `supabase/garmin.sql` → **Run**. It should say "Success. No rows returned".

## d. Add the secrets (before the function)

1. **Edge Functions** → **Secrets** (in some dashboards: Project Settings → Edge Functions). Secrets can go in before the function exists.
2. Add `GARMIN_PERSONAL_KEY` = the key from step a.
3. Add `OWNER_UID` = your UID from step b.
4. Optional, recommended: add `GARMIN_KEY_EXPIRES` = the expiry date as `YYYY-MM-DD` (for example `2027-12-22`). The app then warns you 3 weeks before it runs out.
5. **Save**. Close the Garmin tab. You don't need to add SUPABASE_URL or the service role key: Supabase gives those to the function itself.

## e. Add the function

1. Left menu: **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Name it exactly `garmin`.
3. Delete the sample code, paste everything from `supabase/functions/garmin/index.ts`, then tap **Deploy function**.
4. Leave **Verify JWT** on. (If the app later shows Garmin as "Coming soon" for you too and the function logs say "Invalid JWT", turn Verify JWT off for `garmin`, as with Strava. It's still safe: the function checks every caller's sign-in itself and only answers your UID.)

## f. Turn it on in the app

1. Open the website, signed in as you.
2. **Settings** → **Connections** → **Garmin (personal)** → **Sync now**.
   - The first sync brings in the last 14 days. After that the app syncs by itself when you open it (every 30 minutes at most).
   - If you see "Coming soon" instead: open https://staydelusional.app/?garmin=check once. That re-checks straight away (normally the app checks once a day, or hourly after an error). Still "Coming soon"? Check `OWNER_UID` is your UID exactly (step b) and the function is named `garmin`.
3. Your health dashboard is on **You** → **Body**: a call for today (from HRV, resting heart rate, sleep and training load against your own last 28 days), then sleep, heart, training, energy, weight and steps. The same call shows as one line on Today. The first sync fetches the last 90 days. Nights of 7 hours or more earn sleep XP from the day you connect. Today's Garmin workout ticks your training directive, and a session that also came through Strava counts once.

## First-time check (with Claude)

**The Engine Room** is the zone for all of this: today's call, sleep, heart, energy, steps and goals. It switches itself on once Garmin data arrives; everyone else can turn it on in Zones, type in their sleep and tick a walk. Two daily tasks pay 50 XP each (sleep in, steps or a walk), plus 50 for a night of 7 hours or more. Training and weight charts stay in You → Body. It has no groups, because the database only allows the first five zones.

**Goals that track themselves** (in the Engine Room, or You → Body when it's off): sleep, bedtime, steps, weekly sessions, hours and km, intensity minutes, resting heart rate, VO2 max and weight. Daily wins pay 10 XP, weekly 30, longer ones 100. Everyone gets the ones Strava and their own logs can fill; the rest need Garmin. The watch also ticks Dojo standards and your own directives when their name states something it can prove, such as "In bed by 11pm" or "10,000 steps". It never unticks anything, and a tick you take off stays off. Training still needs its photo.

The dashboard lists anything that isn't coming through, and the function's log in Supabase then names the fields Garmin sent that it didn't recognise (names only, never your numbers).

Garmin hasn't published the exact names of the fields its data comes back in, so the function guesses Garmin Connect's usual names. To check them, ask Claude to add a one-off "probe" button, or run this in the browser console on the website while signed in:

```js
const {data}=await MC_SB.auth.getSession();
await (await fetch(MC_CONFIG.SUPABASE_URL+'/functions/v1/garmin',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token,apikey:MC_CONFIG.SUPABASE_KEY},body:'{"action":"probe"}'})).json()
```

It lists which Garmin endpoints answered and the **field names** they sent back (no values, no key). Send that list to Claude if any tile stays empty.

## When the key expires (or Garmin rejects it)

The app shows "Needs fixing" or "Your Garmin key expires in N days".

1. Make a new key (step a; choose 1 year again).
2. Supabase → **Edge Functions** → **Secrets** → edit `GARMIN_PERSONAL_KEY` → paste the new key → **Save**.
3. Update `GARMIN_KEY_EXPIRES` to the new date (if you added it).
4. In the app: **Settings** → **Connections** → **Sync now**.

Nothing else changes. To stop Garmin entirely, delete the `GARMIN_PERSONAL_KEY` secret and delete the key on Garmin's page.
