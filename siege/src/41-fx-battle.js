// ---------- battle effects: sprites, explosions, collapses, tracers, bolts, ground markers, end screens ----------
// Loaded after 40-fx.js, which owns the draw order. Everything heavy is painted once into small sprites.
function fzCanvas(key,w,h,paint){let s=FX_SPR.get(key);if(s)return s;s=document.createElement('canvas');s.width=w;s.height=h;paint(s.getContext('2d'));FX_SPR.set(key,s);return s}
const fzRad=(g,x,y,r,st)=>{const q=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
// a soft coloured glow with no hot core (ground light, neon)
function fxSoftSpr(c){return fzCanvas('~soft'+c,64,64,g=>{const h=fxHex(c);fzRad(g,32,32,32,[[0,`rgba(${h},1)`],[.35,`rgba(${h},.5)`],[.7,`rgba(${h},.13)`],[1,`rgba(${h},0)`]])})}
function fxDiscSpr(){return fzCanvas('~disc',64,64,g=>fzRad(g,32,32,32,[[0,'rgba(20,34,60,1)'],[.6,'rgba(20,34,60,.7)'],[1,'rgba(20,34,60,0)']]))}
// lumpy puffs, lit from the upper left. v: 0 dark smoke, 1 pale steam, 2 masonry dust, 3 smoke lit by fire
const FZ_PUFF=[[[92,96,102],[36,39,44]],[[170,176,184],[110,116,124]],[[142,140,136],[86,86,86]],[[128,100,78],[44,42,44]]];
function fxSmokeSpr(v){v=v||0;return fzCanvas('~puff'+v,96,96,g=>{const r=rng(71+v*13),[hi,lo]=FZ_PUFF[v],b=[];for(let i=0;i<20;i++){const a=r()*6.283,d=Math.sqrt(r())*25;b.push([48+Math.cos(a)*d,48+Math.sin(a)*d*.9,10+r()*12])}
 b.sort((p,q)=>q[0]+q[1]-p[0]-p[1]).forEach(([x,y,q])=>{const u=Math.max(0,Math.min(1,(x+y-60)/72)),c=hi.map((h,i)=>h+(lo[i]-h)*u|0);fzRad(g,x,y,q,[[0,`rgba(${c},.62)`],[.55,`rgba(${c},.34)`],[1,`rgba(${c},0)`]])})})}
// the fireball: 8 frames, white-hot to soot
function fzFireSpr(){return fzCanvas('~fire',8*96,96,g=>{const ramp=[[.9,'236,222,190'],[.72,'212,168,108'],[.52,'158,104,62'],[.34,'94,66,50'],[.16,'62,54,50'],[-9,'46,47,50']];
 for(let f=0;f<8;f++){const u=f/7,r=rng(31),b=[];for(let i=0;i<34;i++){const a=r()*6.283,d=Math.sqrt(r()),q=.5+r()*.6;b.push([a,d,q,1.12-u*1.05-d*.42+(r()-.5)*.16])}
  g.save();g.beginPath();g.rect(f*96,0,96,96);g.clip();b.sort((p,q)=>p[3]-q[3]).forEach(([a,d,q,h])=>{const R=(9+17*Math.sqrt(u+.08)),x=f*96+48+Math.cos(a)*d*R*1.15,y=50+Math.sin(a)*d*R-u*7,c=ramp.find(s=>h>s[0])[1],al=Math.min(1,(1.08-u)*1.5);fzRad(g,x,y,q*(8+9*u),[[0,`rgba(${c},${al})`],[.6,`rgba(${c},${al*.72})`],[1,`rgba(${c},0)`]])});g.restore()}})}
// scorch marks: a burnt middle with rays thrown outwards
function fxScorchSpr(v){v=(v||0)%3;return fzCanvas('~scorch'+v,96,96,g=>{const r=rng(400+v*17);fzRad(g,48,48,34,[[0,'rgba(5,5,8,.92)'],[.45,'rgba(10,10,14,.66)'],[1,'rgba(14,14,18,0)']]);for(let i=0;i<16;i++){const a=i/16*6.283+r()*.3,L=26+r()*20,w=.05+r()*.09;g.fillStyle=`rgba(8,8,12,${.2+r()*.25})`;g.beginPath();g.moveTo(48+Math.cos(a-w)*14,48+Math.sin(a-w)*14);g.lineTo(48+Math.cos(a)*L,48+Math.sin(a)*L);g.lineTo(48+Math.cos(a+w)*14,48+Math.sin(a+w)*14);g.fill()}for(let i=0;i<14;i++){const a=r()*6.283,d=10+r()*30;g.fillStyle='rgba(8,8,12,.5)';g.fillRect(48+Math.cos(a)*d,48+Math.sin(a)*d,1.5+r()*2,1.5+r()*2)}})}
// a muzzle flash pointing along +x
function fzMuzzleSpr(){return fzCanvas('~muz',96,64,g=>{const L=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};fzRad(g,22,32,22,[[0,'rgba(224,190,130,.7)'],[1,'rgba(190,130,70,0)']]);
 L([[8,32],[26,24],[88,32],[26,40]],'rgba(210,160,96,.8)');L([[10,32],[24,8],[34,28]],'rgba(210,160,96,.45)');L([[10,32],[24,56],[34,36]],'rgba(210,160,96,.45)');L([[8,32],[26,27],[66,32],[26,37]],'rgba(244,234,210,1)');fzRad(g,20,32,9,[[0,'rgba(255,255,255,1)'],[1,'rgba(255,240,190,0)']])})}

