// ---------- Raiders on the map: which pose, when, and where (figures: 46-heroes.js and 47-*.js) ----------
// Unknown troop kinds borrow a figure by archetype, so nothing is ever invisible.
const FX_ARCHC={};
function fxArch(k){if(FX_ARCHC[k])return FX_ARCHC[k];const t=T[k]||{};return FX_ARCHC[k]=t.hero?'hero':t.air||t.fly?'fly':t.tg==='heal'||t.heal?'medic':t.chain?'spark':t.cloak?'shade':t.spd>2.4?'speed':t.sp>9?'titan':'generic'}
const fxAir=u=>{const t=T[u.k]||{};return !!(u.air||u.fly||t.air||t.fly)};
const fxKScale=k=>HERO.h(k);
// attack timing: seconds of wind-up before the hit, seconds after it, and where in the animation the hit lands
const CR_AT={brawler:[.3,.42,.58],archer:[.28,.46,.46],breaker:[.2,.5,.4],heavy:[.55,.6,.58],blur:[.13,.24,.6],warden:[.42,.52,.6],glider:[.4,.55,.56],mender:[.34,.5,.56],shade:[.36,.5,.56],spark:[.42,.55,.54],titan:[.72,.7,.6],thief:[.2,.5,.34]};
// how far one full run cycle carries each of them, in units
const CR_ST={brawler:.8,archer:.92,breaker:.62,heavy:.72,blur:1.45,warden:.95,mender:.66,shade:.95,spark:.86,titan:.92,thief:.66,glider:1.6};
// Draws a raider at feet X,Y (already lifted for flyers); s = standing height in tile widths. Also draws the knocked-out exit:
// the battle scene hands over each fallen raider once a frame, tipping `tilt` from 0 as it fades.
function fxCrewAny(u,X,Y,s,fxs,back,ph,mv,aq,tilt){
 if(tilt){crewKO(u,tilt);return}const q=ph/FX_TAU;
 if(aq>=0)HERO.draw(u.k,u.lv||1,X,Y,s,fxs,back,'atk',aq);
 else HERO.draw(u.k,u.lv||1,X,Y,s,fxs,back,mv?'run':'idle',mv?q-Math.floor(q):RM?.1:(TIME*.5+(u._sd||0))%1)}
// sits down with a thump, waves it off, fades. The exit runs on its own clock, longer than the scene's old .7 s tumble
const CR_KO=2.1;
function crewKO(u,tilt){let e;const c=FX_CORPSE.find(c=>c.u===u);if(c){if(!c._k){c._k=1;c.t=CR_KO;crewSay(u,'ko')}e=1-c.t/CR_KO}else e=Math.min(1,Math.abs(tilt)/1.4);e=fxClamp(e,0,1);
 const [X,Y]=P(u.x,u.y),fxs=u.dx-u.dy>=0?1:-1,q=Math.min(1,e*1.25),fall=fxAir(u)?tw*.75*Math.max(0,1-(e/.22)*(e/.22)):0,H=HERO.h(u.k)*HERO.sz(u.lv)*CR_MAP;
 cx.globalAlpha=e<.8?1:Math.max(0,(1-e)/.2);fxEll(X,Y,tw*H*.3,tw*H*.13,'rgba(10,12,28,.42)');HERO.draw(u.k,u.lv||1,X,Y-fall,H,fxs,false,'ko',RM?.6:q);cx.globalAlpha=1}
