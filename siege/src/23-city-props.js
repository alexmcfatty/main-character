// ---------- city props: cars, trees, lamps, signs, boats, and the live layer drawn under the buildings ----------
const CT_SGN=[]; // where the few signs went this paint
const CT_FONT='"Archivo","Arial Black",Arial,sans-serif';
// text on a wall: side 0 = left faces (runs down to the right), 1 = right faces (runs up to the right)
function ctWallText(t,p,side,size,c,align){cx.save();cx.transform(1,side?-.5:.5,0,1,p[0],p[1]);cx.font=`900 ${size}px ${CT_FONT}`;cx.textAlign=align||'center';cx.textBaseline='middle';cx.fillStyle=c;cx.fillText(t,0,0);cx.restore()}
// at most three small, dim signs, well apart
function ctSigns(b,k,r,h,hz,dist){if(dist>3.5||tw<14||CT_SGN.length>2||h<tw*.95||b.w<1.3||b.d<1.3)return;const x=b.x+b.w/2,y=b.y+b.d/2;if(CT_SGN.some(s=>Math.hypot(s[0]-x,s[1]-y)<11))return;
 const i=CT_SGN.length,side=b.x+b.w<-2?1:0,c=['#a87a3c','#9c4144','#8fb4bf'][i],w=['MERIDIAN','HOTEL','ANCHOR'][i];CT_SGN.push([x,y]);const F=side?k.rf:k.lf,len=side?b.d:b.w,p=F(.5,Math.min(.8,1-tw*.16/h)),sz=Math.min(tw*.15,len*tw*.34/(w.length*.7));
 ctWallText(w,p,side,sz,CT.day?'rgba(61,68,79,.75)':arRGBA(arMix(c,'#e0b775',.25),.8));if(!CT.day)BGFX.neon.push({x:p[0],y:p[1],r:tw*.55,c})}
function arLamp(x,y){const p=P(x,y),hh=tw*.85,day=CT.day,c=day?'#6a7078':'#14171b',lx=p[0]+tw*.12,ly=p[1]-hh;cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(p[0],p[1],tw*.07,tw*.035,0,0,7);cx.fill();
 arLn([p,[p[0],ly],[lx,ly]],c,Math.max(1,tw*.028));cx.fillStyle=day?'#9aa0a8':'#e0b775';cx.fillRect(lx-tw*.05,ly,tw*.08,Math.max(1,tw*.02));if(!day){cx.save();cx.globalCompositeOperation='lighter';arGlow(lx,ly+tw*.02,tw*.2,'#e0b775',.28);cx.restore()}}
// a car: body, cabin, wheels and lights. al = parked or driving along y; dir 1 = drives towards the viewer, -1 away, 0 parked
function ctCar(x,y,al,c,z,dir){const w=al?.44:.98,d=al?.98:.44,day=CT.day,sh=[Pz(x-.04,y-.04,z),Pz(x+w+.06,y-.04,z),Pz(x+w+.06,y+d+.06,z),Pz(x-.04,y+d+.06,z)];poly(sh,day?'rgba(20,24,32,.28)':'rgba(2,4,10,.5)');
 const wz=z+th*.1,hb=th*.27,m={t:arSh(c,.1),l:c,r:arSh(c,-.32),pat:0},k=arBox(x,y,w,d,wz,hb,m,{rim:true});
 const ca=al?[x+.05,y+.26,.34,.5]:[x+.26,y+.05,.5,.34],gl=day?'#5a626a':'#14171b',cb=arBox(ca[0],ca[1],ca[2],ca[3],wz+hb,th*.23,{t:arSh(c,.16),l:gl,r:arSh(gl,-.25),pat:0},{rim:false});arLn([cb.T[3],cb.T[2],cb.T[1]],'rgba(200,206,214,.16)',Math.max(.6,tw*.014));
 [[.2,0],[.78,0],[.2,1],[.78,1]].forEach(([u,f])=>{const long=al?1:0;if(f!==long)return;const L=f?k.rf:k.lf,q=L(u,0);cx.fillStyle='#07090e';cx.beginPath();cx.ellipse(q[0],q[1]+th*.02,tw*.055,tw*.062,0,0,7);cx.fill();cx.fillStyle='#50555c';cx.beginPath();cx.ellipse(q[0],q[1]+th*.02,tw*.022,tw*.026,0,0,7);cx.fill()});
 const E=al?k.lf:k.rf,head=dir>0,lc=head?'#d8c49a':'#8a3436';[.16,.84].forEach(u=>{arQ(E,u-.09,u+.09,.45,.78,day&&!dir?arSh(lc,-.1):lc);if(!day){const q=E(u,.6);cx.save();cx.globalCompositeOperation='lighter';if(dir)arGlow(q[0],q[1],tw*.13,head?'#e0b775':'#9c4144',.35);cx.restore()}})}
