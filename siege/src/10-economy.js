// ---------- rules (Economy) ----------
// Player-facing names are Viking (siege/VIKING.md); the code keeps its old words: credits = gold, intel = runes, manor / th = the Hall,
// armoury / barracks = the War Lodge, barricade = wall, slam = the Jarl's Thunder Call, dogs = wolves.
// Everything is earned by real life. Credits = 1 per 10 real-life XP (+ a little raid loot). Intel ◆ = raid stars,
// the daily debrief (directives + streak) and goals. Raids need directives. Power comes from your streak, your
// level, the XP you put into your life zones and whether you showed up this week. No money, ever.
// Full design, formulas, tables and the balance simulation: siege/src/ECONOMY.md
const N=22;               // block size in units (18 before v3; saves and rival snapshots are re-centred)
const CELL=.5;            // everything snaps to half units: 44 x 44 cells. Barricades are one cell, most buildings three
const MAXM=10;            // Manor levels
const PLOT=[26,28,30,32,34,36,38,40,42,44]; // your land in cells, by Manor level: a centred square that grows with every Manor upgrade
// the usable land at a Manor level, in units: n wide, from a to b on both axes. Hoisted: old saves are laid out while this file loads
function plotOf(M){const n=PLOT[Math.max(1,Math.min(MAXM,M|0||1))-1]/2,a=(N-n)/2;return {n,a,b:a+n}}
const DEPLOY_OUT=1.5;     // raiders can be dropped this far outside the plot
const STORY_M=8;          // story hideouts stay on tiers 1-8
const LVCAP=[2,2,3,3,4,4,5,5,6,6]; // max level of other buildings, by Manor level (the Armoury follows the Manor instead)
const XPC=10;             // XP per credit (the hub shows the same sum)
const GROW=1.25;          // every level, troop AND defence health and damage grow by the same 25% (see ECONOMY.md)
// Hideout balance (tuned by the simulation in 35-sim.js; see ECONOMY.md): every building's health and every defence's damage
// x hp/dmg, and hideouts get x tier^(Manor level - 1) on top, so a higher-tier hideout is tougher than its parts.
const BAL={hp:1.6,dmg:2.2,tier:1,wall:1,tt:[1.95,1.22,.72,.94,.9,.92,.57,.82,.55,.57]}; // tt = fitted per-tier garrison factor
const lvl=(base,n)=>[...Array(n||10)].map((_,i)=>Math.round(base*Math.pow(GROW,i)*10)/10);
// cat: def, wall, core, life (built by the real-life zones), trap, deco. tgt: counts towards % destroyed. walk: raiders walk over it. air: 1 also hits flyers, 2 only flyers. lim by Manor level
// sz = footprint in units (a cell is half a unit); asz = the size the art was painted for (drawing scales by sz/asz)
const B={
 th:{n:'Hall',c:'#d6b56d',cat:'core',tgt:1,sz:2,asz:2,h:1.05,max:10,hp:lvl(1400),cost:[0,120,250,400,600,800,1050,1300,1550,1850],lim:[1,1,1,1,1,1,1,1,1,1],d:'The heart of your village. Its level sets how many of everything you can own and how far you can upgrade.'},
 barracks:{n:'War Lodge',c:'#8c5a3c',cat:'core',tgt:1,sz:1.5,asz:1,h:.55,max:10,hp:lvl(420),cost:[50,45,80,130,190,260,340,430,520,620],lim:[1,1,1,1,1,1,1,1,1,1],d:'Unlocks new warriors and how far they can train.'},
 yard:{n:'War Camp',c:'#a98a5b',cat:'core',tgt:1,sz:2,asz:2,h:.25,hp:lvl(300),space:[10,13,16,19,22,25],cost:[45,30,45,65,95,135],lim:[1,1,2,2,3,3,3,4,4,4],d:'Room for your crew. Each camp adds crew space, and they sit round the fire here between raids.'},
 vault:{n:'Treasure Hoard',c:'#d0a03c',cat:'core',tgt:1,sz:1.5,asz:1,h:.5,hp:lvl(520),loot:[.04,.055,.07,.085,.10,.12],cost:[40,30,45,70,100,145],lim:[1,1,1,2,2,2,3,3,3,4],d:'Pays 1 gold per level with your first win each day, and adds raid loot. All loot bonuses add up, to +40% at most.'},
 flats:{n:'Hut',c:'#b98a4a',cat:'core',tgt:1,sz:1,asz:1,h:.8,hp:lvl(220),res:[4,7,11,16,22,30],cost:[10,7,10,15,22,32],lim:[2,3,5,6,8,10,12,14,16,18],d:'Somewhere cosy to live. More villagers, a busier village.'},
 gym:{n:'The Forge',c:'#b24a4a',cat:'life',z:'forge',tgt:1,sz:1.5,asz:1,h:.55,hp:lvl(380),cost:[0],lim:[1,1,1,1,1,1,1,1,1,1],d:'Built by your training. It grows as your Forge power grows.'},
 diner:{n:'The Feast Hall',c:'#4f9476',cat:'life',z:'lab',tgt:1,sz:1.5,asz:1,h:.5,hp:lvl(380),cost:[0],lim:[1,1,1,1,1,1,1,1,1,1],d:'Built by eating well. It grows as your Lab power grows.'},
 dojo:{n:'The Shield Ring',c:'#5580b8',cat:'life',z:'dojo',tgt:1,sz:1.5,asz:1,h:.6,hp:lvl(380),cost:[0],lim:[1,1,1,1,1,1,1,1,1,1],d:'Built by your daily standards. It grows as your Dojo power grows.'},
 office:{n:'The Trading Post',c:'#b8995c',cat:'life',z:'vault',tgt:1,sz:1.5,asz:1,h:.9,hp:lvl(380),cost:[0],lim:[1,1,1,1,1,1,1,1,1,1],d:'Built by looking after your money. It grows as your Vault power grows.'},
 study:{n:'The Seer\'s Hut',c:'#8b6fa8',cat:'life',z:'sanctum',tgt:1,sz:1.5,asz:1,h:.6,hp:lvl(380),cost:[0],lim:[1,1,1,1,1,1,1,1,1,1],d:'Built by quiet time, reading and reflection. It grows as your Mind power grows.'},
 cannon:{n:'Ballista',c:'#b07a45',cat:'def',tgt:1,sz:1.5,asz:1,h:.34,hp:lvl(420),dmg:lvl(12),rng:4.2,rate:.8,cost:[30,18,24,35,50,72],lim:[1,2,2,3,3,4,5,5,6,7],d:'Heavy bolts at anything close on the ground.'},
 tower:{n:'Archer Tower',c:'#5580b8',cat:'def',tgt:1,air:1,sz:1.5,asz:1,h:1.15,hp:lvl(360),dmg:lvl(8),rng:5.8,rate:.6,cost:[35,20,28,40,57,82],lim:[0,1,2,3,3,4,4,5,6,7],d:'A shield-maiden keeps watch up here. Long range, and she hits flyers too.'},
 mortar:{n:'Stone Thrower',c:'#9a9080',cat:'def',tgt:1,sz:1.5,asz:1,h:.3,hp:lvl(450),dmg:lvl(22),rng:6.6,min:2,splash:1.2,rate:3.5,flight:1.1,cost:[50,28,36,52,74,105],lim:[0,0,1,1,2,2,3,3,4,4],d:'Lobs boulders that hit every raider nearby. Can\'t hit anything right next to it.'},
 kennel:{n:'Wolf Den',c:'#7d8794',cat:'def',tgt:1,sz:1,asz:1,h:.3,hp:lvl(320),dogs:3,dmg:lvl(9),rng:5.5,rate:.7,cost:[35,20,28,40,56,80],lim:[0,0,1,1,1,2,2,2,3,3],d:'Lets out three wolves when raiders on foot come close.'},
 flak:{n:'Sky Harpoon',c:'#7fa3b8',cat:'def',tgt:1,air:2,sz:1.5,asz:1,h:.45,hp:lvl(380),dmg:lvl(20),rng:5.6,splash:1.1,rate:1.2,cost:[45,26,34,48,68,96],lim:[0,0,0,1,1,2,2,3,3,4],d:'Harpoons for the sky. Only hits flyers, but hits them hard.'},
 hose:{n:'Frost Horn',c:'#8fd3ea',cat:'def',tgt:1,sz:1.5,asz:1,h:.4,hp:lvl(430),dmg:lvl(3),rng:4.2,push:1.1,slow:.5,rate:1.6,cost:[50,30,40,55,78,110],lim:[0,0,0,0,1,1,2,2,3,3],d:'An icy gale that shoves raiders back and slows them down.'},
 coil:{n:'Thor\'s Stone',c:'#7fc4ff',cat:'def',tgt:1,hid:1,sz:1,asz:1,h:.4,hp:lvl(400),dmg:lvl(26),rng:3.4,rate:.7,cost:[60,33,44,60,84,120],lim:[0,0,0,0,0,1,2,2,3,4],d:'Looks like a mossy mound. Rises up and throws lightning at raiders who get close.'},
 gat:{n:'Dragon\'s Breath',c:'#ff8a3c',cat:'def',tgt:1,air:1,sz:1.5,asz:1,h:.5,hp:lvl(620),dmg:lvl(7),rng:4.6,rate:.15,cost:[95,52,70,95,130,180],lim:[0,0,0,0,0,0,1,1,2,2],d:'A steady stream of fire. Melts groups and big targets.'},
 wall:{n:'Wall',c:'#8b9099',cat:'wall',sz:.5,asz:1,h:.5,hp:[790,990,1240,1550,1930,2160],cost:[1,1,1,2,2,3],lim:[16,40,68,98,128,156,184,210,236,260],d:'Keeps raiders out, or sends them the long way round. Drag to lay a row.'},
 mine:{n:'Fire Pot',c:'#d8622e',cat:'trap',walk:1,trap:1,sz:.5,asz:1,h:.06,max:1,hp:[1],dmg:[70],splash:1.4,cost:[12],lim:[0,2,3,4,5,6,8,10,12,14],d:'Hidden. Bursts when a raider on foot steps close.'},
 spikes:{n:'Spike Pit',c:'#b08d5a',cat:'trap',walk:1,sz:.5,asz:1,h:.05,max:1,hp:[1],dps:10,slow:.5,cost:[15],lim:[0,0,2,3,4,5,6,7,8,9],d:'Halves a raider\'s speed and hurts them while they cross.'},
 oil:{n:'Black Ice',c:'#4a6478',cat:'trap',walk:1,trap:1,sz:.5,asz:1,h:.02,max:1,hp:[1],slip:2,splash:1,cost:[18],lim:[0,0,0,0,2,2,3,3,4,4],d:'Hidden. Raiders on foot slip over and lose two seconds.'},
 tree:{n:'Pine',c:'#3f8a5a',cat:'deco',walk:1,sz:.5,asz:1,h:1,max:1,hp:[1],cost:[4],lim:[4,6,9,12,15,18,22,26,30,36],d:'Green all year and smells terrific.'},
 lamp:{n:'Torch',c:'#ffb454',cat:'deco',walk:1,sz:.5,asz:1,h:1.1,max:1,hp:[1],cost:[5],lim:[2,4,6,8,10,12,14,16,18,20],d:'Light up your village.'},
 bench:{n:'Log Bench',c:'#9a7b55',cat:'deco',walk:1,sz:.5,asz:1,h:.18,max:1,hp:[1],cost:[6],lim:[1,2,3,4,5,6,7,8,9,10],d:'Somewhere to sit and watch the world.'},
 flag:{n:'Raven Banner',c:'#8f3a3c',cat:'deco',walk:1,sz:.5,asz:1,h:1.3,max:1,hp:[1],cost:[12],lim:[1,2,2,3,3,4,4,5,6,6],perk:{dmg:1},d:'Fly your colours. +1% warrior damage each.'},
 gargoyle:{n:'Dragon Post',c:'#a0703c',cat:'deco',walk:1,sz:.5,asz:1,h:.7,max:1,hp:[1],cost:[30],lim:[0,1,2,2,3,3,4,4,5,5],perk:{hp:1},d:'A carved dragon to keep watch. +1% warrior health each.'},
 statue:{n:'Odin Statue',c:'#d6b56d',cat:'deco',walk:1,sz:1,asz:1,h:1.4,max:1,hp:[1],cost:[70],lim:[0,0,1,1,1,2,2,2,3,3],perk:{intel:1},d:'He sees everything, mostly from up here. +1 rune every raid you win.'},
 fountain:{n:'Sacred Spring',c:'#5f97a8',cat:'deco',walk:1,sz:1,asz:1,h:.4,max:1,hp:[1],cost:[55],lim:[0,0,0,1,1,1,2,2,3,3],d:'Running water. Very calming, very expensive.'},
 truck:{n:'Roast Spit',c:'#c07a3e',cat:'deco',walk:1,sz:1,asz:1,h:.45,max:1,hp:[1],cost:[45],lim:[0,1,1,1,2,2,2,3,3,3],d:'Best roast this side of the fjord.'},
 board:{n:'Rune Stone',c:'#7f8a94',cat:'deco',walk:1,sz:1,asz:1,h:1.1,max:1,hp:[1],cost:[40],lim:[0,0,1,1,1,2,2,2,3,3],d:'Your name, carved nice and big.'},
 court:{n:'Duelling Ring',c:'#b98a4a',cat:'deco',walk:1,sz:2,asz:2,h:.1,max:1,hp:[1],cost:[110],lim:[0,0,0,0,1,1,1,1,1,1],d:'Winner stays on.'},
 garage:{n:'Boat Shed',c:'#7a5a3c',cat:'deco',walk:1,sz:2,asz:2,h:.55,max:1,hp:[1],cost:[200],lim:[0,0,0,1,1,1,1,1,1,1],perk:{spd:8},d:'A fast longship gets your crew there sooner. +8% warrior speed.'},
 helipad:{n:'Stone Circle',c:'#7aa7ff',cat:'deco',walk:1,sz:2,asz:2,h:.12,max:1,hp:[1],cost:[320],lim:[0,0,0,0,0,1,1,1,1,1],perk:{time:4,hp:3},d:'Nobody knows who built it. +4 seconds on every raid and +3% warrior health.'}};
