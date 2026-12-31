# Garmin watch app: setup

The watch app shows the next week's planned sessions from the Forge: runs, rides, swims and gym. Press START and a run, ride or swim opens in the watch's own activity. A gym session runs inside this app, on its own screens. Both save to Garmin Connect (and Strava).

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
- Add **Stay Delusional** to the watch's glances and today's session shows without opening the app. You add it where you edit the watch's list of glances.
- UP and DOWN browse the week. START loads the session on screen. For a ride it asks outside or indoors, and for a swim 25 m or 50 m pool, unless the plan says.
- A day with a run and weights shows as two sessions.
- If a watch saves a session but won't let the app open it, the screen says where it is (for example Open Pool Swim, Workouts). Garmin's simulator does this for swims and gym; runs and rides open directly.
- Rides only get a power target when the plan states one with no "or by feel" option. Runs only get a pace target when the plan states a pace.
- Everyone signed in can link a watch. Friends need the app put on their watch by cable once; after that their sessions arrive through their phone.
- Unlink in the same place. It deletes the runs and the link from the server.

## In the gym
- On the day screen, **START** begins the session. A **tap** shows what's in it first; pick an exercise there to begin at that one.
- **LAP** (bottom right): set done, which starts the rest. During a rest: go early. On a timed hold: start it.
- **UP**: the plain activity screen. If you're on it when a set starts, it stays there for sets. While a warm-up is on offer, UP logs that instead and this screen is under START. A rest always takes over.
- **DOWN**: the whole program. Pick an exercise to go to it, in any order.
- **START** (top right): pause, change a set's weight or reps, undo the last set, read the plan's note on this exercise, skip it, finish and save, or discard. Holding UP opens the same menu without pausing.
- **Tap** during a rest: 30 more seconds. Tap during a set: the program.
- **Different weight or reps?** Every set counts as done with the plan's numbers. During the rest, press **START twice** (or tap "Did 8 x 80 kg" at the bottom): the number starts on what the plan asked for (the lower end of a range like 8-10). UP and DOWN change the reps, START moves to the weight, LAP closes. A new weight carries on to that exercise's next sets. "Change this set" in the same menu does it before you lift.
- **Buzzes:** one with 10 seconds of rest left, then 3, 2, 1, then two when it's time to lift. Timed holds buzz 3, 2, 1 too.
- **Warm-up sets, only if you want to log them:** before the first set of a heavier lift, a blue button shows the next step up to your weight, such as "Warm-up 8 x 32.5". **UP** (or a tap on it) logs it and offers the next one. Ignore it and press LAP after your first real set. Warm-ups show beside the exercise in the Forge and never count as sets, bests or volume.
- **New best:** three buzzes and a green line when a set beats your best for that lift, going by weight and reps together. The finish screen counts them, with your sets and total weight.
- **It logs itself in the Forge.** When you save, the watch sends the weights and reps through the phone, and the app logs the session the next time you open it. No signal? The watch keeps it and sends it later. If the day has something the watch didn't show, such as a bulletproofing block, its sets are ticked and the session waits for you to finish it.
- If the app closes halfway, opening the same session within 3 hours offers Carry on. The first part is already saved, so the rest saves as a second activity in Garmin Connect. The Forge gets one session with everything in it.
- On the day screen, hold UP on a gym session to open it in Garmin's own Strength instead.
- It saves as a Strength activity with a lap per set and rest. An app can't write Garmin's own list of exercises and reps.
- The week's gym sessions are fetched ahead, so the phone isn't needed at the gym.

## SD Coach: one screen for runs and rides (`garmin-field/`)
A data field for the watch's own Run and Bike. It shows the step, what's left, pace or power against the target, heart rate and what's next. If the plan says something like "HR under 157", going over it turns the heart rate red and says Ease off, whatever the pace. On easy runs it never tells you to speed up. Add it once per activity, in that activity's settings: Data Screens → Add New → a custom screen with 1 field → Connect IQ → SD Coach.

## Putting it on a friend's watch
Run `~/garmin-tools/copy/gentle.sh <model>` on the owner's Mac (for example `fr265`), then plug the watch in. It waits 20 seconds, copies the app and checks it. No model means `fenix7`.

The gym screens are laid out for round watches such as the Fenix 7. On an Instinct 2 the small window covers their top lines, so it isn't ready for that one.

## Building it
`garmin-watch/` holds the source. It needs Garmin's SDK, Java and the signing key, which stay on the owner's Mac and never go in this repo.
