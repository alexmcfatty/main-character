// ---------- The bay: a seaside town she brings back, one place at a time (see haven/SHOW.md) ----------
// BAY_open(back) shows it full screen (back = what to run when she presses Back, otherwise she lands on the homestead), BAY_close(), BAY_on(),
// BAY_due() choices waiting, BAY_card() -> {n}, BAY_snap(size) -> a small picture, BAY_cast() -> locals who might order something
// S.town = ids in the order she chose. Once = open again, twice = thriving.
// at: where the picture stands, b: the ground it covers, f: what the camera looks at, st: where people stand [x,y,facing], in map units
const BAY_AT={
 bakery:{n:'Bakery',at:[23.6,17.3],b:[23.6,17.3,28.4,23],f:[26,20.5,1.6],st:[[25,23.9,5],[27,24.3,6]],
  win:'Warm bread and the smell of it down the whole street.',more:'Loaves out the front and a bike for deliveries.',
  tx:['The oven is cold, but someone keeps the step swept.','The oven\'s lit again. You can smell it from the jetty by six.','There\'s a queue by seven, and nobody in it minds.'],
  who:[['dot','Dot','the baker','Hums to the dough. Says it rises better.'],['kip','Kip','the apprentice','Has burnt one tray. Talks about it like a war.']]},
 cafe:{n:'Cafe',at:[29.3,16.2],b:[29.3,16.2,34,23.2],f:[31.6,20,1.6],st:[[32.4,24,5],[30.5,24.2,7]],
  win:'A table in the sun with your name on it.',more:'Umbrellas, hanging baskets and a second table for Bert.',
  tx:['The chairs are stacked under a sheet, all counted, all there.','Two tables, one good machine, and cake that sells out by eleven.','Every table\'s taken. Bert has kept his since the first morning.'],
  who:[['marnie','Marnie','runs the cafe','Knows your order before you\'ve parked.'],['sol','Sol','on the coffee','Draws a duck in every cup. It\'s always a duck.']]},
 books:{n:'Bookshop',at:[35.2,17.6],b:[35.2,17.6,39.2,23.1],f:[37.2,20.5,2.4],st:[[37,24,5],[38.6,24.1,6]],
  win:'A window full of books, and a cat asleep in it.',more:'A trolley outside and one very good chair.',
  tx:['The shelves are dusted every Friday. Nobody admits to doing it.','Ines will find you the right book, then talk you into two more.','The chair out front has a waiting list. The cat ignores it.'],
  who:[['ines','Ines','the bookseller','Reads the last page first and won\'t apologise.'],['ned','Ned','on the trolley','Alphabetical by how much he liked them.']]},
 florist:{n:'Florist',at:[17.6,32],b:[17.6,32,23.2,37.9],f:[20.5,34.5,1.3],st:[[24.1,33.4,3],[24.3,36,4]],
  win:'Buckets of colour along the footpath.',more:'Roses over the door and a full glasshouse.',
  tx:['The glasshouse is empty, though something green is having a go.','Buckets out by eight. Colm sneezes until nine.','Roses right over the door. The whole street smells of them.'],
  who:[['colm','Colm','the florist','Allergic to nearly everything he sells.'],['posy','Posy','his niece','Names every plant. The fern is Gary.']]},
 cinema:{n:'Little cinema',at:[16.9,24.8],b:[16.9,24.8,23.4,30.2],f:[20.4,27.5,2.6],st:[[24.1,26.6,3],[24.2,29,4]],
  win:'One screen, sixty seats and a choc top.',more:'The lights on out front, and popcorn by the door.',
  tx:['The posters are down, but the seats are brushed and waiting.','One film a week, twice on Saturday, and it always starts late.','A full house on Fridays. People dress up for it now.'],
  who:[['reg','Reg','the projectionist','Asleep by the second reel. Never misses a change.'],['june','June','on tickets','Cries at the ads.']]},
 hall:{n:'Town hall',at:[15.2,14.2],b:[15.2,14.2,20.8,22.6],f:[18,19,3.2],st:[[18.6,23.4,1],[17.2,23.5,2]],
  win:'A clock that\'s right, and dances on a Saturday.',more:'Gardens round the steps and lamps by the door.',
  tx:['The clock says ten past ten. It\'s been a long ten past ten.','The clock is going again, four minutes fast, which suits everyone.','Dances, meetings, one very serious cake stall. Book early.'],
  who:[['bev','Bev','runs the hall','On every committee. Started three of them.'],['tom','Old Tom','winds the clock','Keeps it fast so he\'s never late.']]},
 school:{n:'School',at:[8,24.5],b:[8,24.5,15,31.7],f:[11.4,28.5,1.8],st:[[12.6,32.6,2],[10.8,32.7,0]],
  win:'A bell at nine and the sound of kids at three.',more:'Swings, a veggie patch and a row of flags.',
  tx:['The desks are in rows and the bell is polished. It just needs kids.','Eleven kids, one bell, and a goat who thinks it\'s enrolled.','Thirty kids now, and the goat has its own hook for its bag.'],
  who:[['tran','Miss Tran','teaches everyone','Can hear a lolly wrapper through a wall.'],['gus','Gus','aged eight','Rings the bell. Rings it again.']]},
 surf:{n:'Surf club',at:[28.2,44.6],b:[28.2,44.6,34.3,50.2],f:[31.4,47.4,2],st:[[34.9,46,1],[34.6,51,7]],
  win:'Flags on the beach and someone watching the water.',more:'A deck upstairs, boards along the rail and lunch with a view.',
  tx:['The doors are down, and the boards are waxed and waiting.','The flags are up from eight, and Lil sees everything.','Fish and chips on the deck. Best seats in the bay.'],
  who:[['lil','Lil','watches the water','Has never once been wrong about a rip.'],['macca','Macca','on the grill','One recipe. It\'s a good one.']]},
 band:{n:'Bandstand and park',at:[30,30],b:[27.6,27.6,32.5,32.5],f:[30,30.4,2],st:[[32.6,33.9,4],[28.2,34,6]],
  win:'Music over the grass on a warm evening.',more:'Lights in the roof, flowers all round and a proper band.',
  tx:['The paint has faded, but the lawn is mown every week.','The Tuesday Band plays on Thursdays. Nobody knows why.','Rugs on the lawn, lights in the roof, and one more song.'],
  who:[['arthur','Arthur','on the cello','Knows nine tunes and plays them all at once.'],['pip','Pip','on the drum','Has one drum and plenty of opinions.']]},
 market:{n:'Market',at:[43.6,29.6],b:[43.5,29.5,50,35],f:[46.8,32.2,1],st:[[43,33.4,0],[47.4,35.6,5]],
  win:'Fresh fruit, warm honey and far too many socks.',more:'Five stalls, bright flags and lights for the late crowd.',
  tx:['The frames are up and the trestles are stacked, ready to go.','Three stalls to start. Rosa\'s has the queue.','Everyone comes on market day. Ollie even sold a sock.'],
  who:[['rosa','Nonna Rosa','fruit and veg','Gives you one extra and denies it.'],['ollie','Ollie','sells socks','Only socks. Won\'t discuss it.']]},
 jetty:{n:'Jetty',at:[36.6,36.6],b:[36,36,49.6,49.6],z:-.42,flat:1,f:[43.4,43.4,.5],st:[[43.4,43.8,1],[40.4,40.1,5]],
  win:'A long walk out over the water.',more:'An ice cream hut at the end, and lights all the way.',
  tx:['Half a jetty with a rope across, very neatly tied.','All the way out again. Billie was fishing off it within the hour.','Ice cream at the end and lights all the way home.'],
  who:[['billie','Billie','always fishing','Caught a boot. Threw it back, it was too small.'],['fitz','Fitz','ice creams','Two flavours, vanilla and more vanilla.']]},
 light:{n:'Lighthouse',at:[27.2,9.2],b:[23.8,8.6,29,13.2],z:3.2,f:[27.2,9.2,6.6],st:[],
  win:'A light on the hill for everyone coming home.',more:'A cottage garden and a seat with the best view here.',
  tx:['The lamp is dark, but the glass is always clean.','The lamp turns again. Boats say hello on the way past.','Roses at the gate and a kettle on for anyone who climbs up.'],
  who:[['gwen','Gwen','keeps the light','Waves at every boat. Every single one.'],['frank','Frank','keeps the garden','Losing to the wind, cheerfully.']]},
 ferry:{n:'Ferry',at:[46.5,56.8],b:[43.6,56.8,54.2,59.6],z:0,f:[48.5,58,.8],st:[[42.6,60.1,0],[43.2,58.2,1]],
  win:'A boat to the other side, and back in time for tea.',more:'Lights on the wharf and flowers by the steps.',
  tx:['The timetable is still up. It says "soon".','Across and back all day. Joan toots at every pelican.','The last boat stays until everyone\'s on it. Always has.'],
  who:[['joan','Captain Joan','drives the ferry','Has never been late. Has often been early.'],['sunny','Sunny','ties the ropes','Six knots, all with names.']]},
 wheel:{n:'The big wheel',at:[60.8,40.8],b:[57.2,39.1,65.6,43.6],f:[60.8,40.8,4.6],st:[[58.6,44.3,6],[62.4,44.2,5]],
  win:'The one you can see from everywhere.',more:'Every bulb lit, top to bottom.',
  tx:['It hasn\'t turned in years. Hal oils it on Sundays anyway.','Round and round. From the top you can see your place.','Lit up every night. You can see it from home.'],
  who:[['hal','Hal','built it with his grandad','Has ridden it once. Doesn\'t like heights.'],['mina','Mina','on tickets','Lets you go round twice if it\'s quiet.']]}};
