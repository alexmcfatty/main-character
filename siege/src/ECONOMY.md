# Siege economy and balance (owner: Economy)

Code: `10-economy.js` (tables, real-life power, loot, hideouts), `30-game.js` (UI, battle), `35-sim.js` (balance harness), `50-input.js` (hooks).
Every number below is in those files; change the tables there and re-run the simulation.

## 1. Design rules
1. **Real life is the only source of power.** Credits come from XP. Raids need trained crews, and crews come from directives (1 free + 1 per directive, max 4; after the first week, no directive = no crew). Intel comes from raids, the daily debrief (directives + streak) and one-off goals. Nothing can be bought with money and nothing can be farmed: the raid cap is set by real life.
2. **Small wins daily, a big one weekly early on.** Cheap decor and traps (5 to 30 cr) are affordable every day; a meaningful upgrade every 2 to 4 days; a Manor upgrade about weekly early, slowing later (Clash pacing: fast early town halls, long tail).
3. **Matched growth, so nothing is nerfed.** Every level multiplies health and damage by the same `GROW = 1.25` for raiders and for defences. New levels and raiders are added by extending tables, never by weakening existing numbers.
4. **Loot respects difficulty.** Like Clash's loot penalty, hideouts below your Manor pay less, harder ones pay more, and rival raids (real players, or bots until mates join) keep something worth hitting at every level.

## 2. Research notes (what we borrowed from Clash of Clans and similar)
- **Loot penalty** (used for story and rivals): Clash pays less when you attack a lower Town Hall. The commonly quoted table is 90% for 1 level lower, 50% for 2, 25% for 3, 5% for 4+, with no penalty at the same or a higher level. Supercell confirms the penalty exists but doesn't publish the numbers. We use the same shape and add a bonus for punching up (+20% per level, up to +60%).
- **Troop unlocks**: troops need a building level *and* a Town Hall level (e.g. the Healer at Barracks 8 / Town Hall 6). Troop *levels* are capped by the Laboratory. We fold both into the Armoury: its level unlocks raider types and caps raider level, and the Armoury itself can't pass your Manor level.
- **Defence caps by Town Hall**: each Town Hall level raises the max level and the count of each defence. That is our `LVCAP` and `lim` tables.
- **Daily return**: Clash uses collectors, the daily star bonus and builder time. We can't use passive income (that would be farming without effort), so the daily hooks are the debrief, the first-win bonus, crews trained by directives and today-only zone bonuses.

