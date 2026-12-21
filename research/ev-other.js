[
// =====================================================================
// FIRST POWERLIFTING MEET
// =====================================================================
{id:'plmeet',
 name:'Powerlifting meet',
 cat:'Strength',
 dist:'Squat, bench, deadlift: 3 attempts each',
 sum:'A full-power meet under IPF-style rules (Powerlifting Australia): three attempts each at squat, bench press and deadlift, best of each added to your total. This plan builds strength, drills the competition commands, then peaks and tapers you so you hit your best total on the day.',
 au:'Powerlifting Australia (the IPF affiliate) runs novice, state and open meets year-round in every state; check its calendar for one near you.',
 why:[
  'Elite lifters at the IPF Classic Worlds opened at about 91% of their planned third attempt, then jumped about 5% and about 3% (Travis et al. 2021, elite classic attempt selection, dc.etsu.edu/etsu-works/9651).',
  'Conservative openers are favoured by coaches, but no study has yet shown the best attempt strategy, so this plan picks an opener you could triple in training (Howells et al. 2022, BMC Sports Sci Med Rehabil).',
  'Elite raw powerlifters taper for roughly 2 to 3 weeks: they cut training volume sharply, keep the weight heavy and do their last heavy session about a week out (Pritchard et al. 2016, J Strength Cond Res; figures recalled from the abstract, see evidence).',
  'A two-week taper that keeps intensity high and cuts volume steeply came out best in a later trial comparing taper models (reported in PMC9206735).',
  'Novices gain strength fast on simple progressive overload with 2 to 3 sessions per lift each week (NSCA Essentials of Strength Training and Conditioning, resistance training progression).'
 ],
 rules:[
  'Lift to competition standard every rep: squat below parallel (hip crease below the top of the knee), pause bench on the chest, lock out deadlifts fully.',
  'Practise the commands on top sets from week one: "Squat" and "Rack"; "Start", "Press", "Rack"; "Down" at deadlift lockout.',
  'Leave 1 to 3 reps in the tank on most sets (RPE 7 to 9). Miss very few reps in training.',
  'Pick an opener you could do for a clean triple on a bad day, about 90% of your best. Your second should be a solid single, your third a small PR.',
  'Do no heavy deadlifts in the last 10 days and no heavy squats or benches in the last 5 to 7 days.',
  'Enter the weight class you already sit in. For a first meet, do not cut weight.'
 ],
 taper:2,
 minWeeks:8,
 race:['Meet day: squat, bench, deadlift','3 attempts per lift','Open at [open], aim for [top] on your thirds'],
 tpl:{
  base:[
   ['Mon - Squat and bench',[
     ['Back squat',4,'6',180,'RPE 7, competition depth'],
     ['Bench press',4,'6',150,'RPE 7, paused on the chest'],
     ['Romanian deadlift',3,'8',120,'RPE 7'],
     ['Dumbbell row',3,'10',90,'Moderate']
   ]],
   ['Wed - Deadlift and bench',[
     ['Deadlift',4,'5',180,'RPE 7, competition stance'],
     ['Close-grip bench press',3,'8',120,'RPE 7'],
     ['Bulgarian split squat',3,'8',90,'Each leg, moderate'],
     ['Plank',3,'{45} s',60,'Brace hard']
   ]],
   ['Fri - Squat and bench volume',[
     ['Pause squat',3,'5',180,'RPE 7, 2 s pause'],
     ['Bench press',5,'5',150,'RPE 7-8, paused'],
     ['Lat pulldown',3,'10',90,'Moderate'],
     ['Hip thrust',3,'10',90,'Moderate']
   ]],
   ['Sat - Light pull and accessories',[
     ['Deadlift',3,'3',150,'RPE 6, speed and position'],
     ['Overhead press',3,'8',120,'RPE 7'],
     ['Back extension',3,'12',60,'Bodyweight or light plate'],
     ['Easy cardio',1,'{20} min',0,'Bike or walk, easy']
   ]]
  ],
  build:[
   ['Mon - Heavy squat and bench',[
     ['Back squat',1,'1',240,'Top single RPE 8 with commands'],
     ['Back squat',3,'3',180,'About 85-88%, RPE 8'],
     ['Bench press',1,'1',240,'Top single RPE 8 with commands'],
     ['Bench press',3,'3',180,'About 85%, RPE 8'],
     ['Dumbbell row',3,'8',90,'Moderate']
   ]],
   ['Wed - Heavy deadlift',[
     ['Deadlift',1,'1',300,'Top single RPE 8 with "Down" command'],
     ['Deadlift',2,'3',180,'About 85%, RPE 8'],
     ['Close-grip bench press',3,'5',150,'RPE 7'],
     ['Plank',3,'{45} s',60,'Brace hard']
   ]],
   ['Fri - Squat and bench volume',[
     ['Back squat',3,'4',180,'About 78-80%, RPE 7'],
     ['Bench press',4,'4',150,'About 80%, paused'],
     ['Lat pulldown',3,'10',90,'Moderate']
   ]],
   ['Sat - Light deadlift and attempts practice',[
     ['Deadlift',3,'2',150,'About 75%, fast'],
     ['Bench press',3,'2',150,'About 80%, full commands'],
     ['Back extension',3,'10',60,'Light']
   ]]
  ]
 },
 brackets:[
  {id:'first', name:'First meet (novice)', level:'Beginner',
   prep:[10,12],
   ready:"You're ready for this bracket if you've lifted for 6 months or more and can squat, bench and deadlift with good form to competition depth.",
   peak:'3 sessions a week, about 3-4 hours',
   key:['Learn competition depth, the bench pause and all commands','Simple sets of 5 building week to week','Heavy singles only in the last 4 weeks'],
   bench:['Total of about 3 to 4 times bodyweight','Any squat, bench and deadlift you can do to standard'],
   paces:{open:'a weight you can triple, about 90% of your best',top:'a small PR or a clean 5 kg over your opener'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Squat and bench',[
       ['Back squat',4,'5',180,'RPE 7, competition depth'],
       ['Bench press',4,'5',150,'RPE 7, paused on the chest'],
       ['Dumbbell row',3,'10',90,'Moderate'],
       ['Plank',3,'{40} s',60,'Brace hard']
     ]],
     ['Wed - Deadlift and press',[
       ['Deadlift',3,'5',180,'RPE 7'],
       ['Overhead press',3,'8',120,'RPE 7'],
       ['Goblet squat',3,'10',90,'Moderate'],
       ['Lat pulldown',3,'10',90,'Moderate']
     ]],
     ['Fri - Squat, bench, pull',[
       ['Back squat',3,'5',180,'RPE 7-8'],
       ['Bench press',5,'5',150,'RPE 7-8, paused'],
       ['Romanian deadlift',3,'8',120,'RPE 7']
     ]]
    ],
    build:[
     ['Mon - Heavy squat and bench',[
       ['Back squat',1,'1',240,'Top single RPE 8 with commands'],
       ['Back squat',3,'3',180,'About 85%'],
       ['Bench press',1,'1',240,'Top single RPE 8 with commands'],
       ['Bench press',3,'3',180,'About 85%, paused']
     ]],
     ['Wed - Deadlift',[
       ['Deadlift',1,'1',300,'Top single RPE 8 with "Down" command'],
       ['Deadlift',2,'3',180,'About 82-85%'],
       ['Dumbbell row',3,'8',90,'Moderate']
     ]],
     ['Fri - Squat and bench practice',[
       ['Back squat',3,'3',180,'About 78%, full commands'],
       ['Bench press',4,'3',150,'About 80%, full commands'],
       ['Plank',3,'{40} s',60,'Brace hard']
     ]]
    ]
   }
  },
  {id:'inter', name:'Intermediate (total about 5x bodyweight)', level:'Intermediate',
   prep:[12,16],
   ready:"You're ready for this bracket if you've competed or trained seriously for 2 years or more and your gym total is around 4.5 to 5 times bodyweight.",
   peak:'4 sessions a week, about 5-6 hours',
   key:['Heavy top singles at RPE 8 each week in the build','Back-off triples at 85%','Last heavy deadlift 10 days out'],
   bench:['Total about 5x bodyweight (e.g. 400 kg at 80 kg)','Squat about 1.75x, bench 1.2x, deadlift 2.1x bodyweight (unsourced rule of thumb)'],
   paces:{open:'about 90-92% of your best, a weight you can triple',top:'98-102% of your best gym single'},
   x:1.0
  },
  {id:'adv', name:'Advanced (state or national total)', level:'Advanced',
   prep:[14,16],
   ready:"You're ready for this bracket if you've done several meets and your total is above about 6 times bodyweight.",
   peak:'4-5 sessions a week, about 6-8 hours',
   key:['Block periodisation: volume block, strength block, peak','Top singles and doubles at RPE 8-9','Attempts planned with a coach or handler'],
   bench:['Total above about 6x bodyweight','Previous meet total you want to beat by 2-5%'],
   paces:{open:'about 91% of your planned third',top:'a planned 2-5% meet PR'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Squat and bench',[
       ['Back squat',5,'5',180,'RPE 7-8'],
       ['Bench press',5,'5',150,'RPE 7-8, paused'],
       ['Dumbbell row',4,'10',90,'Moderate']
     ]],
     ['Tue - Deadlift',[
       ['Deadlift',4,'4',210,'RPE 7-8'],
       ['Front squat',3,'6',150,'RPE 7'],
       ['Plank',3,'{60} s',60,'Brace hard']
     ]],
     ['Thu - Bench volume',[
       ['Bench press',4,'8',120,'RPE 7'],
       ['Overhead press',3,'8',120,'RPE 7'],
       ['Lat pulldown',4,'10',90,'Moderate']
     ]],
     ['Fri - Squat variation',[
       ['Pause squat',4,'4',180,'RPE 7, 2 s pause'],
       ['Close-grip bench press',3,'6',120,'RPE 7'],
       ['Hip thrust',3,'10',90,'Moderate']
     ]],
     ['Sat - Deadlift variation',[
       ['Deficit deadlift',3,'5',180,'RPE 7'],
       ['Romanian deadlift',3,'8',120,'RPE 7'],
       ['Back extension',3,'12',60,'Light']
     ]]
    ],
    build:[
     ['Mon - Heavy squat and bench',[
       ['Back squat',1,'1',300,'Top single RPE 8-9 with commands'],
       ['Back squat',3,'2',210,'About 88%'],
       ['Bench press',1,'1',240,'Top single RPE 8-9 with commands'],
       ['Bench press',3,'3',180,'About 86%']
     ]],
     ['Tue - Heavy deadlift',[
       ['Deadlift',1,'1',300,'Top single RPE 8-9 with "Down" command'],
       ['Deadlift',2,'2',210,'About 87%'],
       ['Plank',3,'{60} s',60,'Brace hard']
     ]],
     ['Thu - Bench',[
       ['Bench press',4,'4',150,'About 80%, paused'],
       ['Lat pulldown',3,'10',90,'Moderate']
     ]],
     ['Fri - Squat practice',[
       ['Back squat',3,'3',180,'About 80%, full commands'],
       ['Close-grip bench press',3,'5',120,'RPE 7']
     ]],
     ['Sat - Light pull',[
       ['Deadlift',3,'2',150,'About 75%, fast'],
       ['Back extension',3,'10',60,'Light']
     ]]
    ]
   }
  }
 ]},

