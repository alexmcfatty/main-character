// ---------- The Manor (2x2): it starts as a patched brick corner shop and ends up owning the skyline ----------
// Everything grows round the same corner door. The first shop's brick stays at street level on the left at every level.
const BZMW=[BZW[0],BZW[1],{c:'#b25a3e',pat:'brick',tr:'#e6c896'},{c:'#b65f42',pat:'brick',tr:'#ecd3a2'},{c:'#cfa970',pat:'stone',tr:'#f0dcae'},{c:'#d6b37c',pat:'stone',tr:'#f4e2b8'},{c:'#d2b17e',pat:'stone',tr:'#f4e2b8'},{c:'#dcbd8a',pat:'ash',tr:'#f7e8c4'},{c:'#e2c594',pat:'ash',tr:'#f9ecca'},{c:'#e8cd9e',pat:'ash',tr:'#fbf0d2'}];
function bzMFac(F,n,rows,W,sd,on,o={}){const nn=Array.isArray(n)?n:[n,1,n];F.forEach((f,i)=>bzIn(f,(a,b)=>{const c=F.length===3?nn[i]:nn[i?2:0],pw=o.pw==null?6:o.pw,r=bzR(sd,i,c);if(!c)return;const y0=o.y0||0,bb=b-y0-(o.top||0);if(pw)for(let k=0;k<=c;k++)bqR((a-pw)*k/c,y0,pw,b-y0,W.tr);for(let j=0;j<rows;j++)for(let k=0;k<c;k++){const cw=(a-pw)/c,x=pw+k*cw,w=cw-pw,ww=w*(o.w||.66),fh=bb/rows;bqWin(x+(w-ww)/2,y0+fh*(j+(o.b||.16)),ww,fh*(o.h||.64),{lit:r()<on,fr:o.fr===undefined?W.tr:o.fr,b:o.fb||2,mx:ww>13?2:1,my:fh*(o.h||.64)>26?3:1,mw:1.5,sill:o.sill?W.tr:0,box:o.box&&r()<.35,gk:.9})}}))}
// the Manor is allowed to spill over its lot a little, more as it grows; the front corner stays put
const bzMK=l=>1.05+.013*l;
function arManor(l,o){l=bzCl(l|0,1,10);bzAbout(1.96,1.96,bzMK(l),()=>bzManor(l,o))}
function bzManor(l,o){const W=BZMW[l-1],R=BZK.th,st='#3d4d74',mt=l>=8?BZBR:l>=5?BZCU:W.tr,PL=Math.ceil(l*.6),g=[.6,.62,.56,.56,.6,.62,.62,.64,.66,.68][l-1];
 bzBase(Math.min(6,l<=2?l:l<=4?3:l<=5?4:l<=7?5:6),2,{k:.98,cast:.3,pools:[[1.66,1.66,.6,.36],[.8,1.96,.6,.26],[1.96,.8,.6,.2]]});
 kBody(()=>{const e=l<=2?.16:.08,s=2-2*e-.06,ch=l<=2?.52:.58,R0=bzCh(e,e,s,s,ch),D=2-e-.06;// D = where the street walls stand
  if(l>=4)bzSol(bzOff(R0,.05),0,.05,{c:l>=8?'#d8c49a':'#a8977a'},{top:l>=8?'#eadab4':'#c4b08c'});
  // ---- street level ----
  const G=bzSol(R0,l>=4?.05:0,g,l<=4?W:l>=8?{c:'#46557c',pat:'ash'}:l>=6?{c:'#c8a470',pat:'stone'}:W,{sd:2}),gz=(l>=4?.05:0)+g,door=['#2f6f5e','#2f6f5e','#2f6f5e','#2c5f6c','#2c5f6c','#26466c','#26466c','#7a2f3a','#7a2f3a','#7a2f3a'][l-1];
  G.forEach((f,i)=>bzIn(f,(a,b)=>{
   if(i===1){const dw=Math.min(a*.62,46),dh=b*(l<=2?.7:.8);bqR(a/2-dw/2-8,0,dw+16,dh+10,W.tr);if(l>=5)bqR(a/2-dw/2-8,dh+10,dw+16,4,mt);bqDoor(a/2-dw/2,dw,dh-(l>=3?9:0),door,{dbl:1,gls:1,tr:l>=3,fr:W.tr});bqR(a/2-dw/2-14,0,dw+28,3,'#cdbb96');return}
   if(i===0){// the original shop, never painted, never replaced
    const w0=l<=2?a:Math.min(58,a*.5);if(l>2){bqR(0,0,w0,b,'#a0624a');cx.save();cx.beginPath();cx.rect(0,-b,w0,b);cx.clip();bzPat('brick',w0,b,2);cx.restore();bqR(w0,0,5,b,W.tr)}
    bqWin(8,b*.24,w0*(l<=2?.24:.5),b*.36,{lit:1,fr:'#8a6a48',mx:2,my:2});if(l>2)bqDoor(w0*.72,w0*.2,b*.6,'#8a4a34',{fr:'#8a6a48'});
    if(l===1){const x=a*.42;bqWin(x,b*.24,a*.24,b*.36,{lit:0,fr:'#8a6a48'});bqP([[x-3,b*.3],[x+a*.24+3,b*.42],[x+a*.24+3,b*.51],[x-3,b*.39]],'#a87c4c');bqP([[x-3,b*.5],[x+a*.24+3,b*.36],[x+a*.24+3,b*.27],[x-3,b*.41]],'#8f6a42')}
    else if(l===2){bqWin(a*.4,b*.24,a*.24,b*.36,{lit:1,fr:W.tr,mx:2,my:2});bqWin(a*.72,b*.24,a*.22,b*.36,{lit:1,fr:W.tr,mx:2,my:2})}
    else{const n=l>=6?2:2,x0=w0+8,ww=(a-x0-3)/n;for(let k=0;k<n;k++)bqWin(x0+k*ww+3,b*.14,ww-7,b*.6,{lit:1,fr:W.tr,mx:2,my:l>=6?2:1,sill:W.tr,gk:1.1})}
    bqT(l<=2?'':'EST. HERE',w0/2-3,b*.75,8,'#ecd9b0',{max:w0*.8})}
   else{if(l===2){bqRoll(8,a*.42,b*.66,'#7f8ba0',.3,(x,w,h)=>{bqR(x+4,0,w-8,h*.5,'#6a3a24',1)});bqWin(a*.66,b*.26,a*.24,b*.36,{lit:1,fr:W.tr,mx:2,my:2})}
    else if(l===1){bqWin(a*.12,b*.24,a*.26,b*.36,{lit:1,fr:'#8a6a48',mx:2,my:2});bqDoor(a*.56,a*.2,b*.62,'#6a5038',{fr:'#8a6a48'});bqP([[a*.8,0],[a*.86,0],[a*.98,b*.8],[a*.92,b*.8]],'#8f6a42')}
    else{const n=3,ww=(a-8)/n;for(let k=0;k<n;k++)bqWin(4+k*ww+4,b*.14,ww-8,b*.6,{lit:k!==1||l>=5,fr:W.tr,mx:2,my:l>=6?2:1,sill:W.tr,gk:1.1})}}}));
  const cw=(v,h,p)=>bzBand(G,v,v+h,W.tr,p||.035);
  // ---- roofs and upper floors ----
  const sign=(z,txt,w,h)=>{const f=bzFace([D-ch/2-w*.36+.03,D-ch/2+w*.36+.03],[D-ch/2+w*.36+.03,D-ch/2-w*.36+.03],z,h),q=bzSol([f.p,f.q,[f.q[0]-.04,f.q[1]-.04],[f.p[0]-.04,f.p[1]-.04]],z,h,{c:l<=2?'#6a4630':'#26305a'});bzIn(q[0],(a,b)=>{bqR(2,2,a-4,b-4,l<=2?'#e8d6ac':'#26305a');if(l>2){cx.strokeStyle=mt;cx.lineWidth=2.5;cx.strokeRect(3,-b+3,a-6,b-6)}bqT(txt,a/2,b/2,b*.62,l<=2?'#8a3a30':'#ffd98a',{max:a*.86,raw:l>2,rot:l===1?-.05:0});if(l>2)bqG(a/2,b/2,w*.5,.2)})};
  const lampPosts=()=>{for(const [a,b] of [[D-ch+.02,D+.08],[D+.08,D-ch+.02]]){bzPole(a,b,0,.5,'#2c3654',.045);const p=bzP(a,b,.55);bzLan(p[0],p[1],1.5)}};
  if(l<=2){
   cw(g-.05,.07);const Q=bzHip(R0,g,.3+.05*l,.8,R,{ov:.07,seam:.13,fc:'#5a4a40',top:arMix(R,'#fff0d8',.2)});
   if(l===1){// patches on the tin
    const q=(x,y,z,c)=>{const p=bzP(x,y,z);poly([[p[0]-tw*.09,p[1]-tw*.02],[p[0]+tw*.07,p[1]+tw*.06],[p[0]+tw*.09,p[1]-tw*.05],[p[0]-tw*.06,p[1]-tw*.12]],c)};q(.75,1.68,g+.16,'#a5613c');q(1.6,.85,g+.2,'#5a7a78')}
   for(const [k,f] of [[0,G[0]],[1,G[2]]])bzAwn(f,.04,g*.86,f.w-.06,.24,.12,k?'#9a7a52':'#9a7a52',k?'#8a6a46':'#b08d60',{n:9});
   for(const [a,b] of [[e+.08,D+.2],[1.15,D+.2],[D+.2,1.15],[D+.2,e+.08]])bzPole(a,b,0,g*.72,'#7a583a',.045);
   bzChim(.6,.6,g+.24,.36+.06*l,.17,'#96503a');if(l===2){bzChim(1.2,.45,g+.2,.3,.14,'#96503a')}
   sign(g*.92,l===1?'H.Q.':'THE MANOR',l===1?.5:.78,.24);
   bzChair(1.0,1.9,0,'#4a8a78');bzBarrel(1.93,.62,0,1.3,'#7a4632');if(l===2){bzCrate(.3,1.93,0,.14);bzLam(G[1],.08,.42,1.4);bzLam(G[1],G[1].w-.08,.42,1.4)}
   return}
  // second floor
  const h2=[0,0,.5,.5,.5,.54,.54,.56,.58,.6][l-1],U=bzSol(R0,gz,h2,W,{sd:12});bzMFac(U,[4,1,4],1,W,l*7,.72,{sill:1,box:l>=4,w:.6});
  bzBand(U,-.045,.03,W.tr,.05);let Z=gz+h2;
  // shopfront awnings and the balcony over the door
  if(l>=4){const c=l>=8?'#7a2f3a':'#2f6f6a';bzAwn(G[0],.66,g*.96,G[0].w-.7,.17,.12,c,'#f0dfb8');bzAwn(G[2],.04,g*.96,G[2].w-.08,.17,.12,c,'#f0dfb8')}bzAwn(G[0],.02,g*.9,.58,.17,.12,'#9a7a52','#b08d60');
  {const f=U[1];bzOn(f,.04,-.03,f.w-.08,.06,.16,W.tr);const a=f.at(.05,.03,.15),b=f.at(f.w-.05,.03,.15),q=tw*.62*.15;for(let i=0;i<=8;i++){const p=kLp(a,b,i/8);arLn([p,[p[0],p[1]-q]],l>=5?mt:'#2c3654',Math.max(.8,tw*.016))}arLn([[a[0],a[1]-q],[b[0],b[1]-q]],l>=5?arMix(mt,'#fff0d8',.3):'#4a5a80',Math.max(1.2,tw*.028))}
  if(l<=4){// 3: a proper hipped roof. 4: a mansard with dormers, and a side wing standing up behind
   bzBand(U,h2-.03,h2+.04,W.tr,.045);const mh=l===3?.34:.3;
   if(l===3){const Q=bzHip(R0,Z+.03,mh,.72,R,{ov:.09,rows:5,fc:W.tr,top:arMix(R,'#fff0d8',.2)});bzChim(.5,.5,Z+.2,.42,.18);bzChim(1.35,.4,Z+.16,.38,.16);}
   else{const B1=bzOff(R0,.05),T1=bzOff(R0,-.2);bzSlo(B1,T1,Z+.04,.38,R,{rows:5,top:arMix(R,'#fff0d8',.2)});for(const f of [U[0],U[2]])for(const u of [.24,.72]){const d=bzOn(f,u,h2+.09,.24,.24,.0,W.tr);const dd=bzOn({...f,z:f.z},u,h2+.09,.24,.24,.02,W.tr),q=dd.find(k=>k.nx===f.nx);bzIn(q,(a,b)=>bqWin(5,3,a-10,b-8,{lit:1,fr:0,mx:2,mw:1.6}));const z=f.z+h2+.33;poly([f.at(u-.04,h2+.33,.05),f.at(u+.28,h2+.33,.05),f.at(u+.12,h2+.47,-.02)],bzC(arMix(R,'#fff0d8',.12),f.t))}
    const wz=Z+.42;const K=bzBox(.42,.42,.62,.62,wz,.22,W);bzMFac(K,3,1,W,5,.8,{w:.7,pw:4});bzHip(K.R,wz+.22,.26,.9,R,{ov:.07,rows:4,fc:W.tr});bzChim(1.3,.34,Z+.2,.5,.17);bzChim(.34,1.3,Z+.2,.5,.17)}
   sign(Z-.02,'THE MANOR',.92,.2);lampPosts();return}
  // 5 and up: a third floor, set back a little
  bzBand(U,h2-.03,h2+.035,mt,.055);const R3=bzOff(R0,-.07),h3=[.42,.46,.46,.44,.44,.46][l-5],T=bzSol(R3,Z,h3,W,{sd:15,top:'#a89a80'});bzMFac(T,[4,1,4],1,W,l*5,.66,{sill:1,w:.56});Z+=h3;bzBand(T,h3-.03,h3+.04,W.tr,.05);
  const cz=Z+.04;
  if(l===5){const B1=bzOff(R3,.04),T1=bzOff(R3,-.3);bzSlo(B1,T1,cz,.3,R,{rows:4,top:arMix(R,'#fff0d8',.2)});bzChim(.4,1.25,cz+.1,.42,.17);bzChim(1.25,.4,cz+.1,.42,.17);const q=bzNg(.95,.95,.3,8,.3927),K=bzSol(q,cz+.3,.24,W.tr);for(const f of K)bzIn(f,(a,b)=>{bqR(a*.18,b*.12,a*.64,b*.7,'#ffd07c',1);bqG(a/2,b/2,.14,.12)});bzSlo(bzOff(q,.06),bzGrow(q,.12),cz+.54,.3,BZCU,{seam:.14});const p=bzP(.95,.95,cz+.84);kBulb(p[0],p[1],tw*.028,'#ffcb78',.4,5)}
  else{
   bzFlat(R3,cz,'#7a6e62',{tr:W.tr,cp:.06});const pz=cz+.02;
   // roof garden
   if(l>=9){bzHedge(.3,1.62,.9,.08,pz,.09);bzHedge(1.62,.3,.08,.9,pz,.09)}
   // corner pavilions: copper caps left and right
   const pav=(x,y,w,h)=>{const F=bzBox(x,y,w,w,gz+h2*.0,h2+h3+h,W);bzMFac(F,2,3,W,x*9+l,.7,{w:.62,pw:5,sill:1});bzBand(F,h2+h3+h-.05,h2+h3+h+.02,mt,.045);const z=gz+h2+h3+h+.02,q=bzOff(bzBR(x,y,w,w),.04),t=bzGrow(q,.66);bzSlo(q,t,z,.26,R,{rows:4,top:arMix(R,'#fff0d8',.25)});for(const c of [mt])bzBand(bzSol(t,z+.26,.05,{c},{top:arMix(R,'#fff0d8',.12)}),0,.05,c);const k=bzSol(bzGrow(t,.5),z+.31,.08,'#ffd890',{top:R})};
   const pw=.46;
   const tower=(x,y,w,z,h,c,n,rows,crown)=>{const q=bzCh(x,y,w,w,c),F=bzSol(q,z,h,{c:arMix(W.c,'#fff0d8',.06),pat:'ash'},{sd:x*7});bzMFac(F,[n,1,n],rows,W,x*11+l,.74,{w:.72,h:.74,b:.12,pw:5,fr:0});
     for(let j=1;j<rows;j+=Math.max(2,Math.round(rows/2)))bzBand(F,h*j/rows-.02,h*j/rows+.02,W.tr,.015);bzBand(F,h-.04,h+.03,mt,.045);crown(q,z+h+.03);return F};
   const flat=(q,z)=>{const a=bzOff(q,-.02),b=bzGrow(a,.7);bzSlo(a,b,z,.2,R,{seam:.12,top:arMix(R,'#fff0d8',.25)});const K=bzSol(b,z+.2,.2,'#ffd890');for(const f of K)bzIn(f,(u,v)=>{for(let i=0;i<=2;i++)bqR((u-3)*i/2,0,3,v,mt);bqG(u/2,v/2,.16,.14)});bzBand(K,.17,.24,mt,.05);const c=bzGrow(b,.62),J=bzSol(c,z+.44,.09,R,{top:BZBR});bzBand(J,.06,.1,mt,.02)};
   const cap=(q,z,k)=>{// stepped copper crown with a lit lantern
     const a=bzOff(q,-.04),b=bzGrow(a,.62);bzSlo(a,b,z,.26*k,R,{seam:.12,top:arMix(R,'#fff0d8',.25)});const c=bzGrow(b,.78),K=bzSol(c,z+.26*k,.15*k,'#ffd890');for(const f of K)bzIn(f,(u,v)=>{for(let i=0;i<=2;i++)bqR((u-3)*i/2,0,3,v,mt);bqG(u/2,v/2,.18,.14)});bzSlo(bzOff(c,.04),bzGrow(c,.1),z+.41*k,.32*k,l>=9?BZBR:R,{seam:.12});const p=bzP(...bzCen(c),z+.73*k);bzRod(p,[p[0],p[1]-tw*.16*k],l>=9?BZBR:'#d8c49a',tw*.03);return z+.73*k+.26*k};
   if(l===6||l===7){const x=.42,w=.98,h=.62,q=bzCh(x,x,w,w,.3),K=bzSol(q,pz,h,W);bzMFac(K,[3,1,3],1,W,l,.8,{w:.66,h:.7});bzBand(K,h-.04,h+.03,mt,.05);const B1=bzOff(q,.05),T1=bzOff(q,-.24);bzSlo(B1,T1,pz+h+.03,.36,R,{rows:5,top:arMix(R,'#fff0d8',.2)});const c=bzOff(q,-.32),L2=bzSol(c,pz+h+.39,.16,'#ffd890');for(const f of L2)bzIn(f,(u,v)=>{for(let i=0;i<=2;i++)bqR((u-3)*i/2,0,3,v,mt);bqG(u/2,v/2,.2,.14)});bzSlo(bzOff(c,.05),bzGrow(c,.1),pz+h+.55,.26,l>=7?BZCU:R,{seam:.13});const p=bzP(...bzCen(c),pz+h+.81);bzRod(p,[p[0],p[1]-tw*.2],'#d8c49a',tw*.03);bzClock(K[1],.62*h,.17,mt)}
   if(l===8||l===9){const w=l===8?.86:.82,x=.5-.04*(l-8),h=l===8?1.42:1.95;const F=tower(x,x,w,pz,h,.24,3,l===8?5:7,(q,z)=>cap(q,z,l===8?.95:1.15));
    // the lift runs behind glass on the corner
    bzIn(F[1],(a,b)=>{bqR(a*.2,0,a*.6,b-6,mt);const g2=cx.createLinearGradient(0,0,0,-b);g2.addColorStop(0,'#ffc772');g2.addColorStop(1,'#8fc0d8');cx.fillStyle=g2;cx.fillRect(a*.28,-b+9,a*.44,b-9);for(let i=1;i<9;i++)bqR(a*.28,b*i/9,a*.44,1.6,'#46557c');bqG(a/2,b*.4,.3,.14)});
    if(l===9){for(const [a,b] of [[.3,1.3],[1.3,.3]]){const q2=bzCh(a,b,.4,.4,.1),K=bzSol(q2,pz,.6,W);bzMFac(K,[2,1,2],2,W,a*5,.8,{w:.68,pw:4,fr:0});bzBand(K,.56,.62,mt,.04);bzSlo(q2,bzGrow(q2,.3),pz+.62,.22,R,{seam:.12,top:BZBR})}}}
   if(l===10){// twin towers either side of a glass hall, copper crown over the door
    const hw=.92,x=.4,q=bzCh(x,x,hw,hw,.36),K=bzSol(q,pz,1.35,W);K.forEach((f,i)=>bzIn(f,(a,b)=>{const g2=cx.createLinearGradient(0,0,0,-b);g2.addColorStop(0,'#f59a48');g2.addColorStop(1,'#ffd58a');cx.fillStyle=g2;cx.fillRect(4,-b+6,a-8,b-6);const n=i===1?3:4;for(let k=0;k<=n;k++)bqR((a-4)*k/n,0,4,b,W.tr);for(let j=1;j<4;j++)bqR(0,b*j/4,a,2.4,mt);bqG(a/2,b/2,.4,.08)}));bzBand(K,1.3,1.39,mt,.05);
    const dm=[[1,0],[.94,.16],[.76,.31],[.48,.42],[.16,.47]];for(let i=0;i<4;i++)bzSlo(bzGrow(q,dm[i][0]),bzGrow(q,dm[i+1][0]),pz+1.39+dm[i][1],dm[i+1][1]-dm[i][1],R,{seam:.16,top:i===3?BZBR:null});const p=bzP(...bzCen(q),pz+1.86);bzRod(p,[p[0],p[1]-tw*.22],BZBR,tw*.045);kBulb(p[0],p[1]-tw*.23,tw*.035,'#ffcb78',.5,6);
    tower(.14,1.16,.54,pz-.1,2.75,.15,2,9,(q2,z)=>flat(q2,z));tower(1.16,.14,.54,pz-.1,2.75,.15,2,9,(q2,z)=>flat(q2,z));bzClock(K[1],.98,.21,mt)}
   if(l>=7&&l<10){pav(.1,1.48,pw,.26);pav(1.48,.1,pw,.26)}}
  // portico: columns and a lit canopy at the corner door
  {const f=G[1],o2=.2,cw2=f.w-.1;for(const u of l>=6?[.05,.17,f.w-.17,f.w-.05]:[.09,f.w-.09]){const c=f.g(u,o2-.04);bzCy(c[0],c[1],.042,.036,l>=4?.05:0,g*.84,arMix(W.tr,'#a88a62',.4),W.tr)}bzOn(f,.03,g*.85,cw2+.04,.09,o2,mt===BZBR?BZBR:W.tr);bzOn(f,.09,g*.85+.09,cw2-.08,.05,o2-.05,W.tr)}
  sign(gz+.02+(l>=5?.12:0),'THE MANOR',.92,.19);lampPosts();
  if(l>=6){bzHedge(.12,D+.03,.42,.06,0,.12);bzHedge(D+.03,.12,.06,.42,0,.12);bzPot(1.16,1.93,0,1.3);bzPot(1.93,1.16,0,1.3)}
    if(l>=5)for(const [f,u] of [[G[0],G[0].w-.04],[G[2],.04]])bzLam(f,u,g*.6,1.3)})}
