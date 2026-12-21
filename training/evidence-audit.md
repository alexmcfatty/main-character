# Forge evidence audit (21 December 2026)

Every session type in every Forge plan was graded against sources that were opened during this audit (PubMed/Europe PMC abstracts, PMC full texts, position stands). Nothing here is cited from memory. Grades:
- **A**: trials or meta-analyses support it for this purpose.
- **B**: indirect evidence plus consensus.
- **C**: coaching practice only, labelled as such.

The full graded notes with URLs are below. The checker and fix scripts are in `forge-source/audit/`. Everything ships as fixed data in `training/index.html`: no AI and no API at runtime.

## Clash counts (combination rules, `forge-source/audit/checker.js`)
| Scope | Before: fails / warnings | After: fails / warnings |
|---|---|---|
| 74 programs + every race plan at 8, 12, 16, 24, 36 weeks (318) | 927 / 1,076 | **0** / 187 |
| 74 programs + every race plan at every length 4-52 weeks (3,034) | 11,277 / 13,106 | **0** / 1,004 |

**Warnings still present (rules.md marks these as WARN, not FAIL):**
- **Long-run spikes of 10-30% over the longest run of the previous 30 days.** Mostly the early weeks of 5 km, 10 km and City2Surf plans, and the switch from base to build. Frandsen 2025 links 10-30% spikes to a higher injury rate (HRR 1.64), so this is the main thing left to tighten.
- **Heavy leg work the day before a key session in the three 6-day advanced hybrid blocks.** There is no free day to move it to.
- **One no-kit session that combines hill running and strength.**

## What changed
- **Hill repeats** (5 km, 10 km, half, marathon, City2Surf, trail, OCR): changed to 8-12 x 30 s fast uphill reps (Ferley 2016 beat long slow reps). Flat-race plans now alternate with flat VO2max intervals every second week (Ferley 2013: flat reps transfer better to flat racing). Hill work stays weekly for City2Surf and trail. Grade A.
- **"Strength circuit"** (sprint/Olympic tri, 70.3, Ironman, ocean swim, gran fondo): replaced with heavy strength (back squat or leg press 4-6 reps, Romanian deadlift, calf raises; pull-ups and push-ups for the ocean swim). Beginners use goblet squats. Grade A (Støren 2008; Rønnestad; 2022 meta-analysis). Light circuits had no economy evidence.
- **Full Hyrox simulations**: now half simulations, with at most one full simulation 3-4 weeks out. A full simulation is very fatiguing, with no trial showing extra benefit. Grade C → replaced.
- **"OCR intervals"**: replaced with trail hill intervals (HIIT, grade A), plus a separate obstacle-skill session done fresh.
- **Timed dead hangs** (OCR, police): now progressively weighted hangs. In an RCT, weighted hangs improved grip (ES 0.36) and timed hangs did not.
- **Illinois agility drills** (police): now acceleration sprints, with a test rehearsal every second week. The test has no training trials; times track leg power.
- **Back-to-back hikes** (Kokoda): kept, labelled as the finishing touch for the last 6 weeks. Progressive loaded hikes are the core (Knapik 2012, 1.7 SD).
- **"10% a week" running advice**: replaced with "no single run more than 10% over your longest run of the last 30 days" (Frandsen 2025, 5,205 runners). The weekly 10% rule failed in an RCT (Buist 2008).
- **Too many hard sessions** (22 weeks or templates): extra hard sessions became easy versions. VO2max intervals and hills (grade A) were kept first; race-pace add-ons and tempo were eased first (rule R3).
- **Lighter weeks**: added where plans went 4+ endurance weeks or 9+ strength weeks without one. Deloads keep the weights and halve the sets; recovery weeks run at about 70% and are all easy. First 5K gained two repeat-style lighter weeks and is now 11 weeks.
- **Order and weekdays** (30 programs or templates): sessions now carry weekdays ("Mon - ..."), arranged so that hard days aren't back to back, long sessions don't follow hard ones, and the same muscles aren't trained heavy on consecutive days. Heavy legs move onto a hard day as a PM session where that clears a clash. Hard runs plus strength on one day are split into AM run and PM strength, 6+ h apart (Robineau 2016; Schumann 2022).
- **Race schedule table**: there are never more than 3 build weeks in a row in plans of 6+ weeks, and no week is more than 1.2x the highest of the previous 4. The first lighter week of 31+ week plans is 0.5 (was 0.45). Displayed numbers now round to 1 minute or km, not 5, so a 33 min run no longer shows as 35.
- **Base long runs and easy runs**: raised where the first build week would otherwise jump more than 30%.


## Update 21 December 2026: hills removed (user decision)
Hill training is supported by evidence (graded A below), but suitable hills are hard to find, so sessions that need one were taken out of every plan. Course facts like "Heartbreak Hill is a 2 km climb" and race-day pacing advice stay.
- **Hill repeats** in 5 km, 10 km, half, marathon, City2Surf, trail and OCR are now flat intervals (4-5 × 3 min at 10 km effort, 2 min jog). These are graded A: Helgerud 2007, and flat reps transfer best to flat racing (Ferley 2013).
- **OCR hill intervals** are now flat 3-minute intervals.
- **Gran fondo climbing repeats** are now seated, low-cadence (60-70 rpm) intervals at sweet spot or threshold, done on a flat road or a trainer.
- **Hill sprints** (lean-b4, hyb-adv-b2, nk-start-b3, nk-lean-b2) are now flat sprints: 10 s acceleration sprints, or 20-30 s fast runs.
- **Uphill walking** (no-kit plans) is now stair climbing, with a brisk walk if there are no stairs.
- **Trail power hikes** are now brisk walks with the race pack, plus stair sets where available.
- **"Hilly route" notes** are removed. Kokoda and trail keep stair and step-up work, because stairs are easy to find and the climbing is the event.
- **Clashes afterwards:** City2Surf sub-90 and sub-75 had one hard session too many, so one tempo run is now easy. The checker is back to 0 fails at every length from 4 to 52 weeks.
- **Athletic and jump programs:** they had no hill sessions, so there was nothing to remove. Adding hill sprints or bounds there would need its own evidence check.
- **Script:** `forge-source/audit/hills.py`. The pre-change copy is `training/backups/index-2026-12-21-before-no-hills.html`.

## Still unsourced or consensus only (labelled in the plans or notes)
- **Marathon-pace segments inside long runs (C).** Kept for pacing and fuelling practice in the build only.
- **Back-to-back hikes (C).**
- **Recovery rides (C).**
- **Pool technique drills (C).**
- **Open-water and sighting practice (C).**
- **Pallof press (C).**
- **Illinois test rehearsal (C).**
- **Bricks (B).**
- **Combination rules R2, R5 (for endurance), R7 and R8.** No trials exist for these; they are consensus thresholds from rules.md.
- **Sparring.** No plan schedules sparring itself (that's the coach's job), so rule R8 had nothing to check.
- **Plyometric economy figure.** One plyometric meta-analysis was read as a search snippet only.

