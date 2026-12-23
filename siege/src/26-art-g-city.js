// ---------- Flats: four kinds of home, picked by where they stand, so a street never repeats ----------
// 1 terrace, 2 walk-up, 3 corner shop with a flat above, 4 small tower
const bzHash=(x,y)=>{const v=Math.sin(Math.round(x*2)*12.9898+Math.round(y*2)*78.233)*43758.5453;return v-Math.floor(v)};
ARV.flats=o=>o._v||1+Math.floor(bzHash(o.x+3,o.y+1)*4);
const BZFL=[0,[.66,.82,.95,1.1,1.28,1.45],[.72,.92,1.08,1.24,1.42,1.62],[.7,.84,.98,1.12,1.28,1.46],[.92,1.1,1.28,1.46,1.66,1.86]];
function arFlats(l,o,v){const L=kLv(l),W=bzWl(L),R=BZK.flats,H=BZFL[v][L-1],r=bzR(v*7,L*0+3);
 bzBase(L,1,{k:.95,pools:[[.5,.98,.3,.24]]});
 const wash=(a,b,n)=>{arLn([a,[(a[0]+b[0])/2,(a[1]+b[1])/2+tw*.02],b],'#e8e2d4',Math.max(.6,tw*.011));for(let i=0;i<n;i++){const t=(i+.6)/(n+.2),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+tw*.012,c=['#f4ead2','#c0443c','#5f8fc0','#e0a83c','#f4ead2'][(i+v)%5],w=tw*.05,h=tw*(i%2?.085:.065);poly([[x-w/2,y],[x+w/2,y+w*.25],[x+w/2,y+h+w*.25],[x-w/2,y+h]],c)}};
 kBody(()=>{
  if(v===1){// terrace: two narrow houses, neighbours who don't speak
   const cs=[arMix(W.c,'#b04a36',L<4?.3:.72),arMix(W.c,L<2?'#8d7a62':'#efe0bc',.62)],dr=['#2f6f86','#b03a34'],y=.1,d=.7;
   for(let k=0;k<2;k++){const x=.05+k*.45,w=.45,h=H-(k?.0:.06)*(L>1?1:0),m={c:cs[k],pat:k&&L>1?0:W.pat},F=bzBox(x,y,w,d,0,h,m,{sd:3+k}),n=L>=5?3:L>=2?2:1,fl=h/n;
    if(k===1||1)bzIn(F.l,(a,b)=>{const f=b/n;bqDoor(a*.12,a*.27,f*.72,dr[k],{fr:W.tr,tr:L>=3});bqWin(a*.56,f*.26,a*.3,f*.46,{lit:1,fr:W.tr,mx:2,mw:1.5});for(let j=1;j<n;j++)for(let i=0;i<2;i++)bqWin(a*(.12+i*.46),f*(j+.22),a*.28,f*.5,{lit:(i+j+k)%3!==0,fr:W.tr,mx:2,mw:1.5,sill:W.tr,box:L>=4&&i===k})});
    if(k)bzIn(F.r,(a,b)=>{const f=b/n;for(let j=0;j<n;j++)for(let i=0;i<2;i++)bqWin(a*(.14+i*.44),f*(j+.24),a*.24,f*.46,{lit:(i+j)%2===0,fr:W.tr,mx:2,mw:1.5,sill:W.tr})});
    bzGab(x,y,w,d,h,.24+.015*L,'y',R,m,{ov:.045,rows:4,fc:W.tr,gab:(a,b)=>{bqO(a/2,b*.36,5,L>=2?'#ffd48a':'#2a3458',W.tr,2.4)}});
    // little front verandah
    if(L>=2){const f=bzFace([x,y+d],[x+w,y+d],0,fl);const c0=k?'#4a7a78':'#8a4a5a';for(const u of k?[w-.05]:[.04,w-.0]){const a=f.at(u,0,.13);bzRod(a,f.at(u,fl*.84,.13),W.tr,Math.max(1,tw*.024))}const q=[f.at(.01,fl*.98,0),f.at(w-.01,fl*.98,0),f.at(w-.01,fl*.84,.16),f.at(.01,fl*.84,.16)];poly(q,arMix(c0,'#fff0d8',.1));for(let i=1;i<5;i++)arLn([kLp(q[0],q[1],i/5),kLp(q[3],q[2],i/5)],'rgba(14,14,40,.35)',Math.max(.6,tw*.01));arLn([q[3],q[2]],W.tr,Math.max(.9,tw*.022))}}
   bzChim(.52,.36,H+.1,.26,.1);if(L>=3)bzChim(.95-.04,.3,H,.24,.08);if(L<=2)bzChair(.78,.93,0,'#4a8a78')}
  else if(v===2){// walk-up: balconies, and everyone's washing
   const x=.08,y=.08,w=.8,d=.72,m={c:arMix(W.c,'#a5452f',L<4?.35:.74),pat:'brick'},F=bzBox(x,y,w,d,0,H,m,{sd:8}),n=L>=5?4:L>=2?3:2,fl=H/n;if(L>=3)bzBand(F,0,fl*.92,L>=5?'#4c5a7c':W.tr);if(L>=3)bzBand(F,fl*.92,fl,W.tr,.02);
   bzIn(F.l,(a,b)=>{const f=b/n;bqDoor(a*.08,a*.18,f*.7,'#35608a',{fr:W.tr,tr:1});bqWin(a*.44,f*.25,a*.42,f*.42,{lit:1,fr:W.tr,mx:3,mw:1.5});for(let j=1;j<n;j++){bqWin(a*.08,f*(j+.24),a*.16,f*.46,{lit:(j+L)%2===0,fr:W.tr,mw:1.4,my:2,sill:W.tr});bqWin(a*.4,f*(j+.08),a*.24,f*.66,{lit:(j+L)%3!==0,fr:W.tr,mx:2,mw:1.5});bqWin(a*.7,f*(j+.24),a*.18,f*.46,{lit:j%2===1,fr:W.tr,mw:1.5})}});
   bzIn(F.r,(a,b)=>{const f=b/n;for(let j=0;j<n;j++)for(let i=0;i<2;i++)bqWin(a*(.13+i*.44),f*(j+.24),a*.28,f*.46,{lit:(i*3+j+L)%3!==1,fr:W.tr,mx:2,mw:1.5,sill:W.tr})});
   for(let j=1;j<n;j++){const b=F.l,z=fl*j;bzOn(b,.27,z-.03,.49,.045,.13,W.tr);const rc=L>=6?BZBR:L>=4?'#3a4a6e':'#4a4458',P0=b.at(.28,z+.02,.12),P1=b.at(.75,z+.02,.12),up2=tw*.62*.12;for(let i=0;i<=7;i++){const p=kLp(P0,P1,i/7);arLn([p,[p[0],p[1]-up2]],rc,Math.max(.7,tw*.014))}arLn([[P0[0],P0[1]-up2],[P1[0],P1[1]-up2]],arMix(rc,'#fff0d8',.25),Math.max(.9,tw*.022));if((j+L)%2===0||j===1)wash([P0[0]-tw*.01,P0[1]-up2*1.1],[P1[0]+tw*.01,P1[1]-up2*1.1],4)}
   bzFlat(bzBR(x,y,w,d),H,R,{tr:W.tr,cp:.09});bzTank(.32,.3,H,.75+.05*L,L>=5?BZCU:'#9a6a44');if(L>=2)bzBox(.55,.2,.22,.2,H,.17,{c:m.c},{top:R});if(L>=4){const a=bzP(.2,.74,H+.26),b=bzP(.82,.74,H+.26);bzPole(.2,.74,H,.28,W.tr,.02);bzPole(.82,.74,H,.28,W.tr,.02);bzStr(a,b,5,.05)}}
  else if(v===3){// corner shop
   const c=arMix(W.c,'#e0a45c',L<4?.5:.6),R0=bzCh(.07,.07,.8,.8,.24),F=bzSol(R0,0,H,{c,pat:L===1?'brick':L<4?0:W.pat},{sd:5}),g=.36,ac=['#3f7a6a','#b0403a','#b0403a','#2f6f8a','#2f6f8a','#35466e'][L-1];
   F.forEach((f,i)=>{bzIn(f,(a,b)=>{const gg=g*100;bqR(0,0,a,gg*.2,arMix(ac,BZN,.3));if(i===1){bqDoor(a*.2,a*.6,gg*.8,ac,{gls:1,fr:W.tr})}else{bqWin(a*.08,gg*.22,a*.84,gg*.5,{lit:1,fr:W.tr,mx:3,mw:1.6,in:(x,y,w,h)=>{for(let k=0;k<7;k++)bqR(x+w*(k+.15)/7,y,w*.09,h*(.24+(k*5%3)*.1),['#b03a34','#4a8a4e','#c9862c','#3f6fb0'][k%4],1)}})}
     const n=Math.max(1,Math.round((H-g)/.4)),fl=(b-gg-6)/n;for(let j=0;j<n;j++){if(i===1){bqWin(a*.24,gg+6+fl*(j+.2),a*.5,fl*.56,{lit:(j+L)%2===0,fr:W.tr,mx:2,mw:1.5,sill:W.tr});continue}for(let k=0;k<2;k++)bqWin(a*(.12+k*.44),gg+6+fl*(j+.2),a*.3,fl*.56,{lit:(j+k+i+L)%3!==0,fr:W.tr,mx:2,mw:1.5,sill:W.tr,box:L>=3&&k===0,shut:0})}});
    if(i!==1)bzAwn(f,.03,g+.03,f.w-.06,.15,.11,ac,'#f2e4c4',{n:5})});
   bzHip(R0,H,.22+.02*L,.55,R,{ov:.06,fc:W.tr,rows:4,top:arMix(R,'#ffe0c0',.2)});bzChim(.3,.3,H+.1,.3,.1);
   if(L>=2){const f=F[1],p=f.at(f.w/2,g+.1,.02),txt=['','KEBABS','KEBABS','OPEN-ISH','DELI','DELI'][L-1];bzIn(f,(a)=>{bqR(2,g*100+1,a-4,11,'#2c3654');bqT(txt,a/2,g*100+6.6,8,'#ffd890',{raw:1,max:a*.86})})}
   bzCrate(.2,.95,0,.09,'#a5794a');if(L>=2)bzCrate(.32,.955,0,.08,'#b08a50');if(L>=4)bzPot(.95,.2,0,1)}
  else{// small tower
   const c=arMix(W.c,['#7a86a0','#6f86a8','#7089ad','#6d8cb4','#6c8dba','#6f92c2'][L-1],.62),x=.13,w=.68,R0=bzBR(x,x,w,w),F=bzSol(R0,0,H,{c,pat:L<4?'brick':W.pat},{sd:9}),n=Math.max(2,Math.round(H/.36)),fl=H/n;bzBand(F,0,fl*.8,L>=5?'#4c5a7c':arMix(c,'#5a4a50',.4),.012);
   bzIn(F.l,(a,b)=>{const f=b/n;bqDoor(a*.36,a*.28,f*.62,'#a83c38',{fr:W.tr,tr:1,dbl:1});for(let j=1;j<n;j++)for(let i=0;i<3;i++)bqWin(a*(.09+i*.3),f*(j+.2),a*.21,f*.54,{lit:(i*2+j*3+L)%4!==0,fr:W.tr,b:2,my:2,mw:1.3,box:L>=4&&(i+j)%4===1})});
   bzIn(F.r,(a,b)=>{const f=b/n;for(let j=0;j<n;j++)for(let i=0;i<3;i++)bqWin(a*(.09+i*.3),f*(j+.2),a*.21,f*.54,{lit:(i+j*2+L)%3===0,fr:W.tr,b:2,my:2,mw:1.3})});
   bzOn(F.l,.2,fl*.8,.28,.04,.13,BZDK);if(L>=3)for(const j of [Math.floor(n/2)])bzBand(F,fl*j-.02,fl*j+.03,W.tr,.02);
   if(L>=2)for(const f of F)bzIn(f,(a,b)=>{bqR(0,0,5,b,W.tr);bqR(a-5,0,5,b,W.tr)});
   if(L<=2){bzFlat(R0,H,R,{tr:W.tr});bzTank(.36,.36,H,.8)}else{const h2=bzHip(R0,H,.2+.03*L,.62,R,{ov:.05,fc:W.tr,rows:4,top:arMix(R,'#ffe0c0',.2)});if(L>=5){const q=bzOff(h2.T,-.04);bzSol(q,h2.Z,.12,'#ffd58c',{top:R});bzSlo(bzOff(q,.05),bzGrow(q,.1),h2.Z+.12,.16,L>=6?BZBR:BZCU)}else bzPole(.47,.47,h2.Z,.2,'#c9c4bd',.022)}
   if(L===1||L===4)bzPole(.72,.3,H-.02,.34,'#c9c4bd',.02);bzHedge(.86,.2,.07,.5,0,.09)}})}
