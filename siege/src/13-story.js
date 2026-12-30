// ---------- story bases: 50 levels, each built round one idea ----------
// storyBase(i) takes what genBase(i) would give that level (same buildings, same levels, so balance stays with the engine) and lays it out
// to the plan below. STORY_TIP[i] is the one-line hint for the scout card. On screen: s = bottom left, e = bottom right, n = top right,
// w = top left. s: style, t: turn (0 opens to s, 4 to n, 1 to e, 5 to w), o: arrange options, ck: what must be true for the hint to be fair.
const STORY=[
 // The Fishing Coast: one lesson at a time
 {s:'ring',t:0,ck:{open:'s'},tip:'Walls cover the back of the Hall. The bottom left is wide open, so start there.'},
 {s:'ring',t:4,o:{ward:'cannon'},ck:{open:'n'},tip:'The only Ballista has walls on its bottom side. Come at it from the top right.'},
 {s:'ring',t:0,o:{shape:'line'},tip:'One long wall on the bottom left. Every other side is open, so walk round it.'},
 {s:'ring',t:0,o:{shape:'corner'},tip:'Both bottom sides are blocked. Drop your crew at the top and the walls do nothing.'},
 {s:'ring',t:4,o:{side:{cannon:'n'}},ck:{open:'n',side:{cannon:'n'}},tip:'The open side faces the Ballista, top right. Take the Ballista first, then the Hall.'},
 {s:'ring',t:1,o:{ward:'vault'},ck:{open:'e'},tip:'The box round the hoard is one piece short, bottom right. Your crew finds a gap by itself.'},
 {s:'ring',t:0,o:{ward:'cannon'},ck:{shut:'cannon'},tip:'This Ballista is boxed right in. Astrid shoots over walls, so bring a few of her.'},
 {s:'ring',t:0,o:{gap:{side:'s',n:1}},ck:{gap:'s',trap:1},tip:'One gap, bottom left, with a Fire Pot buried in it. Send one warrior ahead.'},
 {s:'boxes',t:0,ck:{shut:'th',in:['vault']},tip:'No way in this time: Hall and hoard are walled up. Olaf opens a wall fastest.'},
 {s:'boxes',t:0,ck:{shut:'th',in:['vault'],apart:1},tip:'Boss. The Hall and the hoard have a room each, with Fire Pots outside. One breach won\'t get you both.'},
 // The Pine March: ways in that aren't
 {s:'funnel',t:0,ck:{shut:'th'},tip:'Two arms steer you up the bottom left, over the Fire Pots. Go round the back instead.'},
 {s:'boxes',t:0,o:{inside:['tower']},ck:{shut:'th',in:['tower']},tip:'The Archer Tower is locked in behind walls and sees a long way. Don\'t stand about.'},
 {s:'boxes',t:0,o:{clear:['cannon'],side:{cannon:'s'}},ck:{out:['cannon'],side:{cannon:'s'}},tip:'Both Ballistas stand out the front, bottom left. The top right has none.'},
 {s:'boxes',t:0,o:{inside:['mortar']},ck:{in:['mortar']},tip:'Your first Stone Thrower, behind walls. It can\'t hit anyone right beside it, so get in close.'},
 {s:'ring',t:0,o:{clear:['kennel'],side:{kennel:'e'}},ck:{out:['kennel'],side:{kennel:'e'}},tip:'Wolves on the bottom right. Let Bjorn meet them first, or land somewhere else.'},
 {s:'fort',t:0,ck:{shut:'th',dbl:1},tip:'The huts outside are bait and the Hall has double walls. Bring Olaf and keep your crew together.'},
 {s:'spread',t:0,ck:{shut:'th',in:['vault'],apart:1},tip:'The Hall and the hoard sit in boxes of their own. Pick one and finish it.'},
 {s:'ring',t:0,o:{gap:{side:'e',n:2}},ck:{gap:'e',trap:1},tip:'The gap on the bottom right is a trap: Fire Pots and spikes. Making your own hole is safer.'},
 {s:'funnel',t:5,ck:{shut:'th'},tip:'The funnel opens top left and it\'s full of traps. Any other side is quieter.'},
 {s:'boxes',t:0,ck:{shut:'th',in:['vault']},tip:'Boss. A room for nearly everything. Break in at one corner and work inwards.'},
 // The Iron Hills: know what you're walking into
 {s:'boxes',t:1,o:{inside:['mortar'],want:{mortar:0}},ck:{in:['mortar'],mid:['mortar']},tip:'A Stone Thrower beside the Hall covers most of the village. Spread your crew out.'},
 {s:'ring',t:0,o:{shut:1,inside:['tower'],want:{tower:0}},ck:{in:['tower'],mid:['tower']},tip:'Both Archer Towers stand over the middle, and they hit flyers too. Come in on foot.'},
 {s:'fort',t:0,ck:{shut:'th',dbl:1},tip:'Double walls round the keep. One Olaf gets you halfway, so bring two.'},
 {s:'ring',t:0,o:{gap:{side:'n',n:2}},ck:{gap:'n'},tip:'The front is shut, but there\'s a side door on the top right. Mind the spikes.'},
 {s:'street',t:0,ck:{shut:'th'},tip:'Long sheds with lanes between them. Take one shed at a time and stay out of the lanes.'},
 {s:'funnel',t:0,o:{clear:['hose'],side:{hose:'s'}},ck:{out:['hose'],side:{hose:'s'},mouth:'hose'},tip:'The Frost Horn blows you back down the funnel, bottom left. Start from another side.'},
 {s:'ring',t:0,o:{gap:{side:'e',n:3}},ck:{gap:'e',trap:1},tip:'The easy way in is bottom right, and it\'s icy and full of Fire Pots. Send the cheap crew through first.'},
 {s:'boxes',t:0,o:{side:{flak:'w',tower:'w'}},ck:{side:{flak:'w',tower:'w'}},tip:'Everything that shoots upwards is on the top left. Brynhild can glide in from the bottom right.'},
 {s:'islands',t:0,ck:{shut:'th'},tip:'Little walled islands with Fire Pots on the paths between. Clear one before you start the next.'},
 {s:'boxes',t:1,o:{inside:['mortar']},ck:{in:['mortar'],shut:'th'},tip:'Boss. Two Stone Throwers well inside. Get somebody in beside them early.'},
 // The Frozen Reach: it all looks expensive because it is
 {s:'spread',t:0,ck:{shut:'th'},tip:'Defences in single boxes, right out to the edges. Two small crews beat one big one here.'},
 {s:'ring',t:0,o:{shut:1},ck:{shut:'th',deep:2},tip:'Rings inside rings. Go straight through on one line, don\'t wander round.'},
 {s:'street',t:1,o:{inside:['coil']},ck:{in:['coil']},tip:'That mossy mound isn\'t a mound. It\'s Thor\'s Stone, and it zaps anyone who gets close.'},
 {s:'funnel',t:1,o:{clear:['kennel'],side:{kennel:'e'}},ck:{side:{kennel:'e'},mouth:'kennel'},tip:'The funnel opens bottom right, with wolves at the mouth. Land on the top left.'},
 {s:'fort',t:0,o:{clear:['cannon'],inside:['mortar']},ck:{out:['cannon'],in:['mortar']},tip:'The Ballistas outside are bait. The Stone Throwers behind the walls do the damage.'},
 {s:'boxes',t:0,o:{side:{tower:'s'}},ck:{side:{tower:'s'}},tip:'Every Archer Tower is on the bottom left. Start top right and they\'ll be late to the party.'},
 {s:'ring',t:0,o:{gap:{side:'s',n:3}},ck:{gap:'s',trap:1,in:['vault']},tip:'A hoard with its front door open, bottom left. It\'s trapped, obviously.'},
 {s:'islands',t:1,o:{side:{flak:'e',tower:'e'}},ck:{side:{flak:'e',tower:'e'}},tip:'Everything that shoots upwards is on the bottom right. Fly in from the top left.'},
 {s:'fort',t:0,o:{inside:['gat'],want:{gat:0}},ck:{in:['gat'],mid:['gat']},tip:'Your first Dragon\'s Breath, right by the Hall. Send Halvar in to soak it up.'},
 {s:'ring',t:0,o:{shut:1},ck:{shut:'th',deep:2,in:['vault']},tip:'Boss. Loops of wall round three hoards and the Hall. Save an Olaf for the last wall.'},
 // Valhalla's Gate: everything at once
 {s:'spread',t:2,ck:{off:1,shut:'th'},tip:'The Hall isn\'t in the middle. Find it before you drop anyone.'},
 {s:'street',t:0,ck:{shut:'th'},tip:'Lanes with a gate at the end, and traps in the gates. Go through a wall, not a gate.'},
 {s:'boxes',t:0,o:{inside:['vault'],want:{vault:0}},ck:{in:['vault'],mid:['vault']},tip:'Three hoards packed round the Hall. The loot is all in the middle.'},
 {s:'ring',t:0,o:{inside:['flak','tower'],want:{flak:.1,tower:.25}},ck:{in:['flak','tower']},tip:'Everything that hits flyers is behind walls near the middle. Leave Brynhild at home.'},
 {s:'islands',t:0,o:{inside:['coil','gat']},ck:{shut:'th',in:['gat']},tip:'Islands again, with a Dragon\'s Breath on one. Tap it to see its range, then start out of reach.'},
 {s:'funnel',t:4,o:{clear:['hose'],side:{hose:'n'}},ck:{side:{hose:'n'},mouth:'hose'},tip:'The funnel opens top right, with a Frost Horn to keep you in it. Come from the bottom.'},
 {s:'boxes',t:1,o:{side:{flak:'n',tower:'n'}},ck:{side:{flak:'n',tower:'n'}},tip:'Nothing on the bottom left can shoot upwards. That\'s your way in by air.'},
 {s:'fort',t:0,o:{inside:['mortar','gat']},ck:{shut:'th',dbl:1,in:['mortar','gat']},tip:'Double walls, and the heavy defences are inside them. Olaf first, everybody else after.'},
 {s:'ring',t:0,o:{gap:{side:'n',n:3}},ck:{gap:'n',trap:1},tip:'One way in, top right, and they know you\'ll use it. Make a second hole to split their fire.'},
 {s:'boxes',t:0,ck:{shut:'th',in:['vault','mortar','gat']},tip:'The last one. Rooms everywhere and no soft side. Scout it, pick a corner and commit.'}];