## Full change log
```
53 changes
10k/sub40/base: hill repeats -> 12 x 30 s fast (Ferley 2016)
10k/tpl/base: hill repeats -> 10 x 30 s fast (Ferley 2016)
5k/sub20/base: hill repeats -> 12 x 30 s fast (Ferley 2016)
5k/tpl/base: hill repeats -> 10 x 30 s fast (Ferley 2016)
703/703-finish/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
703/tpl/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
703/tpl/build: strength circuit -> heavy strength (Rønnestad; Støren 2008)
adf: Illinois drills -> sprints + rehearsal
adf: timed dead hang -> weighted hang
c2s/finish/build: hill repeats -> 8 x 30 s fast (Ferley 2016)
c2s/sub60/base: hill repeats -> 12 x 30 s fast (Ferley 2016)
c2s/sub60/build: hill repeats -> 8 x 30 s fast (Ferley 2016)
c2s/sub90/base: hill repeats -> 8 x 30 s fast (Ferley 2016)
c2s/sub90/build: hill repeats -> 8 x 30 s fast (Ferley 2016)
c2s/tpl/base: hill repeats -> 10 x 30 s fast (Ferley 2016)
c2s/tpl/build: hill repeats -> 8 x 30 s fast (Ferley 2016)
fondo/fondo-100/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
fondo/fondo-fast/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
fondo/fondo-fast/build: strength circuit -> heavy strength (Rønnestad; Støren 2008)
fondo/tpl/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
half/sub130/base: hill repeats -> 12 x 30 s fast (Ferley 2016)
half/sub145/base: hill repeats -> 12 x 30 s fast (Ferley 2016)
half/tpl/base: hill repeats -> 10 x 30 s fast (Ferley 2016)
hyrox/tpl: full sim -> half sim
ironman/im-finish/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
ironman/tpl/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
ironman/tpl/build: strength circuit -> heavy strength (Rønnestad; Støren 2008)
kokoda: back-to-back hike limited to final 6 weeks
marathon/sub3/base: hill repeats -> 12 x 30 s fast (Ferley 2016)
marathon/sub330/base: hill repeats -> 12 x 30 s fast (Ferley 2016)
marathon/tpl/base: hill repeats -> 10 x 30 s fast (Ferley 2016)
ocean/ocean-25k/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
ocean/ocean-25k/build: strength circuit -> heavy strength (Rønnestad; Støren 2008)
ocean/tpl/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
ocean/tpl/build: strength circuit -> heavy strength (Rønnestad; Støren 2008)
ocr/tpl/base: hill repeats -> 10 x 30 s fast (Ferley 2016)
ocr: OCR intervals -> trail hill intervals
ocr: obstacle skills added fresh
ocr: timed dead hang -> weighted hang
text: weekly 10% rule -> single-run rule
trail50/comp/base: hill repeats -> 12 x 30 s fast (Ferley 2016)
trail50/comp/build: hill repeats -> 8 x 30 s fast (Ferley 2016)
trail50/finish/base: hill repeats -> 8 x 30 s fast (Ferley 2016)
trail50/finish/build: hill repeats -> 8 x 30 s fast (Ferley 2016)
trail50/tpl/base: hill repeats -> 10 x 30 s fast (Ferley 2016)
trail50/tpl/build: hill repeats -> 8 x 30 s fast (Ferley 2016)
tri-sprint/oly-finish/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
tri-sprint/sprint-finish/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
tri-sprint/tpl/base: strength circuit -> heavy strength (Rønnestad; Støren 2008)
tri-sprint/tpl/build: strength circuit -> heavy strength (Rønnestad; Støren 2008)
R5 5k: two lighter repeat weeks added (after weeks 3 and 6), plan is now 11 weeks
R5 phys: week 6 is now a deload
R5 hybrid: week 4 is now a recovery week
R5 hyb-beg: week 10 is now a recovery week
R5 cali: week 6 is now a deload
R5 two: week 6 is now a deload
R5 nk-start: week 6 is now a deload
R5 nk-musc: week 6 is now a deload
R5 nk-lean: week 6 is now a deload
R5 found-b2: week 6 is now a deload
R5 quick-b2: week 6 is now a deload
R5 home-b2: week 6 is now a deload
R5 cali-b2: week 6 is now a deload
R5 cali-b4: week 6 is now a deload
R5 hyb-beg-b2: week 4 is now a recovery week
R5 hyb-beg-b3: week 4 is now a recovery week
R5 nk-start-b2: week 6 is now a deload
R5 nk-start-b3: week 6 is now a deload
R5 nk-musc-b2: week 6 is now a deload
R5 nk-lean-b2: week 6 is now a deload
R5 nk-lean-b3: week 6 is now a deload
R5 two-b3: week 6 is now a deload
R9 hyrox: base long run 60 -> 66 so build week 1 is not a spike
R9 ocr: base long run 60 -> 85 so build week 1 is not a spike
R9 5k: base long run 10 -> 10 so build week 1 is not a spike
R9 5k: base long run 7 -> 8 so build week 1 is not a spike
R9 10k: base long run 13 -> 14 so build week 1 is not a spike
R9 10k: base long run 45 -> 66 so build week 1 is not a spike
R9 10k: base long run 9 -> 10 so build week 1 is not a spike
R9 10k: base long run 17 -> 17 so build week 1 is not a spike
R9 c2s: base long run 13 -> 14 so build week 1 is not a spike
R9 c2s: base long run 50 -> 95 so build week 1 is not a spike
R9 c2s: base long run 11 -> 13 so build week 1 is not a spike
R9 c2s: base long run 17 -> 17 so build week 1 is not a spike
R9 half: base long run 16 -> 18 so build week 1 is not a spike
R9 half: base long run 12 -> 16 so build week 1 is not a spike
R9 half: base long run 12 -> 15 so build week 1 is not a spike
R9 half: base long run 17 -> 20 so build week 1 is not a spike
R9 half: base long run 20 -> 21 so build week 1 is not a spike
R9 marathon: base long run 24 -> 28 so build week 1 is not a spike
R9 marathon: base long run 20 -> 27 so build week 1 is not a spike
R9 marathon: base long run 20 -> 27 so build week 1 is not a spike
R9 marathon: base long run 26 -> 30 so build week 1 is not a spike
R9 marathon: base long run 28 -> 32 so build week 1 is not a spike
R9 trail50: base long run 2.5 -> 4 so build week 1 is not a spike
R9 trail50: base long run 2 -> 3 so build week 1 is not a spike
R9 trail50: base long run 3 -> 4 so build week 1 is not a spike
R9 tri-sprint: base long run 60 -> 71 so build week 1 is not a spike
R9 tri-sprint: base long run 50 -> 66 so build week 1 is not a spike
R9 703: base long run 80 -> 95 so build week 1 is not a spike
R9 703: base long run 65 -> 90 so build week 1 is not a spike
R9 ocr: base easy runs x1.01 so build week 1 is not a >30% jump
R9 5k: base easy runs x1.09 so build week 1 is not a >30% jump
R9 5k: base easy runs x1.05 so build week 1 is not a >30% jump
R9 10k: base easy runs x1.10 so build week 1 is not a >30% jump
R9 10k: base easy runs x1.13 so build week 1 is not a >30% jump
R9 half: base easy runs x1.07 so build week 1 is not a >30% jump
R9 half: base easy runs x1.05 so build week 1 is not a >30% jump
R9 half: base easy runs x1.01 so build week 1 is not a >30% jump
R9 trail50: base easy runs x1.15 so build week 1 is not a >30% jump
R9 ironman: base easy runs x1.09 so build week 1 is not a >30% jump
R5 hybrid: week 9 is now a recovery week
R5 hyb-beg-b2: week 11 is now a recovery week
R5 hyb-beg-b3: week 10 is now a recovery week
15 AM/PM splits
EV:c2s: Thu - Tempo + strength (run AM, strength PM)
P:hyb-ath-b4: Wed - Upper strength + row (run AM, strength PM)
P:nk-lean-b2: Mon - Day A: strength and stairs (run AM, strength PM)
P:nk-start-b3: Wed - Day B: strength and hills (run AM, strength PM)
P:two-b2: Thu - Day B (run AM, strength PM)
R3 P:hyb-beg-b2/Week 5: Run made easy
R3 P:hyb-beg-b2/Week 7: Run made easy
R3 P:hyb-beg-b2/Week 8: Run made easy
R3 P:hyb-beg-b2/Week 9: Run made easy
R3 P:hyb-beg-b2/Week 10: Run made easy
R3 P:hyb-ath-b4/Week 5: Sat - Compromised intervals made easy
R3 P:hyb-ath-b4/Week 10: Sat - Compromised intervals made easy
R3 EV:adf/adfgen/build: Sat - Tempo and test practice made easy
R3 EV:adf/adfsf/build: Sat - Tempo and test practice made easy
R3 EV:adf/police/build: Tue - Shuttle intervals made easy
R3 EV:adf/police/build: Sat - Tempo and test practice made easy
R3 EV:5k/sub25/build: Fri - Tempo made easy
R3 EV:10k/sub50/build: Fri - Tempo made easy
R3 EV:half/sub2/build: Fri - Tempo made easy
R3 EV:half/sub2/build: Sun - Long made easy
R3 EV:half/finish/build: Sun - Long made easy
R3 EV:half/sub215/build: Sun - Long made easy
R3 EV:half/sub145/build: Sun - Long made easy
R3 EV:half/sub130/build: Sun - Long made easy
R3 EV:marathon/sub430/build: Sun - Long made easy
R3 EV:703/703-finish/build: Tue - Run + swim made easy
R3 EV:ironman/im-finish/build: Tue - Run + swim made easy
ORDER P:lean [4 wks]: Full body A, Full body B, Full body C, Conditioning => Mon - Full body A, Wed - Full body B, Fri - Full body C, Sat - Conditioning (60->0)
ORDER P:hyb-int [11 wks]: Lower A, Upper A + easy run, Quality run, Full body B, Long run => Mon - Lower A, Tue - Upper A + easy run, Wed - Quality run, Thu - Full body B, Sat - Long run (9->0)
ORDER P:hyb-ath [11 wks]: Mon - Strength A + easy run, Tue - Quality run, Wed - Easy run, Thu - Strength B, Sat - Long run => Mon - Strength A + easy run, Wed - Easy run, Thu - Strength B, Sat - Long run, Sun - Quality run (8->0)
ORDER P:lean-b2 [6 wks]: Full body A, Full body B, Full body C, Conditioning => Mon - Full body A, Wed - Full body B, Fri - Full body C, Sun - Conditioning (80->0)
ORDER P:lean-b3 [6 wks]: Heavy day, Moderate day, Light day, Conditioning => Mon - Heavy day, Wed - Moderate day (AM) + strength (PM), Thu - Light day, Fri - Conditioning (88->0)
ORDER P:lean-b4 [6 wks]: Full body A, Full body B, Full body C, Conditioning => Mon - Full body A, Wed - Full body B, Fri - Full body C, Sat - Conditioning (50->0)
ORDER P:hyb-beg-b3 [9 wks]: Lift A - heavy + easy run, Quality run, Lift B - volume + row, Long run => Mon - Lift A - heavy + easy run, Wed - Quality run, Thu - Lift B - volume + row, Sat - Long run (8->0)
ORDER P:hyb-int-b2 [11 wks]: Lower A, Upper A + easy run, Quality run, Full body B + easy run, Long run => Mon - Lower A, Tue - Upper A + easy run, Wed - Quality run, Thu - Full body B + easy run, Sat - Long run (9->0)
ORDER P:hyb-ath-b3 [8 wks]: Mon - Strength and sleds, Tue - Easy run, Thu - Compromised intervals, Fri - Strength and erg, Sat - Long run => Mon - Strength and sleds, Tue - Easy run, Thu - Compromised intervals, Fri - Strength and erg, Sun - Long run (5->0)
ORDER P:hyb-ath-b4 [7 wks]: Mon - Lower strength, Tue - Quality run, Wed - Upper strength + row, Thu - Easy run, Sat - Long run => Mon - Lower strength, Wed - Upper strength + row, Thu - Easy run, Sat - Long run, Sun - Quality run (5->0)
ORDER P:hyb-ath-b4 [2 wks]: Mon - Lower strength, Tue - Quality run, Wed - Upper strength + row, Thu - Easy run, Sat - Hyrox simulation => Mon - Lower strength, Wed - Upper strength + row, Thu - Easy run, Fri - Quality run, Sat - Hyrox simulation (2->0)
ORDER P:hyb-ath-b4 [2 wks]: Mon - Lower strength, Tue - Quality run, Wed - Upper strength + row, Thu - Easy run, Sat - Easy run => Mon - Lower strength, Wed - Upper strength + row, Thu - Easy run, Fri - Quality run, Sat - Easy run (2->0)
ORDER P:phys-b4 [7 wks]: Upper A, Shoulders and arms, Legs and delts, Upper B => Mon - Upper A, Wed - Shoulders and arms, Thu - Legs and delts, Fri - Upper B (40->0)
ORDER EV:hyrox/sub130/base: Mon - Strength A, Tue - Easy run, Wed - Intervals, Thu - Erg aerobic, Fri - Strength B, Sat - Long run => Mon - Strength A, Tue - Easy run, Wed - Intervals, Thu - Strength B, Fri - Erg aerobic, Sat - Long run (1->0)
ORDER EV:plmeet/adv/base: Mon - Squat and bench, Tue - Deadlift, Thu - Bench volume, Fri - Squat variation, Sat - Deadlift variation => Mon - Squat and bench, Wed - Squat variation, Fri - Deadlift, Sat - Bench volume, Sun - Deadlift variation (30->0)
ORDER EV:fight/expbox/build: Mon - Power and strength, Tue - Round intervals, Thu - Aerobic flush, Sat - Repeat sprints and strength => Mon - Power and strength, Wed - Round intervals, Thu - Aerobic flush, Sat - Repeat sprints and strength (1->0)
ORDER EV:adf/adfgen/base: Mon - Strength and push-ups, Tue - Intervals, Thu - Easy run and core, Sat - Long run => Mon - Strength and push-ups, Wed - Intervals, Thu - Easy run and core, Sat - Long run (1->0)
ORDER EV:adf/adfgen/build: Mon - Strength and push-ups, Tue - Shuttle intervals, Thu - Easy run and push-ups, Sat - Easy run => Mon - Strength and push-ups, Wed - Shuttle intervals, Thu - Easy run and push-ups, Sat - Easy run (1->0)
ORDER EV:adf/police/base: Mon - Strength and push-ups, Tue - Intervals, Thu - Easy run and jumps, Sat - Long run => Mon - Strength and push-ups, Wed - Intervals, Thu - Easy run and jumps, Sat - Long run (1->0)
ORDER EV:trail50/strong/build: Tue - Long hills, Wed - Easy + strength, Thu - Tempo, Sat - Long, Sun - Back-to-back => Mon - Easy + strength, Tue - Long hills, Thu - Tempo, Sat - Long, Sun - Back-to-back (1->0)
ORDER EV:trail50/comp/base: Mon - Easy, Tue - Hills, Wed - Easy + strength, Thu - Tempo, Sat - Long, Sun - Back-to-back => Mon - Easy, Tue - Hills, Wed - Easy + strength, Thu - Back-to-back, Sat - Long, Sun - Tempo (1->0)
ORDER EV:trail50/comp/build: Mon - Easy, Tue - Long hills, Wed - Easy + strength, Thu - Tempo, Sat - Long, Sun - Back-to-back => Mon - Easy, Tue - Easy + strength, Wed - Back-to-back, Thu - Tempo, Sat - Long, Sun - Long hills (1->0)
ORDER EV:tri-sprint/oly-sub230/base: Tue - Run + swim, Wed - Easy ride + strength, Thu - Bike + swim quality, Fri - Swim technique, Sat - Long ride + brick, Sun - Long run => Tue - Run + swim, Wed - Bike + swim quality, Thu - Easy ride + strength, Fri - Swim technique, Sat - Long ride + brick, Sun - Long run (1->0)
ORDER EV:tri-sprint/oly-sub230/build: Tue - Run intervals + swim, Wed - Easy ride + strength, Thu - Bike + swim quality, Fri - Open water, Sat - Race-pace brick, Sun - Long run => Tue - Run intervals + swim (AM) + strength (PM), Wed - Easy ride + strength, Thu - Bike + swim quality, Fri - Open water, Sat - Race-pace brick, Sun - Long run (1->0)
ORDER EV:703/703-sub6/base: Mon - Swim technique, Tue - Run + swim, Wed - Easy ride + strength, Thu - Bike quality, Fri - Easy run, Sat - Long ride + brick, Sun - Long run => Mon - Swim technique, Tue - Run + swim, Wed - Bike quality, Thu - Easy ride + strength, Fri - Easy run, Sat - Long ride + brick, Sun - Long run (1->0)
ORDER EV:703/703-sub6/build: Mon - Aerobic swim, Tue - Run tempo + swim, Wed - Easy ride + strength, Thu - Bike quality + open water, Fri - Easy run, Sat - Race-pace brick, Sun - Long run => Mon - Run tempo + swim, Tue - Easy ride + strength, Wed - Aerobic swim, Thu - Bike quality + open water, Fri - Easy run, Sat - Race-pace brick, Sun - Long run (1->0)
ORDER EV:ironman/im-sub13/base: Mon - Swim technique, Tue - Run + swim, Wed - Easy ride + strength, Thu - Bike quality + swim, Fri - Easy run, Sat - Long ride + brick, Sun - Long run => Mon - Swim technique, Tue - Run + swim, Wed - Bike quality + swim, Thu - Easy ride + strength, Fri - Easy run, Sat - Long ride + brick, Sun - Long run (1->0)
ORDER EV:ironman/im-sub13/build: Mon - Aerobic swim, Tue - Run tempo + swim, Wed - Easy ride + strength, Thu - Bike quality + open water, Fri - Easy run, Sat - Race-pace brick, Sun - Long run => Mon - Run tempo + swim, Tue - Easy ride + strength, Wed - Aerobic swim, Thu - Bike quality + open water, Fri - Easy run, Sat - Race-pace brick, Sun - Long run (1->0)
ORDER EV:fondo/fondo-160/base: Tue - Sweet spot, Wed - Easy ride + strength, Thu - Tempo, Sat - Long ride, Sun - Easy ride => Mon - Sweet spot, Tue - Easy ride + strength, Thu - Tempo, Sat - Long ride, Sun - Easy ride (1->0)
ORDER EV:fondo/fondo-fast/base: Tue - Sweet spot, Wed - Easy ride + strength, Thu - Tempo, Fri - Easy ride, Sat - Long ride, Sun - Endurance => Tue - Sweet spot, Wed - Easy ride + strength, Thu - Easy ride, Fri - Tempo, Sat - Long ride, Sun - Endurance (1->0)
```