ARLIVE.flats=(o,l)=>{const v=ARV.flats({x:o.x,y:o.y,_v:o._v}),L=kLv(l);if(v===1)bzSmoke(bzP(o.x+.52,o.y+.36,BZFL[1][L-1]+.42),.05,o.x*3+o.y,2,.18,.42);else if(v===3)bzSmoke(bzP(o.x+.3,o.y+.3,BZFL[3][L-1]+.46),.05,o.x*2+o.y,2,.18,.42)};

// ---------- Crew yard (2x2): clubhouse at the back, everything else out of the way ----------
// where the crew stands: up to 8 spots in block units, clear of the furniture
function yardSpots(o){return [[1,1.02],[.72,1.2],[1.28,.86],[1.02,1.42],[1.42,1.2],[.7,.86],[1.2,1.5],[1.52,.92]].map(([x,y])=>({x:o.x+x,y:o.y+y}))}
function arYard(l,o){const L=kLv(l),W=bzWl(L),R=BZK.yard,wd=['#8a6844','#93683f','#8f5f3a','#80502f','#6e432c','#5c3828'][L-1];
 bzBase(L,2,{k:.72,cast:0,pools:[[1.05,1.15,.95,.24],[.36,1.52,.45,.34,'#ff9a48']]});
 bzLay(0,0,0,()=>{cx.strokeStyle=LT()?'rgba(110,90,60,.35)':'rgba(255,226,170,.2)';cx.lineWidth=3;cx.beginPath();cx.arc(106,114,44,0,7);cx.stroke()});
 kBody(()=>{const fh=.17+.012*L,fence=(x0,y0,x1,y1)=>{const n=Math.round(Math.hypot(x1-x0,y1-y0)/(L<=2?.14:.24)),ax=Math.abs(x1-x0)>Math.abs(y1-y0);
   if(L<=2){for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,h=fh*(L===1?.8+((i*7)%4)*.09:1);bzBox(x-.03,y-.03,.06,.06,0,h,wd)}for(const z of [.05,.12]){const a=bzP(x0,y0,z),b=bzP(x1,y1,z);arLn([a,b],bzC(arMix(wd,'#fff0d8',.12),ax?0:.8),Math.max(1.2,tw*.028))}}
   else{const m={c:L>=5?W.c:W.c,pat:W.pat};bzBox(Math.min(x0,x1)-.03,Math.min(y0,y1)-.03,Math.abs(x1-x0)+.06,Math.abs(y1-y0)+.06,0,fh*.75,m);for(let i=0;i<=n;i+=2){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;bzBox(x-.05,y-.05,.1,.1,0,fh*1.1,{c:W.tr},{top:L>=6?BZBR:undefined})}}};
  fence(.09,.09,1.91,.09);fence(.09,.09,.09,1.91);
  // clubhouse across the back corner
  const h=[.4,.46,.52,.56,.6,.64][L-1],x=.16,y=.16,w=1.0,d=.42,cm=L<=1?{c:'#6f7f8a',pat:'corr'}:L===2?{c:'#8a6a4a',pat:'plank'}:{c:W.c,pat:W.pat},F=bzBox(x,y,w,d,0,h,cm);
  bzIn(F.l,(a,b)=>{bqDoor(a*.42,a*.17,b*.76,'#a5433a',{fr:wd,open:1});bqWin(a*.07,b*.36,a*.27,b*.36,{lit:1,fr:W.tr,mx:2});bqWin(a*.68,b*.36,a*.25,b*.36,{lit:1,fr:W.tr,mx:2})});bzIn(F.r,(a,b)=>bqWin(a*.25,b*.36,a*.5,b*.36,{lit:L>=3,fr:W.tr,mx:2}));
  if(L<=2){const q=[bzP(x-.05,y-.05,h+.2),bzP(x+w+.05,y-.05,h+.2),bzP(x+w+.05,y+d+.12,h+.02),bzP(x-.05,y+d+.12,h+.02)];poly([bzP(x+w,y,h),bzP(x+w,y,h+.18),bzP(x+w,y+d,h+.02)],bzC(cm.c,1));poly(q,L===1?'#a5713f':R);for(let i=1;i<9;i++)arLn([kLp(q[0],q[1],i/9),kLp(q[3],q[2],i/9)],'rgba(20,14,40,.3)',Math.max(.8,tw*.016));const e=tw*.03;poly([q[3],q[2],[q[2][0],q[2][1]+e],[q[3][0],q[3][1]+e]],arSh(R,-.35));poly([q[2],q[1],[q[1][0],q[1][1]+e],[q[2][0],q[2][1]+e]],arSh(R,-.5))}
  else bzHip(bzBR(x,y,w,d),h,.2+.02*L,.8,R,{ov:.09,fc:W.tr,rows:4,top:arMix(R,'#fff0d8',.2)});
  bzSign(F.l,.3,h*.86,.44,.13,L>=5?'#26305a':'#5a3a28',L>=5?'THE CREW':'CREW ONLY',{sz:9.5,o:.1,lit:L>=5,tc:L>=5?'#ffcf7a':'#f0dcae'});
  if(L>=4)bzChim(.35,.3,h+.1,.34,.11);
  // lockers down the left fence, one hanging open
  const nl=[2,3,3,4,4,4][L-1];for(let i=0;i<nl;i++){const Y=.72+i*.155,c=L>=6?'#35466e':['#4f7a86','#a5503c','#4f7a86','#b88a3c'][i%4],q=bzBox(.16,Y,.15,.15,0,.36,c);bzIn(q.r,(a,b)=>{for(let k=0;k<3;k++)bqR(a*.25,b*(.76+k*.06),a*.5,1.4,'rgba(10,10,34,.5)',1);bqO(a*.75,b*.45,1.6,BZBR);bqR(0,0,1.2,b,'rgba(10,10,34,.5)',1)})}
  // fire drum by the near corner of the fence, crates on the right, bench press at the front
  const k=bzCy(.36,1.52,.1,.1,0,.23,'#7a4632','#2a1a20');for(const v2 of [.12,.5,.88])kHoop(k,v2,'#4a3038',Math.max(.8,tw*.016));for(let i=0;i<3;i++){const a=bzP(.36,1.52,.09+i*.05);kGl(a[0]+(i-1)*tw*.04,a[1]+tw*.05,tw*.06,'#ff8a3a',.35)}
  bzCrate(1.66,.3,0,.24);bzCrate(1.68,.58,0,.2,'#8f6a42');if(L>=2)bzCrate(1.66,.32,.216,.17,'#b58a54');if(L>=3){bzBarrel(1.42,.27,0,1.1,'#3f7086');bzBarrel(1.72,.8,0,1,'#a5503c')}
  if(L>=5){const f=bzBox(1.36,.16,.02,.02,0,.01,wd);bzPole(1.76,1.02,0,.62,'#4a5478',.04);const a=bzP(1.7,1.02,.62),u=tw*.707;poly([[a[0]-u*.16,a[1]-tw*.04],[a[0]+u*.02,a[1]+tw*.05],[a[0]+u*.02,a[1]-tw*.1],[a[0]-u*.16,a[1]-tw*.19]],'#efe2c4');arLn([[a[0]-u*.1,a[1]-tw*.03],[a[0]-u*.03,a[1]+tw*.005],[a[0]-u*.03,a[1]-tw*.05],[a[0]-u*.1,a[1]-tw*.085],[a[0]-u*.1,a[1]-tw*.03]],'#c0443c',Math.max(.8,tw*.014));cx.strokeStyle='#e07a34';cx.lineWidth=Math.max(1,tw*.022);cx.beginPath();cx.ellipse(a[0]-u*.1,a[1]+tw*.02,tw*.06,tw*.03,0,0,7);cx.stroke()}
  {const X=1.62,Y=1.62;bzBox(X-.17,Y-.05,.34,.1,.09,.04,'#a83c38');for(const u of [-.12,.12])bzPole(X+u,Y,0,.1,'#4a5478',.03);for(const v2 of [-.1,.1])bzPole(X-.15,Y+v2,0,.27,'#4a5478',.028);const a=bzP(X-.15,Y-.25,.27),b=bzP(X-.15,Y+.25,.27);arLn([a,b],'#d5d2cf',Math.max(1,tw*.025));const n=L>=4?3:2;for(const [s,p] of [[-1,a],[1,b]])for(let i=0;i<n;i++){const g=bzP(X-.15,Y+s*(.24-.04*i),.27),rr=tw*(.075-(i===0?.02:0));cx.fillStyle=i%2?'#3a4468':'#2a3050';cx.beginPath();cx.ellipse(g[0],g[1],rr*.5,rr,0,0,7);cx.fill()}}
  // front: a kerb-high fence with a gap for the gate
  const f0=fh;fence(1.91,.09,1.91,.62);fence(1.91,1.25,1.91,1.91);fence(.09,1.91,.62,1.91);fence(1.3,1.91,1.91,1.91);
  if(L>=3){for(const [a,b] of [[.62,1.91],[1.3,1.91],[1.91,.62],[1.91,1.25]]){bzPole(a,b,0,.42,'#3a4260',.045);const p=bzP(a,b,.46);bzLan(p[0],p[1],1.2)}}
  if(L>=2){const pz=.62+.03*L;bzPole(.14,1.86,0,pz,wd,.045);bzPole(1.86,.14,0,pz,wd,.045);bzStr(bzP(.14,1.86,pz),bzP(.3,.5,h+.12),5,.08);bzStr(bzP(1.86,.14,pz),bzP(1.14,.5,h+.12),4,.08)}
  if(L>=6){bzPot(.2,1.4,0,1.4);bzHedge(1.36,.14,.0+.18,.08,0,.14)}})}