// ---------- trees: painted once as sprites, stamped into the city and redrawn over live traffic ----------
let CT_SPR={};const ctSprClear=()=>{CT_SPR={}};
function ctSpr(key,w,h,ax,ay,paint){let s=CT_SPR[key];if(s)return s;const c=document.createElement('canvas'),q=Math.min(2,DPR);c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);const g=c.getContext('2d');g.setTransform(q,0,0,q,0,0);const keep=[cx,ox,oy];cx=g;ox=ax;oy=ay;try{paint();if(CT_DIM<.99){g.setTransform(q,0,0,q,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(0,0,0,${1-CT_DIM})`;g.fillRect(0,0,w,h)}}finally{cx=keep[0];ox=keep[1];oy=keep[2]}return CT_SPR[key]={c,w,h,ax,ay,tw}}
function ctStamp(s,px,py,k){k=(k||1)*tw/s.tw;cx.drawImage(s.c,px-s.ax*k,py-s.ay*k,s.w*k,s.h*k)}
function ctTreeSpr(v,b){return ctSpr('tree'+v+(b||''),tw*1.3,tw*1.55,tw*.65,tw*1.35,()=>{const r=rng(900+v*31),X=ox,Y=oy,day=CT.day,L=CT.leaf;
 cx.fillStyle='rgba(0,0,0,.28)';cx.beginPath();cx.ellipse(X,Y,tw*.3,tw*.14,0,0,7);cx.fill();
 poly(foot(-.17,-.17,.34,0),day?'#8a8c8a':'#1a1c1f');
 cx.strokeStyle=CT.trunk;cx.lineCap='round';cx.lineWidth=tw*.055;cx.beginPath();cx.moveTo(X,Y-tw*.1);cx.lineTo(X,Y-tw*.5);cx.stroke();cx.lineWidth=tw*.03;cx.beginPath();cx.moveTo(X,Y-tw*.4);cx.lineTo(X-tw*.13,Y-tw*.62);cx.moveTo(X,Y-tw*.42);cx.lineTo(X+tw*.12,Y-tw*.64);cx.stroke();
 const blob=(n,c,dx,dy,sp,sz)=>{cx.fillStyle=c;for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*sp;cx.beginPath();cx.arc(X+dx+Math.cos(a)*d*tw,Y-tw*.78+dy+Math.sin(a)*d*tw*.8,tw*sz*(.7+r()*.6),0,7);cx.fill()}};
 blob(16,L[0],0,tw*.05,.28,.13);blob(14,L[1],-tw*.03,-tw*.03,.24,.1);blob(12,L[2],-tw*.09,-tw*.12,.17,.06);
 if(!day){cx.save();cx.globalCompositeOperation='source-atop';const g=cx.createLinearGradient(0,Y-tw*.45,0,Y-tw*.95);g.addColorStop(0,'rgba(224,183,117,.10)');g.addColorStop(1,'rgba(224,183,117,0)');cx.fillStyle=g;cx.fillRect(X-tw*.6,Y-tw*1.3,tw*1.2,tw*1.1);cx.restore()}})}
const ctTree=(x,y,v,k)=>{const p=P(x,y),d=CT_DIM;CT_DIM=1;try{ctStamp(ctTreeSpr(v%4,'b'),p[0],p[1],k)}finally{CT_DIM=d}};
function ctPark(b){const h=ctHaze(Math.max(0,-(b.x+b.w),-(b.y+b.d))),r=rng(b.seed),g=ctHz(CT.day?'#a3aaa4':'#1e2423',h);poly([P(b.x,b.y),P(b.x+b.w,b.y),P(b.x+b.w,b.y+b.d),P(b.x,b.y+b.d)],g);poly([P(b.x+b.w*.42,b.y),P(b.x+b.w*.58,b.y),P(b.x+b.w*.58,b.y+b.d),P(b.x+b.w*.42,b.y+b.d)],ctHz(CT.walk,h));
 cx.save();cx.globalAlpha=1-h*.75;const t=[];for(let i=0;i<Math.min(3,b.w*b.d*.5);i++)t.push([b.x+.3+r()*(b.w-.6),b.y+.3+r()*(b.d-.6),(r()*4)|0]);t.sort((a,c)=>a[0]+a[1]-c[0]-c[1]).forEach(q=>ctTree(q[0],q[1],q[2],.9));cx.restore()}
// four quiet street trees on the back sidewalks, redrawn live so traffic passes behind them
function ctFurniture(){[[7,-.6],[15,-.6],[-.6,7],[-.6,15]].forEach(([x,y],k)=>{ctTree(x,y,k,.85);BGFX.trees.push([x,y,k])})}

// ---------- lots that haven't come back yet, and terraces ----------
// below its own Manor level a lot is rubble, a dark empty shell, or (just before it opens) a building site with a crane
function ctUndone(b){const d=Math.max(0,-(b.x+b.w),-(b.y+b.d)),hz=ctHaze(d),r=rng(b.seed+9),day=CT.day,C=c=>ctHz(c,hz),soon=b.dev-CT_M<=1&&CT_M>=3;
 if(soon&&d<14){// a site: slabs on bare columns, a fence and a tower crane
  const h=tw*(d<4?.5:.9),n=d<4?2:3;poly([P(b.x,b.y),P(b.x+b.w,b.y),P(b.x+b.w,b.y+b.d),P(b.x,b.y+b.d)],C(day?'#a59a86':'#2a2a30'));for(let i=0;i<n;i++){for(const [u,v] of [[.12,.88],[.5,.88],[.88,.88],[.88,.5],[.88,.12]]){const p=Pz(b.x+b.w*u,b.y+b.d*v,i*h*.9);arLn([p,up(p,h*.9)],C(day?'#8e8a82':'#454b5a'),Math.max(1,tw*.05))}arBox(b.x+b.w*.06,b.y+b.d*.06,b.w*.88,b.d*.88,(i+1)*h*.9,tw*.05,{t:C(day?'#bdb8ad':'#4b5263'),l:C(day?'#a7a196':'#3b4152'),r:C(day?'#8a857b':'#282d3a'),pat:0},{rim:false})}
  if(r()<.7)ctCrane(b.x+b.w*.3,b.y+b.d*.3,tw*(d<4?2.6:3.6),r()<.5?1:-1,hz);return}
 if(r()<.45||d>9){// a dark empty shell, boarded up
  const h=tw*(d<4?.45+r()*.5:.7+r()*1.1),m={t:C(day?'#a29c92':'#262b3a'),l:C(day?'#9a8f82':'#2c3040'),r:C(day?'#7c7368':'#191d2a'),pat:0},k=arBox(b.x,b.y,b.w,b.d,0,h,m,{pat:0});arInset(b.x,b.y,b.w,b.d,h,.08,C(day?'#8b867d':'#1e2230'));
  if(d<6)for(const [L,len] of [[k.lf,b.w],[k.rf,b.d]]){const n=Math.max(1,Math.round(len*1.3));for(let i=0;i<n;i++)if(r()<.7){const u=(i+.5)/n;arQ(L,u-.09,u+.09,.3,.68,C(day?'#7d6a50':'#3a332d'));arLn([L(u-.09,.34),L(u+.09,.64)],C(day?'#5f5140':'#1e1b1c'),Math.max(.7,tw*.02))}}return}
 // cleared ground
 poly([P(b.x,b.y),P(b.x+b.w,b.y),P(b.x+b.w,b.y+b.d),P(b.x,b.y+b.d)],C(day?'#a79c85':'#25272c'));for(let i=0;i<5;i++){const x=b.x+.2+r()*(b.w-.5),y=b.y+.2+r()*(b.d-.5),s=.12+r()*.22;arBox(x,y,s,s*.8,0,tw*(.04+r()*.1),{t:C(day?'#b3a893':'#454552'),l:C(day?'#94866f':'#373742'),r:C(day?'#776b58':'#22222b'),pat:0},{rim:false})}}
function ctCrane(x,y,h,dir,hz){const c=ctHz(CT.day?'#c08a3a':'#8a6a34',hz),p=P(x,y),w=Math.max(1,tw*.035),T=[p[0],p[1]-h];arLn([p,T],c,w*1.6);cx.save();cx.globalAlpha=.6;for(let i=0;i<8;i++){const y0=p[1]-h*i/8;arLn([[p[0]-w*1.5,y0],[p[0]+w*1.5,y0-h/8]],c,w*.6)}cx.restore();
 const e=[T[0]+dir*h*.62,T[1]+h*.08*dir],b=[T[0]-dir*h*.22,T[1]-h*.03*dir],k=[T[0],T[1]-h*.14];arLn([b,e],c,w*1.4);arLn([b,k,e],c,w*.6);const m=[T[0]+dir*h*.42,T[1]+h*.054*dir];arLn([m,[m[0],m[1]+h*.3]],c,w*.5);cx.fillStyle=c;cx.fillRect(m[0]-w*1.6,m[1]+h*.3,w*3.2,w*1.6);cx.fillRect(b[0]-w*2,b[1],w*4,w*3);if(!CT.day&&BGFX.red.length<5)BGFX.red.push([k[0],k[1]])}
// a row of narrow brick terraces with pitched roofs, chimneys and a light over each door
function ctTerrace(b){const alongX=b.x+b.w<b.y+b.d?0:1,al=-(b.y+b.d)>-(b.x+b.w)?1:0,len=al?b.w:b.d,n=Math.max(2,Math.round(len/.8)),q=len/n,r=rng(b.seed),day=CT.day,cs=day?['#b9826c','#c9b08c','#a8766a','#b9a58e']:['#6d4038','#6a5a48','#59383c','#564c46'],rf=day?['#6a7686','#8b5a4c']:['#2f3d58','#4d2f2f'];void alongX;
 for(let i=0;i<n;i++){const x=al?b.x+i*q:b.x,y=al?b.y:b.y+i*q,w=al?q:b.w,d=al?b.d:q,c=cs[(r()*4)|0],h=tw*(.62+.06*((i*7)%3)),k=arBox(x,y,w,d,0,h,{t:c,l:c,r:arSh(c,-.35),pat:0},{pat:tw>26?'brick':0,seed:i+b.seed});
  arHip(x,y,w,d,h,tw*.26,.3,rf[i%2],arSh(rf[i%2],-.3),arSh(rf[i%2],.12));const L=al?k.lf:k.rf,on=!day&&r()<.35+.05*CT_M;for(const u of [.28,.72])arQ(L,u-.13,u+.13,.56,.84,on||!day&&r()<.3?'#d9ab68':day?'#5f6a74':'#141a28');arQ(L,.6,.84,0,.4,['#3d7d68','#8a4238','#3f659a'][(r()*3)|0]);arQ(L,.14,.44,.12,.4,on?'#c9a468':day?'#5f6a74':'#141a28');arQ(L,0,1,.44,.49,arSh(c,.2));
  const s=Pz(x+w*.25,y+d*.25,h+tw*.14);cx.fillStyle=arSh(c,-.2);cx.fillRect(s[0]-tw*.05,s[1]-tw*.16,tw*.1,tw*.2)}}
// the old green and cream tram: two cars, warm windows
function ctTramSpr(){return ctSpr('tram',tw*4.4,tw*3.2,tw*2.2,tw*1.1,()=>{const day=CT.day,z=th*.12;for(const x of [-1.75,.1]){const k=arBox(x,-.02,1.7,.5,z,tw*.3,{t:day?'#d8cdb0':'#8d8468',l:day?'#4f7f5f':'#2f5a46',r:day?'#3f684e':'#1f3d33',pat:0},{rim:true});arQ(k.lf,0,1,.46,.86,day?'#d8cdb0':'#8d8468');for(let i=0;i<6;i++)arQ(k.lf,.05+i*.157,.05+i*.157+.11,.5,.82,day?'#5a6a76':'#f0c67c');arQ(k.rf,.12,.88,.5,.84,day?'#5a6a76':'#f0c67c');arQ(k.rf,.36,.64,.14,.3,'#ffe3a8');arBox(x+.3,.1,1.1,.26,z+tw*.3,tw*.04,{t:day?'#bdb39a':'#6f6850',l:'#5c5644',r:'#3d392d',pat:0},{rim:false})}
 const a=Pz(-.5,.23,z+tw*.34);arLn([a,[a[0]+tw*.12,a[1]-tw*.2],[a[0]+tw*.26,a[1]-tw*.22]],day?'#5a626a':'#7f8aa0',Math.max(.8,tw*.02))})}
// from level 8 a helicopter crosses the city now and then
const CT_HELI={t:12};
function ctHeliPass(dt){const h=CT_HELI;h.t-=dt;if(h.t>0)return;const u=-h.t/16;if(u>1){h.t=35+Math.random()*40;return}if(typeof BATTLE!=='undefined'&&BATTLE)return;h.u=u}
function ctHeliDraw(){const h=CT_HELI;if(RM||CT_M<8||h.t>0||typeof BATTLE!=='undefined'&&BATTLE)return;const u=-h.t/16,x=W*(1.1-u*1.25),y=H*(.12+.10*Math.sin(u*3)),s=tw*.5,day=CT.day;cx.save();cx.translate(x,y);cx.rotate(-.06);cx.fillStyle=day?'#4a5568':'#1b2233';cx.beginPath();cx.ellipse(0,0,s*.62,s*.3,0,0,7);cx.fill();cx.fillRect(s*.4,-s*.12,s*1.05,s*.13);cx.fillRect(s*1.36,-s*.34,s*.12,s*.4);cx.fillStyle=day?'#a9c0d4':'#c9a468';cx.beginPath();cx.ellipse(-s*.3,-s*.05,s*.26,s*.17,0,0,7);cx.fill();cx.strokeStyle=cx.fillStyle=day?'#4a5568':'#1b2233';cx.lineWidth=Math.max(1,s*.06);cx.beginPath();cx.moveTo(-s*.4,s*.44);cx.lineTo(s*.4,s*.44);cx.moveTo(-s*.2,s*.26);cx.lineTo(-s*.2,s*.44);cx.moveTo(s*.2,s*.26);cx.lineTo(s*.2,s*.44);cx.moveTo(0,-s*.3);cx.lineTo(0,-s*.44);cx.stroke();
 const w=s*1.25*Math.abs(Math.cos(TIME*34))+s*.2;cx.globalAlpha=.5;cx.beginPath();cx.ellipse(0,-s*.45,w,s*.07,0,0,7);cx.fill();cx.restore();if(!day&&TIME%1<.5){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.8;cx.drawImage(fxSoftSpr('#c8504a'),x+s*1.3-s*.4,y-s*.7,s*.8,s*.8);cx.restore()}}

// ---------- the edge of the plot and what's still lying about outside it (painted into the ground layer) ----------
function grWeed(x,y,i,k){const p=P(x,y),r=rng(i*13+5),day=CT.day,s=tw*(k||1);cx.lineCap='round';cx.lineWidth=Math.max(.8,s*.028);for(let j=0;j<6;j++){const a=-1.57+(r()-.5)*1.7,l=s*(.07+r()*.11);cx.strokeStyle=(day?['#6d8a48','#86a058','#5b7a40']:['#38523d','#456346','#2c4536'])[j%3];cx.beginPath();cx.moveTo(p[0]+(r()-.5)*s*.12,p[1]+(r()-.5)*s*.05);cx.quadraticCurveTo(p[0]+Math.cos(a)*l*.4,p[1]+Math.sin(a)*l*.8,p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l);cx.stroke()}}
// litter lying about the first two lots: planks, cans, a newspaper, half a brick
function grScrap(x,y,i){const p=P(x,y),s=tw,r=rng(i*31+7),a=(r()-.5)*1.2;cx.save();cx.translate(p[0]+s*.1,p[1]+s*.05);cx.rotate(a);const k=i%4;if(k===0){cx.fillStyle='rgba(0,0,0,.4)';cx.fillRect(-s*.16,s*.012,s*.34,s*.04);cx.fillStyle=CT.day?'#a07c50':'#6f5538';cx.fillRect(-s*.17,-s*.02,s*.34,s*.036)}else if(k===1){cx.fillStyle=CT.day?'#ece4d0':'#a8a294';cx.fillRect(-s*.07,-s*.035,s*.14,s*.07);cx.fillStyle='rgba(20,18,26,.5)';for(let j=0;j<3;j++)cx.fillRect(-s*.05,-s*.022+j*s*.018,s*.1,s*.007)}else if(k===2){for(const [u,c] of [[-.05,'#a8453a'],[.05,'#7c868e']]){cx.fillStyle=c;cx.fillRect(s*u-s*.018,-s*.03,s*.036,s*.05);cx.fillStyle='#c9ced4';cx.fillRect(s*u-s*.018,-s*.038,s*.036,s*.012)}}else{cx.fillStyle=CT.day?'#b56a4c':'#7d4a38';cx.fillRect(-s*.05,-s*.03,s*.1,s*.05);cx.fillStyle='rgba(255,226,196,.25)';cx.fillRect(-s*.05,-s*.03,s*.1,s*.014)}cx.restore()}
const GR_JUNK={
 rubble(x,y,r){const c=CT.day?['#a99a86','#8d7a66','#b9836c']:['#4c4a50','#3d3a40','#59403a'];for(let i=0;i<9;i++){const s=.1+r()*.16;arBox(x+(r()-.5)*.8,y+(r()-.5)*.6,s,s*.8,0,tw*(.05+r()*.1),{t:arSh(c[i%3],.12),l:c[i%3],r:arSh(c[i%3],-.35),pat:0},{rim:false})}},
 skip(x,y){const c=CT.day?'#c08a3a':'#8f6a2c',a=arBox(x-.5,y-.28,1,.56,tw*.03,tw*.26,{t:arSh(c,.1),l:c,r:arSh(c,-.35),pat:0},{rim:true});arInset(x-.5,y-.28,1,.56,a.Z,.06,CT.day?'#5c4d3c':'#1b181a');for(const u of [.2,.4,.6,.8])arLn([a.lf(u,0),a.lf(u,1)],'rgba(0,0,0,.28)',Math.max(.7,tw*.02));for(const [u,v,s] of [[-.22,0,.2],[.1,-.05,.26],[.28,.08,.16]])arBox(x+u-.08,y+v-.08,s,s*.7,a.Z-tw*.05,tw*.1,{t:CT.day?'#b3a792':'#5a5660',l:CT.day?'#96876f':'#454149',r:'#2c2930',pat:0},{rim:false})},
 sign(x,y,r,t){const p=P(x,y),h=tw*.62,w=tw*.62,H=tw*.36,c=CT.day?'#5f5142':'#4a4038';for(const d of [-.42,.42])arLn([[p[0]+d*w,p[1]+d*w*.5],[p[0]+d*w,p[1]+d*w*.5-h]],c,Math.max(1.2,tw*.045));cx.save();cx.transform(1,.5,0,1,p[0],p[1]-h*.72);cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(-w*.6+1.5,-H/2+1.5,w*1.2,H);cx.fillStyle=t==='SOLD'?'#a5403c':CT.day?'#efe6d2':'#d6cbb2';cx.fillRect(-w*.6,-H/2,w*1.2,H);cx.fillStyle=t==='SOLD'?'#f3e8d4':'#7c2f2f';cx.textAlign='center';cx.textBaseline='middle';const q=t.split(' ');cx.font=`900 ${tw*(t.length>10?.15:.185)}px ${CT_FONT}`;q.forEach((s,i)=>cx.fillText(s,0,(i-(q.length-1)/2)*tw*.165+tw*.01));cx.restore()},
 tyres(x,y){for(const [a,b,n] of [[0,0,3],[.3,.16,1],[-.08,.34,2]])for(let i=0;i<n;i++){const p=P(x+a,y+b),Y=p[1]-i*tw*.065;cx.fillStyle=i%2?'#23262e':'#1a1c23';cx.beginPath();cx.ellipse(p[0],Y,tw*.15,tw*.085,0,0,7);cx.fill();cx.strokeStyle='rgba(180,190,210,.22)';cx.lineWidth=1;cx.beginPath();cx.ellipse(p[0],Y-tw*.02,tw*.13,tw*.07,0,3.4,6);cx.stroke();if(i===n-1){cx.fillStyle='#0b0c11';cx.beginPath();cx.ellipse(p[0],Y-tw*.012,tw*.07,tw*.036,0,0,7);cx.fill()}}},
 pipes(x,y){for(const [a,z] of [[0,0],[.26,0],[.13,.2]]){const p=Pz(x+a,y+.7,tw*(z+.1)),q=Pz(x+a,y,tw*(z+.1)),c=CT.day?'#aaa59a':'#4d525f';arLn([q,p],c,tw*.2);arLn([[q[0]-tw*.04,q[1]-tw*.06],[p[0]-tw*.04,p[1]-tw*.06]],arSh(c,.18),tw*.04);cx.fillStyle=arSh(c,.1);cx.beginPath();cx.ellipse(p[0],p[1],tw*.1,tw*.11,0,0,7);cx.fill();cx.fillStyle='#0c0e15';cx.beginPath();cx.ellipse(p[0],p[1],tw*.068,tw*.078,0,0,7);cx.fill()}},
 loo(x,y){const c=CT.day?'#4f86a0':'#2f5a72',k=arBox(x-.17,y-.17,.34,.34,0,tw*.46,{t:arSh(c,.3),l:c,r:arSh(c,-.35),pat:0},{rim:true});arQ(k.lf,.18,.82,.04,.88,arSh(c,.14));arQ(k.lf,.3,.7,.7,.8,arSh(c,-.4));const p=k.lf(.7,.44);cx.fillStyle='#d9c39a';cx.fillRect(p[0]-1,p[1]-1,2,2)},
 wreck(x,y){ctCar(x-.2,y-.5,true,CT.day?'#8a7362':'#4d3a36',0,0)},
 pallets(x,y){for(let i=0;i<4;i++)arBox(x-.24+(i%2)*.03,y-.24,.5,.46,i*tw*.06,tw*.035,{t:CT.day?'#b8925f':'#6d543a',l:CT.day?'#97744a':'#533f2c',r:CT.day?'#6f5535':'#34271d',pat:0},{rim:false})}};
// fixed spots on the 22 x 22 block; a spot vanishes once the plot reaches it
const GR_SPOTS=(()=>{const r=rng(2207),k=['rubble','pallets','rubble','tyres','skip','pipes','rubble','loo','wreck','rubble','sign','pallets','tyres'],q=[];let n=0;for(let i=0;i<900&&q.length<56;i++){const x=.7+r()*(22-1.4),y=.7+r()*(22-1.4),e=Math.min(x,y,22-x,22-y);if(e>4.4||q.some(s=>Math.hypot(s[1]-x,s[2]-y)<1.7))continue;q.push([k[n++%k.length],x,y,(r()*1e4)|0])}return q.sort((a,b)=>a[1]+a[2]-b[1]-b[2])})();
function grFence(a,b,seed,gate){const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1]))),h=tw*.46,day=CT.day,r=rng(seed),L=t=>P(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),pc=day?'#7d858f':'#6c7890';
 for(let i=0;i<n;i++){const p=L(i/n),q=L((i+1)/n),gap=r()<.07||gate&&gate(i/n,(i+1)/n);if(!gap){cx.save();poly([p,q,up(q,h),up(p,h)],day?'rgba(120,130,142,.10)':'rgba(120,140,176,.07)');cx.clip();cx.strokeStyle=day?'rgba(80,88,100,.42)':'rgba(150,168,204,.22)';cx.lineWidth=Math.max(.5,tw*.012);cx.beginPath();const s=tw*.1,x0=Math.min(p[0],q[0]),y0=Math.min(p[1],q[1])-h,W0=Math.abs(p[0]-q[0]),H0=Math.abs(p[1]-q[1])+h;for(let k=-H0;k<W0;k+=s){cx.moveTo(x0+k,y0);cx.lineTo(x0+k+H0,y0+H0);cx.moveTo(x0+k+H0,y0);cx.lineTo(x0+k,y0+H0)}cx.stroke();cx.restore();arLn([up(p,h),up(q,h)],pc,Math.max(.8,tw*.022));
   if(r()<.13){const m=[(p[0]+q[0])/2,(p[1]+q[1])/2-h*.55],sl=(q[1]-p[1])/(q[0]-p[0]);cx.save();cx.transform(1,sl,0,1,m[0],m[1]);cx.fillStyle=day?'#e9dfc8':'#b9ae94';cx.fillRect(-tw*.17,-tw*.09,tw*.34,tw*.18);cx.fillStyle='#8a3a36';cx.fillRect(-tw*.17,-tw*.09,tw*.34,tw*.055);cx.restore()}}
  arLn([p,up(p,h*1.06)],pc,Math.max(1,tw*.034))}const e=L(1);arLn([e,up(e,h*1.06)],pc,Math.max(1,tw*.034))}
function grHedge(x,y,w,d){const c=CT.day?'#5d8a56':'#2f5a42',k=arBox(x,y,w,d,0,tw*.15,{t:arSh(c,.12),l:c,r:arSh(c,-.3),pat:0},{rim:false}),r=rng((x*31+y*17)|0);cx.fillStyle=arSh(c,.26);for(let i=0;i<Math.max(w,d)*9;i++){const p=Pz(x+r()*w,y+r()*d,tw*.15);cx.fillRect(p[0],p[1],Math.max(1,tw*.03),Math.max(1,tw*.022))}arLn([k.T[3],k.T[2],k.T[1]],arRGBA(arSh(c,.35),.6),Math.max(.6,tw*.015))}
function grEdge(g,M,p,net){const day=CT.day,C=grCol(M),T5=Math.min(4,(M-1)>>1),{a,b}=p,ring=a,gx=net.gate,inG=(x,y,m)=>gx&&Math.hypot(x-gx[0],y-gx[1])<m;
 // back fence first, then junk from back to front, then the plot's kerb
 if(ring>=1){grFence([0,0],[N,0],11);grFence([0,0],[0,N],12)}
 const junk=fr=>{if(ring>0)for(const [k,x,y,s] of GR_SPOTS){if((x>b||y>b)!==fr)continue;const m=k==='sign'?.85:.62;if(x>a-m&&x<b+m&&y>a-m&&y<b+m||x<.5||y<.5||x>N-.5||y>N-.5||inG(x,y,1.6))continue;const q=P(x,y);cx.fillStyle='rgba(0,0,0,.28)';cx.beginPath();cx.ellipse(q[0],q[1],tw*.42,tw*.2,0,0,7);cx.fill();GR_JUNK[k](x,y,rng(s),s%3?'FOR LEASE':'COMING SOON');if(s%2)grWeed(x+.35,y+.3,s)}};junk(false);
 if(ring>0){const r=rng(405);for(let i=0;i<150;i++){const x=.3+r()*(N-.6),y=.3+r()*(N-.6);if(x>a-.25&&x<b+.25&&y>a-.25&&y<b+.25)continue;grWeed(x,y,i,1.15)}}
 // the kerb: a low raised lip on the two near sides, a line on the far ones
 const kh=tw*[.05,.07,.09,.1,.11][T5],kc=[day?'#8a7a62':'#5a4a3a',day?'#a8705a':'#7a4c3e',day?'#cdbd98':'#8f8060',day?'#d6ccb4':'#8d8a86',day?'#e3d6b6':'#a3906c'][T5],m={t:arSh(kc,.22),l:kc,r:arSh(kc,-.35),pat:0},w=.14;
 const run=(x0,y0,x1,y1)=>{const alX=y0===y1,len=alX?x1-x0:y1-y0,st=T5===0?1:len;for(let i=0;i<len-.01;i+=st){const u=Math.min(st,len-i),mis=rng(i*17+x0*3+y0*5+M)();if(M===1?mis<.5:M===2&&mis<.22)continue;const j=T5===0?(rng(i*7+x0+y0)()-.5)*.05:0;arBox(alX?x0+i+(T5?0:.03):x0+j,alX?y0+j:y0+i+(T5?0:.03),alX?u-(T5?0:.06):w,alX?w:u-(T5?0:.06),0,kh,m,{rim:false,pat:0})}if(M>2)arLn(alX?[Pz(x0,y0+w,kh),Pz(x1,y0+w,kh)]:[Pz(x0+w,y0,kh),Pz(x0+w,y1,kh)],T5===4?arRGBA(C.k,.95):arRGBA(arSh(kc,.45),.7),Math.max(.8,tw*.022))};
 const near=(sx)=>{const hw=.75,on=gx&&(sx?gx[1]>b-.6:gx[0]>b-.6&&!(gx[1]>b-.6)),c=gx?(sx?gx[0]:gx[1]):0,seg=(u,v)=>{if(v-u<.05)return;if(sx)run(u,b,v,b);else run(b,u,b,v)};if(on){seg(a-w,c-hw);seg(c+hw,b+w)}else seg(a-w,b+w);return on?c:null};
 run(a-w,a-w,b,a-w);run(a-w,a,a-w,b);
 // planted edges from level 7
 if(T5>=3){const o=M===10?.42:.46;for(let i=0;i<p.n-1;i+=2.2){const l=Math.min(1.7,p.n-i-.3);grHedge(a+i+.2,a-o,l,.24);grHedge(a-o,a+i+.2,.24,l)}}
 const cy=near(true),cx0=near(false);void cx0;
 if(T5>=3){for(let i=0;i<p.n-1;i+=2.2){const l=Math.min(1.7,p.n-i-.3),q=a+i+.2;if(!(gx&&gx[1]>b-.6&&q<gx[0]+1&&q+l>gx[0]-1))grHedge(q,b+.2,l,.24);if(!(gx&&!(gx[1]>b-.6)&&q<gx[1]+1&&q+l>gx[1]-1))grHedge(b+.2,q,.24,l)}}
 junk(true);
 // gate posts where the main avenue leaves the plot
 if(gx){const bot=cy!=null,ps=bot?[[gx[0]-.78,b+.06],[gx[0]+.78,b+.06]]:[[b+.06,gx[1]-.78],[b+.06,gx[1]+.78]],h=tw*[.34,.42,.5,.56,.64][T5];for(const [x,y] of ps){const q=arBox(x-.13,y-.13,.26,.26,0,h,m,{pat:T5===1?'brick':0});arBox(x-.17,y-.17,.34,.34,h,tw*.05,{t:arSh(kc,.35),l:arSh(kc,.1),r:arSh(kc,-.25),pat:0},{rim:false});void q;if(T5>=1){const l=Pz(x,y,h+tw*.13);cx.fillStyle=day?'#fff2cf':'#ffe3a8';cx.beginPath();cx.arc(l[0],l[1],tw*.065,0,7);cx.fill();if(!day){cx.save();cx.globalCompositeOperation='lighter';arGlow(l[0],l[1],tw*.5,'#ffc46b',.4);cx.restore()}}}}
 // bollards along the near kerb for the paved years
 if(T5===2)for(let i=1;i<p.n;i+=1){for(const [x,y] of [[a+i,b+.24],[b+.24,a+i]]){if(inG(x,y,1.1))continue;const q=P(x,y);arLn([q,up(q,tw*.15)],day?'#5a626a':'#2a3348',Math.max(1.4,tw*.06));arLn([up(q,tw*.12),up(q,tw*.15)],'#c79a4b',Math.max(1.4,tw*.06))}}
 if(ring>=1){grFence([0,N],[N,N],13,(u,v)=>gx&&gx[1]>b-.6&&gx[0]>u*N-.9&&gx[0]<v*N+.9);grFence([N,0],[N,N],14,(u,v)=>gx&&!(gx[1]>b-.6)&&gx[1]>u*N-.9&&gx[1]<v*N+.9)}}

// ---------- live layer: drawn on the ground, under every building and raider ----------
// traffic comes back with the district: from = the Manor level each one starts turning up at
const CT_CARS=[{l:0,p:.2,s:.8,c:0,from:2},{l:3,p:.65,s:.7,c:1,from:3},{l:1,p:.4,s:.75,c:2,from:4},{l:2,p:.1,s:.85,c:3,from:5},{l:0,p:.75,s:.72,c:4,from:6},{l:3,p:.15,s:.9,c:0,from:7},{l:2,p:.6,s:.7,c:1,from:8},{l:1,p:.9,s:.62,c:9,from:5,tram:1}];
// lanes: [along y?, fixed coordinate, direction]
const CT_LANE=[[1,-2.72,1],[0,-2.72,-1],[1,N+1.42,-1],[0,N+1.42,1]];
function ctCarSpr(al,dir,c){return ctSpr('car'+al+dir+c,tw*1.9,tw*1.5,tw*.95,tw*.6,()=>ctCar(0,0,!!al,(CT.day?['#5f7da3','#a4504c','#b8b2a4','#4f7f78','#c79a4b']:['#3a4966','#6b2f34','#3b4250','#2f5250','#8a6a2e'])[c],0,dir))}
function ctLive(dt){const k=tw/BGo.tw,lt=LT(),K=Math.max(2,th*.24),off=(x,y,m)=>x<-m||x>W+m||y<-m||y>H+m;cx.save();
 if(!RM){const a=-9,b=N+9,span=b-a;for(const c of CT_CARS){if(CT_M<c.from)continue;const L=CT_LANE[c.l],al=L[0],dir=L[2];c.p+=dt*c.s*1.7/span;if(c.p>1){c.p-=1;if(!c.tram)c.c=(c.c+1)%5}const u=dir>0?a+c.p*span:b-c.p*span,x=al?L[1]:u,y=al?u:L[1],p=P(x,y);if(off(p[0],p[1],tw*2))continue;
   if(!lt){const h=P(x+(al?.22:dir*.95+.5),y+(al?dir*.95+.5:.22));cx.globalCompositeOperation='lighter';cx.globalAlpha=.10;cx.drawImage(fxSoftSpr('#e0b775'),h[0]-tw*.75,h[1]+K-tw*.38,tw*1.5,tw*.76);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
   if(c.tram)ctStamp(ctTramSpr(),p[0],p[1]+K);else ctStamp(ctCarSpr(al,dir,c.c),p[0],p[1]+K)}
  for(const t of BGFX.trees){const p=P(t[0],t[1]);if(!off(p[0],p[1],tw*1.5))ctStamp(ctTreeSpr(t[2]),p[0],p[1],.85)}
  if(CT_M>=8)ctHeliPass(dt)}
 // steam from the vents
 const sm=fxSmokeSpr(1);BGFX.steam.forEach(([sx,sy],i)=>{const [x,y]=bgS(sx,sy);if(off(x,y,tw*2))return;for(let j=0;j<(RM?2:4);j++){const ph=RM?(j+.5)/2:((TIME*.2+j/4+i*.37)%1),r=tw*(.16+ph*.55);cx.globalAlpha=(lt?.08:.10)*(1-ph)*Math.min(1,ph*5);cx.drawImage(sm,x+ph*tw*.5-r,y-ph*tw*1.5-r,r*2,r*2)}});cx.globalAlpha=1;
 if(lt){// slow cloud shadows
  if(!RM)for(let i=0;i<3;i++){const u=((TIME*.012+i*.37)%1)*1.6-.3,x=u*W,y=H*(.25+.3*i),r=Math.max(W,H)*.22;cx.globalAlpha=.05;cx.drawImage(fxDiscSpr(),x-r,y-r*.42,r*2,r*.84)}cx.restore();return}
 cx.globalCompositeOperation='lighter';
 // the signs' faint spill
 BGFX.neon.forEach(n=>{const [x,y]=bgS(n.x,n.y),r=n.r*k;if(off(x,y,r))return;cx.globalAlpha=.13;cx.drawImage(fxSoftSpr(n.c),x-r,y-r,r*2,r*2)});
 // aviation lights
 BGFX.red.forEach(([sx,sy],i)=>{const [x,y]=bgS(sx,sy);if(off(x,y,9)||!(RM||((TIME*.7+i*.31)%1.6)<.5))return;const r=tw*.12;cx.globalAlpha=.4;cx.drawImage(fxSoftSpr('#9c4144'),x-r,y-r,r*2,r*2);});
 // lamp light shimmering on the harbour
 if(!RM)BGFX.shim.forEach(([sx,sy],i)=>{const [x,y]=bgS(sx,sy);if(off(x,y,tw))return;const rl=CT_M>=7?7:4;for(let j=0;j<rl;j++){const w=tw*(.2+.13*Math.sin(TIME*2.2+j*1.7+i))*(rl>4?1.5:1);cx.globalAlpha=(rl>4?.22:.09)*(1-j/rl);cx.fillStyle=rl>4?['#ffc46b','#ff9d6b','#9fc8ee'][i%3]:'#e0b775';cx.fillRect(x-w/2+Math.sin(TIME*1.3+j)*tw*.06,y+j*tw*.2,w,Math.max(1,tw*.03))}});
 if(!RM){// rain landing on the paving
  if(SPLASH.length<10&&Math.random()<dt*12)SPLASH.push({x:Math.random()*N,y:Math.random()*N,t:0});
  cx.lineWidth=1;cx.strokeStyle='#9aa0a8';for(let i=SPLASH.length-1;i>=0;i--){const s=SPLASH[i];s.t+=dt;if(s.t>.35){SPLASH.splice(i,1);continue}const f=s.t/.35,q=P(s.x,s.y),rr=tw*.13*f;cx.globalAlpha=.22*(1-f);cx.beginPath();cx.ellipse(q[0],q[1],rr,rr*.45,0,0,7);cx.stroke()}}
 cx.restore()}
