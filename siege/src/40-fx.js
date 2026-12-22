// ---------- FX: troops, battle effects, fxOverlays, render loop (FX/UI owner) ----------
// Everything is drawn through P() and sized by tw, so camera pan/zoom just works.
const FX_K={MAXP:RM?60:260,MAXDEC:36};
const FX_LP=[],FX_LPF=[],FX_DEC=[],FX_CORPSE=[],FX_SHELLS=[],FX_ITEMS=[],FX_ITF=[];
let FX_SLOW=0,FX_FLASH=0,FX_BAN=null,FX_LASTB=null,FX_STARPOP=[],FX_ZONE=null,FX_ZONEK=-1,FX_RDT=0,FX_ENDB=null;
const FX_TAU=Math.PI*2,fxClamp=(v,a,b)=>v<a?a:v>b?b:v,fxLerp=(a,b,t)=>a+(b-a)*t;
const fxEaseBack=t=>{const c=1.9;t-=1;return 1+(c+1)*t*t*t+c*t*t};
const fxEaseOut=t=>1-(1-t)*(1-t)*(1-t);
const FX_FONT='"Archivo","Arial Black",Arial,sans-serif';
// ---- sprite cache (pre-rendered glows/smoke so per-frame cost stays low) ----
const FX_SPR=new Map();
function fxHex(c){if(typeof c!=='string'||c[0]!=='#')return [255,214,150];const h=c.length===4?c.slice(1).split('').map(x=>x+x).join(''):c.slice(1,7);const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255]}
function fxGlowSpr(c){let s=FX_SPR.get(c);if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),[r,gg,b]=fxHex(c),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,`rgba(${Math.min(255,r+80)},${Math.min(255,gg+80)},${Math.min(255,b+80)},.9)`);gr.addColorStop(.45,`rgba(${r},${gg},${b},.35)`);gr.addColorStop(1,`rgba(${r},${gg},${b},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);FX_SPR.set(c,s);return s}
function fxSmokeSpr(){let s=FX_SPR.get('~smoke');if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(28,26,2,32,32,32);
 gr.addColorStop(0,'rgba(78,80,90,.95)');gr.addColorStop(.55,'rgba(46,48,56,.6)');gr.addColorStop(1,'rgba(30,32,38,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);FX_SPR.set('~smoke',s);return s}
function fxScorchSpr(){let s=FX_SPR.get('~scorch');if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(4,4,5,.85)');gr.addColorStop(.5,'rgba(10,9,8,.5)');gr.addColorStop(.8,'rgba(40,24,10,.18)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);FX_SPR.set('~scorch',s);return s}
function fxGlow(px,py,r,c,a){if(r<=0||a<=0)return;cx.globalAlpha=Math.min(1,a);cx.drawImage(fxGlowSpr(c),px-r,py-r,r*2,r*2)}
// ---- local particle pool (grid x,y; z in tw units) ----
function fxP(k,x,y,z,vx,vy,vz,t,c,r){if(FX_LP.length>=FX_K.MAXP)return null;const o=FX_LPF.pop()||{};o.k=k;o.x=x;o.y=y;o.z=z;o.vx=vx;o.vy=vy;o.vz=vz;o.t=t;o.T=t;o.c=c;o.r=r;o.n=0;o.s='';FX_LP.push(o);return o}
function fxPStep(dt){for(let i=FX_LP.length-1;i>=0;i--){const o=FX_LP[i];o.t-=dt;if(o.t<=0){FX_LP[i]=FX_LP[FX_LP.length-1];FX_LP.pop();FX_LPF.push(o);continue}
 o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;
 if(o.k==='deb'){o.vz-=9*dt;if(o.z<0){o.z=0;o.vz*=-.35;o.vx*=.5;o.vy*=.5}}
 else if(o.k==='emb'){o.vz+=.6*dt;o.vx*=1-dt;o.vy*=1-dt}
 else if(o.k==='smk'){o.vx*=1-dt*.6;o.vy*=1-dt*.6;o.vz*=1-dt*.3}
 else if(o.k==='num'){o.vz*=1-dt*2.5}}}
function fxDecal(x,y,r){if(FX_DEC.length>=FX_K.MAXDEC)FX_DEC.shift();FX_DEC.push({x,y,r,a:.9})}
// ---- troop drawing ----
const FX_LVC=['#4a4e58','#9aa0aa','#c07a3c','#d6b56d','#ffe08a'];
const FX_TCOL={brawler:'#e0565b',archer:'#7aa7ff',breaker:'#f0a040',heavy:'#d9a441'};
const fxTcol=k=>(T[k]&&T[k].c)||FX_TCOL[k]||'';
function fxLimb(x1,y1,x2,y2,w,c){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke()}
function fxEll(x,y,rx,ry,c){cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,Math.abs(rx),Math.abs(ry),0,0,FX_TAU);cx.fill()}
function fxShape(pts,c){cx.fillStyle=c;cx.beginPath();cx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)cx.lineTo(pts[i],pts[i+1]);cx.closePath();cx.fill()}
// k kind, X,Y feet in screen px, s scale, fx/fy facing (screen), ph walk phase, aq attack progress 0..1 (or -1), lv level, tilt radians
function fxCrew(k,X,Y,s,fxs,back,ph,moving,aq,lv,tilt){
 const r=tw*.2*s,col=fxTcol(k),L=fxClamp(lv|0,1,5),trim=FX_LVC[L-1],heavy=k==='heavy',brk=k==='breaker';
 const sw=moving?Math.sin(ph):0,bob=moving?Math.abs(Math.cos(ph))*r*.12:0;
 cx.save();cx.translate(X,Y);if(tilt)cx.rotate(tilt);cx.scale(fxs<0?-1:1,1);cx.lineCap='round';cx.lineJoin='round';
 const sq=aq>=0&&(heavy||brk)?Math.sin(aq*Math.PI)*.12:0;cx.scale(1+sq,1-sq);
 const body=heavy?'#353a45':'#2b2f39',edge='rgba(255,255,255,.14)';
 const hip=-r*(heavy?1.05:.95)-bob, sh=hip-r*(heavy?1.15:1.0), hy=sh-r*(heavy?.42:.5);
 const step=sw*r*.38,lw=r*(heavy?.42:.3);
 // legs (far leg darker)
 fxLimb(-r*.12,hip,-r*.12-step,-r*.02,lw,'#15171c');fxLimb(r*.12,hip,r*.12+step,-r*.02,lw,'#262a32');
 cx.fillStyle='#050506';cx.fillRect(r*.12+step-lw*.6,-r*.1,lw*1.5,r*.12);
 // back gear: cape / charge
 if(brk){const cg=back?r*.05:-r*.62;cx.fillStyle='#6b3d16';cx.beginPath();cx.roundRect?cx.roundRect(cg-r*.32,sh+r*.05,r*.64,r*.85,r*.16):cx.rect(cg-r*.32,sh+r*.05,r*.64,r*.85);cx.fill();
  cx.fillStyle='#2a1a0c';cx.fillRect(cg-r*.33,sh+r*.3,r*.66,r*.09);cx.fillRect(cg-r*.33,sh+r*.6,r*.66,r*.09);
  if(Math.sin(TIME*9)>0)fxGlow(cg,sh+r*.1,r*.45,'#ff4030',.9)}
 else if(!heavy){const fl=Math.sin(TIME*6+ph)*r*.1;fxShape([-r*.42,sh+r*.05,r*.25,sh+r*.05,-r*.1,hip+r*.75,-r*.85+fl,hip+r*.62],'#16181e')}
 // torso
 if(heavy){fxShape([-r*.82,sh,r*.82,sh,r*.62,hip+r*.1,-r*.62,hip+r*.1],body);fxEll(0,hip,r*.62,r*.24,'#16181d')}
 else if(k==='archer'){fxShape([-r*.38,sh,r*.38,sh,r*.5,hip+r*.45,-r*.52,hip+r*.45],body)}
 else if(brk){fxShape([-r*.55,sh,r*.55,sh,r*.5,hip+r*.2,-r*.5,hip+r*.2],'#1e2026');cx.fillStyle='#3a3020';cx.fillRect(-r*.5,sh+r*.35,r,r*.12)}
 else{fxShape([-r*.55,sh,r*.52,sh,r*.62,hip+r*.55,-r*.66,hip+r*.55],body)}
 // rim light so dark crews read on dark streets
 cx.strokeStyle=col;cx.globalAlpha=.55;cx.lineWidth=Math.max(1,r*.09);cx.beginPath();cx.moveTo(r*(heavy?.82:.52),sh);cx.lineTo(r*(heavy?.62:.6),hip+r*(heavy?.1:.5));cx.stroke();cx.globalAlpha=1;
 cx.fillStyle='rgba(255,255,255,.07)';cx.fillRect(r*.05,sh+r*.1,r*(heavy?.6:.35),hip-sh);
 fxEll(0,sh+r*.02,r*(heavy?.55:.4),r*.14,col);
 // level trim: belt (2+), shoulder plates (3+), brass edging (4+)
 if(L>=2){cx.fillStyle=trim;cx.fillRect(-r*(heavy?.62:.5),hip-r*.08,r*(heavy?1.24:1.04),r*.13)}
 if(L>=3||heavy){const pr=heavy?r*.42:r*.24;fxEll(-r*(heavy?.72:.4),sh+r*.06,pr,pr*.7,L>=3?trim:'#3a3e48');fxEll(r*(heavy?.72:.4),sh+r*.06,pr,pr*.7,L>=3?trim:'#4a4e58')}
 if(L>=4){cx.strokeStyle=trim;cx.lineWidth=Math.max(1,r*.07);cx.beginPath();cx.moveTo(0,sh+r*.1);cx.lineTo(0,hip);cx.stroke()}
 // arms + weapons
 const shX=r*(heavy?.7:.38),shY=sh+r*.18;
 if(k==='brawler'){let a=-.4+sw*.35;if(aq>=0)a=aq<.35?fxLerp(-.4,-2.3,aq/.35):fxLerp(-2.3,.6,Math.min(1,(aq-.35)/.3));
  const hx=shX+Math.cos(a+1.57)*r*.75,hy2=shY+Math.sin(a+1.57)*r*.75;fxLimb(shX,shY,hx,hy2,r*.26,'#121318');
  const bx=hx+Math.cos(a+1.2)*r*1.05,by=hy2+Math.sin(a+1.2)*r*1.05;fxLimb(hx,hy2,bx,by,r*.16,'#3b3f48');fxLimb(hx,hy2,fxLerp(hx,bx,.25),fxLerp(hy2,by,.25),r*.2,trim);
  if(aq>.4&&aq<.75)fxGlow(bx,by,r*.9,col,.8)}
 else if(k==='archer'){const rec=aq>=0&&aq<.3?(1-aq/.3)*r*.3:0,gy=shY+r*.12,gx=-r*.15-rec;
  fxLimb(gx,gy,gx+r*1.55,gy-r*.08,r*.17,'#2c3038');fxLimb(gx+r*.9,gy-r*.05,gx+r*1.55,gy-r*.08,r*.1,'#575d68');
  fxLimb(shX-r*.2,shY,gx+r*.75,gy+r*.02,r*.2,'#121318');if(L>=3)fxLimb(gx+r*.1,gy+r*.02,gx+r*.45,gy,r*.12,trim);
  if(aq>=0&&aq<.25){const mf=1-aq/.25;fxGlow(gx+r*1.7,gy-r*.1,r*1.2*mf,col,1);fxGlow(gx+r*1.7,gy-r*.1,r*.6*mf,'#fff2c0',1)}}
 else if(brk){const lift=aq>=0?Math.sin(aq*Math.PI)*r*.4:0;fxLimb(shX,shY,shX+r*.5,shY+r*.45-lift,r*.24,'#14161b');
  cx.fillStyle='#8a5a22';cx.fillRect(shX+r*.4,shY+r*.3-lift,r*.32,r*.32);if(aq>=0&&aq<.4)fxGlow(shX+r*.56,shY+r*.3-lift,r*1.4*(1-aq/.4),'#ffb050',1)}
 else{let lf=sw*.3,dn=0;if(aq>=0){dn=aq<.45?-Math.sin(aq/.45*1.57)*r*.9:fxLerp(-r*.9,r*.2,Math.min(1,(aq-.45)/.2))}
  fxEll(shX+r*.35,shY+r*.55+dn+lf*r,r*.34,r*.3,'#2b2e36');fxEll(-shX*.2,shY+r*.6-dn*.3-lf*r,r*.3,r*.27,'#1d2026');
  if(L>=2){fxEll(shX+r*.35,shY+r*.48+dn+lf*r,r*.34,r*.1,trim)}if(aq>.45&&aq<.7)fxGlow(shX+r*.35,shY+r*.7,r*1.6,'#ffd28a',.6)}
 // head: hood / helmet
 const hr=r*(heavy?.36:.42);
 if(brk||heavy){fxEll(0,hy,hr*1.05,hr,heavy?'#2a2d35':'#22252c');cx.fillStyle=heavy?'#3d414b':'#30343c';cx.fillRect(-hr*1.05,hy-hr*.15,hr*2.1,hr*.3);
  if(!back){cx.fillStyle=col;cx.fillRect(hr*.05,hy-hr*.12,hr*.95,hr*.22);fxGlow(hr*.5,hy,hr*1.3,col,.55)}}
 else{fxShape([-hr*1.1,hy+hr*.6,-hr*.85,hy-hr*.9,0,hy-hr*(k==='archer'?1.65:1.35),hr*.95,hy-hr*.6,hr*1.05,hy+hr*.7],'#252832');
  if(!back){fxEll(hr*.3,hy+hr*.08,hr*.6,hr*.6,'#050507');cx.fillStyle=col;cx.fillRect(hr*.12,hy-hr*.02,hr*.24,hr*.12);cx.fillRect(hr*.5,hy-hr*.02,hr*.24,hr*.12);fxGlow(hr*.45,hy+hr*.03,hr*.9,col,.45)}
  else{cx.strokeStyle=edge;cx.lineWidth=1;cx.beginPath();cx.moveTo(0,hy-hr*1.2);cx.lineTo(0,hy+hr*.5);cx.stroke()}}
 cx.restore()}
function drawTroop(u){const [X,Y0]=P(u.x,u.y),k=u.k,a=fxArch(k),heavy=a==='heavy'||a==='titan',air=fxAir(u),col=fxTcol(k)||FX_ARCH_COL[a];
 if(u._t0==null){u._t0=TIME;u._sd=Math.random()*9;if(!RM){fxP('pop',u.x,u.y,0,0,0,0,.45,col,heavy?1:.7);for(let i=0;i<5;i++){const an=Math.random()*FX_TAU;fxP('smk',u.x,u.y,.05,Math.cos(an)*.6,Math.sin(an)*.6,.1,.6,'',.16)}}}
 const age=TIME-u._t0,pop=RM?1:age<.3?Math.max(.05,fxEaseBack(age/.3)):1;
 // attack detection: rising edge of u.atk, or the cooldown resetting
 const at=u.atk||0;if((at>0&&!(u._pa>0))||(u.cd!=null&&u._pcd!=null&&u.cd>u._pcd+.05))u._at=TIME;u._pa=at;u._pcd=u.cd;
 const aq=u._at!=null&&TIME-u._at<.42?(TIME-u._at)/.42:-1;
 const sxd=u.dx-u.dy,syd=u.dx+u.dy,fxs=sxd>=0?1:-1,back=syd<-.35;
 const mv=u._lx!=null&&(Math.abs(u.x-u._lx)+Math.abs(u.y-u._ly))>1e-4;u._lx=u.x;u._ly=u.y;
 const spd=heavy?7:a==='speed'?20:a==='breaker'?13:10,ph=TIME*spd+u._sd,s=fxKScale(k)*pop,r=tw*.2*s;
 const lift=air?tw*(.75+(RM?0:.08*Math.sin(TIME*3+u._sd))):0,Y=Y0-lift;
 // shadow + team fxGlow at the feet
 fxEll(X,Y0,r*(air?.8:1.15),r*(air?.35:.5),air?'rgba(0,0,0,.35)':'rgba(0,0,0,.55)');
 cx.save();cx.globalCompositeOperation='lighter';fxGlow(X,Y0,r*1.5,col,.22+(u.lv>=5?.25+.1*Math.sin(TIME*4):0));
 if(a==='medic'&&!RM){const q=(TIME*.8+u._sd)%1;cx.globalAlpha=(1-q)*.6;cx.strokeStyle=col;cx.lineWidth=Math.max(1,tw*.04);cx.beginPath();cx.ellipse(X,Y0,tw*1.6*q,tw*.8*q,0,0,FX_TAU);cx.stroke()}
 if(a==='hero'){fxGlow(X,Y-r*1.6,r*2.4,col,.25+.1*Math.sin(TIME*3))}cx.restore();cx.globalAlpha=1;
 const shade=a==='shade'&&(u.cloak!=null?u.cloak>0:(u.hid||u.stealth||age<3));if(shade)cx.globalAlpha=RM?.4:.3+.15*Math.sin(TIME*9+u._sd);
 fxCrewAny(u,X,Y,s,fxs,back,ph,mv||air,aq,0);cx.globalAlpha=1;
 if(a==='speed'&&mv&&!RM&&Math.random()<.5)fxP('smk',u.x,u.y,0,0,0,.05,.35,'',.08);
 if(u.lv>=5&&!RM&&Math.random()<.04)fxP('emb',u.x+(Math.random()-.5)*.2,u.y+(Math.random()-.5)*.2,.3+lift/tw,0,0,.6,.7,'#ffe08a',.035);
 if(u.hp<u.max){const f=u.hp/u.max;fxBar(X,Y-r*(heavy?3.3:3.1),f,tw*(heavy?.42:.34),f>.5?'#8fd16a':f>.25?'#f0b340':'#e0565b')}}
function fxBar(px,py,f,w,c){const h=Math.max(3,tw*.06);cx.fillStyle='rgba(0,0,0,.75)';cx.fillRect(px-w/2-1,py-1,w+2,h+2);cx.fillStyle=c;cx.fillRect(px-w/2,py,w*fxClamp(f,0,1),h);cx.fillStyle='rgba(255,255,255,.25)';cx.fillRect(px-w/2,py,w*fxClamp(f,0,1),Math.max(1,h*.35))}
// ---- battle bookkeeping (detect events from the sim without touching it) ----
const fxBH=o=>{const h=B[o.t].h;return HU(Array.isArray(h)?h[(o.l||1)-1]:h||.4)};
function fxStars(b){const p=pctOf(b),m=b.b.find(o=>o.t==='th');return [p>=50,!!(m&&m.dead),p>=100]}
function fxTrack(b,dt){
 if(b!==FX_LASTB){FX_LASTB=b;FX_BAN={t0:TIME,name:b.e&&b.e.name||'Target'};FX_STARPOP=[];b._st=[false,false,false];FX_ZONEK=-1;FX_LP.length=0;FX_DEC.length=0;FX_CORPSE.length=0;FX_SHELLS.length=0;FX_ENDB=null;FX_SLOW=0}
 if(!b._dmgSeen)for(let i=0;i<b.fx.length;i++)if(b.fx[i].k==='dmg'){b._dmgSeen=1;break}
 let alive=0;
 for(const o of b.b){if(o._php==null){o._php=o.hp;o._acc=0;o._nt=0}
  const d=o._php-o.hp;o._php=o.hp;if(d>0&&!b._dmgSeen&&o.t!=='wall'){o._acc+=d;if(TIME-o._nt>.6){const s=B[o.t].sz||1;fxP('num',o.x+s/2+(Math.random()-.5)*.3,o.y+s/2,fxBH(o)/tw+.4,0,0,1.6,.9,'#ffd27a',0).n=Math.round(o._acc);o._acc=0;o._nt=TIME}}
  if(o.dead&&!o._dd){o._dd=TIME;const s=B[o.t].sz||1,c=ctr(o),big=o.t==='th'?2:1;
   if(!RM){for(let i=0;i<8*big;i++){const a=Math.random()*FX_TAU,v=.8+Math.random()*1.6;fxP('deb',c.x,c.y,fxBH(o)/tw*.5,Math.cos(a)*v,Math.sin(a)*v,2+Math.random()*3,1.4,Math.random()<.5?'#2a2c33':'#4a4038',.05+Math.random()*.05)}
    for(let i=0;i<6*big;i++)fxP('emb',c.x+(Math.random()-.5)*s*.6,c.y+(Math.random()-.5)*s*.6,.2,(Math.random()-.5)*.4,(Math.random()-.5)*.4,1+Math.random()*1.5,1.2+Math.random(),'#ff9b45',.04)}
   fxDecal(c.x,c.y,s*.9);if(o.t!=='wall')FX_FLASH=Math.max(FX_FLASH,o.t==='th'?.5:.18);
   if(o.t==='th'&&!b.over)FX_SLOW=Math.max(FX_SLOW,.9)}
  if(!o.dead&&o.t!=='wall')alive++;
  // damaged buildings burn; ruins smoulder
  if(!RM&&o.t!=='wall'){const f=o.hp/o.max,s=B[o.t].sz||1;
   if(!o.dead&&f<.55&&Math.random()<dt*(1-f)*7){const c=ctr(o);fxP(Math.random()<.45?'emb':'smk',c.x+(Math.random()-.5)*s*.5,c.y+(Math.random()-.5)*s*.5,fxBH(o)/tw*.9,(Math.random()-.5)*.2,(Math.random()-.5)*.2,Math.random()<.45?1.4:.7,1.1+Math.random()*.8,'#ff8a3a',.05+Math.random()*.1)}
   else if(o.dead&&TIME-o._dd<14&&Math.random()<dt*2.2){const c=ctr(o);fxP('smk',c.x+(Math.random()-.5)*s*.6,c.y+(Math.random()-.5)*s*.6,.1,.12,-.06,.55,2.2,'',.18*s)}}}
 // last building down: slow-mo moment
 if(alive===0&&!b._fin){b._fin=1;FX_SLOW=1.4;FX_FLASH=.7}
 if(b.slamUsed&&!b._slam&&b.hero){b._slam=1;b.fx.push({k:'slam',x:b.hero.x,y:b.hero.y,t:.8,T:.8,r:3.2,c:'#f1d999'})}
 // live stars
 const st=fxStars(b),LBL=['50% destroyed','Manor destroyed','Total destruction'];
 for(let i=0;i<3;i++)if(st[i]&&!b._st[i]){b._st[i]=true;{const lt=FX_STARPOP.length?FX_STARPOP[FX_STARPOP.length-1].t0+.75:0;FX_STARPOP.push({t0:Math.max(TIME,lt),i,label:LBL[i],slot:b._st.filter(Boolean).length-1})};buzz([10,30,10])}
 // troops: deaths
 for(const u of b.tr){if(u.hp<=0&&!u._dz&&u._t0!=null){u._dz=1;if(FX_CORPSE.length<24)FX_CORPSE.push({u,t:.7});if(!RM){for(let i=0;i<6;i++){const a=Math.random()*FX_TAU;fxP('smk',u.x,u.y,.2,Math.cos(a)*.5,Math.sin(a)*.5,.4,.7,'',.14)}
   for(let i=0;i<5;i++){const a=Math.random()*FX_TAU;fxP('deb',u.x,u.y,.3,Math.cos(a)*1.2,Math.sin(a)*1.2,2.5,.6,fxTcol(u.k)||'#888',.03)}}}}
 for(let i=FX_CORPSE.length-1;i>=0;i--){FX_CORPSE[i].t-=FX_RDT;if(FX_CORPSE[i].t<=0)FX_CORPSE.splice(i,1)}
 // shells: impact when they finish
 for(const f of b.fx)if(f.k==='shell'&&!f._tr){f._tr=1;FX_SHELLS.push(f)}
 for(let i=FX_SHELLS.length-1;i>=0;i--){const f=FX_SHELLS[i];if(f.t<=0){FX_SHELLS.splice(i,1);fxP('flash',f.x2,f.y2,.2,0,0,0,.25,'#ffb060',1.4);fxDecal(f.x2,f.y2,.7);shake=Math.min(1,shake+.18);
   if(!RM)for(let j=0;j<7;j++){const a=Math.random()*FX_TAU,v=.6+Math.random();fxP('deb',f.x2,f.y2,.1,Math.cos(a)*v,Math.sin(a)*v,2+Math.random()*2,.9,'#3a3530',.04)}}}
 if(b.over&&!FX_ENDB)FX_ENDB={t0:TIME,full:alive===0}}
// fxZone where raiders can't deploy: red outline, cached until a building falls
function fxZone(b){const k=b.b.reduce((a,o)=>a+(o.dead?0:1),0);if(k===FX_ZONEK&&FX_ZONE)return FX_ZONE;FX_ZONEK=k;const m=occ(b.b),bl=new Set();
 for(let y=-1;y<=N;y++)for(let x=-1;x<=N;x++){let near=false;for(let i=-1;i<=1&&!near;i++)for(let j=-1;j<=1;j++)if(m.has((x+i)+','+(y+j))){near=true;break}if(near)bl.add(x+','+y)}
 const seg=[],cells=[];bl.forEach(s=>{const [x,y]=s.split(',').map(Number);if(x<0||y<0||x>=N||y>=N)return;cells.push(x,y);
  if(!bl.has(x+','+(y-1)))seg.push(x,y,x+1,y);if(!bl.has((x+1)+','+y))seg.push(x+1,y,x+1,y+1);if(!bl.has(x+','+(y+1)))seg.push(x,y+1,x+1,y+1);if(!bl.has((x-1)+','+y))seg.push(x,y,x,y+1)});
 return FX_ZONE={seg,cells}}
function fxDrawZone(b){const z=fxZone(b),a=b.started?.45:1,pu=RM?1:.75+.25*Math.sin(TIME*3);
 for(let i=0;i<z.cells.length;i+=2)poly(foot(z.cells[i],z.cells[i+1],1,0),`rgba(224,86,91,${.05*a})`);
 cx.strokeStyle=`rgba(240,96,96,${.55*a*pu})`;cx.lineWidth=Math.max(1,tw*.035);cx.setLineDash([tw*.18,tw*.12]);cx.lineDashOffset=-TIME*tw*.4;cx.beginPath();
 for(let i=0;i<z.seg.length;i+=4){const p=P(z.seg[i],z.seg[i+1]),q=P(z.seg[i+2],z.seg[i+3]);cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1])}cx.stroke();cx.setLineDash([])}
// ---- effects drawing ----
function drawFxLow(b){// smoke (normal blending)
 const sm=fxSmokeSpr();
 for(const f of b.fx)if(f.k==='p'&&f.c==='smoke'){const [px,py]=P(f.x,f.y),rr=tw*f.r*(1.9-f.t*.5);cx.globalAlpha=Math.min(.6,f.t*.5);cx.drawImage(sm,px-rr,py-f.z-rr,rr*2,rr*2)}
 for(const o of FX_LP)if(o.k==='smk'){const [px,py]=P(o.x,o.y),l=o.t/o.T,rr=tw*o.r*(1+(1-l)*1.8);cx.globalAlpha=.55*l*Math.min(1,(1-l)*6);cx.drawImage(sm,px-rr,py-o.z*tw-rr,rr*2,rr*2)}
 for(const o of FX_LP)if(o.k==='deb'){const [px,py]=P(o.x,o.y),rr=Math.max(1.5,tw*o.r);cx.globalAlpha=Math.min(1,o.t*3);cx.fillStyle=o.c;cx.fillRect(px-rr,py-o.z*tw-rr,rr*2,rr*1.6)}
 cx.globalAlpha=1;
 // mortar shells: shadow + target warning on the ground
 for(const f of b.fx)if(f.k==='shell'){const p=fxClamp(1-f.t/(f.T||1),0,1),[gx,gy]=P(fxLerp(f.x,f.x2,p),fxLerp(f.y,f.y2,p)),[tx,ty]=P(f.x2,f.y2);
  fxEll(gx,gy,tw*.12*(.5+.5*p),tw*.06*(.5+.5*p),`rgba(0,0,0,${.15+.4*p})`);
  cx.strokeStyle=`rgba(255,90,70,${.25+.55*p})`;cx.lineWidth=Math.max(1,tw*.03);cx.beginPath();cx.ellipse(tx,ty,tw*(.7-.25*p),tw*(.35-.125*p),0,0,FX_TAU);cx.stroke()}}
const FX_ZAPC=new Set();
function drawFxHigh(b){if(!FX_ZAPC.size)for(const k in T)if(T[k].chain)FX_ZAPC.add(T[k].c);cx.save();cx.globalCompositeOperation='lighter';
 for(const f of b.fx){
  if(f.k==='shot'&&FX_ZAPC.has(f.c)){fxExtra({k:'zap',x:f.x,y:f.y,z:f.z,x2:f.x2,y2:f.y2,z2:f.z2,t:f.t,T:.18,c:f.c});continue}
  if(f.k==='shot'){const [a1,a2]=P(f.x,f.y),[b1,b2]=P(f.x2,f.y2),l=fxClamp(f.t/.12,0,1),y1=a2-(f.z||0),y2=b2-(f.z2||0);
   cx.globalAlpha=.35*l;cx.strokeStyle=f.c||'#ffd27a';cx.lineWidth=Math.max(3,tw*.12);cx.lineCap='round';cx.beginPath();cx.moveTo(a1,y1);cx.lineTo(b1,y2);cx.stroke();
   const q=1-l,hx=fxLerp(a1,b1,Math.min(1,q*1.6+.3)),hy=fxLerp(y1,y2,Math.min(1,q*1.6+.3)),tx0=fxLerp(a1,b1,Math.max(0,q*1.6-.2)),ty0=fxLerp(y1,y2,Math.max(0,q*1.6-.2));
   cx.globalAlpha=l;cx.strokeStyle='#fff6dc';cx.lineWidth=Math.max(1.2,tw*.035);cx.beginPath();cx.moveTo(tx0,ty0);cx.lineTo(hx,hy);cx.stroke();
   if(l>.45)fxGlow(a1,y1,tw*.38*l,f.c||'#ffd27a',1);fxGlow(b1,y2,tw*.22*(1-l*.5),f.c||'#ffd27a',.8*l)}
  else if(f.k==='shell'){const p=fxClamp(1-f.t/(f.T||1),0,1),d=Math.hypot(f.x2-f.x,f.y2-f.y),pk=tw*(1+d*.32);
   for(let k=6;k>=0;k--){const pp=p-k*.03;if(pp<0)continue;const [gx,gy]=P(fxLerp(f.x,f.x2,pp),fxLerp(f.y,f.y2,pp)),z=tw*.4*(1-pp)+Math.sin(pp*Math.PI)*pk;
    fxGlow(gx,gy-z,tw*(k?.16-.015*k:.3),f.c||'#ff9b45',k?.5-.06*k:1)}
   if(!RM&&Math.random()<.5){const [gx,gy]=[fxLerp(f.x,f.x2,p),fxLerp(f.y,f.y2,p)],z=(tw*.4*(1-p)+Math.sin(p*Math.PI)*pk)/tw;fxP('smk',gx,gy,z,0,0,.1,.5,'',.07)}}
  else if(f.k==='ring'){const T0=.55,e=fxClamp(1-f.t/T0,0,1),bg=f.big||1,[px,py]=P(f.x,f.y);
   if(!f._s){f._s=1;fxDecal(f.x,f.y,.8*bg);fxP('flash',f.x,f.y,.4,0,0,0,.3,'#ffcf80',2*bg)}
   const r=tw*1.5*bg*fxEaseOut(e);cx.globalAlpha=1-e;cx.strokeStyle='rgba(255,190,110,1)';cx.lineWidth=Math.max(1,tw*.1*(1-e));cx.beginPath();cx.ellipse(px,py,r,r*.5,0,0,FX_TAU);cx.stroke();
   cx.strokeStyle='rgba(255,240,200,1)';cx.lineWidth=Math.max(1,tw*.03);cx.beginPath();cx.ellipse(px,py,r*.8,r*.4,0,0,FX_TAU);cx.stroke();
   fxGlow(px,py-tw*.35*bg,tw*1.1*bg*(1-e*.5),'#ff9b45',(1-e)*.9);fxGlow(px,py-tw*.3*bg,tw*.5*bg*(1-e),'#fff2c0',1-e)}
  else if(f.k==='p'&&f.c!=='smoke'){const [px,py]=P(f.x,f.y),a=Math.min(1,f.t*2.5),rr=tw*(f.r||.04);fxGlow(px,py-f.z,rr*3,f.c,a*.7);cx.globalAlpha=a;cx.fillStyle='#fff3d0';cx.fillRect(px-rr*.5,py-f.z-rr*.5,rr,rr)}
  else if(f.k==='no'){const [px,py]=P(f.x,f.y),a=fxClamp(f.t*2,0,1),rr=tw*(.45-.15*a);cx.globalAlpha=a;cx.strokeStyle='#ff5a5a';cx.lineWidth=Math.max(2,tw*.06);cx.beginPath();cx.ellipse(px,py,rr,rr*.5,0,0,FX_TAU);
   cx.moveTo(px-rr*.4,py-rr*.2);cx.lineTo(px+rr*.4,py+rr*.2);cx.moveTo(px+rr*.4,py-rr*.2);cx.lineTo(px-rr*.4,py+rr*.2);cx.stroke()}
  else if(f.k!=='p'&&f.k!=='dmg')fxExtra(f)}
 for(const o of FX_LP){
  if(o.k==='emb'){const [px,py]=P(o.x,o.y),l=o.t/o.T,rr=Math.max(1.5,tw*o.r);fxGlow(px,py-o.z*tw,rr*3,o.c,l);cx.globalAlpha=l;cx.fillStyle='#ffe3a0';cx.fillRect(px-rr*.4,py-o.z*tw-rr*.4,rr*.8,rr*.8)}
  else if(o.k==='flash'){const [px,py]=P(o.x,o.y),l=o.t/o.T;fxGlow(px,py-o.z*tw,tw*o.r*(1.2-l*.4),o.c,l)}
  else if(o.k==='pop'){const [px,py]=P(o.x,o.y),l=o.t/o.T,rr=tw*o.r*(1-l*.6);cx.globalAlpha=l;cx.strokeStyle=o.c;cx.lineWidth=Math.max(1,tw*.05*l);cx.beginPath();cx.ellipse(px,py,rr,rr*.5,0,0,FX_TAU);cx.stroke();fxGlow(px,py-tw*.15,tw*.45*l,o.c,l*.8)}}
 cx.restore();cx.globalAlpha=1;
 // damage numbers (normal blending, outlined)
 cx.textAlign='center';cx.textBaseline='middle';
 const fs=Math.max(9,Math.round(tw*.24));cx.font=`800 ${fs}px ${FX_FONT}`;cx.lineWidth=Math.max(2,fs*.22);cx.strokeStyle='rgba(0,0,0,.85)';cx.lineJoin='round';
 for(const o of FX_LP)if(o.k==='num'&&o.n>0){const [px,py]=P(o.x,o.y),l=o.t/o.T,y=py-o.z*tw,pp=l>.8?1+(l-.8)*2:1;cx.globalAlpha=Math.min(1,l*2.5);cx.save();cx.translate(px,y);cx.scale(pp,pp);cx.strokeText('-'+o.n,0,0);cx.fillStyle=o.c;cx.fillText('-'+o.n,0,0);cx.restore()}
 for(const f of b.fx)if(f.k==='dmg'){const [px,py]=P(f.x,f.y),y=py-(f.z||tw)-(1-Math.min(1,f.t))*tw*.7;cx.globalAlpha=Math.min(1,f.t*3);cx.strokeText(String(f.n),px,y);cx.fillStyle=f.c||'#ffd27a';cx.fillText(String(f.n),px,y)}
 cx.globalAlpha=1}
// ---- screen-space fxOverlays ----
function fxStar(x,y,r,fill,stroke,lw){cx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw||2;cx.stroke()}}
function fxBrass(y,h){const g=cx.createLinearGradient(0,y-h/2,0,y+h/2);g.addColorStop(0,'#fff1c4');g.addColorStop(.45,'#e6c47c');g.addColorStop(.75,'#b08840');g.addColorStop(1,'#e2c27e');return g}
function fxBigText(txt,x,y,size,alpha,sc,fill){cx.save();cx.globalAlpha=alpha;cx.translate(x,y);cx.scale(sc,sc);cx.font=`900 ${size}px ${FX_FONT}`;cx.textAlign='center';cx.textBaseline='middle';
 cx.shadowColor='rgba(0,0,0,.8)';cx.shadowBlur=size*.3;cx.lineWidth=size*.08;cx.strokeStyle='rgba(10,8,4,.9)';cx.strokeText(txt,0,0);cx.shadowBlur=0;cx.fillStyle=fill||fxBrass(0,size);cx.fillText(txt,0,0);cx.restore()}
function fxBand(y,h,a){const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.2,`rgba(4,5,8,${.78*a})`);g.addColorStop(.8,`rgba(4,5,8,${.78*a})`);g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(0,y-h/2,W,h);
 const l=cx.createLinearGradient(0,0,W,0);l.addColorStop(0,'rgba(214,181,109,0)');l.addColorStop(.5,`rgba(241,217,153,${.9*a})`);l.addColorStop(1,'rgba(214,181,109,0)');cx.fillStyle=l;cx.fillRect(0,y-h/2,W,1.5);cx.fillRect(0,y+h/2-1.5,W,1.5)}
function fxOverlays(b){cx.setTransform(DPR,0,0,DPR,0,0);const S=Math.min(W,H*1.6);
 // slow-mo + flash
 if(FX_FLASH>0){cx.fillStyle=`rgba(255,236,200,${Math.min(.35,FX_FLASH*.5)})`;cx.fillRect(0,0,W,H);FX_FLASH=Math.max(0,FX_FLASH-FX_RDT*1.6)}
 if(FX_SLOW>0&&!RM){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${Math.min(.55,FX_SLOW*.5)})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 if(!b)return;
 // final seconds: red pulse at the edges
 if(b.started&&!b.over&&b.t<=10){const p=RM?.5:.5+.5*Math.sin(TIME*6),g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(120,10,10,0)');g.addColorStop(1,`rgba(170,20,20,${.12+.22*p*(1-b.t/10)})`);cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 // fxStar tracker (top right)
 const sr=Math.max(9,Math.min(14,H*.032)),ty=Math.max(26,sr+10)+(H<500?2:6),tx0=W-22-sr*1.2;
 const slot=i=>[tx0-(2-i)*sr*2.3,ty+sr*.1];
 cx.save();cx.fillStyle='rgba(6,7,10,.7)';cx.strokeStyle='rgba(214,181,109,.3)';cx.lineWidth=1;const bw=sr*2.3*3+sr*.6,bx=tx0+sr*1.15-bw,bh=sr*2.4;cx.beginPath();cx.roundRect?cx.roundRect(bx,ty-bh/2,bw,bh,bh/2):cx.rect(bx,ty-bh/2,bw,bh);cx.fill();cx.stroke();cx.restore();
 const earned=[0,0,0];for(const p of FX_STARPOP)if(TIME-p.t0>1.1)earned[p.slot]=1;
 for(let i=0;i<3;i++){const [sx,sy]=slot(i);if(earned[i]){cx.save();cx.globalCompositeOperation='lighter';fxGlow(sx,sy,sr*1.8,'#d6b56d',.5);cx.restore();cx.globalAlpha=1;fxStar(sx,sy,sr,fxBrass(sy,sr*2),'rgba(40,28,8,.9)',1.2)}else fxStar(sx,sy,sr,'rgba(255,255,255,.08)','rgba(255,255,255,.18)',1)}
 // fxStar pop-ups: burst in the middle, then fly to the tracker
 let popOn=false;for(let i=FX_STARPOP.length-1;i>=0;i--){const p=FX_STARPOP[i],a=TIME-p.t0;if(a>1.15||a<0)continue;if(a<.8)popOn=true;const [sx,sy]=slot(p.slot),cxm=W/2,cym=H*.34;
  if(a<.75){const e=RM?1:fxEaseBack(Math.min(1,a/.35)),r=S*.06*e;cx.save();cx.globalCompositeOperation='lighter';fxGlow(cxm,cym,r*3.2,'#d6b56d',.8*Math.min(1,a*4));
    if(!RM){cx.strokeStyle='rgba(255,230,170,.5)';cx.lineWidth=2;for(let k=0;k<12;k++){const an=k/12*FX_TAU+TIME*.6;cx.beginPath();cx.moveTo(cxm+Math.cos(an)*r*1.3,cym+Math.sin(an)*r*1.3);cx.lineTo(cxm+Math.cos(an)*r*(2+a*2),cym+Math.sin(an)*r*(2+a*2));cx.stroke()}}cx.restore();cx.globalAlpha=1;
   fxStar(cxm,cym,r,fxBrass(cym,r*2),'rgba(40,28,8,.95)',2);fxBigText(p.label,cxm,cym+S*.1,Math.round(S*.034),Math.min(1,a*5)*(a>.6?1-(a-.6)/.15:1),1,'#f2efe8')}
  else{const e=fxEaseOut((a-.75)/.4),x=fxLerp(cxm,sx,e),y=fxLerp(cym,sy,e),r=fxLerp(S*.06,sr,e);fxStar(x,y,r,fxBrass(y,r*2),'rgba(40,28,8,.95)',1.5)}}
 // start banner: 3-2-1-RAID
 if(FX_BAN){const a=TIME-FX_BAN.t0;if(a>2.6)FX_BAN=null;else{const cyb=H*.42,fa=a<.15?a/.15:a>2.2?1-(a-2.2)/.4:1;fxBand(cyb,S*.2,fa);
   if(RM||a>=1.5){const q=RM?1:Math.min(1,(a-1.5)/.18),sc=RM?1:fxLerp(1.8,1,fxEaseOut(q));fxBigText('RAID',W/2,cyb-S*.015,Math.round(S*.11),fa*q,sc);fxBigText(FX_BAN.name.toUpperCase(),W/2,cyb+S*.06,Math.round(S*.026),fa*q,1,'#a4a8b0')}
   else{const n=3-Math.floor(a/.5),q=(a%.5)/.5;fxBigText(String(n),W/2,cyb,Math.round(S*.13),1-q*q,fxLerp(1.5,.9,fxEaseOut(q)));fxBigText('DEPLOY ON THE DARK STREETS',W/2,cyb+S*.075,Math.round(S*.022),.8,1,'#a4a8b0')}}}
 // end banner (waits for fxStar pop-ups to finish)
 if(FX_ENDB&&(popOn||FX_STARPOP.some(p=>TIME<p.t0)))FX_ENDB.t0=TIME;
 if(FX_ENDB&&!popOn){const a=TIME-FX_ENDB.t0,fa=Math.min(1,a*5),cyb=H*.42;fxBand(cyb,S*.16,fa);fxBigText(FX_ENDB.full?'TOTAL DESTRUCTION':b.t<=0?'TIME UP':'RAID OVER',W/2,cyb,Math.round(S*(FX_ENDB.full?.07:.08)),fa,RM?1:fxLerp(1.3,1,fxEaseOut(Math.min(1,a*3))))}}
// ---- the scene ----
function scene(dt){cx.setTransform(DPR,0,0,DPR,0,0);let sx=0,sy=0;if(shake>0&&!RM){sx=(Math.random()-.5)*12*shake;sy=(Math.random()-.5)*12*shake;shake=Math.max(0,shake-FX_RDT*2.2)}
 if(typeof drawGround==='function')drawGround();else cx.drawImage(bg,0,0,W,H);
 cx.save();cx.translate(sx,sy);const b=BATTLE;
 if(b){fxTrack(b,dt);fxPStep(dt);
  if(FX_DEC.length){const sc=fxScorchSpr();for(const d of FX_DEC){const [px,py]=P(d.x,d.y),r=tw*d.r;cx.globalAlpha=d.a;cx.drawImage(sc,px-r,py-r*.5,r*2,r)}cx.globalAlpha=1}
  if(!b.over)fxDrawZone(b)}
 else{if(FX_LASTB){FX_LASTB=null;FX_LP.length=0;FX_DEC.length=0;FX_CORPSE.length=0;FX_STARPOP=[];FX_BAN=null;FX_ENDB=null}
  if(PLACE||SEL&&SEL.moving){const m=occ(G.b),a=RM?1:.8+.2*Math.sin(TIME*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!m.has(x+','+y))poly(foot(x,y,1,.06),`rgba(214,181,109,${.1*a})`)}}
 const list=b?b.b:G.b;for(const o of list)if(o.dead)ruin(o);
 // depth-sorted buildings + troops (+ falling corpses), pooled to avoid garbage
 for(const it of FX_ITEMS)FX_ITF.push(it);FX_ITEMS.length=0;const add=(d,o,u,c)=>{const it=FX_ITF.pop()||{};it.d=d;it.o=o;it.u=u;it.c=c;FX_ITEMS.push(it)};
 for(const o of list)if(!o.dead)add(o.x+o.y+2*(B[o.t].sz||1)-1,o,null,null);
 if(b){for(const u of b.tr)if(u.hp>0)add(u.x+u.y,null,u,null);for(const c of FX_CORPSE)add(c.u.x+c.u.y,null,null,c)}
 FX_ITEMS.sort((a,c)=>a.d-c.d);
 for(const it of FX_ITEMS){if(it.o){const o=it.o;drawB(o,{sel:SEL===o,alpha:SEL===o&&SEL.moving?.4:1});
   if(b&&o.stun>0&&!o.dead){const s=B[o.t].sz||1,[sx2,sy2]=P(o.x+s/2,o.y+s/2),hy2=sy2-fxBH(o)-tw*.35;cx.save();cx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const an=TIME*5+i*2.09;fxGlow(sx2+Math.cos(an)*tw*.35,hy2+Math.sin(an)*tw*.12,tw*.14,'#f1d999',.9)}cx.restore();cx.globalAlpha=1}
   if(b&&o.hp<o.max){const s=B[o.t].sz||1,[hx,hy]=P(o.x+s/2,o.y+s/2),f=o.hp/o.max;fxBar(hx,hy-fxBH(o)-(o.t==='th'?tw*1.1:th*.6)-6,f,tw*s*.7,f>.5?'#3fb584':f>.25?'#f0b340':'#e0565b')}}
  else if(it.u)drawTroop(it.u);
  else{const c=it.c,u=c.u,[X,Y]=P(u.x,u.y),l=c.t/.7;cx.globalAlpha=Math.max(0,l);fxCrewAny(u,X,Y-(fxAir(u)?tw*.75*l:0),fxKScale(u.k)*(.9+.1*l),(u.dx-u.dy)>=0?1:-1,false,0,false,-1,(1-l)*1.4*((u.dx-u.dy)>=0?-1:1));cx.globalAlpha=1}}
 if(b){drawFxLow(b);drawFxHigh(b)}
 BURST.forEach(p=>{p.t-=FX_RDT;p.x+=p.vx*FX_RDT;p.y+=p.vy*FX_RDT;p.vy+=200*FX_RDT;cx.save();cx.globalCompositeOperation='lighter';fxGlow(p.x,p.y,5,p.c,Math.max(0,p.t/.6));cx.restore();cx.globalAlpha=1});for(let i=BURST.length-1;i>=0;i--)if(BURST[i].t<=0)BURST.splice(i,1);
 cx.restore();weather(dt);fxOverlays(b)}
// after the sim stops, keep its particles moving (in slow motion) until the result shows
function fxAdvance(b,dt){for(const f of b.fx){f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=f.g*dt;if(f.z<0){f.z=0;f.vz*=-.3;f.vx*=.6;f.vy*=.6}}}
 for(let i=b.fx.length-1;i>=0;i--)if(b.fx[i].t<=0)b.fx.splice(i,1)}
let last=0,acc=0,raf=0;
function loop(now){raf=requestAnimationFrame(loop);const rdt=Math.min(.05,(now-last)/1000||0);last=now;TIME+=rdt;FX_RDT=rdt;
 let dt=rdt;if(FX_SLOW>0){FX_SLOW=Math.max(0,FX_SLOW-rdt);if(!RM)dt=rdt*.3}
 if(BATTLE&&!BATTLE.over){let k=dt;try{while(k>0){const s=Math.min(k,1/60);step(s);k-=s;if(!BATTLE||BATTLE.over)break}}catch(e){if(!FX_K.err){FX_K.err=1;console.error(e)}}acc+=rdt;if(acc>.2){acc=0;barUpd()}}
 else if(BATTLE&&BATTLE.over)fxAdvance(BATTLE,dt);
 try{scene(dt)}catch(e){if(!FX_K.serr){FX_K.serr=1;console.error(e)}}}