Sources: [Clash for Dummies: loot penalty explained](https://clashfordummies.com/2015/06/04/clash-of-clans-loot-penalty-explained), [Clash guides with Dusk: how the loot system works](https://clashguideswithdusk.net/2017/03/how-the-loot-system-works/), [Supercell support: multiplayer and trophies](https://ingame.support.supercell.com/clash-of-clans/en/articles/about-multiplayer-and-trophies.html), [Supercell: Ranked update release notes](https://supercell.com/en/games/clashofclans/blog/release-notes/get-ready-for-ranked-update), [Bloxodes: Clash of Clans troops](https://bloxodes.com/wiki/clash-of-clans/troops), [Zathong: Clash of Clans troops](https://zathong.com/clash-of-clans-troops/), [Supercell: TH14 patch notes (Laboratory caps)](https://supercell.com/en/games/clashofclans/blog/release-notes/full-patch-notes-th14-update), [Supercell: TH12 new troop levels](https://supercell.com/en/games/clashofclans/blog/news/town-hall-12-new-troop-levels/). Sources disagree on some exact numbers, so we use them for the shape, not as figures to copy.

## 3. Currencies
| Currency | Earned from | Spent on |
|---|---|---|
| Credits | 1 per 10 lifetime XP (`XPC`), plus raid loot | buildings, upgrades, traps, decor |
| Intel ◆ | raid stars, first win of the day (+8), daily debrief (3 per directive done + streak up to 10), goals (one-off, 10 to 150), Statue perk | raider training in the Armoury |

`credits = floor(tot/10) + G.loot - G.spent` (same sum the hub shows). Intel is stored as a balance in `G.intel`.
Typical day (400 to 700 XP, 2 to 3 directives): about 55 cr from XP, 20 to 35 cr from raids, about 35 to 45 Intel. Raids are capped by directives, so all of it comes from real life.
**Skipping real life**: after week 1, a day with no directive gives 0 raids and 0 XP, so 0 credits and 0 Intel (no debrief either); readiness then drops (section 6). A player who skips a week loses about 560 cr, about 280 Intel and starts the next week at 70 to 85% crew power.

## 4. Buildings and the Manor
Manor levels 1 to 8. `LVCAP` (max level of other buildings) by Manor level: 2, 2, 3, 3, 4, 4, 5, 5. The Armoury follows the Manor (Armoury level ≤ Manor level, max 8).
Costs (credits; first number = build, then each upgrade). The Dojo discount (up to 15%) applies to all of them.

| Item | Costs | Owned at Manor 1..8 |
|---|---|---|
| Manor | –, 120, 250, 400, 600, 800, 1050, 1350 | 1 |
| Turret | 30, 40, 70, 120, 190 | 1 2 2 3 3 3 4 4 |
| Sniper nest (hits flyers) | 45, 55, 90, 150, 230 | 0 1 1 1 2 2 3 3 |
| Mortar pit (splash, min range 1.6) | 90, 90, 140, 220, 320 | 0 0 1 1 1 2 2 2 |
| Barricade | 3, 5, 8, 12, 18 | 8 12 16 20 24 28 32 36 |
| Vault (+4..12% loot each) | 40, 45, 80, 130, 200 | 1 1 1 1 2 2 2 2 |
| Armoury (crew 20/28/36/44/52/60/68/76) | 60, 60, 110, 180, 280, 400, 550, 720 | 1 |
| Proximity mine (hidden, 1 use) | 20 | 0 2 2 3 3 4 5 6 |
| Spike strip (slow + damage) | 30 | 0 0 1 2 2 3 3 4 |
| Street lamp | 5 | 2 4 6 … 16 |
| Park bench | 8 | 1 … 8 |
| Banner (+1% dmg) | 12 | 1 2 2 3 3 4 4 5 |
| Gargoyle (+1% hp) | 30 | 0 1 2 2 3 3 4 4 |
| Statue (+1 Intel per win) | 70 | 0 0 1 1 1 2 2 2 |
| Garage 2×2 (+8% speed) | 200 | from Manor 4 |
| Helipad 2×2 (+4 s, +3% hp) | 320 | from Manor 6 |

Health and damage per level = base × 1.25^(level−1) (`lvl()`), tables generated to level 8 for headroom.

**Time to a fully built base** (all caps at that Manor maxed, 5% average Dojo discount):

| Manor | Full base (cr) | Days at 60 cr/day | 80 cr/day (typical) | 110 cr/day |
|---|---|---|---|---|
| 1 | 237 | 4 | 3 | 2 |
| 2 | 694 | 12 | 9 | 6 |
| 3 | 1,928 | 32 | 24 | 18 |
| 4 | 2,938 | 49 | 37 | 27 |
| 5 | 5,575 | 93 | **70 (10 weeks)** | 51 |
| 6 | 7,780 | 130 | 97 | 71 |
| 7 | 12,954 | 216 | 162 | 118 |
| 8 | 15,172 | 253 | 190 (about 6 months) | 138 |

A player who upgrades the Manor as soon as they can (as Clash players do) hits Manor 2 in 2 days, Manor 3 in about a week, Manor 4 in about 2 to 3 weeks, then slows down. A new player can afford a barricade, lamps or a Turret upgrade in their first session, and the first raid always pays.
The HUD's goal bar always shows the next Manor upgrade ("Manor 3: 240/400"), then, once maxed, the cheapest remaining upgrade.

## 5. Raiders
Unlock by Armoury level; raider level is capped by the Armoury level (max 5, `TMAX`). Level = ×1.25 health and damage. Intel to reach levels 2..5 = u, 2u, 3.5u, 6u.

| Key | Name | Armoury | Space | HP | Dmg/rate | Speed | Role | Countered by | u (Intel) |
|---|---|---|---|---|---|---|---|---|---|
| brawler | Enforcer | 1 | 1 | 130 | 15/0.8 s | 1.15 | frontline, nearest | mortars, mines | 20 |
| archer | Marksman | 1 | 1 | 50 | 11/0.8 s, range 3 | 1.25 | ranged | turrets, mortars | 20 |
| breaker | Breacher | 2 | 2 | 70 | 14 ×8 vs walls, splash, dies | 1.6 | opens barricades | Sniper nests | 30 |
| heavy | Bruiser | 3 | 5 | 650 | 24/1.3 s | 0.7 | tank, defences only | massed turrets | 40 |
| blur | Blur (speedster) | 4 | 3 | 95 | 12/0.4 s | 3.1 | hits Sniper nests and Mortars first | spikes, turrets | 50 |
| warden | The Warden (hero) | 4 | 0, one per raid | 1100 | 42/1 s | 1.1 | Slam: 260 dmg r2.4, stuns defences r3.2 for 3 s | wasting the Slam | 60 |
| glider | Glider (flyer) | 5 | 4 | 230 | 32/1.2 s | 1.4 | flies over walls and traps, defences only | only Sniper nests hit air | 60 |
| mender | Mender (medic) | 5 | 6 | 280 | heals 26/s in r2.6 | 1.1 | healer, no attack | mortars | 60 |
| shade | Shade | 6 | 3 | 160 | 40/1.1 s, first hit ×3 | 1.5 | untargetable for 4 s | splash after reveal | 70 |
| spark | Arc | 7 | 4 | 120 | 26/1.4 s, chains to 3 (×0.7 each) | 1.1 | chain lightning | turrets, mines | 80 |
| titan | Colossus | 8 | 12 | 1800 | 48/1.6 s, splash, ×3 walls | 0.55 | walks through walls | massed turrets | 90 |

Maxing every raider costs about 7,250 Intel (about 6 months at 40 a day), a long tail on purpose.

## 6. Real-life power (the core loop)
Everything a raider gets from real life is in `power()`:
- **Raider health** = base × level × (1 + hp%) × readiness, with hp% = streak 2%/day (max 20) + Forge power level (max 15) + gargoyles + 5 if Lab done today, capped at **45%**.
- **Raider damage** = base × level × (1 + dmg%) × readiness, with dmg% = level/2 (max 15) + Forge power level (max 15) + banners + 10 if Forge done today, capped at **45%**.
- **Readiness** = 70% + 30% × min(1, active days in the last 7 / 5). Full for the first week. Missing days soften the crew but never below 70%, so coming back is always worth it (forgiving, not punitive).
- **Loot** × (1 + vaults) × (1 + Vault power level (max 15) + 10 today + streak 2%/day (max 20)).
- **Dojo**: building discount = Dojo level/2 (max 10%) + 5% today.
- **Mind**: +1 s raid time per 4 levels (max +4 s); Warden Slam recharge 10 s − 0.35 s/level (min 3 s); starts charged if done today.
- **Lab**: Mender healing + 2%/level (max 30%) + 10% today.

Zone power level = min(20, floor(√(effective zone XP / 40))): 1,000 XP = 5, 4,000 = 10, 9,000 = 15, 16,000 = 20.

**Zones are optional (no power is locked behind one zone).** The hub lets people switch zones off (`hub.game.v1`.zones). Effective zone XP:
- an active zone: its lifetime XP × (number of active zones / 5)
- a switched-off zone: (sum of XP in active zones) / 5

The same total XP gives the same power whatever zones you use. Simulated check (`35-sim` notes): 10,000 XP spread over 5 zones (2,000 each) gives power level 7 in every zone; 10,000 XP over just Forge and Dojo (5,000 each) also gives level 7 in every zone. A switched-off zone's *today* bonus is earned by doing every zone you do use today, just as a 5-zone player has to do all five. The Mind zone is about calm, learning, journaling or reflection (or faith if that's theirs); its powers are never called anything religious, and with it off they run on your other zones ("Raid time: powered by your Forge and Dojo").