// ---------- shapes on the ground ----------
// a circle of R cells round (x,y), as the ellipse it makes on the ground
function fzCircle(x,y,R){const p=P(x,y);cx.beginPath();cx.ellipse(p[0],p[1],Math.max(0,R*tw*.7071),Math.max(0,R*th*.7071),0,0,FX_TAU);return p}
// run fn with the canvas in grid units, so cached Path2D shapes lie flat on the ground at any zoom
function fzGrid(fn){cx.save();cx.transform(tw/2,th/2,-tw/2,th/2,ox,oy);fn();cx.restore()}

// ---------- spawners ----------
// short flash, one burst of dirty flame, then smoke, dust and a few sparks
function fzBoom(x,y,big,z){const h=z||0,b=Math.sqrt(big);fxP('flash',x,y,.3*b+h,0,0,0,.1,'#e6cfa4',.85*b);fxP('wave',x,y,0,0,0,0,.3,'#c9c5bb',1.15*b);fxDecal(x,y,.55*b);
 for(let i=0;i<(RM?1:2);i++){const o=fxP('fire',x+(i?(Math.random()-.5)*.35*b:0),y+(i?(Math.random()-.5)*.35*b:0),.22*b+h,0,0,.3,.26+Math.random()*.08,'',(i?.32:.5)*b);if(o)o.t+=i*.04}
 if(RM)return;
 for(let i=0;i<Math.round(2+2*big);i++){const a=Math.random()*FX_TAU,v=.2+Math.random()*.25,o=fxP(i?'smk':'smkf',x+Math.cos(a)*.15*b,y+Math.sin(a)*.15*b,.25*b+h,Math.cos(a)*v,Math.sin(a)*v,.55+Math.random()*.5,.8+Math.random()*.5,'',(.18+Math.random()*.1)*b);if(o)o.t+=.06+Math.random()*.08}
 for(let i=0;i<Math.round(4*b);i++){const a=Math.random()*FX_TAU,v=1.4+Math.random()*2;fxP('spk',x,y,.2+h,Math.cos(a)*v,Math.sin(a)*v,1.4+Math.random()*2.2,.2+Math.random()*.18,'#e0c08a',.026)}
 for(let i=0;i<Math.round(3*big);i++){const a=Math.random()*FX_TAU,v=.7+Math.random()*1.1;fxP('deb',x,y,.2+h,Math.cos(a)*v,Math.sin(a)*v,1.8+Math.random()*2,.9,i%2?'#2b3038':'#50555c',.025+Math.random()*.03)}
 fzDust(x,y,big*.8,Math.round(4*b))}
function fzDust(x,y,big,n){if(RM)return;for(let i=0;i<n;i++){const a=i/n*FX_TAU+Math.random()*.4,v=(.9+Math.random()*.5)*Math.sqrt(big);fxP('dust',x+Math.cos(a)*.2*big,y+Math.sin(a)*.2*big,.05,Math.cos(a)*v,Math.sin(a)*v,.12+Math.random()*.15,.7+Math.random()*.4,'',(.18+Math.random()*.1)*Math.sqrt(big))}}
// blasts that go off a moment later (a building coming apart)
const FZ_LATER=[],FZ_FALL=[];
function fzLater(d,x,y,big,z){if(FZ_LATER.length<24)FZ_LATER.push({t:d,x,y,big,z})}
function fzStep(dt){for(let i=FZ_LATER.length-1;i>=0;i--){const q=FZ_LATER[i];q.t-=dt;if(q.t<=0){FZ_LATER.splice(i,1);fzBoom(q.x,q.y,q.big,q.z);shake=Math.min(1,shake+.12*q.big)}}
 for(let i=FZ_FALL.length-1;i>=0;i--){FZ_FALL[i].t-=dt;if(FZ_FALL[i].t<=0)FZ_FALL.splice(i,1)}}
