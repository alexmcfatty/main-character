# Garmin watch app: setup

The watch app shows the next week's planned sessions from the Forge: runs, rides, swims and gym. Press START and the session opens in the watch's own activity (Run, Bike, Bike Indoor, Pool Swim, Strength), which records it and saves to Garmin Connect (and Strava) as usual.

## Server (once)
1. Supabase → **SQL Editor** → New query → paste all of `supabase/watch.sql` → **Run**.
2. Supabase → **Edge Functions** → **Deploy a new function** → name it `watch` → paste all of `supabase/functions/watch/index.ts` → **Deploy**.
3. Open the `watch` function's settings and turn **Verify JWT off** (the watch has no Supabase sign-in; the function checks the watch's own secret instead).

No secrets to add.

## Link the watch
1. Open **Stay Delusional** on the watch, with the phone nearby. It shows a 6-character code.
2. In the app: Settings → **Connections** → **Garmin watch app** → type the code → **Link watch**.
3. The watch shows your sessions within a few seconds.

## Good to know
- Your phone must be nearby to load a session. Ones you've loaded stay on the watch while they're still in your plan, and open without it.
- The app sends the next 7 days whenever the plan changes and you open it.
- Each sport has its own colour and symbol: runs red, swims blue, rides green, gym orange.
- It keeps at most 7 of its own sessions saved on the watch and removes the oldest itself. A watch has room for about 25 workouts from every app together. If other plans fill it, the app clears its own saved ones and tries again, then says Full: delete a workout. It never deletes workouts it didn't make.
- UP and DOWN browse the week. START loads the session on screen. For a ride it asks outside or indoors, and for a swim 25 m or 50 m pool, unless the plan says.
- A day with a run and weights shows as two sessions.
- If a watch saves a session but won't let the app open it, the screen says where it is (for example Open Pool Swim, Workouts). Garmin's simulator does this for swims and gym; runs and rides open directly.
- Rides only get a power target when the plan states one with no "or by feel" option. Runs only get a pace target when the plan states a pace.
- Everyone signed in can link a watch. Friends need the app put on their watch by cable once; after that their sessions arrive through their phone.
- Unlink in the same place. It deletes the runs and the link from the server.

## Putting it on a friend's watch
Run `~/garmin-tools/copy/gentle.sh <model>` on the owner's Mac (for example `fr265`), then plug the watch in. It waits 20 seconds, copies the app and checks it. No model means `fenix7`.

## Building it
`garmin-watch/` holds the source. It needs Garmin's SDK, Java and the signing key, which stay on the owner's Mac and never go in this repo.
