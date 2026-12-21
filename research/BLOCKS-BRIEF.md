# Research brief: follow-on 12-week blocks and hybrid plans (the Forge)

Context: a free training app for young Australian men (km, kg). It already has 12 "Block 1" programs (below). The user's words: *"if someone finishes 12 weeks of hypertrophy, a new 12 weeks that changes up the exercises and style a bit but is still for hypertrophy and absolutely optimal"*. Your job is to research as deeply as you can, then write pre-built follow-on blocks. Everything ships as fixed data, with no AI or network at runtime.

The existing Block 1 programs live as JS objects in these files. **Read your Block 1 program in full first**, so your blocks follow on sensibly: build on its lifts, rotate its variations, and keep its item names where an exercise stays.
- /private/tmp/claude-501/s/044102317328/scratchpad/research/strength.js: found, str, pwrb, quick
- /private/tmp/claude-501/s/044102317328/scratchpad/research/muscle.js: hyp, phys, lean, db
- /private/tmp/claude-501/s/044102317328/scratchpad/research/endurance.js: hybrid, ath, home, cali (and 5k, which is not part of this task)

The program schema is defined in /private/tmp/claude-501/s/044102317328/scratchpad/research/BRIEF.md. Read it: phases `[name, firstWeek, lastWeek, rule, days]`, days `[name, [[exercise, sets, reps, restSec, note]]]`, plus `why`, `rules`, `sum`, `level`, `kit`, `goal`, `days` and `weeks`.

## Research depth (go deep: dozens of searches, primary sources)
Cover what actually drives progress after the first year of training, and what is myth. In particular:
- **Exercise variation:** Kassiano et al. 2022, Fonseca et al. 2014, Baz-Valle 2019, and Costa 2021 on random vs systematic variation. Rotate a moderate amount, keep the main lifts, and don't change everything.
- **Periodisation:** block vs daily undulating vs linear (e.g. Moesgaard 2022, Grgic 2017, Williams 2017 meta-analyses).
- **Volume:** Pelland 2024 dose-response, Schoenfeld 2017 and Baz-Valle 2022 volume ceilings, MEV/MAV/MRV volume landmarks (flag these as practitioner heuristics), and set progression across a mesocycle.
- **Proximity to failure:** Refalo 2023/2024 and Robinson 2024.
- **Rep ranges and load:** Schoenfeld 2017/2021 and Lopez 2021.
- **Lengthened partials and stretch:** Pedrosa 2022/2023, Maeo 2021/2023, Wolf 2023, Kassiano 2023.
- **Split and frequency:** Schoenfeld 2016/2019 and Pelland on frequency with volume equated.
- **Deloads:** Coleman 2024 and Bell 2023 practitioner survey.
- **Specificity and testing:** AMRAP and e1RM testing, and testing weeks.
- **Plateau breaking:** for strength, intensification and peaking (Pritchard 2015, Travis 2020); for conditioning, polarised vs threshold work.
- **Hybrid (for hybrid tasks):** interference effect (Wilson 2012, Murlasits 2018, Schumann 2022, Petré 2021), session order and spacing (≥3–6 h, or separate days), modality (cycling interferes less than running), 80/20 intensity, Zone 2 vs threshold vs VO2max intervals (Seiler, Stöggl & Sperlich 2014, Rosenblat 2019/2022), and keeping muscle while running more.

Flag anything you can't source as (unsourced) in the evidence.

## Output
Write ONE file at the path in your task: a JS array literal of program objects (same schema as BRIEF.md), then `/*EVIDENCE`, markdown, and `*/` at the end. Each program adds these fields:

```js
{id:'hyp-b2',            // <seq>-b<block>; for NEW sequences block 1 is <seq> itself
 seq:'hyp',              // the sequence id = the Block 1 program id
 block:2,                // 2, 3 or 4 (or 1 for a NEW sequence's first block)
 name:'Muscle builder: block 2',   // keep the family name + "block N", or a short subtitle e.g. 'Muscle builder 2: stretch focus'
 goal, kit, level, days, weeks:12, sum, why:[...], rules:[...],
 follows:'One or two plain sentences: why this block follows the last one, and what changes and why (with the evidence in brackets).',
 key:['Key lifts of the block, e.g. "Low-bar back squat 3x6"'],
 sets:'Weekly hard sets per muscle at peak, e.g. "Chest 14, back 16, quads 14, hamstrings 10, glutes 8, side delts 16, arms 10 each"',
 prog:'The progression rule in one or two plain sentences.',
 deload:'When and how to deload.',
 bench:['End-of-block benchmark or test, e.g. "AMRAP at last top-set weight on squat and bench"'],
 phases:[ ... 12 weeks total, written out with the real weekly progression (sets and RIR or load changing across weeks), a deload, and a final test or benchmark week where sensible ... ]}
```

- Every block is exactly 12 weeks and covers weeks 1–12 with no gaps.
- Change the stimulus between blocks: exercise variants, rep ranges, RIR, split or frequency, and periodisation style. Keep the main movement patterns, and say why in `follows`.
- Use common, nameable exercises with consistent names. For "Exercise library" lines, follow BRIEF.md's format and add a line for EVERY new exercise name you introduce (existing names may be repeated).
- Use realistic session lengths, UK/Australian spelling and plain English, and no emoji.
- Keep the final message you return to me SHORT (under 120 words): the file path, the ids, and the big caveats.
