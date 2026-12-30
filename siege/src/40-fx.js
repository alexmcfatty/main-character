// ---------- FX: troops, battle effects, fxOverlays, render loop (FX/UI owner) ----------
// Everything is drawn through P() and sized by tw, so camera pan/zoom just works.
const FX_K={MAXP:RM?50:240,MAXDEC:24};
const FX_LP=[],FX_LPF=[],FX_DEC=[],FX_CORPSE=[],FX_SHELLS=[],FX_ITEMS=[],FX_ITF=[];
let FX_SLOW=0,FX_FLASH=0,FX_LASTB=null,FX_STARPOP=[],FX_ZONE=null,FX_ZONEK=-1,FX_RDT=0,FX_ENDB=null;
const FX_TAU=Math.PI*2,fxClamp=(v,a,b)=>v<a?a:v>b?b:v,fxLerp=(a,b,t)=>a+(b-a)*t;
const fxEaseBack=t=>{const c=1.9;t-=1;return 1+(c+1)*t*t*t+c*t*t};
const fxEaseOut=t=>1-(1-t)*(1-t)*(1-t);
const FX_FONT='"Archivo","Arial Black",Arial,sans-serif';
// ---- sprite cache (glows and smoke painted once, so per-frame cost stays low) ----
const FX_SPR=new Map();
function fxHex(c){if(typeof c!=='string'||c[0]!=='#')return [255,214,150];const h=c.length===4?c.slice(1).split('').map(x=>x+x).join(''):c.slice(1,7);const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255]}
function fxGlowSpr(c){let s=FX_SPR.get(c);if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),[r,gg,b]=fxHex(c),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,`rgba(${Math.min(255,r+80)},${Math.min(255,gg+80)},${Math.min(255,b+80)},.9)`);gr.addColorStop(.45,`rgba(${r},${gg},${b},.35)`);gr.addColorStop(1,`rgba(${r},${gg},${b},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);FX_SPR.set(c,s);return s}
function fxGlow(px,py,r,c,a){if(r<=0||a<=0)return;cx.globalAlpha=Math.min(1,a);cx.drawImage(fxGlowSpr(c),px-r,py-r,r*2,r*2)}
// ---- local particle pool (grid x,y; z in tw units) ----
function fxP(k,x,y,z,vx,vy,vz,t,c,r){if(FX_LP.length>=FX_K.MAXP)return null;const o=FX_LPF.pop()||{};o.k=k;o.x=x;o.y=y;o.z=z;o.vx=vx;o.vy=vy;o.vz=vz;o.t=t;o.T=t;o.c=c;o.r=r;o.n=0;o.s='';FX_LP.push(o);return o}
function fxPStep(dt){for(let i=FX_LP.length-1;i>=0;i--){const o=FX_LP[i];o.t-=dt;if(o.t<=0){FX_LP[i]=FX_LP[FX_LP.length-1];FX_LP.pop();FX_LPF.push(o);continue}
 o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;
 if(o.k==='deb'||o.k==='coin'||o.k==='note'){o.vz-=9*dt;if(o.z<0){o.z=0;o.vz*=-.35;o.vx*=.5;o.vy*=.5}}
 else if(o.k==='emb'){o.vz+=.6*dt;o.vx*=1-dt;o.vy*=1-dt}
 else if(o.k==='spk')o.vz-=8*dt;
 else if(o.k==='dust'){o.vx*=1-dt*2.6;o.vy*=1-dt*2.6}
 else if(o.k==='star'||o.k==='starw'||o.k==='flake'){o.vx*=1-dt*3;o.vy*=1-dt*3;o.vz*=1-dt*3}
 else if(o.k==='smk'||o.k==='smkf'||o.k==='frost'){o.vx*=1-dt*.6;o.vy*=1-dt*.6;o.vz*=1-dt*.3}
 else if(o.k==='num'){o.vz*=1-dt*2.5}}}
function fxDecal(x,y,r){if(FX_DEC.length>=FX_K.MAXDEC)FX_DEC.shift();FX_DEC.push({x,y,r,a:.85,v:(Math.random()*3)|0,q:Math.random()*FX_TAU})}
// ---- troop drawing ----
function fxEll(x,y,rx,ry,c){cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,Math.abs(rx),Math.abs(ry),0,0,FX_TAU);cx.fill()}
function fxShape(pts,c){cx.fillStyle=c;cx.beginPath();cx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)cx.lineTo(pts[i],pts[i+1]);cx.closePath();cx.fill()}
// a health bar: dark rounded frame, bright fill. The colour follows how much is left; give `own` to force the colour c
function fxBar(px,py,f,w,c,own){const h=Math.max(4,Math.min(9,tw*.1)),e=Math.max(1.4,h*.28),x=px-w/2;f=fxClamp(f,0,1);const rr=(X,Y,A,Z,q)=>{cx.beginPath();if(cx.roundRect)cx.roundRect(X,Y,A,Z,q);else cx.rect(X,Y,A,Z);cx.fill()};
 cx.fillStyle='#2a1c12';rr(x-e,py-e,w+2*e,h+2*e,h/2+e);cx.fillStyle='#6b5440';rr(x,py,w,h,h/2);if(f<=0)return;const k=Math.max(h,w*f);cx.fillStyle=own&&c?c:f>.5?'#52d726':f>.25?'#ffc81a':'#ff3b24';rr(x,py,k,h,h/2);cx.fillStyle='rgba(255,255,255,.5)';rr(x+h*.3,py+h*.14,Math.max(1,k-h*.6),h*.28,h*.14)}
// ---- battle bookkeeping (detect events from the sim without touching it) ----
const fxBH=o=>{const h=B[o.t].h;return HU((Array.isArray(h)?h[Math.min(h.length,o.l||1)-1]:h)||.4)*arK(o)};
function fxStars(b){const p=pctOf(b),m=b.b.find(o=>o.t==='th');return [p>=50,!!(m&&m.dead),p>=100]}
function fxTrack(b,dt){
 if(b!==FX_LASTB){FX_LASTB=b;FX_STARPOP=[];b._st=[false,false,false];FX_ZONEK=-1;fzReset();FX_ENDB=null;fzWarm()}
 if(!b._dmgSeen)for(let i=0;i<b.fx.length;i++)if(b.fx[i].k==='dmg'){b._dmgSeen=1;break}
 let alive=0;
 for(const o of b.b){if(o._php==null){o._php=o.hp;o._acc=0;o._nt=0}
  const d=o._php-o.hp;o._php=o.hp;if(d>0&&!b._dmgSeen&&o.t!=='wall'){o._acc+=d;if(TIME-o._nt>.6){const s=B[o.t].sz||1;const q=fxP('num',o.x+s/2+(Math.random()-.5)*.3,o.y+s/2,fxBH(o)/tw+.4,0,0,1.1,.85,'#ffffff',0);if(q)q.n=Math.round(o._acc);o._acc=0;o._nt=TIME;if(o.t==='vault')fzCoins(o.x+s/2,o.y+s/2,fxBH(o)/tw*.8,3,.6);else if(o.t!=='yard')fzThrow(o.x+s/2,o.y+s/2,fxBH(o)/tw*.5,2,(o.l|0)<3?['#c98545','#8a5a30']:['#c98545','#b8bcc4'],1.1,2,.045,.6)}}
  if(o.dead&&!o._dd){o._dd=TIME;fzCollapse(o);if(o.t!=='wall')FX_FLASH=Math.max(FX_FLASH,o.t==='th'?.16:0);
   if(o.t==='th'&&!b.over)FX_SLOW=Math.max(FX_SLOW,.9)}
  if(!o.dead&&B[o.t].tgt)alive++;
  // damaged buildings burn; ruins smoulder
  if(!RM&&o.t!=='wall'){const f=o.hp/o.max,s=B[o.t].sz||1;
   if(!o.dead&&f<.5&&!B[o.t].walk&&Math.random()<dt*(1-f)*2.4){const c=ctr(o);fxP(f<.25&&Math.random()<.45?'emb':f<.25?'smkf':'smk',c.x+(Math.random()-.5)*s*.5,c.y+(Math.random()-.5)*s*.5,fxBH(o)/tw*.9,(Math.random()-.5)*.2,(Math.random()-.5)*.2,1,1.1+Math.random()*.8,'',.08+Math.random()*.08)}
   else if(o.dead&&TIME-o._dd<14&&Math.random()<dt*.8){const c=ctr(o);fxP('smk',c.x+(Math.random()-.5)*s*.6,c.y+(Math.random()-.5)*s*.6,.1,.12,-.06,.55,1.6,'',.13*s)}}}
 // last building down: slow-mo moment
 if(alive===0&&!b._fin){b._fin=1;FX_SLOW=1;FX_FLASH=.12}
 if(b.slamUsed&&!b._slam&&b.hero){b._slam=1;for(const f of b.fx)if(f.k==='ring'&&f.big===2&&f.x===b.hero.x&&f.y===b.hero.y)f._s=2;fzSlam(b.hero.x,b.hero.y);b.fx.push({k:'slam',x:b.hero.x,y:b.hero.y,t:.9,T:.9,r:3.2,c:'#ffe23a'})}
 // live stars
 const st=fxStars(b),LBL=['50% destroyed','Hall destroyed','Total destruction'];
 for(let i=0;i<3;i++)if(st[i]&&!b._st[i]){b._st[i]=true;{const lt=FX_STARPOP.length?FX_STARPOP[FX_STARPOP.length-1].t0+1.1:0;FX_STARPOP.push({t0:Math.max(TIME,lt),i,label:LBL[i],slot:b._st.filter(Boolean).length-1})};buzz([10,30,10])}
 // raiders drop in from above: remember when, and kick up dust as they land
 for(const u of b.tr){if(u._fd==null)u._fd=TIME;else if(!u._fl&&TIME-u._fd>.2){u._fl=1;if(!u.air&&u.hp>0){const big=u.hero||u.k==='titan';fzDust(u.x,u.y,big?.6:.3,big?5:2);if(big)shake=Math.min(1,shake+.12)}}}
 // troops: deaths
 for(const u of b.tr){if(u.hp<=0&&!u._dz&&u._t0!=null){u._dz=1;if(FX_CORPSE.length<24)FX_CORPSE.push({u,t:.7});if(!RM){for(let i=0;i<3;i++){const a=Math.random()*FX_TAU;fxP('smk',u.x,u.y,.2,Math.cos(a)*.5,Math.sin(a)*.5,.4,.7,'',.14)}
   for(let i=0;i<2;i++){const a=Math.random()*FX_TAU;fxP('star',u.x,u.y,.3,Math.cos(a)*1.3,Math.sin(a)*1.3,1.6,.45,'',.11)}}}}
 for(let i=FX_CORPSE.length-1;i>=0;i--){FX_CORPSE[i].t-=FX_RDT;if(FX_CORPSE[i].t<=0)FX_CORPSE.splice(i,1)}
 // shells: impact when they finish
 for(const f of b.fx)if(f.k==='shell'&&!f._tr){f._tr=1;FX_SHELLS.push(f)}
 for(let i=FX_SHELLS.length-1;i>=0;i--){const f=FX_SHELLS[i];if(f.t<=0){FX_SHELLS.splice(i,1);fzSplash(f.x2,f.y2);shake=Math.min(1,shake+.12)}}
 if(b.over&&!FX_ENDB)FX_ENDB={t0:TIME,full:alive===0}}
// where raiders can't be dropped: a clear red wash with one clean edge, cached until something falls. Before the first drop the
// land you can use is outlined too (up to 1.5 units outside the plot).
function fxZone(b){const mk=typeof deployMask==='function'?deployMask(b):null,k=mk?(b.ver|0)+1e6*(b.nav&&b.nav.ver|0):b.b.reduce((a,o)=>a+(o.dead||B[o.t].walk?0:1),0);if(k===FX_ZONEK&&FX_ZONE)return FX_ZONE;FX_ZONEK=k;const M=N*2;let bl=mk;
 if(!bl){bl=new Uint8Array(M*M);for(const o of b.b){if(o.dead||B[o.t].walk)continue;const n=Math.round((B[o.t].sz||1)*2),X=Math.round(o.x*2),Y=Math.round(o.y*2);for(let y=Math.max(0,Y-2);y<Math.min(M,Y+n+2);y++)for(let x=Math.max(0,X-2);x<Math.min(M,X+n+2);x++)bl[y*M+x]=1}}
 const at=(x,y)=>x>=0&&y>=0&&x<M&&y<M&&bl[y*M+x],fill=new Path2D(),edge=new Path2D(),L=(a,b2,c,d)=>{edge.moveTo(a,b2);edge.lineTo(c,d)};
 for(let y=0;y<M;y++){let r=-1;for(let x=0;x<=M;x++){const q=at(x,y);if(q&&r<0)r=x;if(!q&&r>=0){fill.rect(r/2,y/2,(x-r)/2,.5);r=-1}if(!q)continue;const u=x/2,v=y/2;if(!at(x,y-1))L(u,v,u+.5,v);if(!at(x+1,y))L(u+.5,v,u+.5,v+.5);if(!at(x,y+1))L(u,v+.5,u+.5,v+.5);if(!at(x-1,y))L(u,v,u,v+.5)}}
 const p=b.plot||strPlot(b.e&&b.e.tl),o=typeof DEPLOY_OUT!=='undefined'?DEPLOY_OUT:1.5,lim=new Path2D();if(lim.roundRect)lim.roundRect(p.a-o,p.a-o,p.n+2*o,p.n+2*o,.8);else lim.rect(p.a-o,p.a-o,p.n+2*o,p.n+2*o);return FX_ZONE={fill,edge,lim}}
function fxDrawZone(b){const z=fxZone(b),no=b.fx.some(f=>f.k==='no'),a=no?1:b.started?.3:.85;
 fzGrid(()=>{cx.fillStyle=`rgba(255,50,30,${(no?.32:.25)*a})`;cx.fill(z.fill);cx.lineCap='round';cx.strokeStyle=`rgba(150,20,8,${.45*a})`;cx.lineWidth=.18;cx.stroke(z.edge);cx.strokeStyle=`rgba(255,110,84,${a})`;cx.lineWidth=.1;cx.stroke(z.edge);
  if(!b.started||no){cx.setLineDash([.5,.35]);cx.lineDashOffset=RM?0:-TIME*.5;cx.strokeStyle='rgba(30,80,14,.45)';cx.lineWidth=.16;cx.stroke(z.lim);cx.strokeStyle='rgba(255,255,255,.95)';cx.lineWidth=.085;cx.stroke(z.lim);cx.setLineDash([])}})}
// ---- effects drawing ----
function drawFxLow(b){// smoke, dust, debris and flames, back to front by kind
 const SP=[fxSmokeSpr(0),fxSmokeSpr(3),fxSmokeSpr(2),fxSmokeSpr(4)];let sk=0;
 for(const f of b.fx)if(f.k==='p'&&f.c==='smoke'&&!(++sk%3)){const [px,py]=P(f.x,f.y),rr=tw*f.r*(1.9-f.t*.5)*Math.min(1,f.t*2.2);cx.globalAlpha=Math.min(.8,f.t*1.6);cx.drawImage(SP[0],px-rr,py-f.z-rr,rr*2,rr*2)}
 // puffs swell, then shrink away to nothing: firmer and more cartoonish than a slow fade
 for(const o of FX_LP){if(o.t>o.T)continue;const l=o.t/o.T,k=o.k;
  if(k==='smk'||k==='smkf'||k==='dust'||k==='frost'){const p=P(o.x,o.y),q=1-l,rr=tw*o.r*(.7+1.1*fxEaseOut(Math.min(1,q*2)))*(l<.5?.1+l*1.8:1);cx.globalAlpha=Math.min(.95,l*7);cx.drawImage(k==='dust'?SP[2]:k==='frost'?SP[3]:k==='smkf'&&l>.6?SP[1]:SP[0],p[0]-rr,p[1]-o.z*tw-rr*(k==='dust'?.85:1),rr*2,rr*(k==='dust'?1.7:2))}}
 fzFires();
 for(const o of FX_LP){if(o.t>o.T)continue;
  if(o.k==='deb'){const p=P(o.x,o.y),y=p[1]-o.z*tw,an=o.r*90+(o.z>.01?o.t*9:0),rr=Math.max(1.6,tw*o.r);cx.globalAlpha=Math.min(1,o.t*4);
   if(o.c[0]==='f')fzSpr(o.c,p[0],y,o.r*3,an);else{const C=Math.cos(an)*rr,S=Math.sin(an)*rr;fxShape([p[0]-C*1.25+S*.95,y-S*1.25-C*.95,p[0]+C*1.25+S*.95,y+S*1.25-C*.95,p[0]+C*1.25-S*.95,y+S*1.25+C*.95,p[0]-C*1.25-S*.95,y-S*1.25+C*.95],'rgba(50,28,12,.75)');fxShape([p[0]-C+S*.7,y-S-C*.7,p[0]+C+S*.7,y+S-C*.7,p[0]+C-S*.7,y+S+C*.7,p[0]-C-S*.7,y-S+C*.7],o.c)}cx.globalAlpha=1}
  else if(o.k==='coin'||o.k==='note'){const p=P(o.x,o.y),y=p[1]-o.z*tw,i=o.z>.01?(o.t*14+o.r*8|0)%6:0;cx.globalAlpha=1;cx.globalAlpha=Math.min(1,o.t*4);if(!fzSpr('fx.coin_1_'+(i>3?6-i:i),p[0],y-tw*.05,.36,0,0,i>3))fxEll(p[0],y-tw*.05,tw*.08,tw*.08,'#ffc51f')}}
 const fi=fzFireSpr();for(const o of FX_LP)if(o.k==='fire'&&o.t<=o.T){const e=1-o.t/o.T,f=Math.min(7,e*8|0),p=P(o.x,o.y),rr=tw*o.r*1.35;cx.globalAlpha=e>.8?(1-e)*5:1;cx.drawImage(fi,f*128,0,128,128,p[0]-rr,p[1]-o.z*tw-rr,rr*2,rr*2)}
 cx.globalAlpha=1}
const FX_ZAPC=new Set(),FX_BIT={star:1,starw:1,flake:1,leaf:1,plus:1};
function drawFxHigh(b){if(!FX_ZAPC.size)for(const k in T)if(T[k].chain)FX_ZAPC.add(T[k].c);cx.save();cx.lineCap='round';const many=b.fx.length>220;let pn=0;
 for(const f of b.fx){
  if(f.k==='shot')fzShot(f);
  else if(f.k==='shell')fzShell(f);
  else if(f.k==='ring'){if(!f._s){f._s=1;if(!fzWasRock(f.x,f.y))fzBoom(f.x,f.y,f.big||1,0,f.big===.7?'keg':f.big===.8?'pot':f.big===.6?'wall':'')}}
  else if(f.k==='p'){if(f.c==='smoke'||++pn%(many?4:2))continue;const p=P(f.x,f.y),hl=f.c==='#6be3a0',rr=Math.max(1.3,tw*(hl?.05:.034)*Math.min(1,f.t*5));cx.globalAlpha=1;if(hl)fzBit('leaf',p[0],p[1]-f.z,rr*1.6,f.x*9);else{const hot=f.c==='#ff9b45';fxEll(p[0],p[1]-f.z,rr*1.45,rr*1.45,hot?'#c93a08':f.c==='#888'?'#a89c8c':'#d98200');fxEll(p[0],p[1]-f.z,rr,rr,hot?'#ff9d2a':f.c==='#888'?'#ffffff':'#ffe75a')}}
  else if(f.k==='no'){const p=P(f.x,f.y),a=fxClamp(f.t*3,0,1),rr=tw*(.5-.12*a);cx.globalAlpha=a;for(const [w,c] of [[.15,'#7a0f05'],[.08,'#ff4a30']]){cx.strokeStyle=c;cx.lineWidth=Math.max(1.6,tw*w);cx.beginPath();cx.ellipse(p[0],p[1],rr,rr*.5,0,0,FX_TAU);
   cx.moveTo(p[0]-rr*.4,p[1]-rr*.2);cx.lineTo(p[0]+rr*.4,p[1]+rr*.2);cx.moveTo(p[0]+rr*.4,p[1]-rr*.2);cx.lineTo(p[0]-rr*.4,p[1]+rr*.2);cx.stroke()}}
  else if(FZ_OWN[f.k]){FZ_OWN[f.k](f);cx.globalAlpha=1}
  else if(f.k!=='dmg'&&f.k!=='slam'&&f.k!=='heal')fxExtra(f)}
 fzShots();
 for(const o of FX_LP){if(o.t>o.T)continue;const l=o.t/o.T;
  if(o.k==='emb'){const p=P(o.x,o.y);cx.globalAlpha=1;fzFlame(p[0],p[1]-o.z*tw,Math.max(3,tw*o.r*2.2*Math.min(1,l*2)),o.r*99|0)}
  else if(FX_BIT[o.k]){const p=P(o.x,o.y),r=tw*o.r*Math.min(1,l*2.5,(1-l)*12+.3);cx.globalAlpha=1;fzBit(o.k,p[0]+(o.k==='leaf'?Math.sin(o.t*8+o.r*99)*tw*.06:0),p[1]-o.z*tw,r,o.k==='plus'||o.k==='star'?0:o.r*99+o.t*3)}
  else if(o.k==='pow'){const p=P(o.x,o.y),q=tw*o.r*(l>.5?1.5-l*.7:l*2.3);cx.globalAlpha=1;cx.drawImage(fzPowSpr(),p[0]-q,p[1]-o.z*tw-q,q*2,q*2)}
  else if(o.k==='spk'){const a=P(o.x,o.y),b2=P(o.x-o.vx*.05,o.y-o.vy*.05);cx.globalAlpha=Math.min(1,l*2);cx.strokeStyle='#ffd93b';cx.lineWidth=Math.max(1.4,tw*o.r*1.4);cx.beginPath();cx.moveTo(b2[0],b2[1]-(o.z-o.vz*.05)*tw);cx.lineTo(a[0],a[1]-o.z*tw);cx.stroke()}}
 cx.restore();cx.globalAlpha=1;
 // damage numbers: fat, white, outlined, with a little hop
 cx.textAlign='center';cx.textBaseline='middle';
 const fs=Math.max(11,Math.round(tw*.25));cx.font=`800 ${fs}px ${FX_FONT}`;cx.lineWidth=Math.max(3,fs*.28);cx.strokeStyle='#4a1a08';cx.lineJoin='round';
 for(const o of FX_LP)if(o.k==='num'&&o.n>0){const p=P(o.x,o.y),l=o.t/o.T,y=p[1]-o.z*tw,k=RM?1:l>.8?.6+.4*fxEaseBack((1-l)*5):1;cx.globalAlpha=Math.min(1,l*3);cx.save();cx.translate(p[0],y);cx.scale(k,k);cx.strokeText('-'+o.n,0,0);cx.fillStyle=o.c;cx.fillText('-'+o.n,0,0);cx.restore()}
 for(const f of b.fx)if(f.k==='dmg'){const p=P(f.x,f.y),y=p[1]-(f.z||tw)-(1-Math.min(1,f.t))*tw*.7;cx.globalAlpha=Math.min(1,f.t*3);cx.strokeText(String(f.n),p[0],y);cx.fillStyle=f.c||'#ffe04a';cx.fillText(String(f.n),p[0],y)}
 cx.globalAlpha=1}
// ---- screen-space fxOverlays ----
function fxStar(x,y,r,fill,stroke,lw){cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw||2;cx.stroke()}}
// overlay text: fat letters with a dark outline. fill 'gold' = a gold gradient with a brown edge
function fxText(txt,x,y,size,alpha,fill){if(alpha<=0||size<1)return;const gold=fill==='gold';cx.save();cx.globalAlpha=alpha;cx.font=`900 ${size}px ${FX_FONT}`;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=Math.max(3,size*.26);cx.strokeStyle=gold?'#6b3200':'#22304a';cx.strokeText(txt,x,y+size*.05);
 if(gold){const g=cx.createLinearGradient(0,y-size*.45,0,y+size*.45);g.addColorStop(0,'#fff3a4');g.addColorStop(.5,'#ffd21f');g.addColorStop(1,'#ff9d00');cx.fillStyle=g}else cx.fillStyle=fill||'#ffffff';cx.fillText(txt,x,y);cx.restore()}
function fxOverlays(b){cx.setTransform(DPR,0,0,DPR,0,0);
 // a white blink when something big falls
 if(FX_FLASH>0){cx.fillStyle=`rgba(255,252,236,${Math.min(.3,FX_FLASH*1.4)})`;cx.fillRect(0,0,W,H);FX_FLASH=Math.max(0,FX_FLASH-FX_RDT*1.6)}
 if(!b)return;
 // final seconds: red pulse at the edges
 if(b.started&&!b.over&&b.t<=10){const p=RM?.5:.5+.5*Math.sin(TIME*6),g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(255,40,20,0)');g.addColorStop(1,`rgba(236,40,24,${.12+.26*p*(1-b.t/10)})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 const ly=CAM.view.t+(H<500?16:24),fz=H<500?11:13;
 // a star earned: a gold star bounces in under the timer
 if(!b.over)for(const p of FX_STARPOP){const a=TIME-p.t0;if(a>=0&&a<1.5){fzStarPop(p,a,ly,fz);break}}
 if(FX_ENDB)fzEnd(b,TIME-FX_ENDB.t0)}
