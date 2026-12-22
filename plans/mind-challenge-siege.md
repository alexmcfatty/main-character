# Mind challenge: handoff for Siege and the hub

The Sanctum now has a daily **Mind challenge** with three games, each with one scored go a day:

- **Brain game**: a 1–3 minute game (digit span, maths sprint, colour clash/Stroop, number patterns, word recall), one type per day on a fixed rotation.
- **Gambit**: a daily chess puzzle (mate in 1 Mon–Tue, mate in 2 Wed–Fri, mate in 3 Sat–Sun).
- **Cipher**: the daily five-letter word, six guesses, the same word for everyone.

Practice (any brain game, random puzzles, full games against the chess bot, random words) is unlimited and never written anywhere.

The Sanctum does its own part. Siege and the hub still need to do theirs, described below. Nothing in siege/ or hub/ was changed.

## Where the data lives

Everything is inside `sn.v1`, so it syncs with the rest of the Sanctum:

```js
sn.v1.mind = {
  d:     { "2026-12-22": { type: "words", score: 81, best: 81, lvl: 3, r: 1 } }, // brain game: one scored result per day
  lv:    { words: 4, maths: 2 },                                               // adaptive level per type, 1–10
  c:     { "2026-12-22": [19, 0, 42] },  // Gambit: [puzzle no., slips (3 = missed), seconds]
  cr:    1012,                           // Gambit puzzle rating (starts at 1000)
  w:     { "2026-12-22": [4, 0] },       // Cipher: [guesses 1–6 (0 = missed), hard mode 0/1]
  wh:    1,                              // Cipher hard mode setting (absent = off)
  bonus: { "2026-12-22": "pb+trio" }     // Siege bonus days: tokens joined by "+"
}
```

- `d[date]` is written once, when the scored go ends (or on the next load if the app was closed mid-game, using the score reached so far). It is never overwritten that day.
- `c[date]` and `w[date]` work the same way: written once when that day's scored puzzle or word ends, never overwritten.
- `bonus[date]` is a string of **tokens joined by `+`** (split on `+`; one key per date). Possible tokens:
  - `"streak"`: today's brain game made the brain game streak a multiple of 7 (7, 14, 21…).
  - `"pb"`: today's brain game beat the previous best for that game type. The first-ever go at a type never counts, and the Sanctum writes at most one `"pb"` in any 7-day window. `"pb"` and `"streak"` never appear together.
  - `"trio"`: all three daily games (brain game, Gambit, Cipher) were finished that day. At most once a day.
  - So a day's value is one of `"pb"`, `"streak"`, `"trio"`, `"pb+trio"` or `"streak+trio"`. Older saves only have the single values, which still parse the same way.
- `sn.mind.tmp` and `sn.mind.cw` (localStorage, not synced) only hold an unfinished scored go. Ignore them.

## XP: already handled, no new channel

Finishing **any** of the three scored games ticks the practice that has `auto: "mind"` (or is named "Mind challenge") in `sn.v1.done[today]`. The hub's normal Sanctum scoring and the Supabase `tick_sanctum` claim pick it up like any other tick. It ticks once a day however many of the three are played, so Gambit and Cipher add no new XP channel. Adding the practice doesn't raise anyone's maximum XP, because the hub scores the share of the list done.

## What Siege should do (suggested)

Award a small Intel bonus once for each token of each date in `sn.v1.mind.bonus` (`value.split('+')`):

| token      | suggested Intel |
|------------|-----------------|
| `"pb"`     | +2 ◆            |
| `"streak"` | +5 ◆            |
| `"trio"`   | +1 ◆            |

For scale: the daily debrief pays 3 per directive plus up to 10 for streak, so this is at most about 14 Intel a week (one PB, one streak and seven trios), and usually far less.

- Keep a claimed list in Siege's own save keyed by date and token (e.g. `G.mind = {"2026-12-22:pb":1,"2026-12-22:trio":1}`), so each token pays once even if a token is added to a date later in the day, and so do edits made on another device.
- Only award dates within the last 14 days, so an imported or old save can't dump a pile of Intel at once.
- Show it the way the debrief does, e.g. "Mind challenge: personal best +2 ◆" or "Mind challenge: all three games +1 ◆".

## What the hub should do (suggested)

- On Today and in the + sheet, treat the Mind challenge practice like Reflect: tapping it should open the Sanctum (`show('sanctum')`) instead of ticking it by hand. Match it with `p.auto === 'mind' || /^mind challenge/i.test(p.n)`, the same way `snReflectId` matches Reflect. Until then, someone can tick it from the hub without playing. That's no worse than ticking any other practice, but it skips the game.
- Optional: show "Mind challenge done · 81" on the Sanctum tile using `sn.v1.mind.d[today]`. Gambit and Cipher results are in `sn.v1.mind.c[today]` and `sn.v1.mind.w[today]` if the tile should show them too (e.g. "Chess ✓ · Word 4/6").
- `mindToday()` in the hub only looks at the brain game (`mind.d`). If someone plays only Gambit or Cipher, the practice is still ticked, so the hub's "done" toast still fires; it just won't show a score.
