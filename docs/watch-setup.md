# Garmin watch app: setup

The watch app shows the next week's planned runs from the Forge. Press START and the run opens in the watch's own Run activity, which records it and saves to Garmin Connect (and Strava) as usual.

## Server (once)
1. Supabase → **SQL Editor** → New query → paste all of `supabase/watch.sql` → **Run**.
2. Supabase → **Edge Functions** → **Deploy a new function** → name it `watch` → paste all of `supabase/functions/watch/index.ts` → **Deploy**.
3. Open the `watch` function's settings and turn **Verify JWT off** (the watch has no Supabase sign-in; the function checks the watch's own secret instead).

No secrets to add.

## Link the watch
1. Open **Stay Delusional** on the watch, with the phone nearby. It shows a 6-character code.
2. In the app: Settings → **Connections** → **Garmin watch app** → type the code → **Link watch**.
3. The watch shows your runs within a few seconds.

## Good to know
- Your phone must be nearby to load a run. The last one you loaded stays on the watch and opens without it.
- The app sends the next 7 days whenever the plan changes and you open it.
- UP and DOWN browse the week. START loads the run on screen.
- Runs only for now. Gym sessions, rides and swims aren't sent.
- Only the app's owner sees the panel until the watch app is in Garmin's store.
- Unlink in the same place. It deletes the runs and the link from the server.

## Building it
`garmin-watch/` holds the source. It needs Garmin's SDK, Java and the signing key, which stay on the owner's Mac and never go in this repo.
