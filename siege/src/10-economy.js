// ---------- rules (Economy) ----------
// Everything is earned by real life. Credits = 1 per 10 real-life XP (+ a little raid loot). Intel ◆ = raid stars,
// the daily debrief (directives + streak) and goals. Raids need directives. Power comes from your streak, your
// level, the XP you put into your life zones and whether you showed up this week. No money, ever.
// Full design, formulas, tables and the balance simulation: siege/src/ECONOMY.md
const N=22;               // block size in cells (18 before v3; saves and rival snapshots are re-centred)
const MAXM=10;            // Manor levels
const STORY_M=8;          // story hideouts stay on tiers 1-8
const LVCAP=[2,2,3,3,4,4,5,5,6,6]; // max level of other buildings, by Manor level (the Armoury follows the Manor instead)
const XPC=10;             // XP per credit (the hub shows the same sum)
const GROW=1.25;          // every level, troop AND defence health and damage grow by the same 25% (see ECONOMY.md)
// Hideout balance (tuned by the simulation in 35-sim.js; see ECONOMY.md): every building's health and every defence's damage
// x hp/dmg, and hideouts get x tier^(Manor level - 1) on top, so a higher-tier hideout is tougher than its parts.
const BAL={hp:1.6,dmg:2.2,tier:1,tt:[2.22,2.22,1.35,1.51,1.69,1.57,1.14,1.25,.95,.94]}; // tt = fitted per-tier garrison factor
const lvl=(base,n)=>[...Array(n||10)].map((_,i)=>Math.round(base*Math.pow(GROW,i)*10)/10);
// cat: def, core, trap, deco. tgt: counts towards % destroyed. walk: raiders walk over it. air: can hit flyers. lim by Manor level 1..8
const B={
 th:{n:'Manor',c:'#d6b56d',cat:'core',tgt:1,sz:2,h:1.05,max:10,hp:lvl(1400),cost:[0,120,250,400,600,800,1050,1350,1700,2150],lim:[1,1,1,1,1,1,1,1,1,1],d:'Your headquarters. Its level sets how many of everything you can own and how far they upgrade.'},
 cannon:{n:'Turret',c:'#e0565b',cat:'def',tgt:1,h:.34,hp:lvl(420),dmg:lvl(12),rng:3.6,rate:.8,cost:[30,40,70,120,190,290],lim:[1,2,2,3,3,3,4,4,5,6],d:'Heavy rounds at anything close on the ground.'},
 tower:{n:'Sniper nest',c:'#7aa7ff',cat:'def',tgt:1,air:1,h:1.15,hp:lvl(360),dmg:lvl(8),rng:5.2,rate:.6,cost:[45,55,90,150,230,340],lim:[0,1,1,1,2,2,3,3,4,5],d:'Long range, with a searchlight. The only defence that hits flyers.'},
 mortar:{n:'Mortar pit',c:'#f0a040',cat:'def',tgt:1,h:.3,hp:lvl(450),dmg:lvl(22),rng:6.2,min:1.6,splash:1.2,rate:3.5,flight:1.1,cost:[90,90,140,220,320,460],lim:[0,0,1,1,1,2,2,2,3,3],d:'Lobs shells that hit every raider nearby. Can\'t hit raiders right next to it.'},
 wall:{n:'Barricade',c:'#8b9099',cat:'def',h:.36,hp:lvl(300),cost:[3,5,8,12,18,26],lim:[8,12,16,20,24,28,32,36,42,48],d:'Stone and iron. Slows raiders down.'},
 vault:{n:'Vault',c:'#3fb584',cat:'core',tgt:1,h:.5,hp:lvl(520),loot:[.04,.06,.08,.10,.12,.14],cost:[40,45,80,130,200,290],lim:[1,1,1,1,2,2,2,2,3,3],d:'Each vault adds raid loot: 4% at level 1 up to 14% at level 6. All loot bonuses together cap at +40%.'},
 barracks:{n:'Armoury',c:'#b184dc',cat:'core',tgt:1,h:.55,max:10,hp:lvl(420),cost:[60,60,110,180,280,400,550,720,900,1100],lim:[1,1,1,1,1,1,1,1,1,1],d:'Crew size, new raider types, and how far raiders can train.'},
 mine:{n:'Proximity mine',c:'#ff6a3d',cat:'trap',walk:1,trap:1,h:.06,max:1,hp:[1],dmg:[70],splash:1.4,cost:[20],lim:[0,2,2,3,3,4,5,6,7,8],d:'Hidden. Blows when a raider on foot steps close.'},
 spikes:{n:'Spike strip',c:'#c9ced6',cat:'trap',walk:1,h:.05,max:1,hp:[1],dps:10,slow:.5,cost:[30],lim:[0,0,1,2,2,3,3,4,5,6],d:'Halves a raider\'s speed and shreds them while they cross.'},
 lamp:{n:'Street lamp',c:'#ffd994',cat:'deco',walk:1,h:1.1,max:1,hp:[1],cost:[5],lim:[2,4,6,8,10,12,14,16,18,20],d:'Light up your block.'},
 bench:{n:'Park bench',c:'#9a7b55',cat:'deco',walk:1,h:.18,max:1,hp:[1],cost:[8],lim:[1,2,3,4,5,6,7,8,9,10],d:'Somewhere to sit and watch the rain.'},
 flag:{n:'Banner',c:'#c23b3b',cat:'deco',walk:1,h:1.3,max:1,hp:[1],cost:[12],lim:[1,2,2,3,3,4,4,5,6,6],perk:{dmg:1},d:'Fly your colours. +1% raider damage each.'},
 gargoyle:{n:'Gargoyle',c:'#8d939c',cat:'deco',walk:1,h:.7,max:1,hp:[1],cost:[30],lim:[0,1,2,2,3,3,4,4,5,5],perk:{hp:1},d:'Stone watcher on a plinth. +1% raider health each.'},
 statue:{n:'Statue',c:'#d6b56d',cat:'deco',walk:1,h:1.4,max:1,hp:[1],cost:[70],lim:[0,0,1,1,1,2,2,2,3,3],perk:{intel:1},d:'A monument to the main character. +1 Intel every raid you win.'},
 garage:{n:'Garage',c:'#5b6270',cat:'deco',walk:1,sz:2,h:.55,max:1,hp:[1],cost:[200],lim:[0,0,0,1,1,1,1,1,1,1],perk:{spd:8},d:'Armoured rides drop your crew off faster. +8% raider speed.'},
 helipad:{n:'Helipad',c:'#7aa7ff',cat:'deco',walk:1,sz:2,h:.12,max:1,hp:[1],cost:[320],lim:[0,0,0,0,0,1,1,1,1,1],perk:{time:4,hp:3},d:'Air support. +4 seconds on every raid and +3% raider health.'}};