function fzReset(){FZ_LATER.length=0;FZ_FALL.length=0;FX_LP.length=0;FX_DEC.length=0;FX_CORPSE.length=0;FX_SHELLS.length=0;FX_FLASH=0;FX_SLOW=0;FZ_WET.length=0}
// a building dies: it sinks into its own dust while two or three charges go off inside it
function fzCollapse(o){const s=B[o.t].sz||1,c=ctr(o),wall=o.t==='wall',hq=o.t==='th',h=fxBH(o)/tw;fxDecal(c.x,c.y,s*(wall?.4:.95));if(RM)return;
 let key='';try{key=arKey(o)[0]}catch(e){}if(key&&FZ_FALL.length<10)FZ_FALL.push({o,key,t:wall?.3:hq?.95:.6,T:wall?.3:hq?.95:.6});
 fzDust(c.x,c.y,wall?.7:s*1.25,wall?5:Math.round(8*s));if(wall){for(let i=0;i<4;i++){const a=Math.random()*FX_TAU;fxP('deb',c.x,c.y,.2,Math.cos(a)*1.1,Math.sin(a)*1.1,1.4+Math.random()*1.4,.8,wlC(wlLv(o.l)).l,.03+Math.random()*.03)}return}
 const cash=o.t==='vault'?24:B[o.t].cat==='life'?9:o.t==='flats'||hq?7:0;for(let i=0;i<cash;i++){const a=Math.random()*FX_TAU,v=.5+Math.random()*1.5;fxP(i%3?'coin':'note',c.x,c.y,h*.4+.2,Math.cos(a)*v,Math.sin(a)*v,2.6+Math.random()*2.6,1.1+Math.random()*.6,'',Math.random())}
 fzLater(.16,c.x+.2*s,c.y-.1,.35*s,h*.4);if(hq)fzLater(.45,c.x,c.y+.3,.8,h*.2);
 for(let i=0;i<5*s;i++){const a=Math.random()*FX_TAU,v=.7+Math.random()*1.3;fxP('deb',c.x,c.y,h*(.3+Math.random()*.6),Math.cos(a)*v,Math.sin(a)*v,1.2+Math.random()*2,1.2,['#3d444f','#50555c','#22262c'][i%3],.035+Math.random()*.045)}}
function fzDrawFall(q){const sp=SPR.get(q.key);if(!sp)return;const e=1-q.t/q.T,p=P(q.o.x,q.o.y),k=tw*arK(q.o)/sp.tw,s=arS(q.o),base=sp.ay+s*sp.tw/2,sink=e*e*base*.92,keep=base-sink;if(keep<2)return;const sr=sp.c.width/sp.w;
 cx.save();cx.globalAlpha=Math.min(1,(1-e)*3);const x=p[0]-sp.ax*k+Math.sin(TIME*70)*tw*.03*(1-e),y=p[1]-sp.ay*k+sink*k;cx.drawImage(sp.c,0,0,sp.c.width,keep*sr,x,y,sp.w*k,keep*k);cx.restore()}

// ---------- ground layer: under every building and raider ----------
function fzGround(b){const lt=LT(),thin=Math.max(1,tw*.022);fzWet();
 for(const f of b.fx)if(f.k==='slip')FZ_OWN.slick(f);
 cx.save();for(const o of FX_LP)if(o.k==='wave'){const e=fxClamp(1-o.t/o.T,0,1);cx.globalAlpha=(1-e)*.45;cx.strokeStyle=lt?'#50555c':o.c;cx.lineWidth=thin;fzCircle(o.x,o.y,o.r*fxEaseOut(e));cx.stroke()}cx.globalAlpha=1;
 for(const f of b.fx){
  // mortar: the exact splash circle, thin, with a second line closing on it as the shell comes down
  if(f.k==='shell'){const p=fxClamp(1-f.t/(f.T||1),0,1),R=B.mortar.splash||1.2,c=lt?'140,48,52':'190,88,88';fzCircle(f.x2,f.y2,R);cx.fillStyle=`rgba(${c},.09)`;cx.fill();cx.strokeStyle=`rgba(${c},.85)`;cx.lineWidth=thin*1.2;cx.stroke();fzCircle(f.x2,f.y2,R*(1-p));cx.strokeStyle=`rgba(${c},.5)`;cx.lineWidth=thin;cx.stroke();
   const g=P(fxLerp(f.x,f.x2,p),fxLerp(f.y,f.y2,p));fxEll(g[0],g[1],tw*.08,tw*.04,`rgba(0,0,0,${.15+.25*p})`)}
  else if(f.k==='heal'){const e=fxClamp(1-f.t/(f.T||.5),0,1);fzCircle(f.x,f.y,(f.r||2)*fxEaseOut(e));cx.globalAlpha=(1-e)*.45;cx.strokeStyle=lt?'#4c8068':'#86a896';cx.lineWidth=thin;cx.stroke();cx.globalAlpha=1}
  else if(f.k==='slam'){const e=fxClamp(1-f.t/(f.T||.8),0,1),R=f.r||3.2;for(let i=0;i<2;i++){const q=fxClamp(e*1.3-i*.12,0,1);if(!q||q>=1)continue;fzCircle(f.x,f.y,R*fxEaseOut(q));cx.globalAlpha=(1-q)*(i?.3:.6);cx.strokeStyle=lt?'#50555c':f.c;cx.lineWidth=thin*(i?1:1.8);cx.stroke()}
   // hairline cracks in the paving
   if(!f._sd)f._sd=1+Math.random()*1e5|0;const r=rng(f._sd);cx.globalAlpha=Math.min(.7,(1-e)*1.2);cx.strokeStyle='#0c0e12';cx.lineWidth=thin;cx.beginPath();for(let i=0;i<7;i++){let a=i/7*FX_TAU+r()*.4,p=P(f.x+Math.cos(a)*.25,f.y+Math.sin(a)*.25);cx.moveTo(p[0],p[1]);const L=R*(.35+r()*.3)*Math.min(1,e*5);for(let k=1;k<5;k++){a+=(r()-.5)*.5;const d=.25+L*k/4;p=P(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);cx.lineTo(p[0],p[1])}}cx.stroke();cx.globalAlpha=1}}
 cx.restore()}