// the finished battle stays on screen behind the result card
const fxStage=()=>!BATTLE&&RESULT&&FX_LASTB?FX_LASTB:null;
// ---- the scene ----
// order: village ground, ground marks, ruins, then everything standing or walking sorted by the centre of its footprint
// (x + y + size), which is always right for squares that don't overlap, whatever their sizes. Barricades take a fast path.
const FX_OFF=(o,s)=>{const x=ox+(o.x-o.y)*tw/2,y=oy+(o.x+o.y)*th/2;return x<-tw*(s+.6)||x>W+tw*(s+.6)||y<-tw*1.1||y>H+tw*(1+s*2.2)};
function fxTroop(u){// a raider dropping in, on its feet, or flat on its back on the ice
 const q=RM||u.air||u._fd==null?1:fxClamp((TIME-u._fd)/.22,0,1);
 if(q<1){const big=u.hero||u.k==='titan',h=tw*(big?1.5:1.1)*(1-q)*(1-q*.35),[gx,gy]=P(u.x,u.y);fxEll(gx,gy,tw*.2*q+2,tw*.1*q+1,'rgba(20,50,10,.4)');cx.save();cx.translate(0,-h);drawTroop(u);cx.restore();return}
 if(T[u.k].jump){const h=u.jump&&!RM?tw*.42:0;u._h=u._h==null?h:u._h+(h-u._h)*Math.min(1,FX_RDT*12);if(u._h>.5){const p=P(u.x,u.y);cx.save();cx.translate(0,-u._h);drawTroop(u);cx.restore();return}}
 drawTroop(u);if(u.slow>0){// chilled: snowflakes circle the feet
  const p=P(u.x,u.y);for(let i=0;i<3;i++){const a=(RM?0:TIME*4)+i*2.094;fzBit('flake',p[0]+Math.cos(a)*tw*.24,p[1]-tw*.06+Math.sin(a)*tw*.11,tw*.075,a)}}}
