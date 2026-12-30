# Siege economy and balance (owner: Economy)

## Viking names (30 Dec 2026)
Siege is a Viking village now (`siege/VIKING.md` has the design). Only names, words and looks changed: every key, number, size and save field is as before.
Older sections below still use the old names. What a player reads today:

| Key or old word | Name now | | Key or old word | Name now |
|---|---|---|---|---|
| credits | gold | | Intel | runes (1 rune, 2 runes) |
| `th` Manor | Hall | | `barracks` Armoury | War Lodge |
| `yard` Crew yard | War Camp | | `vault` Vault | Treasure Hoard |
| `flats` Flats | Hut | | `gym` / `diner` / `dojo` | The Forge / The Feast Hall / The Shield Ring |
| `office` / `study` | The Trading Post / The Seer's Hut | | `cannon` Turret | Ballista |
| `tower` Sniper nest | Archer Tower | | `mortar` Mortar pit | Stone Thrower |
| `kennel` Guard kennel, dogs | Wolf Den, wolves | | `flak` Flak gun | Sky Harpoon |
| `hose` Water cannon | Frost Horn | | `coil` Fuse box | Thor's Stone (hidden: Mossy mound) |
| `gat` Gatling nest | Dragon's Breath | | `wall` Barricade | Wall |
| `mine` / `spikes` / `oil` | Fire Pot / Spike Pit / Black Ice | | `tree` / `lamp` / `bench` | Pine / Torch / Log Bench |
| `flag` / `gargoyle` / `statue` | Raven Banner / Dragon Post / Odin Statue | | `fountain` / `truck` / `board` | Sacred Spring / Roast Spit / Rune Stone |
| `court` / `garage` / `helipad` | Duelling Ring / Boat Shed / Stone Circle | | field kit | war paint |
| `brawler` Davo | Bjorn | | `archer` Nev | Astrid |
| `breaker` Smoko | Olaf | | `heavy` Merv | Halvar |
| `blur` Tina | Sigrun | | `warden` The Landlord, Rent's due (`slam`) | The Jarl, Thunder Call |
| `glider` Squeegee | Brynhild | | `mender` Doc Fetlock | Eir |
| `shade` The Audit | Skuld | | `spark` Tripswitch | Thora |
| `titan` Roadworks | Grimnir | | `thief` Des and Kevin | Ketil (and Muninn the raven) |
| city, block, base | village | | restored district (`G.proj`) | beacon |

Your own troops are "warriors" or "crew"; "raiders" is anyone attacking a village. Leagues: Oar, Shield, Axe, Wolf, Raven, Dragon, Valhalla (same list in `hub/index.html`).
Chapters: The Fishing Coast, The Pine March, The Iron Hills, The Frozen Reach, Valhalla's Gate. Plurals go through `plur()` and `uiN()`.

Code: `10-economy.js` (tables, real-life power, loot, hideouts), `30-game.js` (UI, battle), `35-sim.js` (balance harness), `50-input.js` (hooks).
Every number below is in those files (`11-path.js` is the path-finding); change the tables there and re-run the simulation.

## 1. Design rules
1. **Real life is the only source of power.** Credits come from XP. Raids need trained crews, and crews come from directives (1 free + 1 per directive, max 4; after the first week, no directive = no crew). Intel comes from raids, the daily debrief (directives + streak) and one-off goals. Nothing can be bought with money and nothing can be farmed: the raid cap is set by real life.
2. **Small wins daily, a big one weekly early on.** Cheap decor and traps (5 to 30 cr) are affordable every day; a meaningful upgrade every 2 to 4 days; a Manor upgrade about weekly early, slowing later (Clash pacing: fast early town halls, long tail).
3. **Matched growth, so nothing is nerfed.** Every level multiplies health and damage by the same `GROW = 1.25` for raiders and for defences. New levels and raiders are added by extending tables, never by weakening existing numbers.
4. **Loot respects difficulty.** Hideouts below your Manor pay less, harder ones pay more, and rival raids (real players, or bots until mates join) keep something worth hitting at every level.