const CATS=[['def','Defence'],['wall','Walls'],['trap','Traps'],['core','Village'],['deco','Decor']];
const DEFT=Object.keys(B).filter(t=>B[t].cat==='def'),LIFET=Object.keys(B).filter(t=>B[t].cat==='life');
const ARMY=[20,28,36,44,52,60,68,76,84,92]; // crew space by Armoury level
const TMAX=5;                          // raider levels (extend by adding to `up`)
// Raiders. unlock = Armoury level. up = Intel to reach level 2..5. tg: what it goes for. air: flies over barricades and traps.
// Priced so the last warrior is trained about when the last building is done (26,020 runes in all; it was 8,250). See ECONOMY.md, 31 Dec 2026.
// n = short card name, full = whole name, q = their one line. wallx = damage multiplier against barricades.
const T={
 brawler:{n:'Bjorn',full:'Bjorn Halfaxe',q:'Which end\'s the front?',c:'#b5482f',c2:'#c79a4b',hp:130,dmg:15,rate:.8,rng:.75,spd:1.15,sp:1,rage:.4,unlock:1,up:[60,150,350,700],role:'Berserker. Hits whatever building is closest. The more it hurts, the faster he swings.',counter:'Stone Throwers, Fire Pots and wolves.'},
 archer:{n:'Astrid',full:'Astrid Longshanks',q:'Lovely view from here.',c:'#3c74b0',c2:'#e6c06a',hp:50,dmg:11,rate:.8,rng:3,spd:1.25,sp:1,stilts:1,unlock:1,up:[60,150,350,700],role:'Archer on stilts. Shoots over walls, and steps clean over Spike Pits and Black Ice.',counter:'Ballistas and Stone Throwers.'},
 breaker:{n:'Olaf',full:'Olaf the Fuse',q:'Is it warm in here?',c:'#d07a2a',c2:'#5a4030',hp:70,dmg:14,rate:1,rng:.75,spd:1.6,sp:2,wallx:32,unlock:2,up:[80,190,420,800],tg:'wall',role:'Finds the wall that opens the way to the nearest closed-in building. Two make a hole. He is the keg, so it only works once.',counter:'Archer Towers.'},
 heavy:{n:'Halvar',full:'Halvar the Hill',q:'Knock, knock.',c:'#7a6a58',c2:'#b58a56',hp:650,dmg:24,rate:1.3,rng:.8,spd:.7,sp:5,wallx:3,res:{cannon:.6,tower:.6},unlock:3,up:[110,250,500,950],tg:'def',role:'Huge, slow, and only interested in defences. Somebody\'s front door stops a good part of every arrow and bolt.',counter:'Stone Throwers and the Frost Horn.'},
 blur:{n:'Sigrun',full:'Sigrun Ramrider',q:'Up and over!',c:'#8796a6',c2:'#8f3a3c',hp:95,dmg:12,rate:.4,rng:.7,spd:3.1,sp:3,jump:1,unlock:4,up:[130,280,550,1000],tg:'back',role:'Rides a mountain ram with a frying pan. Leaps every wall to reach Archer Towers and Stone Throwers first.',counter:'Spike Pits, Black Ice and Ballistas.'},
 warden:{n:'The Jarl',full:'The Jarl',q:'This village is mine.',sp1:'Thunder Call',c:'#c9a877',c2:'#c79a4b',hp:1100,dmg:42,rate:1,rng:.8,spd:1.1,sp:0,wallx:2,hero:1,unlock:4,up:[150,320,620,1100],role:'Hero: one per raid, takes no space. Tap Thunder Call: one blast on the horn shakes everything nearby and stuns defences for 3 s.',counter:'Save Thunder Call until the Jarl is in among the defences.'},
 glider:{n:'Brynhild',full:'Brynhild the Valkyrie',q:'One more verse.',c:'#d9b04a',c2:'#f4f1e6',hp:230,dmg:32,rate:1.2,rng:1.5,spd:1.4,sp:4,air:1,song:1,unlock:5,up:[160,340,650,1150],tg:'def',role:'Valkyrie. Flies to the nearest defence and sings at it. Whatever she hits shoots a third slower.',counter:'Sky Harpoons, Archer Towers and Dragon\'s Breath.'},
 mender:{n:'Eir',full:'Eir Goodhands',q:'Eat up.',c:'#38845f',c2:'#e8c7a0',hp:280,dmg:0,heal:26,rate:1,rng:2.6,spd:1.1,sp:6,unlock:5,up:[160,340,650,1150],tg:'heal',role:'Everybody\'s gran. No attack; her stew patches up every warrior close by, each second.',counter:'Stone Throwers. Keep Eir behind the big ones.'},
 shade:{n:'Skuld',full:'Skuld the Shade',q:'I\'m a shrub.',c:'#4b3f86',c2:'#9c8c70',hp:160,dmg:40,rate:1.1,rng:.75,spd:1.5,sp:3,cloak:4,crit:3,unlock:6,up:[190,390,720,1250],role:'Nobody shoots at a shrub, for 4 seconds at least. The first strike lands for triple damage.',counter:'Boulders and fire, once the leaves are off.'},
 spark:{n:'Thora',full:'Thora Stormcaller',q:'Stand back. Further.',c:'#7fb8f0',c2:'#d5dbe6',hp:120,dmg:26,rate:1.4,rng:2.6,spd:1.1,sp:4,chain:3,res:{coil:.3},unlock:7,up:[220,440,800,1350],role:'Stormcaller. Her lightning jumps to 3 more buildings, and Thor\'s Stone barely tickles.',counter:'Fragile: Ballistas and Fire Pots.'},
 titan:{n:'Grimnir',full:'Grimnir the Empty',q:'Nobody home.',c:'#66738a',c2:'#dfeaf2',hp:1800,dmg:48,rate:1.6,rng:.9,spd:.55,sp:12,wallx:8,splash:1.1,res:{gat:.5,mine:.5,hose:1.6},unlock:8,up:[260,520,900,1500],tg:'any',role:'An empty suit of armour with a furnace inside. Swings an anchor through whatever is closest, walls included. Fire only does half damage.',counter:'Massed Ballistas and the Frost Horn. It hates cold water.'},
 thief:{n:'Ketil',full:'Ketil and Muninn',q:'It was the bird.',c:'#b8863a',c2:'#2b2f3a',hp:150,dmg:9,rate:2,rng:4,spd:1.2,sp:4,steal:1,unlock:9,up:[230,460,820,1400],tg:'loot',role:'Ketil waits outside. Muninn the raven flies over the walls to hoards, huts and landmarks and brings back gold.',counter:'Wolves and Stone Throwers. Nobody has ever hit Muninn.'}};