---



---

# Combination rules for the Forge plans (week-by-week checks)

Scope: rules a script checks over every week of every plan. Each rule has the evidence, a grade (A/B/C per BRIEF.md), and a threshold to code.
All sources below were opened in this task (abstracts via Europe PMC, or full text where noted). "EPMC" = Europe PMC record.

## Definitions the script needs

- **Day index**: plans are day-based (no clock times), so "consecutive days" = calendar day d and d+1. Gaps in hours apply only when a plan gives AM/PM; treat AM→PM on the same day as about 6 h, and back-to-back in one session as 0 h.
- **HARD endurance session**: intervals, VO2max reps, tempo/threshold, hills, race-pace, time trials, races, Hyrox/OCR simulations, bricks with a race-pace run, and hard sparring (rule 8). Count a long run or ride with a race-pace block as HARD.
- **LONG session**: the week's longest run or ride, or any run of 90 min or more, or any ride of 150 min or more.
- **EASY**: everything else that is endurance (zone 1–2, recovery, technique, drills).
- **HEAVY strength**: loads of 80% 1RM or more (about 6 reps or fewer), or any sets taken to failure or 0–1 reps in reserve. **Heavy lower-body** = heavy squat, deadlift, lunge, leg-press, hinge or Olympic-lift pattern.
- **Level**: beginner, intermediate or advanced, as tagged on the plan.

---

## Rule 1. No hard endurance sessions on consecutive days

**Threshold (code):**
- `FAIL` if a HARD session falls on day d and another HARD session on day d+1. Applies to beginner and intermediate.
- Advanced: `WARN` (not fail) if there is at most one back-to-back pair per week, labelled as a planned block. More than one pair in a week = `FAIL`.
- Two HARD sessions on the same day (double threshold): `FAIL` unless the plan is advanced and both are threshold (not VO2max or race).
- In practice: there must be at least one EASY or rest day between HARD days, which is about 48 h start to start.

**Grade: B.** World-class endurance coaches use 2–3 hard days a week with easy days between. Consecutive hard days are rare. Short back-to-back HIIT blocks do work in well-trained athletes, so this is a sustainability rule, not a hard physiological limit.

**Evidence:**
- Norwegian world-class coaches (12 coaches, 8 sports) advocate "two to three hard training days ... per week". The authors also report that "consecutive hard training days rarely occur" and that a hard–easy rhythm holds for today's elite. Easy sessions are kept easy so the next hard session can be done with quality.
- Heart-rate variability after 60 min with 30 min at threshold, or 6 × 3 min above VT2, returned to baseline in about 30 min in highly trained runners, but only after 90 min or more in less-trained men. Recovery from hard work is slower the less trained the athlete is, which supports the stricter rule for beginners.
- Counter-evidence: in Stöggl and Sperlich (2014), the HIIT group did blocks of 3 HIIT days in a row, then 1 recovery day, in well-trained athletes (VO2peak about 63) and still improved. The polarised group, the best responder, did 2 HIIT sessions a week, not on consecutive days. So back-to-back is tolerable for trained athletes in short blocks. That is why advanced plans get a warning, not a fail.

**Sources:**
- Tønnessen et al. 2024, *Sports Med Open* (full text): https://europepmc.org/article/PMC/PMC11560996
- Seiler, Haugen & Kuffel 2007, *Med Sci Sports Exerc*: https://europepmc.org/article/MED/17762370
- Stöggl & Sperlich 2014, *Front Physiol* (full text): https://pmc.ncbi.nlm.nih.gov/articles/PMC3912323/

---

## Rule 2. The long run or ride should not follow a hard session

**Threshold (code):**
- `FAIL` for beginners if a LONG session is on the day after a HARD session.
- `WARN` for intermediate.
- Allowed for advanced (marathon or Ironman "tired legs" weekends) when the plan labels it as intentional.
- Also `FAIL` (via rule 1) if the LONG session itself contains race pace and follows a HARD day, because it is then a HARD session.

**Grade: C.** No trial compares long-after-hard with long-after-easy. The rule follows from the hard–easy principle in rule 1 and from Frandsen 2025 (rule 9), where single long sessions carry the injury risk. A long run done tired is an accepted advanced marathon tactic, so the rule is relaxed by level.

**Better-supported alternative:** put an EASY day or rest day between the HARD session and the LONG one (for example hard Thursday, easy Friday, long Saturday or Sunday).

**Evidence:** coaches keep low-intensity work easy "to ensure that the subsequent hard sessions can be conducted with sufficient quality". No direct data on long-session placement were found.

**Sources:** https://europepmc.org/article/PMC/PMC11560996

---

## Rule 3. Cap on hard sessions per week (intensity distribution)

**Count by sessions, not time.** Plans are written as sessions, and session-goal counting is the stricter measure. In elite skiers, 96% of time but only 87% of sessions were zone 1. Zone 2–3 share is about 3 times higher when counted by session than by time (conversion factor 3.0 / 0.33). An "80:20 by time" plan can be as much as 40–50% hard by session, so a session cap is the safe check.

**Threshold (code):** for each week, let `n` = number of endurance sessions (include sparring and Hyrox simulations; exclude pure strength).
- `hard_cap = min(level_cap, max(1, floor(0.4 × n)))`
- `level_cap`: beginner = 1, intermediate = 2, advanced = 3.
- That gives, for intermediate: 3–4 sessions → 1 hard; 5–7 → 2. For advanced: 8 or more → 3.
- `FAIL` if HARD sessions in the week are more than `hard_cap`.
- Race week: the race counts as a HARD session.
- Also `WARN` if a plan of 4 weeks or more has 0 HARD sessions for 4 weeks in a row outside a base phase labelled for beginners.

**Do not code a strict "no tempo" rule.** Pyramidal plans (some zone 2/threshold) are as good as polarised ones.

**Grade:** A that a low-intensity-dominant plan with about 2 HIIT sessions a week works. B for the exact cap numbers, which come from trial designs and elite practice. The claim that polarised beats pyramidal is not supported.

**Evidence:**
- Stöggl & Sperlich 2014 RCT (n = 48 well-trained athletes, 9 weeks): polarised training (2 HIIT a week in loading weeks, 26% HIGH sessions, 68% LOW) gave the biggest VO2peak gain (+11.7%). Threshold-heavy training (54% of sessions at threshold) and high-volume training did not improve further.
- Rosenblat 2019 meta-analysis (3 RCTs): polarised beat threshold on time trials (ES −0.66, 95% CI −1.17 to −0.15). The evidence base is small.
- Rosenblat 2025 individual-participant network meta-analysis (13 studies, 348 athletes): no difference between polarised and pyramidal for VO2max (SMD −0.06) or time trial (SMD −0.05). Recreational athletes may do better on pyramidal, competitive ones on polarised.
- Elite descriptions: in Olympic and world-champion skiers, about 90% of time was low intensity but 23% of sessions were HIT (Tønnessen 2014). Junior skiers did about 75% zone 1 and 17–18% zone 3 by session (Seiler & Kjerland 2006). Elite coaches use 2–3 hard days a week.

**Sources:**
- https://pmc.ncbi.nlm.nih.gov/articles/PMC3912323/
- https://europepmc.org/article/MED/29863593
- https://europepmc.org/article/MED/39888556
- https://europepmc.org/article/MED/24408353 (Sylta 2014, time vs session counting)
- https://europepmc.org/article/MED/25019608 (Tønnessen 2014)
- https://europepmc.org/article/MED/16430681 (Seiler & Kjerland 2006)
- https://europepmc.org/article/PMC/PMC11560996

---

## Rule 4. Concurrent strength and endurance

### 4a. Gap on the same day

**Threshold (code):**
- Same day, strength + HARD endurance:
  - `WARN` if they are in one session (0 h) or the plan gives no AM/PM split.
  - Pass if AM/PM (about 6 h or more).
- Same day, strength + EASY endurance of 30 min or less: pass.
- Explosive or power plans (fight camp, ADF/police tests with jumps or sprints, team sport): `FAIL` if strength and any endurance session above 30 min share one session.

**Grade: A.**