## 2. Research notes
- **Loot penalty** (used for story and rivals): the genre standard pays less when you attack a lower level base. The commonly quoted table is 90% for 1 level lower, 50% for 2, 25% for 3, 5% for 4+, with no penalty at the same or a higher level. Supercell confirms the penalty exists but doesn't publish the numbers. We use the same shape and add a bonus for punching up (+20% per level, up to +60%).
- **Troop unlocks**: troops need a building level *and* a Town Hall level (e.g. the Healer at Barracks 8 / Town Hall 6). Troop *levels* are capped by the Laboratory. We fold both into the Armoury: its level unlocks raider types and caps raider level, and the Armoury itself can't pass your Manor level.
- **Defence caps by Town Hall**: each Town Hall level raises the max level and the count of each defence. That is our `LVCAP` and `lim` tables.
- **Daily return**: games in this genre use collectors, the daily star bonus and builder time. We can't use passive income (that would be farming without effort), so the daily hooks are the debrief, the first-win bonus, crews trained by directives and today-only zone bonuses.


## 3. Currencies
| Currency | Earned from | Spent on |
|---|---|---|
| Credits | 1 per 10 lifetime XP (`XPC`), plus raid loot | buildings, upgrades, traps, decor |
| Intel ◆ | raid stars, first win of the day (+8), daily debrief (3 per directive done + streak up to 10), goals (one-off, 10 to 150), Statue perk | raider training in the Armoury |

`credits = floor(tot/10) + G.loot - G.spent` (same sum the hub shows). Intel is stored as a balance in `G.intel`.
Typical day (400 to 700 XP, 2 to 3 directives): about 55 cr from XP, 20 to 35 cr from raids, about 35 to 45 Intel. Raids are capped by directives, so all of it comes from real life.
**Skipping real life**: after week 1, a day with no directive gives 0 raids and 0 XP, so 0 credits and 0 Intel (no debrief either); readiness then drops (section 6). A player who skips a week loses about 560 cr, about 280 Intel and starts the next week at 70 to 85% crew power.

## 4. Buildings, land and pacing (Siege 2)
Manor levels 1 to 10. `LVCAP` (max level of other buildings): 2, 2, 3, 3, 4, 4, 5, 5, 6, 6. The Armoury follows the Manor (max 10). Land: `PLOT` 26 to 44 cells square, `plotOf(M)`.
Costs in credits (first = build, then each upgrade); the Dojo discount (up to 15%) applies. Owned = most at Manor 1..10.