const DEFS=['cannon','tower','mortar','kennel','flak','hose','coil','gat'];
const RANKS=[[0,'Newcomer'],[150,'Farmhand'],[500,'Night watch'],[1100,'Shipmate'],[2000,'Shieldbearer'],[3500,'Chieftain'],[6000,'Warlord'],[10000,'Legend of the North']];
// Life zones and what each powers. Zones are optional in the app: a switched-off zone's power runs on the zones you do use.
const ZONES={forge:{n:'Forge',a:'training',p:'warrior health and damage'},lab:{n:'Lab',a:'food',p:'healing and Eir'},dojo:{n:'Dojo',a:'discipline',p:'cheaper building'},vault:{n:'Vault',a:'money',p:'raid loot'},sanctum:{n:'Mind',a:'calm, learning, reflection',p:'raid time and the Jarl\'s Thunder Call'}};
const ZK2=Object.keys(ZONES);

// ---------- save ----------
const START={v:4,b:[{t:'th',x:10,y:10,l:1},{t:'cannon',x:8,y:10,l:1},{t:'barracks',x:12.5,y:10,l:1},{t:'yard',x:10,y:12.5,l:1},{t:'flats',x:12.5,y:12,l:1},...[...Array(12)].map((_,i)=>({t:'wall',x:7+(i<6?0:(i-5)*.5),y:i<6?9.5+i*.5:12,l:1})),{t:'lamp',x:9.5,y:9,l:1},{t:'tree',x:12.5,y:9,l:1}],
 spent:0,loot:0,used:{d:'',n:0},best:{},raids:0,wins:0,intel:0,iearn:0,tl:{},ms:{},fw:'',deb:'',log:{},born:'',tr:0,trBest:0,rv:0,mind:{},proj:0,def:null};