const STORY_TIP=STORY.map(q=>q.tip);
// is the hint true of this base? (also used by the tests)
function storyFair(b,ck){if(!ck)return true;const R=laRead(b,(b.find(o=>o.t==='th')||{l:1}).l),G=R.G,rm=laRooms(R.g,[]),C=(R.plot.a+R.plot.b)/2,of=t=>b.filter(o=>o.t===t),at=o=>Math.round(o.y*2)*G+Math.round(o.x*2),c=o=>{const s=laSz(o.t)/2;return [o.x*2+s,o.y*2+s]},th=of('th')[0],tc=c(th),half=(X,Y,d,m)=>d==='s'?Y>m[1]:d==='n'?Y<m[1]:d==='e'?X>m[0]:X<m[0];
 const inn=o=>rm.room[at(o)]>0,holes=((b.info||{}).holes||[]);
 if(ck.shut&&!of(ck.shut).every(inn))return false;if(ck.in&&!ck.in.every(t=>of(t).every(inn)))return false;if(ck.out&&ck.out.some(t=>of(t).some(inn)))return false;
 if(ck.side)for(const t in ck.side)if(!of(t).every(o=>half(...c(o),ck.side[t],[C,C])))return false;
 if(ck.apart&&of('vault').some(o=>rm.room[at(o)]===rm.room[at(th)]))return false;if(ck.deep&&rm.deep[at(th)]<ck.deep)return false;
 if(ck.off&&Math.max(Math.abs(tc[0]-C),Math.abs(tc[1]-C))<4)return false;if(ck.mid&&!ck.mid.every(t=>of(t).some(o=>{const q=c(o);return Math.max(Math.abs(q[0]-tc[0]),Math.abs(q[1]-tc[1]))<=8})))return false;
 const d=ck.open||ck.gap;if(d){if(!holes.length)return false;const m=ck.gap?tc:[holes.reduce((a,h)=>a+h[0],0)/holes.length,holes.reduce((a,h)=>a+h[1],0)/holes.length];const w=b.filter(o=>o.t==='wall'),wc=[w.reduce((a,o)=>a+o.x*2,0)/w.length,w.reduce((a,o)=>a+o.y*2,0)/w.length];if(ck.open?!half(m[0],m[1],d,wc):!holes.every(h=>half(h[0],h[1],d,tc)))return false}
 if(ck.dbl){const w=(x,y)=>R.g.occ[y*G+x]===1;let n=0;for(let y=0;y<G-1;y++)for(let x=0;x<G-1;x++)if(w(x,y)&&w(x+1,y)&&w(x,y+1)&&w(x+1,y+1))n++;if(n<12)return false}
 if(ck.mouth&&!of(ck.mouth).some(o=>{const q=c(o);return holes.some(h=>laD(h[0]+.5-q[0],h[1]+.5-q[1])<=7)}))return false;
 if(ck.trap&&!holes.some(h=>b.some(o=>B[o.t].cat==='trap'&&Math.max(Math.abs(o.x*2-h[0]),Math.abs(o.y*2-h[1]))<=1)))return false;
 return true}