function fzSlam(x,y){for(let i=0;i<(RM?0:12);i++){const a=i/12*FX_TAU,v=2.1+Math.random()*.8;fxP('dust',x+Math.cos(a)*.4,y+Math.sin(a)*.4,.06,Math.cos(a)*v,Math.sin(a)*v,.2+Math.random()*.25,.6+Math.random()*.3,'',.18+Math.random()*.08);if(i%3===0)fxP('deb',x,y,.1,Math.cos(a)*v*.6,Math.sin(a)*v*.6,2+Math.random()*2,.9,'#50555c',.03+Math.random()*.03)}fxDecal(x,y,.9);shake=Math.min(1,shake+.2)}

// ---------- shots ----------
function fzShot(f){const A=P(f.x,f.y),Z=P(f.x2,f.y2),y0=A[1]-(f.z||0),y2=Z[1]-(f.z2||0),gun=f.c===B.cannon.c,nest=f.c===B.tower.c&&(f.z||0)>tw*.5,l=fxClamp(f.t/.12,0,1),q=1-l,an=Math.atan2(y2-y0,Z[0]-A[0]),d=Math.hypot(Z[0]-A[0],y2-y0)||1,m=Math.min(d*.4,tw*(gun?.42:nest?.34:.3)),x1=A[0]+Math.cos(an)*m,y1=y0+Math.sin(an)*m;
 if(!f._s){f._s=1;if(nest)fzTrail(x1,y1,Z[0],y2);if(!RM)for(let i=0;i<(gun?2:1);i++){const a=Math.random()*FX_TAU,v=.7+Math.random();fxP('spk',f.x2,f.y2,(f.z2||0)/tw,Math.cos(a)*v,Math.sin(a)*v,.8+Math.random()*1.2,.16+Math.random()*.1,'#e0c08a',.022)}
  if(gun&&!RM)fxP('smk',f.x+(f.x2-f.x)*m/d,f.y+(f.y2-f.y)*m/d,(f.z||0)/tw,0,0,.3,.45,'',.06)}
 // a thin warm tracer and a short muzzle flash
 const h=Math.min(1,q*1.7+.28),t=Math.max(0,h-(nest?.5:.3));cx.lineCap='round';cx.globalAlpha=Math.min(.9,l*1.2);cx.strokeStyle=LT()?'#a8875a':'#e6d4ae';cx.lineWidth=Math.max(.9,tw*(gun?.034:.02));cx.beginPath();cx.moveTo(x1+(Z[0]-x1)*t,y1+(y2-y1)*t);cx.lineTo(x1+(Z[0]-x1)*h,y1+(y2-y1)*h);cx.stroke();
 if(l>.5){const k=tw*(gun?.0062:nest?.005:.0036);cx.save();cx.globalAlpha=l*.85;cx.translate(x1,y1);cx.rotate(an);cx.scale(k,k);cx.drawImage(fzMuzzleSpr(),-20,-32);cx.restore()}}
// the sniper's line hangs in the air for a moment
const FZ_TR=[];function fzTrail(a,b,c,d){if(FZ_TR.length<12)FZ_TR.push({a,b,c,d,ox,oy,tw,t:.34})}
function fzTrails(){for(let i=FZ_TR.length-1;i>=0;i--){const q=FZ_TR[i];q.t-=FX_RDT;if(q.t<=0||q.tw!==tw){FZ_TR.splice(i,1);continue}const dx=ox-q.ox,dy=oy-q.oy;cx.globalAlpha=q.t*.7;cx.strokeStyle='#9aa0a8';cx.lineWidth=Math.max(.8,tw*.014);cx.beginPath();cx.moveTo(q.a+dx,q.b+dy);cx.lineTo(q.c+dx,q.d+dy);cx.stroke()}cx.globalAlpha=1}
function fzShell(f){const p=fxClamp(1-f.t/(f.T||1),0,1),d=Math.hypot(f.x2-f.x,f.y2-f.y),pk=tw*(1+d*.32),at=q=>{const g=P(fxLerp(f.x,f.x2,q),fxLerp(f.y,f.y2,q));return [g[0],g[1]-tw*.4*(1-q)-Math.sin(q*Math.PI)*pk]};
 if(!f._m){f._m=1;fxP('flash',f.x,f.y,.5,0,0,0,.1,'#e6cfa4',.5);if(!RM)for(let i=0;i<2;i++)fxP('smk',f.x,f.y,.45,(Math.random()-.5)*.4,(Math.random()-.5)*.4,.6,.7,'',.12)}
 const a=at(p);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;fxEll(a[0],a[1],tw*.055,tw*.055,'#15181c');fxEll(a[0]-tw*.014,a[1]-tw*.018,tw*.022,tw*.02,'#6a7078');cx.globalCompositeOperation='lighter';
 if(!RM&&Math.random()<.35)fxP('smk',fxLerp(f.x,f.x2,p),fxLerp(f.y,f.y2,p),(tw*.4*(1-p)+Math.sin(p*Math.PI)*pk)/tw,0,0,.05,.45,'',.05)}
