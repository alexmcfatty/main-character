// ---------- FX: troops, battle effects, fxOverlays, render loop (FX/UI owner) ----------
// Everything is drawn through P() and sized by tw, so camera pan/zoom just works.
const FX_K={MAXP:RM?50:240,MAXDEC:24};
const FX_LP=[],FX_LPF=[],FX_DEC=[],FX_CORPSE=[],FX_SHELLS=[],FX_ITEMS=[],FX_ITF=[];
let FX_SLOW=0,FX_FLASH=0,FX_LASTB=null,FX_STARPOP=[],FX_ZONE=null,FX_ZONEK=-1,FX_RDT=0,FX_ENDB=null;
const FX_TAU=Math.PI*2,fxClamp=(v,a,b)=>v<a?a:v>b?b:v,fxLerp=(a,b,t)=>a+(b-a)*t;
const fxEaseBack=t=>{const c=1.9;t-=1;return 1+(c+1)*t*t*t+c*t*t};
const fxEaseOut=t=>1-(1-t)*(1-t)*(1-t);
const FX_FONT='"Archivo","Arial Black",Arial,sans-serif';
// ---- sprite cache (pre-rendered glows/smoke so per-frame cost stays low) ----
const FX_SPR=new Map();
function fxHex(c){if(typeof c!=='string'||c[0]!=='#')return [255,214,150];const h=c.length===4?c.slice(1).split('').map(x=>x+x).join(''):c.slice(1,7);const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255]}
function fxGlowSpr(c){let s=FX_SPR.get(c);if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),[r,gg,b]=fxHex(c),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,`rgba(${Math.min(255,r+80)},${Math.min(255,gg+80)},${Math.min(255,b+80)},.9)`);gr.addColorStop(.45,`rgba(${r},${gg},${b},.35)`);gr.addColorStop(1,`rgba(${r},${gg},${b},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);FX_SPR.set(c,s);return s}
function fxGlow(px,py,r,c,a){if(r<=0||a<=0)return;cx.globalAlpha=Math.min(1,a);cx.drawImage(fxGlowSpr(c),px-r,py-r,r*2,r*2)}
// ---- local particle pool (grid x,y; z in tw units) ----
function fxP(k,x,y,z,vx,vy,vz,t,c,r){if(FX_LP.length>=FX_K.MAXP)return null;const o=FX_LPF.pop()||{};o.k=k;o.x=x;o.y=y;o.z=z;o.vx=vx;o.vy=vy;o.vz=vz;o.t=t;o.T=t;o.c=c;o.r=r;o.n=0;o.s='';FX_LP.push(o);return o}
function fxPStep(dt){for(let i=FX_LP.length-1;i>=0;i--){const o=FX_LP[i];o.t-=dt;if(o.t<=0){FX_LP[i]=FX_LP[FX_LP.length-1];FX_LP.pop();FX_LPF.push(o);continue}
 o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;
 if(o.k==='deb'||o.k==='coin'||o.k==='note'){o.vz-=(o.k==='note'?2.6:9)*dt;if(o.z<0){o.z=0;o.vz*=-.35;o.vx*=.5;o.vy*=.5}}
 else if(o.k==='emb'){o.vz+=.6*dt;o.vx*=1-dt;o.vy*=1-dt}
 else if(o.k==='spk')o.vz-=8*dt;
 else if(o.k==='dust'){o.vx*=1-dt*2.6;o.vy*=1-dt*2.6}
 else if(o.k==='smk'||o.k==='smkf'){o.vx*=1-dt*.6;o.vy*=1-dt*.6;o.vz*=1-dt*.3}
 else if(o.k==='num'){o.vz*=1-dt*2.5}}}
function fxDecal(x,y,r){if(FX_DEC.length>=FX_K.MAXDEC)FX_DEC.shift();FX_DEC.push({x,y,r,a:.42,v:(Math.random()*3)|0,q:Math.random()*FX_TAU})}
// ---- troop drawing ----
const FX_LVC=['#4a4e58','#9aa0aa','#c07a3c','#d6b56d','#ffe08a'];
const FX_TCOL={brawler:'#e0565b',archer:'#7aa7ff',breaker:'#f0a040',heavy:'#d9a441'};
const fxTcol=k=>(T[k]&&T[k].c)||FX_TCOL[k]||'';
function fxLimb(x1,y1,x2,y2,w,c){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke()}
function fxEll(x,y,rx,ry,c){cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,Math.abs(rx),Math.abs(ry),0,0,FX_TAU);cx.fill()}
function fxShape(pts,c){cx.fillStyle=c;cx.beginPath();cx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)cx.lineTo(pts[i],pts[i+1]);cx.closePath();cx.fill()}
function fxBar(px,py,f,w,c){const h=Math.max(3,tw*.06);cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(px-w/2-1,py-1,w+2,h+2);cx.fillStyle=c;cx.fillRect(px-w/2,py,w*fxClamp(f,0,1),h);cx.fillStyle='rgba(255,255,255,.25)';cx.fillRect(px-w/2,py,w*fxClamp(f,0,1),Math.max(1,h*.35))}
// ---- battle bookkeeping (detect events from the sim without touching it) ----
const fxBH=o=>{const h=B[o.t].h;return HU(Array.isArray(h)?h[(o.l||1)-1]:h||.4)*arK(o)};
function fxStars(b){const p=pctOf(b),m=b.b.find(o=>o.t==='th');return [p>=50,!!(m&&m.dead),p>=100]}
function fxTrack(b,dt){
 if(b!==FX_LASTB){FX_LASTB=b;FX_STARPOP=[];b._st=[false,false,false];FX_ZONEK=-1;fzReset();FX_ENDB=null}
 if(!b._dmgSeen)for(let i=0;i<b.fx.length;i++)if(b.fx[i].k==='dmg'){b._dmgSeen=1;break}
 let alive=0;
 for(const o of b.b){if(o._php==null){o._php=o.hp;o._acc=0;o._nt=0}
  const d=o._php-o.hp;o._php=o.hp;if(d>0&&!b._dmgSeen&&o.t!=='wall'){o._acc+=d;if(TIME-o._nt>.6){const s=B[o.t].sz||1;const q=fxP('num',o.x+s/2+(Math.random()-.5)*.3,o.y+s/2,fxBH(o)/tw+.4,0,0,.9,.75,'#d8d3c6',0);if(q)q.n=Math.round(o._acc);o._acc=0;o._nt=TIME}}
  if(o.dead&&!o._dd){o._dd=TIME;fzCollapse(o);if(o.t!=='wall')FX_FLASH=Math.max(FX_FLASH,o.t==='th'?.16:0);
   if(o.t==='th'&&!b.over)FX_SLOW=Math.max(FX_SLOW,.9)}
  if(!o.dead&&B[o.t].tgt)alive++;
  // damaged buildings burn; ruins smoulder
  if(!RM&&o.t!=='wall'){const f=o.hp/o.max,s=B[o.t].sz||1;
   if(!o.dead&&f<.5&&!B[o.t].walk&&Math.random()<dt*(1-f)*3){const c=ctr(o);fxP(f<.25&&Math.random()<.45?'emb':f<.25?'smkf':'smk',c.x+(Math.random()-.5)*s*.5,c.y+(Math.random()-.5)*s*.5,fxBH(o)/tw*.9,(Math.random()-.5)*.2,(Math.random()-.5)*.2,1,1.1+Math.random()*.8,'#c98a4a',.05+Math.random()*.1)}
   else if(o.dead&&TIME-o._dd<14&&Math.random()<dt*.8){const c=ctr(o);fxP('smk',c.x+(Math.random()-.5)*s*.6,c.y+(Math.random()-.5)*s*.6,.1,.12,-.06,.55,2.2,'',.18*s)}}}
 // last building down: slow-mo moment
 if(alive===0&&!b._fin){b._fin=1;FX_SLOW=1;FX_FLASH=.12}
 if(b.slamUsed&&!b._slam&&b.hero){b._slam=1;for(const f of b.fx)if(f.k==='ring'&&f.big===2&&f.x===b.hero.x&&f.y===b.hero.y)f._s=2;fzSlam(b.hero.x,b.hero.y);b.fx.push({k:'slam',x:b.hero.x,y:b.hero.y,t:.8,T:.8,r:3.2,c:'#b9b4a6'})}
 // live stars
 const st=fxStars(b),LBL=['50% destroyed','Manor destroyed','Total destruction'];
 for(let i=0;i<3;i++)if(st[i]&&!b._st[i]){b._st[i]=true;{const lt=FX_STARPOP.length?FX_STARPOP[FX_STARPOP.length-1].t0+.75:0;FX_STARPOP.push({t0:Math.max(TIME,lt),i,label:LBL[i],slot:b._st.filter(Boolean).length-1})};buzz([10,30,10])}
 // raiders drop in from above: remember when, and kick up dust as they land
 for(const u of b.tr){if(u._fd==null)u._fd=TIME;else if(!u._fl&&TIME-u._fd>.2){u._fl=1;if(!u.air&&u.hp>0){const big=u.hero||u.k==='titan';fzDust(u.x,u.y,big?.6:.3,big?5:2);if(big)shake=Math.min(1,shake+.12)}}}
 // troops: deaths
 for(const u of b.tr){if(u.hp<=0&&!u._dz&&u._t0!=null){u._dz=1;if(FX_CORPSE.length<24)FX_CORPSE.push({u,t:.7});if(!RM){for(let i=0;i<3;i++){const a=Math.random()*FX_TAU;fxP('smk',u.x,u.y,.2,Math.cos(a)*.5,Math.sin(a)*.5,.4,.7,'',.14)}
   for(let i=0;i<2;i++){const a=Math.random()*FX_TAU;fxP('deb',u.x,u.y,.3,Math.cos(a)*1.2,Math.sin(a)*1.2,2.5,.6,'#3d444f',.03)}}}}
 for(let i=FX_CORPSE.length-1;i>=0;i--){FX_CORPSE[i].t-=FX_RDT;if(FX_CORPSE[i].t<=0)FX_CORPSE.splice(i,1)}
 // shells: impact when they finish
 for(const f of b.fx)if(f.k==='shell'&&!f._tr){f._tr=1;FX_SHELLS.push(f)}
 for(let i=FX_SHELLS.length-1;i>=0;i--){const f=FX_SHELLS[i];if(f.t<=0){FX_SHELLS.splice(i,1);shake=Math.min(1,shake+.12)}}
 if(b.over&&!FX_ENDB)FX_ENDB={t0:TIME,full:alive===0}}
// where raiders can't be dropped: a quiet red wash with one clean edge, cached until something falls. Before the first drop the
// land you can use is outlined too (up to 1.5 units outside the plot).
function fxZone(b){const mk=typeof deployMask==='function'?deployMask(b):null,k=mk?(b.ver|0)+1e6*(b.nav&&b.nav.ver|0):b.b.reduce((a,o)=>a+(o.dead||B[o.t].walk?0:1),0);if(k===FX_ZONEK&&FX_ZONE)return FX_ZONE;FX_ZONEK=k;const M=N*2;let bl=mk;
 if(!bl){bl=new Uint8Array(M*M);for(const o of b.b){if(o.dead||B[o.t].walk)continue;const n=Math.round((B[o.t].sz||1)*2),X=Math.round(o.x*2),Y=Math.round(o.y*2);for(let y=Math.max(0,Y-2);y<Math.min(M,Y+n+2);y++)for(let x=Math.max(0,X-2);x<Math.min(M,X+n+2);x++)bl[y*M+x]=1}}
 const at=(x,y)=>x>=0&&y>=0&&x<M&&y<M&&bl[y*M+x],fill=new Path2D(),edge=new Path2D(),L=(a,b2,c,d)=>{edge.moveTo(a,b2);edge.lineTo(c,d)};
 for(let y=0;y<M;y++){let r=-1;for(let x=0;x<=M;x++){const q=at(x,y);if(q&&r<0)r=x;if(!q&&r>=0){fill.rect(r/2,y/2,(x-r)/2,.5);r=-1}if(!q)continue;const u=x/2,v=y/2;if(!at(x,y-1))L(u,v,u+.5,v);if(!at(x+1,y))L(u+.5,v,u+.5,v+.5);if(!at(x,y+1))L(u,v+.5,u+.5,v+.5);if(!at(x-1,y))L(u,v,u,v+.5)}}
 const p=b.plot||strPlot(b.e&&b.e.tl),o=typeof DEPLOY_OUT!=='undefined'?DEPLOY_OUT:1.5,lim=new Path2D();if(lim.roundRect)lim.roundRect(p.a-o,p.a-o,p.n+2*o,p.n+2*o,.8);else lim.rect(p.a-o,p.a-o,p.n+2*o,p.n+2*o);return FX_ZONE={fill,edge,lim}}
function fxDrawZone(b){const z=fxZone(b),no=b.fx.some(f=>f.k==='no'),a=no?1:b.started?.3:.85,lt=LT(),c=lt?'160,40,46':'214,84,86';
 fzGrid(()=>{cx.fillStyle=`rgba(${c},${(no?.16:.09)*a})`;cx.fill(z.fill);cx.lineCap='round';cx.strokeStyle=`rgba(${c},${.85*a})`;cx.lineWidth=.065;cx.stroke(z.edge);
  if(!b.started||no){cx.strokeStyle=lt?'rgba(40,90,70,.8)':'rgba(150,214,178,.7)';cx.lineWidth=.07;cx.setLineDash([.45,.35]);cx.lineDashOffset=RM?0:-TIME*.5;cx.stroke(z.lim);cx.setLineDash([])}})}
// ---- effects drawing ----
function drawFxLow(b){// smoke, dust and debris (normal blending)
 const sm=fxSmokeSpr(0),sf=fxSmokeSpr(3),du=fxSmokeSpr(2);let sk=0;
 for(const f of b.fx)if(f.k==='p'&&f.c==='smoke'&&(++sk&1)){const [px,py]=P(f.x,f.y),rr=tw*f.r*(2.1-f.t*.6);cx.globalAlpha=Math.min(.32,f.t*.4);cx.drawImage(sm,px-rr,py-f.z-rr,rr*2,rr*2)}
 for(const o of FX_LP){if(o.t>o.T)continue;const l=o.t/o.T;
  if(o.k==='smk'||o.k==='smkf'){const [px,py]=P(o.x,o.y),rr=tw*o.r*(1.1+(1-l)*2);cx.globalAlpha=.42*l*Math.min(1,(1-l)*7);cx.drawImage(o.k==='smkf'&&l>.45?sf:sm,px-rr,py-o.z*tw-rr,rr*2,rr*2)}
  else if(o.k==='dust'){const [px,py]=P(o.x,o.y),rr=tw*o.r*(1+(1-l)*2.2);cx.globalAlpha=.38*l*Math.min(1,(1-l)*9);cx.drawImage(du,px-rr,py-o.z*tw-rr*.7,rr*2,rr*1.4)}
  else if(o.k==='deb'){const [px,py]=P(o.x,o.y),rr=Math.max(1.4,tw*o.r),an=(o.z>.01?TIME*9:0)+o.r*90;if(o.z>.02){cx.globalAlpha=.25;fxEll(px,py,rr*1.1,rr*.5,'#000')}cx.globalAlpha=Math.min(1,o.t*3);cx.save();cx.translate(px,py-o.z*tw);cx.rotate(an);cx.fillStyle=o.c;cx.fillRect(-rr,-rr*.7,rr*2,rr*1.4);cx.fillStyle='rgba(255,255,255,.22)';cx.fillRect(-rr,-rr*.7,rr*2,rr*.4);cx.restore()}}
 for(const o of FX_LP)if((o.k==='coin'||o.k==='note')&&o.t<=o.T){const [px,py]=P(o.x,o.y),y=py-o.z*tw,a=TIME*(o.z>.01?11:0)+o.r*99,r=Math.max(1.6,tw*(o.k==='coin'?.06:.085));cx.globalAlpha=Math.min(1,o.t*3);if(o.k==='coin'){const w=r*Math.max(.25,Math.abs(Math.cos(a)));fxEll(px,y,w+.8,r+.8,'#2a1e0c');fxEll(px,y,w,r,'#e2b85a');fxEll(px-w*.2,y-r*.25,w*.45,r*.4,'#fff0c4')}else{cx.save();cx.translate(px,y);cx.rotate(Math.sin(a*.4)*.7);cx.scale(1,.35+.5*Math.abs(Math.cos(a*.5)));cx.fillStyle='#1c2a20';cx.fillRect(-r-1,-r*.55-1,r*2+2,r*1.1+2);cx.fillStyle='#8fc08a';cx.fillRect(-r,-r*.55,r*2,r*1.1);cx.fillStyle='#e9f2d6';cx.fillRect(-r*.3,-r*.3,r*.6,r*.6);cx.restore()}}
 // fireballs: opaque, so they hold up in daylight too
 const fi=fzFireSpr();for(const o of FX_LP)if(o.k==='fire'&&o.t<=o.T){const e=1-o.t/o.T,f=Math.min(7,e*8|0),[px,py]=P(o.x,o.y),rr=tw*o.r*(.75+.5*fxEaseOut(e));cx.globalAlpha=e>.75?(1-e)*4:1;cx.drawImage(fi,f*96,0,96,96,px-rr,py-o.z*tw-rr,rr*2,rr*2)}
 cx.globalAlpha=1}
const FX_ZAPC=new Set();
function drawFxHigh(b){if(!FX_ZAPC.size)for(const k in T)if(T[k].chain)FX_ZAPC.add(T[k].c);cx.save();cx.globalCompositeOperation='lighter';fzTrails();const many=b.fx.length>220;let pn=0;
 for(const f of b.fx){
  if(f.k==='shot'&&FX_ZAPC.has(f.c)){const p=P(f.x,f.y),q=P(f.x2,f.y2);fzBolt(p[0],p[1]-(f.z||tw*.3),q[0],q[1]-(f.z2||tw*.3),fxClamp(f.t/.09,0,1),f.c);continue}
  if(f.k==='shot')fzShot(f);
  else if(f.k==='shell')fzShell(f);
  else if(f.k==='ring'){if(!f._s){f._s=1;fzBoom(f.x,f.y,f.big||1)}}
  else if(f.k==='p'&&f.c!=='smoke'){if(++pn%(many?4:2))continue;const [px,py]=P(f.x,f.y),a=Math.min(1,f.t*2.5),rr=Math.max(.8,tw*(f.r||.04)*.32);cx.globalAlpha=a*.7;fxEll(px,py-f.z,rr,rr,'#d9b98a')}
  else if(f.k==='no'){const [px,py]=P(f.x,f.y),a=fxClamp(f.t*2,0,1),rr=tw*(.45-.15*a);cx.globalAlpha=a;cx.strokeStyle='#c0605f';cx.lineWidth=Math.max(1.4,tw*.035);cx.beginPath();cx.ellipse(px,py,rr,rr*.5,0,0,FX_TAU);
   cx.moveTo(px-rr*.4,py-rr*.2);cx.lineTo(px+rr*.4,py+rr*.2);cx.moveTo(px+rr*.4,py-rr*.2);cx.lineTo(px-rr*.4,py+rr*.2);cx.stroke()}
  else if(FZ_OWN[f.k])FZ_OWN[f.k](f);
  else if(f.k!=='p'&&f.k!=='dmg'&&f.k!=='slam'&&f.k!=='heal')fxExtra(f)}
 for(const o of FX_LP){
  if(o.k==='emb'){const [px,py]=P(o.x,o.y),l=o.t/o.T,rr=Math.max(1.5,tw*o.r);cx.globalAlpha=l*.7;fxEll(px,py-o.z*tw,rr*.4,rr*.4,'#d9a868')}
  else if(o.k==='spk'){const a=P(o.x,o.y),b2=P(o.x-o.vx*.045,o.y-o.vy*.045),l=Math.min(1,o.t/o.T*1.6);cx.globalAlpha=l*.8;cx.strokeStyle=o.c;cx.lineWidth=Math.max(.8,tw*o.r*.6);cx.beginPath();cx.moveTo(b2[0],b2[1]-(o.z-o.vz*.045)*tw);cx.lineTo(a[0],a[1]-o.z*tw);cx.stroke()}
  else if(o.k==='flash'){const [px,py]=P(o.x,o.y),l=o.t/o.T,q=tw*o.r*(1.15-l*.35);cx.globalAlpha=.6*l;cx.drawImage(fxSoftSpr(o.c),px-q,py-o.z*tw-q,q*2,q*2)}
  else if(o.k==='pop'){const [px,py]=P(o.x,o.y),l=o.t/o.T,rr=tw*o.r*.7*(1-l*.6);cx.globalAlpha=l*.3;cx.strokeStyle='#9aa0a8';cx.lineWidth=Math.max(.8,tw*.018);cx.beginPath();cx.ellipse(px,py,rr,rr*.5,0,0,FX_TAU);cx.stroke()}}
 cx.restore();cx.globalAlpha=1;
 // damage numbers (normal blending, outlined)
 cx.textAlign='center';cx.textBaseline='middle';
 const fs=Math.max(9,Math.round(tw*.19));cx.font=`700 ${fs}px ${FX_FONT}`;cx.lineWidth=Math.max(2,fs*.18);cx.strokeStyle='rgba(12,14,18,.7)';cx.lineJoin='round';
 for(const o of FX_LP)if(o.k==='num'&&o.n>0){const [px,py]=P(o.x,o.y),l=o.t/o.T,y=py-o.z*tw,pp=1;cx.globalAlpha=Math.min(1,l*2.5);cx.save();cx.translate(px,y);cx.scale(pp,pp);cx.strokeText('-'+o.n,0,0);cx.fillStyle=o.c;cx.fillText('-'+o.n,0,0);cx.restore()}
 for(const f of b.fx)if(f.k==='dmg'){const [px,py]=P(f.x,f.y),y=py-(f.z||tw)-(1-Math.min(1,f.t))*tw*.7;cx.globalAlpha=Math.min(1,f.t*3);cx.strokeText(String(f.n),px,y);cx.fillStyle=f.c||'#ffd27a';cx.fillText(String(f.n),px,y)}
 cx.globalAlpha=1}
// ---- screen-space fxOverlays ----
function fxStar(x,y,r,fill,stroke,lw){cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw||2;cx.stroke()}}
// plain overlay text: one weight, letter-spaced, a soft shadow so it reads on any ground
function fxText(txt,x,y,size,alpha,fill,gap){cx.save();cx.globalAlpha=alpha;cx.font=`700 ${size}px ${FX_FONT}`;cx.textAlign='center';cx.textBaseline='middle';try{cx.letterSpacing=(size*(gap||0)).toFixed(1)+'px'}catch(e){}cx.shadowColor='rgba(8,10,13,.85)';cx.shadowBlur=size*.6;cx.fillStyle=fill||'#d8d3c6';cx.fillText(txt,x,y);cx.restore()}
function fxOverlays(b){cx.setTransform(DPR,0,0,DPR,0,0);const S=Math.min(W,H*1.6);
 // slow-mo + flash
 if(FX_FLASH>0){cx.fillStyle=`rgba(226,220,208,${Math.min(.1,FX_FLASH*.5)})`;cx.fillRect(0,0,W,H);FX_FLASH=Math.max(0,FX_FLASH-FX_RDT*1.6)}
 if(FX_SLOW>0&&!RM){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${Math.min(.22,FX_SLOW*.3)})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 if(!b)return;
 // final seconds: red pulse at the edges
 if(b.started&&!b.over&&b.t<=10){const p=RM?.5:.5+.5*Math.sin(TIME*6),g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(120,10,10,0)');g.addColorStop(1,`rgba(110,34,38,${.06+.10*p*(1-b.t/10)})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 const ly=CAM.view.t+(H<500?16:24),fz=H<500?11:13;
 // a star earned: one quiet line under the timer
 if(!b.over)for(const p of FX_STARPOP){const a=TIME-p.t0;if(a>=0&&a<1.4)fxText(p.label,W/2,ly,fz+1,Math.min(1,a*6,(1.4-a)*4),'#cdb98a',.04)}
 if(FX_ENDB)fzEnd(b,TIME-FX_ENDB.t0)}