// the raid is won: from the last blow until the result card is closed (worked out once a frame)
let crewWT=-1,crewWV=false;
function crewWon(){if(crewWT===TIME)return crewWV;crewWT=TIME;const b=BATTLE;return crewWV=b?!!(b.over&&fxStars(b).some(Boolean)):!!(RESULT&&RESULT.stars>0)}
// u is a live raider. Only underscore fields are written here: gameplay values are never touched.
// u.idle=1 crew standing about at home, u.win=1 victory, u.slip>0 flat on their back in the oil
// people on the map, sized against doors and windows rather than towering over roofs (menu pictures keep full size)
const CR_MAP=.62;
function drawTroop(u){const [X,Y0]=P(u.x,u.y),k=u.k,D=HERO.D(k),H=HERO.h(k)*HERO.sz(u.lv)*(cx.canvas&&cx.canvas.id!=='cv'?1:CR_MAP)*(u.idle?.9:1),big=HERO.h(k)>1.07,cv0=cx.canvas;
 if(cv0&&cv0.id!=='cv'){crewPic(u,X,Y0,H);return} // small menu pictures
 const home=!!u.idle,air=fxAir(u)&&!home;
 if(u._t0==null){u._t0=TIME;u._sd=Math.random()*9;if(!home){crewSay(u,'deploy');if(!RM)for(let i=0;i<5;i++){const an=Math.random()*FX_TAU;fxP('smk',u.x,u.y,.05,Math.cos(an)*.6,Math.sin(an)*.6,.1,.6,'',.16)}}}
 if(u._sd==null)u._sd=Math.random()*9;
 const age=TIME-u._t0,pop=RM||age>.3?1:Math.max(.05,fxEaseBack(age/.3)),sd=u._sd,at=u.atk||0,A=CR_AT[k]||CR_AT.brawler,fast=u.k==='blur'?.42:1;
 // moving? distance drives the legs, so feet don't slide; a short memory hides single still frames
 const d=u._lx==null?0:Math.hypot(u.x-u._lx,u.y-u._ly);u._lx=u.x;u._ly=u.y;if(d>1e-4&&d<1){u._mt=TIME;u._ph=(u._ph||sd)+Math.min(d/((CR_ST[k]||.8)*HERO.sz(u.lv)),.09)}const mv=u._mt!=null&&TIME-u._mt<.09;
 // the hit: rising edge of u.atk, or the cooldown jumping up. Before it, wind up while the cooldown runs out
 let aq=-1,busy=false;if(!home){if((at>0&&!(u._pa>0))||(u.cd!=null&&u._pcd!=null&&u.cd>u._pcd+.05)){u._at=TIME;if(k==='thief')u._kv=TIME+1.5}
  const t=u._at==null?9:TIME-u._at,fol=A[1];busy=u.fight!=null?!!u.fight:!mv&&t<2.5;if(t<fol)aq=A[2]+(1-A[2])*t/fol;else if(busy&&u.cd!=null&&u.cd<A[0]&&u.cd>0)aq=A[2]*(1-u.cd/A[0]);if(mv&&t>fol*.6&&k!=='glider')aq=-1}
 u._pa=at;u._pcd=u.cd;
 // took a hit: a short recoil, not on every bullet
 if(u._hp!=null&&u.hp<u._hp-.01){if(!u._h1){u._h1=1;crewSay(u,'hit')}if(!(TIME-u._hf<.55))u._hf=TIME}u._hp=u.hp;
 const sxd=u.dx-u.dy;if(Math.abs(sxd)>.12||u._fx==null)u._fx=sxd>=0?1:-1;const fxs=u._fx,syd=u.dx+u.dy;if(u._bk==null||Math.abs(syd+.25)>.12)u._bk=syd<-.25;let back=u._bk&&!home;
 const win=u.win||crewWon(),lift=air?tw*(.75+(RM?0:.05*Math.sin(TIME*2.2+sd))):0,r=tw*H*(k==='glider'?.2:big?.33:.25),Y=Y0-lift;
 fxEll(X,Y0,r,r*.42,air?'rgba(10,12,28,.3)':'rgba(10,12,28,.45)');
 let pose,q,tilt=0,sx=pop,sy=pop;
 if(u.slip>0&&!air){if(u._sl==null)u._sl=TIME;const t=TIME-u._sl;pose='slip';q=RM?.5:u.slip<.4?.82+.18*(1-u.slip/.4):t<.32?t/.32*.2:.2+(t*.55%1)*.6;back=false;if(!RM)for(let i=0;i<3;i++){const a=TIME*4+i*2.1;fxEll(X-fxs*tw*.42+Math.cos(a)*tw*.13,Y0-tw*.42+Math.sin(a)*tw*.05,1.5,1.5,'#ffe3a8')}}
 else{u._sl=null;if(win){pose='win';q=RM?.2:(TIME*.55+sd)%1;back=false;if(u.win||!crewSay.w){crewSay.w=1;crewSay(u,'win')}}
  else if(aq>=0){pose='atk';q=aq}
  else if(mv){pose=k==='thief'&&TIME<u._kv?'runk':home&&D.grun?'grun':'run';q=u._ph%1}
  else if(busy&&k!=='thief'){pose='atk';q=0}
  else if(air){pose='idle';q=RM?.1:(TIME*.5+sd)%1}
  else{const per=home?8+sd*.6:6.5+sd*.5,t=RM?9:(TIME+sd*7)%per,g=home&&D.gidle;if(k==='thief'&&TIME<u._kv){pose='wait';q=(TIME*.5+sd)%1}else if(t<2.9){pose=g?'gfid':'fid';q=t/2.9;if(home&&t<.1)crewSay(u,'home')}else{pose=g?'gidle':'idle';q=RM?.1:(TIME*.5+sd)%1}}
  if(!RM&&u._hf!=null&&TIME-u._hf<.2&&pose!=='win'){const f=Math.sin((TIME-u._hf)/.2*Math.PI);tilt=-fxs*.13*f*(big?.5:1);sx=1+.05*f;sy=1-.07*f}}
 const hid=u.cloak>0;if(hid)cx.globalAlpha=RM?.4:.36+.12*Math.sin(TIME*7+sd);
 HERO.draw(k,u.lv||1,X,Y,H,fxs,back,pose,q,tilt,sx===1?0:sx,sy);cx.globalAlpha=1;
 if(mv&&!RM&&!air&&!home&&(k==='blur'||big)&&Math.random()<(k==='blur'?.22:.1))fxP('smk',u.x,u.y,0,0,0,.08,.4,'',k==='blur'?.08:.13);
 crewMark(u,X,Y-tw*H*pop);
 if(!home&&u.hp<u.max&&!win){const f=u.hp/u.max;fxBar(X,Y-tw*H*(pose==='slip'?.5:1.06)-4,f,tw*(big?.5:.38),f>.5?'#6fbf8f':f>.25?'#e0a94a':'#e0565b')}}