// electricity: one thin pale line, re-drawn every other frame
function fzBolt(x0,y0,x1,y1,l,c){const r=rng((TIME*24|0)*7+(x0+y1|0)),d=Math.hypot(x1-x0,y1-y0)||1,n=Math.max(4,Math.min(10,d/(tw*.3)|0)),nx=-(y1-y0)/d,ny=(x1-x0)/d;cx.lineCap=cx.lineJoin='round';cx.beginPath();cx.moveTo(x0,y0);for(let i=1;i<n;i++){const u=i/n,o=(r()-.5)*tw*.26;cx.lineTo(x0+(x1-x0)*u+nx*o,y0+(y1-y0)*u+ny*o)}cx.lineTo(x1,y1);
 cx.globalAlpha=l*.18;cx.strokeStyle='#8fb4bf';cx.lineWidth=Math.max(2,tw*.07);cx.stroke();cx.globalAlpha=l*.85;cx.strokeStyle='#cfdde2';cx.lineWidth=Math.max(.9,tw*.018);cx.stroke()}

// ---------- placement, selection and deploy overlays (flat on the paving, under the buildings) ----------
// a quiet checker over the land you own; taken cells turn red. Rebuilt only when the base changes.
const FZ_PL={k:0,free:null,bad:null};
function fzPlace(list,skip){const S=new Set(skip||(SEL&&SEL.moving?[SEL]:[])),p=typeof curPlot==='function'?curPlot():strPlot(thL()),A=Math.round(p.a*2),Z=Math.round(p.b*2);let k=(S.size*7919+A)|0;for(const o of list)if(!S.has(o))k=(Math.imul(k,31)+o.x*2+o.y*176+o.t.length)|0;
 if(k!==FZ_PL.k||!FZ_PL.free){const m=new Uint8Array(N*N*4),M=N*2;for(const o of list){if(S.has(o)||o.dead)continue;const n=Math.round((B[o.t].sz||1)*2),X=Math.round(o.x*2),Y=Math.round(o.y*2);for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(X+i<M&&Y+j<M)m[(Y+j)*M+X+i]=1}
  const free=new Path2D(),bad=new Path2D(),ln=new Path2D();for(let y=A;y<Z;y++)for(let x=A;x<Z;x++){if(m[y*M+x])bad.rect(x/2,y/2,.5,.5);else if((x+y)&1)free.rect(x/2,y/2,.5,.5)}for(let i=A;i<=Z;i++){ln.moveTo(i/2,A/2);ln.lineTo(i/2,Z/2);ln.moveTo(A/2,i/2);ln.lineTo(Z/2,i/2)}Object.assign(FZ_PL,{k,free,bad,ln,r:[p.a,p.a,p.n,p.n]})}
 const lt=LT();fzGrid(()=>{cx.fillStyle=lt?'rgba(255,255,255,.26)':'rgba(190,220,206,.075)';cx.fill(FZ_PL.free);cx.strokeStyle=lt?'rgba(70,64,52,.22)':'rgba(190,214,206,.13)';cx.lineWidth=.022;cx.stroke(FZ_PL.ln);cx.fillStyle=lt?'rgba(160,48,52,.20)':'rgba(200,76,80,.17)';cx.fill(FZ_PL.bad);cx.strokeStyle=lt?'#3f7a5c':'#7fc09d';cx.lineWidth=.07;cx.strokeRect(...FZ_PL.r)})}