function bzClock(f,v,r,c){const p=f.at(f.w/2,v,.03),u=tw*.707,D=(k,cc)=>{cx.fillStyle=cc;cx.beginPath();cx.arc(p[0],p[1],r*k*u,0,7);cx.fill()};D(1.26,arMix(c,BZN,.5));D(1.15,c);D(.94,'#fff3d4');cx.lineCap='round';const h=(a,k,w)=>arLn([p,[p[0]+Math.sin(a)*r*k*u,p[1]-Math.cos(a)*r*k*u]],'#2a2438',w);for(let i=0;i<12;i+=3){const a=i*.5236;arLn([[p[0]+Math.sin(a)*r*.72*u,p[1]-Math.cos(a)*r*.72*u],[p[0]+Math.sin(a)*r*.82*u,p[1]-Math.cos(a)*r*.82*u]],'#8a642c',tw*.02)}h(5.2,.42,tw*.026);h(.6,.66,tw*.019);cx.lineCap='butt';kGl(p[0],p[1],r*u*2,'#ffdf9a',.24)}
ARLIVE.th=(o,l)=>{l=bzCl(l|0,1,10);bzAbout(o.x+1.96,o.y+1.96,bzMK(l),()=>bzManLive(o,l))};
function bzManLive(o,l){const g=.6;if(l<=2)bzSmoke(bzP(o.x+.6,o.y+.6,g+.72),.1,o.x,3,.2,.5);else if(l<=5)bzSmoke(l===3?bzP(o.x+.5,o.y+.5,1.75):bzP(o.x+1.28,o.y+.36,l===4?1.85:2.1),.1,o.x,3,.2,.5);
 // a flag on the roof once there's a roof worth it
 if(l>=6){const top=[2.72,2.72,3.75,4.45,3.97][l-6]+.42,c=l===10?bzP(o.x+.88,o.y+.88,top):bzP(o.x+.91,o.y+.91,top),t=RM?0:TIME*3,w=tw*.26,h=tw*.13;arLn([[c[0],c[1]+tw*.2],[c[0],c[1]-h]],'#d8c49a',Math.max(1,tw*.022));cx.beginPath();cx.moveTo(c[0],c[1]-h);for(let i=1;i<=5;i++)cx.lineTo(c[0]+w*i/5,c[1]-h+Math.sin(t-i)*tw*.012*i*.5);for(let i=5;i>=0;i--)cx.lineTo(c[0]+w*i/5,c[1]+Math.sin(t-i)*tw*.012*i*.5);cx.closePath();cx.fillStyle='#b03a3c';cx.fill();cx.strokeStyle='#141a36';cx.lineWidth=Math.max(.7,tw*.012);cx.stroke()}
 if(l===8||l===9){// the lift, going up to have a look and coming back down
  const z0=l===8?1.72:1.76,H=l===8?1.3:1.8,x=l===8?1.24:1.16,t=RM?.4:.5-.5*Math.cos(TIME*.45),p=bzP(o.x+x,o.y+x,z0+H*t);cx.fillStyle='#fff6d8';cx.fillRect(p[0]-tw*.032,p[1]-tw*.075,tw*.064,tw*.075);bzGlow(p[0],p[1]-tw*.04,tw*.11,'#ffd98c',.5)}}