const CATS=[['def','Defence'],['core','Core'],['trap','Traps'],['deco','Decor']];
const ARMY=[20,28,36,44,52,60,68,76,84,92]; // crew space by Armoury level
const TMAX=5;                          // raider levels (extend by adding to `up`)
// Raiders. unlock = Armoury level. up = Intel to reach level 2..5. tg: what it goes for. air: flies over barricades and traps.
const upC=u=>[u,Math.round(u*2),Math.round(u*3.5),Math.round(u*6)];
const T={
 brawler:{n:'Enforcer',c:'#e0565b',hp:130,dmg:15,rate:.8,rng:.75,spd:1.15,sp:1,unlock:1,up:upC(20),role:'Frontline brawler. Hits whatever is closest.',counter:'Mortars and mines.'},
 archer:{n:'Marksman',c:'#7aa7ff',hp:50,dmg:11,rate:.8,rng:3,spd:1.25,sp:1,unlock:1,up:upC(20),role:'Shoots over barricades from range.',counter:'Turrets and mortars.'},
 breaker:{n:'Breacher',c:'#f0a040',hp:70,dmg:14,rate:1,rng:.75,spd:1.6,sp:2,wallx:8,unlock:2,up:upC(30),tg:'wall',role:'Runs at barricades and blows them open (dies in the blast).',counter:'Sniper nests pick them off.'},
 heavy:{n:'Bruiser',c:'#b184dc',hp:650,dmg:24,rate:1.3,rng:.8,spd:.7,sp:5,unlock:3,up:upC(40),tg:'def',role:'Huge and slow. Walks through fire to smash defences.',counter:'Turrets focus it down.'},
 blur:{n:'Blur',c:'#ffd23f',hp:95,dmg:12,rate:.4,rng:.7,spd:3.1,sp:3,unlock:4,up:upC(50),tg:'back',role:'Speedster. Darts past the front line to hit Sniper nests and Mortars first.',counter:'Spike strips and Turrets.'},
 warden:{n:'The Warden',c:'#d6b56d',hp:1100,dmg:42,rate:1,rng:.8,spd:1.1,sp:0,hero:1,unlock:4,up:upC(60),role:'Hero: one per raid, takes no space. Tap Slam to shake nearby buildings and stun defences for 3 s.',counter:'Don\'t waste the Slam.'},
 glider:{n:'Glider',c:'#5fd0ff',hp:230,dmg:32,rate:1.2,rng:1.5,spd:1.4,sp:4,air:1,unlock:5,up:upC(60),tg:'def',role:'Flyer. Sails over barricades and traps straight at defences.',counter:'Only Sniper nests can hit it.'},
 mender:{n:'Mender',c:'#6be3a0',hp:280,dmg:0,heal:26,rate:1,rng:2.6,spd:1.1,sp:6,unlock:5,up:upC(60),tg:'heal',role:'Medic. No attack; heals every raider near it each second.',counter:'Mortars. Keep it behind the tanks.'},
 shade:{n:'Shade',c:'#a48cff',hp:160,dmg:40,rate:1.1,rng:.75,spd:1.5,sp:3,cloak:4,crit:3,unlock:6,up:upC(70),role:'Unseen for its first 4 seconds; its first strike lands for triple damage.',counter:'Splash once it shows itself.'},
 spark:{n:'Arc',c:'#9fe8ff',hp:120,dmg:26,rate:1.4,rng:2.6,spd:1.1,sp:4,chain:3,unlock:7,up:upC(80),role:'Throws lightning that jumps to 3 more buildings.',counter:'Fragile: Turrets and mines.'},
 titan:{n:'Colossus',c:'#ff8a5c',hp:1800,dmg:48,rate:1.6,rng:.9,spd:.55,sp:12,wallx:3,splash:1.1,unlock:8,up:upC(90),tg:'any',role:'Titan. Smashes straight through barricades; every blow hits nearby buildings too.',counter:'Massed Turrets.'}};