// ---- keeping a base tidy (hoisted: used while old saves load). Nothing here ever drops a building ----
const clampL=(t,l)=>Math.max(1,Math.min(B[t].max||6,Math.floor(+l)||1));
// free spot for a building of size s: nearest to (nx,ny) inside plot p, with a lane round it if there is one. null = truly no room
function findSpot(s,used,p,nx,ny,gap){for(const g of gap?[gap,0]:[0]){let best=null,bd=1e9;for(let x=p.a;x+s<=p.b;x+=.5)for(let y=p.a;y+s<=p.b;y+=.5){const d=Math.hypot(x+s/2-nx,y+s/2-ny);if(d>=bd||used.has(x*2+','+y*2)||!cellsAt(x-g,y-g,s+2*g).every(k=>!used.has(k)))continue;bd=d;best=[x,y]}if(best)return best}return null}
// Keep every item that sits legally (on the half grid, inside its plot, not overlapping); move the rest to the nearest free spot.
// Buildings are settled before walls, traps and decor. Returns how many had to move.
function settle(list,M){const p=plotOf(M),used=new Set(),bad=[],rk=o=>o.t==='th'?0:B[o.t].walk?3:o.t==='wall'?2:1;let moved=0;
 [...list].sort((a,b)=>rk(a)-rk(b)).forEach(o=>{const s=B[o.t].sz||1,x=Math.round(o.x*2)/2,y=Math.round(o.y*2)/2,ok=isFinite(x)&&isFinite(y)&&x>=p.a&&y>=p.a&&x+s<=p.b&&y+s<=p.b,c=ok&&cellsAt(x,y,s);
  if(ok&&c.every(k=>!used.has(k))){o.x=x;o.y=y;c.forEach(k=>used.add(k))}else bad.push(o)});
 bad.forEach(o=>{moved++;const s=B[o.t].sz||1,nx=isFinite(o.x)?o.x:N/2,ny=isFinite(o.y)?o.y:N/2,q=findSpot(s,used,p,nx,ny,o.t==='wall'||B[o.t].walk?0:.5)||findSpot(s,used,plotOf(MAXM),nx,ny,0)||[p.a,p.a];o.x=q[0];o.y=q[1];cellsAt(o.x,o.y,s).forEach(k=>used.add(k))});
 return moved}
// arrange() from 12-layouts.js, checked: same buildings back, all inside the plot, whatever it returns
function safeArrange(list,M,style,seed){let out=null;try{out=arrange(list.map(o=>({t:o.t,l:o.l||1,x:0,y:0})),M,style,seed)}catch(e){try{console.error('layout',e)}catch(x){}}
 const have={};(Array.isArray(out)?out:[]).forEach(o=>{const k=o.t+o.l;(have[k]=have[k]||[]).push(o)});
 const res=list.map(o=>{const q=(have[o.t+(o.l||1)]||[]).shift();return {...o,x:q?q.x:NaN,y:q?q.y:NaN}});settle(res,M);return res}
// v4 (Siege 2): half-unit grid, bigger buildings, thin barricades. Every building and level is kept; each old barricade becomes
// four wall pieces of the same level; the crew gets its first yards free; then everything is laid out again so nothing overlaps.
function toV4(g){const out=[];let m=1;g.b.forEach(o=>{if(!o||!B[o.t])return;const l=clampL(o.t,o.l);if(o.t==='th')m=Math.max(m,l);if(o.t==='wall')for(let i=0;i<4;i++)out.push({t:'wall',x:0,y:0,l});else out.push({...o,l})});
 const n=t=>out.filter(o=>o.t===t).length,L=t=>B[t].lim[m-1];while(n('yard')<L('yard'))out.push({t:'yard',x:0,y:0,l:Math.max(1,LVCAP[m-1]-1)});while(n('flats')<Math.ceil(L('flats')/2))out.push({t:'flats',x:0,y:0,l:1});
 g.b=safeArrange(oneManor(out),m,'boxes',7);g.v=4;g.relaid=1;return g}