| Item | Costs | Owned |
|---|---|---|
| Manor (`th`) | 0, 120, 250, 400, 600, 800, 1050, 1300, 1550, 1850 | 1 1 1 1 1 1 1 1 1 1 |
| Armoury (`barracks`) | 50, 45, 80, 130, 190, 260, 340, 430, 520, 620 | 1 1 1 1 1 1 1 1 1 1 |
| Crew yard (`yard`) | 45, 30, 45, 65, 95, 135 | 1 1 2 2 3 3 3 4 4 4 |
| Vault (`vault`) | 40, 30, 45, 70, 100, 145 | 1 1 1 2 2 2 3 3 3 4 |
| Flats (`flats`) | 10, 7, 10, 15, 22, 32 | 2 3 5 6 8 10 12 14 16 18 |
| Turret (`cannon`) | 30, 18, 24, 35, 50, 72 | 1 2 2 3 3 4 5 5 6 7 |
| Sniper nest (`tower`) | 35, 20, 28, 40, 57, 82 | 0 1 2 3 3 4 4 5 6 7 |
| Mortar pit (`mortar`) | 50, 28, 36, 52, 74, 105 | 0 0 1 1 2 2 3 3 4 4 |
| Guard kennel (`kennel`) | 35, 20, 28, 40, 56, 80 | 0 0 1 1 1 2 2 2 3 3 |
| Flak gun (`flak`) | 45, 26, 34, 48, 68, 96 | 0 0 0 1 1 2 2 3 3 4 |
| Water cannon (`hose`) | 50, 30, 40, 55, 78, 110 | 0 0 0 0 1 1 2 2 3 3 |
| Fuse box (`coil`) | 60, 33, 44, 60, 84, 120 | 0 0 0 0 0 1 2 2 3 4 |
| Gatling nest (`gat`) | 95, 52, 70, 95, 130, 180 | 0 0 0 0 0 0 1 1 2 2 |
| Barricade (`wall`) | 1, 1, 1, 2, 2, 3 | 16 40 68 98 128 156 184 210 236 260 |
| Proximity mine (`mine`) | 12 | 0 2 3 4 5 6 8 10 12 14 |
| Spike strip (`spikes`) | 15 | 0 0 2 3 4 5 6 7 8 9 |
| Oil slick (`oil`) | 18 | 0 0 0 0 2 2 3 3 4 4 |
| Tree (`tree`) | 4 | 4 6 9 12 15 18 22 26 30 36 |
| Street lamp (`lamp`) | 5 | 2 4 6 8 10 12 14 16 18 20 |
| Park bench (`bench`) | 6 | 1 2 3 4 5 6 7 8 9 10 |
| Banner (`flag`) | 12 | 1 2 2 3 3 4 4 5 6 6 |
| Gargoyle (`gargoyle`) | 30 | 0 1 2 2 3 3 4 4 5 5 |
| Statue (`statue`) | 70 | 0 0 1 1 1 2 2 2 3 3 |
| Fountain (`fountain`) | 55 | 0 0 0 1 1 1 2 2 3 3 |
| Food truck (`truck`) | 45 | 0 1 1 1 2 2 2 3 3 3 |
| Billboard (`board`) | 40 | 0 0 1 1 1 2 2 2 3 3 |
| Basketball court (`court`) | 110 | 0 0 0 0 1 1 1 1 1 1 |
| Garage (`garage`) | 200 | 0 0 0 1 1 1 1 1 1 1 |
| Helipad (`helipad`) | 320 | 0 0 0 0 0 1 1 1 1 1 |

Landmarks (gym, diner, dojo, office, study): free, one per life zone in use, placed by `syncLife()`, level = `lifeLv(t)`, never go down or away.
Crew space = 10 + each yard (10, 13, 16, 19, 22, 25 by level): 20 at the start, 110 at the most.
**Barricades have their own health** (`B.wall.hp`, used as is in battle, no garrison factor): one Davo at the player's level needs about 40 s for one piece at every tier (measured 38 s), two Smokos make a hole.

**Total to own and max everything** (list price, before the Dojo discount), old game in brackets:

| Manor | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Siege 2 | 353 | 821 | 2,135 | 3,479 | 6,226 | 8,710 | 14,259 | 17,108 | 26,633 | 31,253 |
| before | (309) | (791) | (2,089) | (3,153) | (5,928) | (8,250) | (13,696) | (16,030) | (27,613) | (33,013) |

Everything is within -5% to +14% of before. With a 5 to 10% Dojo discount a maxed city costs 28,000 to 30,000.
**Paced on** 62, 71, 77, 83, 91, 99, 102, 105, 108, 112 credits a day at Manor 1..10 (section 7: 55 from 550 XP, the rest from raids). A greedy player who upgrades the Manor once about half the level is built reaches Manor 2 on day 5, 3 on day 13, 4 on day 28, 5 on day 47, 6 on day 74, 7 on day 102, 8 on day 148, 9 on day 183, 10 on day 256 and has everything around day 296, buying 5 to 10 things a day (many of them 1 to 5 credit pieces of wall or decor).
A normal defence or city upgrade is 30 to 50 credits (under a day). The dearest single one besides the Manor is the Armoury: 1.5 days' income at Manor 1, 5 days at Manor 10. The next Manor is 2 to 16 days' income.

