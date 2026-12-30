// ---------- village life: villagers, crew by the camp fire, sheep, goats, hens, a cat and ravens ----------
// Only in your own village (and a quick scatter when a raid starts). Nobody here can be tapped or hurt, nothing is saved.
// Pictures: groups 'folk' and 'beast' (siege/render/m_life_people.py, m_beasts.py), modelled bigger than life and drawn at scale k.
const LF={w:[],net:null,keys:[],grass:[],adj:new Map(),street:new Set(),crew:[],cr:'',birds:[],run:null,seen:null};
const LF_MAX=20,LF_C=.6; // LF_C: where the feet are in the pictures (footprint units)
const lfN=()=>{const r=typeof residents==='function'?residents():20;return Math.round(Math.min(LF_MAX,2+Math.sqrt(r)*1.05))};
// who turns up, in order, as the place fills
const LF_CAST=['fisher','child','farmer','maid','smith','elder','merchant','bard','child','maid','farmer','fisher','merchant'];
// spd in units a second, k drawing scale, r shadow size, act frames and how long one round takes
const LF_FOLK={fisher:{spd:.42,act:3,at:1.6},farmer:{spd:.4,act:4,at:1.1},maid:{spd:.5,act:4,at:.7},smith:{spd:.38,act:4,at:.8},elder:{spd:.24,act:2,at:1.4},child:{spd:.8,act:4,at:.75},merchant:{spd:.36,act:3,at:1.3},bard:{spd:.42,act:4,at:.8}};
const LF_BEAST={sheep:{spd:.22,k:.62,r:.15,coats:2,rest:'graze',n:M=>1+(M+1>>1)},goat:{spd:.32,k:.62,r:.13,coats:2,rest:'graze',n:M=>M<3?1:M<7?2:3},hen:{spd:.34,k:.6,r:.075,coats:2,rest:'peck',n:M=>2+(M>>2)},cat:{spd:.4,k:.58,r:.09,coats:1,rest:'sit',n:M=>M<2?0:1}};
// half the village is better dressed one hall level before the rest: poor to hall 3, comfortable to hall 7, then rich
const lfLook=(w,M)=>{const m=M+w.n%2;return m>=8?3:m>=4?2:1};
const lfRnd=a=>a[Math.random()*a.length|0];
// one figure standing at (x,y), with a soft shadow of radius o.sh. Until its next picture has loaded it keeps the last one, so nobody blinks. hold: any object to remember that on
function lfPic(hold,base,l,f,x,y,flip,k,o){const p=P(x,y);if(p[0]<-tw||p[0]>W+tw||p[1]<-tw||p[1]>H+tw*2)return false;let n=base+'_'+l+'_'+f;if(!vkHas(n))n=base+'_1_'+f;
 const q={k,flip,...o};if(q.px==null){q.px=p[0];q.py=p[1]}q.py-=LF_C*k*tw/2;if(vkImg(n))hold._ln=n;else if(!hold._ln)return false;if(q.sh)lfShade(x,y,q.sh);return vkBlit(hold._ln,0,0,q)}
const lfShade=(x,y,r)=>{const p=P(x,y);fxEll(p[0]+tw*r*.25,p[1],tw*r,tw*r*.5,'rgba(20,50,10,.27)')};