// exactly one Manor: the highest one; if a damaged save has none, one at the Armoury's level (an Armoury never passes the Manor)
function oneManor(b){const ths=b.filter(o=>o.t==='th').sort((p,q)=>q.l-p.l);if(ths.length===1)return b;const r=b.filter(o=>o.t!=='th');return [ths[0]||{t:'th',x:N/2-1,y:N/2-1,l:Math.max(1,...r.filter(o=>o.t==='barracks').map(o=>o.l))},...r]}
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function migrate(g){if(!isObj(g))g=JSON.parse(JSON.stringify(START));else if(!Array.isArray(g.b)||!g.b.some(o=>o&&B[o.t]))g={...g,v:4,b:JSON.parse(JSON.stringify(START.b))}; // buildings unreadable: a fresh block, everything else kept
 if(!(g.v>=4))g=toV4(g); // v1 to v3 had other grids; everything is laid out again, so old positions don't matter
 g.b=g.b.filter(o=>o&&B[o.t]).map(o=>({...o,x:o.x==null?NaN:+o.x,y:o.y==null?NaN:+o.y,l:clampL(o.t,o.l)}));g.b.forEach(o=>{delete o.moving;if(B[o.t].cat==='life')o.life=1});g.b=oneManor(g.b);
 const M=g.b.find(o=>o.t==='th').l;if(g.arr){g.b=safeArrange(g.b,g.arr|0||M,'boxes',7);delete g.arr} // a test save or a preset asking to be laid out
 settle(g.b,M);
 const num=v=>isFinite(+v)?+v:0,ob=v=>isObj(v)?v:{};
 g.spent=num(g.spent);g.loot=num(g.loot);g.used=isObj(g.used)&&g.used.d!=null?{d:g.used.d,n:num(g.used.n)}:{d:'',n:0};g.best=ob(g.best);g.raids=g.raids|0;g.wins=g.wins|0;
 g.intel=num(g.intel);g.iearn=num(g.iearn)||g.intel;g.tl=ob(g.tl);g.ms=ob(g.ms);g.fw=g.fw||'';g.deb=g.deb||'';g.log=ob(g.log);g.born=g.born||today();g.tr=Math.max(0,g.tr|0);g.trBest=Math.max(g.tr,g.trBest|0);g.rv=g.rv|0;g.mind=ob(g.mind);g.proj=Math.max(0,g.proj|0);g.def=isObj(g.def)?g.def:null;
 g.lay=[0,1,2].map(i=>{const s=Array.isArray(g.lay)&&g.lay[i];return isObj(s)&&Array.isArray(s.b)?{n:String(s.n||'').slice(0,24),b:s.b.filter(q=>Array.isArray(q)&&B[q[0]]&&isFinite(q[1])&&isFinite(q[2]))}:null});
 if(g.dc!=null&&!isObj(g.dc))delete g.dc;g.dc=ob(g.dc);if(g.dv!=null&&!isObj(g.dv))delete g.dv;delete g.bty;return g}
let G=migrate(get('sg.v1'));
// ---- saving. Two devices can both change the village before they sync, so each keeps its own totals (dv: device -> what it earned) and the hub
// adds them up (sgMix in hub/index.html, keep the two in step). ms (goals) and dc (each day's rewards) hold what they paid, so nothing pays twice.
// vn / tn count changes to the village / to training: the copy with more of them is the one that's kept.
const DEV=VIS?'v':(()=>{let d=get('mc.dev');if(typeof d!=='string'||!d){d='d'+Math.random().toString(36).slice(2,10);put('mc.dev',d)}return d})();
const DVK=['loot','iearn','raids','wins','rv','tr'],dvNum=x=>+x||0;
const paidOnce=()=>{let iearn=0,loot=0;Object.values(G.ms).forEach(v=>{if(v>1)iearn+=v});Object.values(G.dc).forEach(x=>{iearn+=dvNum(x.e)+dvNum(x.f)+dvNum(x.n);loot+=dvNum(x.h)+dvNum(x.c)});return {iearn,loot}};
const payDay=o=>{const d=today(),x=G.dc[d]=G.dc[d]||{};Object.keys(o).forEach(k=>{if(o[k])x[k]=o[k]})}; // e: yesterday's effort, f: first win, h: its hoard gold, n and c: night raid runes and gold
const vSig=g=>JSON.stringify([g.b,g.spent,g.proj,g.lay]),tSig=g=>JSON.stringify([g.tl,dvNum(g.iearn)-dvNum(g.intel)]);
function stamp(){if(VIS)return;if(!isObj(G.dc))G.dc={};const old=get('sg.v1'),p=paidOnce();
 if(!isObj(G.dv)){const q=paidOnceOf(old),z={};DVK.forEach(k=>z[k]=dvNum((old||G)[k])-(q[k]||0));z.s=z.loot+z.iearn+z.raids;G.dv={0:z}}
 const me=G.dv[DEV]||{},nx={};let ch=false;DVK.forEach(k=>{nx[k]=dvNum(G[k])-(p[k]||0)-Object.keys(G.dv).reduce((a,d)=>a+(d===DEV?0:dvNum(G.dv[d][k])),0);if(nx[k]!==dvNum(me[k]))ch=true});
 if(ch)G.dv[DEV]={...nx,s:dvNum(me.s)+1};
 if(G.vn==null)G.vn=dvNum((old||G).spent);if(G.tn==null)G.tn=old?dvNum(old.iearn)-dvNum(old.intel):0;
 if(old){if(vSig(old)!==vSig(G))G.vn=Math.max(G.vn,dvNum(old.vn))+1;if(tSig(old)!==tSig(G))G.tn=Math.max(G.tn,dvNum(old.tn))+1}}
// the first save after this arrives: what the copy on disk had already counted as list rewards (nothing, unless the hub got there first)
const paidOnceOf=g=>{let iearn=0;Object.values(isObj(g)&&isObj(g.ms)?g.ms:{}).forEach(v=>{if(v>1)iearn+=v});return {iearn,loot:0}};
const save=()=>{stamp();put('sg.v1',G)};
if(((get('sg.v1')||{}).v|0)<4&&get('sg.v1')){put('sg.v1.old',get('sg.v1'));save()} // keep the old copy, then write the new layout straight away, so the hub publishes it

// ---------- real life ----------
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return ymd(x)};
function life(){const h=get('hub.today.v1')||{},g=get('hub.game.v1')||{};const fresh=h.date===today(),zs=g.zones||{};
 const on=ZK2.filter(z=>zs[z]!==false);
 return {next:fresh&&typeof h.next==='string'?h.next.slice(0,40):'',done:fresh?h.done||0:0,total:fresh?h.total||0:0,tot:h.tot!=null?h.tot:g.tot||0,streak:h.streak||0,lv:h.lv||g.lv||1,zx:h.zx||{},dz:fresh?h.dz||{}:{},dayXP:fresh?h.dayXP||0:0,on:on.length?on:ZK2,cd:fresh?(h.cd!=null?h.cd:h.done||0):0,ct:fresh?(h.ct!=null?h.ct:h.total||0):0,zd:fresh?(h.zd&&typeof h.zd==='object'?h.zd:null):{},yd:h.yd||null,mode:fresh?h.mode||'':''}}
// remember which days you showed up (the hub only shares today), so readiness can see the last week
function logDay(){syncLife();const L=life();if(L.dayXP>0&&G.log[today()]!==L.dayXP){G.log[today()]=L.dayXP;const cut=addDays(today(),-14);Object.keys(G.log).forEach(d=>{if(d<cut)delete G.log[d]});save()}}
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