const DEFS=['cannon','tower','mortar'];
const RANKS=[[0,'Unknown'],[150,'Rumour'],[500,'Night watch'],[1100,'Vigilante'],[2000,'Protector'],[3500,'Shadow'],[6000,'Legend'],[10000,'Main character']];
// Life zones and what each powers. Zones are optional in the app: a switched-off zone's power runs on the zones you do use.
const ZONES={forge:{n:'Forge',a:'training',p:'raider health and damage'},lab:{n:'Lab',a:'food',p:'healing and the Mender'},dojo:{n:'Dojo',a:'discipline',p:'cheaper building'},vault:{n:'Vault',a:'money',p:'raid loot'},sanctum:{n:'Mind',a:'calm, learning, reflection',p:'raid time and the Warden\'s Slam'}};
const ZK2=Object.keys(ZONES);

// ---------- save ----------
const START={v:3,b:[{t:'th',x:10,y:10,l:1},{t:'cannon',x:8,y:9,l:1},{t:'barracks',x:13,y:12,l:1},{t:'wall',x:9,y:13,l:1},{t:'wall',x:10,y:13,l:1},{t:'wall',x:11,y:13,l:1},{t:'wall',x:12,y:13,l:1},{t:'lamp',x:9,y:8,l:1}],
 spent:0,loot:0,used:{d:'',n:0},best:{},raids:0,wins:0,intel:0,iearn:0,tl:{},ms:{},fw:'',deb:'',log:{},born:'',tr:0,trBest:0,rv:0,mind:{},proj:0,def:null};
function migrate(g){if(!g||!Array.isArray(g.b))g=JSON.parse(JSON.stringify(START));
 if(!(g.v>=2)){ // v1 saves were built on an 11x11 block: centre them on the bigger block, keep every level and field
  if(g.b.every(o=>o.x>=0&&o.y>=0&&o.x<=10&&o.y<=10))g.b.forEach(o=>{o.x+=4;o.y+=4});g.v=2}
 if(g.v<3){g.b.forEach(o=>{o.x+=2;o.y+=2});g.v=3} // v2 saves were built on an 18x18 block: centre them on 22x22
 g.b=g.b.filter(o=>B[o.t]);g.b.forEach(o=>{o.l=Math.max(1,Math.min(B[o.t].max||6,o.l|0||1))});
 g.spent=+g.spent||0;g.loot=+g.loot||0;g.used=g.used&&g.used.d!=null?g.used:{d:'',n:0};g.best=g.best||{};g.raids=g.raids|0;g.wins=g.wins|0;
 g.intel=+g.intel||0;g.iearn=+g.iearn||g.intel;g.tl=g.tl||{};g.ms=g.ms||{};g.fw=g.fw||'';g.deb=g.deb||'';g.log=g.log||{};g.born=g.born||today();g.tr=Math.max(0,g.tr|0);g.trBest=Math.max(g.tr,g.trBest|0);g.rv=g.rv|0;g.mind=g.mind&&typeof g.mind==='object'?g.mind:{};g.proj=Math.max(0,g.proj|0);g.def=g.def&&typeof g.def==='object'?g.def:null;delete g.bty;return g}
let G=migrate(get('sg.v1'));
const save=()=>put('sg.v1',G);
if(((get('sg.v1')||{}).v|0)<3&&get('sg.v1'))save(); // write the re-centred layout straight away, so the hub publishes it

// ---------- real life ----------
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return ymd(x)};
function life(){const h=get('hub.today.v1')||{},g=get('hub.game.v1')||{};const fresh=h.date===today(),zs=g.zones||{};
 const on=ZK2.filter(z=>zs[z]!==false);
 return {next:fresh&&typeof h.next==='string'?h.next.slice(0,40):'',done:fresh?h.done||0:0,total:fresh?h.total||0:0,tot:h.tot!=null?h.tot:g.tot||0,streak:h.streak||0,lv:h.lv||g.lv||1,zx:h.zx||{},dz:fresh?h.dz||{}:{},dayXP:fresh?h.dayXP||0:0,on:on.length?on:ZK2,cd:fresh?(h.cd!=null?h.cd:h.done||0):0,ct:fresh?(h.ct!=null?h.ct:h.total||0):0,zd:fresh?(h.zd&&typeof h.zd==='object'?h.zd:null):{},yd:h.yd||null,mode:fresh?h.mode||'':''}}