## 5. Raiders
Unlock by Armoury level; raider level is capped by the Armoury level (max 5, `TMAX`). Level = x1.25 health and damage. Intel to reach levels 2..5 = u, 2u, 3.5u, 6u. Reach is measured from a building's edge.

| Key | Name | Armoury | Space | HP | Damage / rate | Reach | Speed | x vs walls | u |
|---|---|---|---|---|---|---|---|---|---|
| brawler | Davo on the Door | 1 | 1 | 130 | 15 / 0.8 s | touch | 1.15 | 1 | 20 |
| archer | Spirit-Level Nev | 1 | 1 | 50 | 11 / 0.8 s | 3 | 1.25 | 1 | 20 |
| breaker | Smoko | 2 | 2 | 70 | 14 / 1 s | touch | 1.6 | 32 | 30 |
| heavy | Big Merv | 3 | 5 | 650 | 24 / 1.3 s | touch | 0.7 | 3 | 40 |
| blur | Two-Minute Tina | 4 | 3 | 95 | 12 / 0.4 s | touch | 3.1 | 1 | 50 |
| warden | The Landlord | 4 | 0 | 1100 | 42 / 1 s | touch | 1.1 | 2 | 60 |
| glider | Squeegee | 5 | 4 | 230 | 32 / 1.2 s | 1.5 | 1.4 | 1 | 60 |
| mender | Doc Fetlock | 5 | 6 | 280 | heals 26 / 1 s | 2.6 | 1.1 | 1 | 60 |
| shade | The Audit | 6 | 3 | 160 | 40 / 1.1 s | touch | 1.5 | 1 | 70 |
| spark | Tripswitch | 7 | 4 | 120 | 26 / 1.4 s | 2.6 | 1.1 | 1 | 80 |
| titan | Roadworks | 8 | 12 | 1800 | 48 / 1.6 s | touch | 0.55 | 8 | 90 |
| thief | Des and Kevin | 9 | 4 | 150 | 9 / 2 s | 4 | 1.2 | 1 | 80 |

Targets: Davo, Nev, Doc's patients, Tripswitch, The Audit, The Landlord and Roadworks take the nearest building; Merv and Squeegee the nearest defence; Tina Sniper nests and Mortars; Des and Kevin vaults, flats and landmarks; Smoko the barricade that opens the way to the nearest closed-in building. A walled-in building counts as 1.5 units further away. Hidden Fuse boxes are never picked while anything else stands.
Kevin brings back 1 credit a peck, at most 30% of that rival tier's repeat loot (1 to 5 credits), x the usual Manor-difference multiplier.

## 6. Real-life power (the core loop)
Everything a raider gets from real life is in `power()`:
- **Raider health** = base × level × (1 + hp%) × readiness, with hp% = streak 2%/day (max 20) + Forge power level (max 15) + gargoyles + 5 if Lab done today, capped at **45%**.
- **Raider damage** = base × level × (1 + dmg%) × readiness, with dmg% = level/2 (max 15) + Forge power level (max 15) + banners + 10 if Forge done today, capped at **45%**.
- **Readiness** = 70% + 30% × min(1, active days in the last 7 / 5). Full for the first week. Missing days soften the crew but never below 70%, so coming back is always worth it (forgiving, not punitive).
- **Loot** × (1 + vaults) × (1 + Vault power level (max 15) + 10 today + streak 2%/day (max 20)).
- **Dojo**: building discount = Dojo level/2 (max 10%) + 5% today.
- **Mind**: +1 s raid time per 4 levels (max +4 s); Rent's due (the Landlord's special) recharge 10 s − 0.35 s/level (min 3 s); starts charged if done today.
- **Lab**: Doc Fetlock's healing + 2%/level (max 30%) + 10% today.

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
- Whole story, every star: about 1,160 cr base (about 1,400 with typical bonuses) plus about 1,000 Intel. Finite and front-loaded.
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