// ---------- where they can walk ----------
// Half-tile cells of your land with nothing standing on them. People keep to the paths where they can, animals to the grass.
const LFK=(x,y)=>y*100+x,lfAt=k=>[(k%100)/2+.25,(k/100|0)/2+.25];
// called whenever the ground is painted; does nothing when no building has moved
const lfKey=()=>{const b=BATTLE||fxStage(),p=curPlot();let k=p.a+','+p.b+(b?'b':'g');for(const o of b?b.b:G.b)if(!o.dead)k+='|'+o.t+o.x+','+o.y;return k};
function lifeReset(net){LF.net=net||null;const key=lfKey();if(key===LF.key)return;LF.key=key;LF.marks=null;LF.pen=null;LF.adj=new Map();LF.keys=[];LF.grass=[];LF.street=new Set();
 const b=BATTLE||fxStage(),list=b?b.b:G.b,p=curPlot(),A=Math.round(p.a*2),Z=Math.round(p.b*2)-1,no=new Set();
 for(const o of list){const D=B[o.t];if(!D||D.trap||o.dead)continue;const n=Math.round((D.sz||1)*2),X=Math.round(o.x*2),Y=Math.round(o.y*2);for(let i=0;i<n;i++)for(let j=0;j<n;j++)no.add(LFK(X+i,Y+j))}
 const ok=(x,y)=>x>=A&&y>=A&&x<=Z&&y<=Z&&!no.has(LFK(x,y));
 for(let y=A;y<=Z;y++)for(let x=A;x<=Z;x++)if(ok(x,y)){const q=[];for(const [i,j] of [[1,0],[0,1],[-1,0],[0,-1]])if(ok(x+i,y+j))q.push(LFK(x+i,y+j));for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]])if(ok(x+i,y+j)&&ok(x+i,y)&&ok(x,y+j))q.push(LFK(x+i,y+j));LF.adj.set(LFK(x,y),q)}
 if(net&&net.cells)for(const c of net.cells.values())LF.street.add(LFK(Math.floor(c[0]*2),Math.floor(c[1]*2)));
 // pockets closed in by walls and buildings are left empty; everyone lives in the biggest open part
 const seen=new Set();let big=[];for(const k of LF.adj.keys()){if(seen.has(k))continue;const g=[k];seen.add(k);for(let i=0;i<g.length;i++)for(const e of LF.adj.get(g[i]))if(!seen.has(e)){seen.add(e);g.push(e)}if(g.length>big.length)big=g}
 LF.keys=big;LF.open=new Set(big);LF.grass=big.filter(k=>!LF.street.has(k));if(LF.grass.length<6)LF.grass=big;
 // anyone standing where a building now is finds the nearest free spot
 for(const w of LF.w){w.path=null;w.mk=null;if(w.b)w.home=null;if(!big.length)continue;const k0=LFK(Math.floor(w.x*2),Math.floor(w.y*2));if(LF.open.has(k0)){w.at=k0;continue}w.at=lfNear(w.x,w.y);const c=lfAt(w.at);if(Math.hypot(c[0]-w.x,c[1]-w.y)>.1){w.x=c[0];w.y=c[1]}}}
function lfNear(x,y,list){let b=1e9,k0=null;for(const k of list||LF.keys){const c=lfAt(k),d=Math.abs(c[0]-x)+Math.abs(c[1]-y);if(d<b){b=d;k0=k}}return k0}
// cheapest way there: grass costs people double, paths cost animals double
function lfRoute(from,to,beast){const D=new Map([[from,0]]),pv=new Map(),bk=[[from]];for(let c=0;c<bk.length;c++){const q=bk[c];if(q)for(const k of q){if(D.get(k)<c)continue;if(k===to){const o=[];for(let e=to;e!==undefined;e=pv.get(e))o.push(e);return o.reverse()}
  for(const e of LF.adj.get(k)||[]){const dg=e%100!==k%100&&(e/100|0)!==(k/100|0),n=c+(LF.street.has(e)===!beast?2:4)*(dg?3:2)/2;if(!(D.get(e)<=n)){D.set(e,n);pv.set(e,k);(bk[n]||(bk[n]=[])).push(e)}}}}return null}
// places worth walking to: the free cell nearest each door, bench, spit, statue and landmark
function lfMarks(){if(LF.marks)return LF.marks;const out=[];for(const o of G.b){const D=B[o.t],s=D.sz||1;if(D.cat!=='life'&&!['th','flats','fountain','statue','court','board','bench','truck','vault'].includes(o.t))continue;const c=ctr(o),k=lfNear(c.x+s*.45,c.y+s*.45);if(k==null)continue;const q=lfAt(k);if(Math.hypot(q[0]-c.x,q[1]-c.y)-s/2<1.2)out.push({k,o})}return LF.marks=out}
// the roomiest patch of grass becomes the pasture
function lfPen(){if(LF.pen&&LF.open.has(LF.pen))return LF.pen;let b=-1,k0=null;const S=new Set(LF.grass);for(const k of LF.grass){let n=0;for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)if(S.has(k+j*100+i))n++;n+=(k*7%13)*.1;if(n>b){b=n;k0=k}}return LF.pen=k0}

