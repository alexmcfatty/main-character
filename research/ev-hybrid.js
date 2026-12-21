[
// ===================================================================== HYROX
{id:'hyrox',
 name:'Hyrox',
 cat:'Hybrid',
 dist:'8 x 1 km run + 8 stations',
 sum:'Eight 1 km runs, each followed by a station: SkiErg 1000 m, sled push 50 m, sled pull 50 m, 80 m burpee broad jumps, row 1000 m, 200 m farmers carry, 100 m sandbag lunges and 100 wall balls. This plan builds your running engine first, then teaches you to run fast on legs that have just done a station.',
 au:'HYROX races in Australia in 2026: Brisbane (April, with the APAC Championships), Sydney (July), Perth (August) and Melbourne (December). Check australia.hyrox.com for the next season.',
 why:[
  'More than 60% of race time is running: in a simulated race, runs took a median 51 min and stations 33 min, so the engine matters most (Brandt et al. 2025, Frontiers in Physiology).',
  'Faster finishers had a higher VO2max and more endurance training volume; grip strength, muscle mass and lifting volume did not predict finish time (Brandt et al. 2025).',
  'Heart rate stays at "hard" to "very hard" for almost the whole race and lactate peaks after wall balls, so you must practise running straight after stations (Brandt et al. 2025).',
  'Lifting and endurance training together does not blunt strength or muscle gain for most people, but keep hard legs sessions apart from key runs, or lift first on shared days (Schumann et al. 2021, Sports Medicine; Eddens et al. 2018).',
  'Median finish times from about 700,000 results: Men Open 1:27:56, Women Open 1:36:20, Men Pro 1:20:54, Women Pro 1:26:53, Mixed Doubles 1:23:05 (Pyrox public results data via Boxlife Magazine).'
 ],
 rules:[
  'Open weights (sled weights include the sled): men sled push 152 kg, sled pull 103 kg, farmers carry 2 x 24 kg, sandbag 20 kg, wall ball 6 kg; women 102 kg, 78 kg, 2 x 16 kg, 10 kg, 4 kg. "Race weight" in the plan means your division\'s weight.',
  'Pro weights: men 202 kg push, 153 kg pull, 2 x 32 kg carry, 30 kg sandbag, 9 kg wall ball; women use the Open men\'s weights. Train at Pro weight for every sled and carry set in the last 8 weeks.',
  'Doubles: you run every km together and split station work any way you like. Use the Open weights (Mixed uses the men\'s Open sled weights). Train your running as normal, halve the station volume and practise quick changeovers with your partner.',
  'Keep about 80% of your running easy (you can talk in full sentences). The hard work is the intervals, the compromised runs and the race simulation.',
  'Never put two hard days back to back. On days with both, lift or do stations first and run easy afterwards, or split them 6 hours apart.',
  'Do a full race simulation no closer than 10 days out; after that, short sharp station touches only.'
 ],
 taper:2,
 minWeeks:8,
 race:['Race day: Hyrox','8 x 1 km + 8 stations','Run the first km no faster than [race]; settle into the sleds; break wall balls into sets before you have to'],
 tpl:{
  base:[
   ['Mon - Strength A',[
     ['Back squat',4,'5',150,'RPE 7'],
     ['Romanian deadlift',3,'8',120,'RPE 7'],
     ['Push press',3,'6',120,'RPE 7'],
     ['Bent-over row',3,'8',90,'RPE 7'],
     ['Farmers carry',4,'{40} m',60,'heavy, tall posture']]],
   ['Tue - Easy run',[
     ['Easy run',1,'{40} min',0,'[easy]'],
     ['Strides',6,'20 s',60,'fast but relaxed']]],
   ['Wed - Intervals',[
     ['Intervals',1,'{6} x 1 km',0,'[int], 90 s jog between']]],
   ['Thu - Erg aerobic',[
     ['Rowing',1,'{20} min',0,'Zone 2'],
     ['SkiErg',1,'{15} min',0,'Zone 2, long strong pulls']]],
   ['Fri - Strength B',[
     ['Deadlift',4,'5',150,'RPE 7'],
     ['Walking lunges',3,'{12} each leg',90,'dumbbells, RPE 7'],
     ['Pull-up',3,'6-8',90,'add load if easy'],
     ['Wall balls',4,'{20}',60,'race weight, smooth rhythm']]],
   ['Sat - Long run',[
     ['Long run',1,'{60} min',0,'[easy]']]]
  ],
  build:[
   ['Mon - Strength and sleds',[
     ['Back squat',3,'5',150,'RPE 7'],
     ['Sled push',6,'25 m',90,'race weight'],
     ['Sled pull',6,'25 m',90,'race weight, hand over hand'],
     ['Farmers carry',4,'{50} m',60,'race weight'],
     ['Sandbag lunges',3,'{25} m',90,'race weight']]],
   ['Tue - Easy run',[
     ['Easy run',1,'{45} min',0,'[easy]'],
     ['Strides',6,'20 s',60,'fast but relaxed']]],
   ['Wed - Compromised intervals',[
     ['Compromised run',1,'{6} x 1 km',0,'[race], straight off the station, 60 s rest after each run'],
     ['SkiErg',3,'{500} m',0,'race effort, before runs 1, 3 and 5'],
     ['Wall balls',3,'{25}',0,'race weight, before runs 2, 4 and 6']]],
   ['Thu - Erg aerobic',[
     ['Rowing',1,'{30} min',0,'Zone 2'],
     ['Burpee broad jump',4,'10',60,'smooth, step up if needed']]],
   ['Sat - Race simulation',[
     ['Hyrox simulation',1,'{8} x (1 km + station)',0,'runs at [race], stations in race order at race weight; build from half to full sim, last full sim 10+ days out']]],
   ['Sun - Long run',[
     ['Long run',1,'{70} min',0,'[easy]']]]
  ]
 },
 brackets:[
  {id:'finish', name:'Finish', level:'Beginner',
   prep:[10,16],
   ready:"You're ready for this bracket if you can jog 5 km without stopping and do 20 bodyweight squats and 10 push-ups.",
   peak:'4 sessions, about 3.5–4 hours a week at peak',
   key:['Steady running built to 50 min','Every station practised at race weight at least twice','One half simulation (4 runs + 4 stations)'],
   bench:['5 km in about 32:00','Row 1000 m in about 5:00'],
   paces:{easy:'7:00–7:45/km (walk breaks are fine)',int:'6:00/km',race:'6:45–7:30/km'},
   x:0.85,
   tpl:{
    base:[
     ['Mon - Full-body strength',[
       ['Goblet squat',3,'10',90,'RPE 6'],
       ['Romanian deadlift',3,'10',90,'dumbbells, RPE 6'],
       ['Push-up',3,'8-12',60,'knees down if needed'],
       ['Dumbbell row',3,'10',60,'each arm'],
       ['Farmers carry',3,'{30} m',60,'moderate weight']]],
     ['Tue - Easy run',[
       ['Easy run',1,'{30} min',0,'[easy]']]],
     ['Thu - Strength and erg',[
       ['Walking lunges',3,'{10} each leg',60,'bodyweight or light'],
       ['Wall balls',3,'{12}',60,'light ball, full depth'],
       ['SkiErg',1,'{10} min',0,'Zone 2'],
       ['Rowing',1,'{10} min',0,'Zone 2']]],
     ['Sat - Long run',[
       ['Long run',1,'{45} min',0,'[easy]']]]
    ],
    build:[
     ['Mon - Strength and stations',[
       ['Goblet squat',3,'8',90,'RPE 7'],
       ['Sled push',4,'25 m',90,'race weight or a little lighter'],
       ['Sled pull',4,'25 m',90,'race weight or a little lighter'],
       ['Farmers carry',4,'{50} m',60,'race weight'],
       ['Sandbag lunges',3,'{20} m',90,'race weight']]],
     ['Tue - Easy run',[
       ['Easy run',1,'{40} min',0,'[easy]']]],
     ['Thu - Compromised run',[
       ['Compromised run',1,'{4} x 1 km',0,'[race], straight off the station, 90 s rest after each run'],
       ['Rowing',2,'{500} m',0,'steady, before runs 1 and 3'],
       ['Wall balls',2,'{20}',0,'race weight, before runs 2 and 4']]],
     ['Sat - Half simulation',[
       ['Hyrox simulation',1,'{5} x (1 km + station)',0,'runs at [race], stations at race weight; walk if you need to']]]
    ]}
  },
  {id:'sub130', name:'Sub-1:30', level:'Intermediate',
   prep:[12,16],
   ready:"You're ready for this bracket if you can run 5 km in about 25 minutes and lift your bodyweight in a back squat for 5.",
   peak:'6 sessions, about 5–6 hours a week at peak (25–35 km running)',
   key:['Compromised 1 km repeats at 5:45–6:00/km','Sleds at race weight without stopping','A full simulation 2–4 weeks out'],
   bench:['5 km in about 25:00','Row 1000 m in about 4:10','100 wall balls in under 7 min'],
   paces:{easy:'6:15–6:50/km',int:'5:05/km',race:'5:45–6:00/km'},
   x:0.9},
  {id:'sub115', name:'Sub-1:15', level:'Intermediate',
   prep:[14,20],
   ready:"You're ready for this bracket if you've gone under 1:30 already, run 5 km in about 21:30 and squat 1.25 x bodyweight for 5.",
   peak:'6 sessions, about 6–7 hours a week at peak (35–45 km running)',
   key:['Compromised 1 km repeats at about 5:00/km','100 wall balls in sets of 25','Full simulations at race pace'],
   bench:['5 km in about 21:30','Row 1000 m in about 3:45','SkiErg 1000 m in about 4:00'],
   paces:{easy:'5:40–6:15/km',int:'4:30/km',race:'4:55–5:10/km'},
   x:1.0},
  {id:'sub105', name:'Sub-1:05', level:'Advanced',
   prep:[16,24],
   ready:"You're ready for this bracket if you've gone under 1:15, run 5 km in about 19:00 and can push the race sled 50 m without stopping.",
   peak:'6–7 sessions, about 8–9 hours a week at peak (45–60 km running)',
   key:['Compromised 1 km repeats at 4:15–4:30/km','Stations near-unbroken, transitions under 30 s','Long runs to 80–90 min'],
   bench:['5 km in about 19:00','10 km in about 40:00','Row 1000 m in about 3:30'],
   paces:{easy:'5:10–5:45/km',int:'3:55/km',race:'4:15–4:30/km'},
   x:1.2},
  {id:'pro', name:'Pro division', level:'Advanced',
   prep:[16,24],
   ready:"You're ready for this bracket if you've raced Open under about 1:15 (men) or 1:25 (women) and can squat 1.5 x bodyweight (men) or 1.25 x (women) for 5.",
   peak:'6 sessions, about 7–8 hours a week at peak, with heavier sled and carry work',
   key:['Every sled and carry set at Pro weight in the last 8 weeks','Heavy squats and deadlifts kept all plan','Compromised runs off heavy sleds'],
   bench:['Pro sled push 50 m without stopping','5 km in about 20:00','Back squat 1.5 x bodyweight for 5 (men)'],
   paces:{easy:'5:30–6:10/km',int:'4:20/km',race:'4:45–5:10/km'},
   x:1.1}
 ]},

// ======================================================= OBSTACLE COURSE RACE
{id:'ocr',
 name:'Spartan / obstacle course race',
 cat:'Hybrid',
 dist:'Sprint 5 km to Beast 21 km',
 sum:'Trail running with walls, carries, crawls, rope climbs and monkey bars, plus a 30-burpee penalty for a failed obstacle. This plan builds hill running, grip and carrying strength, and burpee fitness.',
 au:'Spartan Australia 2026 events included Central Coast Trifecta at Glenworth Valley NSW (February), Ivory\'s Rock Trifecta QLD (May), Melbourne Urban at Werribee (August) and Lakes Entrance Ultra Trifecta VIC (November).',
 why:[
  'Spartan formats: Sprint about 5 km with 20 obstacles, Super about 10 km with 25, Beast about 21 km with 30 (Spartan race guide, spartan.com).',
  'A failed obstacle usually costs 30 burpees, and they are mandatory in competitive heats, so burpees are trained in sets of 30 (Spartan race guide).',
  'Spartan lists a 4 h 45 min average finish for the Woodfordia Beast, so Beast prep needs long time on feet, not just fitness (au.spartan.com event page).',
  'Most race time is running and hiking on hilly trail, so aerobic and hill work come first; grip and carries decide whether you avoid penalties (coaching consensus, unsourced).',
  'Lifting alongside running does not blunt strength gains for most people, so 2 strength sessions a week fit easily (Schumann et al. 2021, Sports Medicine).'
 ],
 rules:[
  'Keep about 80% of running easy. The hill repeats and the obstacle intervals are the hard days.',
  'Train grip every week: dead hangs, carries and monkey bars. Grip failure is the main cause of penalties (unsourced coaching consensus).',
  'Do penalty burpees in sets of 10 with short breaks; practise 30 in a row under 2:30.',
  'Run off-road and on hills whenever you can, in the shoes you will race in.',
  'Never two hard days in a row; the grip work on easy days stays short and crisp.'
 ],
 taper:2,
 minWeeks:6,
 race:['Race day: Spartan','Your distance','Start steady, power-hike steep climbs, dry your hands before rigs, burpees in sets of 10'],
 tpl:{
  base:[
   ['Mon - Strength',[
     ['Deadlift',4,'5',150,'RPE 7'],
     ['Pull-up',4,'5-8',90,'add load if easy'],
     ['Push-up',3,'12-15',60,'chest to floor'],
     ['Farmers carry',4,'{40} m',60,'heavy']]],
   ['Tue - Easy run and grip',[
     ['Easy run',1,'{40} min',0,'[easy], trail if possible'],
     ['Dead hang',3,'{30} s',60,'full grip, shoulders active']]],
   ['Thu - Hill repeats',[
     ['Hill repeats',1,'{8} x 60 s',0,'hard uphill, walk down'],
     ['Burpees',3,'10',60,'smooth']]],
   ['Sat - Long trail run',[
     ['Long run',1,'{60} min',0,'[easy], hilly trail, walk steep bits']]]
  ],
  build:[
   ['Mon - Strength and carries',[
     ['Deadlift',3,'5',150,'RPE 8'],
     ['Pull-up',4,'6-10',90,'add load if easy'],
     ['Bucket carry',3,'{60} m',90,'20 kg bucket or sandbag hugged high'],
     ['Sandbag carry',3,'{60} m',90,'on the shoulder, swap halfway']]],
   ['Tue - Easy run and obstacles',[
     ['Easy run',1,'{45} min',0,'[easy]'],
     ['Monkey bars',4,'1 length',90,'or hanging traverse'],
     ['Rope climb',3,'1',120,'foot lock, or rows on rings to build up']]],
   ['Thu - OCR intervals',[
     ['OCR intervals',1,'{6} x 800 m',0,'[tempo], then 15 burpees and a 30 m carry, no rest']]],
   ['Sat - Long trail run',[
     ['Long run',1,'{90} min',0,'[easy], hilly trail; 10 burpees every 15 min'],
     ['Dead hang',3,'{45} s',60,'after the run, tired grip']]]
  ]
 },
 brackets:[
  {id:'sprint', name:'Sprint finish', level:'Beginner',
   prep:[8,12],
   ready:"You're ready for this bracket if you can jog 3–4 km without stopping and hang from a bar for 20 seconds.",
   peak:'4 sessions, about 3–4 hours a week at peak',
   key:['Trail runs to 60 min','30 burpees without stopping','Hang for 45 s'],
   bench:['5 km in about 30:00','Dead hang 45 s','30 burpees in under 3 min'],
   paces:{easy:'6:30–7:30/km',tempo:'5:45/km'},
   x:0.7},
  {id:'super', name:'Super finish', level:'Intermediate',
   prep:[10,14],
   ready:"You're ready for this bracket if you can run 5–8 km on trail and do 5 pull-ups.",
   peak:'4 sessions, about 4–5 hours a week at peak',
   key:['Trail runs to 90 min','Carries of 60 m with a 20 kg bucket','Monkey bars across without dropping'],
   bench:['10 km in about 55:00','5 pull-ups','30 burpees in under 2:45'],
   paces:{easy:'6:00–7:00/km',tempo:'5:15/km'},
   x:0.9},
  {id:'beast', name:'Beast finish', level:'Intermediate',
   prep:[12,20],
   ready:"You're ready for this bracket if you've finished a Super or can run a half marathon on road, and do 8 pull-ups.",
   peak:'4–5 sessions, about 6–7 hours a week at peak',
   key:['Long hilly runs of 2–3 hours','Burpees and carries inside long runs','Grip under fatigue'],
   bench:['Half marathon in about 2:05','8 pull-ups','Dead hang 60 s'],
   paces:{easy:'6:00–7:00/km',tempo:'5:15/km'},
   x:1.3},
  {id:'comp', name:'Competitive heat', level:'Advanced',
   prep:[12,16],
   ready:"You're ready for this bracket if you've finished a Beast, run 10 km in under 45 minutes and can do 12 pull-ups.",
   peak:'5–6 sessions, about 7–8 hours a week at peak',
   key:['OCR intervals at 4:20/km with no rest','No obstacle failures in training','Rope climbs and rigs when tired'],
   bench:['10 km in under 45:00','12 pull-ups','30 burpees in under 2:00'],
   paces:{easy:'5:00–5:45/km',tempo:'4:20/km'},
   x:1.2}
 ]},

// ======================================================================= KOKODA
{id:'kokoda',
 name:'Kokoda',
 cat:'Hiking',
 dist:'30–96 km hike or 96 km trek',
 sum:'The Gold Coast Kokoda Challenge (30, 48 or 96 km through the hinterland) or the 96 km Kokoda Track trek in Papua New Guinea. This plan builds loaded hill and stair fitness, leg strength and long back-to-back days with a pack.',
 au:'Gold Coast Kokoda Challenge: July (18–19 July 2026), Mudgeeraba/Nerang start, finish at Nerang Velodrome. 96 km entries from A$600 single or A$550 per team of four plus fundraising.',
 why:[
  'The Gold Coast 96 km climbs over 4,000 m with a 39 h limit; the 48 km has 20 h and the 30 km 12 h (kokodachallenge.com/gold-coast).',
  'The Kokoda Track is about 96 km over the Owen Stanley Range, topping out near 2,490 m; one GPS log recorded about 6,100 m of climbing (DVA Anzac Portal; Wikiloc trip log, single source).',
  'Treks take about 6–12 days; flat bushwalks are poor preparation because the track is steep and rough, so train on stairs and steep hills (trek operator guides, kokodatrekkingaust.com.au).',
  'Train with the pack and boots you will use. One operator suggests 12–14 kg if you carry your own gear, and another overloading by about 50% to offset PNG humidity (operator guides, single sources).',
  'Step-ups, squats, lunges and core work protect knees on long descents (trek operator guides; NSCA general strength guidance).'
 ],
 rules:[
  'Build pack weight 1–2 kg at a time, only after a week where your current weight feels easy. Use water bottles: 1 litre is 1 kg.',
  'Train in the boots or shoes you will wear on the day, and test socks, blister care and food on the long hikes.',
  'Hike at a pace you could hold all day. The stair session is the only one that should feel hard.',
  'Back-to-back weekend hikes teach your body to go again on tired legs; keep the second day at an easy pace.',
  'Do your longest hike 3–4 weeks out, then reduce. Race or fly with fresh legs.'
 ],
 taper:2,
 minWeeks:8,
 race:['Race day: Kokoda','Your course','Walk an all-day pace, eat every 45–60 min, look after your feet at every checkpoint'],
 tpl:{
  base:[
   ['Tue - Stairs',[
     ['Stair climb',1,'{30} min',0,'steady, pack [pack]']]],
   ['Thu - Strength',[
     ['Step-ups',3,'{12} each leg',60,'knee-height box, RPE 7'],
     ['Split squat',3,'10 each leg',60,'dumbbells, RPE 7'],
     ['Romanian deadlift',3,'10',90,'RPE 7'],
     ['Calf raises',3,'15',45,'slow down'],
     ['Plank',3,'45 s',45,'brace hard']]],
   ['Sat - Long hike',[
     ['Long hike',1,'{3} h',0,'steep trail, pack [pack]']]],
   ['Sun - Easy recovery',[
     ['Easy walk',1,'{45} min',0,'flat, no pack']]]
  ],
  build:[
   ['Tue - Stairs',[
     ['Stair climb',1,'{50} min',0,'hard but steady, pack [heavy], walk down carefully']]],
   ['Wed - Easy aerobic',[
     ['Bike',1,'{45} min',0,'Zone 2']]],
   ['Thu - Strength',[
     ['Step-ups',3,'{15} each leg',60,'with pack [pack]'],
     ['Split squat',3,'10 each leg',60,'dumbbells, RPE 7'],
     ['Romanian deadlift',3,'8',90,'RPE 7'],
     ['Calf raises',3,'15',45,'single leg'],
     ['Plank',3,'60 s',45,'brace hard']]],
   ['Sat - Long hike',[
     ['Long hike',1,'{6} h',0,'hilly trail, pack [pack]; eat every 45 min']]],
   ['Sun - Back-to-back hike',[
     ['Back-to-back hike',1,'{3} h',0,'easy pace on tired legs, pack [pack]']]]
  ]
 },
 brackets:[
  {id:'kc30', name:'Kokoda Challenge 30 km', level:'Beginner',
   prep:[8,12],
   ready:"You're ready for this bracket if you can walk 10 km with some hills and climb 10 flights of stairs without stopping.",
   peak:'4 sessions, about 4–5 hours a week at peak; longest hike about 4 h',
   key:['Long hikes to 4 h on hilly trail','Stairs to 30 min','Night walk with a head torch (the 30 km starts at 3 pm)'],
   bench:['15 km hilly walk in under 4 h','30 min of stairs with a 5 kg pack'],
   paces:{pack:'4–6 kg',heavy:'6–8 kg'},
   x:0.6,
   tpl:{
    base:[
     ['Tue - Stairs',[
       ['Stair climb',1,'{25} min',0,'steady, pack [pack]']]],
     ['Thu - Strength',[
       ['Step-ups',3,'{12} each leg',60,'knee-height box'],
       ['Split squat',3,'10 each leg',60,'bodyweight or light'],
       ['Calf raises',3,'15',45,'slow down'],
       ['Plank',3,'30 s',45,'brace hard']]],
     ['Sat - Long hike',[
       ['Long hike',1,'{3} h',0,'hilly trail, pack [pack]']]]
    ],
    build:[
     ['Tue - Stairs',[
       ['Stair climb',1,'{40} min',0,'pack [heavy]']]],
     ['Thu - Strength',[
       ['Step-ups',3,'{15} each leg',60,'with pack [pack]'],
       ['Split squat',3,'10 each leg',60,'dumbbells'],
       ['Calf raises',3,'15',45,'single leg'],
       ['Plank',3,'45 s',45,'brace hard']]],
     ['Sat - Long hike',[
       ['Long hike',1,'{6} h',0,'hilly trail, pack [pack]; finish one in the dark']]],
     ['Sun - Easy recovery',[
       ['Easy walk',1,'{45} min',0,'flat, no pack']]]
    ]}
  },
  {id:'kc48', name:'Kokoda Challenge 48 km', level:'Intermediate',
   prep:[12,16],
   ready:"You're ready for this bracket if you can hike 15–20 km on hilly trail in a day.",
   peak:'5 sessions, about 7–9 hours a week at peak; longest hike about 6 h',
   key:['Long hikes to 6 h','Back-to-back weekend hikes','Stairs with an overloaded pack'],
   bench:['25 km hilly hike in under 7 h','45 min of stairs with an 8 kg pack'],
   paces:{pack:'5–7 kg',heavy:'8–10 kg'},
   x:0.85},
  {id:'kc96', name:'Kokoda Challenge 96 km', level:'Advanced',
   prep:[16,24],
   ready:"You're ready for this bracket if you've done the 48 km or a 30 km+ hilly hike, and hike most weekends.",
   peak:'5 sessions, about 10–12 hours a week at peak; longest hike 7–8 h, plus one 40 km rehearsal',
   key:['Long hikes to 7–8 h with back-to-back days','A 40 km rehearsal hike 4–5 weeks out (unsourced)','Night hiking and fuelling practice'],
   bench:['40 km hilly hike in under 12 h','60 min of stairs with a 10 kg pack'],
   paces:{pack:'6–8 kg',heavy:'10–12 kg'},
   x:1.25},
  {id:'track', name:'Kokoda Track trek', level:'Intermediate',
   prep:[16,24],
   ready:"You're ready for this bracket if you can walk 2–3 hours on hills, and you're booked with a licensed trek operator.",
   peak:'5 sessions, about 9–11 hours a week at peak; back-to-back long hikes every weekend',
   key:['Back-to-back long hikes with a loaded pack','Stairs with a pack 50% heavier than on the trek','Steep descents for knees and quads'],
   bench:['Two 6 h hilly hikes on back-to-back days','60 min of stairs with your trek pack plus 50%'],
   paces:{pack:'8–10 kg (12–14 kg if no porter)',heavy:'12–15 kg (18–20 kg if no porter)'},
   x:1.0}
 ]}
]
/*EVIDENCE
## Hyrox
- Format: 8 x 1 km run, each followed by SkiErg 1000 m, sled push 50 m, sled pull 50 m, burpee broad jumps 80 m, row 1000 m, farmers carry 200 m, sandbag lunges 100 m, wall balls 100.
- Weights (Red Bull "HYROX weights overview", https://www.redbull.com/au-en/hyrox-weights-overview; matches Puma explainer): Women Open 102/78 kg sleds (incl. sled), 2 x 16 kg, 10 kg bag, 4 kg ball. Men Open 152/103 kg, 2 x 24 kg, 20 kg, 6 kg. Women Pro = Men Open. Men Pro 202/153 kg, 2 x 32 kg, 30 kg, 9 kg. Doubles: run together, split stations freely; Open Doubles use Open weights; Mixed uses Pro Women (= Men Open) weights; no Pro Mixed. I could not open hyrox.com directly; verify against the current official rulebook. Wall ball target heights (commonly 3.0 m men / 2.7 m women) not verified, so left out.
- Physiology: Brandt, Ebel, Lebahn, Schmidt 2025, Front Physiol 10.3389/fphys.2025.1519240 (n=11 recreational, simulated Open race). Median finish 86.5 min; runs 51.2 min vs stations 32.8 min; ~80% of race "very hard"; peak lactate 8.5 mmol/L after stations (wall balls highest); faster time correlated with VO2max (rho -0.71), endurance training volume (-0.68), body fat (0.67); no link to grip, muscle mass or resistance volume. Authors recommend prioritising endurance, practising running after Hyrox movements, replacing some running with rowing/SkiErg, and separating strength and endurance sessions. Basis for: running-heavy templates, compromised-run sessions, erg aerobic day.
- Race times: Pyrox open results (~700,000) via Boxlife Magazine: medians Men Open 1:27:56, Women Open 1:36:20, Men Pro 1:20:54, Women Pro 1:26:53, Doubles Men 1:16:13, Women 1:28:13, Mixed 1:23:05. Roxlyfe (RoxFit data) reports near-identical averages and Men Pro Doubles 1:09:53. HyroxDataLab Season 8 (n=12,479, mixed sexes) top 10% cut-off 1:07:21, median 1:22:44. So sub-1:30 is roughly the male Open median, sub-1:15 roughly top 25–30% (estimate), sub-1:05 roughly top 5–10% (estimate from HyroxDataLab's 1:07 top-10% cut-off).
- Bracket paces and benchmarks are DERIVED: e.g. sub-1:30 = ~47 min running (5:50/km) + ~33 min stations + ~7 min Roxzone; sub-1:15 = ~40 min + ~28 + ~6; sub-1:05 = ~35 + ~24 + ~5. The 5 km, row and SkiErg benchmarks and squat ratios are coaching estimates (unsourced).
- Interference: Wilson et al. 2012 (J Strength Cond Res) meta-analysis found concurrent training reduced hypertrophy and strength vs strength-only, with running worse than cycling; Schumann et al. 2021 (Sports Med, 10.1007/s40279-021-01587-7) found no interference for max strength or hypertrophy, but some for explosive strength, worse when done in the same session; Eddens et al. 2018 (Sports Med) found resistance-before-endurance better for lower-body strength. Hence: lift first on shared days, keep hard days apart.
- Taper 2 weeks (incl. race week): based on Bosquet 2007 taper meta-analysis (8–14 days, cut volume 41–60%, keep intensity); Hyrox-specific taper evidence not found (unsourced for Hyrox).
- Prep weeks are coaching estimates (unsourced).

## Spartan / OCR
- Spartan race guide (https://www.spartan.com/en/blog/different-spartan-race-types): Sprint ~5 km/20 obstacles, Super ~10 km/25, Beast ~21 km/30; 30-burpee penalty for failed obstacles (mandatory in competitive/age-group heats; open-heat enforcement varies).
- Woodfordia Beast event listing (au.spartan.com) shows 4 h 45 min average finish. Sprint and Super average times not verified (unsourced).
- Australian 2026 events from au.spartan.com: Central Coast Trifecta 21–22 Feb (Glenworth Valley), Ivory's Rock Trifecta 23 May, Melbourne Urban 8–9 Aug (Werribee Racecourse), Lakes Entrance Ultra Trifecta 21 Nov. Melbourne date conflicts on one third-party calendar.
- OCR-specific training research is thin; templates follow general trail-running and strength principles (80/20 intensity, Seiler), plus grip, carries and burpee conditioning (coaching consensus, unsourced). Paces and benchmarks are estimates (unsourced).

## Kokoda
- Gold Coast Kokoda Challenge (https://www.kokodachallenge.com/gold-coast): 30 km (3 pm start, 12 h, 3 checkpoints), 48 km (20 h), 96 km (7 am start Mudgeeraba, 39 h for the 39th Battalion, 13 checkpoints, "climbing over 4,000 metres"); finish Nerang Velodrome. 96 km single entry A$600, team A$550 per team plus A$1,700 fundraising; teams of 2–5 depending on distance. 2026 date 18–19 July (official site; the handbook mentions 19–20 July, so confirm).
- Kokoda Track: ~96 km, high point ~2,490 m near Mt Bellamy (DVA Anzac Portal / Wikipedia); 6–12 days depending on operator; total ascent ~6,100 m from one Wikiloc GPS log (single source).
- Training guidance: kokodatrekkingaust.com.au (12–14 kg pack if no porter; overload 50% of trek weight for humidity); greatwalks.com.au and kokodahistorical.com.au (hills and stairs, train in boots, squats/lunges/step-ups/core; start 3–6 months out). These are operator guides, not trials. Pack weights for the Challenge and porter-supported treks, rehearsal hike distances and prep weeks are estimates (unsourced).

## Exercise library
Back squat | Quads | Bar on upper back, sit down between your heels to below parallel and drive up keeping the chest tall. | Front squat; Goblet squat; Leg press
Romanian deadlift | Hamstrings | Soft knees, push hips back with a flat back until you feel the hamstrings stretch, then stand tall. | Single-leg RDL; Good morning; Hip thrust
Push press | Shoulders | Dip the knees, drive through the legs and press the bar overhead to locked arms. | Dumbbell push press; Overhead press; Landmine press
Bent-over row | Back | Hinge to about 45 degrees and row the bar to your belly, squeezing shoulder blades together. | Dumbbell row; Seated cable row; Inverted row
Farmers carry | Full body | Heavy weight in each hand, stand tall and walk with short quick steps without letting the weights swing. | Trap-bar carry; Suitcase carry; Kettlebell carry
Easy run | Cardio | Relaxed running at a pace where you can talk in full sentences. | Easy bike; Easy row; Brisk incline walk
Strides | Cardio | 20 s smooth accelerations to near-sprint with relaxed form, full recovery between. | Short hill sprints; Fast-feet drills; Bike spin-ups
Intervals | Cardio | Hard repeats at the given pace with easy jog recoveries, even splits throughout. | Treadmill intervals; Bike intervals; Row intervals
Rowing | Cardio | Legs, then body, then arms on the drive; reverse on the recovery, long powerful strokes. | SkiErg; Bike; Easy run
SkiErg | Cardio | Hinge and pull the handles down past the hips using lats and core, not just arms. | Rowing; Banded pull-downs; Bike
Deadlift | Back | Bar over midfoot, flat back, push the floor away and stand tall, lower under control. | Trap-bar deadlift; Romanian deadlift; Kettlebell deadlift
Walking lunges | Quads | Long step, back knee kisses the floor, drive through the front heel into the next step. | Reverse lunge; Split squat; Step-ups
Pull-up | Back | From a dead hang, pull your chest to the bar without kicking, lower fully. | Lat pulldown; Band-assisted pull-up; Inverted row
Wall balls | Full body | Full squat with the ball at your chest, drive up and throw it to the target, catch into the next squat. | Thrusters; Goblet squat to press; Medicine ball squat throw
Long run | Cardio | Steady, conversational running for the full time; walk hills if needed. | Long trail hike; Long bike; Run-walk
Sled push | Quads | Arms locked, body low at 45 degrees, drive with short powerful steps. | Heavy prowler march; Wall drive; Leg press
Sled pull | Back | Stand braced, pull the rope hand over hand, walk backwards to reset when needed. | Heavy rope row; Cable row; Sled drag backwards
Sandbag lunges | Quads | Bag on shoulders, back knee touches the floor each step, stay upright. | Barbell walking lunges; Dumbbell lunges; Step-ups
Compromised run | Cardio | Run the 1 km straight off a station at goal race pace, finding your rhythm within 200 m. | Run after squats; Treadmill after erg; Bike-run brick
Burpee broad jump | Full body | Chest to floor, stand, then jump forward with both feet and land softly into the next burpee. | Burpees; Broad jumps; Squat thrusts
Hyrox simulation | Full body | Race-order runs and stations at race weight and goal pace, timing transitions. | Half simulation; Station circuit; Compromised intervals
Goblet squat | Quads | Hold a dumbbell at your chest, sit down between your knees and stand tall. | Box squat; Back squat; Leg press
Push-up | Chest | Rigid body, chest to the floor, press back to locked arms. | Knee push-up; Bench press; Dumbbell press
Dumbbell row | Back | One hand on a bench, row the dumbbell to your hip keeping the back flat. | Bent-over row; Cable row; Inverted row
Dead hang | Arms | Hang from a bar with a full grip and active shoulders for the time given. | Towel hang; Farmers carry; Plate pinch
Hill repeats | Cardio | Run hard up a steady hill for the time given, walk or jog back down. | Stair repeats; Treadmill incline intervals; Bike hill repeats
Burpees | Full body | Chest to the floor, stand and jump with hands overhead, keep a steady rhythm. | Squat thrusts; Burpee broad jump; Mountain climbers
Bucket carry | Full body | Hug a filled bucket or sandbag high against your chest and walk without setting it down. | Sandbag bear-hug carry; Zercher carry; Farmers carry
Sandbag carry | Full body | Sandbag on one shoulder, stand tall and walk, swap shoulders halfway. | Bucket carry; Farmers carry; Keg carry
Monkey bars | Arms | Swing gently and reach bar to bar, keep elbows slightly bent and grip tight. | Hanging traverse; Dead hang; Pull-up
Rope climb | Back | Pull high, lock the rope between your feet, stand up and repeat; climb down hand under hand. | Ring rows; Towel pull-ups; Lat pulldown
OCR intervals | Full body | Run the rep at tempo, then go straight into burpees and a carry with no rest. | Hill intervals with burpees; Run-carry circuit; Compromised run
Stair climb | Cardio | Climb steadily with a loaded pack, use the handrail only for balance; walk down with care. | Stepmill; Steep hill hike; Weighted step-ups
Step-ups | Quads | Whole foot on a knee-height box, drive up through the heel, lower slowly. | Walking lunges; Split squat; Stair climb
Split squat | Quads | Staggered stance, drop the back knee to the floor and drive up through the front foot. | Reverse lunge; Bulgarian split squat; Step-ups
Calf raises | Calves | Rise high onto your toes and lower slowly over a step edge. | Single-leg calf raise; Seated calf raise; Skipping
Plank | Core | Forearms and toes, body in a straight line, brace as if about to be punched. | Dead bug; Side plank; Pallof press
Long hike | Cardio | Steady all-day pace on steep trail with your pack, eating and drinking on a schedule. | Stair session with pack; Long incline treadmill walk; Long trail run-walk
Easy walk | Cardio | Relaxed flat walk to loosen the legs. | Easy bike; Swim; Mobility session
Bike | Cardio | Steady spin at an easy conversational effort. | Rowing; Easy walk; Elliptical
Back-to-back hike | Cardio | A second hike the day after your long hike, at an easy pace on tired legs. | Stair climb; Easy long walk; Incline treadmill walk
*/