const BAY_IDS=Object.keys(BAY_AT),BAY_ALL=BAY_IDS.length*2,BAY_HUB=5.1,BAY_RAD=3.9;
// these four never left. {thing} is swapped for whatever they'd like from the farm
const BAY_STAY=[['bert','Bert','the corner table','{thing}, if there\'s any going. I\'m not fussy. I am, but I\'ll cope.'],['val','Val','the post round','Could you spare some {thing}? I\'ll walk it home, I walk everything home.'],['nev','Nev','up a ladder somewhere','I\'ll swap you a coat of paint for {thing}. Or just pay you.'],['mei','Auntie Mei','the house with the lemon tree','Bring me {thing} and I\'ll send you home with lunch.']];
const BAY_ASK={dot:'{thing} for the counter, love. I\'ll be popular.',kip:'Dot sent me for {thing}. I\'ve written it on my hand.',marnie:'{thing} for tomorrow\'s special, before Bert orders it.',sol:'I\'ve got a plan for {thing}. It involves a duck.',ines:'{thing}, please. The cat asked, but I\'d like some too.',ned:'Bit of {thing} for a long chapter.',colm:'{thing}, please. It\'s the one thing here I\'m not allergic to.',posy:'Can we get {thing}? Gary\'s only a fern, it\'s mostly for me.',reg:'{thing} for the late session. Keeps me awake, in theory.',june:'I\'d love {thing}. The film\'s a sad one.',bev:'The committee voted. It\'s {thing}. I was the committee.',tom:'{thing} by ten, if you can. Ten by my clock.',tran:'{thing} for morning tea. Thirty kids, one goat.',gus:'Mum says can we have {thing} please. I said please.',lil:'{thing} for the patrol. They swim better fed.',macca:'I\'ll take {thing}. Might even try a second recipe.',arthur:'{thing} for the band. We play better after.',pip:'{thing}! Drummers need more than cellists. It\'s known.',rosa:'Your {thing} is better than mine. Tell no one.',ollie:'Will you take socks for {thing}? Fine, money.',billie:'{thing}, please. The fish aren\'t coming through for me.',fitz:'I\'m trying a third flavour. I need {thing}.',gwen:'{thing} would be lovely. It\'s a long climb, I\'ll meet you halfway.',frank:'{thing} for the gardener. The wind had my lunch.',joan:'{thing} for the crossing. I leave on time, mind.',sunny:'I\'ll tie you a knot for {thing}. I\'ll call it after you.',hal:'{thing}, if you\'d be so kind. I\'ll eat it on the ground.',mina:'{thing} for the ticket box, and you ride free.'};
// ---------- what she's chosen, whatever state the save is in ----------
const BAY_wins=()=>{try{return typeof SHW_state==='function'?Math.max(0,Math.floor(+SHW_state().wins)||0):null}catch(e){return null}};
function BAY_town(){const w=BAY_wins(),c={},o=[];(Array.isArray(S.town)?S.town:[]).forEach(k=>{if(typeof k!=='string'||!Object.prototype.hasOwnProperty.call(BAY_AT,k)||(c[k]|0)>1)return;c[k]=(c[k]|0)+1;o.push(k)});return w===null?o:o.slice(0,w)}
const BAY_steps=t=>{const c={};BAY_IDS.forEach(k=>c[k]=0);t.forEach(k=>c[k]++);return c};
const BAY_due=()=>{const n=BAY_town().length;return Math.max(0,Math.min(BAY_ALL,BAY_wins()||0)-n)};
const BAY_card=()=>({n:BAY_town().length});
// three to choose from, worked out from what's done so far, so closing and opening again never changes them. The wheel waits until last
function BAY_offer(t){const c=BAY_steps(t),n=t.length,R=seeded(n*7919+4327);for(let i=0;i<5;i++)R();const mix_=a=>{a=a.slice();for(let i=a.length;--i>0;){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const rest=BAY_IDS.filter(k=>k!=='wheel'),op=mix_(rest.filter(k=>!c[k])),th=mix_(rest.filter(k=>c[k]===1&&k!==t[n-1])).concat(rest.filter(k=>c[k]===1&&k===t[n-1]));
 if(!op.length&&!th.length)return c.wheel<2?['wheel']:[];const o=op.slice(0,n<4||!th.length?3:2);th.forEach(k=>{if(o.length<3)o.push(k)});op.forEach(k=>{if(o.length<3&&!o.includes(k))o.push(k)});return o}
function BAY_cast(){const c=BAY_steps(BAY_town()),L=BAY_STAY.map(p=>({id:p[0],name:p[1],place:p[2],line:p[3]}));BAY_IDS.forEach(k=>BAY_AT[k].who.slice(0,c[k]).forEach(p=>L.push({id:p[0],name:p[1],place:BAY_AT[k].n,line:BAY_ASK[p[0]]})));return L}
// ---------- the scene ----------
const BAY_PINES=[[30.5,38.9],[29,37],[36.6,31.2],[38.6,30.2],[27.8,42.9],[42.9,27.7]],BAY_LAMPS=[[35.9,32.1],[32.6,35.6],[39.4,29.9],[30.2,38.9]];
const BAY_UMB=[[33.3,42.1],[41.8,33.6],[35,38.9],[51.6,36.3],[39.2,35.1],[35.2,50.6],[54,38.3]];
const BAY_box=(k,x,y,z)=>{const p=PICS[k];if(!p)return[1e9,1e9,1e9,1e9];const q=U/p[4],c=P(x,y,z);return[c[0]-p[2]*q,c[1]-p[3]*q,c[0]+(p[0]-p[2])*q,c[1]+(p[1]-p[3])*q]};
const BAY_wheelBox=()=>{const c=P(60.8,40.8,BAY_HUB),r=BAY_box('baywheel-0',60.8,40.8,0),m=5*U;return[Math.min(r[0],c[0]-m),Math.min(r[1],c[1]-m*1.25),Math.max(r[2],c[0]+m),r[3]]};
function BAY_things(t){const c=BAY_steps(t),n=t.length,L=[],add=(k,x,y,r,o)=>L.push(Object.assign({k,x,y,z:0,b:[x-r,y-r,x+r,y+r]},o));
 BAY_IDS.forEach(k=>{const a=BAY_AT[k];L.push({k:'bay'+k+'-'+c[k],x:a.at[0],y:a.at[1],z:a.z||0,b:a.b,tap:k,st:c[k],flat:a.flat})});
 BAY_PINES.forEach((p,i)=>add('baypine-'+i%2,p[0],p[1],.3));if(n>1)BAY_LAMPS.slice(0,n>6?4:2).forEach(p=>add('baylamp-0',p[0],p[1],.2));BAY_UMB.slice(0,Math.ceil(n/4)).forEach((p,i)=>add('bayumb-'+i%3,p[0],p[1],.7));
 L.forEach(o=>o.r=o.tap==='wheel'?BAY_wheelBox():BAY_box(o.k,o.x,o.y,o.z));const flat=L.filter(o=>o.flat);return flat.concat(order(L.filter(o=>!o.flat)))}
// where the townspeople walk
const BAY_ND=[[42.6,59.6],[39.3,60.1],[33.2,56.9],[27.3,51.2],[25.4,45.4],[25,41.6],[25,37],[25,33.4],[25,29.4],[26.2,26],[29.4,25],[34.4,25],[39,25],[42.4,25],[45.6,25.4],[51.4,27.7],[56.6,33.4],[59.6,37.4],[21.2,23.7],[31,33.7],[34.3,30],[34.3,34.8],[32,38.2],[30.5,42.4],[38.1,32.2],[42.3,30.9],[36.6,36.6],[40.6,40.6],[44.6,44.6],[15.9,24.9],[15.8,32.9],[12.4,32.6],[15.9,38.5],[39.4,37.2],[34.6,42.4]],
 BAY_LK=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[9,18],[7,19],[11,20],[20,19],[19,21],[21,22],[22,23],[23,5],[21,24],[24,25],[25,13],[21,26],[26,27],[27,28],[18,29],[29,30],[30,31],[30,32],[32,5],[24,33],[22,34]],
 BAY_NX=BAY_ND.map((_,i)=>BAY_LK.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[]));