// solid tiles right under a thing being placed: green where it fits, red cell by cell where it doesn't
function fzFootTiles(t,x,y,skip){const n=Math.round((B[t].sz||1)*2),m=occ(G.b,skip),p=strPlot(thL()),X=Math.round(x*2),Y=Math.round(y*2);fzGrid(()=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(X+i)/2,v=(Y+j)/2,bad=m.has((X+i)+','+(Y+j))||u<p.a||v<p.a||u>=p.b||v>=p.b;cx.fillStyle=bad?'rgba(224,72,78,.62)':'rgba(96,214,150,.5)';cx.fillRect(u+.03,v+.03,.44,.44)}})}
// the selected building: warm tiles and a clean outline on the ground while it stands a little proud
const fzLift=o=>{if(o!==FZ_LF.o){FZ_LF.o=o;FZ_LF.t=TIME}const e=RM?1:fxClamp((TIME-FZ_LF.t)/.22,0,1);return tw*.13*fxEaseBack(e)*(B[o.t].sz>1?1:.7)},FZ_LF={o:null,t:0};
function fzSelect(o){const s=B[o.t].sz||1,e=.06+(RM?0:.03*Math.sin(TIME*4));fzGrid(()=>{cx.fillStyle='rgba(6,8,14,.35)';cx.fillRect(o.x,o.y,s,s);cx.fillStyle='rgba(255,214,130,.26)';cx.strokeStyle='#ffdf9a';cx.lineWidth=.07;cx.beginPath();if(cx.roundRect)cx.roundRect(o.x-e,o.y-e,s+2*e,s+2*e,.14);else cx.rect(o.x-e,o.y-e,s+2*e,s+2*e);cx.fill();cx.stroke()})}
const fzEditGrid=()=>fzPlace(G.b);
// how far a selected defence reaches: one thin line and a trace of fill; the mortar's blind spot is dashed
function fzRange(o,top){const D=B[o.t];if(!D||!D.rng)return;const s=D.sz||1,x=o.x+s/2,y=o.y+s/2,lt=LT();cx.save();fzCircle(x,y,D.rng);if(D.min){const p=P(x,y);cx.moveTo(p[0]+D.min*tw*.7071,p[1]);cx.ellipse(p[0],p[1],D.min*tw*.7071,D.min*th*.7071,0,0,FX_TAU)}cx.fillStyle=lt?'rgba(61,68,79,.07)':'rgba(200,206,214,.06)';if(!top)cx.fill('evenodd');else cx.globalAlpha=.5;
 fzCircle(x,y,D.rng);cx.strokeStyle=lt?'#7d6a43':'#b8995c';cx.lineWidth=Math.max(1.2,tw*.026);cx.stroke();if(D.min){fzCircle(x,y,D.min);cx.setLineDash([tw*.1,tw*.1]);cx.strokeStyle=lt?'#8c3034':'#b06062';cx.lineWidth=Math.max(1,tw*.02);cx.stroke()}cx.restore()}

// ---------- end screens ----------
// the finished raid dims evenly; it also stays up like this behind the result card
function fzMood(win,a){cx.fillStyle=win?`rgba(12,14,18,${.56*a})`:`rgba(12,14,18,${.66*a})`;cx.fillRect(0,0,W,H)}
function fzEnd(b,a){const n=fxStars(b).filter(Boolean).length,win=n>0,fa=Math.min(1,a*6),v=CAM.view,cy=v.t+(v.b-v.t)*.32,s=H<500?26:34;fzMood(win,fa);
 fxText(FX_ENDB.full?'Total destruction':win?'Victory':b.t<=0?'Time up':'Driven back',W/2,cy-s*.4,s,fa,win?'#d9c79c':'#c3c7cd',.05);
 cx.globalAlpha=fa*.7;cx.fillStyle='#b8995c';cx.fillRect(W/2-s*.9,cy+s*.34,s*1.8,1);cx.globalAlpha=1;fxText(pctOf(b)+'% destroyed',W/2,cy+s*.85,Math.round(s*.46),fa,'#9aa0a8',.03)}

// ---------- Siege 2 kinds: water, flak, oil, Fuse box, dogs, Kevin, burning buildings ----------
// a small flame, 6 frames, solid enough to read by day
function fzFlameSpr(){return fzCanvas('~flame',6*48,64,g=>{for(let f=0;f<6;f++){const r=rng(90+f*7),X=f*48+24,t=(q,c,h)=>{const b=(r()-.5)*7;g.fillStyle=c;g.beginPath();g.moveTo(X-q,54);g.bezierCurveTo(X-q*1.4,54-h*.45,X-q*.25+b,54-h*.55,X+b,54-h);g.bezierCurveTo(X+q*.45+b,54-h*.6,X+q*1.4,54-h*.4,X+q,54);g.quadraticCurveTo(X,61,X-q,54);g.fill()};fzRad(g,X,42,23,[[0,'rgba(255,150,60,.42)'],[1,'rgba(255,120,40,0)']]);t(12,'#c9502c',42+r()*8);t(8.5,'#f09a3e',30+r()*7);t(5,'#ffe6a0',17+r()*5)}})}
function fzBurn(o,s){const c=ctr(o),h=fxBH(o),sp=fzFlameSpr(),q=[[-.24,.12,.5],[.2,.2,.28],[.02,-.12,.92]];cx.save();for(let i=0;i<q.length;i++){const [dx,dy,z]=q[i],p=P(c.x+dx*s,c.y+dy*s),f=RM?i:((TIME*11+i*2.3+o.x)|0)%6,k=tw*s*(.30+.05*Math.sin(TIME*9+i*2)*(RM?0:1));cx.drawImage(sp,f*48,0,48,64,p[0]-k/2,p[1]-h*z-k*1.15,k,k*1.33)}cx.restore()}
// guard dogs: out of the kennel, over the barricades, onto trouser legs
function fzDog(d){const mv=d._x!=null&&Math.abs(d.x-d._x)+Math.abs(d.y-d._y)>1e-4;d._x=d.x;d._y=d.y;if(d.hp<=0){cx.globalAlpha=Math.max(0,1-(d.dt||0)/1.2);lfBlit(lfDog('guard'),5,0,d.x,d.y,d.dx-d.dy<0,.6);cx.globalAlpha=1;return}
 const h=d.jump&&!RM?tw*.34:0;d._h=d._h==null?h:d._h+(h-d._h)*Math.min(1,FX_RDT*16);cx.save();cx.translate(0,-d._h);lfBlit(lfDog('guard'),d.atk>0?7:mv?(TIME*13+d.x*3|0)%4:0,0,d.x,d.y,d.dx-d.dy<0,.6);cx.restore();if(d.hp<d.max){const p=P(d.x,d.y);fxBar(p[0],p[1]-tw*.52-d._h,d.hp/d.max,tw*.3,'#b8433f')}}
