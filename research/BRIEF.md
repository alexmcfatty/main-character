# Research brief: evidence-based training programs

Context: a free workout-tracker web app given away to young men (UK, kg) who want to get stronger, build muscle, get lean, get athletic and be healthy. Each program must be the most effective, evidence-based way to reach its goal for a typical trainee at that level, while still simple enough to follow alone. Prioritise peer-reviewed research and position stands (e.g. Schoenfeld, Helms, Israetel/RP volume landmarks, Pelland et al. 2024 volume meta-analysis, Refalo/Robinson proximity-to-failure, Nuckols/Stronger by Science analyses, ACSM, NSCA, ISSN, Couch to 5K / NHS, Seiler polarized training, plyometric and sprint meta-analyses, concurrent-training interference meta-analyses such as Schumann et al. 2022). Use web search heavily; cite sources.

## Output

Write ONE file at the path given in your task, containing a single JavaScript array literal (valid JS, no `export`, no comments inside the array other than `//` line comments) of program objects, followed by a markdown section after a line `/*EVIDENCE` and closed by `*/`. Format:

```js
[
{id:'str',               // short unique id given in your task
 name:'Strength upper/lower',
 goal:'strength',         // one of: strength, muscle, physique, lean, run, hybrid, athletic, start, calisthenics
 kit:'gym',               // gym | home (bodyweight + dumbbells/bands/pull-up bar) | none
 days:4, weeks:12, level:'Beginner'|'Intermediate'|'All levels',
 sum:'One or two plain sentences: what it is and who it suits.',
 why:['3–5 short evidence bullets in plain English, each ending with a source in brackets, e.g. (Schoenfeld 2017 meta-analysis)'],
 rules:['3–6 plain rules for how to progress/run it, e.g. "Add 2.5 kg when you hit the top of the rep range on every set"'],
 phases:[
   // [name, firstWeek, lastWeek, one-line rule for the block, days]
   // days is OPTIONAL: if omitted, the previous phase's days are reused.
   // Give days in the first phase always. Give new days whenever the prescription changes (sets, reps, RPE, exercises).
   // For running or anything that changes every week, use one phase per week (or per 2 weeks) with its own days.
   ['Accumulate',1,4,'Main lifts RPE 7, 3 reps in the tank',[
      ['Lower A',[
         // [exercise, sets, reps, restSeconds, note]
         // reps: a number string like '5' or '8-10' (range allowed), or a timed/distance target like '30s', '400m', '20 min', '10/side'
         // note: short, e.g. 'RPE 7', 'last set AMRAP', 'pause 1s', '' if none
         ['Back squat',4,'5',180,'RPE 7'],
         ['Romanian deadlift',3,'8',120,'RPE 7'],
      ]],
   ]],
   ['Deload',12,12,'Half the sets, same or ~10% lighter weight'],
 ]},
]
/*EVIDENCE
## Program name
- What the research says, the key numbers (weekly sets per muscle, intensity, frequency, progression), with sources and URLs.
- Why the program is built this way.

## Exercise library
For EVERY exercise used, one line in this exact format (pipe separated):
Exercise name | muscle group (one of: Chest, Back, Shoulders, Arms, Quads, Hamstrings, Glutes, Calves, Core, Full body, Cardio, Power) | one-sentence form cue | 3 swap alternatives separated by ; (same movement pattern, include at least one no-gym/dumbbell option)
*/
```

Constraints:
- Realistic session length: 45–75 minutes for gym sessions, 20–45 for home/cardio.
- Use common, nameable exercises with consistent names (e.g. always "Back squat", "Romanian deadlift", "Bench press", "Pull-up", "Lat pulldown", "Overhead press").
- Every program has a deload or taper.
- Volume should sit in the evidence-based range for the level (e.g. ~10–20 hard sets per muscle per week for hypertrophy, less for beginners).
- Weekly progression must actually be written into the phases (sets/reps/RPE/intervals change across blocks), not just described.
- Keep notes and rules short and plain English. UK spelling. No emoji.
- Keep the final message you return to me SHORT (under 150 words): just say the file is written and list the program ids and their weeks. All detail goes in the file.