**Evidence:**
- Schumann 2022 (43 studies): concurrent training did not blunt maximal strength (SMD −0.06) or hypertrophy (SMD −0.01). It did blunt explosive strength (SMD −0.28, 95% CI −0.48 to −0.08). That loss was significant in the same session (p = 0.043) but not when sessions were 3 h or more apart.
- Robineau 2016 RCT (58 rugby players, 7 weeks, 0 vs 6 vs 24 h): 0 h gave smaller strength gains than 6 h, 24 h or strength alone. VO2peak gains were largest with 24 h. The authors advise against a gap under 6 h.

### 4b. Order within one session

**Threshold (code):** if a plan's main goal is strength (powerlifting meet, gym strength or hypertrophy) and strength and endurance share a session, `FAIL` unless strength comes first. For endurance-goal plans there is no order rule.

**Grade: A.**

**Evidence:** Murlasits 2018 meta-analysis found lower-body 1RM 3.96 kg higher (95% CI 0.81 to 7.10) when strength came first. Order made no difference to VO2max (0.39 mL/kg/min, CI −1.03 to 1.81).

**Source:** https://europepmc.org/article/MED/28783467

### 4c. Heavy lower-body strength in the 24 h before a key run or ride

**Threshold (code):**
- `WARN` if a heavy lower-body session is on the day before a HARD or LONG run or ride.
- `FAIL` only if it is in the 2 days before a race or time trial.
- Preferred placement: the same day as a HARD session (after it, or AM/PM), or 48 h or more before the next HARD session.

**Grade: B for the race-week fail, C for the general warning.**

**Evidence:**
- Belcher 2019 (well-trained men, 4 sets to failure at 80%): squat bar speed was still down 8.6% at 72 h.
- Pareja-Blanco 2019: squats at 60% 1RM with 40% velocity loss (near failure) kept jump height down until 24 h. Sets at 80% with only 20% velocity loss recovered faster.
- So fatigue depends on closeness to failure, not just load.
- Counter-evidence: Robineau's best group (C-24h) did aerobic work 24 h after strength and had the largest VO2peak gain. So the 24 h gap is not harmful to endurance adaptation in general. That is why it is only a warning outside race week.

**Sources:**
- https://europepmc.org/article/MED/30779596
- https://europepmc.org/article/PMC/PMC6473797
- https://europepmc.org/article/MED/25546450

### 4d. Cycling versus running

**Threshold (code):** none. Do not code a modality preference.

**Grade: A (for "no consistent difference").**

**Evidence:**
- Wilson 2012 (21 studies): running, but not cycling, impaired hypertrophy and strength. More frequent and longer endurance work hurt more (r = −0.26 to −0.75).
- Sabag 2018 (HIIT plus strength): lower-body strength fell (ES −0.25). The trend was worse with cycling HIIT (ES −0.38, p = 0.07) than running (−0.18).
- Schumann 2022: no modality effect.
- Conclusion: the findings conflict, so manage endurance dose rather than mode.

**Sources:**
- https://europepmc.org/article/MED/22002517
- https://europepmc.org/article/MED/29658408
- https://europepmc.org/article/MED/34757594

---

## Rule 5. Recovery and deload weeks

### Endurance plans

**Threshold (code):** for plans of 6 weeks or more, every window of 4 consecutive weeks must contain at least one lighter week. A lighter week has total planned endurance volume (min or km) at or below 80% of the highest of the previous 3 weeks. That means at most 3 build weeks in a row (3:1). 2:1 also passes. Taper weeks count as lighter weeks.
- `FAIL` if 4 or more build weeks in a row for beginner or intermediate.
- `WARN` for advanced.

**Grade: C.** No trial compares 3:1 with other patterns. The rule is coaching practice, supported by the design of positive RCTs.

**Evidence:**
- Stöggl & Sperlich's positive RCT used 3-week blocks: 2 loading weeks and 1 recovery week. In the recovery week, polarised went from 6 sessions to 3.
- Elite Norwegian coaches use "easy weeks" with sessions about 50% shorter.

**Sources:**
- https://pmc.ncbi.nlm.nih.gov/articles/PMC3912323/
- https://europepmc.org/article/PMC/PMC11560996

### Strength plans

**Threshold (code):** for strength or gym plans longer than 8 weeks, include a deload at least every 8 weeks (target 4–8 weeks). A deload is 5–7 days with sets cut by 30–50% and/or 2 or more extra reps in reserve, with frequency kept.
- `FAIL` if there is no lighter week in any 9 consecutive weeks.
- `WARN` if a mid-programme deload is full cessation (zero training) in a strength-goal plan.

**Grade: C** (survey plus Delphi). There is one RCT, and it went against full cessation.

**Evidence:**
- Survey of 246 competitive strength and physique athletes: deloads lasted 6.4 ± 1.7 days, every 5.6 ± 2.3 weeks. Volume and load were cut, and frequency kept.
- Bell 2023 Delphi of expert coaches: consensus definition of deloading, with no fixed frequency.
- Coleman 2024 RCT (n = 39 trained, 9 weeks): one week of full rest at the midpoint gave smaller strength gains than continuous training, with no change in hypertrophy.

**Sources:**
- https://europepmc.org/article/PMC/PMC10948666
- https://europepmc.org/article/PMC/PMC10511399
- https://europepmc.org/article/PMC/PMC10809978

---

## Rule 6. Heavy training of the same muscle on consecutive days

**Threshold (code):**
- `FAIL` if the same primary muscle group (quads/glutes, hamstrings/hinge, chest/push, back/pull, shoulders) gets a HEAVY session on day d and day d+1. Require 48 h or more start to start between HEAVY sessions for the same group.
- Allowed on consecutive days (pass) if the second session for that group is:
  - light: 3 or more reps in reserve, about 50% or less of the heavy day's sets, or 20% or less velocity loss; or
  - a different emphasis: technique, power or plyometric at low volume, or accessory or isolation work of 6 hard sets or fewer.
- Heavy lower-body + HARD run or ride on the next day is handled by rule 4c, not here.

**Grade: B.**

**Evidence:**
- Belcher 2019 (training age about 7 years): after 4 sets to failure at 80% 1RM, squat velocity was still down 8.6% at 72 h. Signs of muscle damage were elevated across 24–96 h.
- Pareja-Blanco 2019: low-fatigue sets (80% 1RM, 20% velocity loss) recovered within 6–24 h. High velocity loss (40%) kept impairment to 24–48 h. Consecutive days are fine if sessions stop well short of failure.
- ACSM 2009: 2–3 days a week for novices, 3–4 for intermediate and 4–5 for advanced. The higher frequencies are reached with split routines, not the same muscle heavy every day.

**Sources:**
- https://europepmc.org/article/MED/30779596
- https://europepmc.org/article/PMC/PMC6473797
- https://europepmc.org/article/MED/19204579

---

## Rule 7. Triathlon bricks

**Threshold (code):**
- A session tagged "brick" must be bike then run on the same day, with no other session between. `FAIL` if run-then-bike, or a swim between, is labelled as a brick. Swim-then-bike is allowed as a separate "swim-bike" type.
- Frequency: `FAIL` if more than 2 bricks a week. Beginner: `FAIL` if more than 1 a week.
- Triathlon race plans of 8 weeks or more: `WARN` if fewer than 3 bricks in the last 8 weeks before race week.
- A brick with a race-pace run counts as HARD for rules 1 and 3.

**Grade: C.** Coaching practice from elite triathlon coaches. No trial of brick training on race results was found.

**Better-supported alternative:** none. Keep the brick, labelled as consensus. The physiological case is specificity for the transition.

**Evidence:** Norwegian elite triathlon coaching models list bricks (50–60 min ride then 8–10 km run, or 5 × 2 km run intervals) at 0–2 per week. They are described as used "to manage modality transitions".

**Source:** https://europepmc.org/article/PMC/PMC11560996

---

## Rule 8. Combat sports (fight camp)

**Threshold (code):**
- Hard sparring (full-contact or competitive rounds) counts as HARD for rules 1 and 3. So no hard sparring on consecutive days, and no hard sparring on the day after another HARD session (hard conditioning, intervals).
- `FAIL` if hard conditioning (intervals, circuits to exhaustion) or heavy lower-body strength is on the day after hard sparring.
- Same day: heavy strength or hard conditioning before hard sparring = `FAIL`. After sparring with an AM/PM split = pass.
- Cap: hard sparring at most 2 times a week (beginner: at most 1).
- Taper: no hard sparring in the final 5–7 days before a fight. That is a `WARN`, and it is coaching practice.

**Grade: C** (B for the "still fatigued at 24 h" point).

**Evidence:**
- Ghoul 2019 (12 fighters, simulated three 5-min-round MMA bout): fatigue and muscle damage markers were still present at 24 h.
- Kirk 2021 (14 MMA athletes, 8 weeks, observational): there was little periodisation. MMA and wrestling sparring were rated RPE 7 or higher. MMA sparring was only 2–7% of training time.
- Rule 4a applies when strength and conditioning share a day.

**Sources:**
- https://europepmc.org/article/MED/28658085
- https://europepmc.org/article/PMC/PMC8109772

---

## Rule 9. Running volume progression and single-session spikes

### 9a. Single-session spike (main check)

Let `ref` = the longest single run (distance, or duration if distance is missing) in the previous 30 days of the plan. For week 1, use the user's stated recent longest run, or the level default.
- `WARN` if any run is more than 1.10 × `ref`.
- `FAIL` if any run is more than 1.30 × `ref`.
- Races are exempt, but the race distance should be no more than 1.30 × the longest training run in the previous 30 days for beginners. For the marathon, use the longest run within the final 6 weeks.

**Grade: B.** Large prospective cohort, observational.

**Evidence:** Frandsen 2025 (5,205 runners, 588,071 sessions, 1,311 overuse injuries). Compared with runs up to 10% longer than the longest run in the past 30 days, injury hazard was:

| Spike | Hazard ratio (95% CI) |
|---|---|
| More than 10–30% longer | 1.64 (1.31 to 2.05) |
| More than 30–100% longer | 1.52 (1.16 to 2.00) |
| More than 100% longer | 2.28 (1.50 to 3.48) |

### 9b. Week-to-week weekly volume

Let `prev_max` = the highest weekly running volume of the previous 3 weeks. This lets a plan return to its pre-recovery-week level without a flag.
- `FAIL` if this week's volume is more than 1.30 × `prev_max`.
- No flag between 10% and 30%. Do **not** code the 10% rule.

**Grade: C** for the 30% cap. The evidence is weak and mixed, and the 10% rule is unsupported.

**Evidence:**
- Nielsen 2014 (874 novice runners): no overall difference across weekly progression of under 10%, 10–30% or over 30%. Distance-related injuries were higher with progression of more than 30% over 2 weeks (HR 1.59, 95% CI 0.96 to 2.66, p = 0.07).
- Damsted 2018 systematic review: "very limited evidence". A 10% vs 24% average weekly increase made no difference (HR 0.8).
- Frandsen 2025: week-to-week ratio and ACWR spikes were not linked to injury. For example, a large week-to-week spike gave HR 0.91 (0.78 to 1.07).

**Sources:**
- https://pmc.ncbi.nlm.nih.gov/articles/PMC12421110/
- https://europepmc.org/article/MED/25155475
- https://europepmc.org/article/PMC/PMC6253751

---

## Summary table (for the script)