// effect kinds drawn in the bright pass; each may switch to normal blending for itself
const fzOver=fn=>{cx.save();cx.globalCompositeOperation='source-over';fn();cx.restore()};
const FZ_OWN={
 // water: a thick wobbling jet that grows out to the target, breaks up, and leaves the ground wet
 spray(f){const T=f.T||.45,e=1-f.t/T,A=P(f.x,f.y),Z=P(f.x2,f.y2),y0=A[1]-(f.z||tw*.5),y2=Z[1]-tw*.22,h0=Math.min(1,e*3.2),t0=Math.max(0,(e-.55)/.45),n=12,ar=Math.hypot(Z[0]-A[0],y2-y0)*.13,at=u=>[A[0]+(Z[0]-A[0])*u,y0+(y2-y0)*u-Math.sin(u*Math.PI)*ar+(RM?0:Math.sin(u*14-TIME*30)*tw*.018)];
  fzOver(()=>{cx.lineCap='round';for(const [w,c,a] of [[.2,'#3f86b4',.55],[.12,'#8fd0ee',.85],[.045,'#f2fcff',.95]]){cx.strokeStyle=c;cx.globalAlpha=a*Math.min(1,f.t/T*3);cx.beginPath();for(let i=0;i<=n;i++){const u=t0+(h0-t0)*i/n,p=at(u);i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])}cx.lineWidth=Math.max(1,tw*w);cx.stroke()}
   if(h0>=1&&!RM){cx.fillStyle='#d6f1fc';for(let i=0;i<9;i++){const a=i*2.4+TIME*9,r=tw*(.1+.32*((e*3+i*.13)%1));cx.globalAlpha=.75*(1-e);cx.beginPath();cx.arc(Z[0]+Math.cos(a)*r,y2+Math.sin(a)*r*.6-tw*.1*(i%3),Math.max(.9,tw*.028),0,7);cx.fill()}}});
  if(!f._s){f._s=1;f._w=1;if(FZ_WET.length>14)FZ_WET.shift();FZ_WET.push({x:f.x2,y:f.y2,t:4,r:.38+Math.random()*.2})}},
 // flak: a hard flash, a dark puff and a ring of splinters, up at flying height
 burst(f){const T=f.T||.4,e=1-f.t/T,p=P(f.x,f.y),y=p[1]-(f.z||tw*.9),R=tw*(f.r||1.1)*.55;fzOver(()=>{cx.globalAlpha=.75*(1-e);const q=R*(.45+.55*fxEaseOut(e));cx.drawImage(fxSmokeSpr(0),p[0]-q,y-q,q*2,q*2);cx.strokeStyle='#ffcf8a';cx.lineWidth=Math.max(1,tw*.03);cx.globalAlpha=1-e;cx.beginPath();for(let i=0;i<9;i++){const a=i*.698+f.x,r0=R*fxEaseOut(e)*.8,r1=R*fxEaseOut(Math.min(1,e+.18));cx.moveTo(p[0]+Math.cos(a)*r0,y+Math.sin(a)*r0);cx.lineTo(p[0]+Math.cos(a)*r1,y+Math.sin(a)*r1)}cx.stroke()});if(e<.35)fxGlow(p[0],y,R*1.1,'#ffb060',1-e*2.6)},
 // the oil goes off: a black splash that settles into a slick
 slip(){},// flat on the ground: drawn by fzGround
 slick(f){const T=f.T||.8,e=1-f.t/T,p=P(f.x,f.y),R=tw*(f.r||1)*.75*fxEaseOut(Math.min(1,e*2));fzOver(()=>{cx.globalAlpha=.8*Math.min(1,f.t/T*2.5);cx.fillStyle='#14151d';cx.beginPath();cx.ellipse(p[0],p[1],R,R*.5,0,0,7);cx.fill();cx.globalAlpha*=.55;cx.strokeStyle='#8f7fc0';cx.lineWidth=Math.max(1,tw*.035);cx.beginPath();cx.ellipse(p[0]-R*.15,p[1]-R*.08,R*.6,R*.26,.1,3,5.4);cx.stroke();cx.strokeStyle='#5fa89a';cx.beginPath();cx.ellipse(p[0]-R*.1,p[1]-R*.04,R*.45,R*.18,.1,3,5.2);cx.stroke();
   if(e<.5){cx.globalAlpha=1-e*2;cx.fillStyle='#1b1c26';for(let i=0;i<8;i++){const a=i*.785+.3,r=R*(.7+.6*e),z=Math.sin(Math.min(1,e*2)*Math.PI)*tw*.3;cx.beginPath();cx.arc(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r*.5-z,Math.max(1.2,tw*.045),0,7);cx.fill()}}})},
 // the Fuse box pops its lid: a sharp flash and a crackle round it
 pop(f){const T=f.T||.4,e=1-f.t/T,p=P(f.x,f.y);fxGlow(p[0],p[1]-tw*.4,tw*(1.1-.4*e),'#9fe0ff',(1-e)*.95);if(RM)return;for(let i=0;i<4;i++){const a=i*1.57+e*2,r=tw*(.3+.5*e);fzBolt(p[0],p[1]-tw*.35,p[0]+Math.cos(a)*r,p[1]-tw*.35+Math.sin(a)*r*.6,1-e,'#9fe8ff')}if(!f._s){f._s=1;for(let i=0;i<6;i++){const a=Math.random()*FX_TAU;fxP('spk',f.x,f.y,.4,Math.cos(a)*1.6,Math.sin(a)*1.6,2+Math.random()*2,.3,'#cfeeff',.03)}}},
 // Kevin: out for the first half, home with the takings for the second
 bird(f){const T=f.T||1.5,e=1-f.t/T,back=e>.5,u=back?2-e*2:e*2,q=u*u*(3-2*u),x=fxLerp(f.x,f.x2,q),y=fxLerp(f.y,f.y2,q),z=.45+Math.sin(u*Math.PI)*.75+(back?.1:0),dx=(f.x2-f.x)-(f.y2-f.y),fl=back?dx>0:dx<0;fzOver(()=>{const p=P(x,y);cx.globalAlpha=.3;fxEll(p[0],p[1],tw*.15,tw*.07,'#04060c');cx.globalAlpha=1;cx.save();cx.translate(0,-z*tw);lfBlit(lfIbis(),6+(RM?0:(TIME*11|0)&1),0,x,y,fl,.62);
   if(back&&f.got){const s=tw*.13,X=p[0]+(fl?-1:1)*tw*.27,Y=p[1]-tw*.14+Math.sin(TIME*12)*1.2;cx.fillStyle='#1c2a20';cx.fillRect(X-s-1,Y-s*.6-1,s*2+2,s*1.2+2);cx.fillStyle='#8fc08a';cx.fillRect(X-s,Y-s*.6,s*2,s*1.2);cx.fillStyle='#e9f2d6';cx.fillRect(X-s*.3,Y-s*.3,s*.6,s*.6)}cx.restore()});
  if(back&&f.got&&!f._c){f._c=1;for(let i=0;i<5;i++){const a=Math.random()*FX_TAU;fxP(i%2?'coin':'note',f.x2,f.y2,.6,Math.cos(a)*.7,Math.sin(a)*.7,2+Math.random(),.9,'',Math.random())}}},
 bite(f){const e=1-f.t/(f.T||.25),p=P(f.x,f.y);fzOver(()=>{cx.globalAlpha=1-e;cx.strokeStyle='#fff1d8';cx.lineWidth=Math.max(1.4,tw*.045);cx.lineCap='round';cx.beginPath();for(const a of [-.6,0,.6]){const c=Math.cos(a-1.57),s=Math.sin(a-1.57);cx.moveTo(p[0]+c*tw*.14,p[1]-tw*.25+s*tw*.14);cx.lineTo(p[0]+c*tw*(.22+.12*e),p[1]-tw*.25+s*tw*(.22+.12*e))}cx.stroke()})},
 bark(f){const T=f.T||.5,e=1-f.t/T,p=P(f.x,f.y),y=p[1]-tw*.55;fzOver(()=>{cx.globalAlpha=Math.min(1,f.t/T*2);cx.strokeStyle='#ffe3a8';cx.lineWidth=Math.max(1.5,tw*.05);cx.lineCap='round';for(let i=0;i<3;i++){const r=tw*(.16+.14*i+.2*e);cx.beginPath();cx.arc(p[0],y,r,-1.1,-.35);cx.stroke();cx.beginPath();cx.arc(p[0],y,r,-2.8,-2.05);cx.stroke()}})}};
// wet patches left by the water cannon
const FZ_WET=[];
function fzWet(){for(let i=FZ_WET.length-1;i>=0;i--){const w=FZ_WET[i];w.t-=FX_RDT;if(w.t<=0){FZ_WET.splice(i,1);continue}const p=P(w.x,w.y),r=tw*w.r;cx.globalAlpha=Math.min(1,w.t)*.4;fxEll(p[0],p[1],r,r*.5,'#24466a');cx.globalAlpha*=.6;fxEll(p[0]-r*.25,p[1]-r*.12,r*.4,r*.14,'#b4def4')}cx.globalAlpha=1}