// a small wardrobe, so the phone only has to dye a few sets of clothes: [age, dress, skin, hair, top]
const BAY_LOOKS=[[5,1,'#ecbb94','#7b4e36','#dc9aa2'],[4,0,'#d79d74','#4a3028','#7fa6b8'],[5,1,'#8f5b3c','#2f2529','#e2b866'],[4,0,'#f7d3b7','#d8ae6c','#e8e0d0'],[2,0,'#d79d74','#2f2529','#e58f7d'],[5,1,'#f7d3b7','#b9b2b2','#8fb0a0'],[4,0,'#64402d','#2a2026','#c9806c'],[3,1,'#ecbb94','#a94f34','#b7a3cf'],[5,1,'#d79d74','#2f2529','#f3ead9'],[4,0,'#ecbb94','#b9b2b2','#6076a6']];
const BAY_V={x:0,y:0,s:.4};let BAY_el=null,BAY_g=null,BAY_L=[],BAY_WK=[],BAY_T=[],BAY_back=null,BAY_DIRTY=true,BAY_raf=0,BAY_LTT=0,BAY_LDD=0,BAY_eve=null,BAY_cam=null,BAY_rv=null,BAY_sel='',BAY_fit=.36,BAY_dye=0,BAY_dpr=2.5,BAY_slow=0;
const BAY_on=()=>!!BAY_el&&!BAY_el.hidden,BAY_night=()=>BAY_eve===null?NIGHT:BAY_eve;
// the rest of the app may be in day while she looks at the town in the evening, so pictures are fetched with the bay's own light
const BAY_lit=f=>{const o=NIGHT;NIGHT=BAY_night();try{return f()}finally{NIGHT=o}};
const BAY_w=()=>BAY_el.clientWidth,BAY_h=()=>BAY_el.clientHeight;
function BAY_home(){const w=BAY_w(),h=BAY_h();BAY_fit=Math.max(.28,Math.min(.8,Math.min(w/(58.5*U*C30),(h-150)/(116*U*.5))));return{s:BAY_fit,x:w/2,y:Math.max(92,(h-104*U*.5*BAY_fit)/2+16)-4*U*.5*BAY_fit}}
const BAY_look=(f,s,at)=>{const p=P(f[0],f[1],f[2]||0);return{s,x:BAY_w()/2-p[0]*s,y:BAY_h()*at-p[1]*s}};
const BAY_keep=()=>{const w=BAY_w(),h=BAY_h(),s=BAY_V.s,mx=30*U*C30,cx=(w/2-BAY_V.x)/s,cy=(h/2-BAY_V.y)/s;if(Math.abs(cx)>mx)BAY_V.x=w/2-Math.sign(cx)*mx*s;const lo=2*U*.5,hi=128*U*.5;if(cy<lo)BAY_V.y=h/2-lo*s;if(cy>hi)BAY_V.y=h/2-hi*s;BAY_DIRTY=true};
// glide the camera, or jump if she likes things still
function BAY_go(to,ms,then){if(CALM||!ms){Object.assign(BAY_V,to);BAY_DIRTY=true;BAY_cam=null;if(then)then();return}BAY_cam={a:Object.assign({},BAY_V),b:to,t:performance.now(),ms,then}}
// ---------- drawing ----------
const BAY_ez=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;
function BAY_put(g,v,k,x,y,z,a=1,dy=0){const i=pic(k);if(!i)return false;const p=PICS[k],q=v.s*U/p[4],c=P(x,y,z);g.globalAlpha=a;g.drawImage(i,v.x+c[0]*v.s-p[2]*q,v.y+c[1]*v.s-p[3]*q+dy,p[0]*q,p[1]*q);g.globalAlpha=1;return true}
// the wheel really turns: a flat picture of the rim, leaned into place, with the cabins hanging level
function BAY_wheel(g,v,st,t,a=1){const[X,Y]=BAY_AT.wheel.at,an=st&&!CALM?t/5200:.13,rim=pic('bayrim-'+st),R=PICS['bayrim-'+st];BAY_put(g,v,'baywheel-'+st,X,Y,0,a);
 const T0=g.getTransform(),face=y=>{if(!rim||!R)return;const c=P(X,Y+y,BAY_HUB),q=1/R[4]*U*v.s;g.save();g.globalAlpha=a;g.transform(C30*q,.5*q,0,q,v.x+c[0]*v.s,v.y+c[1]*v.s);g.rotate(an);g.drawImage(rim,-R[2],-R[3],R[0],R[1]);g.restore()};
 face(-.55);if(st)for(let i=0;i<12;i++){const q=an+i*Math.PI/6;BAY_put(g,v,'baycab-'+i%3,X+Math.cos(q)*BAY_RAD,Y,BAY_HUB-Math.sin(q)*BAY_RAD,a)}face(.55);g.setTransform(T0);BAY_put(g,v,'baywheelf-'+st,X,Y,0,a)}