// remember which days you showed up (the hub only shares today), so readiness can see the last week
function logDay(){const L=life();if(L.dayXP>0&&G.log[today()]!==L.dayXP){G.log[today()]=L.dayXP;const cut=addDays(today(),-14);Object.keys(G.log).forEach(d=>{if(d<cut)delete G.log[d]});save()}}
const newbie=()=>G.born>addDays(today(),-7);
function active7(){const L=life(),cut=addDays(today(),-6);const seen=Object.keys(G.log).filter(d=>d>=cut&&G.log[d]>0).length;return Math.min(7,Math.max(seen,L.streak))}
const zl=x=>Math.min(20,Math.floor(Math.sqrt((+x||0)/40))); // zone power level from effective zone XP: 1k=5, 4k=10, 9k=15, 16k=20
// Effective XP per zone, fair whatever zones you use: an active zone counts its XP x (zones on / 5); a switched-off
// zone gets the average of your active zones. Spread the same total XP over 2 zones or 5 and every power is level.
function zoneXP(L){const on=L.on,n=on.length,sum=on.reduce((a,z)=>a+(+L.zx[z]||0),0),e={};ZK2.forEach(z=>e[z]=on.includes(z)?(+L.zx[z]||0)*n/5:sum/5);return e}
// a switched-off zone's daily bonus is earned by doing every zone you do use today (as fair as doing all five)
// a zone counts as done today when one of its own directives is done (custom and bonus directives don't count)
function zoneToday(L){const has=z=>L.zd?!!L.zd[z]:(L.dz[z]||0)>0,on=L.on,all=on.every(has),t={};ZK2.forEach(z=>t[z]=on.includes(z)?has(z):all);return t}
// Everything real life gives you in Siege, in one place. Capped so balance holds from zero effort to full effort.
function power(){const L=life(),e=zoneXP(L),z={},td=zoneToday(L);ZK2.forEach(k=>z[k]=zl(e[k]));
 const act=active7(),ready=newbie()?1:Math.round((.7+.3*Math.min(1,act/5))*100)/100;
 const sk=L.mode==='light'?.5:1,stk=Math.round(Math.min(20,L.streak*2)*sk); // Light mode: streak powers at half strength
 const hp=Math.min(45,stk+Math.min(15,z.forge)+perk('hp')+(td.lab?5:0));
 const dmg=Math.min(45,Math.min(15,Math.floor(L.lv/2))+Math.min(15,z.forge)+perk('dmg')+(td.forge?10:0));
 return {hp,dmg,ready,act,spd:perk('spd'),time:perk('time')+Math.min(4,Math.floor(z.sanctum/4)),heal:Math.min(30,z.lab*2)+(td.lab?10:0),
  disc:Math.min(10,Math.floor(z.dojo/2))+(td.dojo?5:0),loot:Math.min(15,z.vault)+(td.vault?10:0)+stk,stk,sk,slam:td.sanctum,slamCd:Math.round(Math.max(3,10-z.sanctum*.35)*10)/10,z,td,L}}
const boosts=power;
// "Forge" or, if the Forge is switched off, the zones that stand in for it
const zoneSrc=z=>{const on=life().on;return on.includes(z)?ZONES[z].n:on.map(k=>ZONES[k].n).join(' and ')};