// ---------- Armoury: where the crew signs for its gear ----------
const bzArH=l=>[.42,.46,.5,.54,.58,.6,.62,.64,.66,.68][bzCl(l|0,1,10)-1];
function arArmoury(l,o){l=bzCl(l|0,1,10);const L=Math.min(6,Math.ceil(l*.6)),W=l===1?{c:'#7f7468',pat:'corr',tr:'#a08058'}:bzWl(l<=2?2:l<=3?3:l<=5?4:l<=7?5:6),R=BZK.barracks,h=bzArH(l),mt=l>=8?BZBR:l>=5?BZCU:W.tr;
 bzBase(L,1,{pools:[[.36,.98,.42,.36],[.86,.86,.3,.26]]});
 kBody(()=>{const R0=bzCh(.07,.07,.8,.8,.24),F=bzSol(R0,0,h,W,{sd:4});if(l>=3)bzBand(F,0,.09,l>=6?'#46557c':arMix(W.c,'#5a4a50',.4),.015);
  bzIn(F[0],(a,b)=>{bqRoll(a*.1,a*.76,b*.74,l>=6?'#7f8cb0':'#8a7f9c',.7,(x,w,hh)=>{// the rack: sledge, wrench, bat, shield
     bqR(x,hh*.62,w,2.4,'#6a3a24',1);[[.14,'#8a5a34','#59607e'],[.34,'#c9c4bd','#c9c4bd'],[.54,'#d9a35c','#d9a35c'],[.76,'#8a5a34','#a5433a']].forEach(([u,c,k],i)=>{bqR(x+w*u,2,2.6,hh*.8,c,1);if(i===0)bqR(x+w*u-5,hh*.72,12.6,7,k,1);if(i===1){bqO(x+w*u+1.3,hh*.82,4.4,k);bqR(x+w*u,hh*.85,2.6,6,'#ffbe6a',1)}if(i===2)bqR(x+w*u-1,hh*.4,4.6,hh*.45,k,1);if(i===3)bqO(x+w*u+1,hh*.5,6,k,'#ffe0a0',1.6)})})});
  bzIn(F[2],(a,b)=>{const n=2;for(let i=0;i<n;i++)bqWin(a*(.12+i*.44),b*.34,a*.3,b*.36,{lit:i===0||l>=4,fr:W.tr,mx:2,my:2,mw:1.6,sill:W.tr});if(l<3)bqR(0,b*.1,a,3,'rgba(10,10,34,.3)',1)});
  bzIn(F[1],(a,b)=>{bqDoor(a*.24,a*.52,b*.62,'#4a3f86',{fr:W.tr,tr:l>=3})});
  bzBand(F,h-.05,h+.02,W.tr,.035);let Z=h+.02;
  // upper floor from 5, roof with a long saw-tooth light
  if(l>=5){const u=bzOff(R0,-.07),uh=.2+.018*l,U=bzSol(u,Z,uh,W);bzMFac(U,[4,1,4],1,W,l,.85,{w:.7,h:.66,pw:4,fr:0});bzBand(U,uh-.03,uh+.03,mt,.035);bzArR(u,Z+uh+.03,l,R,mt)}else bzArR(R0,Z,l,R,mt);
  // badge over the corner door: crossed sledge and spanner
  {const f=F[1],r=.15+.006*l,p=f.at(f.w/2,h+.05+(l>=5?.06:0),.05),u=tw*.707,D=(k,c)=>{cx.fillStyle=c;cx.beginPath();cx.arc(p[0],p[1],r*k*u,0,7);cx.fill()};D(1.22,arMix(mt,BZN,.35));D(1.12,mt);D(.94,'#3a3272');cx.lineCap='round';const q=r*u,ln=(a,b,c,d,k,w)=>arLn([[p[0]+a*q,p[1]+b*q],[p[0]+c*q,p[1]+d*q]],k,w*q);ln(-.5,.55,.4,-.4,'#d9a35c',.16);poly([[p[0]+.12*q,p[1]-.6*q],[p[0]+.62*q,p[1]-.1*q],[p[0]+.42*q,p[1]+.1*q],[p[0]-.08*q,p[1]-.4*q]],'#c9d0de');ln(.5,.55,-.36,-.38,'#efe6d2',.17);cx.strokeStyle='#efe6d2';cx.lineWidth=.17*q;cx.beginPath();cx.arc(p[0]-.46*q,p[1]-.48*q,.2*q,.2,4.6);cx.stroke();cx.lineCap='butt';kGl(p[0],p[1],q*1.8,'#c9b0ff',.12)}
  if(l>=4)bzAwn(F[2],.03,h*.84,F[2].w-.06,.14,.1,l>=8?'#7a2f3a':'#5a4f96','#efe0c0',{n:7});if(l>=8)bzAwn(F[0],.03,h*.9,F[0].w-.06,.1,.08,'#7a2f3a','#efe0c0',{n:9});
  // stores out the front
  bzCrate(.17,.96,0,.13);if(l>=2)bzCrate(.95,.2,0,.13,'#8f6a42');if(l>=3)bzCrate(.955,.36,0,.1,'#b58a54');if(l>=4)bzBarrel(.3,.965,0,.8,'#5a4f96');if(l>=5){bzLam(F[1],.05,h*.62,1.1);bzLam(F[1],F[1].w-.05,h*.62,1.1)}
  if(l>=6)bzBarrel(.95,.5,0,.8,'#5a4f96')})}