const BAY_glow=(g,x,y,r,c,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c+Math.round(a*255).toString(16).padStart(2,'0'));q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
// colour climbing up a place as it wakes, from the ground to the roof
let BAY_mk=null;function BAY_wake(g,v,o,e){const i=pic(o.k);if(!i)return;const p=PICS[o.k];if(!BAY_mk)BAY_mk=document.createElement('canvas');const c=BAY_mk;if(c.width!==p[0]||c.height!==p[1]){c.width=p[0];c.height=p[1]}const h=c.getContext('2d');h.globalCompositeOperation='source-over';h.clearRect(0,0,p[0],p[1]);h.drawImage(i,0,0,p[0],p[1]);h.globalCompositeOperation='destination-in';const f=.28,y=1-e*(1+f),m=h.createLinearGradient(0,y*p[1],0,(y+f)*p[1]);m.addColorStop(0,'#0000');m.addColorStop(1,'#000');h.fillStyle=m;h.fillRect(0,0,p[0],p[1]);
 const q=v.s*U/p[4],C=P(o.x,o.y,o.z);g.drawImage(c,v.x+C[0]*v.s-p[2]*q,v.y+C[1]*v.s-p[3]*q,p[0]*q,p[1]*q)}
const BAY_boat=t=>{// 8 s tied up, out, away, and back
 if(CALM)return{x:57.7,a:1};const c=(t/1000)%74;const e=c<9?0:c<37?BAY_ez2((c-9)/28):c<46?1:1-BAY_ez2((c-46)/28);return{x:57.7+e*31,a:Math.max(0,Math.min(1,(1-e)*7))}},BAY_ez2=e=>e*e*(3-2*e);
function BAY_scene(g,v,w,h,t,o){const c=BAY_steps(o.town),n=o.town.length,k=v.s*U,N=NIGHT,X=(x,y,z)=>v.x+P(x,y,z)[0]*v.s,Y=(x,y,z)=>v.y+P(x,y,z)[1]*v.s,on=r=>v.x+r[2]*v.s>0&&v.x+r[0]*v.s<w&&v.y+r[3]*v.s>0&&v.y+r[1]*v.s<h;
 g.fillStyle=N?SEA[1]:SEA[0];g.fillRect(0,0,w,h);BAY_put(g,v,'bayland-0',0,0,0);
 if(N)BAY_pools(g,v,c);
 if(n>5)[[49.5,40.5],[40.5,52]].slice(0,n>17?2:1).forEach((p,i)=>{const q=CALM?0:Math.sin(t/5000+i*2)*1.1;BAY_put(g,v,'baysail-0',p[0]+q,p[1]+q*.6,-.42,1,CALM?0:Math.sin(t/900+i)*k*.05)});
 const boat=c.ferry?BAY_boat(t):null,ppl=o.people||[];
 const slot=new Map();ppl.forEach(m=>{const b=[m.x-.2,m.y-.2,m.x+.2,m.y+.2];let i=o.L.findIndex(q=>!q.flat&&(q.b[0]>=b[2]-.05||q.b[1]>=b[3]-.05)&&near(q,m));if(i<0)i=o.L.length;slot.has(i)?slot.get(i).push(m):slot.set(i,[m])});slot.forEach(l=>l.sort((a,b)=>a.x+a.y-b.x-b.y));
 const men=i=>(slot.get(i)||[]).forEach(m=>{const s=m.s();if(!s)return;const z=m.z||0;g.globalAlpha=m.a==null?1:m.a;step(g,s,m.d,m.go?Math.floor((m.w%1+1)%1*6):0,X(m.x,m.y,z),Y(m.x,m.y,z),k*1.18);g.globalAlpha=1});
 const wet=i=>{if(boat&&i===o.L.length&&boat.a>0)BAY_put(g,v,'bayboat-0',boat.x,58.2,-.42,boat.a,CALM?0:Math.sin(t/700)*k*.03)};
 o.L.forEach((q,i)=>{men(i);if(!on(q.r))return;const rv=BAY_rv&&!o.still&&BAY_rv.id===q.tap?BAY_rv:null;if(rv){const e=Math.max(0,Math.min(1,(t-rv.t)/rv.ms));const old=Object.assign({},q,{k:'bay'+q.tap+'-'+(rv.st-1)});if(q.tap==='wheel'){BAY_wheel(g,v,rv.st-1,t);if(e>0)BAY_wheel(g,v,rv.st,t,Math.min(1,e*1.2))}else if(e>=1)BAY_put(g,v,q.k,q.x,q.y,q.z);else{BAY_put(g,v,old.k,q.x,q.y,q.z,e>.8?(1-e)*5:1);if(e>0)BAY_wake(g,v,q,e)}BAY_DIRTY=true;return}
  if(q.tap==='wheel')BAY_wheel(g,v,q.st,t);else BAY_put(g,v,q.k,q.x,q.y,q.z);if(q.tap==='bakery'&&q.st)BAY_smoke(g,v,t,q)});men(o.L.length);wet(o.L.length);
 if(c.light&&N)BAY_beam(g,v,t);if(!N&&!o.still)BAY_gulls(g,v,t,n);if(o.still)return;
 if(BAY_rv)BAY_shine(g,v,t)}