function scene(dt){cx.setTransform(DPR,0,0,DPR,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.setLineDash([]);let sx=0,sy=0;if(shake>0&&!RM){const q=Math.min(.7,shake);sx=Math.sin(TIME*71)*3.2*q;sy=Math.cos(TIME*83)*2.4*q;shake=Math.max(0,shake-FX_RDT*2.4)}
 if(typeof grCheck==='function')grCheck(FX_RDT);cx.drawImage(bg,0,0,W,H);
 cx.save();cx.translate(sx,sy);const b=BATTLE||fxStage(),pad=!b&&typeof PAD==='object'?PAD:null,row=!b&&typeof ROW!=='undefined'&&ROW||null,mv=pad&&pad.mode==='move'&&pad.list?new Set(pad.list):null;if(typeof ctLive==='function')ctLive(dt);
 if(b){fxTrack(b,dt);fxPStep(dt);fzStep(dt);
  if(FX_DEC.length){for(const d of FX_DEC){const [px,py]=P(d.x,d.y),r=tw*d.r;cx.save();cx.globalAlpha=d.a;cx.translate(px,py);cx.scale(1,.5);cx.rotate(d.q);cx.drawImage(fxScorchSpr(d.v),-r,-r,r*2,r*2);cx.restore()}}
  if(!b.over)fxDrawZone(b);fzGround(b)}
 else{if(FX_LASTB){FX_LASTB=null;fzReset();FX_STARPOP=[];FX_ENDB=null}
  fzUpWatch();if(PLACE||pad||SEL&&SEL.moving||EDIT)fzPlace(G.b,mv||(SEL&&SEL.moving?[SEL]:null));
  if(SEL&&!SEL.dead){if(SEL.moving&&!pad)fzFootTiles(SEL.t,SEL.x,SEL.y,SEL);else if(!row&&!EDIT&&!pad)fzSelect(SEL);if(!pad)fzRange(SEL)}}
 const list=b?b.b:G.b;for(const o of list)if(o.dead&&!FX_OFF(o,B[o.t].sz||1))ruin(o);
 // depth-sorted buildings, raiders, wolves, villagers (+ falling corpses), pooled to avoid garbage. k: 0 building, 1 raider, 2 corpse or falling building, 3 villager, 4 wolf
 for(const it of FX_ITEMS)FX_ITF.push(it);FX_ITEMS.length=0;const add=(d,k,o)=>{const it=FX_ITF.pop()||{};it.d=d;it.k=k;it.o=o;FX_ITEMS.push(it)};
 for(const o of list)if(!o.dead){const s=B[o.t].sz||1;if(!FX_OFF(o,s))add(o.x+o.y+(o.t==='wall'?.5:s),0,o)}
 if(b){for(const u of b.tr)if(u.hp>0)add(u.x+u.y+(u.air?1:0),1,u);for(const c of FX_CORPSE)add(c.u.x+c.u.y,2,c);for(const q of FZ_FALL)add(q.o.x+q.o.y+(B[q.o.t].sz||1),2,q);if(b.dogs)for(const d of b.dogs)if(d.hp>0||(d.dt||0)<1.2&&d.dt!=null)add(d.x+d.y,4,d)}
 lifeAdd((d,w)=>add(d,3,w),b);
 FX_ITEMS.sort((a,c)=>a.d-c.d);
 const T0=cx.getTransform();for(const it of FX_ITEMS)try{const o=it.o,k=it.k;if(k===0){
   if(o.t==='wall'){const gone=o.moving||mv&&mv.has(o),l=SEL===o&&!gone&&!row&&!EDIT?fzLift(o):0;if(l){cx.save();cx.translate(0,-l);wlDraw(o,1);cx.restore()}else wlDraw(o,gone?.35:1);continue}
   const gone=SEL===o&&SEL.moving||mv&&mv.has(o),l=!b&&SEL===o&&!gone&&!EDIT?fzLift(o):0;if(l){cx.save();cx.translate(0,-l)}drawB(o,{alpha:gone?.35:1});if(l)cx.restore();
   if(b&&o.hp<o.max){const s=B[o.t].sz||1,f=o.hp/o.max;if(f<.25&&!B[o.t].walk)fzBurn(o,s);if(!b.over||f<1){const [hx,hy]=P(o.x+s/2,o.y+s/2);fxBar(hx,hy-fxBH(o)-th*.6-6,f,tw*s*.62,'')}}}
  else if(k===1)fxTroop(o);
  else if(k===3)lifeItem(o);
  else if(k===4)fzDog(o);
  else if(o.key)fzDrawFall(o);
  else{const c=o,u=c.u,[X,Y]=P(u.x,u.y),l=c.t/.7;cx.globalAlpha=Math.max(0,l);fxCrewAny(u,X,Y-(fxAir(u)?tw*.75*l:0),fxKScale(u.k)*(.9+.1*l),(u.dx-u.dy)>=0?1:-1,false,0,false,-1,(1-l)*1.4*((u.dx-u.dy)>=0?-1:1));cx.globalAlpha=1}}catch(e){cx.setTransform(T0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';if(!FX_K.ierr){FX_K.ierr=1;console.error('draw',it.k,it.o&&(it.o.t||it.o.k),e)}} // one bad item never blanks the village
 if(row&&!pad)drawRow(row);if(!b&&SEL&&!pad&&!SEL.dead&&!row)fzRange(SEL,1);
 if(b){drawFxLow(b);drawFxHigh(b)}else{if(typeof lifeAir==='function')lifeAir();fzUps()}
 // little gold sparkles thrown by a tap, a purchase or an upgrade
 for(let i=BURST.length-1;i>=0;i--){const p=BURST[i];p.t-=FX_RDT;p.x+=p.vx*FX_RDT;p.y+=p.vy*FX_RDT;p.vy+=200*FX_RDT;if(p.t<=0){BURST.splice(i,1);continue}fzBit('star',p.x,p.y,(5+i%4*1.6)*Math.min(1,p.t*3.5),0)}
 cx.restore();if(typeof weather==='function')weather(dt);if(BATTLE)fxOverlays(b);else if(b){cx.setTransform(DPR,0,0,DPR,0,0);fzMood(RESULT.stars>0,.3)}else if(FX_FLASH>0)FX_FLASH=0}
// after the sim stops, keep its particles moving (in slow motion) until the result shows
function fxAdvance(b,dt){for(const f of b.fx){f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=f.g*dt;if(f.z<0){f.z=0;f.vz*=-.3;f.vx*=.6;f.vy*=.6}}}
 for(let i=b.fx.length-1;i>=0;i--)if(b.fx[i].t<=0)b.fx.splice(i,1)}
let last=0,acc=0,raf=0;
function loop(now){raf=requestAnimationFrame(loop);const rdt=Math.max(0,Math.min(.05,(now-last)/1000||0));last=now;TIME+=rdt;FX_RDT=rdt;camGlideStep(rdt);dprWatch(rdt);
 let dt=rdt;if(FX_SLOW>0){FX_SLOW=Math.max(0,FX_SLOW-rdt);if(!RM)dt=rdt*.3}
 if(BATTLE&&!BATTLE.over){let k=dt;try{while(k>0){const s=Math.min(k,1/60);step(s);k-=s;if(!BATTLE||BATTLE.over)break}}catch(e){if(!FX_K.err){FX_K.err=1;console.error(e)}}acc+=rdt;if(acc>.2){acc=0;barUpd()}}
 else if(BATTLE||fxStage())fxAdvance(BATTLE||FX_LASTB,dt);
 try{scene(dt)}catch(e){if(!FX_K.serr){FX_K.serr=1;console.error(e)}}}
