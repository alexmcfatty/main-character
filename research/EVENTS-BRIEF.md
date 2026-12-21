# Research brief: event training programs (the Forge)

Context: a free training app for young Australian men (kilometres, kg, A$). The user picks an EVENT (e.g. marathon), then a LEVEL or GOAL-TIME BRACKET (e.g. sub-4:00), then the weeks until race day, and the app generates a week-by-week plan. Your job: research extensively how to train for each event, then write the data the generator uses.

Research hard. Use many web searches and read the primary sources and the best coaching evidence. That includes Seiler's polarised/80:20 work; Daniels' Running Formula and VDOT; Pfitzinger; Hanson; the 2023–2025 marathon training-volume and taper studies (e.g. Bosquet 2007 taper meta-analysis; Smyth/Muniz-Pumares 2021/2022 Strava marathon data on taper and volume); Friel's Triathlete's Training Bible; Ironman/70.3 coaching consensus; Hyrox official station standards and race data (e.g. published Hyrox time distributions); and the NSCA and position stands. Cite sources and flag any number you can't source with "(unsourced)" in the evidence.

## Output

Write ONE file at the path given in your task, containing a single JavaScript array literal of event objects (valid JS; `//` comments allowed), followed by a line `/*EVIDENCE`, markdown notes, and `*/` at the very end.

```js
[
{id:'marathon',            // short unique id given in your task
 name:'Marathon',
 cat:'Running',            // Running | Triathlon | Swim | Cycling | Hybrid | Strength | Combat | Tests | Hiking
 dist:'42.2 km',           // short label of the distance or format
 sum:'One or two plain sentences: what the event is and what this plan does.',
 au:'Popular Australian races: Sydney Marathon (late Aug/Sept), Melbourne Marathon (Oct), Gold Coast Marathon (July).', // only what you verified; '' if unsure
 why:['3–6 short evidence bullets in plain English, each ending with a source in brackets'],
 rules:['3–6 plain rules for running the plan, e.g. "Keep 80% of your running easy: you can talk in full sentences."'],
 taper:3,                  // taper length in weeks INCLUDING race week (evidence-based for this event)
 minWeeks:8,               // the shortest plan the app will build at all
 race:['Race day: marathon','42.2 km','Start at [race] and hold it'], // the race-day item: name, target, note. [paceKey] tokens are allowed.
 tpl:{                     // default weekly templates, used by brackets that don't give their own
   base:[ /* days */ ],    // a full-volume week of the BASE phase (aerobic base, technique, general strength)
   build:[ /* days */ ]    // a full-volume PEAK week of the BUILD phase (race-specific work)
 },
 brackets:[
  {id:'sub4', name:'Sub-4:00', level:'Intermediate',  // Beginner | Intermediate | Advanced
   prep:[16,20],           // recommended prep weeks [min, ideal] for someone at the start level that suits this bracket
   ready:"You're ready for this bracket if you can run 10 km in about 52 minutes and have averaged 40 km a week for the last month.",
   peak:'55–70 km a week at peak',  // peak weekly volume in plain words (km, hours or sessions)
   key:['Long run building to 30–32 km','Marathon-pace blocks of 10–16 km inside long runs','One threshold session a week'],
   bench:['10 km in about 52:00','Half marathon in about 1:55'],  // benchmarks that predict this bracket
   paces:{easy:'6:15–6:45/km',long:'6:10–6:30/km',tempo:'5:15/km',int:'4:55/km',race:'5:40/km'}, // any keys you use in [tokens]
   x:1.0,                  // multiplier on every {braced} number in the templates (e.g. 0.7 for a lighter bracket)
   tpl:{base:[...],build:[...]} // OPTIONAL: own templates when the session count or content differs (e.g. beginners run 3 days, advanced 6)
  },
 ]},
]
/*EVIDENCE
## Event name
- Research findings with numbers and sources (URLs), why the templates and brackets look the way they do, what's unsourced.

## Exercise library
One line per item name used in any template (and only in this section use pipes), in this exact format:
Item name | group (one of: Cardio, Chest, Back, Shoulders, Arms, Quads, Hamstrings, Glutes, Calves, Core, Full body, Power, Mobility) | one-sentence how-to cue | 3 swap alternatives separated by ;
*/
```

### Days and items (the templates)
- A day is `['Tue - Intervals', [items]]`. An item is `[name, sets, target, restSeconds, note]`.
- Endurance items: sets is usually 1. The target is text such as `'{12} km'`, `'{60} min'`, `'{6} x 800 m'`, `'{2.5} h'` or `'{1500} m'`, and restSeconds is 0. The note holds intensity, e.g. `'[easy]'`, `'Zone 2'`, `'90 s jog between'`.
- Strength or station items: sets is a number, the target is reps such as `'5'` or `'8-10'` or a distance like `'{1000} m'` (SkiErg), restSeconds is the rest time, and the note holds the load, e.g. `'RPE 7'` or `'race weight'`.
- **Scaling:** numbers in {braces} are scaled by the app. Across the plan each week gets a load between about 0.6 (early base) and 1.0 (the template), and lighter recovery weeks and a taper are applied for you. Unbraced numbers never change: use them for paces, fixed rep counts and set counts.
- **Paces:** use `[key]` tokens in notes or targets (e.g. `[easy]`, `[race]`). The app replaces each with the bracket's `paces[key]`. Every bracket must define every key the templates use.
- Use consistent, short item names across weeks and events: "Easy run", "Long run", "Tempo run", "Intervals", "Hill repeats", "Strides", "Swim", "Bike", "Long ride", "Brick run", "SkiErg", "Sled push", "Sled pull", "Burpee broad jump", "Rowing", "Farmers carry", "Sandbag lunges", "Wall balls", "Back squat", and so on.
- 3 to 7 sessions a week; never 2 hard days in a row. Leave rest days out of the list.
- Beginners' templates should fit 3–4 hours a week (more for Ironman). Be realistic about each bracket's hours.
- Templates are the FULL-volume version of that phase. The app scales them down early in the plan.

Constraints
- UK/Australian spelling, metric units, plain English, no emoji.
- Brackets: 3 to 5 per event, from "Finish" or "Beginner" up to an advanced goal. Use goal-time brackets where times matter.
- In `au`, only name races and months you verified. Use A$ if you mention any cost.
- Keep the final message you return to me SHORT (under 120 words): the file path, the event ids, the brackets per event, and any big caveats.
