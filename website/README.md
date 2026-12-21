# Main character: moving to a website with Supabase

The hub is already built so the move is a plug-in, not a rebuild. Nothing here calls an outside service until you connect it.

## What's already in the hub
- **Sync layer** (`window.MainCharacterSync`): watches every key the tools save (`tb.`, `ds.`, `sn.`, `ml.`, `hub.`, `wfplan`), records a hash and change time per key in `hub.sync.v1`, and pushes changes to whatever adapter is connected. Newest change wins, key by key. On claude.ai no adapter is connected, so nothing leaves the device.
- **Social adapter** (`window.MainCharacterSocial`): the rivals board, feed, likes, comments and photos all go through one interface (`put`, `watch`, `upload`, `imgUrl`). On claude.ai it uses the artifact database; on the website the Supabase version replaces it.
- The tools need **no changes**. They keep saving to localStorage and the hub syncs them.

## Data contract (what gets synced)
| Key | Tool | What it holds |
|---|---|---|
| `tb.v2` | Forge | programs, logs (`date, name, ex[].sets [w, r, done]`), custom programs, settings |
| `wfplan.v1`, `hub.food.v1` | Lab | meal plan state, food settings, imported plans |
| `hub.profile.v1`, `hub.week.v1` | shared | profile (sex, age, cm, kg, goal), training week |
| `ds.v1` | Dojo | standards (`h`, optional weekdays `w`), ticks by date (`done`) |
| `sn.v1` | Sanctum | practices (`p`), ticks (`done`), gratitudes (`g`), journal (`j`) |
| `ml.*`, `hub.money.lv` | Vault | pay, categories, portfolio, check-ins, freedom date, money level |
| `hub.game.v1` | hub | directives ticked, zones, level, mode, stakes, debriefs, settings |
| `hub.vitals.v1` | hub | workouts (`a`) and sleep (`s`) |
| `hub.proof.v1` | hub | your posts (private photos stored as small thumbnails) |

## Steps when you build the site
1. Create a Supabase project (the free plan allows 2 active projects, so pause one if needed).
2. Run `schema.sql` in the SQL editor. It creates `saves`, `players`, `feed`, `reacts`, `activities`, `sleep`, the `proof` photo bucket, and row level security on all of them.
3. Host the six HTML files (`index.html` hub, `train.html`, `fuel.html`, `dojo.html`, `vault.html`, `sanctum.html`) on Vercel or Netlify, all in one folder.
4. Add a sign-in page (Supabase Auth: email link or Google). After sign-in, load supabase-js and `supabase-adapter.js`, then call `connectMainCharacter(supabase)`.
5. First sign-in on a device pulls everything the account has; from then on every change syncs automatically, including between phone and laptop, live.
6. Optional: Edge Functions for Strava, Garmin, Oura or Apple Health write into `activities` and `sleep`; the adapter merges them into Body data on each load. Real push notifications also need the website.

## Things to decide later
- Moving people's existing claude.ai data across: they copy their save code (Settings → Backup) on claude.ai and paste it on the website once.
- Whether the rivals board and feed are global or friends-only (add a `friends` table and tighten the read policies).

## People and messages (added 18 Dec 2026)
- On claude.ai, the `msgs/{uid}` document holds each person's outbox `{out:{to:[{t,at}]}, req:{to:{at,t}}}`. Anyone with the hub's data could read it, and the app tells people so.
- On the website, `supabase-adapter.js` turns the same calls into `connects` and `messages` rows (see schema.sql). Only the sender and recipient can read them, and a message can only be sent once both people have connected.
- Profiles (`pf`: goals, state, age band, bio) ride on the player row and are only included while the person has "show me" switched on.
- Watch screenshots: on claude.ai the hub asks Claude to read them directly (`sample` with images). The website has no Claude in the page, so it falls back to the copy-prompt route unless you add a server call later.
- Weekly check-ins: the Monday debrief is shared as `ci {w, hit, next, at}` with mutual connections. Nudges are `nd {uid: week}`. On the website both go in `checkins`, which only mutual connections can read.
- Profile prompts ride on `pf.pr` [{q, a}] on the player row. Crews with room are worked out from each player's `crew` and `crewN`.
- Groups: one per zone per person, up to 20 members. The player row carries `grps {zone: {k, n, f, g, o, b, bn}}` and `wz {zone: XP this week}`. A group's target counts only its zone's XP: each active member brings `tgt / nz`. The founder (`o`) owns the name and band. Bands (`b` = founder uid ~ slug, `bn` = name) link one founder's groups across zones.
- Group chat: on claude.ai each person's last 20 posts per group sit in `msgs/{uid}.gw {groupKey: [{t, at}]}`. On the website they become `group_posts` rows, readable only by current members (`in_group()`).

## Garmin and Strava (added 21 Dec 2026)

Other companies' APIs are fine. Only the Anthropic API is off limits (it would run on your bill). Both need a server, because the OAuth client secret can't sit in the page. Use Supabase Edge Functions for the OAuth callback and the webhooks.

**Garmin (first).** Apply to the Garmin Connect Developer Program early, because approval takes weeks.
- Activity API: finished activities arrive by webhook. Match each one to that day's planned session (same date, same kind: run, ride or strength) and tick it.
- Training API: push each upcoming program session to the person's Garmin calendar as a structured workout, so it appears on the watch on the right day. Re-push when the plan changes (swap, missed day, new block).

**Strava (second).** It has a webhook for new activities. A new app is capped at very few users until Strava reviews it.
- Strava's terms (check the current version before launch) only let a person's Strava data be shown to that person. So:
  - The private log on their own profile holds everything from Strava: distance, time, pace, heart rate, map. Only the owner sees it.
  - A Strava run ticks the session and starts the usual "Snap a photo to bank it" prompt. The public post is their own camera photo plus app-made facts: the session name from our plan ("Week 3 · tempo run"), "done", streak and XP. No Strava numbers, map or pace go on the feed.
  - If they want numbers in the post, they type them in the caption themselves.
- Keep a `source` field on each imported activity (`garmin` / `strava` / `manual`) so feed rules can tell them apart.

## Proof and stopping lying (added 21 Dec 2026)

- **"View on Strava" link on a post.** Store the Strava activity id, never its numbers, and link to `strava.com/activities/{id}`. Linking isn't displaying, and Strava's brand rules ask for exactly this wording. Whether others can open it depends on the athlete's own Strava privacy settings.
- **Strava link on the profile.** An optional field the person fills in themselves.
- **Trust levels on each logged session:** `synced` (Garmin or Strava) > `photo` (live camera photo, already required for food and training) > `manual`. All three still count for the person's own streak and XP.
- **Competitions only count proven work.** Leaderboards, group targets and head-to-heads use only `synced` or `photo` sessions. Lying then only fools the liar.
- **Quiet outlier check.** Numbers far beyond someone's history (for example a 20%+ PR jump, or a pace much faster than their level) are held off leaderboards until a synced activity backs them up. There is no public flag and no penalty.
- The bullshit button stays penalty-free (your call). Crews of mates are the main lie detector.