// Landmarks: one per life zone you use, free, placed for you. They grow with the zone and never shrink or disappear.
function syncLife(){if(EDIT||BATTLE)return false;const on=life().on,p=plotOf(thL());let ch=false,used=null;
 LIFET.forEach(t=>{let o=G.b.find(x=>x.t===t);const l=lifeLv(t);if(!o){if(!on.includes(B[t].z))return;let q=null;try{q=typeof spotFor==='function'&&spotFor(t);q=q&&(Array.isArray(q)?q:[q.x,q.y]);if(q&&!fits(t,q[0],q[1]))q=null}catch(e){q=null}
  used=new Set();G.b.forEach(x=>cellsOf(x).forEach(k=>used.add(k)));const m=G.b.find(x=>x.t==='th');q=q||findSpot(B[t].sz,used,p,m.x+1,m.y+1,.5);if(!q)return;G.b.push(o={t,x:q[0],y:q[1],l,life:1});ch=true}
  if(l>o.l){o.l=l;ch=true}});if(ch)save();return ch}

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
const LODGE10=12; // the last War Lodge level unlocks no warrior, so it brings room for more of them
const armySize=()=>10+(armL()>=10?LODGE10:0)+G.b.filter(o=>o.t==='yard').reduce((a,o)=>a+B.yard.space[Math.min(6,o.l)-1],0);
const limOf=(t,m)=>B[t].lim[Math.min(MAXM,m||thL())-1];
const unlockAt=t=>B[t].lim.findIndex(n=>n>0)+1;
const lifeLv=t=>1+Math.min(5,Math.floor((power().z[B[t].z]||0)/4)); // landmarks: zone power 0-20 gives level 1-6
const cityValue=()=>G.b.reduce((a,o)=>{const c=B[o.t].cost;return a+(B[o.t].cat==='life'?120*o.l:c.slice(0,o.l).reduce((p,q)=>p+q,0))},0); // what everything standing is worth, in credits at list price
const myPlot=()=>plotOf(thL());
function curPlot(){try{const b=BATTLE||fxStage();if(b&&b.plot)return b.plot}catch(e){}return myPlot()} // the land on screen: the battle's, else yours
const inPlot=(x,y,s,p)=>{p=p||myPlot();return x>=p.a&&y>=p.a&&x+s<=p.b&&y+s<=p.b};
const raidTime=tl=>tl<=2?60:tl<=5?75:90;
const storyTime=tl=>tl<=2?120:tl<=5?150:180; // story raids get room to finish the job: running out of time shouldn't be what costs the third star
const residents=()=>G.b.reduce((a,o)=>a+(o.t==='flats'?B.flats.res[Math.min(6,o.l)-1]:0),0);
const capL=(t,m)=>t==='th'?MAXM:t==='barracks'?Math.min(B[t].max,m||thL()):Math.min(B[t].max||6,LVCAP[(m||thL())-1]);
const price=c=>c==null?null:Math.max(1,Math.round(c*(1-power().disc/100)));   // Dojo discount
const buyCost=t=>price(B[t].cost[0]);
const upCost=o=>B[o.t].cat!=='life'&&o.l<(B[o.t].max||6)?price(B[o.t].cost[o.l]):null;
const perk=k=>G.b.reduce((a,o)=>a+((B[o.t].perk||{})[k]||0),0);
const FIRST_WIN=8;        // runes for the first win of the day
const hoardDay=()=>G.b.reduce((a,o)=>a+(o.t==='vault'?o.l:0),0); // gold the hoards pay with that win: outside the loot cap, so a hoard is never worth nothing
const dayGold=()=>{const L=life();return Math.max(0,Math.floor(L.tot/XPC)-Math.floor((L.tot-L.dayXP)/XPC))}; // gold today's real life has earned so far
const vaultBonus=()=>G.b.filter(o=>o.t==='vault').reduce((a,o)=>a+B.vault.loot[o.l-1],0);
const tLv=k=>Math.max(1,Math.min(TMAX,G.tl[k]||1));
const tCap=()=>Math.min(TMAX,armL());
const tOpen=k=>armL()>=T[k].unlock;
const tStat=(k,lv)=>{const g=Math.pow(GROW,lv-1);return {hp:Math.round(T[k].hp*g),dmg:Math.round(T[k].dmg*g*10)/10,heal:Math.round((T[k].heal||0)*g)}};
const rankOf=s=>{let i=0;RANKS.forEach((r,j)=>{if(s>=r[0])i=j});return {i,n:RANKS[i][1],next:RANKS[i+1]}};
const starsTot=()=>Object.keys(G.best).filter(k=>+k<STORY_N).reduce((a,k)=>a+G.best[k],0);
function manorUnlocks(m){const out=[];Object.keys(B).forEach(t=>{if(t==='th')return;const a=limOf(t,m),b=limOf(t,m+1);if(b>a)out.push(a?`+${b-a} ${B[t].n}`:`${B[t].n} (new)`)});
 const c0=LVCAP[m-1],c1=LVCAP[m];if(c1>c0)out.unshift(`level ${c1} upgrades`);out.push(`War Lodge ${m+1}`);if(PLOT[m]>PLOT[m-1])out.push('more land');return out}
function nextGoal(){const m=thL();if(m<MAXM)return {n:`Hall ${m+1}`,cost:price(B.th.cost[m]),have:credits(),th:1};
 let best=null;G.b.forEach(o=>{const c=upCost(o);if(c!=null&&o.l<capL(o.t)&&(!best||c<best.cost))best={n:`${B[o.t].n} ${o.l+1}`,cost:c,have:credits(),o}});return best}
