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