// lamplight spilling onto the street in front of every open place
const BAY_LP=document.createElement('canvas');function BAY_pools(g,v,c){if(!BAY_LP.width||BAY_LP.width!==128){BAY_LP.width=BAY_LP.height=128;BAY_glow(BAY_LP.getContext('2d'),64,64,64,'#ffb765',1)}g.save();g.globalCompositeOperation='lighter';BAY_IDS.forEach(k=>{if(!c[k]||BAY_AT[k].flat||k==='light')return;const b=BAY_AT[k].b,R=(c[k]>1?5.2:3.9)*v.s*U,p=P(b[2]-(k==='ferry'?5:1.2),b[3]-.4);g.globalAlpha=c[k]>1?.4:.26;g.drawImage(BAY_LP,v.x+p[0]*v.s-R,v.y+p[1]*v.s-R*.55,R*2,R*1.1)});g.restore()}
function BAY_smoke(g,v,t,o){const k=v.s*U,p=P(o.x+1.06,o.y+1.26,5.9);for(let i=0;i<6;i++){const e=CALM?(i+.5)/6:((t/5200+i/6)%1),x=v.x+p[0]*v.s+(e*e*1.7+Math.sin(e*5+i)*.12)*k,y=v.y+p[1]*v.s-e*2.7*k;g.globalAlpha=Math.min(1,e*6)*(1-e)*(NIGHT?.22:.42);g.fillStyle=NIGHT?'#aab4cc':'#fffdf8';g.beginPath();g.arc(x,y,(.14+e*.42)*k,0,7);g.fill()}g.globalAlpha=1}
function BAY_beam(g,v,t){const L=P(27.2,9.2,3.2+7.95),x=v.x+L[0]*v.s,y=v.y+L[1]*v.s,k=v.s*U,a=CALM?.9:t/3600;g.save();g.globalCompositeOperation='lighter';for(const o of[0,Math.PI])for(const f of[.15,.085,.04]){const A=a+o,far=26,pt=(q,r)=>{const p=P(Math.cos(q)*r,Math.sin(q)*r,-r*.1);return[x+p[0]*v.s,y+p[1]*v.s]},m=pt(A,far),l=pt(A-f,far),r=pt(A+f,far),q=g.createLinearGradient(x,y,m[0],m[1]);q.addColorStop(0,'#ffdf9c48');q.addColorStop(.3,'#ffdf9c1e');q.addColorStop(1,'#ffdf9c00');g.fillStyle=q;g.beginPath();g.moveTo(x,y);g.lineTo(l[0],l[1]);g.lineTo(r[0],r[1]);g.fill()}BAY_glow(g,x,y,k*2.1,'#ffe3a6',.6);g.restore()}
function BAY_gulls(g,v,t,n){if(CALM)return;const k=v.s*U;g.lineCap='round';g.lineJoin='round';for(let i=0;i<Math.min(5,2+Math.floor(n/7));i++){const a=t/1000*(.13+i*.017)*(i%2?-1:1)+i*2.3,cx=[41,47,33,54,28][i],cy=[43,50,40,45,16][i],x=cx+Math.cos(a)*(5+i),y=cy+Math.sin(a)*(5+i*.7),p=P(x,y,6+i*.7+Math.sin(t/2600+i)*.5),X=v.x+p[0]*v.s,Y=v.y+p[1]*v.s,q=P(-Math.sin(a),Math.cos(a)),s=Math.max(3,k*.38),gl=Math.sin(t/2300+i*1.7)>-.1,f=gl?.28:Math.sin(t/95+i)*.55,dx=q[0]*(i%2?-1:1)>0?1:-1;
 g.strokeStyle='#ffffff';g.lineWidth=Math.max(1.1,s*.19);g.beginPath();g.moveTo(X-s,Y-s*f);g.quadraticCurveTo(X-s*.45,Y-s*(.34+f*.4),X,Y);g.quadraticCurveTo(X+s*.45,Y-s*(.34+f*.4),X+s,Y-s*f);g.stroke();g.fillStyle='#ffffff';g.beginPath();g.ellipse(X+dx*s*.1,Y+s*.06,s*.32,s*.13,0,0,7);g.fill();g.fillStyle='#6d747c';for(const w of[-1,1]){g.beginPath();g.arc(X+w*s,Y-s*f,Math.max(.6,s*.1),0,7);g.fill()}}}
// the moment itself: a warm light, and a handful of petals
function BAY_shine(g,v,t){const r=BAY_rv,a=BAY_AT[r.id],e=(t-r.t)/r.ms;if(e<0)return;const c=P(...a.f),x=v.x+c[0]*v.s,y=v.y+c[1]*v.s,k=v.s*U,z=r.id==='wheel'?7:5;const b=Math.sin(Math.min(1,e/1.5)*Math.PI);if(b>0){g.save();g.globalCompositeOperation='lighter';BAY_glow(g,x,y,k*z,NIGHT?'#ffc777':'#ffdf9c',b*(NIGHT?.42:.36));g.restore()}
 if(CALM)return;const R=seeded(97);for(let i=0;i<18;i++){const o=R()*.5,d=R(),u=(e-.35-o)/1.3,ax=(R()-.5)*z*1.3;R();if(u<=0||u>=1)continue;const px=x+(ax+Math.sin(u*5+i)*.35)*k,py=y+(-3+u*4.4-d*1.4)*k;g.globalAlpha=Math.min(1,u*6,(1-u)*3)*.9;g.fillStyle=['#f3b3bd','#fff3e6','#f3cf8a'][i%3];g.save();g.translate(px,py);g.rotate(u*6+i);g.beginPath();g.ellipse(0,0,k*.19,k*.1,0,0,7);g.fill();g.restore()}g.globalAlpha=1}
// ---------- townspeople ----------
const BAY_dress=i=>()=>{const l=BAY_LOOKS[i%BAY_LOOKS.length],n='walk-'+l[0]+'-'+(l[0]>4?1:l[1]),k=[n,l[2],l[3],l[4],NIGHT].join();if(!SH[k]){if(BAY_dye>0)return null;const s=person(l[0],l[1],l[2],l[3],l[4]);if(s)BAY_dye=1;return s}return person(l[0],l[1],l[2],l[3],l[4])};
const BAY_deck=(x,y)=>Math.abs(x-y)<1&&x+y>73.4&&x+y<98?.33:0;
function BAY_folk(){const n=BAY_T.length,c=BAY_steps(BAY_T),R=seeded(776),want=Math.min(13,3+Math.floor(n*.42)),L=[];for(let i=0;i<want;i++){const o=BAY_WK.find(q=>q.id==='w'+i),nd=[8,11,21,25,6,15,3,24,19,30,12,1,17][i];R();if(o){L.push(o);continue}const p=BAY_ND[nd];L.push({id:'w'+i,n:nd,x:p[0]+(R()-.5)*.6,y:p[1]+(R()-.5)*.6,tx:p[0],ty:p[1],d:i%8,w:0,go:false,rest:R()*3,v:.75+R()*.35,s:BAY_dress(i)})}
 // someone stands at each place that's open, two when it's thriving
 BAY_IDS.forEach((k,j)=>BAY_AT[k].st.slice(0,c[k]).forEach((p,i)=>{const id='s'+k+i,o=BAY_WK.find(q=>q.id===id);if(o){L.push(o);return}L.push({id,at:k,x:p[0],y:p[1],d:p[2],w:0,go:false,still:1,s:BAY_dress(j*3+i*5+2)})}));
 BAY_WK=L;L.forEach(m=>m.z=BAY_deck(m.x,m.y))}