// the whole figure on a small canvas, however it was set up
function crewPic(u,X,Y,H){const z=Math.min(H*tw,Y*.9)/H/100,M=cx.canvas.width,s=HERO.render(u.k,u.lv||1,false,'idle',.1,z,z>1.1),wide=u.k==='glider'?Math.min(1,M*.96/(124*z)):1;fxEll(X,Y,24*z,9*z,'rgba(10,12,28,.45)');cx.drawImage(s.c,X-s.ax*wide,Y-s.ay*wide,s.w*wide,s.h*wide)}
// effects the battle scene hands over: chains of lightning, healing rings, shockwaves, beams
function fxZig(x1,y1,x2,y2,seg,amp){cx.moveTo(x1,y1);for(let i=1;i<seg;i++){const q=i/seg;cx.lineTo(fxLerp(x1,x2,q)+(Math.random()-.5)*amp,fxLerp(y1,y2,q)+(Math.random()-.5)*amp)}cx.lineTo(x2,y2)}
function fxExtra(f){const k=f.k;
 if(k==='zap'||k==='chain'||k==='arc'||k==='bolt'||k==='lightning'){const pts=f.pts||[[f.x,f.y,f.z||tw*.3],[f.x2,f.y2,f.z2||tw*.3]],l=fxClamp(f.t/(f.T||.2),0,1),c=f.c||'#5fe0ff';
  cx.lineCap='round';for(let pass=0;pass<2;pass++){cx.globalAlpha=pass?l:.4*l;cx.strokeStyle=pass?'#f0fdff':c;cx.lineWidth=pass?Math.max(1,tw*.03):Math.max(3,tw*.12);cx.beginPath();
   for(let i=0;i<pts.length-1;i++){const a=P(pts[i][0],pts[i][1]),b=P(pts[i+1][0],pts[i+1][1]);fxZig(a[0],a[1]-(pts[i][2]||tw*.3),b[0],b[1]-(pts[i+1][2]||tw*.3),7,tw*.35)}cx.stroke()}
  for(const p of pts){const a=P(p[0],p[1]);fxGlow(a[0],a[1]-(p[2]||tw*.3),tw*.45*l,c,l)}}
 else if(k==='heal'){const [px,py]=P(f.x,f.y),T0=f.T||.6,e=fxClamp(1-f.t/T0,0,1),R=tw*(f.r||2)*fxEaseOut(e),c=f.c||'#5fe39a';cx.globalAlpha=1-e;cx.strokeStyle=c;cx.lineWidth=Math.max(1,tw*.06*(1-e));cx.beginPath();cx.ellipse(px,py,R,R*.5,0,0,FX_TAU);cx.stroke();
  fxGlow(px,py-tw*.2,tw*.8*(1-e),c,(1-e)*.8);for(let i=0;i<6;i++){const an=i/6*FX_TAU+e*2,rx=Math.cos(an)*R*.7,ry=Math.sin(an)*R*.35;fxGlow(px+rx,py+ry-e*tw*.8,tw*.12,c,1-e)}}
 else if(k==='slam'||k==='quake'||k==='shock'){const [px,py]=P(f.x,f.y),T0=f.T||.7,e=fxClamp(1-f.t/T0,0,1),R=tw*(f.r||3)*fxEaseOut(e),c=f.c||'#f1d999';
  cx.globalAlpha=1-e;cx.strokeStyle=c;cx.lineWidth=Math.max(2,tw*.16*(1-e));cx.beginPath();cx.ellipse(px,py,R,R*.5,0,0,FX_TAU);cx.stroke();cx.lineWidth=Math.max(1,tw*.05);cx.beginPath();cx.ellipse(px,py,R*.7,R*.35,0,0,FX_TAU);cx.stroke();
  fxGlow(px,py-tw*.3,tw*1.6*(1-e*.5),c,(1-e));if(!f._s){f._s=1;fxDecal(f.x,f.y,1.6);shake=Math.min(1,shake+.5);FX_FLASH=Math.max(FX_FLASH,.25)}}
 else if(k==='beam'){const [a1,a2]=P(f.x,f.y),[b1,b2]=P(f.x2,f.y2),l=fxClamp(f.t/(f.T||.2),0,1),c=f.c||'#ffd27a';cx.globalAlpha=l*.5;cx.strokeStyle=c;cx.lineWidth=tw*.18;cx.beginPath();cx.moveTo(a1,a2-(f.z||0));cx.lineTo(b1,b2-(f.z2||0));cx.stroke();cx.globalAlpha=l;cx.strokeStyle='#fff';cx.lineWidth=Math.max(1,tw*.04);cx.stroke()}
 else if(f.x!=null){const [px,py]=P(f.x,f.y),l=fxClamp(f.t*2,0,1);fxGlow(px,py-(f.z||0),tw*.4,f.c||'#ffd27a',l)}
 cx.globalAlpha=1}