// ---------- what they do ----------
function lfAdd(kind,beast){if(!LF.keys.length)return;const D=beast?LF_BEAST[kind]:LF_FOLK[kind],near=beast&&kind!=='cat'?lfPen():null,at=near!=null&&kind!=='hen'?lfRound(near,2):lfRnd(beast?LF.grass:LF.keys),c=lfAt(at);
 const same=LF.w.filter(w=>w.k===kind).length,w={k:kind,b:beast?1:0,n:beast?same:LF.ci=(LF.ci||0)+1,x:c[0],y:c[1],at,path:null,i:0,wait:Math.random()*4,mode:'idle',dx:Math.random()<.5?1:-1,dy:.2,ph:Math.random()*6,spd:D.spd*(.9+Math.random()*.2),ox:(Math.random()-.5)*.2,oy:(Math.random()-.5)*.2};
 if(beast)w.coat=1+(kind==='sheep'?same%4===3?1:0:same%D.coats);w.x+=w.ox;w.y+=w.oy;LF.w.push(w)}
// a free grass cell within r tiles of another cell
function lfRound(k,r){const c=lfAt(k),q=LF.grass.filter(e=>{const d=lfAt(e);return Math.hypot(d[0]-c[0],d[1]-c[1])<=r});return q.length?lfRnd(q):k}
const lfTaken=(k,w)=>LF.w.some(q=>q!==w&&(q.path?q.path[q.path.length-1]:q.at)===k);
function lfGoal(w){let to=null,mk=null;if(!LF.open.has(w.at))w.at=lfNear(w.x,w.y);
 if(w.b){const M=w.k==='hen'?(w.home!=null?w.home:w.home=(()=>{const h=lfMarks().filter(m=>m.o.t==='flats');return h.length?h[w.n%2%h.length].k:lfPen()})()):w.k==='cat'?w.at:lfPen();to=lfRound(M,w.k==='cat'?4:w.k==='hen'?1.4:2.4)}
 else{const m=lfMarks(),r=Math.random();if(w.k==='smith'&&r<.6)mk=m.find(q=>q.o.t==='gym')||null;else if(w.k==='merchant'&&r<.5)mk=m.find(q=>q.o.t==='office')||null;
  if(!mk&&r<.3){const f=LF.w.filter(q=>q!==w&&!q.b&&!q.path&&q.wait>1.5);if(f.length){const e=(LF.adj.get(lfRnd(f).at)||[]).filter(k=>!lfTaken(k,w));if(e.length)to=lfRnd(e)}}
  if(!mk&&to==null&&m.length&&r<.8)mk=lfRnd(m);if(mk)to=mk.k;if(to==null)to=lfRnd(LF.keys)}
 if(lfTaken(to,w)){const e=(LF.adj.get(to)||[]).filter(k=>!lfTaken(k,w));if(e.length)to=lfRnd(e);else{w.wait=1;return}}
 w.path=lfRoute(w.at,to,w.b);w.i=1;w.mk=mk;if(!w.path||w.path.length<2){w.path=null;lfArrive(w)}}
function lfArrive(w){w.path=null;const R=Math.random;w.ph=0;if(w.b){w.wait=3+R()*7;w.mode=w.k==='cat'?(R()<.5?'lie':'sit'):R()<.75?LF_BEAST[w.k].rest:'idle';return}
 w.wait=4+R()*6;w.mode='idle';const m=w.mk;if(m){const c=ctr(m.o);w.dx=c.x-w.x;w.dy=c.y-w.y}
 const f=LF.w.find(q=>q!==w&&!q.b&&!q.path&&Math.hypot(q.x-w.x,q.y-w.y)<1);
 if(f){w.dx=f.x-w.x;w.dy=f.y-w.y;f.dx=-w.dx;f.dy=-w.dy;w.wait=5+R()*4;f.wait=w.wait+.5;w.chat=f;f.chat=w;f.mode=f.mode==='act'?'act':'idle';if(w.k==='bard')w.mode='act';return}
 if(w.k==='smith'?m&&m.o.t==='gym':R()<.6){w.mode='act';w.wait+=3;w.dx=R()<.5?1:-1;w.dy=w.dx<0?1:0}}
function lfWalk(w,dt){w.ph+=dt;if(!w.path){w.wait-=dt;if(w.wait<=0){w.mk=null;if(w.chat){w.chat.chat=null;w.chat=null}lfGoal(w)}return}
 const k=w.path[w.i],c=lfAt(k),tx=c[0]+w.ox,ty=c[1]+w.oy,dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy),s=w.spd*dt;
 if(d<=s){w.x=tx;w.y=ty;w.at=k;if(++w.i>=w.path.length)lfArrive(w)}else{w.x+=dx/d*s;w.y+=dy/d*s;const t=Math.min(1,dt*7);w.dx+=(dx/d-w.dx)*t;w.dy+=(dy/d-w.dy)*t}}
