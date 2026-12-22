# Strava → Forge handoff

The hub now syncs Strava activities into the localStorage key **`hub.strava.v1`**. It syncs between devices like every other `hub.*` key. The Forge can read it with `JSON.parse(localStorage.getItem('hub.strava.v1'))` to match runs to planned sessions. The hub never writes to `tb.*`, so matching (and anything shown in the Forge) is the Forge session's job.

## Shape

```js
{
  athlete: { id: 12345678, name: 'Alex M' } | null,   // null = not connected (activities already synced are kept)
  last: 1797919147395,                                 // ms, last successful sync
  acts: [                                              // oldest first, only the last 90 days
    {
      id: 15123456789,                  // Strava activity id (number)
      type: 'Run', sport_type: 'TrailRun',
      start_date_local: '2026-12-22T06:10:00Z',  // LOCAL wall-clock time. Strava adds a Z, but it is not UTC.
      distance: 12400,                  // metres
      moving_time: 3695, elapsed_time: 3800,     // seconds
      average_heartrate: 152, max_heartrate: 171, // may be missing
      total_elevation_gain: 80,         // metres, may be missing
      average_speed: 3.36,              // m/s, may be missing
      name: 'Morning Run',
      manual: 0|1,                      // 1 = typed in by hand on Strava (not GPS or device proof)
      trainer: 0|1,                     // 1 = indoor (treadmill, turbo trainer)
      seen: '2026-12-22',               // the day the hub first got it
      back: 1,                          // optional: arrived the next day (base XP, uses late-log credit)
      late: 1                           // optional: arrived 2+ days later (history only, no XP)
    }
  ]
}
```

Day of an activity: `start_date_local.slice(0, 10)`. Pace for runs: `moving_time / (distance / 1000)` seconds per km.

## What the hub already does with it

- **Train directive:** an on-time, non-manual activity counts as training done and as the photo proof (GPS). It shows "via Strava". The hub's `stKind()` maps `sport_type` to run, ride, swim, walk, gym, sport or other.
- **No double count:** if a Forge log with `km > 0` exists that day, the Strava activity is ignored for counting. Forge sessions always win for XP.
- **Late-sync rule:** today counts in full. Yesterday is `back` (base XP, shares the 2-a-week late credit with the Forge's `tb.today.backdate.creditLeft`). Older is `late` (history only).
- The server also gets device-recorded activities in `public.activities` (`ext_id = 'strava:<id>'`), so its `synced_forge` score rule fires.

## Ideas for the Forge

- Match a planned run to a Strava run on the same day when the distance is within about 15%. Mark the planned session done and offer "Use Strava data" (distance, time, pace, HR).
- Use `average_heartrate` and pace to check easy runs are really easy (for the sub-2:50 marathon block).
- Weekly running km from `acts` against the planned weekly volume.