function BAY_walk(m,d){if(m.still&&!m.to)return;if(m.rest>0){m.rest-=d;if(m.rest>0)return}
 if(m.to){m.tx=m.to[0];m.ty=m.to[1];m.go=true;m.a=Math.min(1,(m.a||0)+d*2)}else if(!m.go){const c=BAY_NX[m.n].filter(q=>q!==m.was),a=c.length?c:BAY_NX[m.n],q=a[Math.floor(Math.random()*a.length)];m.was=m.n;m.n=q;m.tx=BAY_ND[q][0]+(Math.random()-.5)*.8;m.ty=BAY_ND[q][1]+(Math.random()-.5)*.8;m.go=true}
 const a=m.tx-m.x,b=m.ty-m.y,l=Math.hypot(a,b);if(l<.06){m.go=false;if(m.to){m.d=m.to[2];m.to=null;m.a=1}else m.rest=Math.random()<.55?.01:1+Math.random()*4;return}const s=Math.min(l,d*(m.v||1.15));m.x+=a/l*s;m.y+=b/l*s;m.w+=s/1.05;m.d=(Math.round(Math.atan2(b,a)/(Math.PI/4))+8)%8;m.z=BAY_deck(m.x,m.y)}
// ---------- the clock: about 30 pictures a second, none when nobody's looking ----------
function BAY_tick(t){if(!BAY_on()){BAY_raf=0;return}BAY_raf=requestAnimationFrame(BAY_tick);if(document.hidden||(!BAY_DIRTY&&CALM&&!BAY_rv)||t-BAY_LDD<(BAY_cam?14:30))return;const d=Math.min(.08,(t-BAY_LTT)/1000);
 // an older phone gets slightly softer pictures rather than slower ones
 BAY_slow=t-BAY_LTT>46&&t-BAY_LTT<400?BAY_slow+1:Math.max(0,BAY_slow-.5);if(BAY_slow>24&&BAY_dpr>1.5){BAY_dpr-=.5;BAY_slow=0}
 BAY_LTT=BAY_LDD=t;BAY_DIRTY=false;
 if(BAY_cam){const c=BAY_cam,e=Math.min(1,(t-c.t)/c.ms),q=BAY_ez(e);const s=c.a.s*Math.pow(c.b.s/c.a.s,q),w=BAY_w()/2,h=BAY_h()/2,A=[(w-c.a.x)/c.a.s,(h-c.a.y)/c.a.s],B=[(w-c.b.x)/c.b.s,(h-c.b.y)/c.b.s];BAY_V.s=s;BAY_V.x=w-(A[0]+(B[0]-A[0])*q)*s;BAY_V.y=h-(A[1]+(B[1]-A[1])*q)*s;BAY_DIRTY=true;if(e>=1){BAY_cam=null;if(c.then)c.then()}}
 if(!CALM)BAY_WK.forEach(m=>BAY_walk(m,d));if(BAY_rv&&t-BAY_rv.t>BAY_rv.ms*2.3){const f=BAY_rv.end;BAY_rv=null;if(f)f()}BAY_paint(t)}
function BAY_paint(t){const c=BAY_g.canvas,D=Math.min(BAY_dpr,devicePixelRatio||1),w=BAY_w(),h=BAY_h(),W=Math.round(w*D),H=Math.round(h*D);if(!w||!h)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H}BAY_dye=0;BAY_g.setTransform(D,0,0,D,0,0);BAY_g.imageSmoothingQuality='high';BAY_lit(()=>BAY_scene(BAY_g,BAY_V,w,h,t,{town:BAY_T,L:BAY_L,people:BAY_WK}));if(DIRTY)BAY_DIRTY=true}
// ---------- opening, closing, and what sits on top of the picture ----------
function BAY_make(){const e=document.createElement('section');e.id='bay';e.hidden=true;e.setAttribute('aria-label','The bay');e.innerHTML=`<canvas id="bay-cv" aria-hidden="true"></canvas><div class="bay-top"><button type="button" class="bay-rd" data-k="bayback" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div class="bay-hd"><h1>The bay</h1><p id="bay-n"></p></div><button type="button" class="bay-rd" id="bay-eve" data-k="bayeve"></button></div><div id="bay-list" class="sr"></div><button type="button" id="bay-due" data-k="baypick" hidden></button><section id="bay-sh" aria-live="polite" hidden></section>`;
 const at=$('toast')||null;at?at.parentNode.insertBefore(e,at):document.body.appendChild(e);BAY_el=e;BAY_g=$('bay-cv').getContext('2d',{alpha:false});BAY_touch($('bay-cv'))}
function BAY_open(back){if(!BAY_el)BAY_make();if(typeof shut==='function')shut();AT='bay';cur('bay');BAY_back=typeof back==='function'?back:null;const nav=document.querySelector('nav'),nh=nav?nav.offsetHeight:0;BAY_el.style.bottom=nh+'px';BAY_el.classList.toggle('bay-nonav',!nh);BAY_el.hidden=false;BAY_eve=null;BAY_rv=BAY_cam=null;BAY_load();BAY_sheet('');Object.assign(BAY_V,BAY_home());BAY_DIRTY=true;BAY_head();if(!BAY_raf){BAY_LTT=performance.now();BAY_raf=requestAnimationFrame(BAY_tick)}
 if(BAY_due()){clearTimeout(BAY_open.t);BAY_open.t=setTimeout(()=>{if(BAY_on()&&!BAY_sel&&!BAY_rv)BAY_pick()},CALM?0:900)}}
function BAY_close(){if(!BAY_on())return;clearTimeout(BAY_open.t);if(BAY_raf)cancelAnimationFrame(BAY_raf);BAY_raf=0;BAY_el.hidden=true;BAY_sel='';BAY_rv=BAY_cam=null;BAY_back=null;if(AT==='bay')AT='';DIRTY=true}
function BAY_load(){BAY_T=BAY_town();BAY_L=BAY_things(BAY_T);BAY_folk()}
const BAY_SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21M5.6 5.6l1.2 1.2M17.2 17.2l1.2 1.2M18.4 5.6l-1.2 1.2M6.8 17.2l-1.2 1.2"/></svg>',BAY_MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M19.5 14.4A8 8 0 0 1 9.6 4.5a8 8 0 1 0 9.900 9.900z"/></svg>';
function BAY_head(){const n=BAY_T.length,d=BAY_due(),N=BAY_night();BAY_el.classList.toggle('bay-dark',N);$('bay-n').textContent=n>=BAY_ALL?'All of it, brought back':`${n} of ${BAY_ALL} brought back`;$('bay-eve').innerHTML=N?BAY_SUN:BAY_MOON;$('bay-eve').setAttribute('aria-label',N?'See it by day':'See it by evening');const b=$('bay-due');b.hidden=!d||!!BAY_sel||!!BAY_rv;b.textContent=d>1?`Choose what comes back (${d})`:'Choose what comes back';
 const c=BAY_steps(BAY_T);$('bay-list').innerHTML=BAY_IDS.map(k=>`<button type="button" data-k="bayat:${k}">${BAY_AT[k].n}, ${BAY_ST[c[k]].toLowerCase()}</button>`).join('')}