// ---------- currencies ----------
const credits=()=>Math.floor(life().tot/XPC)+G.loot-G.spent;
const intel=()=>Math.floor(G.intel);
// Crews (the daily raid allowance) follow the share of today's core directives done (custom and bonus ones don't count):
// 1 for your first directive, then +1 at 25%, 50% and 80% of the list, max 4. In your first week you get 1 free crew with none done.
// No timers: real life is the only way to train faster. Crews don't carry over, so a day is never more than 4 raids.
const CREW_AT=[.25,.5,.8];
const raidsMax=()=>{const L=life(),d=L.cd,t=L.ct||1,s=d/t;return d>0?1+CREW_AT.filter(x=>s>=x).length:newbie()?1:0};
// how many more core directives train the next crew (0 = already at 4)
function nextCrew(){const L=life(),d=L.cd,t=Math.max(1,L.ct);if(raidsMax()>=4)return 0;if(!d)return 1;const th=CREW_AT.find(x=>d/t<x);return Math.max(1,Math.ceil(th*t-1e-9)-d)}
const raidsLeft=()=>Math.max(0,raidsMax()-(G.used.d===today()?G.used.n:0));
const thL=()=>(G.b.find(x=>x.t==='th')||{l:1}).l;
const count=t=>G.b.filter(x=>x.t===t).length;
const armL=()=>(G.b.find(x=>x.t==='barracks')||{l:1}).l;
const armySize=()=>ARMY[Math.min(ARMY.length,armL())-1];
const limOf=(t,m)=>B[t].lim[Math.min(MAXM,m||thL())-1];
const unlockAt=t=>B[t].lim.findIndex(n=>n>0)+1;
const capL=(t,m)=>t==='th'?MAXM:t==='barracks'?Math.min(B[t].max,m||thL()):Math.min(B[t].max||6,LVCAP[(m||thL())-1]);
const price=c=>c==null?null:Math.max(1,Math.round(c*(1-power().disc/100)));   // Dojo discount
const buyCost=t=>price(B[t].cost[0]);
const upCost=o=>o.l<(B[o.t].max||6)?price(B[o.t].cost[o.l]):null;
const perk=k=>G.b.reduce((a,o)=>a+((B[o.t].perk||{})[k]||0),0);
const vaultBonus=()=>G.b.filter(o=>o.t==='vault').reduce((a,o)=>a+B.vault.loot[o.l-1],0);
const tLv=k=>Math.max(1,Math.min(TMAX,G.tl[k]||1));
const tCap=()=>Math.min(TMAX,armL());
const tOpen=k=>armL()>=T[k].unlock;
const tStat=(k,lv)=>{const g=Math.pow(GROW,lv-1);return {hp:Math.round(T[k].hp*g),dmg:Math.round(T[k].dmg*g*10)/10,heal:Math.round((T[k].heal||0)*g)}};
const rankOf=s=>{let i=0;RANKS.forEach((r,j)=>{if(s>=r[0])i=j});return {i,n:RANKS[i][1],next:RANKS[i+1]}};
const starsTot=()=>Object.keys(G.best).filter(k=>+k<STORY_N).reduce((a,k)=>a+G.best[k],0);
function manorUnlocks(m){const out=[];Object.keys(B).forEach(t=>{if(t==='th')return;const a=limOf(t,m),b=limOf(t,m+1);if(b>a)out.push(a?`+${b-a} ${B[t].n}`:`${B[t].n} (new)`)});
 const c0=LVCAP[m-1],c1=LVCAP[m];if(c1>c0)out.unshift(`level ${c1} upgrades`);out.push(`Armoury ${m+1}`);return out}
function nextGoal(){const m=thL();if(m<MAXM)return {n:`Manor ${m+1}`,cost:price(B.th.cost[m]),have:credits(),th:1};
 let best=null;G.b.forEach(o=>{const c=upCost(o);if(c!=null&&o.l<capL(o.t)&&(!best||c<best.cost))best={n:`${B[o.t].n} ${o.l+1}`,cost:c,have:credits(),o}});return best}
// the real-life action that would help most right now
function lifePrompt(){const p=power(),L=p.L,on=L.on;
 const nn=nextCrew(),nd=L.next?`Finish '${L.next}'${nn>1?` and ${nn-1} more`:''}`:nn>1?`Finish ${nn} more directives`:'Finish a directive';
 if(!raidsLeft()&&raidsMax()<4)return `${nd} to train another crew.`;
 if(!raidsLeft())return 'All 4 crews used today. Back tomorrow: the real work happens outside Siege.';
 const say={forge:'Train today: +10% raider damage.',lab:'Log your food today: +5% raider health, +10% healing.',vault:'Do a money task today: +10% raid loot.',dojo:'Keep a standard today: 5% off everything you build.',sanctum:'Take time for your mind today: the Warden\'s Slam starts charged.'};
 for(const z of ['forge','lab','vault','dojo','sanctum'])if(on.includes(z)&&!p.td[z])return say[z];
 if(!on.some(z=>p.td[z]))return 'Finish a directive in any zone today to power up your crew.';
 if(raidsMax()<4)return `${nd} to train another crew (${raidsMax()}/4 today).`;
 return 'Everything done today. Your crew is at full strength.'}
// Daily debrief: Intel for how much of yesterday's core list you finished (its final count, so claiming early never pays less
// and ticking then unticking pays nothing), plus your streak. Custom and bonus directives don't count. One claim a day.
const debriefVal=()=>{const L=life(),y=L.yd;if(!y||y.date!==addDays(today(),-1)||!(y.cd>0))return 0;
 return Math.round(24*Math.min(1,y.cd/Math.max(1,y.ct)))+Math.round(Math.min(10,L.streak)*(L.mode==='light'?.5:1))};
