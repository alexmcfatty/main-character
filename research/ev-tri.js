[
// ======================================================================
// SPRINT / OLYMPIC TRIATHLON
// ======================================================================
{id:'tri-sprint',
 name:'Sprint or Olympic triathlon',
 cat:'Triathlon',
 dist:'750 m/20 km/5 km or 1.5 km/40 km/10 km',
 sum:'A short-course triathlon: swim, bike and run back to back. This plan builds all three sports with mostly easy work, one or two quality sessions per sport and a weekly brick, then tapers for two weeks.',
 au:'Noosa Triathlon (Olympic distance, 1 November 2026; usually late Oct/early Nov). Local club and state series races run most weekends from October to April.',
 why:[
  'Good triathletes spend most of their time easy: in an Ironman group 68% of training was in the lowest zone, and both polarised and pyramidal plans keep 75–85% of time easy [Esteve-Lanao/Munoz 2014, PubMed 23921084; Seiler 2010].',
  'Running straight off the bike changes stride and feels uncoordinated at first; brick sessions rehearse that transition [Olcina 2019, Sports 7:115; Weich 2022, Front Sports Act Living].',
  'Swim pace is set from Critical Swim Speed: (400 m time minus 200 m time) / 2 gives your threshold pace per 100 m, roughly your 1500 m race pace [Ginn 1993; TrainingPeaks CSS guide].',
  'Bike intensity uses power zones as a % of FTP (Zone 2 about 56–75%, sweet spot 88–94%, threshold 95–105%) [Coggan and Allen, Training and Racing with a Power Meter].',
  'A 1–2 week taper that cuts volume by 40–60% while keeping some intensity gives the biggest performance gain [Bosquet 2007 meta-analysis; Mujika 2011, J Hum Sport Exerc].'
 ],
 rules:[
  'Keep about 80% of your training easy: you can talk in full sentences on the bike and the run.',
  'Never put two hard days back to back; hard swim and hard bike may share a day so the easy days stay easy.',
  'Do one brick a week: run straight off the bike, even if it is only 10 minutes.',
  'Practise at least 4–6 open-water swims before race day, always with a buddy or at a patrolled beach, in a bright cap.',
  'Re-test CSS and FTP every 6–8 weeks and update your paces.',
  'Drink and take some carbs on any ride over 75 minutes so race-day fuelling is familiar.'
 ],
 taper:2,
 minWeeks:8,
 race:['Race day: triathlon','[goal]','Swim steady and sight often, ride at [bikeRace], run at [runRace]'],
 tpl:{
  base:[
   ['Tue - Run + swim',[['Easy run',1,'{40} min',0,'[easy]'],['Strides',1,'6 x 20 s',0,'Relaxed fast, walk back'],['Swim',1,'{1500} m',0,'Drills + 6 x 100 m at [swimEasy], 20 s rest']]],
   ['Wed - Easy ride + strength',[['Bike',1,'{60} min',0,'Zone 2 [z2], high cadence 85–95 rpm'],['Strength circuit',3,'8-10',60,'RPE 7: squat, split squat, push-up, row']]],
   ['Thu - Bike + swim quality',[['Bike',1,'{60} min',0,'{3} x 10 min at [sst], 4 min easy between'],['Swim',1,'{1800} m',0,'{8} x 100 m at [css], 15 s rest']]],
   ['Fri - Swim technique',[['Swim',1,'{1500} m',0,'Drills, bilateral breathing, sighting every 6 strokes'],['Core circuit',3,'10-12',45,'Plank, side plank, dead bug']]],
   ['Sat - Long ride + brick',[['Long ride',1,'{90} min',0,'Zone 2 [z2]; practise eating and drinking'],['Brick run',1,'{15} min',0,'[easy], straight off the bike']]],
   ['Sun - Long run',[['Long run',1,'{60} min',0,'[easy]']]]
  ],
  build:[
   ['Tue - Run intervals + swim',[['Intervals',1,'{5} x 1 km',0,'At [int], 2 min jog between'],['Swim',1,'{1500} m',0,'Easy [swimEasy]']]],
   ['Wed - Easy ride + strength',[['Bike',1,'{60} min',0,'Zone 2 [z2]'],['Strength circuit',2,'6-8',60,'RPE 7, lighter than base']]],
   ['Thu - Bike + swim quality',[['Bike',1,'{60} min',0,'{4} x 8 min at [thr], 3 min easy between'],['Swim',1,'{2000} m',0,'{5} x 300 m at [css], 20 s rest']]],
   ['Fri - Open water',[['Open-water swim',1,'{1500} m',0,'Patrolled beach or with a buddy: mass-start sprints, sighting, buoy turns']]],
   ['Sat - Race-pace brick',[['Long ride',1,'{90} min',0,'Include {2} x 15 min at [bikeRace]'],['Brick run',1,'{20} min',0,'First 10 min at [runRace], then [easy]']]],
   ['Sun - Long run',[['Long run',1,'{75} min',0,'[easy]; last 10 min at [tempo]']]]
  ]
 },
 brackets:[
  {id:'sprint-finish',name:'Sprint finish',level:'Beginner',
   prep:[8,12],
   ready:"You're ready for this bracket if you can swim 200 m without stopping (any stroke), ride for 45 minutes and jog for 20 minutes.",
   peak:'About 3.5–4.5 hours a week over 5 sessions',
   key:['Swim 750 m continuously, including in open water','Ride 60 minutes then run 15 minutes','Run 5 km without walking'],
   bench:['400 m swim in under 12:00','5 km run in about 32:00'],
   paces:{swimEasy:'relaxed, about 2:45–3:05/100 m, rest as needed',css:'2:30/100 m',z2:'56–75% FTP or chatty effort',sst:'85–90% FTP or comfortably hard',thr:'95–100% FTP or hard but steady',bikeRace:'comfortably hard, about 85–90% FTP',easy:'6:45–7:30/km',tempo:'6:00/km',int:'5:40/km',runRace:'6:20/km',goal:'Sprint: 750 m / 20 km / 5 km, finish (about 1:30–1:50)'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Swim',[['Swim',1,'{800} m',0,'Short reps: 8 x 50 m at [swimEasy], rest as needed; kick and drill work']]],
     ['Tue - Run',[['Easy run',1,'{25} min',0,'[easy]; walk breaks are fine']]],
     ['Thu - Bike + strength',[['Bike',1,'{45} min',0,'Zone 2 [z2]'],['Strength circuit',2,'10',60,'Bodyweight squat, lunge, push-up, plank']]],
     ['Sat - Ride + brick',[['Long ride',1,'{60} min',0,'Zone 2 [z2]; practise drinking on the bike'],['Brick run',1,'{10} min',0,'[easy], straight off the bike']]],
     ['Sun - Swim or run',[['Swim',1,'{800} m',0,'Build to 200 m continuous at [swimEasy]']]]
    ],
    build:[
     ['Mon - Swim',[['Swim',1,'{1200} m',0,'{4} x 200 m at [css], 30 s rest']]],
     ['Tue - Run',[['Easy run',1,'{30} min',0,'[easy]; include 4 x 1 min at [int]']]],
     ['Thu - Bike',[['Bike',1,'{45} min',0,'{3} x 6 min at [sst], 3 min easy between']]],
     ['Sat - Race rehearsal brick',[['Long ride',1,'{60} min',0,'Last 20 min at [bikeRace]'],['Brick run',1,'{15} min',0,'At [runRace]']]],
     ['Sun - Open water',[['Open-water swim',1,'{750} m',0,'Patrolled beach or with a buddy; practise sighting and starting in a group']]]
    ]
   }
  },
  {id:'oly-finish',name:'Olympic finish',level:'Beginner',
   prep:[12,16],
   ready:"You're ready for this bracket if you can swim 750 m without stopping, ride 60 minutes and run 5 km, or you have finished a sprint triathlon.",
   peak:'About 5–6 hours a week over 5–6 sessions',
   key:['Swim 1.5 km continuously in open water','Long ride building to 1 h 45 min','Long run building to 70 min'],
   bench:['400 m swim in about 9:00 (CSS about 2:15/100 m)','10 km run in about 60:00','40 km ride in about 1:30'],
   paces:{swimEasy:'about 2:30–2:45/100 m',css:'2:15/100 m',z2:'56–75% FTP or chatty effort',sst:'88–94% FTP',thr:'95–100% FTP',bikeRace:'80–88% FTP (about 27–29 km/h on the flat)',easy:'6:30–7:15/km',tempo:'5:45/km',int:'5:20/km',runRace:'6:10/km',goal:'Olympic: 1.5 km / 40 km / 10 km, finish (about 3:00–3:15)'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Run + swim',[['Easy run',1,'{35} min',0,'[easy]'],['Swim',1,'{1200} m',0,'Drills + 6 x 100 m at [swimEasy]']]],
     ['Wed - Easy ride + strength',[['Bike',1,'{45} min',0,'Zone 2 [z2]'],['Strength circuit',2,'10',60,'RPE 6-7']]],
     ['Thu - Swim',[['Swim',1,'{1500} m',0,'{6} x 100 m at [css], 20 s rest']]],
     ['Sat - Long ride + brick',[['Long ride',1,'{75} min',0,'Zone 2 [z2]; eat and drink every 20 min'],['Brick run',1,'{10} min',0,'[easy]']]],
     ['Sun - Long run',[['Long run',1,'{50} min',0,'[easy]']]]
    ],
    build:[
     ['Tue - Run intervals + swim',[['Intervals',1,'{4} x 1 km',0,'At [int], 2 min jog between'],['Swim',1,'{1200} m',0,'[swimEasy]']]],
     ['Wed - Easy ride',[['Bike',1,'{60} min',0,'Zone 2 [z2]'],['Core circuit',2,'10-12',45,'Plank, side plank, dead bug']]],
     ['Thu - Swim quality',[['Swim',1,'{1800} m',0,'{4} x 300 m at [css], 30 s rest']]],
     ['Sat - Race-pace brick',[['Long ride',1,'{105} min',0,'Include {2} x 15 min at [bikeRace]'],['Brick run',1,'{20} min',0,'[runRace]']]],
     ['Sun - Long run or open water',[['Long run',1,'{70} min',0,'[easy]'],['Open-water swim',1,'{1000} m',0,'Optional: patrolled beach or with a buddy']]]
    ]
   }
  },
  {id:'oly-sub230',name:'Olympic sub-2:30',level:'Intermediate',
   prep:[12,16],
   ready:"You're ready for this bracket if you have finished an Olympic triathlon, can run 10 km in about 47 minutes, swim 400 m in about 7:45 and ride with an FTP around 3.0 W/kg.",
   peak:'About 7–9 hours a week over 6 days',
   key:['Two quality sessions per sport per fortnight','Weekly brick with race-pace blocks','1 km run repeats at 10 km pace'],
   bench:['10 km run in about 44:00','40 km ride in 68–70 min','1500 m swim in about 29:00'],
   paces:{swimEasy:'about 2:05–2:15/100 m',css:'1:55/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'88–93% FTP (about 35 km/h on the flat)',easy:'5:40–6:15/km',tempo:'4:55/km',int:'4:30/km',runRace:'4:48/km',goal:'Olympic in under 2:30 (swim ~28 min, bike ~68 min, run ~48 min)'},
   x:1.0
  },
  {id:'oly-sub215',name:'Olympic sub-2:15',level:'Advanced',
   prep:[16,20],
   ready:"You're ready for this bracket if you have gone under 2:30 for an Olympic, can run 10 km in about 41 minutes, swim 400 m in about 6:45 and hold an FTP around 3.6 W/kg.",
   peak:'About 9–11 hours a week over 6 days',
   key:['Threshold bike sets at 95–105% FTP','Run intervals at 10 km pace and faster','Fast open-water starts and 1500 m at CSS'],
   bench:['10 km run in about 39:30','FTP about 3.6–4.0 W/kg','1500 m swim in about 25:00'],
   paces:{swimEasy:'about 1:50–2:00/100 m',css:'1:40/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'92–98% FTP (about 37–38 km/h on the flat)',easy:'5:10–5:40/km',tempo:'4:25/km',int:'4:05/km',runRace:'4:18/km',goal:'Olympic in under 2:15 (swim ~25 min, bike ~63 min, run ~43 min)'},
   x:1.2
  }
 ]},

// ======================================================================
// IRONMAN 70.3
// ======================================================================
{id:'703',
 name:'Ironman 70.3',
 cat:'Triathlon',
 dist:'1.9 km / 90 km / 21.1 km',
 sum:'The half-distance triathlon: 1.9 km swim, 90 km ride and a half marathon. This plan builds aerobic volume with a long ride and long run each weekend, weekly bricks and fuelling practice, then a two-week taper.',
 au:'Ironman 70.3 Geelong (March; 22 March 2026), Ironman 70.3 Sunshine Coast in Mooloolaba (September; 13 September 2026), and 70.3 Western Australia in Busselton alongside the full Ironman in early December.',
 why:[
  'Long-course triathletes train mostly easy but race at moderate intensity: training was 68% low-zone while the race itself was mainly in the middle zone, so race-pace work belongs in the long ride and brick [Munoz 2014, PubMed 23921084].',
  'In recreational half-Ironman athletes, both polarised (about 85/4/11) and pyramidal (about 78/19/3) plans improved; the evidence does not clearly favour one [Munoz/Seiler 2019, JSSM 18:708].',
  'Bike and run splits predict 70.3 finish time far more than the swim, so most hours go to the bike and run [Sports Med Open 2023, 70.3 age-group analysis 2004–2020].',
  'Taking more than 78 g of carbohydrate an hour from a glucose plus fructose mix improved half-Ironman performance compared with glucose alone in 74 triathletes [Rowlands and Houltham 2017, PubMed 28350714].',
  'Taper 8–14 days, cutting volume by 40–60% but keeping intensity and frequency [Bosquet 2007; Mujika 2011].'
 ],
 rules:[
  'Keep about 80% of training easy; race-pace work lives inside the long ride, the brick and one run session.',
  'Never put two hard days back to back. Sunday long run stays easy even though it follows Saturday.',
  'Cap the long run at about 2 hours (about 18–20 km for most): longer adds injury risk for little gain.',
  'Practise race fuelling on every long ride: start at 40–60 g carbs an hour and build to 60–90 g an hour by race day.',
  'Do at least 4–6 open-water swims in your wetsuit before race day, never alone.',
  'Re-test CSS and FTP every 6–8 weeks.'
 ],
 taper:2,
 minWeeks:12,
 race:['Race day: Ironman 70.3','1.9 km / 90 km / 21.1 km','Target [goal]. Ride at [bikeRace], run at [runRace]; take 60–90 g carbs an hour on the bike'],
 tpl:{
  base:[
   ['Mon - Swim technique',[['Swim',1,'{2000} m',0,'Drills, pull buoy, bilateral breathing; [swimEasy]']]],
   ['Tue - Run + swim',[['Easy run',1,'{50} min',0,'[easy]'],['Strides',1,'6 x 20 s',0,'Relaxed fast'],['Swim',1,'{2200} m',0,'{8} x 100 m at [css], 15 s rest']]],
   ['Wed - Easy ride + strength',[['Bike',1,'{75} min',0,'Zone 2 [z2]'],['Strength circuit',3,'8-10',60,'RPE 7: squat, Romanian deadlift, split squat, row']]],
   ['Thu - Bike quality',[['Bike',1,'{75} min',0,'{3} x 12 min at [sst], 4 min easy between']]],
   ['Fri - Easy run',[['Easy run',1,'{40} min',0,'[easy]'],['Core circuit',3,'10-12',45,'Plank, side plank, dead bug']]],
   ['Sat - Long ride + brick',[['Long ride',1,'{3} h',0,'Zone 2 [z2]; 40–60 g carbs an hour'],['Brick run',1,'{15} min',0,'[easy]']]],
   ['Sun - Long run',[['Long run',1,'{80} min',0,'[easy]']]]
  ],
  build:[
   ['Mon - Aerobic swim',[['Swim',1,'{2500} m',0,'Continuous {3} x 800 m at [swimEasy], pull buoy on the middle one']]],
   ['Tue - Run tempo + swim',[['Tempo run',1,'{60} min',0,'Include {3} x 10 min at [tempo], 2 min jog between'],['Swim',1,'{2200} m',0,'{4} x 400 m at [css], 30 s rest']]],
   ['Wed - Easy ride + strength',[['Bike',1,'{75} min',0,'Zone 2 [z2]'],['Strength circuit',2,'6-8',60,'RPE 7, maintenance']]],
   ['Thu - Bike quality + open water',[['Bike',1,'{75} min',0,'{3} x 15 min at [thr] or {2} x 25 min at [sst]'],['Open-water swim',1,'{2000} m',0,'Wetsuit; sighting, drafting, buoy turns; never alone']]],
   ['Fri - Easy run',[['Easy run',1,'{40} min',0,'[easy]']]],
   ['Sat - Race-pace brick',[['Long ride',1,'{3.5} h',0,'Include {2} x 30 min at [bikeRace]; 60–90 g carbs an hour'],['Brick run',1,'{25} min',0,'First 15 min at [runRace]']]],
   ['Sun - Long run',[['Long run',1,'{100} min',0,'[easy]; last 20 min at [runRace]; cap at 2 h']]]
  ]
 },
 brackets:[
  {id:'703-finish',name:'Finish (sub-7)',level:'Beginner',
   prep:[16,20],
   ready:"You're ready for this bracket if you have finished a sprint or Olympic triathlon, can swim 1 km continuously, ride 2 hours and run 10 km.",
   peak:'About 8–10 hours a week over 6 sessions',
   key:['Long ride building to 3–3.5 h (about 80–90 km)','Long run building to 90–100 min','1.9 km continuous open-water swim'],
   bench:['Olympic triathlon in about 3:00–3:15','Half marathon in about 2:20','400 m swim in about 9:15'],
   paces:{swimEasy:'about 2:35–2:50/100 m',css:'2:20/100 m',z2:'56–75% FTP or chatty effort',sst:'85–90% FTP',thr:'95–100% FTP',bikeRace:'65–72% FTP (about 25–27 km/h)',easy:'7:00–7:45/km',tempo:'6:30/km',runRace:'7:00/km, walk the aid stations',goal:'under 7:00 (cut-off is usually 8:30; check your race)'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Run + swim',[['Easy run',1,'{40} min',0,'[easy]'],['Swim',1,'{1500} m',0,'Drills + 6 x 100 m at [swimEasy]']]],
     ['Wed - Easy ride + strength',[['Bike',1,'{60} min',0,'Zone 2 [z2]'],['Strength circuit',2,'10',60,'RPE 6-7']]],
     ['Thu - Swim',[['Swim',1,'{1800} m',0,'{6} x 150 m at [css], 20 s rest']]],
     ['Fri - Easy run',[['Easy run',1,'{30} min',0,'[easy]']]],
     ['Sat - Long ride + brick',[['Long ride',1,'{2.5} h',0,'Zone 2 [z2]; 40–60 g carbs an hour'],['Brick run',1,'{10} min',0,'[easy]']]],
     ['Sun - Long run',[['Long run',1,'{65} min',0,'[easy]; walk breaks fine']]]
    ],
    build:[
     ['Tue - Run + swim',[['Tempo run',1,'{45} min',0,'Include {3} x 6 min at [tempo]'],['Swim',1,'{1500} m',0,'[swimEasy]']]],
     ['Wed - Easy ride',[['Bike',1,'{60} min',0,'Zone 2 [z2]'],['Core circuit',2,'10-12',45,'Plank, side plank, dead bug']]],
     ['Thu - Bike quality + swim',[['Bike',1,'{60} min',0,'{3} x 10 min at [sst]'],['Open-water swim',1,'{1900} m',0,'Wetsuit, continuous, with a buddy']]],
     ['Fri - Easy run',[['Easy run',1,'{30} min',0,'[easy]']]],
     ['Sat - Race-pace brick',[['Long ride',1,'{3.25} h',0,'Include {2} x 25 min at [bikeRace]; 60–80 g carbs an hour'],['Brick run',1,'{20} min',0,'[runRace]']]],
     ['Sun - Long run',[['Long run',1,'{95} min',0,'[easy]; cap at 2 h']]]
    ]
   }
  },
  {id:'703-sub6',name:'Sub-6:00',level:'Intermediate',
   prep:[16,20],
   ready:"You're ready for this bracket if you have finished an Olympic in about 2:45, run a half marathon in about 2:00 and can swim 1.9 km continuously.",
   peak:'About 9–11 hours a week over 7 sessions',
   key:['Long ride to 3.5 h with 2 x 30 min at race power','Long run to 1 h 45 min','4 x 400 m at CSS'],
   bench:['Half marathon in about 1:55–2:00','40 km ride in about 75 min','1900 m swim in about 40 min'],
   paces:{swimEasy:'about 2:15–2:30/100 m',css:'2:05/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'72–78% FTP (about 30 km/h)',easy:'6:20–7:00/km',tempo:'5:40/km',runRace:'6:10/km',goal:'under 6:00 (swim ~40 min, bike ~3:00, run ~2:10)'},
   x:0.9
  },
  {id:'703-sub530',name:'Sub-5:30',level:'Intermediate',
   prep:[16,24],
   ready:"You're ready for this bracket if you have done a 70.3 or an Olympic in about 2:30, run a half marathon in about 1:45 and hold an FTP around 3.0 W/kg.",
   peak:'About 10–13 hours a week over 7 sessions',
   key:['Long ride to 3.5–4 h with 60 min at race power','Long run to 2 h with race-pace finish','Weekly threshold bike and tempo run'],
   bench:['Half marathon in about 1:42–1:45','FTP about 3.0–3.3 W/kg','1900 m swim in about 37 min'],
   paces:{swimEasy:'about 2:05–2:15/100 m',css:'1:55/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'75–80% FTP (about 32–33 km/h)',easy:'6:00–6:30/km',tempo:'5:15/km',runRace:'5:40/km',goal:'under 5:30 (swim ~37 min, bike ~2:45, run ~2:00)'},
   x:1.0
  },
  {id:'703-sub5',name:'Sub-5:00',level:'Advanced',
   prep:[20,24],
   ready:"You're ready for this bracket if you have gone around 5:15–5:30 for a 70.3, run a half marathon in about 1:32 and hold an FTP around 3.5 W/kg.",
   peak:'About 12–15 hours a week over 7–9 sessions',
   key:['Long ride to 4 h with 2 x 40 min at race power','Long run to 2 h with 30 min at race pace','Fuelling at 80–90 g carbs an hour'],
   bench:['Half marathon in about 1:30–1:33','FTP about 3.5–3.8 W/kg','1900 m swim in about 33 min'],
   paces:{swimEasy:'about 1:55–2:05/100 m',css:'1:45/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'78–85% FTP (about 35–36 km/h)',easy:'5:20–5:50/km',tempo:'4:45/km',runRace:'5:05/km',goal:'under 5:00 (swim ~33 min, bike ~2:32, run ~1:48)'},
   x:1.15
  }
 ]},

// ======================================================================
// IRONMAN
// ======================================================================
{id:'ironman',
 name:'Ironman',
 cat:'Triathlon',
 dist:'3.8 km / 180 km / 42.2 km',
 sum:'The full-distance triathlon: 3.8 km swim, 180 km ride and a marathon in one day. This plan builds big, mostly easy volume, long rides with race-pace blocks, capped long runs and serious fuelling practice, then a three-week taper.',
 au:'Ironman Australia in Port Macquarie (moved to October from 2026; 18 October 2026), Ironman Cairns (June; next on 13 June 2027) and Ironman Western Australia in Busselton (early December; 6 December 2026).',
 why:[
  'In an Ironman season, 68% of training was in the low zone and more low-intensity time was linked with faster race times; the race itself is mostly moderate intensity [Munoz 2014, PubMed 23921084].',
  'Across elite endurance athletes, 60–90% of training is low intensity in either pyramidal or polarised patterns [Frontiers Sports Act Living 2023 review of 175 distributions].',
  'Contemporary guidelines allow up to 90 g an hour of glucose plus fructose for events over 2.5 hours, and the gut can be trained to tolerate it with practice [Jeukendrup 2014; PMC9105618 gut-training camp study].',
  'Higher intakes can cause gut symptoms in some athletes (malabsorption in about 38% at 90 g/h), so practise race fuelling on long rides rather than trying it on race day [PMC8764139].',
  'Ironman athletes carry high load into the taper, so 2–3 weeks (up to 4) with a fast, exponential volume drop works best [Mujika 2011; Banister 1999, PubMed 10029340; Bosquet 2007].'
 ],
 rules:[
  'Keep about 80% of training easy. Race-pace work lives in the long ride and the brick.',
  'Never put two hard days back to back; Sunday long run stays easy even after Saturday.',
  'Cap the long run at about 2.5 hours (about 25–30 km) and the long ride at about 5–6 hours: longer costs more recovery than it gives.',
  'Fuel every long ride like race day: build from 50–60 g to 80–90 g carbs an hour and practise your race products.',
  'Swim open water at least every 2 weeks in the build, wetsuit on, never alone, at a patrolled beach or with a kayak escort.',
  'Every third or fourth week is lighter; sleep and eat enough to absorb 12+ hour weeks.'
 ],
 taper:3,
 minWeeks:16,
 race:['Race day: Ironman','3.8 km / 180 km / 42.2 km','Target [goal]. Ride at [bikeRace], run at [runRace]; 60–90 g carbs an hour'],
 tpl:{
  base:[
   ['Mon - Swim technique',[['Swim',1,'{2500} m',0,'Drills, pull buoy, bilateral breathing; [swimEasy]']]],
   ['Tue - Run + swim',[['Easy run',1,'{60} min',0,'[easy]'],['Strides',1,'6 x 20 s',0,'Relaxed fast'],['Swim',1,'{2500} m',0,'{10} x 100 m at [css], 15 s rest']]],
   ['Wed - Easy ride + strength',[['Bike',1,'{90} min',0,'Zone 2 [z2]'],['Strength circuit',3,'8-10',60,'RPE 7: squat, Romanian deadlift, split squat, row']]],
   ['Thu - Bike quality + swim',[['Bike',1,'{90} min',0,'{3} x 15 min at [sst], 5 min easy between'],['Swim',1,'{2000} m',0,'[swimEasy]']]],
   ['Fri - Easy run',[['Easy run',1,'{45} min',0,'[easy]'],['Core circuit',3,'10-12',45,'Plank, side plank, dead bug']]],
   ['Sat - Long ride + brick',[['Long ride',1,'{4} h',0,'Zone 2 [z2]; 50–70 g carbs an hour'],['Brick run',1,'{15} min',0,'[easy]']]],
   ['Sun - Long run',[['Long run',1,'{100} min',0,'[easy]']]]
  ],
  build:[
   ['Mon - Aerobic swim',[['Swim',1,'{3000} m',0,'Continuous {3} x 1000 m at [swimEasy], pull buoy on the middle one']]],
   ['Tue - Run tempo + swim',[['Tempo run',1,'{70} min',0,'Include {3} x 12 min at [tempo]'],['Swim',1,'{2500} m',0,'{5} x 400 m at [css], 30 s rest']]],
   ['Wed - Easy ride + strength',[['Bike',1,'{90} min',0,'Zone 2 [z2]'],['Strength circuit',2,'6-8',60,'RPE 7, maintenance']]],
   ['Thu - Bike quality + open water',[['Bike',1,'{90} min',0,'{2} x 30 min at [sst]'],['Open-water swim',1,'{3000} m',0,'Wetsuit; continuous with sighting; never alone']]],
   ['Fri - Easy run',[['Easy run',1,'{45} min',0,'[easy]']]],
   ['Sat - Race-pace brick',[['Long ride',1,'{5} h',0,'Include {3} x 30 min at [bikeRace]; 70–90 g carbs an hour'],['Brick run',1,'{30} min',0,'At [runRace]']]],
   ['Sun - Long run',[['Long run',1,'{2} h',0,'[easy]; cap at 2.5 h']]]
  ]
 },
 brackets:[
  {id:'im-finish',name:'Finish',level:'Beginner',
   prep:[24,30],
   ready:"You're ready for this bracket if you have finished a 70.3 (or a marathon plus an Olympic), can swim 2 km continuously, ride 4 hours and run 2 hours.",
   peak:'About 10–14 hours a week over 6–7 sessions',
   key:['Long ride building to 5–6 h (140–160 km)','Long run building to 2–2.5 h with walk breaks','3.8 km continuous swim at least once'],
   bench:['70.3 in about 6:45–7:15','Marathon in about 4:45','2 km swim in about 50 min'],
   paces:{swimEasy:'about 2:40–2:55/100 m',css:'2:30/100 m',z2:'56–75% FTP or chatty effort',sst:'85–90% FTP',thr:'95–100% FTP',bikeRace:'60–68% FTP (about 24–26 km/h)',easy:'7:15–8:00/km',tempo:'6:45/km',runRace:'7:45–8:30/km including walking aid stations',goal:'finish inside the cut-off (aim for under 16:30)'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Run + swim',[['Easy run',1,'{45} min',0,'[easy]'],['Swim',1,'{2000} m',0,'Drills + 8 x 100 m at [swimEasy]']]],
     ['Wed - Easy ride + strength',[['Bike',1,'{75} min',0,'Zone 2 [z2]'],['Strength circuit',2,'10',60,'RPE 6-7']]],
     ['Thu - Swim',[['Swim',1,'{2500} m',0,'{6} x 200 m at [css], 20 s rest']]],
     ['Fri - Easy run',[['Easy run',1,'{40} min',0,'[easy]']]],
     ['Sat - Long ride + brick',[['Long ride',1,'{3.5} h',0,'Zone 2 [z2]; 50–60 g carbs an hour'],['Brick run',1,'{10} min',0,'[easy]']]],
     ['Sun - Long run',[['Long run',1,'{80} min',0,'[easy]; walk 1 min every 10 min']]]
    ],
    build:[
     ['Tue - Run + swim',[['Tempo run',1,'{55} min',0,'Include {3} x 8 min at [tempo]'],['Swim',1,'{2500} m',0,'[swimEasy]']]],
     ['Wed - Easy ride',[['Bike',1,'{90} min',0,'Zone 2 [z2]'],['Core circuit',2,'10-12',45,'Plank, side plank, dead bug']]],
     ['Thu - Bike quality + open water',[['Bike',1,'{75} min',0,'{3} x 12 min at [sst]'],['Open-water swim',1,'{3000} m',0,'Wetsuit, continuous, with a buddy or escort']]],
     ['Fri - Easy run',[['Easy run',1,'{40} min',0,'[easy]']]],
     ['Sat - Race-pace brick',[['Long ride',1,'{5.5} h',0,'Include {2} x 40 min at [bikeRace]; 60–80 g carbs an hour'],['Brick run',1,'{20} min',0,'[runRace]']]],
     ['Sun - Long run',[['Long run',1,'{2} h',0,'[easy] with walk breaks; cap at 2.5 h']]]
    ]
   }
  },
  {id:'im-sub13',name:'Sub-13:00',level:'Intermediate',
   prep:[24,30],
   ready:"You're ready for this bracket if you have done a 70.3 in about 6:00–6:15 and a marathon in about 4:15.",
   peak:'About 12–15 hours a week over 7–8 sessions',
   key:['Long ride to 5–5.5 h with race-power blocks','Long run to 2–2.25 h','Fuelling practice at 70–90 g carbs an hour'],
   bench:['70.3 in about 6:00','Marathon in about 4:10','3.8 km swim in about 80 min'],
   paces:{swimEasy:'about 2:20–2:35/100 m',css:'2:10/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'65–70% FTP (about 27–28 km/h)',easy:'6:45–7:20/km',tempo:'6:00/km',runRace:'6:50/km',goal:'under 13:00 (swim ~1:20, bike ~6:30, run ~4:50)'},
   x:0.9
  },
  {id:'im-sub12',name:'Sub-12:00',level:'Intermediate',
   prep:[24,30],
   ready:"You're ready for this bracket if you have done a 70.3 in about 5:30–5:45 and a marathon in about 3:50.",
   peak:'About 13–16 hours a week over 8–9 sessions',
   key:['Long ride to 5–6 h with 90 min at race power','Long run to 2–2.5 h','Weekly sweet-spot bike and tempo run'],
   bench:['70.3 in about 5:35','Marathon in about 3:50','FTP about 3.0 W/kg'],
   paces:{swimEasy:'about 2:10–2:20/100 m',css:'2:00/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'67–72% FTP (about 29–30 km/h)',easy:'6:15–6:50/km',tempo:'5:35/km',runRace:'6:15/km',goal:'under 12:00 (swim ~1:15, bike ~6:05, run ~4:25)'},
   x:1.0
  },
  {id:'im-sub11',name:'Sub-11:00',level:'Advanced',
   prep:[26,32],
   ready:"You're ready for this bracket if you have done a 70.3 in about 5:05–5:15, run a marathon in about 3:30 and hold an FTP around 3.3 W/kg.",
   peak:'About 15–18 hours a week over 9–10 sessions',
   key:['Long ride to 5.5–6 h with 2 h at race power','Long run to 2.5 h with race-pace finish','Back-to-back long weekend blocks'],
   bench:['70.3 in about 5:10','Marathon in about 3:25–3:30','FTP about 3.3–3.6 W/kg'],
   paces:{swimEasy:'about 2:00–2:10/100 m',css:'1:52/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'70–75% FTP (about 32 km/h)',easy:'5:50–6:20/km',tempo:'5:05/km',runRace:'5:35/km',goal:'under 11:00 (swim ~1:12, bike ~5:40, run ~3:55)'},
   x:1.1
  },
  {id:'im-sub10',name:'Sub-10:00',level:'Advanced',
   prep:[30,36],
   ready:"You're ready for this bracket if you have gone about 4:40–4:50 for a 70.3, run a marathon in about 3:10 and hold an FTP near 3.8 W/kg.",
   peak:'About 18–22 hours a week over 10–12 sessions',
   key:['Long ride to 6 h with 2.5 h at race power','Long run to 2.5 h with 45 min at race pace','Fuelling at 80–90 g carbs an hour, tested repeatedly'],
   bench:['70.3 in about 4:45','Marathon in about 3:05–3:10','FTP about 3.8–4.2 W/kg'],
   paces:{swimEasy:'about 1:50–2:00/100 m',css:'1:42/100 m',z2:'56–75% FTP',sst:'88–94% FTP',thr:'95–105% FTP',bikeRace:'72–78% FTP (about 35 km/h)',easy:'5:15–5:45/km',tempo:'4:40/km',runRace:'5:05/km',goal:'under 10:00 (swim ~1:05, bike ~5:10, run ~3:35)'},
   x:1.2
  }
 ]},

// ======================================================================
// OCEAN SWIM
// ======================================================================
{id:'ocean',
 name:'Ocean swim',
 cat:'Swim',
 dist:'1–2.5 km',
 sum:'An open-water ocean swim from the beach, usually 1 km, 2 km or around 2.5 km. This plan builds pool fitness with CSS sets, then adds open-water skills: sighting, surf entry and exit, bunch swimming and staying calm.',
 au:'Cole Classic, Manly (early February; 1 February 2026 offered 1, 2, 5 and 10 km). Bondi to Bronte (about 2.2–2.4 km, usually November/December; the 2026 edition was postponed to 24 January 2027).',
 why:[
  'Critical Swim Speed from a 400 m and 200 m test gives a reliable threshold pace (test error under 4%) to set training sets [Ginn 1993; PMC10875687 reliability study].',
  'CSS approximates the pace you can hold for about 1500 m, so it is a sensible base pace for a 1–2.5 km ocean swim (unsourced for open water; sighting and chop make you slower).',
  'Swimmers taper best over 8–14 days with a 40–60% cut in volume while keeping intensity [Bosquet 2007 meta-analysis].',
  'Most of the training stays aerobic and easy, with one or two CSS or faster sessions a week, consistent with polarised/pyramidal practice in endurance sport [Seiler 2010; Frontiers 2023 review].',
  'Surf Life Saving advice: swim at patrolled beaches, swim with others, and know how to spot and escape a rip [Surf Life Saving Australia beach safety guidance].'
 ],
 rules:[
  'Never swim open water alone: use a patrolled beach, a squad or a buddy, and wear a bright cap.',
  'Sight every 6–10 strokes by lifting your eyes just above the water, then breathe to the side.',
  'Practise surf entry and exit: run, high-step, dolphin dive under waves, and body-surf in at the finish.',
  'If you get tired or caught in a rip, float, raise an arm and wait for help; do not fight the current.',
  'Learn to breathe to both sides so you can sight around chop and sun glare.',
  'Re-test CSS every 4–6 weeks and update your paces.'
 ],
 taper:1,
 minWeeks:6,
 race:['Race day: ocean swim','[goal]','Seed yourself honestly, start wide if nervous, sight every 6–10 strokes and settle into [race]'],
 tpl:{
  base:[
   ['Tue - Technique',[['Swim',1,'{2000} m',0,'Drills (catch-up, fingertip drag), bilateral breathing; [easy]']]],
   ['Thu - CSS set',[['Swim',1,'{2200} m',0,'Warm-up, then {8} x 100 m at [css], 15 s rest'],['Shoulder prehab',2,'12-15',30,'Band external rotation and pull-aparts']]],
   ['Sat - Endurance',[['Swim',1,'{2500} m',0,'{3} x 600 m at [easy], 30 s rest; sight every 8 strokes']]],
   ['Sun - Strength',[['Strength circuit',3,'8-10',60,'RPE 7: pull-up, push-up, goblet squat, plank']]]
  ],
  build:[
   ['Tue - Technique + speed',[['Swim',1,'{2000} m',0,'Drills, then {8} x 50 m fast with 20 s rest; practise sighting']]],
   ['Thu - CSS set',[['Swim',1,'{2500} m',0,'{4} x 400 m at [css], 30 s rest']]],
   ['Sat - Open water',[['Open-water swim',1,'{2000} m',0,'Patrolled beach or squad: beach starts, buoy turns, bunch swimming, then steady at [race]']]],
   ['Sun - Strength',[['Strength circuit',2,'8-10',60,'RPE 7, maintenance'],['Shoulder prehab',2,'12-15',30,'Band external rotation and pull-aparts']]]
  ]
 },
 brackets:[
  {id:'ocean-1k',name:'Finish 1 km',level:'Beginner',
   prep:[6,10],
   ready:"You're ready for this bracket if you can swim 200–400 m of freestyle without stopping in a pool.",
   peak:'About 3 swims a week, 4–6 km total (about 2.5–3 hours)',
   key:['Swim 1.2 km continuously in the pool','At least 3 open-water sessions with a buddy or squad','Practise sighting and surf entry'],
   bench:['400 m swim in under 12:00','Swim 1 km continuously'],
   paces:{easy:'relaxed, about 2:50–3:15/100 m',css:'2:35/100 m',race:'about 2:45/100 m (roughly 28–30 min for 1 km)',goal:'1 km ocean swim, finish (about 25–35 min)'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Technique',[['Swim',1,'{1000} m',0,'Short reps: 10 x 50 m at [easy], rest as needed; kick and drill work']]],
     ['Thu - Build',[['Swim',1,'{1200} m',0,'{6} x 100 m at [css], 30 s rest']]],
     ['Sat - Endurance',[['Swim',1,'{1200} m',0,'Build the longest continuous swim: start at 200 m, add 100 m a week at [easy]']]]
    ],
    build:[
     ['Tue - Technique + sighting',[['Swim',1,'{1200} m',0,'Drills, then 6 x 50 m sighting every 6 strokes']]],
     ['Thu - CSS set',[['Swim',1,'{1500} m',0,'{4} x 200 m at [css], 30 s rest']]],
     ['Sat - Open water',[['Open-water swim',1,'{1000} m',0,'Patrolled beach with a buddy: beach starts and continuous swimming at [race]']]]
    ]
   }
  },
  {id:'ocean-2k',name:'Finish 2 km',level:'Intermediate',
   prep:[8,12],
   ready:"You're ready for this bracket if you can swim 1 km continuously in about 25 minutes.",
   peak:'About 3–4 swims a week, 8–10 km total',
   key:['Continuous 2.5 km pool swim','4 x 400 m at CSS','Weekly open-water session in the build'],
   bench:['400 m swim in about 8:45','1500 m in about 34 min'],
   paces:{easy:'about 2:25–2:45/100 m',css:'2:10/100 m',race:'about 2:20/100 m (roughly 47 min for 2 km)',goal:'2 km ocean swim, finish (about 45–55 min)'},
   x:1.0
  },
  {id:'ocean-25k',name:'Competitive 2.5 km',level:'Advanced',
   prep:[8,12],
   ready:"You're ready for this bracket if you swim 3+ times a week and can swim 1500 m in about 25–26 minutes.",
   peak:'About 5 swims a week, 15–20 km total',
   key:['CSS sets of 2–3 km at threshold','Fast 50s and 100s for race starts','Drafting and buoy-turn practice in a bunch'],
   bench:['400 m in about 6:15','1500 m in about 25:00'],
   paces:{easy:'about 1:50–2:05/100 m',css:'1:35/100 m',race:'1:38–1:42/100 m (roughly 42 min for 2.5 km)',goal:'2.5 km ocean swim, competitive (about 40–45 min)'},
   x:1.0,
   tpl:{
    base:[
     ['Mon - Aerobic',[['Swim',1,'{3500} m',0,'{5} x 500 m at [easy], 30 s rest; pull buoy on the last two']]],
     ['Tue - CSS',[['Swim',1,'{3500} m',0,'{15} x 100 m at [css], 10 s rest'],['Shoulder prehab',2,'12-15',30,'Band external rotation and pull-aparts']]],
     ['Thu - Technique + speed',[['Swim',1,'{3000} m',0,'Drills, then {12} x 50 m fast, 20 s rest']]],
     ['Fri - Strength',[['Strength circuit',3,'6-8',90,'RPE 7-8: pull-up, push-up, Romanian deadlift, plank']]],
     ['Sat - Endurance',[['Swim',1,'{4000} m',0,'{2} x 1500 m at [easy] building to [race]']]]
    ],
    build:[
     ['Mon - Aerobic',[['Swim',1,'{3500} m',0,'[easy], sighting every 8 strokes']]],
     ['Tue - Threshold',[['Swim',1,'{4000} m',0,'{6} x 400 m at [css], 20 s rest']]],
     ['Thu - Race starts',[['Swim',1,'{3000} m',0,'{8} x (50 m sprint + 150 m at [race]), 20 s rest']]],
     ['Fri - Strength',[['Strength circuit',2,'6-8',90,'RPE 7, maintenance']]],
     ['Sat - Open water',[['Open-water swim',1,'{3000} m',0,'Squad session: beach starts, drafting, buoy turns, surf exit; main set at [race]']]]
    ]
   }
  }
 ]},

// ======================================================================
// GRAN FONDO / SPORTIVE
// ======================================================================
{id:'fondo',
 name:'Gran fondo or sportive',
 cat:'Cycling',
 dist:'100–200 km',
 sum:'A long mass-participation road ride of 100–200 km. This plan builds a weekly long ride, two shorter quality rides at sweet spot and threshold, and fuelling practice, then tapers for two weeks.',
 au:'Around the Bay, Melbourne (October; 18 October 2026, with 50, 100, 135 and 220 km options).',
 why:[
  'Endurance cyclists improve most with mostly easy riding plus a small amount of hard work: polarised or pyramidal distributions with 75–90% low intensity [Seiler 2010; Stoggl and Sperlich 2014; Frontiers 2023 review].',
  'Power zones from FTP (Zone 2 about 56–75%, tempo 76–90%, sweet spot 88–94%, threshold 95–105%, VO2 106–120%) give repeatable intensity [Coggan and Allen].',
  'For rides over 2.5 hours, up to 90 g of carbohydrate an hour from glucose plus fructose is recommended, and the gut adapts with practice [Jeukendrup 2014; PMC9105618].',
  'An 8–14 day taper with a 40–60% cut in volume, keeping intensity, maximises performance [Bosquet 2007 meta-analysis].',
  'Long rides do not need to match race distance: about 75–90% of the event distance in training is common coaching practice (unsourced).'
 ],
 rules:[
  'Keep most riding easy: you should be able to talk. Two quality rides a week, never on back-to-back days.',
  'Build the long ride by no more than about 15–20 km a week, and cap it at about 90% of event distance (or 6 hours).',
  'Eat from the first hour: 40–60 g carbs an hour early in the plan, building to 60–90 g on long rides.',
  'Practise group riding skills: hold your line, call hazards, and ride in a bunch before the event.',
  'Get a bike fit and check tyres, brakes and gears before every long ride.',
  'Re-test FTP every 6–8 weeks and update your power zones.'
 ],
 taper:2,
 minWeeks:8,
 race:['Race day: gran fondo','[goal]','Ride at [race], sit in a bunch on flat roads, eat 60–90 g carbs an hour from the first hour'],
 tpl:{
  base:[
   ['Tue - Sweet spot',[['Bike',1,'{75} min',0,'{3} x 12 min at [sst], 5 min easy between']]],
   ['Wed - Easy ride + strength',[['Recovery ride',1,'{60} min',0,'Zone 2 [z2]'],['Strength circuit',3,'8-10',60,'RPE 7: squat, Romanian deadlift, split squat, plank']]],
   ['Thu - Tempo',[['Bike',1,'{75} min',0,'{2} x 20 min at [tempo]']]],
   ['Sat - Long ride',[['Long ride',1,'{3.5} h',0,'Zone 2 [z2]; 40–60 g carbs an hour']]],
   ['Sun - Easy ride',[['Recovery ride',1,'{75} min',0,'Zone 2 [z2], high cadence']]]
  ],
  build:[
   ['Tue - Threshold',[['Bike',1,'{75} min',0,'{3} x 12 min at [thr], 5 min easy between']]],
   ['Wed - Easy ride',[['Recovery ride',1,'{60} min',0,'Zone 2 [z2]'],['Core circuit',2,'10-12',45,'Plank, side plank, dead bug']]],
   ['Thu - Climbing',[['Climbing repeats',1,'{5} x 6 min',0,'At [sst] on a hill, seated, easy descent between']]],
   ['Sat - Long ride',[['Long ride',1,'{5} h',0,'Include {3} x 20 min at [race]; 60–90 g carbs an hour']]],
   ['Sun - Easy ride',[['Recovery ride',1,'{90} min',0,'Zone 2 [z2]']]]
  ]
 },
 brackets:[
  {id:'fondo-100',name:'Finish 100 km',level:'Beginner',
   prep:[8,12],
   ready:"You're ready for this bracket if you can ride 40 km or about 1.5–2 hours comfortably.",
   peak:'About 5–6 hours a week over 4 rides',
   key:['Long ride building to 80–90 km (about 3.5–4 h)','One sweet-spot ride a week','Eating and drinking on every ride over 90 minutes'],
   bench:['Ride 60 km without stopping for long','FTP about 2.2–2.5 W/kg (if you have power)'],
   paces:{z2:'56–75% FTP or chatty effort',tempo:'76–87% FTP or steady, short sentences',sst:'88–94% FTP or comfortably hard',thr:'95–105% FTP or hard but steady',vo2:'106–120% FTP',race:'65–75% FTP, steady (about 4–4.5 h)',goal:'100 km, finish (about 4–4.5 h riding)'},
   x:1.0,
   tpl:{
    base:[
     ['Tue - Steady ride',[['Bike',1,'{60} min',0,'Zone 2 [z2], include {3} x 5 min at [tempo]']]],
     ['Thu - Easy ride + strength',[['Recovery ride',1,'{45} min',0,'Zone 2 [z2]'],['Strength circuit',2,'10',60,'Bodyweight squat, lunge, push-up, plank']]],
     ['Sat - Long ride',[['Long ride',1,'{2.5} h',0,'Zone 2 [z2]; 40–60 g carbs an hour']]],
     ['Sun - Easy ride',[['Recovery ride',1,'{45} min',0,'Zone 2 [z2]']]]
    ],
    build:[
     ['Tue - Sweet spot',[['Bike',1,'{60} min',0,'{3} x 8 min at [sst], 4 min easy between']]],
     ['Thu - Easy ride',[['Recovery ride',1,'{45} min',0,'Zone 2 [z2]'],['Core circuit',2,'10-12',45,'Plank, side plank, dead bug']]],
     ['Sat - Long ride',[['Long ride',1,'{3.75} h',0,'Mostly [z2], last hour at [race]; 60 g carbs an hour']]],
     ['Sun - Easy ride',[['Recovery ride',1,'{60} min',0,'Zone 2 [z2]']]]
    ]
   }
  },
  {id:'fondo-160',name:'Finish 160+ km',level:'Intermediate',
   prep:[12,16],
   ready:"You're ready for this bracket if you have ridden 100 km and ride 3–4 times a week.",
   peak:'About 8–10 hours a week over 5 rides',
   key:['Long ride building to 130–150 km (5–6 h)','Weekly threshold and climbing sessions','Fuelling at 60–90 g carbs an hour'],
   bench:['100 km in about 3:45–4:00','FTP about 2.8–3.2 W/kg'],
   paces:{z2:'56–75% FTP',tempo:'76–87% FTP',sst:'88–94% FTP',thr:'95–105% FTP',vo2:'106–120% FTP',race:'62–72% FTP (about 6–7 h for 160 km)',goal:'160+ km, finish (about 6–7.5 h riding)'},
   x:1.0
  },
  {id:'fondo-fast',name:'Fast 160+ km',level:'Advanced',
   prep:[12,20],
   ready:"You're ready for this bracket if you have finished 160 km or more, ride 5+ times a week and hold an FTP around 3.5 W/kg.",
   peak:'About 10–14 hours a week over 5–6 rides',
   key:['Long ride to 160 km with race-pace blocks','VO2 intervals for surges and climbs','Group riding at pace'],
   bench:['160 km in about 5:30','FTP about 3.5–4.0 W/kg'],
   paces:{z2:'56–75% FTP',tempo:'76–87% FTP',sst:'88–94% FTP',thr:'95–105% FTP',vo2:'106–120% FTP',race:'72–80% FTP (about 5–5.5 h for 160 km)',goal:'160+ km, fast (about 5–5.5 h riding)'},
   x:1.15,
   tpl:{
    base:[
     ['Tue - Sweet spot',[['Bike',1,'{90} min',0,'{3} x 15 min at [sst], 5 min easy between']]],
     ['Wed - Easy ride + strength',[['Recovery ride',1,'{60} min',0,'Zone 2 [z2]'],['Strength circuit',3,'6-8',90,'RPE 7-8: squat, Romanian deadlift, split squat, plank']]],
     ['Thu - Tempo',[['Bike',1,'{90} min',0,'{2} x 25 min at [tempo]']]],
     ['Fri - Easy ride',[['Recovery ride',1,'{45} min',0,'Zone 2 [z2], high cadence']]],
     ['Sat - Long ride',[['Long ride',1,'{4} h',0,'Zone 2 [z2]; 60 g carbs an hour']]],
     ['Sun - Endurance',[['Bike',1,'{2} h',0,'Zone 2 [z2]']]]
    ],
    build:[
     ['Tue - VO2',[['Bike',1,'{75} min',0,'{5} x 4 min at [vo2], 4 min easy between']]],
     ['Wed - Easy ride',[['Recovery ride',1,'{60} min',0,'Zone 2 [z2]'],['Strength circuit',2,'5',120,'RPE 7, maintenance']]],
     ['Thu - Threshold + climbs',[['Climbing repeats',1,'{4} x 10 min',0,'At [thr], easy descent between']]],
     ['Fri - Easy ride',[['Recovery ride',1,'{45} min',0,'Zone 2 [z2]']]],
     ['Sat - Long ride',[['Long ride',1,'{5} h',0,'Include {3} x 30 min at [race] in a group; 80–90 g carbs an hour']]],
     ['Sun - Endurance',[['Recovery ride',1,'{90} min',0,'Zone 2 [z2]']]]
    ]
   }
  }
 ]}
]
/*EVIDENCE
## Sprint or Olympic triathlon (tri-sprint)
- Intensity distribution: Ironman age-groupers did 68% of training in zone 1 (Munoz et al. 2014, Int J Sports Physiol Perform, https://pubmed.ncbi.nlm.nih.gov/23921084/). Half-Ironman polarised vs pyramidal (Munoz/Seiler, JSSM 2019, https://www.jssm.org/jssm-18-708.xml>Fulltext): POL 84.5/4.2/11.3, PYR 77.9/18.8/3.3; both improved, no clear winner. Elite review of 175 distributions: 60–90% low intensity, pyramidal most common (Frontiers Sports Act Living 2023, https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2023.1258585/pdf). Templates use about 3 quality sessions a week and keep the rest easy.
- Bricks: running after cycling alters stride and coordination (Olcina 2019, https://pmc.ncbi.nlm.nih.gov/articles/PMC6572577; Weich 2022, https://www.frontiersin.org/articles/10.3389/fspor.2022.1065741/full). Research base for bricks themselves is thin; weekly short bricks follow coaching practice (Friel, Triathlete's Training Bible; Human Kinetics summary notes Olympic racers often brick every 3–4 weeks, https://uk.humankinetics.com/blogs/excerpt/common-combination-workouts-to-prepare-you-for-race-day). Weekly frequency here is a coaching choice (unsourced).
- CSS = (T400 - T200)/2 per 100 m (TrainingPeaks, https://www.trainingpeaks.com/blog/how-to-use-critical-swim-speed/); original Ginn 1993 uses 400/50. 200/400 critical speed reliable, CV <4% (https://pmc.ncbi.nlm.nih.gov/articles/PMC10875687/).
- Bike zones: Coggan power zones (Training and Racing with a Power Meter). Race intensity for Olympic about 88–98% FTP and sprint near threshold is coaching consensus (unsourced exact figures).
- Taper: Bosquet 2007 meta-analysis (Med Sci Sports Exerc) optimal 8–14 days, 41–60% volume cut, maintain intensity/frequency. Mujika 2011 triathlon taper review (https://www.inigomujika.com/2011/08/18/tapering-for-triathlon-competition-4/1695/): 4–28 days depending on athlete. taper:2 (race week plus one).
- Bracket times: Olympic age-group averages vary by source (Triathlete magazine, https://www.triathlete.com/training/whats-a-good-triathlon-time); sub-2:30 is roughly top quarter and sub-2:15 roughly top 10% of male age-groupers (unsourced estimate). Split breakdowns, weekly hours (3.5–4.5, 5–6, 7–9, 9–11) and prep weeks are coaching estimates (unsourced).
- AU: Noosa Triathlon 1 November 2026, Olympic distance (https://www.tri247.com/triathlon-news/elite/noosa-triathlon-2026-date-start-time-and-how-to-watch-live; https://www.runningcalendar.com.au/event/noosa-triathlon/).

## Ironman 70.3 (703)
- Bike and run splits predict 70.3 finish more than swim (Sports Med Open 2023, https://pmc.ncbi.nlm.nih.gov/articles/PMC10352283).
- Fuelling: >78 g/h multiple-transportable carbs improved half-Ironman performance vs glucose, n=74 (Rowlands and Houltham 2017, https://pubmed.ncbi.nlm.nih.gov/28350714/). Guidelines up to 90 g/h for >2.5 h (https://pmc.ncbi.nlm.nih.gov/articles/PMC9105618).
- Average 70.3 finish about 5:50–6:40 depending on source (Triathlete: 5:53 men; Tri247 Tallinn about 6:30), top 20% about 5:10 men (https://www.tri247.com/triathlon-features/what-is-a-good-ironman-70-3-time-half-ironman-records-age-group-average-good-times; https://www.triathlete.com/training/whats-a-good-triathlon-time). So sub-6 is about average, sub-5:30 good, sub-5 top 15–20% (men).
- Weekly hours: coaching sources say 9–10 h to finish, 10–12 h to finish strong (https://mymottiv.com/triathlon-training-half-ironman/) - marketing-grade, not research. Peak hours per bracket and the 2 h long run cap are coaching consensus (unsourced).
- Race bike intensity 70.3 about 75–85% FTP for trained athletes, lower for finishers: coaching consensus (unsourced). Cut-off 8:30 is standard for most 70.3 races (unsourced; check race).
- Taper 2 weeks per Bosquet 2007 / Mujika 2011.
- AU: Geelong 22 March 2026 (https://www.visitgeelongbellarine.com.au/products/ironman-70.3-geelong; https://slowtwitch.com/triathlon/2026-ironman-pro-series-continues-down-under-blitz-with-70-3-geelong/); Sunshine Coast 13 September 2026 (https://www.sunshinecoast.qld.gov.au/news/sold-out-ironman-70-3-sunshine-coast-for-2026); 70.3 WA with IM WA in Busselton (https://www.busselton.wa.gov.au/events/ironman-western-australia-asia-pacific-championship-and-ironman-703-western-australia/11769).

## Ironman (ironman)
- 68% low-intensity training, race mostly zone 2; more low-intensity time related to better performance (Munoz 2014, https://pubmed.ncbi.nlm.nih.gov/23921084/).
- Carbs: up to 90 g/h guideline; gut-training camp showed 90 g/h tolerable with practice (https://pmc.ncbi.nlm.nih.gov/articles/PMC9105618); 38% showed malabsorption at 90 g/h and more GI symptoms vs 76 g/h (https://pmc.ncbi.nlm.nih.gov/articles/PMC8764139). 120 g/h raises exogenous oxidation in elites but benefit unproven, so plan tops out at 90 g/h.
- Taper: Mujika says length depends on prior load, not event length; high-volume long-course athletes probably need 3–4 weeks (https://www.triathlete.com/training/triathletes-expert-guide-on-how-to-taper). Fast exponential taper beat step taper in triathletes (Banister 1999, https://pubmed.ncbi.nlm.nih.gov/10029340/). taper:3 incl race week.
- Long run cap about 2.5 h and long ride cap 5–6 h: widespread coaching consensus (Friel; unsourced as research).
- Weekly hours per bracket (10–14, 12–15, 13–16, 15–18, 18–22) and race power (60–78% FTP) are coaching estimates (unsourced). Cut-off is usually 16–17 h depending on race; user brief asked for "sub-16:30" as the finish aim.
- Splits and benchmark race times are arithmetic estimates (unsourced).
- AU: IM Australia Port Macquarie moved to October from 2026, 18 October 2026 (https://media.destinationnsw.com.au/media-releases/ukg-ironman-australia-set-date-change-2026-onwards); IM Cairns 14 June 2026 and 13 June 2027 (https://www.cairns.qld.gov.au/council/news-notices/news/media-releases/temporary-traffic-changes-to-support-ironman-cairns; https://tropicalnorthqueensland.org.au/listing/event/cairns-airport-ironman-70-3-cairns/); IM WA Busselton 6 December 2026 (https://www.tri247.com/triathlon-news/elite/ironman-western-australia-2026-date-start-time-how-to-follow-live).

## Ocean swim (ocean)
- CSS methods and reliability as above. Ginn: CSS about 90–95% of 400 m speed.
- Taper: Bosquet 2007 says 8–14 days; taper:1 used because recreational ocean-swim volume is low and plans are short (6–12 weeks) - a judgement call (unsourced).
- Weekly volumes (4–6 km, 8–10 km, 15–20 km) and race paces are coaching estimates (unsourced).
- Safety rules follow Surf Life Saving Australia beach-safety messages (patrolled beaches, rips: float and signal) - general guidance, not fetched this session.
- AU: Cole Classic 1 February 2026, 1/2/5/10 km, Shelly Beach to Manly (https://www.northernbeaches.nsw.gov.au/things-to-do/whats-on/cole-classic-swim; https://www.curebraincancer.org.au/sports-events/cole-classic/). Bondi to Bronte 2.1–2.4 km depending on buoy; 2026 edition postponed from 8 Nov 2026 to 24 Jan 2027, usually Nov/Dec (https://oceanswims.com/event/bondi-to-bronte/; https://raceroster.com/events/2026/139227/macquarie-bondi-to-bronte-ocean-swim). Note: the brief said "Bondi to Bronze"; the race is Bondi to Bronte.

## Gran fondo (fondo)
- Power zones: Coggan. Polarised evidence: Stoggl and Sperlich 2014 (Front Physiol) found polarised best for VO2peak and time-trial gains in trained endurance athletes incl. cyclists; Seiler 2010.
- Fuelling and taper as above.
- Long ride caps (about 90% of event distance, 5–6 h) and weekly hours (5–6, 8–10, 10–14) are coaching consensus (unsourced). Beginner 100 km template runs about 5–6 h at peak, above the 3–4 h guideline, because a 100 km finish needs a 3.5–4 h long ride.
- AU: Around the Bay 18 October 2026, distances 50/100/135/220 km plus family ride (https://bicyclenetwork.com.au/newsroom/2026/05/20/united-energy-around-the-bay-2026-launched/; https://www.bicyclenetwork.com.au/rides-and-events/around-the-bay/). L'Etape Australia (Jindabyne, Snowy Mountains) ran in early December in past editions (e.g. 108 km Ride in 2019), but no 2026/2027 edition could be verified, so it is left out of au.

## Exercise library
Swim | Cardio | Pool freestyle; long, relaxed strokes, exhale fully underwater and breathe to both sides. | Open-water swim; Pull buoy swim; Kickboard set
Open-water swim | Cardio | Swim in the ocean or a lake with a buddy at a patrolled spot, sighting every 6–10 strokes. | Swim; Pool sighting drill; Wetsuit pool swim
Bike | Cardio | Ride on the road or a trainer at the stated power or effort, cadence around 85–95 rpm. | Indoor trainer ride; Spin bike; Long ride
Long ride | Cardio | Steady endurance ride; eat and drink every 15–20 minutes. | Indoor trainer ride; Bike; Group ride
Recovery ride | Cardio | Very easy spin, light gears, high cadence, no hard efforts. | Bike; Easy swim; Walk
Climbing repeats | Cardio | Ride a steady hill seated at the target power, roll back down easy. | Indoor trainer high-resistance intervals; Bike; Hill repeats on a spin bike
Brick run | Cardio | Rack the bike and start running within a few minutes, short quick steps for the first kilometre. | Easy run; Treadmill run; Brisk walk
Easy run | Cardio | Relaxed running at conversational pace, tall posture, light feet. | Treadmill run; Cross-trainer; Bike
Long run | Cardio | Steady easy run; take water and carbs on runs over 75 minutes. | Treadmill run; Run-walk; Cross-trainer
Tempo run | Cardio | Comfortably hard sustained running, a few words at a time. | Treadmill tempo; Intervals; Bike tempo
Intervals | Cardio | Run the reps at the stated pace with easy jog recoveries. | Treadmill intervals; Hill repeats; Bike intervals
Strides | Cardio | Accelerate smoothly over 20 seconds to fast but relaxed, then walk back. | Hill sprints; Fast cadence drills; Skipping
Strength circuit | Full body | Move through squat, hinge, single-leg and pulling exercises with good form, stopping 2–3 reps short of failure. | Kettlebell circuit; Bodyweight circuit; Resistance band circuit
Core circuit | Core | Plank, side plank and dead bug held with a neutral spine and steady breathing. | Pallof press; Bird dog; Hollow hold
Shoulder prehab | Shoulders | Band external rotations and pull-aparts with elbows tucked, slow and controlled. | Face pull; Y-T-W raises; Side-lying external rotation
*/