// which way a figure looks on screen: [back view, mirrored]. Small changes don't make it flicker
function lfFace(w){const s=w.dx-w.dy,b=w.dx+w.dy;if(w._f==null||Math.abs(s)>.25)w._f=s<0;if(w._b==null||Math.abs(b)>.3)w._b=b<0;return [w._b,w._f]}
function lfDraw(w){const [bk,fl]=lfFace(w),mv=!!w.path,D=w.b?LF_BEAST[w.k]:LF_FOLK[w.k],T=RM?0:w.ph;
 if(w.b){let m=mv?'walk':w.mode,f=mv?(w.ph*w.spd*[13,20][w.k==='hen'?1:0]|0)%4:0;if(!mv&&!RM)f=m==='peck'?+((w.ph*2.6|0)%7%3===1):(w.ph*.9|0)%2;if(m==='idle'&&(w.k==='hen'))m='peck',f=0;if(m==='idle'&&w.k==='cat')m='sit';
  lfPic(w,'beast.'+w.k+'.'+m+(bk&&(m==='walk'||m==='idle')?'b':'f'),w.coat,f,w.x,w.y,fl,D.k,{sh:D.r});return}
 const M=w.M||thL(),k=w.k==='child'?.68:.64,act=w.mode==='act';
 lfPic(w,'folk.'+w.k+'.'+(mv?bk?'walkb':'walkf':act?'actf':'idlef'),lfLook(w,M),mv?(w.ph*w.spd*[17,13][w.k==='child'?1:0]|0)%6:act?(T/D.at*D.act|0)%D.act:(T*.8|0)%2,w.x,w.y,fl,k,{sh:w.k==='child'?.1:.135});
 if(w.chat&&!mv&&!RM&&((TIME*.45+(w.x>w.chat.x||w.x===w.chat.x&&w.n>w.chat.n?1:0))%2)<1)lfTalk(w)}
// a little speech bubble with three dots, taking turns
function lfTalk(w){const p=P(w.x,w.y),r=tw*.085,x=p[0]+tw*.13,y=p[1]-tw*.42;if(tw<34)return;cx.fillStyle='rgba(60,40,24,.55)';cx.beginPath();cx.ellipse(x,y+1,r*1.5,r*1.05,0,0,7);cx.fill();cx.fillStyle='#fffaf0';cx.beginPath();cx.ellipse(x,y,r*1.4,r*.95,0,0,7);cx.fill();cx.beginPath();cx.moveTo(x-r*.9,y+r*.4);cx.lineTo(x-r*1.3,y+r*1.5);cx.lineTo(x-r*.1,y+r*.85);cx.fill();
 cx.fillStyle='#6b4a30';const n=(TIME*3|0)%4;for(let i=0;i<3;i++)if(i<n||n===0&&i<3){cx.beginPath();cx.arc(x+(i-1)*r*.7,y,r*.2,0,7);cx.fill()}}

// ---------- ravens: they sit on roofs and in pines, hop off now and then and settle somewhere else ----------
// A perch is the topmost solid pixel of the building's own picture, so their feet always touch something.
const LF_TOP=new Map();
function lfPerch(o){const n=vkOf(o);if(!n)return null;const m0=vkMeta(n),m=[0,0,Math.round(m0[2]),Math.round(m0[3]),m0[4],m0[5]];let q=LF_TOP.get(n);if(!q){const im=vkImg(n);if(!im)return null;q=[];
  try{const c=document.createElement('canvas');c.width=m[2];c.height=m[3];const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,m[2],m[3]);const d=g.getImageData(0,0,m[2],m[3]).data,top=x=>{for(let y=0;y<m[3];y++)if(d[(y*m[2]+x)*4+3]>215)return y;return 1e4};
   for(let i=4;i<=14;i++){const x=Math.round(m[2]*i/18),y=top(x);if(y<m[3]*.5&&Math.abs(top(Math.max(0,x-3))-y)<7&&Math.abs(top(Math.min(m[2]-1,x+3))-y)<7)q.push([(x-m[4])/VKT,(y+3-m[5])/VKT])}}catch(e){}LF_TOP.set(n,q)}
 return q.length?lfRnd(q):null}
