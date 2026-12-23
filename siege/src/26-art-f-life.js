// ---------- the five life landmarks: rewards for real life, so each one is a proper place ----------
const bzMt=(c,pat)=>({c,pat});
// ---------- The Gym: a barrel-roofed shed with a barbell the size of a car on top ----------
function arGym(l,o){const L=kLv(l),W=bzWl(L),R=BZK.gym,h=[.42,.5,.56,.62,.68,.74][L-1],w=.76,d=.7,x=.07,y=.08;
 bzBase(L,1,{pools:[[.42,.92,.42,.3]]});
 kBody(()=>{const F=bzBox(x,y,w,d,0,h,W),f=F.l,g=F.r,tr=bzTrim(L);if(L>=3)bzBand(F,0,.1,L>=5?'#4c5a7c':'#d2b080',.015);
  // the big door, up, with the rack inside
  bzIn(f,(a,b)=>{const dw=a*.62,dx=a*.08,dh=b*.72;bqRoll(dx,dw,dh,L>=5?'#8a93a8':'#9a6a58',.62,(x0,w0,h0)=>{bqR(x0,0,w0,3,'#5a3426',1);for(let i=0;i<3;i++){const yy=6+i*h0*.3;bqR(x0+6,yy,w0*.42,2.6,'#4a2a24',1);for(let j=0;j<3;j++){bqR(x0+8+j*8,yy+2.4,2,6,'#2a1a2a',1);bqR(x0+13+j*8,yy+2.4,2,6,'#2a1a2a',1)}}bqR(x0+w0*.62,0,3,h0,'#3a2430',1);bqR(x0+w0*.86,0,3,h0,'#3a2430',1);bqR(x0+w0*.55,h0*.62,w0*.42,3,'#3a2430',1);bqO(x0+w0*.57,h0*.66,5,'#2a1a2a');bqO(x0+w0*.95,h0*.66,5,'#2a1a2a')});
   bqWin(a*.79,b*.26,a*.15,b*.42,{lit:1,fr:W.tr,my:2,sill:W.tr})});
  bzIn(g,(a,b)=>{const n=L>=4?3:2;for(let i=0;i<n;i++)bqWin(a*(.1+i*.84/n),b*.42,a*.66/n,b*.34,{lit:i%2===0||L>=5,fr:W.tr,mx:2,my:2,mw:1.6,sill:W.tr});if(L<=2)bqT('GYM',a*.5,b*.2,13,'#e8cfa0',{rot:-.03})});
  if(L>=4)for(const q of F)bzIn(q,(a,b)=>{for(let i=0;i<=3;i++)bqR((a-6)*i/3,0,6,b,tr)});
  // barrel roof, ridge along x
  const n=7,rh=[.2,.23,.26,.29,.32,.35][L-1],P0=[];for(let i=0;i<=n;i++){const t=i/n*Math.PI;P0.push([y-.04+(d+.08)*(.5-.5*Math.cos(t)),h+.05+rh*Math.sin(t)])}
  bzSol(bzBR(x-.04,y-.04,w+.08,d+.08),h,.06,{c:arMix(R,BZN,.35)});
  poly(P0.map(p=>bzP(x+w+.04,p[0],p[1])),bzC(L>=3?W.c:'#8a5a48',.75));{const c=P0.map(p=>bzP(x+w+.045,y+d/2+(p[0]-y-d/2)*.72,h+.05+(p[1]-h-.05)*.72));poly(c,'#ffc06a');const m=c[Math.floor(c.length/2)];kGl(m[0],m[1]+tw*.05,tw*.2,BZWA,.2);arLn([bzP(x+w+.045,y+d/2,h+.05),bzP(x+w+.045,y+d/2,h+.05+rh*.72)],'#5a3426',Math.max(.8,tw*.018))}
  for(let i=0;i<n;i++){const [ya,za]=P0[i],[yb,zb]=P0[i+1],q=[bzP(x-.04,ya,za),bzP(x+w+.04,ya,za),bzP(x+w+.04,yb,zb),bzP(x-.04,yb,zb)],k=(i+.5)/n;const cc=k<.25?arMix(R,'#e6ecff',.1):arMix(R,k<.62?'#ffb48c':BZN,k<.62?.24-.5*(k-.25):(k-.62)*.8);if((q[1][0]-q[0][0])*(q[2][1]-q[1][1])-(q[1][1]-q[0][1])*(q[2][0]-q[1][0])<0){poly(q,cc);cx.strokeStyle=cc;cx.lineWidth=.7;cx.stroke()}}
  for(let i=1;i<6;i++){const u=x-.04+(w+.08)*i/6;arLn(P0.slice(3).map(p=>bzP(u,p[0],p[1]+.005)),'rgba(30,10,30,.36)',Math.max(.7,tw*.014));arLn(P0.slice(3).map(p=>bzP(u+.012,p[0],p[1]+.005)),'rgba(255,236,214,.25)',Math.max(.6,tw*.01))}
  arLn(P0.map(p=>bzP(x+w+.04,p[0],p[1])),arMix(R,'#fff0d8',.4),Math.max(1,tw*.03));
  // the barbell
  const zt=h+.05+rh+.12+L*.006,by=y+d*.5,r=.115+.011*L,ax=x+.04,bx=x+w-.02;for(const u of [x+.26,x+w-.26])bzPole(u,by,h+rh*.9,.2,'#3a4260',.035);
  const pl=(u,rr,c)=>{for(let k=0;k<4;k++){const p=bzP(u+k*.014,by,zt);cx.save();cx.translate(p[0],p[1]);cx.transform(tw/200,-tw/400,0,tw*.0062,0,0);cx.beginPath();cx.arc(0,0,rr*100,0,7);cx.fillStyle=k===3?c:arSh(c,-.45);cx.fill();if(k===3){cx.lineWidth=2.4;cx.strokeStyle=arMix(c,'#fff0d8',.4);cx.beginPath();cx.arc(0,0,rr*78,0,7);cx.stroke();cx.fillStyle=L>=6?BZBR:'#d5d2cf';cx.beginPath();cx.arc(0,0,rr*30,0,7);cx.fill()}cx.restore()}};
  const pc=L>=6?'#2c3654':L>=4?'#3b456a':'#3a3f5a';pl(ax,r*.74,pc);pl(ax+.08,r,pc);{const a=bzP(ax+.13,by,zt),b=bzP(bx-.1,by,zt);arLn([a,b],'#8a8f9c',Math.max(2,tw*.055));arLn([[a[0],a[1]-tw*.012],[b[0],b[1]-tw*.012]],L>=6?'#ffdf98':'#eef0f2',Math.max(.8,tw*.02))}pl(bx-.12,r,pc);pl(bx-.03,r*.74,pc);
  if(L>=3)bzVent(x+.12,y+.12,h+.05+rh*.62,.13);if(L>=5){bzPole(.93,.12,0,h+.5,'#4a5478',.045);const q=bzP(.93,.12,h+.52),u=tw*.707;arRR(q[0]-u*.13,q[1]-tw*.3,u*.26,tw*.36,tw*.03);cx.fillStyle=R;cx.fill();cx.strokeStyle=BZBR;cx.lineWidth=Math.max(1,tw*.02);cx.stroke();['L','I','F','T'].forEach((k,i)=>{cx.font=`900 ${tw*.095}px "Archivo","Arial Black",Arial`;cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#ffe9b8';cx.fillText(k,q[0],q[1]-tw*.255+i*tw*.085)});kGl(q[0],q[1]-tw*.12,tw*.26,'#ff9a70',.2);cx.textAlign='start';cx.textBaseline='alphabetic'}
  // out the front: a punching bag on its frame, a tyre nobody flips
  const X=.9,Y=.8;bzPole(X,Y-.13,0,.44,'#4a5478',.035);{const a=bzP(X,Y-.13,.44),b=bzP(X,Y+.1,.44);bzRod(a,b,'#4a5478',tw*.032);const c=bzP(X,Y+.07,.44),e=bzP(X,Y+.07,.35);arLn([c,e],'#2a2438',Math.max(.7,tw*.014));bzCy(X,Y+.07,.05,.055,.1,.26,'#c04a34','#e07a54')}
  {const p=bzP(.14,.9,.03);cx.strokeStyle='#262a42';cx.lineWidth=tw*.05;cx.beginPath();cx.ellipse(p[0],p[1],tw*.075,tw*.04,0,0,7);cx.stroke();cx.strokeStyle='#59607e';cx.lineWidth=tw*.012;cx.beginPath();cx.ellipse(p[0],p[1]-tw*.015,tw*.085,tw*.046,0,0,7);cx.stroke()}
  if(L>=2)bzSign(f,w*.72,h*.76,w*.24,.1,'#2c3654','NO PHONES',{sz:9});
  if(L>=4)bzLam(f,w*.04,h*.7,1.1);if(L>=5)bzLam(f,w*.75,h*.3,1.1);if(L>=6)bzBand(F,h-.05,h-.02,BZBR)})}

// ---------- The Diner: long, low and glowing, with a plate for a sign ----------
function arDiner(l,o){const L=kLv(l),W=bzWl(L),R=BZK.diner,h=[.36,.4,.43,.46,.5,.54][L-1],body=['#c9b28c','#d8c7a2','#e6d6b2','#ecdcb8','#f1e3c2','#f6eacc'][L-1],st=['#8a5a3c','#a8432f','#b5402f','#2f7f86','#2c7d88','#2a7a8c'][L-1];
 bzBase(L,1,{pools:[[.45,.98,.5,.42],[.98,.5,.45,.3]]});
 kBody(()=>{const R0=bzCh(.06,.14,.84,.62,.2),F=bzSol(R0,0,h,{c:body},{sd:4});
  F.forEach((f,i)=>bzIn(f,(a,b)=>{bqR(0,0,a,b*.24,st);bqR(0,b*.24,a,2.5,L>=5?BZBR:'#e8e2d4');bqR(0,b*.12,a,2,arMix(st,'#fff0d8',.35));
   if(i===1){bqDoor(a*.2,a*.6,b*.74,st,{dbl:0,gls:1,fr:'#e8e2d4'});return}
   const n=i?2:3,x0=i?4:20,ww=(a-x0-4)/n;for(let k=0;k<n;k++)bqWin(x0+k*ww+2.5,b*.36,ww-5,b*.44,{lit:1,fr:'#e8e2d4',b:2,gk:1.3,ga:.17,in:(x,y,w2,h2)=>{const g='#b8622c';if((k+i)%2===0){bqR(x+w2*.3,y,2,h2*.45,g,1);bqR(x+w2*.12,y+h2*.4,w2*.5,2.4,g,1);bqO(x+w2*.72,y+h2*.44,3.4,g);bqR(x+w2*.6,y,w2*.24,h2*.32,g,1)}else{bqR(x+w2*.48,y+h2*.62,1.6,h2*.38,g,1);bqP([[x+w2*.3,y+h2*.55],[x+w2*.7,y+h2*.55],[x+w2*.58,y+h2*.74],[x+w2*.42,y+h2*.74]],g,1)}}});if(!i)bqDoor(4,11,b*.66,st,{fr:'#e8e2d4'})}));
  // round-shouldered roof in mustard, two steps
  const e=bzSol(bzOff(R0,.05),h,.08,{c:L>=5?BZBR:'#e8dcc0'},{top:R});bzSlo(bzOff(R0,.02),bzOff(R0,-.07),h+.08,.1,R,{seam:.13,top:arMix(R,'#fff0d8',.22)});
  if(L>=3)F.forEach(f=>{const n=Math.round(f.w/.11);for(let i=0;i<n;i++){const p=f.at((i+.5)/n*f.w,h+.035,.055);cx.fillStyle='#fff0c0';cx.beginPath();cx.arc(p[0],p[1],Math.max(.8,tw*.016),0,7);cx.fill();kGl(p[0],p[1],tw*.05,BZWA,.3)}});
  const zt=h+.18;bzBox(.12,.22,.2,.16,zt,.1,'#a7a5a8');bzCy(.22,.3,.05,.05,zt+.1,.12,'#b9b4ae','#3a3448');if(L>=4)bzVent(.16,.58,zt,.15);
  // stools for the overflow
  for(let i=0;i<(L>=2?3:1);i++){const x=.34+i*.17,y=.9;bzPole(x,y,0,.1,'#8a8f9c',.02);bzCy(x,y,.045,.045,.1,.03,'#c0443c','#e2694e')}
  if(L>=2){bzPole(.9,.93,0,.12,'#6a4a34',.03);bzCy(.9,.93,.075,.075,.12,.02,'#e8dcc0','#fff4dc')}
  // the plate, knife and fork, on a pole you can see from the freeway
  const px=.5,py=.44,ph=.2+.035*L,r=.2+.012*L;bzPole(px-.0,py,zt,ph,'#4a5478',.05);{const p=bzP(px,py,zt+ph+r*.75),u=tw*.707,c=(rr,f2)=>{cx.fillStyle=f2;cx.beginPath();cx.arc(p[0],p[1],rr*u,0,7);cx.fill()};
   cx.fillStyle=arMix(st,BZN,.45);cx.beginPath();cx.arc(p[0]+tw*.035,p[1]+tw*.012,r*1.14*u,0,7);cx.fill();c(r*1.14,st);c(r*.98,'#fff6e0');c(r*.7,'#e6d3ac');c(r*.62,'#fff1d2');
   const col='#5a3426',lw=tw*.03;arLn([[p[0]-r*.25*u,p[1]-r*.48*u],[p[0]-r*.25*u,p[1]+r*.5*u]],col,lw);for(const k of [-1,1])arLn([[p[0]-r*.25*u+k*tw*.026,p[1]-r*.5*u],[p[0]-r*.25*u+k*tw*.026,p[1]-r*.12*u]],col,lw*.55);arLn([[p[0]-r*.25*u-tw*.026,p[1]-r*.12*u],[p[0]-r*.25*u+tw*.026,p[1]-r*.12*u]],col,lw*.6);
   arLn([[p[0]+r*.27*u,p[1]-r*.5*u],[p[0]+r*.27*u,p[1]+r*.5*u]],col,lw*.9);poly([[p[0]+r*.2*u,p[1]+r*.02*u],[p[0]+r*.2*u,p[1]-r*.5*u],[p[0]+r*.42*u,p[1]-r*.3*u],[p[0]+r*.4*u,p[1]+r*.02*u]],col);kGl(p[0],p[1],r*u*1.9,'#ffd28a',.2)}
  const s=F.l;if(L>=2)bzSign(s,.27,h-.015,.36,.12,st,'EAT.',{lit:1,sz:11,o:.07,tc:'#fff0c4'});if(L>=5)bzPot(.1,.92,0,1);if(L>=6)bzPot(.95,.18,0,1.1)})}
ARLIVE.diner=(o,l)=>{const h=[.36,.4,.43,.46,.5,.54][kLv(l)-1];bzSmoke(bzP(o.x+.22,o.y+.3,h+.4),.075,o.x+o.y,3,.28,.6)};

// ---------- The Dojo: dark timber, a deep slate roof, doors always open ----------
function arDojo(l,o){const L=kLv(l),R=BZK.dojo,wd=['#94683f','#9c6c40','#a06a3c','#8a5632','#7c4a2e','#6e402a'][L-1],pl=['#c6b08a','#d3bf98','#dfcca4','#e6d4ae','#eddcb8','#f3e5c4'][L-1],h=[.34,.38,.4,.42,.44,.46][L-1],z=[.04,.07,.1,.12,.14,.16][L-1];
 bzBase(L,1,{pools:[[.46,.98,.44,.36]]});
 kBody(()=>{bzBox(.05,.05,.86,.86,0,z,L>=4?{c:'#a99a80',pat:'stone'}:{c:'#7a6a5a'},{top:arMix(wd,'#fff0d8',.12)});bzLay(.05,.05,z,()=>{for(let i=1;i<9;i++){cx.fillStyle='rgba(20,14,40,.28)';cx.fillRect(i*9.5,0,1.5,86)}});
  bzOn(bzFace([.05,.91],[.91,.91],0,z),.28,0,.32,z*.5,.07,L>=4?'#c0b090':'#8a7a68');
  const x=.15,y=.13,w=.68,d=.62,F=bzBox(x,y,w,d,z,h,{c:pl}),post=(f,us)=>bzIn(f,(a,b)=>{bqR(0,0,a,b*.1,wd);bqR(0,b*.88,a,b*.12,wd);for(const u of us)bqR(a*u-3,0,6,b,wd)});
  bzIn(F.l,(a,b)=>{const g=cx.createLinearGradient(0,0,0,-b);g.addColorStop(0,'#ff9f48');g.addColorStop(1,'#ffdc94');cx.fillStyle=g;cx.fillRect(a*.28,-b*.9,a*.44,b*.9);bqG(a*.5,b*.4,.36,.3);
   // someone's belts on the rail, a scroll with one long brushstroke
   bqR(a*.44,b*.36,a*.12,b*.42,'#fff4da',1);bqL([[a*.49,b*.7],[a*.52,b*.6],[a*.48,b*.44]],'#2a2438',3,1);bqR(a*.28,0,a*.44,b*.05,'#a8582c',1);
   for(const u of [.12,.74]){bqR(a*u,b*.1,a*.14,b*.78,'#f6e8c8');for(let i=1;i<3;i++)bqR(a*u,b*(.1+.26*i),a*.14,1.8,wd);bqR(a*u+a*.07-1,b*.1,1.8,b*.78,wd)}});
  post(F.l,[.05,.27,.73,.95]);bzIn(F.r,(a,b)=>{for(let i=0;i<3;i++){const u=.09+i*.29;bqR(a*u,b*.3,a*.24,b*.5,'#ffd58c',1);bqG(a*(u+.12),b*.55,.13,.12);bqR(a*(u+.12)-1,b*.3,2,b*.5,wd);bqR(a*u,b*.54,a*.24,2,wd)}bqR(0,0,a,b*.2,arMix(wd,BZN,.1))});post(F.r,[.05,.35,.65,.95]);
  // verandah posts, then the roof: wide eaves and a steep cap
  for(const [a,b] of [[.09,.87],[.87,.87],[.87,.09]])bzPole(a,b,z,h+.02,wd,.05);
  const R0=bzBR(.07,.07,.82,.82),z1=z+h;bzSol(bzOff(R0,.05),z1,.05,{c:arMix(R,BZN,.4)},{top:R});const lo=bzOff(R0,-.17);bzSlo(bzOff(R0,.05),lo,z1+.05,.15,R,{rows:4});
  const uh=[.0,.06,.09,.11,.13,.15][L-1];if(uh){const U=bzSol(lo,z1+.2,uh,{c:pl});for(const f of U)bzIn(f,(a,b)=>{for(let i=0;i<4;i++)bqR(a*(.06+i*.235),b*.2,a*.18,b*.66,'#ffcf80',1);bqG(a/2,b/2,.2,.12);bqR(0,b*.84,a,b*.16,wd)});bzSol(bzOff(lo,.07),z1+.2+uh,.045,{c:arMix(R,BZN,.4)},{top:R})}
  const z2=z1+.2+(uh?uh+.045:0),rg=[[.27,.52],[.69,.52],[.69,.44],[.27,.44]];bzSlo(uh?bzOff(lo,.07):lo,rg,z2,.27+.014*L,R,{rows:6,top:arMix(R,'#fff0d8',.3)});
  const rz=z2+.27+.014*L;bzBox(.24,.44,.48,.08,rz-.01,.055,L>=6?BZBR:L>=4?BZCU:arMix(R,BZN,.35));if(L>=3)for(const u of [.24,.66])bzBox(u,.43,.06,.1,rz+.02,.07,L>=6?BZBR:L>=4?BZCU:arMix(R,BZN,.35));
  // paper lanterns
  const ln=(gx,gy)=>{const p=bzP(gx,gy,z1-.1),r=tw*.05;arLn([bzP(gx,gy,z1+.02),p],'#2a2438',Math.max(.7,tw*.012));cx.fillStyle='#e8542e';cx.beginPath();cx.ellipse(p[0],p[1],r,r*1.15,0,0,7);cx.fill();cx.fillStyle='#ffc46b';cx.beginPath();cx.ellipse(p[0]-r*.15,p[1],r*.55,r*.85,0,0,7);cx.fill();cx.fillStyle='#2a2438';cx.fillRect(p[0]-r*.5,p[1]-r*1.25,r,r*.3);cx.fillRect(p[0]-r*.5,p[1]+r*1,r,r*.3);kGl(p[0],p[1],tw*.2,'#ff9a50',.34)};ln(.24,.93);if(L>=2)ln(.72,.93);if(L>=4)ln(.93,.3);if(L>=5)ln(.93,.66);
  // shoes off, lined up; a striking post that has had a hard life
  for(let i=0;i<Math.min(4,L+1);i++){const p=bzP(.63+i*.055,.945,.02);cx.fillStyle=['#c0443c','#e8d8b4','#3f6fb0','#d99a35'][i];cx.beginPath();cx.ellipse(p[0],p[1],tw*.02,tw*.013,.4,0,7);cx.fill()}
  bzPole(.96,.84,0,.3,'#8a6240',.05);bzBox(.93,.81,.06,.06,.17,.09,'#d9c39a');if(L>=3)bzPot(.08,.95,0,.9,'#3f7a4a')})}

// ---------- The Office: a slim stone tower that is always a bit pleased with itself ----------
const bzOfH=l=>[.92,1.06,1.2,1.34,1.48,1.62][kLv(l)-1];
function arOffice(l,o){const L=kLv(l),W=L<=2?{c:'#b58d62',pat:'stone',tr:'#dcc194'}:bzWl(L),H=bzOfH(L),g0=.34,ac=BZBR,tr=arMix(W.tr,'#fff0d8',.1);
 bzBase(L,1,{pools:[[.5,.96,.36,.34]],k:.86});
 kBody(()=>{const R0=bzCh(.12,.12,.76,.76,.16),B0=bzSol(R0,0,g0,L>=5?{c:'#46557c',pat:'ash'}:{c:arMix(W.c,'#8a6a50',.25),pat:'stone'});
  B0.forEach((f,i)=>bzIn(f,(a,b)=>{if(i===1){bqR(0,0,a,b,tr);bqR(a*.14,0,a*.72,b*.8,'#ffcf7e',1);bqR(a*.47,0,a*.06,b*.8,'#7a4a28',1);bqR(a*.14,b*.5,a*.72,2.5,'#7a4a28',1);bqG(a/2,b*.35,.3,.3);return}const n=i?2:2;for(let k=0;k<n;k++)bqWin(a*(.1+k*.45),b*.16,a*.34,b*.56,{lit:1,fr:tr,mx:2,mw:1.6})}));
  bzBand(B0,g0-.045,g0+.02,tr,.03);
  // the ticker: brass band, always scrolling, never good news
  const tz=g0+.02,TK=bzSol(bzOff(R0,.035),tz,.1,{c:'#1d2440'},{top:arMix(ac,'#fff0d8',.2)});TK.forEach((f,i)=>bzIn(f,(a,b)=>{bqR(0,0,a,1.6,ac);bqR(0,b-1.6,a,1.6,ac);if(i!==1)bqT(i?'OK-ISH':'UP A BIT',a*.5,b*.5,8.4,'#ffc85e',{raw:1,max:a*.9})}));
  const sR=bzCh(.17,.17,.66,.66,.14),z1=tz+.1,h1=H-z1-(L>=3?.3:0),S=bzSol(sR,z1,h1,W),rows=Math.max(1,Math.round(h1/.21));
  S.forEach((f,i)=>bzIn(f,(a,b)=>{if(i===1){for(let j=0;j<rows;j++)bqWin(a*.24,b*(j+.2)/rows,a*.52,b*.62/rows,{lit:(j+L)%3!==0,fr:tr,b:2,mx:2,mw:1.4});return}const n=3;for(let k=0;k<=n;k++)bqR((a-5)*k/n,0,5,b,tr);for(let j=0;j<rows;j++)for(let k=0;k<n;k++)bqWin((a-5)*k/n+6.5,b*(j+.16)/rows,(a-5)/n-8,b*.66/rows,{lit:(j*5+k*3+i+L)%4<(L>=4?3:2),fr:0,gl:(j+k)%2})}));
  let Z=z1+h1;if(L>=3){bzSol(bzOff(sR,.035),Z,.05,{c:tr});const uR=bzCh(.23,.23,.54,.54,.13),U=bzSol(uR,Z+.05,.25,W);U.forEach((f,i)=>{if(i!==1)bzIn(f,(a,b)=>bqWins(2,1,4,a-4,0,b,a*.3,b*.6,L+i,.8,{fr:tr,b:2}))});Z+=.3;bzSol(bzOff(uR,.04),Z,.05,{c:tr});Z+=.05;bzTopO(uR,Z,L,ac)}else{bzSol(bzOff(sR,.035),Z,.05,{c:tr});Z+=.05;bzTopO(sR,Z,L,ac)}
  // the clock on the corner: brass, enormous, four minutes fast
  {const f=S[1],r=.115+.013*L,zc=(L>=3?z1+h1+.12:z1+h1-.12),p=f?bzP((f.p[0]+f.q[0])/2+.05,(f.p[1]+f.q[1])/2+.05,zc):[0,0],u=tw*.707;const D=(rr,c,dx)=>{cx.fillStyle=c;cx.beginPath();cx.arc(p[0]+(dx||0),p[1]+(dx||0)*.4,rr*u,0,7);cx.fill()};D(r*1.24,'#7d5a26',tw*.022);D(r*1.24,ac);D(r*1.02,'#8a642c');D(r*.96,'#fff3d4');cx.lineCap='round';const h=(a,k,w)=>arLn([p,[p[0]+Math.sin(a)*r*k*u,p[1]-Math.cos(a)*r*k*u]],'#2a2438',w);for(let i=0;i<4;i++){const a=i*1.5708;arLn([[p[0]+Math.sin(a)*r*.74*u,p[1]-Math.cos(a)*r*.74*u],[p[0]+Math.sin(a)*r*.9*u,p[1]-Math.cos(a)*r*.9*u]],'#8a642c',tw*.018)}h(5.2,.46,tw*.026);h(.42,.72,tw*.018);cx.lineCap='butt';D(r*.1,ac);kGl(p[0],p[1],r*u*2.1,'#ffdf9a',.24)}
  if(L>=2)bzPot(.13,.95,0,1);if(L>=4)bzPot(.95,.13,0,1);{const q=bzP(.86,.9,0);bzBox(.8,.88,.08,.05,0,.09,'#6a4530');arLn([bzP(.84,.905,.09),bzP(.84,.905,.12)],'#c79a4b',Math.max(.8,tw*.02))}})}
function bzTopO(R,Z,L,ac){const c=BZK.office;if(L<=1){bzFlat(R,Z,c,{tr:'#dcc194'});return}const n=bzOff(R,-.03);bzSlo(n,bzGrow(R,L>=5?.42:.55),Z,L>=5?.3:.16+.02*L,L>=4?ac:c,{seam:.12,top:L>=4?'#ffdf98':'#8a92a6'});const z2=Z+(L>=5?.3:.16+.02*L);if(L>=3){bzPole(.5,.5,z2,.14+.03*L,'#d5d2cf',.03);const p=bzP(.5,.5,z2+.14+.03*L);if(L>=5)kBulb(p[0],p[1],tw*.024,'#ffcb78',.4,5)}}

// ---------- The Study: a low stone reading room under a deep plum roof, garden seat out the front ----------
function arStudy(l,o){const L=kLv(l),R=BZK.study,W=L<=1?{c:'#a98d70',pat:'stone',tr:'#d8c094'}:L===2?{c:'#b89a74',pat:'stone',tr:'#e2cc9e'}:L===3?{c:'#c2a478',pat:'stone',tr:'#ead4a6'}:bzWl(L),h=[.4,.45,.5,.54,.58,.62][L-1];
 bzBase(L,1,{pools:[[.4,.86,.42,.3]]});
 bzLay(0,0,0,()=>{cx.fillStyle=LT()?'#8db077':'#3c6a48';cx.fillRect(5,80,90,14);cx.fillRect(82,5,12,80);cx.fillStyle=LT()?'#e4d8bc':'#a89472';cx.fillRect(34,78,14,20)});
 kBody(()=>{const x=.1,y=.08,w=.7,d=.64,F=bzBox(x,y,w,d,0,h,W);bzBand(F,0,.07,arMix(W.c,'#5a4a50',.4),.015);
  const bk=(X,Y,w2,h2)=>{const c=['#8a3a34','#3f6a8a','#5a7a46','#a8702c','#6a3f5e'];for(let j=0;j<3;j++){for(let i=0;i<6;i++)if((i+j)%5!==4)bqR(X+w2*(i+.1)/6,Y+h2*(.04+.32*j),w2*.13,h2*(.17+((i*7+j)%3)*.04),c[(i+j*2)%5],1);bqR(X,Y+h2*(.32*j),w2,1.6,'#8a4a24',1)}};
  bzIn(F.l,(a,b)=>{const n=4;for(let i=0;i<n;i++){const u=a*(.055+i*.235);if(i===1)bqDoor(u+1,a*.17,b*.62,'#6e3550',{fr:W.tr,tr:1});else bqWin(u,b*.2,a*.18,b*.62,{lit:1,fr:W.tr,in:bk,mx:1,sill:W.tr,ga:.17})}});
  bzIn(F.r,(a,b)=>{for(let i=0;i<3;i++)bqWin(a*(.08+i*.3),b*.2,a*.21,b*.62,{lit:i!==1||L>=4,fr:W.tr,mx:2,my:3,mw:1.5,sill:W.tr})});
  bzBand(F,h-.03,h+.03,W.tr,.03);
  // mansard in plum slate with a flat top and a long glass skylight: reads as a library, nothing else
  const B1=bzBR(x,y,w,d),T1=bzOff(B1,-.13),mh=.2+.012*L;bzSlo(bzOff(B1,.035),T1,h+.03,mh,R,{rows:4,top:arMix(R,'#fff0d8',.18)});const zt=h+.03+mh;
  if(L>=2){const dn=L>=4?2:1;for(let i=0;i<dn;i++){const u=x+w*(dn===1?.62:.24+.44*i);const D=bzBox(u,y+d-.12,.15,.1,h+.07,.13,W.tr);bzIn(D.l,(a,b)=>bqWin(3,2,a-6,b-4,{lit:1,fr:0,mx:2,mw:1.4}));bzSlo(bzOff(bzBR(u,y+d-.12,.15,.1),.02),[[u+.02,y+d-.06],[u+.13,y+d-.06],[u+.13,y+d-.08],[u+.02,y+d-.08]],h+.2,.07,R)}}
  {const sx=x+.2,sy=y+.2,sw=w-.4,sd2=d-.4,sh=.03+.008*L;const G=bzBox(sx,sy,sw,sd2,zt,sh,'#e8d6ac',{top:'#ffd58c'});for(const f of G)bzIn(f,(a,b)=>bqR(2,b*.2,a-4,b*.6,'#ffcf80',1));const q=bzBR(sx,sy,sw,sd2);bzSlo(q,[[sx+.03,sy+sd2/2],[sx+sw-.03,sy+sd2/2],[sx+sw-.03,sy+sd2/2-.01],[sx+.03,sy+sd2/2-.01]],zt+sh,.06,'#ffc979',{seam:.08,flat:1});const p=bzP(sx+sw/2,sy+sd2/2,zt+sh);kGl(p[0],p[1],tw*.22,BZWA,.16)}
  bzChim(x+.12,y+d-.2,zt-.16,.32,.1,'#8f6a56');
  // an open book over the door, instead of a sign
  {const f=F.l,u=w*.37,v=h*.86;const p=f.at(u,v+.02,.07);bzIn(bzFace(f.g(0,.07),f.g(f.w,.07),0,h),()=>{const X=u*100,Y=v*100-2;bqP([[X-13,Y+9],[X,Y+5],[X,Y-5],[X-13,Y-1]],'#fff4dc');bqP([[X+13,Y+9],[X,Y+5],[X,Y-5],[X+13,Y-1]],'#e8d6b0');bqL([[X-14,Y-2],[X,Y-6.5],[X+14,Y-2]],R,2.6);for(let i=0;i<2;i++){bqL([[X-10,Y+5-i*3],[X-3,Y+3-i*3]],'#8a7a68',1);bqL([[X+10,Y+5-i*3],[X+3,Y+3-i*3]],'#8a7a68',1)}})}
  // garden: a small tree and a seat under it, a pile of books left on the arm
  {const p=bzP(.95,.6,0),q=bzP(.95,.6,.24);arLn([p,q],'#6a4a34',Math.max(1.4,tw*.045));bzLeaf(q[0],q[1]-tw*.07,tw*(.095+.007*L),['#5a8f4c','#5a8f4c','#5f9650','#5f9650','#b8743c','#c27a3a'][L-1],3)}
  const s={c:L>=5?'#7a4a34':'#8a5e3c'};bzBox(.56,.83,.24,.03,.05,.13,s);bzBox(.56,.86,.24,.07,.05,.025,s);for(const u of [.58,.76])bzPole(u,.925,0,.06,'#3a4260',.018);bzBox(.72,.87,.06,.045,.075,.022,'#c0443c');bzBox(.725,.872,.05,.04,.097,.02,'#e8d8b4');
  bzHedge(.06,.86,.24,.06,0,.09+.008*L);if(L>=3)bzHedge(.88,.1,.06,.36,0,.1+.008*L);if(L>=4)bzLam(F.l,w*.47,h*.55,1)})}
ARLIVE.study=(o,l)=>{const L=kLv(l),h=[.4,.45,.5,.54,.58,.62][L-1];bzSmoke(bzP(o.x+.22,o.y+.52,h+.42),.055,o.x*3+o.y,2,.16,.4)};