// =====================================================================
// FIGHT CAMP (AMATEUR BOXING OR BJJ)
// =====================================================================
{id:'fight',
 name:'Fight camp',
 cat:'Combat',
 dist:'3 x 3 min rounds (boxing) or 5-6 min matches (BJJ)',
 sum:'Strength and conditioning for an amateur boxing bout or a BJJ competition, built around your coach\'s skill and sparring sessions. It builds an aerobic base, then sharpens round-length conditioning and power, and backs off in fight week.',
 au:'',
 why:[
  'Senior amateur boxing is now 3 rounds of 3 minutes with 1 minute of rest (Chaabene et al. 2015, amateur boxing review, PMC3863921 and related).',
  'Amateur boxing relies on both the aerobic and anaerobic systems, so the plan builds an aerobic base first and adds round-length intervals later (Chaabene et al., Sports Med review of amateur boxing physiology).',
  'IBJJF adult matches run 5 minutes at white belt and 6 minutes at blue belt, longer at higher belts (several BJJ guides; official rulebook table not read, see evidence).',
  'The ISSN position stand warns that rapid weight cuts can impair performance and health, keep protein at 1.2-2.0 g/kg and carbohydrate at 3-4 g/kg or more, and says any acute water cut should be small and supervised (Ricci et al. 2025, JISSN, PMC11894756).',
  'Senior international amateur boxers lost about 7% of body mass in the 3 weeks before a contest, and the authors warn this can hurt performance (Morton et al. 2010, Int J Sport Nutr Exerc Metab, PMC search result).'
 ],
 rules:[
  'Your coach\'s skill and sparring sessions come first. These sessions fit around them; drop one if you are sore or sparring was hard.',
  'Put hard conditioning on the same day as hard sparring, or the day after a light skill day, never the day before sparring.',
  'Keep strength work short: 2 to 4 heavy sets, no grinding to failure.',
  'Fight at or near your walk-around weight. For a first bout or comp, do not water-cut; follow your coach and a qualified dietitian if you must make weight.',
  'In fight week, keep moving but cut volume by about half and do no hard sparring in the last 5 to 7 days.',
  'Head knocks: stop and see a doctor after any concussion symptoms. Do not spar until cleared.'
 ],
 taper:1,
 minWeeks:6,
 race:['Fight day','[sport]','Warm up 15-20 min with your coach and follow your weigh-in and refuel plan'],
 tpl:{
  base:[
   ['Mon - Strength A',[
     ['Trap bar deadlift',4,'5',150,'RPE 7'],
     ['Bench press',3,'6',120,'RPE 7'],
     ['Pull-ups',3,'6-8',90,'Bodyweight'],
     ['Pallof press',3,'10',60,'Each side'],
     ['Neck bridge',2,'10',60,'Light, controlled']
   ]],
   ['Tue - Aerobic base',[
     ['Easy run',1,'{30} min',0,'[z2]']
   ]],
   ['Thu - Strength B',[
     ['Front squat',4,'5',150,'RPE 7'],
     ['Landmine press',3,'8',90,'Each arm'],
     ['Dumbbell row',3,'10',90,'Moderate'],
     ['Farmers carry',3,'{30} m',60,'Heavy, tall posture']
   ]],
   ['Sat - Long aerobic',[
     ['Easy run',1,'{45} min',0,'[z2], or bike']
   ]]
  ],
  build:[
   ['Mon - Power and strength',[
     ['Med ball rotational throw',4,'5',60,'Each side, maximal'],
     ['Box jump',3,'4',60,'Step down'],
     ['Trap bar deadlift',3,'3',180,'RPE 8, fast'],
     ['Pull-ups',3,'5',90,'Bodyweight or light load'],
     ['Neck bridge',2,'10',60,'Light, controlled']
   ]],
   ['Tue - Round intervals',[
     ['Intervals',1,'{4} x [rnd]',0,'[hard], [rest] easy between; bike, run or bag']
   ]],
   ['Thu - Aerobic flush',[
     ['Easy run',1,'{30} min',0,'[z2]']
   ]],
   ['Sat - Repeat sprints and strength',[
     ['Sprint intervals',1,'{8} x 15 s',0,'All-out, 45 s easy between'],
     ['Front squat',3,'3',150,'RPE 7-8'],
     ['Farmers carry',3,'{30} m',60,'Heavy']
   ]]
  ]
 },
 brackets:[
  {id:'firstbox', name:'First amateur boxing bout', level:'Beginner',
   prep:[8,10],
   ready:"You're ready for this bracket if your coach has cleared you to fight, you've sparred regularly for a few months and can run 5 km without stopping.",
   peak:'2-3 sessions a week with your coach\'s sessions, about 2-3 extra hours',
   key:['Aerobic base of 30-45 min easy','Round intervals of 3 min on, 1 min off','Two short strength sessions a week'],
   bench:['5 km run in under about 28 min','5 x 3 min hard rounds on the bag with 1 min rest'],
   paces:{sport:'3 x 3 min rounds',rnd:'3 min',rest:'1 min',hard:'fight pace, RPE 8-9',z2:'conversational, nose-breathing pace'},
   x:0.85,
   tpl:{
    base:[
     ['Mon - Strength A',[
       ['Trap bar deadlift',3,'5',150,'RPE 7'],
       ['Push-ups',3,'10-15',60,'Strict'],
       ['Pull-ups',3,'5-8',90,'Band-assisted if needed'],
       ['Plank',3,'{40} s',60,'Brace hard']
     ]],
     ['Wed - Aerobic base',[
       ['Easy run',1,'{30} min',0,'[z2]']
     ]],
     ['Fri - Strength B',[
       ['Goblet squat',3,'8',90,'Moderate'],
       ['Dumbbell row',3,'10',90,'Moderate'],
       ['Farmers carry',3,'{30} m',60,'Moderate'],
       ['Pallof press',3,'10',60,'Each side']
     ]]
    ],
    build:[
     ['Mon - Power and strength',[
       ['Med ball rotational throw',3,'5',60,'Each side, maximal'],
       ['Trap bar deadlift',3,'4',150,'RPE 7-8'],
       ['Pull-ups',3,'5',90,'Band-assisted if needed']
     ]],
     ['Wed - Round intervals',[
       ['Intervals',1,'{5} x [rnd]',0,'[hard], [rest] easy between; bike, run or bag']
     ]],
     ['Fri - Aerobic and core',[
       ['Easy run',1,'{30} min',0,'[z2]'],
       ['Plank',3,'{45} s',60,'Brace hard']
     ]]
    ]
   }
  },
  {id:'firstbjj', name:'First BJJ competition', level:'Beginner',
   prep:[6,8],
   ready:"You're ready for this bracket if you've trained BJJ for 6 months or more, roll several rounds a week and your coach is happy for you to compete.",
   peak:'2-3 sessions a week with your coach\'s classes, about 2-3 extra hours',
   key:['Grip and pulling strength','Match-length intervals of 5-6 min','Neck and trunk strength for scrambles'],
   bench:['5 x 6 min hard rolls with 1 min rest','6 strict pull-ups'],
   paces:{sport:'Matches of 5-6 min',rnd:'5 min',rest:'1-2 min',hard:'match pace, RPE 8',z2:'conversational, nose-breathing pace'},
   x:0.85,
   tpl:{
    base:[
     ['Mon - Strength A',[
       ['Trap bar deadlift',3,'5',150,'RPE 7'],
       ['Pull-ups',3,'5-8',90,'Band-assisted if needed'],
       ['Towel hang',3,'{20} s',60,'Gi or towel grip'],
       ['Neck bridge',2,'10',60,'Light, controlled']
     ]],
     ['Wed - Aerobic base',[
       ['Bike',1,'{30} min',0,'[z2]']
     ]],
     ['Fri - Strength B',[
       ['Goblet squat',3,'8',90,'Moderate'],
       ['Dumbbell row',3,'10',90,'Moderate'],
       ['Farmers carry',3,'{30} m',60,'Heavy'],
       ['Pallof press',3,'10',60,'Each side']
     ]]
    ],
    build:[
     ['Mon - Strength and grip',[
       ['Trap bar deadlift',3,'4',150,'RPE 7-8'],
       ['Pull-ups',3,'5',90,'Towel grip if you can'],
       ['Towel hang',3,'{30} s',60,'Gi or towel grip'],
       ['Neck bridge',2,'10',60,'Light, controlled']
     ]],
     ['Wed - Match intervals',[
       ['Intervals',1,'{4} x [rnd]',0,'[hard], [rest] easy between; bike, rower or hard rolls']
     ]],
     ['Fri - Aerobic and carries',[
       ['Bike',1,'{30} min',0,'[z2]'],
       ['Farmers carry',3,'{30} m',60,'Heavy']
     ]]
    ]
   }
  },
  {id:'expbox', name:'Experienced amateur boxer', level:'Intermediate',
   prep:[8,10],
   ready:"You're ready for this bracket if you've had several amateur bouts and train with your coach 4 or more times a week.",
   peak:'3-4 sessions a week with your coach\'s sessions, about 3-4 extra hours',
   key:['Rotational power and med ball throws','Round intervals above fight pace','Repeat sprints for the third round'],
   bench:['5 km run in under about 23 min','6 x 3 min hard rounds with 1 min rest'],
   paces:{sport:'3 x 3 min rounds',rnd:'3 min',rest:'1 min',hard:'fight pace, RPE 8-9',z2:'conversational, nose-breathing pace'},
   x:1.0
  },
  {id:'expbjj', name:'Experienced BJJ competitor', level:'Intermediate',
   prep:[8,10],
   ready:"You're ready for this bracket if you're blue belt or above, have competed before and train 4 or more times a week.",
   peak:'3-4 sessions a week with your coach\'s classes, about 3-4 extra hours',
   key:['Heavy pulling and grip work','Match-length intervals of 6 min','Repeat sprints for scrambles'],
   bench:['6 x 6 min hard rolls with 1 min rest','10 strict pull-ups'],
   paces:{sport:'Matches of 6 min or longer',rnd:'6 min',rest:'1-2 min',hard:'match pace, RPE 8',z2:'conversational, nose-breathing pace'},
   x:1.0
  }
 ]},