function lfSpot(b){for(let i=0;i<4;i++){if(Math.random()<.22&&LF.grass.length){const c=lfAt(lfRnd(LF.grass));return {x:c[0],y:c[1],u:0,v:0,d:c[0]+c[1],o:null}}
  const l=G.b.filter(o=>['th','flats','barracks','study','diner','office','gym','tree','statue','gargoyle'].includes(o.t)&&!LF.birds.some(q=>q!==b&&q.to&&q.to.o===o));if(!l.length)continue;const o=lfRnd(l),q=lfPerch(o);if(q)return {x:o.x,y:o.y,u:q[0],v:q[1],d:o.x+o.y+(B[o.t].sz||1)+.01,o,n:vkOf(o)}}return null}
const lfXY=q=>{const p=P(q.x,q.y);return [p[0]+q.u*tw,p[1]+q.v*tw]};
const lfGone=q=>q.o&&(!G.b.includes(q.o)||q.o.x!==q.x||q.o.y!==q.y||q.o.moving||vkOf(q.o)!==q.n);
function lfBirds(add,dt){const M=thL(),want=M<3?1:M<7?2:3;while(LF.birds.length<want)LF.birds.push({wait:.5+LF.birds.length*2.5,to:null,ph:Math.random()*9,fl:0});LF.birds.length=want;
 for(const b of LF.birds){b.ph+=dt;if(b.t!=null){b.t+=dt/b.T;if(b.t>=1){b.t=null;b.wait=6+Math.random()*12}continue}
  b.wait-=dt;if(b.wait<=0||b.to&&lfGone(b.to)){const s=lfSpot(b);if(!s){b.wait=1;if(b.to&&lfGone(b.to))b.to=null;continue}
   const p=curPlot(),e=Math.random()<.5?p.b+4:p.a-4;b.fr=b.to&&!lfGone(b.to)?b.to:b.to?{...b.to,o:null}:{x:e,y:N/2,u:0,v:-2,o:null};b.to=s;if(RM){b.wait=1e9;continue}
   const dx=(s.x-s.y)/2+s.u-(b.fr.x-b.fr.y)/2-b.fr.u,dy=(s.x+s.y)/4+s.v-(b.fr.x+b.fr.y)/4-b.fr.v;b.fl=dx<0;b.bk=dy<-.6;b.t=0;b.T=Math.max(.9,Math.hypot(dx,dy)/2.4);continue}
  if(b.to)add(b.to.d,b)}}
// k: the raven is drawn from its feet
function lfBirdDraw(b){if(!b.to)return;const p=lfXY(b.to),t=b.ph%7,f=RM?0:t<.5?1:!b.to.o&&t>2&&t<4.4?((b.ph*3|0)%2?2:0):0;lfPic(b,'beast.raven.idlef',1,f,b.to.x,b.to.y,b.fl,.56,{px:p[0],py:p[1],sh:b.to.o?0:.07})}
function lfBirdFly(b){const a=lfXY(b.fr),c=lfXY(b.to),t=b.t,e=t*t*(3-2*t),x=a[0]+(c[0]-a[0])*e,y=a[1]+(c[1]-a[1])*e-Math.sin(t*Math.PI)*tw*.8;lfPic(b,'beast.raven.fly'+(b.bk?'b':'f'),1,t>.35&&t<.6?1:(b.ph*11|0)%4,b.to.x,b.to.y,b.fl,.62,{px:x,py:y+tw*.12*Math.sin(t*Math.PI)})}

// ---------- crew by the camp fire, wolves by their dens ----------
// where the warriors stand in a War Camp, clear of the fire in the middle
const LF_CAMP=[[.52,1.5],[1.52,.6],[1.6,1.6]];
function lfCrew(){const ys=G.b.filter(o=>o.t==='yard'),kn=G.b.filter(o=>o.t==='kennel'),key=ys.concat(kn).map(o=>o.t+o.x+','+o.y+o.l).join('|')+(typeof armL==='function'?armL():0);if(key===LF.cr)return;LF.cr=key;LF.crew=[];
 const ks=Object.keys(T).filter(k=>tOpen(k)&&!T[k].air),r=rng(91);let n=0;ks.sort(()=>r()-.5);ys.forEach(o=>{LF_CAMP.slice(0,ys.length<2?3:2).forEach(q=>{if(n>=11||!ks.length)return;const k=ks[n%ks.length];n++;const x=o.x+q[0],y=o.y+q[1];if(T[k].hero&&LF.crew.some(c=>c.u&&c.u.k===k))return;const d=q[0]-q[1]<0?.7:-.7;
  LF.crew.push({x,y,z:o.x+o.y+2.01+(q[0]+q[1])*.01,u:{k,lv:tLv(k),x,y,dx:d,dy:d>0?0:.6,hp:1,max:1,cd:0,atk:0,air:0,cloak:0,idle:1,_t0:-9,_sd:r()*9,_fd:-9,_fl:1},n:2+r()*8})})});
 kn.forEach(o=>{[[.22,1.16,0],[.86,1.2,0],[1.2,.55,1]].forEach(([dx,dy,fl],i)=>LF.crew.push({x:o.x+dx,y:o.y+dy,dog:1,d:{x:o.x+dx,y:o.y+dy,dx:fl?-.3:1,dy:fl?1:0,hp:1,max:1,idle:1,v:i,_sd:r()*9}}))})}