ARLIVE.yard=(o,l)=>{const p=bzP(o.x+.36,o.y+1.52,.25),f=RM?.6:.5+.25*Math.sin(TIME*9+o.x)+.2*Math.sin(TIME*13.7),w=tw*.075;cx.fillStyle='#e8622a';cx.beginPath();cx.moveTo(p[0]-w,p[1]);cx.quadraticCurveTo(p[0]-w*.9,p[1]-tw*.1,p[0]+w*(f-.6),p[1]-tw*(.14+.07*f));cx.quadraticCurveTo(p[0]+w,p[1]-tw*.08,p[0]+w,p[1]);cx.fill();cx.fillStyle='#ffd070';cx.beginPath();cx.moveTo(p[0]-w*.55,p[1]);cx.quadraticCurveTo(p[0]-w*.4,p[1]-tw*.06,p[0]-w*(f-.5)*.6,p[1]-tw*(.08+.04*f));cx.quadraticCurveTo(p[0]+w*.6,p[1]-tw*.05,p[0]+w*.55,p[1]);cx.fill();bzGlow(p[0],p[1],tw*.42,'#ff9a48',.35+.2*f);bzSmoke([p[0],p[1]-tw*.12],.06,o.x+o.y,2,.2,.4);if(kLv(l)>=4)bzSmoke(bzP(o.x+.35,o.y+.3,[0,0,0,.56,.6,.64][kLv(l)-1]+.48),.06,o.x+2,2,.18,.4)};