| # | Check | FAIL | WARN |
|---|---|---|---|
| 1 | HARD on day d and d+1 | Beginner or intermediate; advanced with more than 1 pair a week | Advanced, 1 labelled pair a week |
| 2 | LONG on the day after HARD | Beginner | Intermediate (advanced allowed if labelled) |
| 3 | HARD count per week | More than min(level_cap 1/2/3, max(1, floor(0.4·n))) | 0 HARD for 4 or more weeks (non-base) |
| 4a | Strength + endurance gap | Power plans: same session with endurance over 30 min | HARD endurance + strength, same session or no AM/PM split |
| 4b | Order | Strength-goal plan with endurance before strength in one session | — |
| 4c | Heavy lower body the day before | Within 2 days before a race or time trial | Day before a HARD or LONG run or ride |
| 5 | Lighter week (endurance) | 4 or more build weeks in a row (beginner or intermediate); lighter = 80% or less of the 3-week max | Advanced, 4 or more |
| 5 | Deload (strength) | No lighter week in any 9 weeks | Full-rest deload mid-block |
| 6 | Same muscle HEAVY on d and d+1 | Yes, unless the second session is light or a different emphasis | — |
| 7 | Brick | Not bike→run; more than 2 a week (beginner more than 1) | Fewer than 3 in the final 8 weeks |
| 8 | Sparring | Hard conditioning or heavy legs on the day after; strength before sparring on the same day; more than 2 a week (beginner more than 1) | Hard sparring in the final 5–7 days |
| 9a | Single run vs the 30-day longest | More than 1.30× | More than 1.10× |
| 9b | Weekly running volume vs the previous 3-week max | More than 1.30× | — |


---

# Evidence audit: running, trekking and fitness-test sessions

Scope: 5 km to marathon, City2Surf (14 km, hilly), 50 km trail, Kokoda, ADF/police fitness test plans.
Sources: every abstract below was opened in full in this task through Europe PMC (links go to the Europe PMC record), plus one university repository page. Where an abstract was cut off, I say so. "Trained" means VO2max of about 50–65 ml/kg/min unless stated.

Grades: **A** = trials or meta-analyses for this purpose; **B** = indirect evidence plus clear consensus; **C** = coaching practice only.

---

## Headline question: does uphill interval training work, and for which race?

