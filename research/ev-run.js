[
// ===================================================================== 5 KM
{id:'5k',
 name:'5 km',
 cat:'Running',
 dist:'5 km',
 sum:'The classic short race: hard enough to test your fitness, short enough to train for in a couple of months. This plan builds an easy aerobic base with strides and hills, then adds intervals and tempo runs for race speed.',
 au:'parkrun: free, timed 5 km runs every Saturday morning at hundreds of parks across Australia, ideal for benchmarks and race practice.',
 why:[
  'Most of your running should be easy: good endurance athletes do roughly 80% of their training at low intensity and about 20% hard [Seiler 2010, Int J Sports Physiol Perform; Stoggl and Sperlich 2015, Front Physiol].',
  'Raising your weekly distance by more than about 30% over two weeks was linked to more distance-related injuries in new runners than rises under 10% [Nielsen et al. 2014, JOSPT 44(10)].',
  'Two to three strength sessions a week (heavy lifting plus jumps) improved running economy by about 2-8% in many trials [Blagrove et al. 2018, Sports Med].',
  'A short taper that cuts volume but keeps intensity improves race performance; the effect comes from cutting volume, not intensity [Bosquet et al. 2007, Med Sci Sports Exerc].',
  'Target paces come from Jack Daniels\' VDOT tables, which link race times across distances [Daniels\' Running Formula].'
 ],
 rules:[
  'Keep easy runs truly easy: you can talk in full sentences.',
  'Never do two hard sessions on back-to-back days.',
  'Add no more than about 10% to your weekly distance at a time, and never 30% in two weeks.',
  'Strides are fast but relaxed, not sprints: walk or jog back until you feel fully recovered.',
  'Lift twice a week. Keep the strength day the day after a hard run or long run, never the day before intervals.',
  'If something hurts and changes how you run, stop and take two easy days.'
 ],
 taper:1,
 minWeeks:4,
 race:['Race day: 5 km','5 km','Start at [race] and hold it; push the last kilometre'],
 tpl:{
  base:[
   ['Tue - Hills',[['Easy run',1,'{2} km',0,'warm-up [easy]'],['Hill repeats',1,'{8} x 30 s',0,'strong but controlled uphill, jog down'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{6} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed, walk back'],['Back squat',3,'6-8',120,'RPE 7'],['Romanian deadlift',3,'8',90,'RPE 7'],['Single-leg calf raise',3,'12-15',60,'each leg; add a dumbbell when easy'],['Pogo jumps',3,'15',60,'quick, springy contacts'],['Plank',3,'40 s',45,'']]],
   ['Fri - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
   ['Sun - Long',[['Long run',1,'{10} km',0,'[long]']]]
  ],
  build:[
   ['Tue - Intervals',[['Easy run',1,'{2} km',0,'warm-up, then 4 strides'],['Intervals',1,'{5} x 1 km',0,'at [int], 2 min jog between'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{6} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed, walk back'],['Back squat',3,'5',120,'RPE 7'],['Romanian deadlift',3,'6',90,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg'],['Pogo jumps',3,'15',60,'quick, springy contacts'],['Plank',3,'40 s',45,'']]],
   ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{20} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Sun - Long',[['Long run',1,'{11} km',0,'[long]']]]
  ]
 },
 brackets:[
  {id:'finish',name:'Finish',level:'Beginner',
   prep:[6,9],
   ready:"You're ready for this bracket if you can walk briskly for 30 minutes without stopping.",
   peak:'About 2 hours of running a week (12-18 km)',
   key:['Run-walk building to 30 minutes of continuous running','Long run building to about 40 minutes','Two short bodyweight strength sessions a week'],
   bench:['Run 3 km without walking','Walk-run 5 km in under about 40 minutes'],
   paces:{easy:'conversational: you can talk in full sentences',long:'conversational',tempo:'comfortably hard: short phrases only',int:'hard but controlled',race:'a steady effort you can hold, talking in short phrases'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Run-walk',[['Run-walk',1,'{25} min',0,'run 1-2 min [easy], walk 1 min; lengthen the runs as it gets easier']]],
     ['Thu - Run-walk + strength',[['Run-walk',1,'{25} min',0,'run 1-2 min [easy], walk 1 min'],['Bodyweight squat',3,'12-15',60,'controlled'],['Glute bridge',3,'12-15',45,''],['Single-leg calf raise',3,'10-12',45,'each leg'],['Plank',3,'30 s',45,'']]],
     ['Sun - Long run-walk',[['Run-walk',1,'{35} min',0,'run 2-3 min [easy], walk 1 min']]]
    ],
    build:[
     ['Tue - Easy',[['Easy run',1,'{25} min',0,'[easy]; walk breaks are fine'],['Strides',1,'4 x 15 s',0,'quick and relaxed, walk back']]],
     ['Thu - Easy + strength',[['Easy run',1,'{20} min',0,'[easy]'],['Bodyweight squat',3,'15',60,''],['Glute bridge',3,'15',45,''],['Single-leg calf raise',3,'12-15',45,'each leg'],['Plank',3,'40 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{40} min',0,'[long]']]]
    ]
   }
  },
  {id:'sub30',name:'Sub-30',level:'Beginner',
   prep:[6,10],
   ready:"You're ready for this bracket if you can run 5 km without stopping in about 33-35 minutes.",
   peak:'15-25 km a week over 3 runs',
   key:['Long run building to 8 km','Short intervals: 400 m repeats at goal pace or a bit faster','Strides twice a week'],
   bench:['5 km in about 30:40 (VDOT 30)','1 km in about 5:40'],
   paces:{easy:'7:15-7:55/km',long:'7:15-7:45/km',tempo:'6:15/km',int:'5:45/km',race:'6:00/km'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Easy + strides',[['Easy run',1,'{4} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed, walk back']]],
     ['Thu - Easy + strength',[['Easy run',1,'{3} km',0,'[easy]'],['Bodyweight squat',3,'12-15',60,'add a dumbbell when easy'],['Glute bridge',3,'12-15',45,''],['Single-leg calf raise',3,'12',45,'each leg'],['Pogo jumps',2,'10',60,'quick, springy contacts'],['Plank',3,'30 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{7} km',0,'[long]']]]
    ],
    build:[
     ['Tue - Intervals',[['Easy run',1,'{1.5} km',0,'warm-up'],['Intervals',1,'{6} x 400 m',0,'at [int], 90 s walk or jog between'],['Easy run',1,'{1} km',0,'cool-down']]],
     ['Thu - Easy + strength',[['Easy run',1,'{4} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Glute bridge',3,'15',45,''],['Single-leg calf raise',3,'15',45,'each leg'],['Pogo jumps',2,'12',60,''],['Plank',3,'40 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{8} km',0,'[long]']]]
    ]
   }
  },
  {id:'sub25',name:'Sub-25',level:'Intermediate',
   prep:[8,12],
   ready:"You're ready for this bracket if you can run 5 km in about 27-28 minutes and run 3-4 times a week.",
   peak:'25-35 km a week over 4 runs',
   key:['1 km intervals at about 5 km pace','20-minute tempo runs','Long run of 10-11 km'],
   bench:['5 km in about 25:00 (VDOT 38-39)','10 km in about 52:00'],
   paces:{easy:'6:10-6:45/km',long:'6:10-6:40/km',tempo:'5:12/km',int:'4:50/km',race:'5:00/km'},
   x:1.0
  },
  {id:'sub20',name:'Sub-20',level:'Advanced',
   prep:[10,14],
   ready:"You're ready for this bracket if you can run 5 km in about 21:30 and have averaged 35-40 km a week for the last month.",
   peak:'45-60 km a week over 6 runs',
   key:['6 x 1 km at 5 km pace','20-25 minute threshold runs','Long run of 14-16 km'],
   bench:['5 km in about 19:57 (VDOT 50)','10 km in about 41:20'],
   paces:{easy:'5:05-5:35/km',long:'5:05-5:30/km',tempo:'4:15/km',int:'3:54/km',race:'4:00/km'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
     ['Tue - Hills',[['Easy run',1,'{3} km',0,'warm-up'],['Hill repeats',1,'{10} x 45 s',0,'strong uphill, jog down'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{9} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',4,'4-6',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7-8'],['Split squat',3,'8',90,'each leg, RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{20} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{15} km',0,'[long]']]]
    ],
    build:[
     ['Mon - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
     ['Tue - Intervals',[['Easy run',1,'{3} km',0,'warm-up, then 4 strides'],['Intervals',1,'{6} x 1 km',0,'at [int], 2-3 min jog between'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{9} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',3,'4-5',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{25} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{15} km',0,'[long]']]]
    ]
   }
  }
 ]},

// ===================================================================== 10 KM
{id:'10k',
 name:'10 km',
 cat:'Running',
 dist:'10 km',
 sum:'Twice the 5 km and a big step in endurance: you need a solid aerobic base plus threshold fitness. This plan builds easy volume first, then adds intervals and tempo runs for race-specific speed.',
 au:'10 km races run alongside the Gold Coast Marathon weekend (July) and the Melbourne Marathon Festival (October).',
 why:[
  'Elite and well-trained runners do about 80% of training easy; the extra volume of faster runners comes mostly from easy running [Seiler 2010, IJSPP; Muniz-Pumares et al. 2024, Sports Med].',
  'Threshold (tempo) running and VO2max intervals are the two quality sessions that best match 10 km demands [Daniels\' Running Formula].',
  'Fast increases in weekly distance (over about 30% in two weeks) raised distance-related injury risk in novices [Nielsen et al. 2014, JOSPT].',
  'Heavy and plyometric strength work improves running economy, typically by 2-8% [Blagrove et al. 2018, Sports Med].',
  'An 8-14 day taper that cuts volume 41-60% but keeps intensity and frequency gave the best results across studies [Bosquet et al. 2007, Med Sci Sports Exerc].'
 ],
 rules:[
  'Keep 80% of your running easy: you can talk in full sentences.',
  'Never do two hard sessions on back-to-back days.',
  'Grow weekly distance slowly: about 10% at a time, with a lighter week every third or fourth week.',
  'Cap your long run at about a third of the week\'s distance (beginners may go a little over).',
  'Do strides after easy runs twice a week: fast, relaxed, full recovery.',
  'Cut the long run by about a third on the weekend before race day.'
 ],
 taper:1,
 minWeeks:6,
 race:['Race day: 10 km','10 km','Run the first 2 km no faster than [race], then hold it; push the last 2 km'],
 tpl:{
  base:[
   ['Tue - Hills',[['Easy run',1,'{2} km',0,'warm-up [easy]'],['Hill repeats',1,'{8} x 45 s',0,'strong but controlled uphill, jog down'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{7} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed, walk back'],['Back squat',3,'6-8',120,'RPE 7'],['Romanian deadlift',3,'8',90,'RPE 7'],['Single-leg calf raise',3,'12-15',60,'each leg; add a dumbbell when easy'],['Pogo jumps',3,'15',60,'quick, springy contacts'],['Plank',3,'40 s',45,'']]],
   ['Fri - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
   ['Sun - Long',[['Long run',1,'{13} km',0,'[long]']]]
  ],
  build:[
   ['Tue - Intervals',[['Easy run',1,'{2} km',0,'warm-up, then 4 strides'],['Intervals',1,'{5} x 1 km',0,'at [int], 2 min jog between'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{8} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed, walk back'],['Back squat',3,'5',120,'RPE 7'],['Romanian deadlift',3,'6',90,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg'],['Pogo jumps',3,'15',60,''],['Plank',3,'40 s',45,'']]],
   ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{25} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Sun - Long',[['Long run',1,'{15} km',0,'[long]']]]
  ]
 },
 brackets:[
  {id:'finish',name:'Finish',level:'Beginner',
   prep:[8,10],
   ready:"You're ready for this bracket if you can run (or run-walk) 3 km without stopping.",
   peak:'About 2.5 hours of running a week (15-22 km)',
   key:['Long run building to about 70 minutes','Run 45 minutes non-stop by the end of base','Two short bodyweight strength sessions a week'],
   bench:['Run 5 km without walking','5 km in under about 38 minutes'],
   paces:{easy:'conversational: you can talk in full sentences',long:'conversational',tempo:'comfortably hard: short phrases only',int:'hard but controlled',race:'a steady effort you can hold, talking in short phrases'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Run-walk',[['Run-walk',1,'{30} min',0,'run 3-5 min [easy], walk 1 min; lengthen the runs as it gets easier']]],
     ['Thu - Easy + strength',[['Easy run',1,'{25} min',0,'[easy]; walk breaks are fine'],['Bodyweight squat',3,'12-15',60,'controlled'],['Glute bridge',3,'12-15',45,''],['Single-leg calf raise',3,'10-12',45,'each leg'],['Plank',3,'30 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{45} min',0,'[long]; walk breaks are fine']]]
    ],
    build:[
     ['Tue - Easy + strides',[['Easy run',1,'{30} min',0,'[easy]'],['Strides',1,'4 x 15 s',0,'quick and relaxed, walk back']]],
     ['Thu - Easy + strength',[['Easy run',1,'{30} min',0,'[easy]'],['Bodyweight squat',3,'15',60,''],['Glute bridge',3,'15',45,''],['Single-leg calf raise',3,'12-15',45,'each leg'],['Plank',3,'40 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{70} min',0,'[long]']]]
    ]
   }
  },
  {id:'sub60',name:'Sub-60',level:'Beginner',
   prep:[8,12],
   ready:"You're ready for this bracket if you can run 5 km in about 31-32 minutes.",
   peak:'20-28 km a week over 3 runs',
   key:['Long run building to 11 km','800 m repeats at a little faster than goal pace','Strides twice a week'],
   bench:['5 km in about 29:00 (VDOT 32)','10 km in about 60:00'],
   paces:{easy:'7:00-7:40/km',long:'7:00-7:30/km',tempo:'6:05/km',int:'5:35/km',race:'6:00/km'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Easy + strides',[['Easy run',1,'{5} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed, walk back']]],
     ['Thu - Easy + strength',[['Easy run',1,'{5} km',0,'[easy]'],['Bodyweight squat',3,'12-15',60,'add a dumbbell when easy'],['Glute bridge',3,'12-15',45,''],['Single-leg calf raise',3,'12',45,'each leg'],['Pogo jumps',2,'10',60,''],['Plank',3,'30 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{9} km',0,'[long]']]]
    ],
    build:[
     ['Tue - Intervals',[['Easy run',1,'{1.5} km',0,'warm-up'],['Intervals',1,'{5} x 800 m',0,'at [int], 2 min jog between'],['Easy run',1,'{1.5} km',0,'cool-down']]],
     ['Thu - Easy + strength',[['Easy run',1,'{6} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Glute bridge',3,'15',45,''],['Single-leg calf raise',3,'15',45,'each leg'],['Pogo jumps',2,'12',60,''],['Plank',3,'40 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{11} km',0,'[long]']]]
    ]
   }
  },
  {id:'sub50',name:'Sub-50',level:'Intermediate',
   prep:[10,14],
   ready:"You're ready for this bracket if you can run 10 km in about 55 minutes and run 3-4 times a week.",
   peak:'35-45 km a week over 4 runs',
   key:['5 x 1 km at about 5 km pace','25-minute tempo runs','Long run of 14-15 km'],
   bench:['5 km in about 24:00 (VDOT 40)','10 km in about 50:00'],
   paces:{easy:'6:00-6:35/km',long:'6:00-6:30/km',tempo:'5:06/km',int:'4:41/km',race:'5:00/km'},
   x:1.0
  },
  {id:'sub40',name:'Sub-40',level:'Advanced',
   prep:[12,16],
   ready:"You're ready for this bracket if you can run 10 km in about 43 minutes and have averaged 45 km a week for the last month.",
   peak:'60-75 km a week over 6 runs',
   key:['6 x 1 km at about 5 km pace','25-30 minute threshold runs','Long run of 17-18 km'],
   bench:['5 km in about 19:15 (VDOT 52)','10 km in about 40:00'],
   paces:{easy:'4:55-5:25/km',long:'4:55-5:20/km',tempo:'4:07/km',int:'3:47/km',race:'4:00/km'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Tue - Hills',[['Easy run',1,'{3} km',0,'warm-up'],['Hill repeats',1,'{10} x 60 s',0,'strong uphill, jog down'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{10} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',4,'4-6',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7-8'],['Split squat',3,'8',90,'each leg, RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{25} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{17} km',0,'[long]']]]
    ],
    build:[
     ['Mon - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Tue - Intervals',[['Easy run',1,'{3} km',0,'warm-up, then 4 strides'],['Intervals',1,'{6} x 1 km',0,'at [int], 2 min jog between'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{10} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',3,'4-5',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{30} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{18} km',0,'[long]']]]
    ]
   }
  }
 ]},

// ===================================================================== CITY2SURF
{id:'c2s',
 name:'City2Surf',
 cat:'Running',
 dist:'14 km (hilly)',
 sum:'Sydney\'s huge 14 km fun run from the CBD to Bondi, with the 2 km climb of Heartbreak Hill in the middle. This plan builds aerobic fitness with weekly hill work so the hill does not break your race.',
 au:'City2Surf, Sydney, held each August (2026: Sunday 9 August), from Hyde Park/William Street in the CBD to Bondi Beach.',
 why:[
  'Heartbreak Hill is about a 2 km climb starting near the 6 km mark, so uphill strength and pacing matter as much as flat speed [City2Surf course listings, nsw.gov.au and runningcalendar.com.au].',
  'Weekly hill repeats build leg strength and uphill running economy safely; the effect on economy is supported mostly by coaching practice and strength-training evidence (unsourced for hills specifically) [Blagrove et al. 2018, Sports Med].',
  'About 80% easy and 20% hard is the training mix used by successful endurance athletes [Seiler 2010, IJSPP].',
  'Fast mileage jumps (over 30% in two weeks) raise distance-related injury risk for new runners [Nielsen et al. 2014, JOSPT].',
  'A short taper that cuts volume but keeps intensity improves performance [Bosquet et al. 2007, Med Sci Sports Exerc].'
 ],
 rules:[
  'Keep 80% of your running easy: you can talk in full sentences.',
  'Never do two hard sessions on back-to-back days.',
  'Run your long runs on hilly routes, with a climb in the second half when you can.',
  'On hills, hold effort, not pace: shorten your stride, stay tall, drive the arms.',
  'Practise running downhill relaxed too: the course drops to Bondi after the hill.',
  'Start further back than you think: the first kilometres are crowded, so don\'t weave.'
 ],
 taper:1,
 minWeeks:6,
 race:['Race day: City2Surf','14 km','Start at [race]; take Heartbreak Hill (about km 6-8) by effort, then press on to Bondi'],
 tpl:{
  base:[
   ['Tue - Hills',[['Easy run',1,'{2} km',0,'warm-up [easy]'],['Hill repeats',1,'{8} x 60 s',0,'strong but controlled uphill, jog down'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{7} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed, walk back'],['Back squat',3,'6-8',120,'RPE 7'],['Romanian deadlift',3,'8',90,'RPE 7'],['Split squat',3,'8',90,'each leg, RPE 7'],['Single-leg calf raise',3,'12-15',60,'each leg'],['Plank',3,'40 s',45,'']]],
   ['Fri - Easy',[['Easy run',1,'{7} km',0,'[easy], hilly route']]],
   ['Sun - Long',[['Long run',1,'{13} km',0,'[long], hilly route']]]
  ],
  build:[
   ['Tue - Long hills',[['Easy run',1,'{2} km',0,'warm-up, then 4 strides'],['Hill repeats',1,'{6} x 2 min',0,'uphill at [tempo] effort, jog down'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{8} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',3,'5',120,'RPE 7'],['Romanian deadlift',3,'6',90,'RPE 7'],['Split squat',3,'8',90,'each leg'],['Pogo jumps',3,'15',60,''],['Plank',3,'40 s',45,'']]],
   ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{25} min',0,'at [tempo]; include a long gradual climb if you can'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Sun - Long',[['Long run',1,'{15} km',0,'[long], hilly; run the climbs in the second half steadily']]]
  ]
 },
 brackets:[
  {id:'finish',name:'Finish',level:'Beginner',
   prep:[8,12],
   ready:"You're ready for this bracket if you can walk briskly for 45 minutes or run-walk 3 km.",
   peak:'About 2.5-3 hours a week (16-22 km)',
   key:['Long run-walk building to about 100 minutes on hilly ground','Short hill repeats weekly','Two short bodyweight strength sessions a week'],
   bench:['Run 5 km without walking','Run-walk 10 km'],
   paces:{easy:'conversational: you can talk in full sentences',long:'conversational; walk steep hills if needed',tempo:'comfortably hard: short phrases only',int:'hard but controlled',race:'a steady effort you can hold; walk part of Heartbreak Hill if you need to'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Run-walk',[['Run-walk',1,'{30} min',0,'run 2-4 min [easy], walk 1 min']]],
     ['Thu - Easy + strength',[['Easy run',1,'{30} min',0,'[easy]; walk breaks are fine'],['Bodyweight squat',3,'12-15',60,''],['Glute bridge',3,'12-15',45,''],['Single-leg calf raise',3,'10-12',45,'each leg'],['Plank',3,'30 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{50} min',0,'[long]; walk breaks fine, include a hill']]]
    ],
    build:[
     ['Tue - Hills',[['Easy run',1,'{10} min',0,'warm-up'],['Hill repeats',1,'{6} x 45 s',0,'steady uphill, walk down'],['Easy run',1,'{10} min',0,'cool-down']]],
     ['Thu - Easy + strength',[['Easy run',1,'{30} min',0,'[easy]'],['Strides',1,'4 x 15 s',0,'quick and relaxed'],['Bodyweight squat',3,'15',60,''],['Glute bridge',3,'15',45,''],['Single-leg calf raise',3,'12-15',45,'each leg'],['Plank',3,'40 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{100} min',0,'[long], hilly route; walk breaks are fine']]]
    ]
   }
  },
  {id:'sub90',name:'Sub-90 min',level:'Beginner',
   prep:[8,12],
   ready:"You're ready for this bracket if you can run 5 km in about 32 minutes.",
   peak:'22-30 km a week over 3 runs',
   key:['Long hilly run building to 14 km','Hill repeats every week','20-minute tempo runs'],
   bench:['10 km in about 61:00 on the flat (VDOT 32)','5 km in about 29:30'],
   paces:{easy:'7:05-7:45/km',long:'7:05-7:35/km',tempo:'6:08/km',int:'5:38/km',race:'about 6:25/km average (slower up the hill, faster after)'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Hills',[['Easy run',1,'{1.5} km',0,'warm-up'],['Hill repeats',1,'{6} x 45 s',0,'strong uphill, jog down'],['Easy run',1,'{1.5} km',0,'cool-down']]],
     ['Thu - Easy + strength',[['Easy run',1,'{6} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed'],['Bodyweight squat',3,'12-15',60,'add a dumbbell when easy'],['Glute bridge',3,'12-15',45,''],['Split squat',3,'10',60,'each leg'],['Single-leg calf raise',3,'12',45,'each leg'],['Plank',3,'30 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{11} km',0,'[long], hilly route']]]
    ],
    build:[
     ['Tue - Long hills',[['Easy run',1,'{1.5} km',0,'warm-up'],['Hill repeats',1,'{6} x 90 s',0,'uphill at [tempo] effort, jog down'],['Easy run',1,'{1.5} km',0,'cool-down']]],
     ['Thu - Tempo + strength',[['Easy run',1,'{1.5} km',0,'warm-up'],['Tempo run',1,'{20} min',0,'at [tempo]'],['Easy run',1,'{1.5} km',0,'cool-down'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Split squat',3,'10',60,'each leg'],['Single-leg calf raise',3,'15',45,'each leg'],['Plank',3,'40 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{14} km',0,'[long], hilly; include a 2 km climb after halfway']]]
    ]
   }
  },
  {id:'sub75',name:'Sub-75 min',level:'Intermediate',
   prep:[10,14],
   ready:"You're ready for this bracket if you can run 10 km in about 55 minutes and run 3-4 times a week.",
   peak:'35-45 km a week over 4 runs',
   key:['Long hill repeats of 2 minutes','25-minute tempo runs with a climb','Long hilly run of 15 km'],
   bench:['10 km in about 51:00 on the flat (VDOT 39)','5 km in about 24:30'],
   paces:{easy:'6:05-6:40/km',long:'6:05-6:35/km',tempo:'5:10/km',int:'4:46/km',race:'about 5:21/km average (slower up the hill, faster after)'},
   x:1.0
  },
  {id:'sub60',name:'Sub-60 min',level:'Advanced',
   prep:[12,16],
   ready:"You're ready for this bracket if you can run 10 km in about 43 minutes and have averaged 45 km a week for the last month.",
   peak:'60-75 km a week over 6 runs',
   key:['3-minute hill repeats at threshold effort','1 km intervals at about 5 km pace','Long hilly run of 17-18 km'],
   bench:['10 km in about 40:00 on the flat (VDOT 52)','5 km in about 19:15'],
   paces:{easy:'4:55-5:25/km',long:'4:55-5:20/km',tempo:'4:07/km',int:'3:47/km',race:'about 4:17/km average (slower up the hill, faster after)'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Tue - Hills',[['Easy run',1,'{3} km',0,'warm-up'],['Hill repeats',1,'{10} x 60 s',0,'strong uphill, jog down'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{10} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',4,'4-6',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7-8'],['Split squat',3,'8',90,'each leg, RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{8} km',0,'[easy], hilly route']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{25} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{17} km',0,'[long], hilly route']]]
    ],
    build:[
     ['Mon - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Tue - Long hills',[['Easy run',1,'{3} km',0,'warm-up, then 4 strides'],['Hill repeats',1,'{6} x 3 min',0,'uphill at [tempo] effort, jog down'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{10} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',3,'4-5',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Fri - Intervals',[['Easy run',1,'{3} km',0,'warm-up'],['Intervals',1,'{6} x 1 km',0,'at [int], 2 min jog between'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{18} km',0,'[long], hilly; run the second-half climbs strongly']]]
    ]
   }
  }
 ]},

// ===================================================================== HALF MARATHON
{id:'half',
 name:'Half marathon',
 cat:'Running',
 dist:'21.1 km',
 sum:'21.1 km: mostly an endurance test, run just below your threshold. This plan builds easy volume and a long run first, then adds tempo running, intervals and race-pace blocks.',
 au:'Popular Australian races: Sydney Half Marathon (May), Gold Coast Half Marathon (July, Gold Coast Marathon weekend), Melbourne Half Marathon (October, Melbourne Marathon Festival).',
 why:[
  'Faster distance runners mostly run more easy kilometres; time at moderate and hard intensity stays similar across levels [Muniz-Pumares et al. 2024, Sports Med, 119,452 Strava runners].',
  'Threshold (tempo) running is the key half-marathon session, because race pace sits just below threshold [Daniels\' Running Formula].',
  'The best taper across 27 studies lasted about two weeks, cutting volume 41-60% while keeping intensity and frequency [Bosquet et al. 2007, Med Sci Sports Exerc].',
  'Half-marathon runners who raised weekly distance by 20-60% were injured more often than those who raised it under 20% [Damsted et al. 2019, Int J Sports Phys Ther].',
  'Strength training two to three times a week improves running economy [Blagrove et al. 2018, Sports Med].'
 ],
 rules:[
  'Keep 80% of your running easy: you can talk in full sentences.',
  'Never do two hard sessions on back-to-back days.',
  'Keep weekly rises under about 10-20% and take a lighter week every third or fourth week.',
  'Long runs top out around 18-22 km: there is no need to run the full distance before race day.',
  'Practise race-day breakfast, drinks and shoes on long runs.',
  'Run the first 5 km of the race no faster than goal pace.'
 ],
 taper:2,
 minWeeks:8,
 race:['Race day: half marathon','21.1 km','Start at [race] and hold it; pick it up over the last 5 km if you feel good'],
 tpl:{
  base:[
   ['Tue - Hills',[['Easy run',1,'{2} km',0,'warm-up [easy]'],['Hill repeats',1,'{8} x 45 s',0,'strong but controlled uphill, jog down'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{7} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed, walk back'],['Back squat',3,'6-8',120,'RPE 7'],['Romanian deadlift',3,'8',90,'RPE 7'],['Single-leg calf raise',3,'12-15',60,'each leg; add a dumbbell when easy'],['Pogo jumps',3,'15',60,''],['Plank',3,'40 s',45,'']]],
   ['Fri - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
   ['Sun - Long',[['Long run',1,'{16} km',0,'[long]']]]
  ],
  build:[
   ['Tue - Intervals',[['Easy run',1,'{2} km',0,'warm-up, then 4 strides'],['Intervals',1,'{5} x 1 km',0,'at [int], 2 min jog between'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{8} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',3,'5',120,'RPE 7'],['Romanian deadlift',3,'6',90,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg'],['Pogo jumps',3,'15',60,''],['Plank',3,'40 s',45,'']]],
   ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{25} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Sun - Long',[['Long run',1,'{14} km',0,'[long]'],['Race-pace run',1,'{5} km',0,'at [race], straight after']]]
  ]
 },
 brackets:[
  {id:'finish',name:'Finish',level:'Beginner',
   prep:[10,14],
   ready:"You're ready for this bracket if you can run 5 km without stopping and have run 2-3 times a week for a month.",
   peak:'20-28 km a week over 3 runs (about 3 hours)',
   key:['Long run building to 16-18 km','One short tempo run a week','Two strength sessions a week'],
   bench:['Run 10 km without stopping','10 km in under about 70 minutes'],
   paces:{easy:'conversational: you can talk in full sentences',long:'conversational; walk breaks are fine',tempo:'comfortably hard: short phrases only',int:'hard but controlled',race:'a steady effort you can hold for 2.5 hours or more'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Easy + strides',[['Easy run',1,'{5} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed, walk back']]],
     ['Thu - Easy + strength',[['Easy run',1,'{5} km',0,'[easy]'],['Bodyweight squat',3,'12-15',60,'add a dumbbell when easy'],['Glute bridge',3,'12-15',45,''],['Single-leg calf raise',3,'12',45,'each leg'],['Plank',3,'30 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{12} km',0,'[long]']]]
    ],
    build:[
     ['Tue - Tempo',[['Easy run',1,'{1.5} km',0,'warm-up'],['Tempo run',1,'{15} min',0,'at [tempo]'],['Easy run',1,'{1.5} km',0,'cool-down']]],
     ['Thu - Easy + strength',[['Easy run',1,'{6} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Glute bridge',3,'15',45,''],['Single-leg calf raise',3,'15',45,'each leg'],['Plank',3,'40 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{14} km',0,'[long]'],['Race-pace run',1,'{3} km',0,'at [race], straight after']]]
    ]
   }
  },
  {id:'sub215',name:'Sub-2:15',level:'Beginner',
   prep:[10,14],
   ready:"You're ready for this bracket if you can run 10 km in about 63-65 minutes.",
   peak:'25-32 km a week over 3 runs',
   key:['Long run building to 18 km','Tempo runs of 15-20 minutes','Race-pace finish to long runs'],
   bench:['10 km in about 60:00 (VDOT 32)','5 km in about 29:00'],
   paces:{easy:'7:05-7:45/km',long:'7:05-7:35/km',tempo:'6:08/km',int:'5:38/km',race:'6:23/km'},
   x:1.1,
   tpl:{
    base:[
     ['Tue - Easy + strides',[['Easy run',1,'{5} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed, walk back']]],
     ['Thu - Easy + strength',[['Easy run',1,'{5} km',0,'[easy]'],['Bodyweight squat',3,'12-15',60,'add a dumbbell when easy'],['Glute bridge',3,'12-15',45,''],['Single-leg calf raise',3,'12',45,'each leg'],['Pogo jumps',2,'10',60,''],['Plank',3,'30 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{12} km',0,'[long]']]]
    ],
    build:[
     ['Tue - Tempo',[['Easy run',1,'{1.5} km',0,'warm-up'],['Tempo run',1,'{18} min',0,'at [tempo]'],['Easy run',1,'{1.5} km',0,'cool-down']]],
     ['Thu - Easy + strength',[['Easy run',1,'{6} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Glute bridge',3,'15',45,''],['Single-leg calf raise',3,'15',45,'each leg'],['Pogo jumps',2,'12',60,''],['Plank',3,'40 s',45,'']]],
     ['Sun - Long',[['Long run',1,'{12} km',0,'[long]'],['Race-pace run',1,'{4} km',0,'at [race], straight after']]]
    ]
   }
  },
  {id:'sub2',name:'Sub-2:00',level:'Intermediate',
   prep:[12,16],
   ready:"You're ready for this bracket if you can run 10 km in about 56 minutes and run 3-4 times a week.",
   peak:'38-48 km a week over 4 runs',
   key:['Long run of 18-20 km with a race-pace finish','25-minute tempo runs','1 km intervals'],
   bench:['10 km in about 53:30 (VDOT 37)','5 km in about 25:50'],
   paces:{easy:'6:25-7:00/km',long:'6:25-6:55/km',tempo:'5:25/km',int:'5:00/km',race:'5:41/km'},
   x:1.0
  },
  {id:'sub145',name:'Sub-1:45',level:'Intermediate',
   prep:[12,16],
   ready:"You're ready for this bracket if you can run 10 km in about 50 minutes and have averaged 35 km a week for the last month.",
   peak:'48-60 km a week over 5 runs',
   key:['Long run of 20-21 km with 8 km at race pace','30-minute tempo runs','6 x 1 km intervals'],
   bench:['10 km in about 47:00 (VDOT 43)','5 km in about 22:40'],
   paces:{easy:'5:40-6:15/km',long:'5:40-6:10/km',tempo:'4:48/km',int:'4:24/km',race:'4:58/km'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Hills',[['Easy run',1,'{2.5} km',0,'warm-up'],['Hill repeats',1,'{10} x 45 s',0,'strong uphill, jog down'],['Easy run',1,'{2.5} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{8} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',3,'5-6',120,'RPE 7-8'],['Romanian deadlift',3,'6-8',90,'RPE 7'],['Split squat',3,'8',90,'each leg'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'15',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{20} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{17} km',0,'[long]']]]
    ],
    build:[
     ['Tue - Intervals',[['Easy run',1,'{2.5} km',0,'warm-up, then 4 strides'],['Intervals',1,'{6} x 1 km',0,'at [int], 2 min jog between'],['Easy run',1,'{2.5} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{9} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',3,'5',120,'RPE 7-8'],['Romanian deadlift',3,'6',90,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg'],['Pogo jumps',3,'15',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{7} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{30} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{13} km',0,'[long]'],['Race-pace run',1,'{8} km',0,'at [race], straight after']]]
    ]
   }
  },
  {id:'sub130',name:'Sub-1:30',level:'Advanced',
   prep:[14,18],
   ready:"You're ready for this bracket if you can run 10 km in about 42 minutes and have averaged 50 km a week for the last month.",
   peak:'65-80 km a week over 6 runs',
   key:['Long run of 22 km with 8 km at race pace','35-minute threshold runs','6 x 1 km at 5-10 km pace'],
   bench:['10 km in about 40:40 (VDOT 51)','5 km in about 19:35'],
   paces:{easy:'5:00-5:30/km',long:'5:00-5:25/km',tempo:'4:11/km',int:'3:50/km',race:'4:16/km'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Tue - Hills',[['Easy run',1,'{3} km',0,'warm-up'],['Hill repeats',1,'{10} x 60 s',0,'strong uphill, jog down'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{10} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',4,'4-6',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7-8'],['Split squat',3,'8',90,'each leg, RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{25} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{20} km',0,'[long]']]]
    ],
    build:[
     ['Mon - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Tue - Intervals',[['Easy run',1,'{3} km',0,'warm-up, then 4 strides'],['Intervals',1,'{6} x 1 km',0,'at [int], 2 min jog between'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{11} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',3,'4-5',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{9} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{35} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{14} km',0,'[long]'],['Race-pace run',1,'{8} km',0,'at [race], straight after']]]
    ]
   }
  }
 ]},

// ===================================================================== MARATHON
{id:'marathon',
 name:'Marathon',
 cat:'Running',
 dist:'42.2 km',
 sum:'42.2 km: the ultimate road endurance test, where fuelling and pacing matter as much as fitness. This plan builds easy volume and a long run to about 30 km, adds threshold and marathon-pace work, then tapers for three weeks.',
 au:'Popular Australian races: Gold Coast Marathon (early July), Sydney Marathon (late August; a World Marathon Major since 2025), Melbourne Marathon (October).',
 why:[
  'Weekly volume is the strongest training marker of marathon time: the fastest finishers ran over three times more than slower runners, mostly as extra easy running [Muniz-Pumares et al. 2024, Sports Med, 151,813 marathons].',
  'Recreational runners who took a strict three-week taper ran a median 5.5 minutes (2.6%) faster than those with a minimal taper [Smyth and Lawlor 2021, Front Sports Act Living, 158,117 runners].',
  'Tapers work by cutting volume (about 41-60%) while keeping intensity and how often you run [Bosquet et al. 2007, Med Sci Sports Exerc].',
  'Missing a week or more of training late in the build cost runners 5-8% in finish time, so staying healthy beats squeezing in extra mileage [Smyth et al., Strava marathon data].',
  'Heavy and plyometric strength training improves running economy, which matters most over long distances [Blagrove et al. 2018, Sports Med].',
  'Long runs are capped at about 30-35 km or 3-3.5 hours, as in the Daniels and Pfitzinger plans; going longer adds recovery cost for little gain (coaching consensus, unsourced as a trial result).'
 ],
 rules:[
  'Keep 80% of your running easy: you can talk in full sentences.',
  'Never do two hard sessions on back-to-back days.',
  'Raise weekly distance by no more than about 10% at a time, with a lighter week every third or fourth week.',
  'Cap your long run at about 32-35 km or 3.5 hours, whichever comes first.',
  'Practise race fuelling on every long run over 90 minutes: aim for about 30-60 g of carbohydrate an hour.',
  'Run the first half at goal pace or slightly slower: a negative split beats a blow-up.'
 ],
 taper:3,
 minWeeks:12,
 race:['Race day: marathon','42.2 km','Start at [race], or a touch slower, and hold it; take carbohydrate every 30-40 minutes'],
 tpl:{
  base:[
   ['Tue - Hills',[['Easy run',1,'{2} km',0,'warm-up [easy]'],['Hill repeats',1,'{8} x 60 s',0,'strong but controlled uphill, jog down'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{8} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed, walk back'],['Back squat',3,'6-8',120,'RPE 7'],['Romanian deadlift',3,'8',90,'RPE 7'],['Single-leg calf raise',3,'12-15',60,'each leg; add a dumbbell when easy'],['Pogo jumps',3,'15',60,''],['Plank',3,'40 s',45,'']]],
   ['Thu - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
   ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{20} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Sun - Long',[['Long run',1,'{24} km',0,'[long]']]]
  ],
  build:[
   ['Tue - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{30} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{10} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',3,'5',120,'RPE 7'],['Romanian deadlift',3,'6',90,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg'],['Pogo jumps',3,'15',60,''],['Plank',3,'40 s',45,'']]],
   ['Thu - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
   ['Fri - Easy',[['Easy run',1,'{8} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed']]],
   ['Sun - Long',[['Long run',1,'{20} km',0,'[long]; practise race fuelling'],['Race-pace run',1,'{10} km',0,'at [race], straight after']]]
  ]
 },
 brackets:[
  {id:'finish',name:'Finish',level:'Beginner',
   prep:[16,20],
   ready:"You're ready for this bracket if you can run 10 km without stopping and have run 3 times a week for at least two months.",
   peak:'38-45 km a week over 4 runs',
   key:['Long run building to about 28 km or 3.5 hours','One tempo run a week','Fuelling practice on every long run'],
   bench:['Half marathon finished in training or a race','10 km without stopping'],
   paces:{easy:'conversational: you can talk in full sentences',long:'conversational; walk breaks are fine',tempo:'comfortably hard: short phrases only',int:'hard but controlled',race:'an easy, steady effort you could hold all morning'},
   x:0.85,
   tpl:{
    base:[
     ['Tue - Easy + strides',[['Easy run',1,'{7} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed, walk back']]],
     ['Wed - Easy + strength',[['Easy run',1,'{6} km',0,'[easy]'],['Bodyweight squat',3,'12-15',60,'add a dumbbell when easy'],['Glute bridge',3,'12-15',45,''],['Split squat',3,'10',60,'each leg'],['Single-leg calf raise',3,'12',45,'each leg'],['Plank',3,'30 s',45,'']]],
     ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{15} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{20} km',0,'[long]']]]
    ],
    build:[
     ['Tue - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{20} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{8} km',0,'[easy]'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Glute bridge',3,'15',45,''],['Split squat',3,'10',60,'each leg'],['Single-leg calf raise',3,'15',45,'each leg'],['Plank',3,'40 s',45,'']]],
     ['Fri - Easy',[['Easy run',1,'{8} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed']]],
     ['Sun - Long',[['Long run',1,'{28} km',0,'[long]; practise race fuelling']]]
    ]
   }
  },
  {id:'sub430',name:'Sub-4:30',level:'Beginner',
   prep:[16,20],
   ready:"You're ready for this bracket if you can run 10 km in about 60 minutes and have averaged 25-30 km a week for the last month.",
   peak:'45-55 km a week over 4 runs',
   key:['Long run building to 28-30 km','Marathon-pace finish to long runs','Tempo runs of 20 minutes'],
   bench:['10 km in about 58:00 (VDOT 33-34)','Half marathon in about 2:08'],
   paces:{easy:'6:55-7:35/km',long:'6:50-7:25/km',tempo:'5:55/km',int:'5:27/km',race:'6:23/km'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Easy + strides',[['Easy run',1,'{7} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed, walk back']]],
     ['Wed - Easy + strength',[['Easy run',1,'{6} km',0,'[easy]'],['Bodyweight squat',3,'12-15',60,'or goblet squat'],['Glute bridge',3,'12-15',45,''],['Split squat',3,'10',60,'each leg'],['Single-leg calf raise',3,'12',45,'each leg'],['Pogo jumps',2,'10',60,''],['Plank',3,'30 s',45,'']]],
     ['Fri - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{15} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{20} km',0,'[long]']]]
    ],
    build:[
     ['Tue - Tempo',[['Easy run',1,'{2} km',0,'warm-up'],['Tempo run',1,'{20} min',0,'at [tempo]'],['Easy run',1,'{2} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{9} km',0,'[easy]'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Glute bridge',3,'15',45,''],['Split squat',3,'10',60,'each leg'],['Single-leg calf raise',3,'15',45,'each leg'],['Pogo jumps',2,'12',60,''],['Plank',3,'40 s',45,'']]],
     ['Fri - Easy',[['Easy run',1,'{8} km',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed']]],
     ['Sun - Long',[['Long run',1,'{22} km',0,'[long]; practise race fuelling'],['Race-pace run',1,'{6} km',0,'at [race], straight after']]]
    ]
   }
  },
  {id:'sub4',name:'Sub-4:00',level:'Intermediate',
   prep:[16,20],
   ready:"You're ready for this bracket if you can run 10 km in about 54 minutes and have averaged 35-40 km a week for the last month.",
   peak:'55-70 km a week over 5 runs',
   key:['Long run building to 30-32 km','Marathon-pace blocks of 10 km inside long runs','One threshold session a week'],
   bench:['10 km in about 52:00 (VDOT 38)','Half marathon in about 1:55'],
   paces:{easy:'6:10-6:45/km',long:'6:05-6:40/km',tempo:'5:12/km',int:'4:50/km',race:'5:41/km'},
   x:1.0
  },
  {id:'sub330',name:'Sub-3:30',level:'Intermediate',
   prep:[16,20],
   ready:"You're ready for this bracket if you can run 10 km in about 47 minutes and have averaged 50 km a week for the last month.",
   peak:'70-85 km a week over 6 runs',
   key:['Long run of 32 km with 14 km at marathon pace','35-minute threshold runs','Six runs a week, mostly easy'],
   bench:['10 km in about 45:30 (VDOT 45)','Half marathon in about 1:40'],
   paces:{easy:'5:30-6:00/km',long:'5:25-5:55/km',tempo:'4:38/km',int:'4:15/km',race:'4:58/km'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Tue - Hills',[['Easy run',1,'{3} km',0,'warm-up'],['Hill repeats',1,'{10} x 60 s',0,'strong uphill, jog down'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{12} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',4,'4-6',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7-8'],['Split squat',3,'8',90,'each leg, RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{25} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{26} km',0,'[long]']]]
    ],
    build:[
     ['Mon - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Tue - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{35} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{12} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',3,'4-5',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{10} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed']]],
     ['Fri - Easy',[['Easy run',1,'{8} km',0,'[easy]']]],
     ['Sun - Long',[['Long run',1,'{18} km',0,'[long]; practise race fuelling'],['Race-pace run',1,'{14} km',0,'at [race], straight after']]]
    ]
   }
  },
  {id:'sub3',name:'Sub-3:00',level:'Advanced',
   prep:[18,24],
   ready:"You're ready for this bracket if you can run a half marathon in about 1:28 and have averaged 70 km a week for the last two months.",
   peak:'90-110 km a week over 6 runs',
   key:['Long run of 32-35 km with 14 km at marathon pace','Medium-long midweek run of 16 km','40-minute threshold runs'],
   bench:['10 km in about 38:30 (VDOT 54-55)','Half marathon in about 1:25'],
   paces:{easy:'4:45-5:15/km',long:'4:40-5:10/km',tempo:'3:57/km',int:'3:38/km',race:'4:15/km'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Easy',[['Easy run',1,'{10} km',0,'[easy]']]],
     ['Tue - Hills',[['Easy run',1,'{3} km',0,'warm-up'],['Hill repeats',1,'{10} x 60 s',0,'strong uphill, jog down'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{14} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',4,'4-6',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7-8'],['Split squat',3,'8',90,'each leg, RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{12} km',0,'[easy]']]],
     ['Fri - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{30} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Sun - Long',[['Long run',1,'{28} km',0,'[long]']]]
    ],
    build:[
     ['Mon - Easy',[['Easy run',1,'{10} km',0,'[easy]']]],
     ['Tue - Tempo',[['Easy run',1,'{3} km',0,'warm-up'],['Tempo run',1,'{40} min',0,'at [tempo]'],['Easy run',1,'{3} km',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{14} km',0,'[easy]'],['Strides',1,'8 x 20 s',0,'fast but relaxed'],['Back squat',3,'4-5',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Pogo jumps',3,'20',60,''],['Plank',3,'45 s',45,'']]],
     ['Thu - Easy',[['Easy run',1,'{12} km',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed']]],
     ['Fri - Medium-long',[['Easy run',1,'{16} km',0,'[long]']]],
     ['Sun - Long',[['Long run',1,'{20} km',0,'[long]; practise race fuelling'],['Race-pace run',1,'{14} km',0,'at [race], straight after']]]
    ]
   }
  }
 ]},

// ===================================================================== 50 KM TRAIL
{id:'trail50',
 name:'50 km trail ultra',
 cat:'Running',
 dist:'50 km trail',
 sum:'A 50 km race on trails with big climbs, where hiking, descending, fuelling and time on feet matter more than pace. This plan builds weekly hours, hill strength and back-to-back long days, then tapers for two weeks.',
 au:'Ultra-Trail Australia 50 km, Blue Mountains NSW, held each May (2026: Saturday 16 May; 2027: Saturday 15 May).',
 why:[
  'Coaching consensus puts overall weekly volume and consistency ahead of one huge long run; long runs are usually capped around 4-5 hours, with back-to-back days instead (coaching sources, not trials: trainright.com, Outside/Trail Runner, iRunFar).',
  'Typical 50 km plans peak around 9 hours a week (intermediate) to 11 hours (competitive), with a 4-4.5 hour long run [TrainingPeaks 50 km plans].',
  'About 80% easy training suits ultras even more than road races, since race effort itself is low intensity [Seiler 2010, IJSPP].',
  'Ultra fuelling guidance: about 150-400 kcal an hour, with carbohydrate around 30-50 g an hour or more if your gut is trained [Tiller et al. 2019, J Int Soc Sports Nutr position stand].',
  'Strength work, including single-leg and eccentric exercise, improves running economy and helps legs survive long descents [Blagrove et al. 2018, Sports Med; descent benefit unsourced].',
  'A taper of about two weeks, cutting volume 41-60% but keeping some intensity, gives the best performance [Bosquet et al. 2007, Med Sci Sports Exerc].'
 ],
 rules:[
  'Train by time and effort, not pace: trail kilometres vary hugely.',
  'Keep most running easy and hike the steep climbs, just as you will on race day.',
  'Never do two hard sessions on back-to-back days; the back-to-back long weekend is easy effort.',
  'Look at your 3-4 week average load, not single weeks: long days make weekly totals jump around.',
  'Eat and drink on every run over 90 minutes, using the food you will race with.',
  'Train on terrain like your race, including long descents, and wear your race shoes and pack.'
 ],
 taper:2,
 minWeeks:12,
 race:['Race day: 50 km trail','50 km','Start at [race]; hike steep climbs from the start and eat 30-50 g of carbohydrate an hour'],
 tpl:{
  base:[
   ['Tue - Hills',[['Easy run',1,'{15} min',0,'warm-up [easy]'],['Hill repeats',1,'{8} x 90 s',0,'strong uphill, jog or walk down'],['Easy run',1,'{15} min',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{60} min',0,'[easy]'],['Back squat',3,'6-8',120,'RPE 7'],['Romanian deadlift',3,'8',90,'RPE 7'],['Step-ups',3,'10',60,'each leg, knee-height box, add weight when easy'],['Single-leg calf raise',3,'15',60,'each leg'],['Plank',3,'45 s',45,'']]],
   ['Thu - Easy + strides',[['Easy run',1,'{45} min',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed']]],
   ['Sat - Long',[['Long run',1,'{2.5} h',0,'[long] on trails; hike steep climbs; practise fuelling']]],
   ['Sun - Back-to-back',[['Easy run',1,'{60} min',0,'[easy] on trails, on tired legs']]]
  ],
  build:[
   ['Tue - Long hills',[['Easy run',1,'{15} min',0,'warm-up'],['Hill repeats',1,'{6} x 4 min',0,'uphill at [tempo] effort, hike or jog down'],['Easy run',1,'{15} min',0,'cool-down']]],
   ['Wed - Easy + strength',[['Easy run',1,'{60} min',0,'[easy]'],['Back squat',3,'5',120,'RPE 7'],['Romanian deadlift',3,'6',90,'RPE 7'],['Step-ups',3,'10',60,'each leg, holding dumbbells'],['Single-leg calf raise',3,'15',60,'each leg'],['Plank',3,'45 s',45,'']]],
   ['Thu - Tempo',[['Easy run',1,'{15} min',0,'warm-up'],['Tempo run',1,'{30} min',0,'at [tempo], rolling terrain'],['Easy run',1,'{15} min',0,'cool-down']]],
   ['Sat - Long',[['Long run',1,'{4} h',0,'[long] on race-like terrain; race food, pack and shoes']]],
   ['Sun - Back-to-back',[['Easy run',1,'{90} min',0,'[easy] on trails, on tired legs'],['Power hike',1,'{30} min',0,'steep climbs, poles if you race with them']]]
  ]
 },
 brackets:[
  {id:'finish',name:'Finish',level:'Beginner',
   prep:[16,20],
   ready:"You're ready for this bracket if you can run a half marathon or 2 hours on trails, and have run 3-4 times a week for at least six months.",
   peak:'6-7 hours a week (about 45-55 km) over 4 days',
   key:['Long run building to 3.5 hours on trails','Back-to-back weekend: long run plus 60 minutes easy','Weekly hill repeats and power hiking'],
   bench:['Half marathon in about 2:15 or faster (unsourced)','A 25 km trail outing without bonking'],
   paces:{easy:'conversational: Zone 2, full sentences',long:'easy effort; hike anything steep',tempo:'comfortably hard: about half-marathon effort',int:'hard: about 10 km effort',race:'an all-day effort: you can always talk'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Hills',[['Easy run',1,'{10} min',0,'warm-up'],['Hill repeats',1,'{6} x 60 s',0,'steady uphill, walk down'],['Easy run',1,'{10} min',0,'cool-down']]],
     ['Thu - Easy + strength',[['Easy run',1,'{45} min',0,'[easy]'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Step-ups',3,'10',60,'each leg, knee-height box'],['Glute bridge',3,'15',45,''],['Single-leg calf raise',3,'12-15',45,'each leg'],['Plank',3,'40 s',45,'']]],
     ['Sat - Long',[['Long run',1,'{2} h',0,'[long] on trails; hike the climbs; practise fuelling']]],
     ['Sun - Hike',[['Power hike',1,'{60} min',0,'hilly route, steady effort']]]
    ],
    build:[
     ['Tue - Long hills',[['Easy run',1,'{10} min',0,'warm-up'],['Hill repeats',1,'{5} x 3 min',0,'uphill at [tempo] effort, walk down'],['Easy run',1,'{10} min',0,'cool-down']]],
     ['Thu - Easy + strength',[['Easy run',1,'{50} min',0,'[easy]'],['Strides',1,'4 x 20 s',0,'fast but relaxed'],['Bodyweight squat',3,'15',60,'or goblet squat'],['Step-ups',3,'12',60,'each leg, holding dumbbells'],['Single-leg calf raise',3,'15',45,'each leg'],['Plank',3,'45 s',45,'']]],
     ['Sat - Long',[['Long run',1,'{3.5} h',0,'[long] on race-like terrain; race food, pack and shoes']]],
     ['Sun - Back-to-back',[['Easy run',1,'{60} min',0,'[easy] on trails, on tired legs']]]
    ]
   }
  },
  {id:'strong',name:'Strong finish',level:'Intermediate',
   prep:[16,24],
   ready:"You're ready for this bracket if you have run a road marathon or a 30 km+ trail race and average 40 km a week.",
   peak:'8-10 hours a week (about 60-80 km) over 5 days',
   key:['Long run building to 4 hours on race-like terrain','Back-to-back weekends: 4 h then 90 min','4-minute hill repeats at threshold effort'],
   bench:['Marathon in about 4:15 or faster (unsourced)','Half marathon in about 1:55'],
   paces:{easy:'conversational: Zone 2, full sentences',long:'easy effort; hike steep climbs',tempo:'comfortably hard: about half-marathon effort',int:'hard: about 10 km effort',race:'steady all-day effort; run the flats and descents, hike steep climbs'},
   x:1.0
  },
  {id:'comp',name:'Competitive',level:'Advanced',
   prep:[20,24],
   ready:"You're ready for this bracket if you can run a half marathon in about 1:30 and have averaged 60 km or 7 hours a week for three months.",
   peak:'10-12 hours a week (about 80-110 km) over 6 days',
   key:['Long run of 4.5 hours with fast race-pace sections','Back-to-back weekends: 4.5 h then 2 h','5-minute uphill threshold repeats'],
   bench:['Half marathon in about 1:30 (unsourced)','Marathon in about 3:15'],
   paces:{easy:'conversational: Zone 2, full sentences',long:'easy to steady; run gentle climbs',tempo:'comfortably hard: about half-marathon effort',int:'hard: about 10 km effort',race:'steady-hard: run all but the steepest climbs'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Easy',[['Easy run',1,'{50} min',0,'[easy]']]],
     ['Tue - Hills',[['Easy run',1,'{20} min',0,'warm-up'],['Hill repeats',1,'{10} x 90 s',0,'strong uphill, jog down'],['Easy run',1,'{15} min',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{70} min',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',4,'4-6',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7-8'],['Step-ups',3,'10',60,'each leg, holding dumbbells'],['Single-leg calf raise',3,'12',60,'each leg, holding a dumbbell'],['Plank',3,'45 s',45,'']]],
     ['Thu - Tempo',[['Easy run',1,'{20} min',0,'warm-up'],['Tempo run',1,'{30} min',0,'at [tempo]'],['Easy run',1,'{15} min',0,'cool-down']]],
     ['Sat - Long',[['Long run',1,'{3} h',0,'[long] on trails; practise fuelling']]],
     ['Sun - Back-to-back',[['Easy run',1,'{75} min',0,'[easy] on trails, on tired legs']]]
    ],
    build:[
     ['Mon - Easy',[['Easy run',1,'{50} min',0,'[easy]']]],
     ['Tue - Long hills',[['Easy run',1,'{20} min',0,'warm-up'],['Hill repeats',1,'{6} x 5 min',0,'uphill at [tempo] effort, jog down'],['Easy run',1,'{15} min',0,'cool-down']]],
     ['Wed - Easy + strength',[['Easy run',1,'{75} min',0,'[easy]'],['Strides',1,'6 x 20 s',0,'fast but relaxed'],['Back squat',3,'4-5',150,'RPE 8'],['Romanian deadlift',3,'6',120,'RPE 7'],['Step-ups',3,'10',60,'each leg, holding dumbbells'],['Single-leg calf raise',3,'12',60,'each leg'],['Plank',3,'45 s',45,'']]],
     ['Thu - Tempo',[['Easy run',1,'{20} min',0,'warm-up'],['Tempo run',1,'{40} min',0,'at [tempo], rolling terrain'],['Easy run',1,'{15} min',0,'cool-down']]],
     ['Sat - Long',[['Long run',1,'{4.5} h',0,'[long] on race-like terrain; include 3 x 20 min at [race]']]],
     ['Sun - Back-to-back',[['Easy run',1,'{2} h',0,'[easy] on trails, on tired legs']]]
    ]
   }
  }
 ]}
]
/*EVIDENCE
## Shared running evidence (applies to all six events)
- Intensity: elite endurance athletes do about 80% of sessions/time at low intensity (below first threshold, ~2 mmol lactate) and ~20% hard; polarised or pyramidal both work (Seiler 2010 IJSPP; Stoggl and Sperlich 2015 Front Physiol, https://www.frontiersin.org/articles/10.3389/fphys.2015.00295/full). In 119,452 Strava marathoners, >80% of the fastest used a pyramidal distribution; faster groups had a higher share of Zone 1; Z2/Z3 time was stable across levels (Muniz-Pumares et al. 2024, Sports Med 55(4):1023-1035, https://openrepository.aut.ac.nz/items/54cba16f-a942-47e5-9e58-05f63c89cf9f/full). Templates therefore have two quality sessions a week (one for beginners) and everything else easy.
- Mileage jumps: novices progressing weekly distance >30% over 2 weeks had more distance-related injuries than those <10% (Nielsen et al. 2014 JOSPT 44(10):739-47, https://pmc.ncbi.nlm.nih.gov/articles/PMC4060311). Half-marathon runners increasing 20-60% per week had more injuries than <20% (Damsted et al. 2019). The app's 0.6 -> 1.0 load ramp over the plan plus recovery weeks keeps rises well under these thresholds; minWeeks are set so the ramp never has to jump.
- Strength: 2-3 sessions a week of mixed heavy and plyometric work improved running economy ~2-8% in ~20 studies (Blagrove, Howatson, Hayes 2018 Sports Med, https://repository.lboro.ac.uk/articles/journal_contribution/Effects_of_strength_training_on_the_physiological_determinants_of_middle-_and_long-distance_running_performance_a_systematic_review/9619553). A 2023 Sports Med meta-analysis found high-load, plyometric and combined training all may improve economy (https://link.springer.com/article/10.1007/s40279-023-01978-y). Templates use one dedicated strength block a week on an easy day (two for beginners is suggested in "key" but only one is templated, to keep hours realistic); the 2-3/week target is not fully met (deliberate trade-off).
- Strides: widely recommended by coaches (4-8 x 15-30 s at RPE 7-9 with full recovery, after easy runs) for form and economy; no controlled trial found. Treated as coaching consensus (unsourced as trial evidence). Sources: Suunto, COROS coaching articles, Outside.
- Taper: Bosquet et al. 2007 meta-analysis (27 studies): best = ~2 weeks (8-14 days), volume cut 41-60% (exponential), intensity and frequency kept (https://pubmed.ncbi.nlm.nih.gov/17762369/). A 2023 endurance-only meta-analysis supports <=21 days with 41-60% volume cut (https://pubmed.ncbi.nlm.nih.gov/37163550/). Marathon: Smyth and Lawlor 2021, 158,117 Strava runners: strict 3-week taper gave median 5 min 32 s (2.6%) saving vs minimal taper; significantly better than strict 1- and 2-week tapers; strict 4-week not different (https://pmc.ncbi.nlm.nih.gov/articles/PMC8506252). Chosen tapers: 5k/10k/c2s 1 week (short races, modest volume, ~7-10 days fits Bosquet's lower bound; rule tells runners to trim the long run the weekend before), half 2, trail50 2, marathon 3.
- Benchmarks/paces: Jack Daniels VDOT tables (Daniels' Running Formula). Values used (approx., from memory of the published tables; verify against an official VDOT calculator): VDOT 30 = 5k 30:40, 10k 63:46, HM 2:21:04, M 4:49:17; VDOT 32 = 5k ~29:05, 10k ~60:15, HM ~2:13; VDOT 37/38 = 10k ~53:40 / 52:17, HM ~1:58 / 1:56:03, M ~4:05 / 3:59:35; VDOT 40 = 5k 24:08, 10k 50:03, HM 1:51:09, M 3:49:45; VDOT 43 = 10k ~47:00, HM ~1:44; VDOT 45 = 5k 21:50, 10k 45:16, HM 1:40:20, M 3:28:26; VDOT 50 = 5k 19:57, 10k 41:21, HM 1:31:35, M 3:10:49; VDOT 52 = 10k ~40:00; VDOT 55 = 5k 18:22, 10k 38:06, HM 1:24:18, M 2:55:47. Training paces (E, T, I) per bracket are approximations of Daniels' paces for the matching VDOT and should be treated as +/-5 s/km. Many recreational marathoners run slower than their VDOT-equivalent marathon, so marathon "ready" lines ask for slightly faster shorter-race times than strict equivalence (unsourced as a rule; widely observed).
- Long-run caps: Daniels caps the long run at the lesser of ~25-30% of weekly volume or ~150 min; Pfitzinger plans peak at 32-35 km; Hanson caps at 26 km. Our caps: 5k 8-16 km, 10k 11-18 km, c2s 14-18 km, half 16-22 km, marathon 24-34 km (finish bracket ~24 km after x0.85, about 3-3.5 h), trail 3.5-4.5 h. Beginners' long runs exceed 30% of weekly volume because they run only 3-4 days (accepted trade-off, unsourced).
- Missed training: Strava marathon data show >=7-day disruptions late in training cost 5-8% finish time, more for faster runners (Smyth et al., cited in search summary of the Strava marathon series; exact paper not retrieved - treat as indicative).

## 5 km
- Brackets: Finish (run-walk, 3 days, ~2 h/week), Sub-30 (VDOT ~31, 3 runs, 15-25 km), Sub-25 (VDOT ~38-39, 4 runs, 25-35 km), Sub-20 (VDOT 50, 6 runs, 45-60 km). Peak volumes are coaching norms (unsourced as trial data).
- Key sessions: 1 km repeats at ~5 km/VO2max pace (Daniels I pace roughly equals 5 km race pace), 20-25 min tempo at threshold, hills in base for strength.
- au: parkrun (free weekly Saturday 5 km, widely known; specific event counts not verified).

## 10 km
- Brackets: Finish (3 days), Sub-60 (VDOT ~32.5), Sub-50 (VDOT 40), Sub-40 (VDOT 52). Peak volumes 15-22 / 20-28 / 35-45 / 60-75 km (coaching norms, unsourced).
- au: Gold Coast Marathon weekend includes shorter races on the Saturday (official site: event runs Sat 4 - Sun 5 July 2026); Melbourne Marathon Festival 10-11 October 2026 lists a Saturday 10 km (city and race listings, https://whatson.melbourne.vic.gov.au/things-to-do/nike-melbourne-marathon-festival-2026).

## City2Surf
- Course: 14 km, Sydney CBD (Hyde Park/William St start) to Bondi; Heartbreak Hill ~2 km climb starting around km 6. 2026 date: Sunday 9 August (Mark Hughes Foundation listing; nsw.gov.au event page; https://www.runningcalendar.com.au/event/city2surf-sydney/).
- Goal times converted to flat 10 km equivalents with Riegel's formula (T2 = T1 x (14/10)^1.06 ~ x1.43) plus an estimated 1.5-3 min hill cost (hill cost unsourced). Sub-60 ~ 10 km 40:00; Sub-75 ~ 51:00; Sub-90 ~ 61:00.
- Hill repeats every week and hilly long runs are coaching practice for hilly courses (unsourced as trial evidence).

## Half marathon
- Brackets: Finish, Sub-2:15 (VDOT ~32), Sub-2:00 (VDOT ~37), Sub-1:45 (VDOT ~43), Sub-1:30 (VDOT ~51). Peak 20-28 / 25-32 / 38-48 / 48-60 / 65-80 km (coaching norms; Daniels/Pfitzinger half plans in the 50-100 km range for the faster groups; unsourced exact ranges).
- au: Sydney Half Marathon Sunday 3 May 2026 (https://www.nsw.gov.au/visiting-and-exploring-nsw/nsw-events/hoka-runaway-sydney-half-marathon); Gold Coast Half on the July weekend; Melbourne Half on Sunday 11 October 2026 with the marathon.

## Marathon
- Volume: mean 45.1 +/- 26.4 km/week across 119,452 Strava marathoners in the 16 weeks pre-race; the 2:00-2:30 group ran >3x the volume of slow groups; strong negative correlations between marathon time and volume (R^2 >= 0.90) (Muniz-Pumares et al. 2024). Exact km/week per finish-time band not retrieved; bracket peaks (38-45 / 45-55 / 55-70 / 70-85 / 90-110 km) follow Pfitzinger/Hanson plan ranges (coaching norms, unsourced as data).
- Taper 3 weeks per Smyth and Lawlor 2021 (see shared section).
- Fuelling: 30-60 g carbohydrate/hour is a conservative common recommendation (Jeukendrup and ACSM guidance often quoted as 30-60 g/h, up to 90 g/h with multiple transportable carbs) - unsourced here, not fetched.
- au: Gold Coast Marathon Sunday 5 July 2026 (Time Out; goldcoastmarathon.com.au); Sydney Marathon Sunday 30 August 2026 (Greater Sydney Parklands event page) - World Marathon Major status since 2025 is from general knowledge (unsourced in this run); Melbourne Marathon Sunday 11 October 2026 (City of Melbourne listing).

## 50 km trail ultra
- No peer-reviewed weekly-volume targets found for 50 km trail. Plan volumes taken from coaching plans: TrainingPeaks intermediate 50 km plan peaks ~9.2 h/week with a 4 h long run and 1.5 h back-to-backs; competitive plan ~11.2 h/week with 4.5 h long run and 2 h back-to-back (https://www.trainingpeaks.com/training-plans/running/trail/tp-680370/16-week-50k-trail-running-training-plan-intermediate-back-to-back-long-runs). Long runs no longer than ~marathon distance/4-5 h; back-to-backs give similar stimulus with less risk (Outside 50-mile plan; marathonhandbook; COROS). Volume and consistency over single long runs (trainright.com, coaching opinion).
- Fuelling: ISSN position stand on ultra-marathon nutrition (Tiller et al. 2019 JISSN) - figures (150-400 kcal/h; ~30-50 g carbohydrate/h) quoted from memory, not fetched in this run; verify.
- Benchmarks for trail brackets (road half/marathon times) are unsourced estimates.
- Taper: 2 weeks (Bosquet 2007; coaching consensus for 50 km).
- au: Ultra-Trail Australia, Blue Mountains, 14-17 May 2026 with the 50 km on Saturday 16 May 2026; UTA50 2027 on Saturday 15 May (https://uta.utmb.world/races/UTA50; https://utmb.world/news/UTA-2026).

## Exercise library
Easy run | Cardio | Run at a relaxed, conversational pace with soft, quick steps. | Easy bike; Elliptical; Brisk incline walk
Long run | Cardio | Run steadily at easy effort for the set distance or time, fuelling on runs over 90 minutes. | Long hike; Long easy bike; Run-walk
Tempo run | Cardio | Run at a comfortably hard, controlled effort you could hold for about an hour, speaking only in short phrases. | Cruise intervals; Threshold bike; Tempo on a treadmill
Intervals | Cardio | Run each rep hard but evenly, recovering with an easy jog so every rep is the same pace. | Hill repeats; Fartlek; Rowing intervals
Hill repeats | Cardio | Run uphill strongly with short steps, tall posture and driving arms, then jog or walk back down. | Treadmill incline repeats; Stair repeats; Intervals
Strides | Cardio | Accelerate smoothly to near-fast running for 15-30 seconds, stay relaxed, then walk back to full recovery. | Short hill sprints; A-skips; Fast feet drill
Run-walk | Cardio | Alternate easy running and brisk walking for the set time, lengthening the running parts as fitness grows. | Brisk walk; Easy bike; Elliptical
Race-pace run | Cardio | Run steadily at your goal race pace, practising rhythm, breathing and fuelling. | Tempo run; Steady run; Race-pace bike
Power hike | Cardio | Walk steep climbs fast with short steps, hands on knees or using poles. | Incline treadmill walk; Stair climber; Step-ups
Bodyweight squat | Quads | Sit hips back and down until thighs are about parallel, knees tracking over toes, then stand tall. | Goblet squat; Box squat; Leg press
Glute bridge | Glutes | Lie on your back, feet flat, and drive hips up until your body forms a straight line, squeezing the glutes. | Hip thrust; Single-leg glute bridge; Cable pull-through
Single-leg calf raise | Calves | On one foot on a step, lower the heel slowly below the step then rise fully onto the toes. | Double-leg calf raise; Seated calf raise; Skipping
Plank | Core | Hold a straight line from head to heels on forearms and toes, bracing the abs and glutes. | Side plank; Dead bug; Bird dog
Back squat | Quads | With the bar on your upper back, brace and squat to at least parallel, then drive up keeping the chest tall. | Goblet squat; Front squat; Leg press
Romanian deadlift | Hamstrings | With soft knees, hinge at the hips sliding the weight down the thighs until you feel the hamstrings stretch, then stand. | Single-leg RDL; Kettlebell deadlift; Good morning
Split squat | Quads | In a long split stance, lower the back knee towards the floor keeping the torso upright, then push up through the front foot. | Bulgarian split squat; Reverse lunge; Step-ups
Pogo jumps | Power | Bounce on the balls of your feet with stiff ankles and minimal knee bend, keeping ground contacts short. | Skipping; Ankle hops; Box jumps
Step-ups | Glutes | Step onto a knee-height box driving through the front heel, stand tall, then lower slowly under control. | Split squat; Walking lunges; Stair climbs
*/