// ---------- Vault: a strongroom with a door you could park a car behind, and a window that shows how full it is ----------
// 1 bare .. 4 bursting. Only your own base shows the real thing; anyone else's looks comfortably half full.
const BZVF={t:-9,v:2};
ARV.vault=o=>{if(o._v)return o._v;if(typeof BATTLE!=='undefined'&&BATTLE||typeof credits!=='function')return 2;if(Math.abs(TIME-BZVF.t)>1){BZVF.t=TIME;try{const m=Math.max(1,typeof thL==='function'?thL():1),c=credits()/Math.max(120,(B.th.cost[Math.min(9,m)]||2150));BZVF.v=c<.15?1:c<.6?2:c<1.4?3:4}catch(e){}}return BZVF.v};
const bzVaH=l=>[.46,.52,.57,.62,.67,.72][kLv(l)-1];
function arVault(l,o,v){v=v||2;const L=kLv(l),W=bzWl(L),R=BZK.vault,h=bzVaH(L),st=['#6a7288','#66708c','#5f6c8c','#58688c','#4e608a','#445888'][L-1],br=L>=5?BZBR:L>=3?'#c8a060':'#a8a4a4';
 bzBase(L,1,{pools:[[.94,.5,.34,v>1?.3:.12,'#ffd070']]});
 const bill=(x,y,z,n)=>{for(let i=0;i<n;i++){bzBox(x,y,.13,.075,z+i*.035,.035,i%2?'#5f9a5c':'#74ad68',{top:'#8fc47c'});}};
 const gold=(x,y,z)=>bzSol([[x,y+.06],[x+.12,y+.06],[x+.12,y],[x,y]],z,.045,{c:'#e2ab3c'},{top:'#ffdc7c'});
 kBody(()=>{const x=.09,y=.09,w=.78,d=.78,c=.12,R0=[[x+c,y+d],[x+w,y+d],[x+w,y],[x+c,y],[x,y+c],[x,y+d-c]],F0=bzBox(x-.02,y-.02,w+.04,d+.04,0,.08,L>=4?{c:'#46557c',pat:'ash'}:{c:'#6a6470'});
  const F=bzBox(x,y,w,d,.08,h-.08,L<=1?{c:'#8a7a70',pat:'stone'}:{c:arMix(W.c,'#9aa0b0',.12),pat:'stone'});
  // steel corner straps with bolts
  for(const f of F)bzIn(f,(a,b)=>{for(const u of [0,a-11]){bqR(u,0,11,b,st);for(let i=0;i<4;i++)bqO(u+5.5,b*(.12+i*.25),1.9,br)}bqR(0,b-9,a,9,st);bqR(0,b-1.6,a,1.6,arMix(st,'#fff0d8',.4))});
  // right: a barred window full of money
  bzIn(F.r,(a,b)=>{const X=a*.2,Y=b*.2,ww=a*.6,hh=b*.52;bqR(X-4,Y-4,ww+8,hh+8,br);bqR(X,Y,ww,hh,v>1?'#4a3420':'#1c2444',1);const f=[0,.08,.4,.74,1][v];if(v>1){const n=6;for(let i=0;i<n;i++){const t=hh*f*(.8+((i*7)%4)*.07);for(let j=0;j*5<t;j++)bqR(X+ww*i/n+.8,Y+j*5,ww/n-1.6,4.4,v>=3&&i%3===1?(j%2?'#ffd76a':'#e2a93a'):(j%2?'#7fb870':'#5f9a5c'),1)}bqG(X+ww/2,Y+hh*.4,.26,.12+.05*v,'#ffd070')}else{bqR(X+ww*.1,Y,ww*.16,5,'#5f9a5c',1);bqL([[X+ww*.6,Y+hh],[X+ww*.8,Y+hh*.8],[X+ww,Y+hh*.72]],'rgba(200,210,230,.4)',1,1)}for(let i=1;i<5;i++)bqR(X+ww*i/5-1.3,Y,2.6,hh,arMix(st,BZN,.25));bqR(X,Y+hh/2-1.2,ww,2.4,arMix(st,BZN,.25))});
  // left: the door
  {const f=F.l,q=bzFace(f.g(0,.06),f.g(f.w,.06),.08,h-.08);bzIn(f,(a,b)=>{bqO(a/2,b*.47,b*.49+3,arMix(st,BZN,.5))});bzIn(q,(a,b)=>{const X=a/2+1,Y=b*.47,r=b*.47;bqO(X+3,Y,r,arMix(st,BZN,.45));bqO(X,Y,r,arMix(st,'#dfe6f4',.28));bqO(X,Y,r*.84,st,br,3);for(let i=0;i<10;i++){const t=i*.6283;bqO(X+Math.cos(t)*r*.92,Y+Math.sin(t)*r*.92,1.9,br)}bqO(X,Y,r*.56,arMix(st,'#dfe6f4',.16));cx.save();cx.beginPath();cx.arc(X,-Y,r*.84,0,7);cx.clip();bqP([[X-r,Y-r*.2],[X-r*.6,Y-r*.9],[X+r*.7,Y+r],[X+r*.2,Y+r]],'rgba(255,255,255,.1)',1);cx.restore()});}
  bzBand(F,h-.11,h-.05,L>=2?W.tr:'#a89880',.035);
  const E=bzOff(bzBR(x,y,w,d),.02);bzSlo(E,bzOff(E,-.17),h-.03,.13+.01*L,R,{seam:.12,top:arMix(R,'#fff0d8',.16)});const zt=h+.1+.01*L;
  if(L>=3)bzBox(.3,.3,.36,.36,zt,.07,L>=5?BZBR:W.tr,{top:R});if(L>=5){bzSlo(bzBR(.33,.33,.3,.3),bzBR(.44,.44,.08,.08),zt+.07,.13,BZBR,{top:'#ffe39c'})}if(L===2||L===4)bzVent(.32,.32,zt+(L===4?.07:0),.16);
  if(L>=4)for(const [a,b] of [[x-.01,y+d-.09],[x+w-.09,y+d-.09],[x+w-.09,y-.01]]){const q=bzBox(a,b,.11,.11,0,h+.1+.02*L,{c:L>=6?'#46557c':st,pat:0});bzSlo(bzBR(a-.01,b-.01,.13,.13),bzGrow(bzBR(a,b,.11,.11),.1),h+.1+.02*L,.1,L>=5?BZBR:BZCU)}
  // the overflow
  if(v>=3){bill(.62,.89,0,3);bill(.76,.885,0,2)}if(v>=4){bill(.16,.89,0,4);gold(.32,.9,0);gold(.33,.9,.045);const k=bzP(.93,.9,0);bzCy(.92,.88,.075,.055,0,.13,'#c9a868');const g=bzP(.92,.88,.13);cx.fillStyle='#8a6a3c';cx.fillRect(g[0]-tw*.045,g[1]-tw*.012,tw*.09,tw*.024);bzCy(.92,.88,.045,.07,.15,.04,'#dcbc7c',null)}})}
ARLIVE.vault=(o,l)=>{const L=kLv(l),h=bzVaH(L),x=o.x+.09,y=o.y+.87,Y=.08+(h-.08)*.47,c=bzP(x+.4,y+.1,Y),r=(h-.08)*.47*.5,a0=RM?.3:.3+Math.sin(TIME*.25+o.x)*.9,lw=Math.max(1,tw*.03),br=L>=5?BZBR:'#efe4d0',pt=(a,k)=>bzP(x+.4+Math.cos(a)*r*k,y+.1,Y+Math.sin(a)*r*k);for(const [cc,w,e] of [['#141a36',1.75,1.12],[br,1,1]])for(let i=0;i<3;i++){const a=a0+i*Math.PI/3;arLn([pt(a,e),pt(a+Math.PI,e)],cc,lw*w)}cx.fillStyle='#141a36';cx.beginPath();cx.arc(c[0],c[1],lw*1.5,0,7);cx.fill();cx.fillStyle='#c0443c';cx.beginPath();cx.arc(c[0],c[1],lw*.95,0,7);cx.fill()};