function lfCrewDraw(c){if(c.dog){drawDog(c.d);return}const u=c.u;if(!RM&&TIME>c.n){u.atk=.16;c.n=TIME+5+Math.random()*9;if(Math.random()<.5)u.dx=-u.dx}else if(u.atk>0)u.atk-=FX_RDT;u._t0=TIME-9;drawTroop(u)}

// ---------- called by the scene ----------
// add(d, item) puts a figure into the depth-sorted list; the item draws itself with lifeItem
function lifeAdd(add,b){if(b){lfScatter(b);if(LF.run)for(const w of LF.run)add(w.x+w.y,w);return}
 LF.run=null;LF.seen=null;if(!LF.keys.length||typeof EDIT!=='undefined'&&EDIT)return;
 const M=thL(),dt=Math.min(.05,FX_RDT),folk=LF.w.filter(w=>!w.b).length,want=RM?6:lfN();
 if(folk<want)lfAdd(LF_CAST[folk%LF_CAST.length]);else if(folk>want){const i=LF.w.findLastIndex(w=>!w.b);LF.w.splice(i,1)}
 for(const k in LF_BEAST){const n=LF.w.filter(w=>w.k===k).length,q=LF_BEAST[k].n(M);if(n<q)lfAdd(k,1);else if(n>q)LF.w.splice(LF.w.findLastIndex(w=>w.k===k),1)}
 for(const w of LF.w){if(!RM)lfWalk(w,dt);add(w.x+w.y,w)}
 lfCrew();for(const c of LF.crew)add(c.z||c.x+c.y,c);lfBirds(add,dt)}
function lifeItem(w){if(w.u||w.dog)lfCrewDraw(w);else if(w.to!==undefined)lfBirdDraw(w);else if(w.flee!=null){const a=cx.globalAlpha;cx.globalAlpha=Math.min(1,w.flee);lfDraw(w);cx.globalAlpha=a}else lfDraw(w)}
// the first raider lands: everyone still outside bolts for the edge
function lfScatter(b){if(RM){LF.run=null;return}if(b!==LF.seen){LF.seen=b;LF.run=null;LF.did=0}if(b.started&&!LF.did&&!b.over){LF.did=1;LF.run=[];const M=b.e&&b.e.tl||1,n=Math.min(12,3+M),kk=['farmer','sheep','child','hen','fisher','merchant','goat','elder','sheep','bard','hen','cat'];
  for(let i=0;i<n&&LF.keys.length;i++){const k=kk[i],bs=!!LF_BEAST[k],c=lfAt(lfRnd(LF.keys)),a=Math.atan2(c[1]-N/2,c[0]-N/2)+(Math.random()-.5)*.8,s=1.7+Math.random()*.7;LF.run.push({M,k,b:bs?1:0,n:i,coat:1,mode:'walk',path:[0],x:c[0],y:c[1],dx:Math.cos(a),dy:Math.sin(a),ph:Math.random(),flee:1.6+Math.random()*1.2,spd:s*.6,s})}}
 if(LF.run){const dt=Math.min(.05,FX_RDT);for(let i=LF.run.length-1;i>=0;i--){const w=LF.run[i];w.flee-=dt;w.ph+=dt;w.x+=w.dx*w.s*dt;w.y+=w.dy*w.s*dt;if(w.flee<=0)LF.run.splice(i,1)}if(!LF.run.length)LF.run=null}}
// whatever is up in the air is drawn over the buildings, only at home
function lifeAir(){if(RM||BATTLE||typeof EDIT!=='undefined'&&EDIT)return;for(const b of LF.birds)if(b.t!=null&&b.to)lfBirdFly(b)}