function bzArR(R0,Z,l,R,mt){const T=bzOff(R0,-.2),mh=.2+.012*l;bzSlo(bzOff(R0,.05),T,Z,mh,R,{rows:4,top:arMix(R,'#fff0d8',.16)});const z=Z+mh,c=bzCen(T);if(l>=6)bzChim(.2,.34,Z+.04,.34+.05*(l-5),.13,l>=9?'#d8c49a':'#96503a');
 const tw2=[0,0,0,0,0,0,.42,.52,.62,.74][l-1];
 if(l>=3&&l<7){const n=l>=5?2:1;for(let i=0;i<n;i++){const x=c[0]-.14+(n>1?-.04:0),y=c[1]-.17+i*.19-(n>1?.03:-.08);const q=[bzP(x,y+.15,z),bzP(x+.32,y+.15,z),bzP(x+.32,y,z+.17),bzP(x,y,z+.17)];poly([bzP(x+.32,y+.15,z),bzP(x+.32,y,z),bzP(x+.32,y,z+.17)],bzC(R,1));poly(q,'#ffcf80');for(let k=0;k<=4;k++)arLn([kLp(q[0],q[1],k/4),kLp(q[3],q[2],k/4)],mt,Math.max(.8,tw*.02));arLn([q[3],q[2]],arMix(R,'#fff0d8',.3),Math.max(1.2,tw*.03));kGl((q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2,tw*.2,BZWA,.2)}}
 if(l<=2){bzVent(c[0]+.02,c[1]+.02,z,.17)}
 if(tw2){const s=.34,q=bzBR(c[0]-s/2,c[1]-s/2,s,s),W=bzWl(l>=8?6:5),F=bzSol(q,z-.02,tw2,W);bzMFac(F,2,l>=9?3:2,W,l,.8,{w:.66,pw:4,fr:0});bzBand(F,tw2-.05,tw2+.02,mt,.05);const z2=z+tw2;bzSlo(bzOff(q,.05),bzGrow(q,.2),z2,.24,R,{rows:4,top:mt});const p=bzP(c[0],c[1],z2+.24);bzRod(p,[p[0],p[1]-tw*.13],mt,tw*.03);kBulb(p[0],p[1]-tw*.14,tw*.022,'#ffcb78',.45,5);
  if(l>=9)for(const [a,b] of l===9?[[-.27,.1]]:[[-.27,.1],[.1,-.27]]){const q2=bzBR(c[0]+a,c[1]+b,.16,.16),K=bzSol(q2,z-.1,.36,W);for(const f of K)bzIn(f,(u,v)=>bqWin(u*.25,v*.3,u*.5,v*.45,{lit:1,fr:0}));bzSlo(bzOff(q2,.03),bzGrow(q2,.1),z+.26,.17,BZBR)}}}