const BAY_ST=['Quiet for now','Open again','Thriving'];
function BAY_sheet(h,sel){const e=$('bay-sh');BAY_sel=h?sel||'x':'';e.hidden=!h;e.innerHTML=h||'';e.scrollTop=0;e.classList.remove('bay-in');if(h){void e.offsetWidth;e.classList.add('bay-in')}$('bay-due').hidden=!BAY_due()||!!h||!!BAY_rv}
const BAY_x='<button type="button" class="x" data-k="bayx" aria-label="Close">×</button>';
// a place on its own, for the cards. Drawn once its picture has arrived
function BAY_thumb(c,id,st,tries=0){if(!c.isConnected)return;const D=Math.min(2.5,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w)return;c.width=w*D;c.height=h*D;const g=c.getContext('2d'),a=BAY_AT[id],k='bay'+id+'-'+st;const need=id==='wheel'?[k,'baywheelf-'+st,'bayrim-'+st,'baycab-0','baycab-1','baycab-2']:[k],ok=BAY_lit(()=>need.map(q=>!!pic(q)).every(Boolean));if(!ok){if(tries<60)setTimeout(()=>BAY_thumb(c,id,st,tries+1),120);return}
 // frame the building, not its shadow
 const Z={hall:7.6,cinema:6.4,books:6.2,light:9.2,wheel:9.2,jetty:1.9,market:3,band:5,surf:5.2}[id]||4.9,b=id==='jetty'?[43,43,50,50]:id==='light'?[23.8,8.6,29,12.6]:a.b,z0=id==='light'?3.2:0,Q=[[b[0],b[3],z0],[b[2],b[1],z0],[b[2],b[3],z0],[b[0],b[1],z0+Z]].map(p=>P(...p)),x0=Math.min(...Q.map(p=>p[0])),x1=Math.max(...Q.map(p=>p[0])),y0=Math.min(Q[3][1]),y1=Q[2][1],s=Math.min(w*.98/(x1-x0),h*.96/(y1-y0)),v={s,x:w/2-(x0+x1)/2*s,y:h/2-(y0+y1)/2*s};
 g.setTransform(D,0,0,D,0,0);g.imageSmoothingQuality='high';BAY_lit(()=>id==='wheel'?BAY_wheel(g,v,st,0):BAY_put(g,v,k,a.at[0],a.at[1],a.z||0))}
const BAY_thumbs=()=>BAY_el.querySelectorAll('canvas[data-t]').forEach(c=>{const[a,b]=c.dataset.t.split(':');BAY_thumb(c,a,+b)});
function BAY_pick(){const o=BAY_offer(BAY_T),c=BAY_steps(BAY_T),d=BAY_due();if(!o.length||!d)return;const last=o[0]==='wheel';BAY_go(BAY_home(),CALM?0:500);
 BAY_sheet(`<div class="bay-h"><div><h2>${last?(c.wheel?'One last thing':'Only the wheel is left'):'What comes back next?'}</h2><p>${last?'You brought everything else back.':d>1?`Your ribbons brought ${d}. Pick the first.`:'Your ribbons did this. You choose.'}</p></div>${BAY_x}</div><div class="bay-op">${o.map(k=>`<button type="button" data-k="baydo:${k}"><canvas data-t="${k}:${c[k]+1}" aria-hidden="true"></canvas><span><i>${c[k]?'Thriving':'Open again'}</i><b>${BAY_AT[k].n}</b><small>${c[k]?BAY_AT[k].more:BAY_AT[k].win}</small></span></button>`).join('')}</div>`,'pick');BAY_thumbs()}
const BAY_near=(k,st)=>BAY_AT[k].who.slice(0,st).map(p=>`<li><b>${p[1]}</b> <span>${p[2]}</span><p>${p[3]}</p></li>`).join('');
function BAY_place(k,fresh){const a=BAY_AT[k],st=BAY_steps(BAY_T)[k],who=st?BAY_near(k,st):'';
 BAY_sheet(`<div class="bay-h"><div><i class="bay-s${st}">${BAY_ST[st]}</i><h2>${a.n}</h2></div>${BAY_x}</div><p class="bay-tx">${a.tx[st]}</p>${who?`<h4>${st>1?'Back because of it':'Came back for it'}</h4><ul class="bay-who">${who}</ul>`:`<p class="bay-hint">${k==='wheel'?'It comes back last, once the rest of the town has.':'Win a first at a show and you can bring it back.'}</p>`}${fresh&&BAY_due()?'<button type="button" class="btn" data-k="baypick">Choose the next one</button>':''}`,k)}
function BAY_at(k){if(!BAY_AT[k]||BAY_rv)return;const s=Math.max(BAY_V.s,Math.min(.8,BAY_fit*1.85));BAY_place(k);BAY_frame(k,k==='wheel'||k==='light'?s*.85:s,520)}
// keep the place in the part of the picture the card doesn't cover
function BAY_frame(k,s,ms,then,open){const h=BAY_h(),e=$('bay-sh'),room=open||e.hidden?h:Math.max(170,h-e.offsetHeight);BAY_go(BAY_look(BAY_AT[k].f,s,(room/2+(room>300?28:20))/h),ms,then)}
// ---------- she chooses, and it comes alive ----------
function BAY_do(k){const o=BAY_offer(BAY_T);if(BAY_rv||!BAY_due()||!o.includes(k))return;const st=BAY_steps(BAY_T)[k]+1,t=BAY_T.concat(k);S.town=t;save();const was=BAY_WK.slice();BAY_sheet('');BAY_rv={id:k,st,t:1e15,ms:CALM?500:2100,end:null};$('bay-due').hidden=true;BAY_T=t;BAY_L=BAY_things(t);BAY_folk();
 // the first customers walk in once the doors are open
 BAY_WK.forEach(m=>{if(was.includes(m)||CALM)return;if(m.at===k){m.to=[m.x,m.y,m.d];const u=BAY_ND.reduce((a,b)=>Math.hypot(b[0]-m.x,b[1]-m.y)<Math.hypot(a[0]-m.x,a[1]-m.y)&&Math.hypot(b[0]-m.x,b[1]-m.y)>1.2?b:a,[99,99]),l=Math.hypot(u[0]-m.x,u[1]-m.y)||1,q=Math.min(1,3.4/l);m.x+=(u[0]-m.x)*q;m.y+=(u[1]-m.y)*q;m.a=0;m.rest=2.6+(m.id.endsWith('1')?.7:0)}});BAY_lit(()=>{pic('bay'+k+'-'+st);if(k==='wheel'){pic('bayrim-'+st);pic('baywheelf-'+st)}});
 const z=k==='wheel'||k==='light'?1.75:2.5,full=t.length>=BAY_ALL,start=()=>{if(!BAY_rv)return;BAY_rv.t=performance.now()+(CALM?0:250);BAY_DIRTY=true;if(typeof SHW_snd==='function')try{SHW_snd(full?'great':'ribbon')}catch(e){}},wait=(n=0)=>{if(!BAY_on()||!BAY_rv)return;const ok=BAY_lit(()=>!!pic('bay'+k+'-'+st));ok||n>40?start():setTimeout(()=>wait(n+1),100)};
 BAY_rv.end=()=>{BAY_head();if(full)BAY_all();else{BAY_place(k,1);BAY_frame(k,BAY_V.s*.9,600)}};BAY_head();BAY_frame(k,Math.min(1.05,BAY_fit*z),1300,wait,1)}