// Mind challenge (Sanctum brain games): sn.v1.mind.bonus[date] = tokens joined by '+'. Each token pays once, within 14 days.
const MIND_PAY={pb:4,streak:6,trio:2},MIND_DAYS=14;
const MIND_LBL={pb:'personal best',streak:'7-day streak',trio:'all three games'};
function mindDue(){const b=(((get('sn.v1')||{}).mind)||{}).bonus||{},cut=addDays(today(),-(MIND_DAYS-1)),out=[];
 Object.keys(b).forEach(d=>{if(!/^\d{4}-\d\d-\d\d$/.test(d)||d<cut||d>today())return;
  String(b[d]||'').split('+').forEach(t=>{if(MIND_PAY[t]&&!G.mind[d+':'+t])out.push({d,t,v:MIND_PAY[t]})})});return out}
const mindVal=()=>mindDue().reduce((a,x)=>a+x.v,0);
// Field kit: spend Intel before a raid for +10% raider health and damage that raid (still inside the 45% cap)
const KIT=20;let KIT_ON=false;
// City restoration: an endless cosmetic credit sink once every upgrade is done. Lights a district on the skyline, +10 Intel,
// counts toward rank. No power, so balance is untouched.
const PROJ_BASE=400,PROJ_GROW=1.1,PROJ_INTEL=10;
const projCost=()=>Math.round(PROJ_BASE*Math.pow(PROJ_GROW,G.proj));
const projOpen=()=>!nextGoal()&&!(typeof recommend==='function'&&recommend()); // only once nothing is left to build or upgrade

// ---------- goals: one-off wins that pay Intel ----------
const MS=[
 ['m2','Upgrade your Manor to level 2',()=>thL()>=2,15],['m3','Manor level 3',()=>thL()>=3,25],['m4','Manor level 4',()=>thL()>=4,35],['m5','Manor level 5',()=>thL()>=5,50],['m6','Manor level 6',()=>thL()>=6,65],['m7','Manor level 7',()=>thL()>=7,80],['m8','Manor level 8',()=>thL()>=8,100],['m9','Manor level 9',()=>thL()>=9,120],['m10','Manor level 10',()=>thL()>=10,150],
 ['w1','Win your first raid',()=>G.wins>=1,10],['w5','Win 5 raids',()=>G.wins>=5,15],['w15','Win 15 raids',()=>G.wins>=15,25],['w40','Win 40 raids',()=>G.wins>=40,40],['w100','Win 100 raids',()=>G.wins>=100,80],
 ['s10','Earn 10 stars',()=>starsTot()>=10,15],['s30','Earn 30 stars',()=>starsTot()>=30,30],['s60','Earn 60 stars',()=>starsTot()>=60,45],['s100','Earn 100 stars',()=>starsTot()>=100,70],['s150','Three-star the whole story (150)',()=>starsTot()>=150,150],['c2s','Open chapter 2',()=>chapterOpen(1),20],['c5s','Open chapter 5',()=>chapterOpen(4),80],['rv1','Win a rival raid',()=>G.rv>=1,10],['rv25','Win 25 rival raids',()=>G.rv>=25,40],['tr600','Reach the District league',()=>G.trBest>=600,40],['tr1300','Reach the Skyline league',()=>G.trBest>=1300,80],
 ['c2','Build 2 Turrets',()=>count('cannon')>=2,10],['t1','Build a Sniper nest',()=>count('tower')>=1,10],['o1','Build a Mortar pit',()=>count('mortar')>=1,15],
 ['b12','Lay 12 Barricades',()=>count('wall')>=12,10],['b24','Lay 24 Barricades',()=>count('wall')>=24,20],['x2','Plant 2 Proximity mines',()=>count('mine')>=2,10],
 ['l6','Light 6 Street lamps',()=>count('lamp')>=6,10],['st','Raise a Statue',()=>count('statue')>=1,15],['gr','Build the Garage',()=>count('garage')>=1,20],['hp','Build the Helipad',()=>count('helipad')>=1,30],
 ['a3','Armoury 3: unlock Bruisers',()=>armL()>=3,20],['a4','Armoury 4: unlock the Warden',()=>armL()>=4,30],['a6','Armoury 6: unlock the Shade',()=>armL()>=6,50],['a8','Armoury 8: unlock the Colossus',()=>armL()>=8,90],['a10','Armoury 10: the biggest crew',()=>armL()>=10,120],
 ['r2','Train any raider to level 2',()=>Object.keys(T).some(k=>tLv(k)>=2),10],['r5','Train any raider to level 5',()=>Object.keys(T).some(k=>tLv(k)>=5),50],
 ['z5','Power level 5 in any life zone',()=>Object.values(power().z).some(v=>v>=5),20],['z10','Power level 10 in every zone',()=>Object.values(power().z).every(v=>v>=10),100],
 ['k3','Reach the rank of Night watch',()=>G.spent>=500,15],['k5','Reach the rank of Protector',()=>G.spent>=2000,40],['k8','Become the Main character',()=>G.spent>=10000,150]];
const msReady=()=>MS.filter(m=>!G.ms[m[0]]&&m[2]()).length;