// the finished battle stays on screen behind the result card
const fxStage=()=>!BATTLE&&RESULT&&FX_LASTB?FX_LASTB:null;
// ---- the scene ----
// order: city, traffic, ground marks, ruins, then everything standing or walking sorted by the centre of its footprint
// (x + y + size), which is always right for squares that don't overlap, whatever their sizes. Barricades take a fast path.
const FX_OFF=(o,s)=>{const x=ox+(o.x-o.y)*tw/2,y=oy+(o.x+o.y)*th/2;return x<-tw*(s+.6)||x>W+tw*(s+.6)||y<-tw*1.1||y>H+tw*(1+s*2.2)};
function fxTroop(u){// a raider dropping in, on its feet, or flat on its back in the oil
 const q=RM||u.air||u._fd==null?1:fxClamp((TIME-u._fd)/.22,0,1);
 if(q<1){const big=u.hero||u.k==='titan',h=tw*(big?1.5:1.1)*(1-q)*(1-q*.35),[gx,gy]=P(u.x,u.y);fxEll(gx,gy,tw*.2*q+2,tw*.1*q+1,'rgba(0,0,0,.35)');cx.save();cx.translate(0,-h);drawTroop(u);cx.restore();return}
 drawTroop(u);if(u.slow>0){const p=P(u.x,u.y);cx.globalAlpha=.5;cx.strokeStyle='#a9d8ee';cx.lineWidth=Math.max(1,tw*.03);cx.beginPath();cx.ellipse(p[0],p[1],tw*.2,tw*.09,0,TIME*5,TIME*5+4);cx.stroke();cx.globalAlpha=1}}