// the real-life action that would help most right now
function lifePrompt(){const p=power(),L=p.L,on=L.on;
 const nn=nextCrew(),nd=L.next?`Finish '${L.next}'${nn>1?` and ${nn-1} more`:''}`:nn>1?`Finish ${nn} more directives`:'Finish a directive';
 if(!raidsLeft()&&raidsMax()<4)return `${nd} to train another crew.`;
 if(!raidsLeft())return 'All 4 crews used today. Back tomorrow: the real work happens outside Siege.';
 const say={forge:'Train today: +10% warrior damage.',lab:'Log your food today: +5% warrior health, +10% healing.',vault:'Do a money task today: +10% raid loot.',dojo:'Keep a standard today: 5% off everything you build.',sanctum:'Take time for your mind today: Thunder Call starts ready.'};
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
const KIT=40;let KIT_ON=false;
// City restoration: an endless cosmetic credit sink once every upgrade is done. Lights a district on the skyline, +10 Intel,
// counts toward rank. No power, so balance is untouched.
const PROJ_BASE=400,PROJ_GROW=1.1,PROJ_INTEL=10;
const projCost=()=>Math.round(PROJ_BASE*Math.pow(PROJ_GROW,G.proj));
const projOpen=()=>!nextGoal()&&!(typeof recommend==='function'&&recommend()); // only once nothing is left to build or upgrade

// ---------- goals: one-off wins that pay Intel ----------
const catN=c=>G.b.filter(o=>B[o.t].cat===c).length;
const MS=[
 ['m2','Upgrade your Hall to level 2',()=>thL()>=2,15],['m3','Hall level 3',()=>thL()>=3,25],['m4','Hall level 4',()=>thL()>=4,35],['m5','Hall level 5',()=>thL()>=5,50],['m6','Hall level 6',()=>thL()>=6,65],['m7','Hall level 7',()=>thL()>=7,80],['m8','Hall level 8',()=>thL()>=8,100],['m9','Hall level 9',()=>thL()>=9,120],['m10','Hall level 10',()=>thL()>=10,150],
 ['w1','Win your first raid',()=>G.wins>=1,10],['w5','Win 5 raids',()=>G.wins>=5,15],['w15','Win 15 raids',()=>G.wins>=15,25],['w40','Win 40 raids',()=>G.wins>=40,40],['w100','Win 100 raids',()=>G.wins>=100,80],
 ['s10','Earn 10 stars',()=>starsTot()>=10,15],['s30','Earn 30 stars',()=>starsTot()>=30,30],['s60','Earn 60 stars',()=>starsTot()>=60,45],['s100','Earn 100 stars',()=>starsTot()>=100,70],['s150','Three-star the whole story (150)',()=>starsTot()>=150,150],['c2s','Open chapter 2',()=>chapterOpen(1),20],['c5s','Open chapter 5',()=>chapterOpen(4),80],['rv1','Win a rival raid',()=>G.rv>=1,10],['rv25','Win 25 rival raids',()=>G.rv>=25,40],['tr600','Reach the Wolf league',()=>G.trBest>=600,40],['tr1300','Reach the Dragon league',()=>G.trBest>=1300,80],
 ['c2','Build 2 Ballistas',()=>count('cannon')>=2,10],['t1','Build an Archer Tower',()=>count('tower')>=1,10],['o1','Build a Stone Thrower',()=>count('mortar')>=1,15],['kn1','Get the wolves: build a Wolf Den',()=>count('kennel')>=1,15],['fk1','Build a Sky Harpoon',()=>count('flak')>=1,15],['hs1','Build a Frost Horn',()=>count('hose')>=1,20],['cl1','Hide a Thor\'s Stone',()=>count('coil')>=1,25],['gt1','Build a Dragon\'s Breath',()=>count('gat')>=1,35],['d30','Run 30 defences at once',()=>catN('def')>=30,80],
 ['b12','Lay 16 walls',()=>count('wall')>=16,10],['b24','Lay 60 walls',()=>count('wall')>=60,20],['b150','Lay 150 walls',()=>count('wall')>=150,40],['b260','Lay all 260 walls',()=>count('wall')>=260,80],['wl4','40 walls at level 4 or better',()=>G.b.filter(o=>o.t==='wall'&&o.l>=4).length>=40,40],['x2','Bury 2 Fire Pots',()=>count('mine')>=2,10],['oi1','Lay some Black Ice',()=>count('oil')>=1,15],
 ['f5','House 30 villagers',()=>residents()>=30,10],['f100','House 100 villagers',()=>residents()>=100,30],['f400','House 400 villagers',()=>residents()>=400,80],['yd3','Run 3 War Camps',()=>count('yard')>=3,25],
 ['l6','Light 6 Torches',()=>count('lamp')>=6,10],['tr10','Plant 10 Pines',()=>count('tree')>=10,10],['st','Raise an Odin Statue',()=>count('statue')>=1,15],['fn','Find a Sacred Spring',()=>count('fountain')>=1,15],['gr','Build the Boat Shed',()=>count('garage')>=1,20],['hp','Raise the Stone Circle',()=>count('helipad')>=1,30],['ct','Build the Duelling Ring',()=>count('court')>=1,20],
 ['a3','War Lodge 3: unlock Halvar',()=>armL()>=3,20],['a4','War Lodge 4: unlock The Jarl',()=>armL()>=4,30],['a6','War Lodge 6: unlock Skuld',()=>armL()>=6,50],['a8','War Lodge 8: unlock Grimnir',()=>armL()>=8,90],['a10','War Lodge 10',()=>armL()>=10,120],
 ['r2','Train any warrior to level 2',()=>Object.keys(T).some(k=>tLv(k)>=2),10],['r5','Train any warrior to level 5',()=>Object.keys(T).some(k=>tLv(k)>=5),50],
 ['lm3','Grow a landmark to level 3',()=>G.b.some(o=>o.life&&o.l>=3),25],['z5','Power level 5 in any life zone',()=>Object.values(power().z).some(v=>v>=5),20],['z10','Power level 10 in every zone',()=>Object.values(power().z).every(v=>v>=10),100],
 ['k3','Reach the rank of Night watch',()=>G.spent>=500,15],['k5','Reach the rank of Shieldbearer',()=>G.spent>=2000,40],['k8','Become a Legend of the North',()=>G.spent>=10000,150]];
const msReady=()=>MS.filter(m=>!G.ms[m[0]]&&m[2]()).length;

// ---------- hideouts and loot ----------
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---- Story mode: 5 chapters of 10 levels. 1 star on a level opens the next; a chapter opens with 18 of the previous chapter's 30 stars.
const CHAPTERS=['The Fishing Coast','The Pine March','The Iron Hills','The Frozen Reach','Valhalla\'s Gate'];
const NAMES=['Beach camp','Net menders','The boatyard','The smokehouse','Crooked jetty','Fish market','Harbour watch','Whalebone cove','Smuggler\'s inlet','Harbourmaster',
 'Logging camp','The high perch','Hunters\' rest','Charcoal pits','Wolf hollow','Timber fort','Twin clearings','Bramble gap','The dark path','The Forest Chief',
 'The ore works','Lookout hill','Black keep','The miners\' door','Smelting sheds','Cold gully','The slick road','Eagle crag','Broken bridges','The Iron King',
 'Scattered farms','Rings of ice','The mossy mound','Wolf pass','Snowbound fort','Frost towers','The open hoard','Cracked ice','Dragon\'s roost','The Ice Queen',
 'The empty throne','Gatehouse lane','The gold rooms','Raven roost','Far islands','Howling pass','The blind side','Thunder keep','The last bridge','Valhalla'];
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
// Loot follows difficulty: hitting hideouts below your Manor pays less, harder ones pay more.
const relMult=(tier,m)=>{const d=tier-(m||thL());return d>=3?1.6:d===2?1.4:d===1?1.2:d===0?1:d===-1?.9:d===-2?.5:d===-3?.25:.08};
// loot bonuses (vaults + Vault zone + today + streak) add up, capped at +40% in total
const LOOT_CAP=40;
const lootBonus=()=>Math.min(LOOT_CAP,Math.round(vaultBonus()*100)+power().loot);
const lootMult=()=>1+lootBonus()/100;
// what a target would pay for 3 stars now (story: only the stars you don't have yet)
function lootPreview(e){return payout(e,3,e.rival?0:Math.min(3,G.best[e.id]||0))}
// ---- Rival raids: other players' latest bases (the hub fills mc.opp), or bot rivals when there are none. Defenders lose nothing.
const LEAGUES=[[0,'Oar'],[150,'Shield'],[350,'Axe'],[600,'Wolf'],[900,'Raven'],[1300,'Dragon'],[1800,'Valhalla']];
const leagueOf=tr=>{let i=0;LEAGUES.forEach((l,j)=>{if(tr>=l[0])i=j});return {i,n:LEAGUES[i][1],next:LEAGUES[i+1]}};
function trophyDelta(stars,me,opp){const d=(opp-me)/25;return stars?Math.max(4,Math.min(30,Math.round(8+5*stars+d))):-Math.max(3,Math.min(20,Math.round(10-d)))}
const BOTS=['Ragnhild','Torsten','Ylva','Sten','Freydis','Ulf','Hilda','Gorm','Runa','Leif'];
// a rival's published block: items as {t,x,y,l} or, half the size, [t,x,y,l]. Older snapshots (before the half-unit grid) are upgraded the same way old saves are.
function cleanBase(sb){if(!sb||!Array.isArray(sb.b))return null;const key=sb.v+JSON.stringify(sb.b);if(CLEAN.has(key))return CLEAN.get(key);
 let L=sb.b.slice(0,700).map(o=>Array.isArray(o)?{t:o[0],x:o[1],y:o[2],l:o[3]}:o).filter(o=>o&&B[o.t]).map(o=>({t:o.t,x:o.x==null?NaN:+o.x,y:o.y==null?NaN:+o.y,l:clampL(o.t,o.l)}));let res=null;
 if(L.some(o=>o.t==='th')){const n={};L=oneManor(L).filter(o=>(n[o.t]=(n[o.t]||0)+1)<=B[o.t].lim[MAXM-1]);if(!((sb.v|0)>=4||L.some(o=>o.t==='yard')))L=toV4({b:L}).b;else settle(L,L.find(o=>o.t==='th').l);res=L} // every v4 base has a yard, so a snapshot sent without its version is still read right
 if(CLEAN.size>40)CLEAN.clear();CLEAN.set(key,res);return res}
const CLEAN=new Map();
// A base pays (and is matched) by how built-up its defences really are, not just its Manor: at least half the defences
// that Manor level allows. Stops a Manor-rushed base with 1-2 defences paying out like a full one.
function defTier(b){const n=b.filter(o=>DEFS.includes(o.t)).length;let t=1;for(let m=1;m<=MAXM;m++){const need=DEFS.reduce((a,d)=>a+limOf(d,m),0)*.5;if(n>=need)t=m}return t}
function rivals(){const m=thL(),out=[];let opp=get('mc.opp');if(!Array.isArray(opp))opp=[];
 opp.forEach(o=>{const b=o&&cleanBase(o.sb);if(!b)return;const tl=Math.max(1,Math.min(MAXM,(o.sb.m|0)||b.find(x=>x.t==='th').l,defTier(b)));out.push({tl,name:String(o.tag||'Rival').slice(0,24),b,rival:{uid:o.uid,tr:Math.max(0,o.sb.tr|0),lv:o.lv|0}})});
 out.sort((a,c)=>Math.abs(a.tl-m)-Math.abs(c.tl-m)||Math.abs(a.rival.tr-G.tr)-Math.abs(c.rival.tr-G.tr));
 let pick=out.filter(e=>Math.abs(e.tl-m)<=1).slice(0,3);if(!pick.length)pick=out.slice(0,3);const real=pick.length>0;
 if(!real){let h=0;for(const c of today())h=(h*31+c.charCodeAt(0))|0;pick=[0,1,2].map(k=>{const tl=Math.max(1,Math.min(MAXM,m-1+k)),e=genBase(h+k*1013+G.raids*7,tl,.7,BOTS[Math.abs(h+k*3+G.raids)%BOTS.length],-1);return {tl,name:e.name,b:e.b,rival:{uid:'bot'+k,tr:Math.max(0,G.tr+(k-1)*60),bot:1}}})}
 pick.forEach((e,k)=>{e.id=200+k});pick.real=real;return pick}
// An enemy base: how much of what that Manor level allows it owns (frac), at slightly mixed levels, laid out like a real base.
const GENB=new Map(); // laid-out bases are kept: screens ask for the same ones again and again
function genBase(seed,tl,frac,name,id){const key=[seed,tl,frac,name,id].join('|'),old=GENB.get(key);if(old)return old;
 const r=rng(seed),cap=LVCAP[tl-1],b=[{t:'th',l:tl}],lv=()=>Math.max(1,cap-(r()<.45?1:0)-(frac<.7&&r()<.5?1:0)),n=t=>Math.round(limOf(t,tl)*frac),add=(t,k,l)=>{for(let i=0;i<k;i++)b.push({t,l:l||lv()})};
 add('barracks',1,Math.max(1,tl-(r()<.5?1:0)));['vault','cannon','yard'].forEach(t=>add(t,Math.max(1,n(t))));['tower','mortar','kennel','flak','hose','coil','gat','flats'].forEach(t=>add(t,n(t)));
 LIFET.forEach((t,i)=>{if(i<2+tl)add(t,1)});
 const wl=lv();for(let i=0;i<n('wall');i++)b.push({t:'wall',l:Math.max(1,wl-(r()<.12?1:0))});['mine','spikes','oil'].forEach(t=>add(t,n(t),1));['tree','lamp','bench'].forEach(t=>add(t,Math.round(limOf(t,tl)*.6),1));if(tl>=4)add('garage',1,1);if(tl>=3)add('statue',1,1);if(tl>=5)add('court',1,1);if(tl>=6)add('helipad',1,1);['fountain','truck','board'].forEach(t=>add(t,Math.min(2,limOf(t,tl)),1));
 const e={id,tl,name,b:safeArrange(b.map(o=>({...o,x:0,y:0})),tl,typeof laStyleFor==='function'?laStyleFor(seed):['boxes','ring','fort'][Math.floor(r()*3)],seed%9973)};if(GENB.size>90)GENB.clear();GENB.set(key,e);return e}
const ENEMY={}; // story levels, laid out by hand-written plans (13-story.js). Copies: nobody can change the shared base by accident
function enemy(i){if(!ENEMY[i]){const f=i*STORY_M/STORY_N%1,g=typeof storyBase==='function'?storyBase(i):genBase(9001+i*77,tierOf(i),i%CH===CH-1?Math.max(.95,.6+.4*f):.6+.4*f,NAMES[i],i),b=g.b.map(o=>({...o}));settle(b,g.tl);ENEMY[i]={...g,b}}
 return {...ENEMY[i],b:ENEMY[i].b.map(o=>({...o}))}}
let RIV=null;const hideout=id=>id>=200?(RIV||rivals())[id-200]:enemy(id);