**Short sessions on purpose** (story raids get 120, 150 and 180 s since 24 Dec, see "Story levels" at the end; this is for rivals): a raid lasts 60 s at tiers 1 and 2, 75 s at 3 to 5 and 90 s at 6 to 10, plus up to 4 s from the Helipad and 4 s from Mind. It ends early when everything is down, or when nobody who can do damage is left and there is no crew space for more. At most 4 crews a day, no idle income, no timers. A full day is 5 to 10 minutes. Siege is a picture of how locked in you are, not a time sink.

**Layout editor**: Edit layout → drag a building to move it (snaps to grid; its footprint shows green or red, and dropping on red puts it back at its last valid spot), drag empty ground to pan (uses Art's `camPan`/`camZoom`; wheel zooms), then Save or Cancel. Tap → Move still works too.

## 8. Enemy bases
`genBase(seed, tier, frac)` is deterministic and cached. A tier-T base is a Manor-T base on Manor-T land: `lim` x frac of each building, levels at `LVCAP[T]` minus 0 to 1, laid out by `arrange()` (12-layouts.js) in a style picked by the seed. Story levels take the same buildings through `storyBase(i)` (13-story.js), and `enemy(i)` hands out a copy. Published rival bases are used as they are (`cleanBase`: known types, limits, legal positions, one Manor). Old snapshots are upgraded like old saves.
Strength of an enemy base = building health x `BAL.hp` 1.6 and defence damage x `BAL.dmg` 2.2, both x the fitted per-tier factor `BAL.tt` = 1.95, 1.22, .72, .94, .9, .92, .57, .82, .55, .57. Barricades don't use these. Never applied to the player's own numbers.

## 9. Balance simulation
`siegeSim({manorLv, tier+frac | targetId | base, seed, deploy:'focused'|'spread', profile, army, troopLvs})` runs a whole raid with the live `step()` and no drawing. `siegeSimGrid`, and `siegeFit(seeds)` re-fits `BAL.tt`: **run it again after any change to layouts, raiders or defences.**
The typical player: raider levels 1, 2, 2, 3, 3, 4, 4, 5, 5, 5 at Manor 1..10; crew space from yards at the cap (one level behind on odd Manors); `armyFor(M)`; +20% health, +18% damage. "Focused" (3 runs in 4) looks at three sides and drops on the one with the shortest way in for Davo: tanks, then Smokos, then the crowd. "Spread" drops all the way round.

Own level, typical player (32 seeds, frac .6 to .99):

| Manor | Stars | 0 | 1 | 2 | 3 | Length | First wall down |
|---|---|---|---|---|---|---|---|
| 1 | 2.13 | 9% | 0% | 59% | 31% | 60 s | 0 s |
| 2 | 2.00 | 3% | 31% | 28% | 38% | 51 s | 9 s |
| 3 | 2.03 | 6% | 25% | 28% | 41% | 46 s | 8 s |
| 4 | 1.94 | 6% | 31% | 25% | 38% | 62 s | 7 s |
| 5 | 1.94 | 0% | 41% | 25% | 34% | 67 s | 9 s |
| 6 | 1.91 | 16% | 22% | 19% | 44% | 71 s | 6 s |
| 7 | 1.91 | 19% | 19% | 16% | 47% | 69 s | 8 s |
| 8 | 2.16 | 6% | 19% | 28% | 47% | 75 s | 6 s |
| 9 | 1.81 | 16% | 22% | 28% | 34% | 79 s | 7 s |
| 10 | 1.88 | 9% | 28% | 28% | 34% | 78 s | 8 s |

Average stars, typical (rows = your Manor, columns = enemy tier; 16 seeds, so about +-.25):

```
      T1   T2   T3   T4   T5   T6   T7   T8   T9   T10
M 1 2.25 1.69 0.25 0.06   .    .    .    .    .    . 
M 2 2.88 1.94 0.63 0.13 0.00   .    .    .    .    . 
M 3 3.00 3.00 1.94 0.44 0.13 0.19   .    .    .    . 
M 4 3.00 3.00 3.00 1.69 0.88 0.63 0.44   .    .    . 
M 5   .  3.00 3.00 2.69 2.06 1.31 1.63 0.25   .    . 
M 6   .    .  3.00 3.00 2.75 2.00 2.06 0.31 0.50   . 
M 7   .    .    .  3.00 2.56 1.69 2.06 0.50 0.31 0.56
M 8   .    .    .    .  3.00 2.88 2.94 2.06 2.31 2.00
M 9   .    .    .    .    .  2.88 3.00 2.06 1.75 1.50
M10   .    .    .    .    .    .  3.00 2.31 2.31 1.88
```
- Everything done in real life (`max`): 2.2 to 2.9 at your own level. Nothing done (`none`): 0.3 to 1.1. Real life is still worth more than a tier.
- Two tiers down: 2.3 to 3.0. Two tiers up: usually 0.1 to 0.6, but 1.6 for Manor 5. **Soft spot:** Manor 8 gets about 2.0 against tier 10, because raider levels stop at 5 from Manor 8 on. Raider levels 6 to 8 (roadmap) would fix it.

**Do walls matter?** Same buildings, same places, 40 seeds a row at frac .95, typical player, average stars (Manor falls %):

| Manor | Rooms as laid out | Same walls scattered | No walls | Every room given gaps |
|---|---|---|---|---|
| 2 | 1.18 (55%) | 1.30 (65%) | 1.13 (58%) | 1.20 (63%) |
| 3 | 0.98 (40%) | 1.55 (63%) | 1.37 (65%) | 1.47 (70%) |
| 5 | 1.30 (53%) | 1.85 (68%) | 1.88 (68%) | 1.75 (65%) |
| 6 | 0.90 (20%) | 1.37 (45%) | 1.55 (55%) | 1.55 (55%) |
| 8 | 1.43 (53%) | 1.97 (70%) | 1.70 (65%) | 1.60 (63%) |
| 10 | 1.08 (22%) | 1.53 (55%) | 1.52 (60%) | 1.32 (43%) |

Closed rooms cost the raider 0.4 stars on average, and the Manor falls 41% of the time instead of 61%. Manor 2 has too few walls for it to show. Scattered walls are worth nothing. Exception: the Fortress style at Manor 3 (1.90, Manor falls 75%) is worse than no walls.

## 10. Save (sg.v1, version 4)
v1 to v3 upgrade in `migrate()` / `toV4()`: every building and level kept, each old barricade becomes four pieces of the same level, free Crew yards and half the Flats added, everything laid out again inside the plot. spent, loot, Intel, stars, goals, trophies untouched. The old save is copied to `sg.v1.old` once. Every load also repairs a base (off the grid, overlapping, outside the land, no Manor or two): bad items move to the nearest free spot, nothing is dropped. New field: `lay` (3 layout slots). Landmarks carry `life:1`.

# History
## Two devices, 31 Dec 2026
The newest copy used to replace the other whole, so opening Siege on a stale device could wipe a newer village. Now `sg.v1` is merged on every sync (`sgMix` in `hub/index.html`).
- `dv`: each device's own totals of loot, iearn, raids, wins, rv, tr (`stamp()` in `10-economy.js`, run by every `save()`); `'0'` is what the save held before this. `ms` holds what each goal paid and `dc` what each day's rewards paid, so the same reward claimed twice counts once. loot = all `dv` + `dc`; iearn = all `dv` + `ms` + `dc`.
- `vn` / `tn` count changes to the village / training. If both devices changed it, the copy with more changes is kept whole and the other's gold or runes come back.
- Anything new that pays gold or runes: just add to `G.loot` / `G.intel` + `G.iearn` and `save()`. If it must only pay once, put it in `dc` with `payDay()` and add the field to `paidOnce()` and to `sgPaid` in the hub.
- Known: raids used today takes the higher of the two devices, so two offline devices can get a few extra raids.

## Runes worth saving, 31 Dec 2026 (Alex: "we get too many of the rune tokens")
The day-by-day player below runs the live code (`recommend()`, `simRun()`, `payout()`, goals) for 300 days: 710 XP and 2 raids a day.
Before: 8,250 runes trained everyone by day 122 of a 245-day village, 246 of 300 days had nothing to train, and 10,800 runes sat unused at day 300.
1. Training prices are a table per warrior (`T[k].up`), 26,020 runes in all. Bjorn and Astrid 60, 150, 350, 700; Grimnir 260, 520, 900, 1,500. Now 12 of 300 days have nothing to train and the last training is around day 290 (light: still going at 300; flat out: day 291). Rival stars stay 2.4 to 3.0. Rune income is unchanged.
2. War paint 20 -> 40 runes. `SIM_TL` follows the new pace: 1, 2, 2, 3, 3, 3, 4, 4, 4, 5.
3. Raiding a cleared story village no longer counts as a win, so it can't be used for the daily 8 runes, statue runes or win goals.
4. Treasure Hoards also pay 1 gold per level with the first win each day (`hoardDay()`), outside the +40% cap. Before, a hoard took about 130 days to pay for itself, and paid nothing once streak and Vault zone had filled the cap.
5. War Lodge 10 (620 gold) unlocked nothing: it now adds 12 crew space (`LODGE10`).
6. Training and beacons clear the undo list, so an old undo can't hand gold back.
Building prices were checked and left alone: Hall 2, 4, 6, 8, 10 on about day 2, 17, 47, 95, 181, with everything built by day 250.
Sections 3 to 7 above still show the old rune prices.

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

## Suggested upgrade (37-advice.js), 24 Dec 2026
`recommend()` picks the most strength per credit, affordable or not, with a small penalty (2% a day) for having to save. Strength is in level 1 Turrets: sqrt(damage a second x health) x sqrt(reach). Barricades are rated as a whole set, the next Manor by its best run of new things over the price of the Manor plus those things.

The first barricades count for much more than the last few (value goes with the square of the share missing), so a nearly full set is never the pick over a gun.

Same credits a day, always buying the suggestion, old picker against new: Manor 2 to 10 on day 5, 11, 26, 43, 78, 110, 167, 196, 287 (old) and 3, 8, 22, 34, 59, 79, 122, 147, 245 (new). The same crews then raided both bases (14 seeds, `BAL.tt` = 1). Share wrecked, old / new: day 10 100/100, day 30 65/71, day 60 80/67, day 100 47/22, day 160 44/32, day 220 22/20.

## Story levels, 24 Dec 2026
Every story level can be taken with 3 stars at its own Manor. Tested with a cautious player: first half of a tier = only just reached that Manor (last Manor's Armoury, yards and raider levels), +10% health, +9% damage, 95% ready; levels 1 to 4 no bonuses at all.
Before: 6 raids a level, 3 stars came up on only a few of the 50, and running out of time was the usual reason early on. Now: `storyTime` gives 120 s (Manor 1-2), 150 s (3-5) and 180 s (6-8), and `STORY_K[level]` scales that level's buildings and defences. Fitted by halving the gap (20 raids a step, 85% 3-star target), then eased 7 to 26%.
Fresh check, 30 raids a level landing on one side: 3 stars in 87 to 100% on every level, usually 30 to 85 s. Landing all the way round with no plan: 33 to 100% (12 raids a level). Rival raids and night raids are unchanged. The scouting card says so when a level is built for a higher Manor than yours.