function scene(dt){cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.setLineDash([]);let sx=0,sy=0;if(shake>0&&!RM){const q=Math.min(.7,shake);sx=Math.sin(TIME*71)*3.2*q;sy=Math.cos(TIME*83)*2.4*q;shake=Math.max(0,shake-FX_RDT*2.4)}
 grCheck(FX_RDT);cx.drawImage(bg,0,0,W,H);
 cx.save();cx.translate(sx,sy);const b=BATTLE||fxStage(),pad=!b&&typeof PAD==='object'?PAD:null,row=!b&&typeof ROW!=='undefined'&&ROW||null,mv=pad&&pad.mode==='move'&&pad.list?new Set(pad.list):null;ctLive(dt);
 if(b){fxTrack(b,dt);fxPStep(dt);fzStep(dt);
  if(FX_DEC.length){for(const d of FX_DEC){const [px,py]=P(d.x,d.y),r=tw*d.r;cx.save();cx.globalAlpha=d.a;cx.translate(px,py);cx.scale(1,.5);cx.rotate(d.q);cx.drawImage(fxScorchSpr(d.v),-r,-r,r*2,r*2);cx.restore()}}
  if(!b.over)fxDrawZone(b);fzGround(b)}
 else{if(FX_LASTB){FX_LASTB=null;fzReset();FX_STARPOP=[];FX_ENDB=null}
  if(PLACE||pad||SEL&&SEL.moving||EDIT)fzPlace(G.b,mv||(SEL&&SEL.moving?[SEL]:null));
  if(SEL&&!SEL.dead){if(SEL.moving&&!pad)fzFootTiles(SEL.t,SEL.x,SEL.y,SEL);else if(!row&&!EDIT&&!pad)fzSelect(SEL);if(!pad)fzRange(SEL)}}
 const list=b?b.b:G.b;for(const o of list)if(o.dead&&!FX_OFF(o,B[o.t].sz||1))ruin(o);
 // depth-sorted buildings, raiders, dogs, locals (+ falling corpses), pooled to avoid garbage. k: 0 building, 1 raider, 2 corpse or falling building, 3 local, 4 guard dog
 for(const it of FX_ITEMS)FX_ITF.push(it);FX_ITEMS.length=0;const add=(d,k,o)=>{const it=FX_ITF.pop()||{};it.d=d;it.k=k;it.o=o;FX_ITEMS.push(it)};
 for(const o of list)if(!o.dead){const s=B[o.t].sz||1;if(!FX_OFF(o,s))add(o.x+o.y+(o.t==='wall'?.5:s),0,o)}
 if(b){for(const u of b.tr)if(u.hp>0)add(u.x+u.y+(u.air?1:0),1,u);for(const c of FX_CORPSE)add(c.u.x+c.u.y,2,c);for(const q of FZ_FALL)add(q.o.x+q.o.y+(B[q.o.t].sz||1),2,q);if(b.dogs)for(const d of b.dogs)if(d.hp>0||(d.dt||0)<1.2&&d.dt!=null)add(d.x+d.y,4,d)}
 lifeAdd((d,w)=>add(d,3,w),b);
 FX_ITEMS.sort((a,c)=>a.d-c.d);
 const T0=cx.getTransform();for(const it of FX_ITEMS)try{const o=it.o,k=it.k;if(k===0){
   if(o.t==='wall'){const gone=o.moving||mv&&mv.has(o),l=SEL===o&&!gone&&!row&&!EDIT?fzLift(o):0;if(l){cx.save();cx.translate(0,-l);wlDraw(o,1);cx.restore()}else wlDraw(o,gone?.35:1);continue}
   const gone=SEL===o&&SEL.moving||mv&&mv.has(o),l=!b&&SEL===o&&!gone&&!EDIT?fzLift(o):0;if(l){cx.save();cx.translate(0,-l)}drawB(o,{alpha:gone?.35:1});if(l)cx.restore();
   if(b&&o.hp<o.max){const s=B[o.t].sz||1,f=o.hp/o.max;if(f<.25&&!B[o.t].walk)fzBurn(o,s);if(!b.over||f<1){const [hx,hy]=P(o.x+s/2,o.y+s/2);fxBar(hx,hy-fxBH(o)-th*.6-6,f,tw*s*.62,f>.5?'#6fbf8f':f>.25?'#e0a94a':'#e0565b')}}}
  else if(k===1)fxTroop(o);
  else if(k===3)lifeItem(o);
  else if(k===4)fzDog(o);
  else if(o.key)fzDrawFall(o);
  else{const c=o,u=c.u,[X,Y]=P(u.x,u.y),l=c.t/.7;cx.globalAlpha=Math.max(0,l);fxCrewAny(u,X,Y-(fxAir(u)?tw*.75*l:0),fxKScale(u.k)*(.9+.1*l),(u.dx-u.dy)>=0?1:-1,false,0,false,-1,(1-l)*1.4*((u.dx-u.dy)>=0?-1:1));cx.globalAlpha=1}}catch(e){cx.setTransform(T0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';if(!FX_K.ierr){FX_K.ierr=1;console.error('draw',it.k,it.o&&(it.o.t||it.o.k),e)}} // one bad item never blanks the city
 if(row&&!pad)drawRow(row);if(!b&&SEL&&!pad&&!SEL.dead&&!row)fzRange(SEL,1);
 if(b){drawFxLow(b);drawFxHigh(b)}else{lifeAir();ctHeliDraw()}
 if(BURST.length){cx.save();cx.globalCompositeOperation='lighter';for(let i=BURST.length-1;i>=0;i--){const p=BURST[i];p.t-=FX_RDT;p.x+=p.vx*FX_RDT;p.y+=p.vy*FX_RDT;p.vy+=200*FX_RDT;if(p.t<=0){BURST.splice(i,1);continue}fxGlow(p.x,p.y,5,p.c,p.t/.6)}cx.restore();cx.globalAlpha=1}
 cx.restore();weather(dt);if(BATTLE)fxOverlays(b);else if(b){cx.setTransform(DPR,0,0,DPR,0,0);fzMood(RESULT.stars>0,1)}else if(FX_FLASH>0)FX_FLASH=0}
// after the sim stops, keep its particles moving (in slow motion) until the result shows
function fxAdvance(b,dt){for(const f of b.fx){f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=f.g*dt;if(f.z<0){f.z=0;f.vz*=-.3;f.vx*=.6;f.vy*=.6}}}
 for(let i=b.fx.length-1;i>=0;i--)if(b.fx[i].t<=0)b.fx.splice(i,1)}
let last=0,acc=0,raf=0;
function loop(now){raf=requestAnimationFrame(loop);const rdt=Math.max(0,Math.min(.05,(now-last)/1000||0));last=now;TIME+=rdt;FX_RDT=rdt;
 let dt=rdt;if(FX_SLOW>0){FX_SLOW=Math.max(0,FX_SLOW-rdt);if(!RM)dt=rdt*.3}
 if(BATTLE&&!BATTLE.over){let k=dt;try{while(k>0){const s=Math.min(k,1/60);step(s);k-=s;if(!BATTLE||BATTLE.over)break}}catch(e){if(!FX_K.err){FX_K.err=1;console.error(e)}}acc+=rdt;if(acc>.2){acc=0;barUpd()}}
 else if(BATTLE||fxStage())fxAdvance(BATTLE||FX_LASTB,dt);
 try{scene(dt)}catch(e){if(!FX_K.serr){FX_K.serr=1;console.error(e)}}}