// ---------- hideouts and loot ----------
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---- Story mode: 5 chapters of 10 levels. 1 star on a level opens the next; a chapter opens with 18 of the previous chapter's 30 stars.
const CHAPTERS=['The Docks','The Narrows','Old Town','Uptown','The Spire'];
const NAMES=['Rookie hideout','Dockside crew','Rail yard','Chem plant','Pier 13','Fish market','Harbour gang','Container maze','Smuggler\'s pier','Dockmaster',
 'The narrows','Old asylum','Fight club','Neon alley','Sewer works','Night market','Pawn row','Gasworks','Drowned tunnels','The fixer',
 'Foundry','Clock tower','Black keep','Courthouse','Steel works','Iron bridge','The casino','Cathedral','The reservoir','Syndicate HQ',
 'Glasshouse','Rooftop ring','Penthouse row','Ferry terminal','Old cinema','Crane yard','The bank','Fog island','Bay fortress',"Kingpin's tower",
 'Tower 7','Skybridge','The vault','Signal hill','Shadow bank','Storm deck','The observatory','Crown spire','Last light','Main character'];
const STORY_N=NAMES.length,CH=10,CH_GATE=18;
const TARGETS=STORY_N;
const tierOf=i=>Math.min(STORY_M,1+Math.floor(i*STORY_M/STORY_N));
const chOf=i=>Math.floor(i/CH);
const chStars=c=>{let s=0;for(let i=c*CH;i<c*CH+CH;i++)s+=G.best[i]||0;return s};
const chapterOpen=c=>c<=0||chStars(c-1)>=CH_GATE&&chapterOpen(c-1);
const storyOpen=i=>i===0||(G.best[i-1]||0)>=1&&chapterOpen(chOf(i));
const LOOT=[12,18,26,36,48,62,78,96,116,138];    // credits for a full 3 stars, by hideout tier (story pays STORYF of it once; rivals RIVALF every time)
const INTEL=[2,3,4,5,6,7,8,10,12,14];          // Intel per new story star, by tier
const STORYF=.5,RIVALF=.1;
// Like Clash's loot penalty: hitting hideouts below your Manor pays less, harder ones pay more.
const relMult=(tier,m)=>{const d=tier-(m||thL());return d>=3?1.6:d===2?1.4:d===1?1.2:d===0?1:d===-1?.9:d===-2?.5:d===-3?.25:.08};
// loot bonuses (vaults + Vault zone + today + streak) add up, capped at +40% in total
const LOOT_CAP=40;
const lootBonus=()=>Math.min(LOOT_CAP,Math.round(vaultBonus()*100)+power().loot);
const lootMult=()=>1+lootBonus()/100;
// what a target would pay for 3 stars now (story: only the stars you don't have yet)
function lootPreview(e){return payout(e,3,e.rival?0:Math.min(3,G.best[e.id]||0))}
// ---- Rival raids: other players' latest bases (the hub fills mc.opp), or bot rivals when there are none. Defenders lose nothing.
const LEAGUES=[[0,'Alley'],[150,'Street'],[350,'Precinct'],[600,'District'],[900,'Borough'],[1300,'Skyline'],[1800,'Legend']];
const leagueOf=tr=>{let i=0;LEAGUES.forEach((l,j)=>{if(tr>=l[0])i=j});return {i,n:LEAGUES[i][1],next:LEAGUES[i+1]}};
function trophyDelta(stars,me,opp){const d=(opp-me)/25;return stars?Math.max(4,Math.min(30,Math.round(8+5*stars+d))):-Math.max(3,Math.min(20,Math.round(10-d)))}
const BOTS=['Rook','Mako','Vesper','Crane','Halo','Jinx','Talon','Ash','Riot','Onyx'];
function cleanBase(sb){if(!sb||!Array.isArray(sb.b))return null;const b=[],used=new Set(),sh=Math.max(0,Math.floor((N-(sb.n|0||18))/2));let th=null;
 for(const o of sb.b.slice(0,200)){if(!o||!B[o.t])continue;const x=(o.x|0)+sh,y=(o.y|0)+sh,s=B[o.t].sz||1;if(x<0||y<0||x+s>N||y+s>N)continue;let ok=true;for(let i=0;i<s;i++)for(let j=0;j<s;j++)if(used.has((x+i)+','+(y+j)))ok=false;if(!ok)continue;
  for(let i=0;i<s;i++)for(let j=0;j<s;j++)used.add((x+i)+','+(y+j));const q={t:o.t,x,y,l:Math.max(1,Math.min(B[o.t].max||6,o.l|0||1))};if(q.t==='th'){if(th)continue;th=q}b.push(q)}
 return th?b:null}