- **It improves running performance and economy in trained runners.** Barnes et al. (2013) randomised 20 well-trained runners to one of five 6-week uphill interval programmes. Across all intensities, 5 km time-trial performance improved by 2.0% (±0.6%), with no clear best dose. The hardest programme was best for running economy (+2.4% ±1.4%) and for jump measures. The authors' conclusion: "any form of high-intensity uphill interval training" will help 5 km performance.
- **It is not better than flat intervals for flat running.** Ferley et al. (2013) studied 32 trained runners (VO2max 60.9) over 6 weeks, with 12 interval and 12 continuous sessions. Both the uphill and the flat interval groups improved time to exhaustion at vVO2max, but flat intervals gave greater gains. In the companion paper (Ferley 2014), both groups improved submaximal VO2 and lactate. Incline training did not add muscle power beyond the controls, so it is not a substitute for strength training.
- **Short, fast reps beat long, slow ones.** Ferley et al. (2016) studied 24 runners on a 10% grade for 6 weeks. One group ran 10–14 × 30 s at vVO2max; the other ran 4–6 × ~3 min at 68% of vVO2max. The short-rep group improved lactate-threshold speed and incline time to exhaustion significantly more, despite covering less than half the distance. The authors say short reps better prepare runners for courses with varied grades.
- **Flat or hilly race?** Economy on the flat and economy on slopes are correlated, except on very steep grades of about ±20% (Lemire 2021, n = 29). So for a **flat race** (5 km, flat marathon), hill reps are a valid swap for flat VO2max intervals but should not replace them all, because flat reps did more in Ferley 2013. For a **hilly race** (City2Surf's Heartbreak Hill, 50 km trail) they add specificity and should be a regular session. For steep trail or Kokoda (>20%), steep-specific work matters (see power hiking). Downhill-only training for 8 weeks did not improve economy (Shaw 2018), so don't rely on descents for gains.

---

## 1. Easy run / zone 2
- **What it is:** Conversational running below the first threshold (about 60–75% of max heart rate). Plans use 20–60 min, and it makes up about 75–80% of weekly volume.
- **Verdict:** Keep, labelled as consensus.
- **Grade:** B
- **Findings:**
  - Stöggl & Sperlich (2014) studied 48 well-trained endurance athletes for 9 weeks. Polarised training (mostly easy plus some HIIT) gave the biggest VO2peak gain: +6.8 ml/kg/min (+11.7%). Threshold-heavy and high-volume groups did not improve further.
  - In an individual-participant network meta-analysis (Rosenblat 2025: 13 studies, 348 athletes), polarised training did not differ from other intensity distributions for VO2max (SMD −0.06). The easy-heavy base is therefore well supported, but no single model is clearly best.
  - No trial isolates "zone 2" as a session. Its support comes from these intensity-distribution trials.
- **Sources:**
  - https://europepmc.org/article/MED/24550842
  - https://europepmc.org/article/MED/39888556
  - https://europepmc.org/article/MED/29863593 (abstract cut off before results)

## 2. Long run (and caps relative to weekly volume)
- **What it is:** The weekly longest run. Plans use 60 min up to about 32 km, capped at about 25–33% of weekly volume, with a 10% weekly increase rule.
- **Verdict:** Keep, labelled as consensus. Change the cap rule (see Replacements).
- **Grade:** B
- **Findings:**
  - Frandsen et al. (2025) followed 5,205 runners for 18 months: 588,071 sessions and 1,820 injuries. Any single run more than 10% longer than the longest run in the past 30 days raised the overuse-injury rate. Spikes of 10–30% gave HRR 1.64 (95% CI 1.31–2.05), and spikes of 30–100% gave HRR 1.52.
  - Nielsen et al. (2014) followed 874 novices. Increasing weekly distance by more than 30% over 2 weeks gave HR 1.59 (0.96–2.66) for distance-related injuries, a borderline result (P = .07).
  - Buist et al. (2008) ran an RCT in 532 novices. A graded "10% rule" programme gave the same injury rate as a standard one (20.8% vs 20.3%). A weekly 10% rule alone is not protective; session spikes are the better thing to cap.
  - I found no trial showing a long run improves race performance on its own. That benefit rests on consensus.
- **Sources:**
  - https://europepmc.org/article/MED/40623829
  - https://europepmc.org/article/MED/25155475
  - https://europepmc.org/article/MED/17940147

## 3. Tempo / threshold run
- **What it is:** Comfortably hard running near lactate threshold (about 85–90% of max heart rate). Plans use 20–40 min continuous or 3–5 × 8–10 min.
- **Verdict:** Keep, labelled as consensus.
- **Grade:** B
- **Findings:**
  - Helgerud et al. (2007) studied 40 moderately trained men for 8 weeks with matched work. The lactate-threshold group (85% of max heart rate) gained no more VO2max than the slow-distance group, and the 4 × 4 min intervals beat both.
  - A 2026 meta-analysis (13 studies, 338 participants) found anaerobic threshold rose about 7% with at-threshold training, compared with +2.6% below threshold and +12.2% above it.
  - In a 2026 network meta-analysis, threshold-based intensity distribution ranked first for VO2max (SUCRA 84.8%), but every credible interval crossed zero.
  - It is useful as a half-marathon or marathon-specific session. It is not better than intervals for fitness.
- **Sources:**
  - https://europepmc.org/article/MED/17414804
  - https://europepmc.org/article/MED/42928904
  - https://europepmc.org/article/MED/42171506

## 4. VO2max intervals (e.g. 6 × 1 km, 5 × 3 min)
- **What it is:** Reps of 2–5 min at about 90–95% of max heart rate or vVO2max with equal or slightly shorter recoveries. Plans use one session a week.
- **Verdict:** Keep.
- **Grade:** A
- **Findings:**
  - In Helgerud (2007), 4 × 4 min at 90–95% of max heart rate improved VO2max significantly more than threshold or slow running of the same total work.
  - An RCT in 81 well-trained women (2023) compared 4 × 4 min at ~95% of maximal aerobic speed with two sprint protocols over 8 weeks. Only the 4 × 4 min group raised VO2max (+7.3%).
  - In a 2026 network meta-analysis of 61 RCTs in athletes, HIIT was among the most consistently effective add-ons for VO2max. Certainty was low.
  - Reps of 2 min or longer keep runners near VO2max longest (2026 meta-analysis of 239 protocols). This supports the 3 min and 1 km rep formats.
- **Sources:**
  - https://europepmc.org/article/MED/17414804
  - https://europepmc.org/article/MED/37608507
  - https://europepmc.org/article/MED/42597392
  - https://europepmc.org/article/MED/42237396

## 5. Hill repeats (uphill intervals, e.g. 8 × 60–90 s) and short hill sprints
- **What it is:** Hard uphill reps of 30–90 s on about 6–10% grades with jog-down recovery. Hill sprints are 6–10 × 8–10 s all-out.
- **Verdict:** Keep hill repeats, and bias them towards shorter, faster reps. Label short hill sprints as consensus.
- **Grade:** A for hill repeats. B for 8–10 s hill sprints (no trial of that exact dose).
- **Findings:**
  - Barnes 2013 (n = 20, 6 weeks): 5 km time trial +2.0% (±0.6%); running economy +2.4% (±1.4%) at the highest intensity.
  - Ferley 2013 and 2014 (n = 32, 6 weeks): uphill reps improved time to exhaustion at vVO2max and submaximal VO2 and lactate. Flat reps improved time to exhaustion more. There was no gain in muscle power beyond the controls.
  - Ferley 2016 (n = 24, 10% grade): 10–14 × 30 s at vVO2max beat 4–6 × 3 min at 68% of vVO2max for lactate-threshold speed and incline endurance.
  - Flat and slope economy are correlated except at about ±20% (Lemire 2021). This makes hill reps a direct fit for hilly races, and an optional swap for flat ones.
- **Sources:**
  - https://europepmc.org/article/MED/23538293
  - https://europepmc.org/article/MED/22996027
  - https://europepmc.org/article/MED/24172721
  - https://openprairie.sdstate.edu/hns_pubs/5
  - https://europepmc.org/article/MED/34276417
  - https://europepmc.org/article/MED/29561245

## 6. Strides (6 × 20 s)
- **What it is:** Relaxed, fast accelerations of about 20 s at roughly mile pace with full recovery, after easy runs. Plans use 2–3 times a week.
- **Verdict:** Keep, labelled as consensus.
- **Grade:** B
- **Findings:**
  - Paavolainen et al. (1999) studied 18 trained endurance athletes for 9 weeks. Replacing 32% of training with explosive work (which included short sprints and jumps) improved 5 km time, running economy, 20 m speed and maximal anaerobic running speed, with no change in VO2max.
  - No trial isolates strides themselves. The support is indirect, from explosive-plus-sprint programmes. Strides are low cost and low risk.
- **Sources:**
  - https://europepmc.org/article/MED/10233114

## 7. Race-pace / marathon-pace segments inside long runs
- **What it is:** For example, the last 8–16 km of a long run at goal marathon pace.
- **Verdict:** Keep, labelled as consensus (pace and fuelling practice). Cap race-pace blocks so the long run doesn't become a second hard session.
- **Grade:** C
- **Findings:**
  - I found no controlled trial of marathon-pace segments.
  - The nearest evidence: training at or near threshold raises threshold speed by about 7% (2026 meta-analysis). Long-run injury risk depends on distance spikes (Frandsen 2025), not on pace.
  - **Better-supported alternative:** a separate threshold session (section 3) plus a steady long run. Keep race-pace segments mainly for pacing and gel practice in the last 6–8 weeks.
- **Sources:**
  - https://europepmc.org/article/MED/42928904
  - https://europepmc.org/article/MED/40623829

## 8. Run-walk for beginners
- **What it is:** Alternating running and walking (for example 1 min run / 1 min walk, progressing to continuous 20–30 min running) over 8–12 weeks.
- **Verdict:** Keep.
- **Grade:** B
- **Findings:**
  - Hottenrott et al. (2016) ran a randomised trial with 42 non-elite marathoners. Run/walk and run-only gave similar finish times (4:14:25 vs 4:07:40, P = .38). Run/walk caused less muscle discomfort, and cardiac biomarkers were similar.
  - GRONORUN (532 novices): a slower 13-week build did not cut injuries compared with an 8-week one (20.8% vs 20.3%). Gradual progression alone doesn't prevent injury, but run-walk is still the standard entry point.
  - No RCT of run-walk as a couch-to-5 km entry method was found.
- **Sources:**
  - https://europepmc.org/article/MED/25467199
  - https://europepmc.org/article/MED/17940147

## 9. Sprint interval training (SIT)
- **What it is:** All-out efforts of 20–30 s (for example 4–8 × 30 s) with 2–4 min recovery.
- **Verdict:** Keep as an occasional or time-poor option. Don't use it as the main interval session in running plans (see Replacements).
- **Grade:** A
- **Findings:**
  - Gist et al. (2014) pooled 16 RCTs (318 participants, mean age 23.5). SIT improved VO2max with a small-to-moderate effect (d = 0.32, 95% CI 0.10–0.55), similar to moderate continuous training for much less time.
  - In 81 well-trained women (2023), 4 × 4 min HIIT raised VO2max by 7.3% while neither SIT protocol did. The authors flag all-out treadmill SIT as "potentially more harmful".
- **Sources:**
  - https://europepmc.org/article/MED/24129784
  - https://europepmc.org/article/MED/37608507

## 10. Plyometrics / pogo jumps for running economy
- **What it is:** Low-amplitude hops, pogo jumps, bounds and box jumps. Plans use 2 × week, about 60–100 contacts.
- **Verdict:** Keep, but pair it with heavy strength rather than using it alone.
- **Grade:** A (trials exist; the effect is small)
- **Findings:**
  - A 2022 meta-analysis of 22 studies found plyometrics had a trivial effect on economy (g = −0.13, CI −0.47 to 0.21) and on time trials (g = −0.17).
  - Longer blocks helped: 8–10 weeks did better than 4–6 weeks.
  - A 2024 meta-analysis found plyometrics improved economy at slower speeds (≤12 km/h) with moderate certainty. That suits the app's recreational runners.
  - Programmes that combined jumps, sprints and strength in highly trained runners gave a large effect (SMD −1.42; Balsalobre-Fernández 2016, 5 studies, n = 93).
- **Sources:**
  - https://europepmc.org/article/MED/36370207
  - https://pmc.ncbi.nlm.nih.gov/articles/PMC11052887/ (snippet only: the full text redirected and I didn't open it; the moderator detail comes from the search result)
  - https://europepmc.org/article/MED/26694507

## 11. Heavy strength training for runners (squat, RDL, split squat)
- **What it is:** 2 × week, 3–4 sets of 3–6 reps at about 80–90% of 1RM, kept apart from hard run days.
- **Verdict:** Keep.
- **Grade:** A
- **Findings:**
  - Støren et al. (2008) ran an RCT with 17 well-trained runners. Half-squats of 4 × 4RM, 3 × week for 8 weeks improved running economy by 5.0% and time to exhaustion at maximal aerobic speed by 21.3%, with no change in body mass or VO2max.
  - A 2022 meta-analysis found heavy strength improved economy (g = −0.32) more than plyometrics did. Loads of ≥90% 1RM beat lighter loads (g = −0.31 vs −0.17), and 10–14 weeks beat 6–8 weeks (g = −0.45 vs −0.21).
  - Strength training cut sports injuries (RR 0.315, 0.207–0.480) in Lauersen et al. (2014): 25 RCTs, 26,610 participants.
- **Sources:**
  - https://europepmc.org/article/MED/18460997
  - https://europepmc.org/article/MED/36370207
  - https://europepmc.org/article/MED/24100287

## 12. Calf and Achilles strength (single-leg calf raise)
- **What it is:** Straight- and bent-knee single-leg calf raises. Plans use 3 × 12–20, progressing to loaded, 2–3 × week.
- **Verdict:** Keep, labelled as consensus (for injury prevention).
- **Grade:** B
- **Findings:**
  - Lauersen (2014): strength training reduced sports injuries by about two-thirds (RR 0.315). This covers general sports, not calf work in runners.
  - A 2026 meta-analysis (21 RCTs, n = 994) found eccentric calf loading treats Achilles tendinopathy, with less pain than physical modalities (VAS SMD −0.54). That is treatment evidence, not prevention evidence.
  - Calf-raise strength drops after long running: after 2 h at 75% VO2peak, plantar-flexor MVC fell 17% (Millet group, 2008). This supports building calf capacity for marathon and trail.
  - I found no RCT of calf raises for preventing running injuries.
- **Sources:**
  - https://europepmc.org/article/MED/24100287
  - https://europepmc.org/article/MED/42021217
  - https://europepmc.org/article/MED/18028283

## 13. Long hikes with a loaded pack (Kokoda prep)
- **What it is:** Weekly hikes of 2–8 h with a pack progressing from about 5 kg to race load (10–15 kg), on hills.
- **Verdict:** Keep.
- **Grade:** A
- **Findings:**
  - Knapik et al. (2012) systematically reviewed 10 military studies. Programmes with progressive load carriage had a very large effect on load-carriage speed (summary effect 1.7 SD).
  - Varied field training with progressive loaded marching also worked well (1.1 SD).
  - Aerobic training alone or resistance training alone had smaller, variable effects. Resistance plus aerobic training, 3 × week for at least 4 weeks, gave large effects (≥0.8 SD).
- **Sources:**
  - https://europepmc.org/article/MED/22130400

## 14. Back-to-back hikes
- **What it is:** Two long loaded hikes on consecutive days (for example Saturday and Sunday) to rehearse multi-day trekking.
- **Verdict:** Keep, labelled as consensus (rehearsal of gear, feet and recovery). Make load progression the core and back-to-backs the finishing touch.
- **Grade:** C
- **Findings:**
  - I found no trial of consecutive-day hiking blocks.
  - The supported element is progressive load carriage, which gave large effects in Knapik 2012 (1.7 SD).
  - **Better-supported replacement:** progressive loaded hikes plus 2 × week strength (section 13). Use 2–3 back-to-back weekends in the final 6 weeks only.
- **Sources:**
  - https://europepmc.org/article/MED/22130400

## 15. Stair climbing and step-ups with load
- **What it is:** Stair intervals or continuous stair sessions with a 5–15 kg pack, plus weighted step-ups at 3 × 10–15 per leg.
- **Verdict:** Keep.
- **Grade:** B
- **Findings:**
  - A 2025 RCT in 24 inactive young men tested 3 × 20 s vigorous stair climbs, 5 × week for 4 weeks. VO2peak rose from 38.7 to 41.6 ml/kg/min.
  - A pilot RCT in 26 young women used the same protocol and also improved VO2peak.
  - On very steep grades (about 31°), climbing stairs cost less energy and felt easier than climbing a ramp (2026/27 study, n = 22). This is relevant to Kokoda's steep, stepped sections.
  - None of these trials used loaded step-ups or hikers. The load-carriage evidence (section 13) supports adding a pack.
- **Sources:**
  - https://europepmc.org/article/MED/40087042
  - https://europepmc.org/article/MED/37952934
  - https://europepmc.org/article/MED/42679002
  - https://europepmc.org/article/MED/22130400

## 16. Power hiking
- **What it is:** Fast, purposeful uphill walking (hands on thighs or poles) used on steep trail sections instead of running.
- **Verdict:** Keep. Cue it for grades above about 15–20%.
- **Grade:** B
- **Findings:**
  - Giovanelli et al. (2016) tested 15 runners on inclines from 9.4° to 39.2°. At every angle above 9.4°, walking cost 8.45% less energy than running at the same vertical speed.
  - Minetti et al. (2002) found the most economical gradients for climbing were 20–30% for both walking and running.
  - This is energetics evidence (indirect), not a training trial.
- **Sources:**
  - https://europepmc.org/article/MED/26607247
  - https://europepmc.org/article/MED/12183501

## 17. 20 m shuttle runs and beep-test practice
- **What it is:** Rehearsing the 20 m multistage shuttle test, plus shuttle intervals (for example 4 × 4 min of 15 s shuttles / 15 s rest).
- **Verdict:** Keep, labelled as consensus. Do 1 full test rehearsal every 2–3 weeks. Build fitness mainly with VO2max intervals (section 4).
- **Grade:** B
- **Findings:**
  - Teixeira et al. (2019) studied 16 elite female futsal players for 5 weeks. Shuttle-run intervals of 4 × 4 min improved intermittent-test peak speed and second-threshold speed. That is a related population and outcome. (The abstract was cut off before the exact numbers.)
  - The VO2max gains from 4 × 4 min HIIT (+7.3%; Helgerud 2007) carry over directly to the shuttle test, which is a VO2max test.
  - I found no trial of beep-test rehearsal itself. Practising the turns and the pacing rhythm is consensus.
- **Sources:**
  - https://europepmc.org/article/MED/28902113
  - https://europepmc.org/article/MED/17414804
  - https://europepmc.org/article/MED/37608507

## 18. Illinois agility run
- **What it is:** Rehearsing the Illinois agility course (10 m × 5 m with a cone weave), for example 4–6 timed runs with full rest.
- **Verdict:** Keep test rehearsal, labelled as consensus. Build the underlying ability with leg strength, plyometrics and sprints.
- **Grade:** C
- **Findings:**
  - Only reliability and validity studies were found, with no training trials. In 105 team-sport athletes, the test was reliable (ICC 0.96, SEM 0.19 s). The smallest worthwhile change was 0.20 s, and a real change needs about 0.52 s (MDC95).
  - Times correlated with leg power (r = −0.39) but not with acceleration. That points to strength and plyometrics (sections 10–11) as the better-supported builders.
  - A dynamic warm-up gave faster times than static stretching (13.95 vs 14.90 s, n = 19).
  - Reliability in US Army soldiers was moderate to good (n = 97).
- **Sources:**
  - https://europepmc.org/article/MED/23439329
  - https://europepmc.org/article/MED/20168255
  - https://europepmc.org/article/MED/24301432

## 19. Push-up and sit-up test practice
- **What it is:** Test-standard reps, plus sub-maximal sets and grease-the-groove volume. Plans use 2–3 × week, with a timed test every 2–4 weeks.
- **Verdict:** Keep, labelled as consensus.
- **Grade:** B
- **Findings:**
  - In US Army officers who failed the APFT (n = 34, uncontrolled), adding technique coaching to standard training gave more than 9 extra push-ups and more than 11 extra sit-ups at retest 10 days later. 79.4% then passed.
  - The US Army's Physical Readiness Training programme gave APFT scores (push-ups, sit-ups, 2-mile run) that were similar or higher than traditional programmes, with 1.5–1.8 times less injury risk in 3 field studies.
  - These are military populations, not ADF or Australian police.
- **Sources:**
  - https://europepmc.org/article/MED/29214624
  - https://europepmc.org/article/MED/19528858

---

## Grade count
- **A (6):** VO2max intervals; hill repeats; SIT; plyometrics; heavy strength; loaded hikes.
- **B (10):** easy/zone 2; long run; tempo/threshold; strides; run-walk; calf/Achilles; stairs/step-ups; power hiking; shuttle/beep practice; push-up/sit-up practice.
- **C (3):** race-pace segments in long runs; back-to-back hikes; Illinois agility run.

## Replacements
- `Long run cap: 10% weekly increase rule -> no single run more than 10% longer than the longest run in the past 30 days | 5,205-runner cohort: single-session spikes raised injury rate (HRR 1.64); the 10% weekly rule failed in an RCT (20.8% vs 20.3%)`
- `Long hill repeats (~3 min at moderate effort) -> short hill reps (10–14 × 30 s fast, 10% grade) | beat long reps for threshold speed and incline endurance (Ferley 2016)`
- `Hill repeats as the only interval session in flat-race plans -> alternate hill reps with flat VO2max intervals | flat reps gave greater gains for flat running (Ferley 2013); keep hills weekly for City2Surf and trail`
- `SIT as the main weekly interval session -> 4 × 4 min / 5 × 3 min VO2max intervals (SIT occasional) | 4 × 4 min raised VO2max 7.3% where SIT did not, in trained women`
- `Plyometrics-only "strength" day -> heavy strength (≥85–90% 1RM) plus plyometrics | heavy loads g = −0.32 vs plyometrics g = −0.13 for economy`
- `Back-to-back hikes as the core Kokoda session -> progressive loaded hikes plus strength, with back-to-backs in the final 6 weeks | progressive load carriage: effect 1.7 SD`
- `Illinois agility drills as the main agility work -> leg strength + plyometrics + sprints, with a test rehearsal every 2–3 weeks | no training trials; times track leg power (r = −0.39)`


---

# Evidence audit: triathlon, swim, cycling, Hyrox/OCR and combat session types

Checked 21 December 2026. Every source below was opened in this task. PubMed abstracts were read in full through NCBI E-utilities (the PubMed web page blocks automated fetches), and the Hyrox paper was read in full on PMC. Anything seen only as a search snippet is marked "(snippet only)" and does not affect a grade.

Grades: **A** = trials or meta-analyses for this purpose. **B** = indirect evidence plus clear expert consensus. **C** = coaching practice only, with no trials found.

Note on doses: I did not have the plan files. The doses below are the typical prescriptions in the evidence or in common coaching. Check them against what the plans actually prescribe.

---

## Triathlon, swim and cycling

### 1. Brick runs (bike then run)
- **What it is:** a 10–30 min run straight off the bike, once a week in the race-specific build. Elite-style "multi-brick" sessions use several short bike–run cycles.
- **Verdict:** keep, labelled as consensus (it trains the transition, not overall fitness).
- **Grade:** B
- **Findings:**
  - RCT, 12 triathletes, 6 weeks: multiple short cycle–run sequences gave no greater overall cycle–run gain than normal training (+3.3% vs +6.1%). They did cut transition plus first-lap time by 11.2 s, against 1.2 s with normal training.
  - The run after cycling changes: in 18 athletes, cycling reduced stretch-shortening-cycle function, which altered running kinematics and cardiorespiratory responses compared with an isolated run.
  - Frequency: no trial compares 1 vs 2+ bricks a week. One a week in the last 6–8 weeks is consensus only.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/12230335/ ; https://pubmed.ncbi.nlm.nih.gov/34620558/

### 2. Long ride
- **What it is:** 2–5 h at low intensity (Zone 1–2), once a week.
- **Verdict:** keep.
- **Grade:** B
- **Findings:**
  - Network meta-analysis (13 studies, 348 endurance athletes): every intensity model it compared is built on a large low-intensity base. Polarised and pyramidal gave the same VO2max (SMD −0.06) and time-trial results (SMD −0.05).
  - Recreational athletes did better on a pyramidal distribution, which means mostly easy volume plus some moderate work (subgroup SMD −0.63 vs competitive athletes).
  - No trial isolates the single long ride as a session type. The case for it is the low-intensity volume it supplies.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/39888556/

### 3. Recovery ride
- **What it is:** 30–60 min very easy spin (Zone 1) the day after a hard session.
- **Verdict:** keep, labelled as consensus. Allow a full rest day instead.
- **Grade:** C
- **Findings:**
  - The only source found is a narrative review (multi-day cycling racing). It supports short, low-intensity active recovery for comfort between events and gives no adaptation data.
  - No trial shows that a recovery ride improves training adaptation over rest. No better-supported replacement exists, so leave it optional.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/30589619/

### 4. Bike intervals: sweet spot (about 88–94% of FTP, e.g. 2–3 × 15–20 min)
- **Verdict:** keep, labelled as consensus. Keep it to a small slice of the week (pyramidal pattern), not the bulk.
- **Grade:** B
- **Findings:**
  - Recreational athletes improved VO2max more with a pyramidal distribution, which includes moderate "sweet spot"-type work, than with a polarised one (IPD network meta-analysis, 348 athletes).
  - When moderate work dominated the week (57% low / 43% moderate / 0% high), gains were smaller than with polarised training. Peak power rose 3% vs 8% and lactate threshold 2% vs 9% (crossover RCT, 12 cyclists).
  - No opened trial tests "sweet spot" as named. One RCT of 20 amateur cyclists reportedly found equal FTP gains to polarised training (snippet only; not used for the grade).
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/39888556/ ; https://pubmed.ncbi.nlm.nih.gov/23264537/

### 5. Bike intervals: threshold (about 95–105% of FTP, e.g. 3–4 × 8–12 min or 2 × 20 min)
- **Verdict:** keep, labelled as consensus. Use it once a week at most, alongside VO2max work rather than instead of it.
- **Grade:** B
- **Findings:**
  - RCT, 48 well-trained endurance athletes, 9 weeks: a threshold-only block gave no further gains in VO2peak or performance. Polarised training raised VO2peak by 11.7% and time to exhaustion by 17.4%.
  - Uphill/flat intervals at about threshold power (6 × 5 min at the respiratory compensation point, twice a week) did raise time-trial power. See item 7.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/24550842/ ; https://pubmed.ncbi.nlm.nih.gov/21479957/

### 6. Bike intervals: VO2max
- **What it is:** for example 3 × 13 × 30 s on / 15 s off, or 4–6 × 4–5 min hard, twice a week in build phases.
- **Verdict:** keep. Short intervals (30/15) are the best-supported format.
- **Grade:** A
- **Findings:**
  - RCT, 16 cyclists, 10 weeks, effort-matched: short intervals raised VO2max by 8.7%, against 2.6% for long intervals. Effect sizes for 30 s, 5 min and 40 min power were 0.86–1.54.
  - Crossover study, 8 elite cyclists: short intervals gave 14% higher mean power and more time above 90% of VO2max at the same RPE and lactate.
  - The polarised group, whose high-intensity work was intervals, gained most on VO2peak (+11.7%) in the 48-athlete RCT.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/24382021/ ; https://pubmed.ncbi.nlm.nih.gov/32267032/ ; https://pubmed.ncbi.nlm.nih.gov/24550842/

### 7. Climbing repeats
- **What it is:** 4–6 × 5 min uphill at threshold power and low cadence (about 60 rpm), once a week.
- **Verdict:** keep.
- **Grade:** A (one small trial)
- **Findings:**
  - RCT, 18 cyclists, 4 weeks, 2 sessions a week of 6 × 5 min: low-cadence uphill intervals raised 20-min uphill time-trial power by 4.4% and flat by 1.5%. High-cadence flat intervals gave −1.3% uphill.
  - Uphill 20-min performance is explained mostly by VO2peak and respiratory-compensation-point power (91% of variance, 15 cyclists). Climbing repeats train exactly that.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/21479957/ ; https://pubmed.ncbi.nlm.nih.gov/27157129/

### 8. Pool swim technique
- **What it is:** drill sets (catch, body position, breathing), 10–20 min inside 2–3 swims a week.
- **Verdict:** keep, labelled as consensus.
- **Grade:** C
- **Findings:**
  - No trial of technique-drill blocks was found in this search.
  - Indirect only: swimmers shift stroke rate up and stroke length down to hold pace in threshold sets (n = 12). That suggests technique under fatigue matters, but it is not a test of drills.
  - No better-supported replacement. Keep drills short and pair them with CSS sets.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/32085643/

### 9. CSS (critical swim speed) sets
- **What it is:** a 400 m and 200 m test, then for example 8–10 × 100 m or 4–5 × 400 m at CSS pace with short rests, once or twice a week.
- **Verdict:** keep.
- **Grade:** B (the measure is validated; no trial compares CSS training with other swim training)
- **Findings:**
  - Critical swim velocity correlated with speed at 4 mmol/L lactate (r = 0.949) and 400 m time (r = 0.864) in 9 trained swimmers.
  - The 200 + 400 m protocol is reliable: critical speed CV < 4%, typical error ≤ 0.04 m/s (32 national-level swimmers).
  - In a 5 × 400 m set at threshold speed, lactate and RPE matched the test predictions (n = 12).
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/1555562/ ; https://pubmed.ncbi.nlm.nih.gov/38380294/ ; https://pubmed.ncbi.nlm.nih.gov/32085643/

### 10. Open-water swim practice and sighting
- **What it is:** 20–45 min open-water swim with a sight every 6–10 strokes, 2–4 times before a race, always with a buddy or patrol.
- **Verdict:** keep, labelled as consensus (for specificity and safety).
- **Grade:** C
- **Findings:**
  - No trial of sighting practice was found.
  - Safety relevance: 87% of 125 triathletes had felt dizzy in races or training, nearly all during or after the swim. In a cold-water test, earplugs stopped it in all but one of 11 affected athletes. Add an earplug tip.
  - No better-supported replacement. Open-water exposure is needed for race safety.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/34449937/

### 11. Heavy strength for triathletes and cyclists (cycling economy)
- **What it is:** half squat or leg press, 4 × 4–6 RM (≥85% 1RM), twice a week for 8–12 weeks, then once a week to maintain.
- **Verdict:** keep, and replace light "strength circuits" with this.
- **Grade:** A
- **Findings:**
  - RCT, 13 cyclists, 8 weeks of 4 × 4RM half squats 3 times a week: cycling economy +4.8%, efficiency +4.7%, time to exhaustion at maximal aerobic power +17.2%, no weight gain.
  - RCT, 19 female cyclists, 11 weeks: 40-min all-out power, fractional use of VO2max and economy all improved. The endurance-only group did not change.
  - RCT, 25 long-distance triathletes, 26 weeks progressing to 1–6 reps at ≥85% 1RM: cycling and running economy improved during a simulated triathlon with no gain in body mass. The endurance-only group did not improve.
  - A 2025 meta-analysis reportedly found ES 0.35 for cycling efficiency at low certainty (snippet only).
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/19855311/ ; https://pubmed.ncbi.nlm.nih.gov/25892654/ ; https://pubmed.ncbi.nlm.nih.gov/33571959/

### 12. Core circuits for triathletes and cyclists
- **What it is:** 15–20 min of planks, side planks, dead bugs and similar, 2–3 times a week.
- **Verdict:** keep, labelled as consensus. Keep it short and do not count it as strength work.
- **Grade:** B
- **Findings:**
  - Meta-analysis, 29 RCTs, 956 athletes aged 15–23: core training improved general athletic performance (SMD 1.38), core endurance (SMD 1.32) and balance (SMD 0.99).
  - The effect on sport-specific performance was not significant (SMD 0.62, CI −0.08 to 1.31). None of the trials were in endurance athletes.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/40319291/

### 13. Shoulder prehab with bands (swimmers)
- **What it is:** about 5 band exercises (external rotation, scapular retraction) plus pec stretch, twice a week for at least 6–12 weeks.
- **Verdict:** keep.
- **Grade:** B
- **Findings:**
  - Scoping review, 14 studies: 6–8-week programmes of external-rotator and scapular-retractor strengthening plus pec stretching may reduce shoulder pain incidence in swimmers. Study quality was limited.
  - RCT of competitive swimmers aged 16–35, 12 weeks twice a week: bands worked as well as weights. Prehab groups lost torque in 1 test against 5 for sham, and kept better rotator balance.
  - No RCT used injury rate as the main outcome.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/35196648/ ; https://pubmed.ncbi.nlm.nih.gov/40077099/

---

## Hyrox and OCR

### 14. Compromised running (running straight off stations)
- **What it is:** 4–8 × (1 km run + 1 station), once a week in the race build.
- **Verdict:** keep, labelled as consensus.
- **Grade:** B
- **Findings:**
  - In the first Hyrox study (n = 11 simulated race), runs took 51.2 of 86.5 min. The authors judged that switching between stations and running may hurt running economy and technique.
  - The same authors recommend practising running combined with Hyrox movements, and swapping some run volume for rowing or SkiErg to limit overuse injury. This is expert opinion; no training trial exists.
  - VO2max was the strongest correlate of finish time (ρ = −0.71) and of run time (ρ = −0.73). Aerobic fitness comes first.
- **Sources:** https://pmc.ncbi.nlm.nih.gov/articles/PMC11994925/

### 15. Full or half race simulations
- **What it is:** full (8 × 1 km + 8 stations) or half simulation, every 3–6 weeks.
- **Verdict:** replace the full simulation with a half simulation or race-pace compromised blocks. Keep at most one full simulation 3–4 weeks before the race.
- **Grade:** C
- **Findings:**
  - A full simulation is close to maximal: 79.5% of the time was in the "very hard" heart-rate zone, with peak lactate 8.5 mmol/L and RPE 18.
  - No trial compares simulation frequency. The cost in fatigue is high for an unproven extra benefit over compromised-run blocks.
- **Sources:** https://pmc.ncbi.nlm.nih.gov/articles/PMC11994925/

### 16. Station practice (sled push/pull, SkiErg, row, wall balls, burpee broad jumps, sandbag lunges, farmers carry)
- **What it is:** technique plus race-weight work, 1–2 times a week.
- **Verdict:** keep, labelled as consensus. Cap the volume so it does not crowd out aerobic work.
- **Grade:** B
- **Findings:**
  - Station time showed no significant correlation with grip strength, muscle mass or resistance-training volume (n = 11). The heaviest stations were the fastest: sled push 128 s, sled pull 155 s.
  - Wall balls, the last station, produced the highest heart rate, lactate and RPE. That makes a case for practising wall balls when fatigued.
  - Strongman review (11 studies): better farmers-walk and sled-pull performers had longer, faster strides and shorter ground contact. That is a technique cue, not a training trial.
- **Sources:** https://pmc.ncbi.nlm.nih.gov/articles/PMC11994925/ ; https://pubmed.ncbi.nlm.nih.gov/31820223/

### 17. Grip work (dead hangs, monkey bars, rope climb, bucket and sandbag carry)
- **What it is:** hangs and carries, 2 times a week, about 10–15 min.
- **Verdict:** keep, but switch timed bodyweight hangs to progressively weighted hangs.
- **Grade:** B (trial in climbers, not OCR)
- **Findings:**
  - RCT, 30 climbers, 8 weeks: adding 1.25 kg a week to hangs improved overall grip strength against controls (ES 0.36, p = 0.032). The "hang longer" endurance protocol did not differ from controls.
  - In Hyrox, hand-grip strength did not correlate with finish time (n = 11). Grip matters more for OCR rigs than for Hyrox.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/34188125/ ; https://pmc.ncbi.nlm.nih.gov/articles/PMC11994925/

### 18. OCR intervals
- **What it is:** trail or hill intervals with obstacles or burpees in between, once a week.
- **Verdict:** replace with trail HIIT (for example 4–6 × 3–4 min hard uphill) plus a separate, fresh obstacle-skill session.
- **Grade:** C
- **Findings:**
  - OCR research is a single-athlete case study (24-h race, heart rate and steps) and a terminology position statement. No training trials exist.
  - HIIT itself is well supported for VO2max (see items 6 and 19). Obstacle skill is better learned fresh than at the end of intervals.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/31430849/ ; https://pubmed.ncbi.nlm.nih.gov/32059243/

---

## Combat and fight camp

### 19. Sprint and interval energy-system work (boxing, BJJ)
- **What it is:** for example 6–10 × 30 s hard / 30–90 s easy, or round-based 3–5 min intervals, 2 times a week.
- **Verdict:** keep.
- **Grade:** A
- **Findings:**
  - Meta-analysis, 12 studies, 255 combat athletes: HIIT raised VO2max by 2.83 mL/kg/min in strikers and 2.36 in grapplers.
  - Grapplers' anaerobic peak power improved (MD 0.51 W, p = 0.04). Strikers' did not.
  - Body mass fell 0.93 kg in strikers, so energy-system work is useful in a weight-cut camp.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/31904713/

### 20. Strength for combat athletes
- **What it is:** 2 times a week: squat or jump squat, bench or press, pull, 3–5 sets × 3–6 reps, moving to power loads as the fight nears.
- **Verdict:** keep, labelled as consensus.
- **Grade:** B
- **Findings:**
  - 12 elite Olympic boxers, 7 weeks at optimum power loads: bench-press bar power +8% and jump-squat power +7%. The uncontrolled season before saw no gain (case study, no control group).
  - Concurrent-training meta-analysis (21 studies): strength gains are kept largely intact alongside cardio (ES 1.44 vs 1.76 for strength only). Interference rises with running and with the frequency and duration of endurance work.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/30217089/ ; https://pubmed.ncbi.nlm.nih.gov/22002517/

### 21. Neck strengthening (concussion risk)
- **What it is:** isometric or band neck work in 4 directions, 2–3 sets, 2–3 times a week.
- **Verdict:** keep, labelled as consensus. Say it may reduce risk, not that it prevents concussion.
- **Grade:** B
- **Findings:**
  - Cohort of 6,704 high-school athletes: each extra pound (0.45 kg) of neck strength meant 5% lower odds of concussion (OR 0.95, 95% CI 0.92–0.98).
  - Systematic review (6 studies): 2 observational studies linked stronger necks to fewer concussions. 4 intervention studies of programmes that included neck exercises lowered head and neck injury rates, but neck work was never tested alone.
  - The 2023 BJSM meta-analysis (192 studies) says neck strength still needs more research as a risk factor.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/24930131/ ; https://pubmed.ncbi.nlm.nih.gov/34143411/ ; https://pubmed.ncbi.nlm.nih.gov/37316182/

### 22. Med ball rotational throws
- **What it is:** 3–4 × 5–8 throws a side, 2–3 times a week.
- **Verdict:** keep.
- **Grade:** B (trial in baseball, not combat)
- **Findings:**
  - RCT, 49 young baseball players, 12 weeks, 3 times a week: adding med ball work raised the rotational throw by 10.6% vs 3.0%. Torso rotational strength rose about 17–18% vs 10%.
  - No combat-specific trial found. Transfer to punching is plausible but unproven.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/17685676/

### 23. Pallof press
- **What it is:** 3 × 8–12 a side, or 5–10 s holds.
- **Verdict:** keep, labelled as consensus, as a low-cost part of the core block. For rotational power, the med ball throws (item 22) are better supported.
- **Grade:** C
- **Findings:**
  - The only study found tests the Pallof press as a measure, not as training: it was highly reliable (ICC > 0.90) in 35 adults, some with low back pain.
  - Core training in general has B-level support (item 12). No trial isolates the Pallof press.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/39000910/ ; https://pubmed.ncbi.nlm.nih.gov/40319291/

### 24. Sparring load and placement
- **What it is:** hard sparring 1–2 times a week in camp, more technical or light sparring, and none in the last 7–10 days.
- **Verdict:** keep, labelled as consensus. Cap hard rounds, and place hard sparring on fresh days away from hard intervals and neck or heavy strength sessions.
- **Grade:** B (harm evidence plus contact-limit evidence from other sports; no dosing trial)
- **Findings:**
  - 10 amateur boxers over 3 weekly sparring matches: neurofilament light (a brain-injury marker) and inflammatory cytokines rose after each match.
  - Fighters who estimated more cumulative head impacts had slower and weaker vestibular balance reflexes, and the impairment scaled with exposure.
  - In American football, limiting contact in practice cut practice concussions by 64% (IRR 0.36). This is indirect support for capping hard sparring.
- **Sources:** https://pubmed.ncbi.nlm.nih.gov/39934060/ ; https://pubmed.ncbi.nlm.nih.gov/33752455/ ; https://pubmed.ncbi.nlm.nih.gov/37316182/

---

## Combining sessions without negatives (applies to all three plan families)
- Strength gains survive alongside cardio, but interference grows with running and with the frequency and duration of endurance work (meta-analysis, 21 studies). In Hyrox and fight camps, put heavy legs on the same day as, or the day after, easy cardio rather than before key runs or intervals. Source: https://pubmed.ncbi.nlm.nih.gov/22002517/
- The Hyrox authors advise separating strength and endurance where possible, or training the priority quality first. Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC11994925/
- Strength trials in triathletes and cyclists added heavy strength 2–3 times a week with no loss of endurance gains. Sources: https://pubmed.ncbi.nlm.nih.gov/19855311/ ; https://pubmed.ncbi.nlm.nih.gov/33571959/

---

## Replacements
- `Strength circuit (tri/cycle) -> Heavy strength: 4 × 4–6 RM squat or leg press, 2×/week` | trials show heavy loads improve cycling and running economy by about 5%; light circuits have no economy evidence.
- `Full Hyrox race simulation -> Half simulation / compromised-run blocks (one full sim max, 3–4 weeks out)` | a full sim is about 80% "very hard" with no trial showing extra benefit; it costs recovery.
- `OCR intervals -> Trail HIIT (4–6 × 3–4 min uphill) + separate obstacle-skill session` | no OCR trials exist; HIIT is A-graded, and skills are better learned fresh.
- `Timed dead hangs -> Progressive weighted hangs (+1.25 kg/week)` | in an RCT, weighted hangs improved grip (ES 0.36) while time-based hangs did not beat controls.

Not replaced, C-graded but kept and labelled as consensus because nothing better-supported exists: recovery ride, pool technique drills, open-water and sighting practice, Pallof press.