// How strong each level's defences and buildings are, next to the usual for its Hall. Fitted by simulation (ECONOMY.md, "Story levels") so that a player
// who has only just reached that Hall can take all 3 stars. Refit after changing raiders, defences or layouts.
const STORY_K=[0.71,0.73,0.83,0.55,0.63,0.68,0.59,0.47,0.67,0.44,0.54,0.44,0.55,0.55,0.54,0.51,0.77,0.58,0.54,0.36,0.5,0.45,0.58,0.63,0.59,0.59,0.63,0.47,0.41,0.63,0.63,0.63,0.66,0.67,0.54,0.59,0.59,0.59,0.89,0.55,0.62,0.73,0.59,0.68,0.61,0.55,0.55,0.67,0.63,0.58];
const STORY_MEMO={};
// {id,tl,name,b,tip}, kept and handed out again like genBase's (copy before changing it). Pass e to lay out a list you already have; otherwise it asks genBase with the same numbers enemy() uses.
function storyBase(i,e){const q=STORY[i];if(!e){const f=i*STORY_M/STORY_N%1;e=genBase(9001+i*77,tierOf(i),i%CH===CH-1?Math.max(.95,.6+.4*f):.6+.4*f,NAMES[i],i)}if(!q)return e;
 const key=e.b.length+':'+e.b.reduce((a,o)=>(a*31+o.t.charCodeAt(0)*7+o.t.length+o.l)%1000003,7);let m=STORY_MEMO[i];
 if(!m||m.key!==key){let b=null;for(let k=0;k<8;k++){const c=arrange(e.b,e.tl,q.s,i*53+k*7+1,Object.assign({turn:q.t|0},q.o||{}));if(!b)b=c;if(storyFair(c,q.ck)){b=c;break}}m=STORY_MEMO[i]={key,b}}
 if(m.e!==e){m.e=e;m.out=Object.assign({},e,{b:m.b,tip:q.tip})}return m.out}