// A base pays (and is matched) by how built-up its defences really are, not just its Manor: at least half the defences
// that Manor level allows. Stops a Manor-rushed base with 1-2 defences paying out like a full one.
function defTier(b){const n=b.filter(o=>DEFS.includes(o.t)).length;let t=1;for(let m=1;m<=MAXM;m++){const need=DEFS.reduce((a,d)=>a+limOf(d,m),0)*.5;if(n>=need)t=m}return t}
function rivals(){const m=thL(),out=[];let opp=get('mc.opp');if(!Array.isArray(opp))opp=[];
 opp.forEach(o=>{const b=o&&cleanBase(o.sb);if(!b)return;const tl=Math.max(1,Math.min(MAXM,(o.sb.m|0)||b.find(x=>x.t==='th').l,defTier(b)));out.push({tl,name:String(o.tag||'Rival').slice(0,24),b,rival:{uid:o.uid,tr:Math.max(0,o.sb.tr|0),lv:o.lv|0}})});
 out.sort((a,c)=>Math.abs(a.tl-m)-Math.abs(c.tl-m)||Math.abs(a.rival.tr-G.tr)-Math.abs(c.rival.tr-G.tr));
 let pick=out.filter(e=>Math.abs(e.tl-m)<=1).slice(0,3);if(!pick.length)pick=out.slice(0,3);const real=pick.length>0;
 if(!real){let h=0;for(const c of today())h=(h*31+c.charCodeAt(0))|0;pick=[0,1,2].map(k=>{const tl=Math.max(1,Math.min(MAXM,m-1+k)),e=genBase(h+k*1013+G.raids*7,tl,.7,BOTS[Math.abs(h+k*3+G.raids)%BOTS.length],-1);return {tl,name:e.name,b:e.b,rival:{uid:'bot'+k,tr:Math.max(0,G.tr+(k-1)*60),bot:1}}})}
 pick.forEach((e,k)=>{e.id=200+k});pick.real=real;return pick}
function genBase(seed,tl,frac,name,id){const r=rng(seed),cap=LVCAP[tl-1],C=N/2,b=[{t:'th',x:C-1,y:C-1,l:tl}],used=new Set();
 cellsOf(b[0]).forEach(c=>used.add(c));
 const lv=()=>Math.max(1,cap-(r()<.45?1:0)-(frac<.7&&r()<.5?1:0));
 const free=(x,y,s)=>{for(let a=0;a<s;a++)for(let c=0;c<s;c++){const X=x+a,Y=y+c;if(X<1||Y<1||X>N-2||Y>N-2||used.has(X+','+Y))return false}return true};
 const take=(x,y,s)=>{for(let a=0;a<s;a++)for(let c=0;c<s;c++)used.add((x+a)+','+(y+c))};
 const place=(t,d0,d1,l)=>{const s=B[t].sz||1;for(let k=0;k<80;k++){const a=r()*Math.PI*2,d=d0+r()*(d1-d0),x=Math.round(C-s/2+Math.cos(a)*d),y=Math.round(C-s/2+Math.sin(a)*d);if(!free(x,y,s))continue;take(x,y,s);b.push({t,x,y,l});return true}return false};
 const n=t=>Math.max(t==='cannon'||t==='vault'?1:0,Math.round(limOf(t,tl)*frac));
 if(id!==0&&id!==1){let need=n('wall');const ring=(R,gap)=>{const cells=[];for(let x=C-R;x<=C+R-1;x++)for(let y=C-R;y<=C+R-1;y++)if(x===C-R||y===C-R||x===C+R-1||y===C+R-1)cells.push([x,y]);
   cells.sort((p,q)=>Math.atan2(p[1]-C+.5,p[0]-C+.5)-Math.atan2(q[1]-C+.5,q[0]-C+.5));const st=Math.floor(r()*cells.length);
   for(let k=0;k<cells.length&&need>0;k++){const[x,y]=cells[(st+k)%cells.length];if(r()<gap||!free(x,y,1))continue;take(x,y,1);b.push({t:'wall',x,y,l:lv()});need--}};
  ring(3,tl<3?.25:.08);if(need>0)ring(6,.3)}
 for(let k=0;k<n('mortar');k++)place('mortar',.8,2.2,lv());
 for(let k=0;k<n('cannon');k++)place('cannon',1.6,4.6,lv());
 for(let k=0;k<n('tower');k++)place('tower',1.8,4.8,lv());
 for(let k=0;k<n('vault');k++)place('vault',3.6,6.5,lv());
 place('barracks',4,7,Math.max(1,tl-(r()<.5?1:0)));
 for(let k=0;k<n('spikes');k++)place('spikes',3.8,5.8,1);
 for(let k=0;k<n('mine');k++)place('mine',2.5,6.5,1);
 for(let k=0;k<Math.min(6,2+tl);k++)place(k%3===2&&tl>2?'gargoyle':'lamp',6.5,8,1);
 if(tl>=4)place('garage',5,7.5,1);
 return {id,tl,name,b}}
function enemy(i){const f=i*STORY_M/STORY_N%1;return genBase(9001+i*77,tierOf(i),i%CH===CH-1?Math.max(.95,.6+.4*f):.6+.4*f,NAMES[i],i)}
let RIV=null;const hideout=id=>id>=200?(RIV||rivals())[id-200]:enemy(id);