// all 28: pull back, turn the lights on, and let her look
function BAY_all(){BAY_go(BAY_home(),CALM?0:2200,()=>{BAY_eve=true;BAY_head();BAY_DIRTY=true;BAY_done()})}
function BAY_done(){BAY_sheet(`<div class="bay-h"><div><h2>The whole town is back</h2></div>${BAY_x}</div><p class="bay-tx">Fourteen places, and every light on. Bert has bought a round. Nobody can believe it, least of all Bert.</p><p class="bay-hint">You did this one good week at a time. It stays.</p><button type="button" class="btn" data-k="bayx">Look around</button>`,'done')}
HOOK.bayback=()=>{if(BAY_sel&&BAY_sel!=='x'){BAY_shut();return}const f=BAY_back;BAY_close();if(f)f();else if(typeof shut==='function'){shut();if(typeof HOMEV==='function')HOMEV()}};
const BAY_shut=()=>{BAY_sheet('');BAY_head();BAY_go(BAY_home(),CALM?0:480)};
HOOK.bayx=()=>BAY_shut();HOOK.baypick=()=>BAY_pick();HOOK.baydo=k=>BAY_do(k);HOOK.bayat=k=>BAY_at(k);HOOK.bayeve=()=>{BAY_eve=!BAY_night();BAY_head();BAY_DIRTY=true;BAY_thumbs()};HOOK.bay=()=>BAY_open();
// ---------- hands on the picture ----------
const BAY_hc=document.createElement('canvas');BAY_hc.width=BAY_hc.height=1;const BAY_hg=BAY_hc.getContext('2d',{willReadFrequently:true});
function BAY_hit(x,y){const v=BAY_V,u=(x-v.x)/v.s,w=(y-v.y)/v.s;return BAY_lit(()=>{for(let i=BAY_L.length;i--;){const o=BAY_L[i],r=o.r;if(!o.tap||u<r[0]||w<r[1]||u>r[2]||w>r[3])continue;if(o.tap==='wheel'){const c=P(60.8,40.8,BAY_HUB),dx=(u-c[0])/(U*C30),dz=(w-c[1])/U-dx*.5;if(Math.hypot(dx,dz)<BAY_RAD+.5)return o.tap}const e=pic(o.k);if(!e)continue;const p=PICS[o.k],b=BAY_box(o.k,o.x,o.y,o.z),q=p[4]/U;BAY_hg.clearRect(0,0,1,1);BAY_hg.drawImage(e,-Math.floor((u-b[0])*q),-Math.floor((w-b[1])*q));if(BAY_hg.getImageData(0,0,1,1).data[3]>200)return o.tap}
 // near enough counts, so small places are easy on a small phone
 let k=null,d=30/v.s;BAY_IDS.forEach(i=>{const c=P(...BAY_AT[i].f),q=Math.hypot(u-c[0],w-c[1]);if(q<d){d=q;k=i}});return k})}
function BAY_touch(c){const pt=new Map();let mv=0,pin=0;const at=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},zoom=(k,x,y)=>{const s=Math.max(BAY_fit*.9,Math.min(1.5,BAY_V.s*k));k=s/BAY_V.s;BAY_V.x=x-(x-BAY_V.x)*k;BAY_V.y=y-(y-BAY_V.y)*k;BAY_V.s=s;BAY_keep()};
 c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch(x){}pt.set(e.pointerId,at(e));mv=pt.size>1?99:0;pin=0});
 c.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const n=at(e);pt.set(e.pointerId,n);if(BAY_rv)return;if(pt.size===1){mv+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);if(mv>8){BAY_cam=null;BAY_V.x+=n[0]-o[0];BAY_V.y+=n[1]-o[1];BAY_keep()}}if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);BAY_cam=null;if(pin)zoom(d/pin,(a[0]+b[0])/2,(a[1]+b[1])/2);pin=d}});
 const up=e=>{const had=pt.delete(e.pointerId);pin=0;if(had&&!pt.size&&mv<9&&e.type==='pointerup'&&!BAY_rv){const k=BAY_hit(...at(e));if(k)BAY_at(k);else if(BAY_sel)BAY_shut()}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('wheel',e=>{e.preventDefault();if(!BAY_rv)zoom(Math.exp(-e.deltaY*.0015),...at(e))},{passive:false})}
// any other tab puts the bay away first
document.addEventListener('click',e=>{if(!BAY_on())return;const b=e.target.closest&&e.target.closest('nav button[data-k]');if(b&&b.dataset.k!=='bay')BAY_close()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&BAY_on()){e.preventDefault();HOOK.bayback()}});
addEventListener('resize',()=>{if(!BAY_on()||BAY_rv)return;const nav=document.querySelector('nav');BAY_el.style.bottom=(nav?nav.offsetHeight:0)+'px';if(!BAY_sel||BAY_sel==='pick')Object.assign(BAY_V,BAY_home());BAY_DIRTY=true});
// ---------- the town as a small picture, size wide and 4/5 as tall. '' until its pictures have arrived (it starts fetching them), so ask again a little later ----------
let BAY_sn=['',''];function BAY_snap(size=600,town){const t=Array.isArray(town)?town.filter(k=>BAY_AT[k]).slice(0,BAY_ALL):BAY_town(),key=[size,NIGHT,t.join()].join('|');if(BAY_sn[0]===key)return BAY_sn[1];const L=BAY_things(t),need=['bayland-0','bayrim-'+BAY_steps(t).wheel,'baywheelf-'+BAY_steps(t).wheel].concat(L.map(o=>o.k));if(!need.map(k=>!!pic(k)).every(Boolean))return'';
 const w=size,h=Math.round(size*.8),c=document.createElement('canvas');c.width=w;c.height=h;const s=h/(112*U*.5),g=c.getContext('2d');g.imageSmoothingQuality='high';const p=P(30,30);BAY_scene(g,{s,x:w/2,y:h*.5-p[1]*s},w,h,0,{town:t,L,people:[],still:1});let u='';try{u=c.toDataURL('image/jpeg',.82)}catch(e){}BAY_sn=[key,u];return u}