Shown to the player: the Power stat in the HUD (crew power % = √((1+hp)(1+dmg)) × readiness), the dock's "Today" line (e.g. "Train today: +10% raider damage"), the Power screen (every zone, what it powers, done today or not, streak, level, readiness, directives) and the How it works screen.

## 7. Raids: crews, story, rivals, loot
**Crews (the daily allowance).** Every raid uses one trained crew. Each directive finished today trains one crew instantly, plus 1 free crew a day, max 4 (after the first week the free crew needs at least 1 directive done). There are no timers: real life is the only speed-up. Crews don't carry over to tomorrow, so no day can ever have more than 4 raids (stored crews that carried over would let a player bank 4 and earn 4 more). Crew quality is \`power()\`. The UI shows "Crew 3/4 ready · +22% health · +18% damage · Next crew: finish a directive" (it uses the directive's name if the hub sends \`next\`).

**Story mode**: 5 chapters × 10 levels = 50 levels (\`NAMES\`, \`CHAPTERS\`). Tier = 1 + floor(level × 8/50), with difficulty (frac 0.6 to 1.0) ramping inside each tier; the 10th level of each chapter is a boss (frac ≥ 0.95). 1 star on a level opens the next. A chapter opens with 18 of the previous chapter's 30 stars (\`CH_GATE\`).
- Story pays **once**: credits = 50% (\`STORYF\`) of LOOT[tier] × new stars/3; Intel = INTEL[tier] × new stars + 2 × stars. Replays pay nothing.
- Whole story, every star: about 1,160 cr base (about 1,400 with typical bonuses) plus about 1,000 Intel. Finite and front-loaded, like Clash's goblin map.
- Simulated (typical effort, raiding at your own level): chapter stars 21.5, 12.3, 19.5, 14.5, 18.8. So chapters 1, 3 and 5 open on the first pass, and chapters 2 and 4 need a Manor upgrade and a replay to reach 18. That's intended: the gate pulls you back to your base.

**Rival raids**: up to 3 opponents from \`mc.opp\` (other players' latest bases, supplied by the hub), matched within ±1 Manor level when possible, then by trophies. With none, 3 bot rivals (Manor −1, same, +1; frac 0.7) stand in, and the screen says "Rivals appear once your mates join". Rival bases get the same hideout strength factors (section 8), so balance is the same. Defenders lose nothing.
- Rival pays **every time**: credits = 20% (\`RIVALF\`) of LOOT[their Manor] × stars/3; Intel = 2 × stars + 1.
- Trophies: win (1+ stars) +clamp(8 + 5 × stars + (their − yours)/25, 4..30); loss −clamp(10 − (their − yours)/25, 3..20); never below 0. Leagues: Alley 0, Street 150, Precinct 350, District 600, Borough 900, Skyline 1300, Legend 1800 (badge only, no loot bonus, so nothing snowballs). \`sg.v1\` holds \`tr\` (trophies) and \`trBest\`.
- Simulated bot rivals at your level, typical effort: 2.4, 1.5, 1.8, 2.9, 2.0, 2.8, 2.8, 2.8 stars (Manor 1 to 8).

**Everything** × relative multiplier (target tier − your Manor): +3 or more 160%, +2 140%, +1 120%, same 100%, −1 90%, −2 50%, −3 25%, −4 or more 8%. Credits also × (1 + vaults) × (1 + loot bonus). +8 Intel for the first win of the day; +1 per Statue on a win. Cards show the payout ("26 cr · 14 ◆", rivals also "+23/−9🏆"); cards at 50% or less are greyed "Low value".

**Daily income** (credits; 550 XP/day = 55 cr, 3 crews/day, typical bonuses about ×1.2):

| Stage | Story-heavy (3 story) | Rival-heavy (3 rival) | Typical mix | Total with XP |
|---|---|---|---|---|
| Early (Manor 2) | about 20 (finite) | about 10 | about 16 | **about 71** |
| Mid (Manor 4) | about 40 (finite) | about 18 | about 28 | **about 83** |
| Late (Manor 6) | about 65 (finite) | about 30 | about 44 | **about 99** |
| Story finished | 0 | about 30 to 45 | about 30 to 45 | about 85 to 100 |

Raids are 15 to 45% of income and always need directives (crews), so XP stays the backbone and the pacing in section 4 (built on about 80 cr/day) holds. Story-heavy bursts are capped by stars, gates and the 50-level total. Rival income is the repeatable floor, too small to outpace XP.

**Short sessions on purpose**: a raid lasts 52 s, plus up to 4 s from the Helipad and 4 s from Mind (60 s max). At most 4 crews a day, no idle income, no timers. A full day is 5 to 10 minutes. Siege is a picture of how locked in you are, not a time sink.

**Layout editor**: Edit layout → drag a building to move it (snaps to grid; its footprint shows green or red, and dropping on red puts it back at its last valid spot), drag empty ground to pan (uses Art's `camPan`/`camZoom`; wheel zooms), then Save or Cancel. Tap → Move still works too.

## 8. Hideouts
`genBase(seed, tier, frac)` is deterministic. A tier-T hideout is a Manor-T base: `lim` × frac of each building (frac 0.6 to 1), levels at `LVCAP[T]` minus random 0 to 1, an inner barricade ring (radius 3) then outer arcs (radius 6), mortars in the middle, turrets and nests around, vaults and the Armoury outside, spikes and hidden mines, lamps, gargoyles and a garage for looks.
Story: 50 levels (section 7). Bot rivals: frac 0.7. Real rival bases are used as published (cleaned: known types, inside the grid, no overlaps, one Manor).
Hideout strength (story and rivals) = building stats × `BAL.hp` 1.6 (health) and `BAL.dmg` 2.2 (damage) × per-tier garrison factor `BAL.tt` = 2.22, 2.22, 1.35, 1.51, 1.69, 1.57, 1.14, 1.25 (re-fitted for 60-second raids). These factors were fitted by the simulation so that an at-level typical army averages about 1.75 stars. They compensate for the lumpy unlock schedule (e.g. Manor 3 adds Mortars, Armoury 4 adds the Warden). They only apply to hideouts, never to the player's own stats.

## 9. Balance simulation
`window.siegeSim({manorLv, troopLvs, army, targetId | tier+frac, deploy:'spread'|'focused', seed, profile})` runs a full battle with no rendering (same `step()` as live play) and returns {stars, pct}. `window.siegeSimGrid({profile, seeds})` runs every Manor level against every tier. It also runs headless in JavaScriptCore with a DOM stub, which takes about 10 s for the whole grid.
Assumptions: the army at Manor M is `armyFor(M)` (fills the crew: tanks about 22%, breachers, a Mender, flyers, specials, then Enforcers and Marksmen). Raider level at Manor M is 1, 2, 2, 3, 3, 4, 4, 5 (the Intel pace). Half the runs deploy focused on one side, half spread around; 8 seeds per cell. Hideouts use frac 0.6 to 0.99 across the seeds.
Profiles: **new** = first week (no boosts, readiness 100%). **none** = no real life (no boosts, readiness 70%). **typ** = a typical week (+20% hp, +18% dmg). **max** = everything done (+45%/+45%, all today bonuses).

Average stars (rows = your Manor level, columns = hideout tier):

### new
| Manor \ tier | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| M1 | 0.88 | 0.13 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M2 | 2.75 | 0.88 | 0.13 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M3 | 3.00 | 1.38 | 0.38 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M4 | 3.00 | 2.63 | 3.00 | 0.63 | 0.25 | 0.00 | 0.13 | 0.13 |
| M5 | 3.00 | 2.63 | 3.00 | 2.00 | 0.75 | 0.50 | 0.50 | 0.13 |
| M6 | 3.00 | 3.00 | 3.00 | 3.00 | 1.25 | 1.38 | 0.88 | 0.25 |
| M7 | 3.00 | 3.00 | 3.00 | 3.00 | 2.13 | 1.63 | 0.88 | 0.63 |
| M8 | 3.00 | 3.00 | 3.00 | 3.00 | 2.38 | 2.00 | 2.25 | 1.25 |
### none
| Manor \ tier | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| M1 | 0.50 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M2 | 1.25 | 0.13 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M3 | 1.50 | 0.13 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M4 | 3.00 | 2.13 | 2.25 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M5 | 3.00 | 2.13 | 2.38 | 0.75 | 0.00 | 0.00 | 0.00 | 0.13 |
| M6 | 3.00 | 2.38 | 3.00 | 1.63 | 0.25 | 0.38 | 0.25 | 0.13 |
| M7 | 3.00 | 2.38 | 3.00 | 1.75 | 0.50 | 0.38 | 0.25 | 0.13 |
| M8 | 3.00 | 2.88 | 3.00 | 2.88 | 1.13 | 0.88 | 0.50 | 0.13 |
### typ
| Manor \ tier | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| M1 | 2.00 | 0.75 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M2 | 3.00 | 2.00 | 0.75 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M3 | 3.00 | 2.13 | 1.75 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M4 | 3.00 | 2.75 | 3.00 | 1.63 | 0.63 | 0.50 | 0.13 | 0.25 |
| M5 | 3.00 | 3.00 | 3.00 | 2.88 | 1.88 | 1.00 | 0.88 | 0.13 |
| M6 | 3.00 | 3.00 | 3.00 | 3.00 | 2.00 | 1.88 | 1.38 | 0.88 |
| M7 | 3.00 | 3.00 | 3.00 | 3.00 | 2.38 | 2.00 | 1.75 | 1.50 |
| M8 | 3.00 | 3.00 | 3.00 | 3.00 | 3.00 | 2.25 | 2.75 | 1.75 |
### max
| Manor \ tier | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| M1 | 2.88 | 1.00 | 0.50 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M2 | 3.00 | 2.50 | 2.13 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| M3 | 3.00 | 2.63 | 2.63 | 0.13 | 0.00 | 0.00 | 0.00 | 0.00 |
| M4 | 3.00 | 3.00 | 3.00 | 2.88 | 1.63 | 1.13 | 0.75 | 0.63 |
| M5 | 3.00 | 3.00 | 3.00 | 3.00 | 2.00 | 1.88 | 1.38 | 1.00 |
| M6 | 3.00 | 3.00 | 3.00 | 3.00 | 3.00 | 2.38 | 2.38 | 2.13 |
| M7 | 3.00 | 3.00 | 3.00 | 3.00 | 3.00 | 2.50 | 2.63 | 2.38 |
| M8 | 3.00 | 3.00 | 3.00 | 3.00 | 3.00 | 3.00 | 3.00 | 2.88 |

Reading it:
- **At level, typical** (diagonal): 1.75 to 2.0 stars. ✓
- **2+ tiers above**: under 1 star (e.g. M3 vs T5 0.00, M5 vs T7 0.75, M6 vs T8 0.88). ✓
- **2+ tiers below**: 3 stars almost everywhere (M7 vs T5 2.4 and M8 vs T6 2.25 are the toughest "easy" ones). With the loot penalty, those pay 50% or less anyway.
- **Effort is crucial**: with no real-life effort (none), at-level raids average 0.0 to 0.5 stars from Manor 3 up; with full effort (max) they average 2.0 to 2.9. Real life is worth about a full tier of strength.

To add a level, raider or defence later: extend the tables (`lvl()` already goes to 8, `ARMY`, `LVCAP`, `lim`, `T`), add the new raider to `armyFor`, re-run `siegeSimGrid` and re-fit only `BAL.tt` for the new tier. Existing numbers never need to go down.

## 10. Save (sg.v1, version 2)
v1 saves load without loss: buildings keep type and level, and are moved by +4,+4 to centre them on the new 18×18 block. spent/loot/used/best/raids/wins are kept. New fields with defaults: intel, iearn, tl (raider levels), ms (goals claimed), fw (first win date), deb (debrief date), log (days active, last 14), born (first play date), tr and trBest (trophies), rv (rival wins). The hub publishes `sg.v1` as your rival base, so `G.b` is always the saved layout. Edit mode only saves on Save.

## Balance pass, 23 Dec 2026 (all 10 fixes from docs/research/2026-12-22/siege-economy.md)
1. Rival loot `RIVALF` .2 → .1. Loot bonuses (vaults + Vault zone + today + streak) add up, capped at +40% (`LOOT_CAP`).
2. Crews follow the share of today's core directives (hub `cd/ct`): 1 for the first, +1 at 25/50/80%, max 4. Custom and bonus directives don't count.
3. Today bonuses need one of that zone's own directives done (hub `zd`).
4. Debrief pays for yesterday's final count (hub `yd`): round(24 × share) + streak (max 10). One claim a day.
5. City restoration (`G.proj`): once nothing is left to build, 400 × 1.1^n credits for a skyline searchlight, +10 ◆ and rank. No power. Roadmap: Manor 9 (1,700) and 10 (2,150) when the first player maxes; never lower existing costs.
6. Field kit: 20 ◆ for +10% raider health and damage for one raid, inside the 45% cap. Raider levels 6–8 (TMAX 8) are still roadmap, because they need BAL.tt refitting.
7. Rivals are matched and paid at min(Manor, `defTier`): the highest Manor level whose defence allowance the base has at least half built.
8. Night raid (36-defence.js): once a day after a core directive, the sim raids your block. 0★ pays +25% of the tier's loot and +4 ◆; 1★ pays +15% and +2 ◆. You never lose anything.
9. Mind challenge: sn.v1.mind.bonus tokens pb +4, streak +6, trio +2 ◆, each once within 14 days (`G.mind`).
10. Light mode: the streak's health, loot and debrief parts count for half (hub `mode`).

## Bigger block, 23 Dec 2026 (save v3)
- Block 18×18 → 22×22. v2 saves and rival snapshots without `n` move +2,+2 so they stay centred. The hub's `sgSnap` now publishes `n`.
- Manor 9 (1,700) and 10 (2,150). LVCAP adds 6,6, so defences, walls and vaults get a level 6. Armoury 9–10 bring crews of 84 and 92 space.
- More of everything at Manor 9/10: Turrets 5/6, Snipers 4/5, Mortars 3/3, Barricades 42/48, Vaults 3/3, plus more traps and decor.
- Story hideouts stay on tiers 1–8 (`STORY_M`). Rivals and bots can be tier 9–10. LOOT adds 116/138, INTEL adds 12/14.
- BAL.tt[8..9] = .95/.94, fitted by headless sim so a typical player at that level averages ~1.75 stars (24 seeds).
- Raider levels 6–8 are still roadmap.