// =====================================================================
// ADF AND POLICE FITNESS TESTS
// =====================================================================
{id:'adf',
 name:'ADF or police fitness test',
 cat:'Tests',
 dist:'Beep test, push-ups, sit-ups (police: plus agility, grip, plank)',
 sum:'Prepare for the ADF Pre-entry Fitness Assessment or a state police recruit fitness test. The plan builds your aerobic engine for the beep test, adds push-up and sit-up practice to standard, and tapers so you pass with room to spare.',
 au:'ADF PFA standards are listed on adfcareers.gov.au (the defencejobs.gov.au address now redirects there). NSW Police lists its standards on police.nsw.gov.au.',
 why:[
  'Army general entry combat and officer roles need 45 sit-ups (feet held), 15 push-ups (male) or 8 (female) and beep test level 7.5 (ADF Careers fitness page, adfcareers.gov.au/fitness, checked Dec 2026).',
  'Army combat support roles need 20 sit-ups, 8 push-ups (male) or 4 (female) and level 6.1; Air Force general roles need 20 sit-ups and level 6.1 (male) or 5.1 (female) (ADF Careers fitness page).',
  'Navy no longer requires a PFA except for Clearance Diver and Physical Training Instructor roles (ADF Careers fitness page).',
  'Army Special Forces need 60 sit-ups, 40 push-ups, level 10.1 and 6 pull-ups (ADF Careers fitness page).',
  'NSW Police applicants need beep test level 7.1, 25 push-ups, a 90 s prone bridge, 30 kg handgrip each hand, a 30 cm vertical jump and the Illinois agility run in 20 s or less (NSW Police pre-screening questionnaire PDF, police.nsw.gov.au).',
  'Training to beat the standard by about 20-30% gives a buffer for test-day nerves and strict judging (unsourced coaching rule).'
 ],
 rules:[
  'Check your exact role\'s standard with Defence Force Recruiting (13 19 02) or your state police recruiting team before you start; standards change.',
  'Do every push-up and sit-up to the test standard: push-up with upper arm parallel to the floor at the bottom, sit-ups with feet held.',
  'Practise the real beep test (20 m shuttles with the audio) once every 2 weeks; it is as much pacing and turning as fitness.',
  'Keep most running easy; one interval session and one tempo or shuttle session a week do the sharpening.',
  'Do push-ups little and often: several submaximal sets most days beats one all-out set.',
  'Rest the last 2 days before the test. Arrive fed, hydrated and warmed up.'
 ],
 taper:1,
 minWeeks:6,
 race:['Test day: fitness assessment','[tgt]','Warm up 10 min, pace the early beep levels and stop sit-ups and push-ups only when the assessor says'],
 tpl:{
  base:[
   ['Mon - Strength and push-ups',[
     ['Push-ups',4,'[pu]',90,'Strict, to test standard'],
     ['Sit-ups',4,'[su]',60,'Feet held'],
     ['Goblet squat',3,'10',90,'Moderate'],
     ['Dumbbell row',3,'10',90,'Moderate'],
     ['Plank',3,'{45} s',60,'Brace hard']
   ]],
   ['Tue - Intervals',[
     ['Intervals',1,'{6} x 400 m',0,'[int], 90 s walk or jog between']
   ]],
   ['Thu - Easy run and core',[
     ['Easy run',1,'{30} min',0,'[easy]'],
     ['Push-ups',3,'[pu]',60,'Strict']
   ]],
   ['Sat - Long run',[
     ['Long run',1,'{45} min',0,'[easy]']
   ]]
  ],
  build:[
   ['Mon - Strength and push-ups',[
     ['Push-ups',5,'[pu]',90,'Strict, to test standard'],
     ['Sit-ups',5,'[su]',60,'Feet held'],
     ['Back squat',3,'6',120,'RPE 7'],
     ['Pull-ups',3,'[pull]',90,'Strict'],
     ['Plank',3,'{60} s',60,'Brace hard']
   ]],
   ['Tue - Shuttle intervals',[
     ['Shuttle runs',1,'{8} x 1 min',0,'20 m shuttles at about one level above your target, 1 min rest']
   ]],
   ['Thu - Easy run and push-ups',[
     ['Easy run',1,'{30} min',0,'[easy]'],
     ['Push-ups',3,'[pu]',60,'Strict']
   ]],
   ['Sat - Tempo and test practice',[
     ['Tempo run',1,'{20} min',0,'[tempo]'],
     ['Beep test',1,'1 attempt',0,'Every 2nd week instead of the tempo run; aim for [beep]']
   ]]
  ]
 },
 brackets:[
  {id:'adfgen', name:'ADF general entry (combat support, Air Force)', level:'Beginner',
   prep:[6,10],
   ready:"You're ready for this bracket if you can jog 20 minutes without stopping and do a few push-ups and sit-ups.",
   peak:'4 sessions a week, about 3-4 hours',
   key:['Beep test above level 6.1','8 or more strict push-ups (male) or 4 (female), if your role tests them','20 or more sit-ups with feet held'],
   bench:['Beep test 7 or above','12 push-ups and 30 sit-ups in practice (20-30% buffer, unsourced)'],
   paces:{tgt:'20 sit-ups, 8 push-ups (male) or 4 (female), beep test 6.1 (Air Force female 5.1)',pu:'6-10',su:'15-20',pull:'3-5 (band-assisted)',easy:'6:30-7:15/km',int:'5:30/km',tempo:'6:00/km',beep:'level 7 or above'},
   x:0.85
  },
  {id:'adfcbt', name:'ADF combat roles and officer entry', level:'Intermediate',
   prep:[8,12],
   ready:"You're ready for this bracket if you can run 5 km in about 30 minutes and do 10 push-ups and 30 sit-ups.",
   peak:'4 sessions a week, about 4-5 hours',
   key:['Beep test above level 7.5','15 or more strict push-ups (male) or 8 (female)','45 or more sit-ups with feet held'],
   bench:['5 km in about 25 min','Beep test 8.5 to 9 in practice','20 push-ups and 55 sit-ups in practice (buffer, unsourced)'],
   paces:{tgt:'45 sit-ups, 15 push-ups (male) or 8 (female), beep test 7.5',pu:'10-15',su:'25-35',pull:'4-6',easy:'5:45-6:30/km',int:'4:50/km',tempo:'5:20/km',beep:'level 8.5 or above'},
   x:1.0
  },
  {id:'adfsf', name:'ADF Special Forces', level:'Advanced',
   prep:[16,24],
   ready:"You're ready for this bracket if you already pass the combat standard easily, run 5 km in about 22 minutes and do 8 strict pull-ups.",
   peak:'5 sessions a week, about 6-7 hours (selection prep also needs pack marching, not covered here)',
   key:['Beep test above level 10.1','40 push-ups, 60 sit-ups and 6 strict pull-ups','Higher running volume'],
   bench:['5 km in under 20 min','Beep test 11 in practice','50 push-ups, 70 sit-ups and 10 pull-ups in practice (buffer, unsourced)'],
   paces:{tgt:'60 sit-ups, 40 push-ups, 6 pull-ups, beep test 10.1',pu:'20-30',su:'40-50',pull:'6-10',easy:'5:00-5:40/km',int:'3:55/km',tempo:'4:20/km',beep:'level 11 or above'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Strength and push-ups',[
       ['Push-ups',5,'[pu]',90,'Strict'],
       ['Sit-ups',5,'[su]',60,'Feet held'],
       ['Back squat',4,'5',150,'RPE 7'],
       ['Pull-ups',5,'[pull]',90,'Strict, full hang']
     ]],
     ['Tue - Easy run',[
       ['Easy run',1,'{40} min',0,'[easy]']
     ]],
     ['Wed - Intervals',[
       ['Intervals',1,'{8} x 400 m',0,'[int], 75 s jog between']
     ]],
     ['Thu - Strength and core',[
       ['Deadlift',3,'5',150,'RPE 7'],
       ['Push-ups',4,'[pu]',60,'Strict'],
       ['Pull-ups',4,'[pull]',90,'Strict'],
       ['Plank',3,'{60} s',60,'Brace hard']
     ]],
     ['Sat - Long run',[
       ['Long run',1,'{70} min',0,'[easy]']
     ]]
    ],
    build:[
     ['Mon - Strength and push-ups',[
       ['Push-ups',6,'[pu]',90,'Strict'],
       ['Sit-ups',6,'[su]',60,'Feet held'],
       ['Back squat',3,'4',150,'RPE 8'],
       ['Pull-ups',5,'[pull]',90,'Strict, full hang']
     ]],
     ['Tue - Easy run',[
       ['Easy run',1,'{40} min',0,'[easy]']
     ]],
     ['Wed - Shuttle intervals',[
       ['Shuttle runs',1,'{10} x 1 min',0,'20 m shuttles at level 11-12 pace, 1 min rest']
     ]],
     ['Thu - Strength and core',[
       ['Push-ups',4,'[pu]',60,'Strict'],
       ['Pull-ups',4,'[pull]',90,'Strict'],
       ['Plank',3,'{60} s',60,'Brace hard']
     ]],
     ['Sat - Tempo and test practice',[
       ['Tempo run',1,'{30} min',0,'[tempo]'],
       ['Beep test',1,'1 attempt',0,'Every 2nd week instead of the tempo run; aim for [beep]']
     ]]
    ]
   }
  },
  {id:'police', name:'Police recruit test (NSW standard)', level:'Intermediate',
   prep:[8,12],
   ready:"You're ready for this bracket if you can jog 20 minutes without stopping and do 10 push-ups.",
   peak:'4 sessions a week, about 4 hours',
   key:['Beep test above level 7.1','25 push-ups and a 90 s plank','Agility, jump and grip practice'],
   bench:['Beep test 8 or above in practice','30 push-ups and a 2 min plank in practice (buffer, unsourced)','Illinois agility under 19 s'],
   paces:{tgt:'Beep test 7.1, 25 push-ups, 90 s prone bridge, 30 kg grip each hand, 30 cm jump, Illinois agility 20 s or less',pu:'10-15',su:'15-20',pull:'3-6',easy:'6:00-6:45/km',int:'5:00/km',tempo:'5:35/km',beep:'level 8 or above'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Strength and push-ups',[
       ['Push-ups',4,'[pu]',90,'Strict, upper arm parallel at the bottom'],
       ['Plank',3,'{60} s',60,'Prone bridge, test position'],
       ['Goblet squat',3,'10',90,'Moderate'],
       ['Farmers carry',3,'{30} m',60,'Heavy, for grip']
     ]],
     ['Tue - Intervals',[
       ['Intervals',1,'{6} x 400 m',0,'[int], 90 s walk or jog between']
     ]],
     ['Thu - Easy run and jumps',[
       ['Easy run',1,'{30} min',0,'[easy]'],
       ['Box jump',3,'5',60,'Step down']
     ]],
     ['Sat - Long run',[
       ['Long run',1,'{45} min',0,'[easy]']
     ]]
    ],
    build:[
     ['Mon - Strength and push-ups',[
       ['Push-ups',5,'[pu]',90,'Strict, upper arm parallel at the bottom'],
       ['Plank',3,'{90} s',60,'Prone bridge, test position'],
       ['Back squat',3,'6',120,'RPE 7'],
       ['Dead hang',3,'{30} s',60,'For grip']
     ]],
     ['Tue - Shuttle intervals',[
       ['Shuttle runs',1,'{8} x 1 min',0,'20 m shuttles at about level 8 pace, 1 min rest']
     ]],
     ['Thu - Agility and jumps',[
       ['Illinois agility run',4,'1',120,'Full effort, time each run'],
       ['Box jump',3,'4',60,'Step down'],
       ['Easy run',1,'{20} min',0,'[easy]']
     ]],
     ['Sat - Tempo and test practice',[
       ['Tempo run',1,'{20} min',0,'[tempo]'],
       ['Beep test',1,'1 attempt',0,'Every 2nd week instead of the tempo run; aim for [beep]']
     ]]
    ]
   }
  }
 ]}
]
/*EVIDENCE
## Powerlifting meet (plmeet)
- Attempt selection: Travis, Zourdos et al. 2021 (ETSU, "Weight selection attempts of elite classic powerlifters", https://dc.etsu.edu/etsu-works/9651): openers about 91% of the planned third attempt, about +5% to the second and about +3% to the third. Descriptive data on elites, not proof it is optimal.
- Howells et al. 2022 (BMC Sports Sci Med Rehabil, https://bmcsportsscimedrehabil.biomedcentral.com/track/pdf/10.1186/s13102-022-00505-2): conservative selection is favoured by coaches but not tested empirically. Darragh et al. 2025 (https://doras.dcu.ie/31743/1/Darraghetal_2025_PredictingPowerliftingSuccess.pdf) models success odds by jump size using IPF data.
- Taper: Pritchard et al. 2016, "Tapering practices of New Zealand's elite raw powerlifters", J Strength Cond Res (https://pubmed.ncbi.nlm.nih.gov/26670988/). Qualitative interviews of 11 lifters. I could not open the abstract text (PubMed and the PDF would not render); the figures used here (taper of about 2-3 weeks, volume cut by roughly half or more, last heavy session about a week out, intensity kept high) are recalled, not re-read: treat as (unsourced) until checked. A 2020 review found peaking evidence for strength athletes thin; a later trial (PMC9206735) favoured a high-intensity, exponential 2-week taper. Hence taper:2.
- Bracket totals (5x and 6x bodyweight) and per-lift ratios are coaching rules of thumb (unsourced). The task specified "total about 5x bodyweight" for intermediate.
- Commands ("Squat"/"Rack", "Start"/"Press"/"Rack", "Down") are standard IPF; Powerlifting Australia's own rulebook was not opened. Confirm with the meet referee.
- Prep weeks: 10-16 weeks is typical meet prep (unsourced coaching norm). minWeeks 8 allows a short block for someone already training.
- Scaling note: strength items have no braced numbers (sets and reps should not shrink to fractions); only planks and cardio scale.

## Fight camp (fight)
- Boxing format: 3 x 3 min with 1 min rest in senior amateur boxing; the 3 x 2 min format is no longer used at elite level (Chaabene et al., amateur boxing review, https://pmc.ncbi.nlm.nih.gov/articles/PMC3863921 and JSSM https://jssm.org/jssm-05-CSSI1-74.xml-Fulltext). Junior and novice bouts in Australia may use shorter rounds (unsourced); the coach sets the format.
- Energy systems: interplay of aerobic and anaerobic systems (Chaabene review). Hence aerobic base first, then 3 min round intervals and repeat sprints.
- BJJ match length: IBJJF adult white 5 min, blue 6, purple 7, brown 8, black 10 (goldbjj.com, evolve-mma.com, bjjfanatics.com guides). The official IBJJF rulebook PDF was not read; NAGA and other federations use different times.
- Weight cut: ISSN position stand (Ricci et al. 2025, JISSN, https://pmc.ncbi.nlm.nih.gov/articles/PMC11894756/): floors of carbohydrate 3-4 g/kg, protein 1.2-2.0 g/kg, fat 0.5-1.0 g/kg; acute water loss ideally about 2-4% within 24 h of weigh-in and only with supervision; long-term effects of repeated cuts unknown. Morton et al. 2010 (England senior amateur boxers lost about 7% body mass over 21 days). The plan tells first-timers not to cut; amateur weigh-in timing (same day vs day before) varies by body and is not verified here.
- Sparring load, "no hard sparring in the final 5-7 days" and the 1-week taper are coaching consensus (unsourced). Strength work kept to 2-4 sessions of short, heavy sets to avoid interfering with skill training (NSCA concurrent training guidance, general).
- No Australian event list given: I did not verify specific Australian boxing or BJJ event dates, so au is ''.

## ADF and police fitness tests (adf)
- Official ADF Careers fitness page (https://www.adfcareers.gov.au/fitness/, fetched Dec 2026; defencejobs.gov.au now points to adfcareers.gov.au). All PFA sit-ups are with feet held.
  - Navy: PFA no longer required except Navy Diver (25 sit-ups, 30 push-ups, beep 10.1) and PTI (25 sit-ups, 25 push-ups male / 20 female, beep 10.1 male / 8.5 female).
  - Army General Entry Combat and Officer Entry: 45 sit-ups, 15 push-ups (male) / 8 (female), beep 7.5.
  - Army Combat Support, Specialist Service Officer, Graduate/Undergraduate officer: 20 sit-ups, 8 push-ups (male) / 4 (female), beep 6.1.
  - Army Special Forces: 60 sit-ups, 40 push-ups, beep 10.1, 6 over-grasp pull-ups.
  - Air Force general: 20 sit-ups, beep 6.1 (male) / 5.1 (female), no push-ups listed. Security Forces Officer: 20 sit-ups, 10 push-ups, beep 6.5. PTI: 30 sit-ups, 20 push-ups male / 10 female, beep 9.5.
  - The older 2021 "Training for the PFA" brochure lists 8 push-ups for some combat roles; the live page (15 male) wins. Cadence sit-ups were not listed on the current page: the brief mentioned them but I could not verify that the PFA uses cadence sit-ups.
  - Physical Employment Standards (PES) are in-service, role-specific tests done during and after training (e.g. pack marches, jerry-can carries); they were not on the pre-entry page and are not covered by this plan (flagged as not verified in detail).
  - Recruits may sit the PFA about 12 weeks before joining (ADF "Training for the PFA" brochure, https://adfcareers.gov.au/-/media/DFR/Files/Training-for-the-PFA-Brochure.pdf).
- NSW Police: the recruitment pages (police.nsw.gov.au) returned 403 to my fetch. Standards come from the NSW Police pre-screening questionnaire PDF (https://www.police.nsw.gov.au/__data/assets/pdf_file/0005/635378/pre-screening-questionnaire.pdf) as summarised by search: handgrip 30 kg each hand, vertical jump 30 cm, prone bridge 90 s, push-ups 25 (knees or toes), Illinois agility 20 s or less, multi-stage fitness test level 7.1. The PDF is undated, so treat as needing a check. NSW calls it the Physical Capacity Test; "PCAT" was not used on the pages found. Push-up rule (upper arm parallel to the ground at the bottom) is from the NSW push-up page via search.
- Other states (not built as brackets, not verified on the primary page): Queensland Police recruit entry standard 20 m shuttle level 5.7 (QPS 2025 standard PDF via search summary); Victoria Police beep test 5.01 (search summary). Unverified.
- Training buffers (beat the standard by 20-30%), beep-test practice every 2 weeks, shuttle intervals at one level above target, and the 1-week taper are coaching norms (unsourced).
- Running paces per bracket are estimates from the 5 km benchmarks (unsourced; roughly VDOT-style easy/interval/tempo spacing).

## Exercise library
Back squat | Quads | Bar on upper back, brace, sit down until hip crease is below the knee, drive up. | Front squat; Goblet squat; Leg press
Bench press | Chest | Feet planted, shoulder blades pinched, lower to the chest, pause, press to lockout. | Dumbbell bench press; Close-grip bench press; Push-ups
Deadlift | Hamstrings | Bar over midfoot, brace, push the floor away and lock hips and knees together. | Trap bar deadlift; Romanian deadlift; Rack pull
Pause squat | Quads | Squat to competition depth, hold 2 s without relaxing, drive up. | Back squat; Tempo squat; Front squat
Close-grip bench press | Arms | Hands just inside shoulder width, elbows tucked, touch low chest and press. | Bench press; Dips; Dumbbell floor press
Romanian deadlift | Hamstrings | Soft knees, push hips back with a flat back until hamstrings stretch, stand tall. | Good morning; Back extension; Single-leg Romanian deadlift
Deficit deadlift | Hamstrings | Stand on a 2-5 cm plate and deadlift with the same flat-back position. | Deadlift; Paused deadlift; Romanian deadlift
Dumbbell row | Back | One hand on a bench, pull the dumbbell to your hip, lower slowly. | Barbell row; Seated cable row; Chest-supported row
Lat pulldown | Back | Pull the bar to your upper chest, elbows down and back, control up. | Pull-ups; Seated cable row; Band pulldown
Bulgarian split squat | Quads | Rear foot on a bench, drop the back knee straight down, drive through the front heel. | Reverse lunge; Step-up; Goblet squat
Hip thrust | Glutes | Upper back on a bench, bar over hips, drive hips up and squeeze at the top. | Glute bridge; Back extension; Cable pull-through
Overhead press | Shoulders | Brace, press the bar from the shoulders to straight arms overhead, head through. | Dumbbell shoulder press; Landmine press; Push press
Back extension | Hamstrings | Hips on the pad, lower with a flat back, raise to a straight line. | Romanian deadlift; Good morning; Reverse hyperextension
Front squat | Quads | Bar on front shoulders, elbows high, sit straight down and stand up. | Goblet squat; Back squat; Leg press
Goblet squat | Quads | Hold a dumbbell at your chest, sit between your heels, chest up. | Front squat; Leg press; Bodyweight squat
Plank | Core | Forearms and toes, body in a straight line, squeeze glutes and brace. | Dead bug; Side plank; Ab wheel rollout
Easy cardio | Cardio | Any low-impact cardio at an easy, conversational effort. | Bike; Walk; Rowing
Trap bar deadlift | Full body | Stand inside the bar, brace, push the floor away and stand tall. | Deadlift; Kettlebell deadlift; Romanian deadlift
Pull-ups | Back | Hang with straight arms, pull until chin clears the bar, lower fully. | Lat pulldown; Band-assisted pull-ups; Inverted row
Pallof press | Core | Side-on to a cable or band, press it straight out and resist the twist. | Side plank; Dead bug; Suitcase carry
Neck bridge | Core | On your back with feet planted, gently roll weight onto the back of your head with hands supporting, controlled range. | Neck harness extension; Banded neck isometrics; Plate neck flexion
Landmine press | Shoulders | Hold the bar end at your shoulder, press up and forward, brace the trunk. | Overhead press; Dumbbell shoulder press; Push-ups
Farmers carry | Full body | Heavy weight in each hand, walk tall with short quick steps. | Suitcase carry; Trap bar carry; Dead hang
Easy run | Cardio | Run at a pace where you can talk in full sentences. | Bike; Rowing; Brisk walk
Med ball rotational throw | Power | Side-on to a wall, rotate from the hips and throw the ball hard. | Med ball slam; Landmine rotation; Cable woodchop
Box jump | Power | Swing arms, jump onto the box, land softly, step down. | Squat jump; Broad jump; Tuck jump
Intervals | Cardio | Hard efforts at the set pace or effort with easy recovery between. | Bike intervals; Rowing intervals; Hill repeats
Sprint intervals | Cardio | Short all-out efforts with full easy recovery between. | Bike sprints; Hill sprints; Rowing sprints
Push-ups | Chest | Hands under shoulders, body straight, lower until upper arm is parallel to the floor, press up. | Knee push-ups; Incline push-ups; Bench press
Bike | Cardio | Ride at the set effort with a steady cadence. | Easy run; Rowing; Elliptical
Towel hang | Arms | Drape a towel or gi over a bar, grip both ends and hang. | Dead hang; Farmers carry; Plate pinch
Sit-ups | Core | Feet held, hands on chest or ears as the test requires, curl up until elbows touch thighs, back down. | Crunches; Dead bug; Hanging knee raise
Long run | Cardio | Steady, easy run building time on feet. | Long ride; Long walk; Rowing
Shuttle runs | Cardio | Run 20 m, turn on the line with one foot, run back at the set pace. | Intervals; Hill repeats; Bike intervals
Tempo run | Cardio | Comfortably hard steady pace you could hold for about an hour. | Bike tempo; Rowing tempo; Intervals
Beep test | Cardio | 20 m multi-stage fitness test with the official audio, turn on each beep until you can't keep up. | Shuttle runs; Intervals; Tempo run
Dead hang | Arms | Hang from a bar with straight arms and a tight grip. | Towel hang; Farmers carry; Plate pinch
Illinois agility run | Power | Run the 10 m x 5 m cone course: sprint, weave the centre cones, sprint to finish. | Shuttle runs; T-test drill; Cone weave drill
*/
