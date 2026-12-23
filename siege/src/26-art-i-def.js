// ---------- defences: a fixed base (cached per level) and a head that turns (cached per direction, see bzHead) ----------
// gunmetal that leans to the type's colour, better kept as levels rise
const bzGm=(L,c,k)=>arMix(['#7c7884','#747a8e','#66708c','#5a6788','#4a5a82','#3c4c78'][L-1],c,k==null?.12:k);
// the shared mount: sandbags, brick, dressed stone, then steel and brass
function bzMount(L,c,o={}){const W=bzWl(L),r=o.r||.43,h=(o.h||[.12,.16,.2,.23,.26,.29])[L-1],n=o.n||8,rot=Math.PI/n,x=.5,y=.5;let F;
 if(L===1){bzCy(x,y,r*.98,r*.98,0,h*.7,'#6a5444','#8a6c50');bzBags(bzArcPts(x,y,r*.97,11),0,1.15,'#c2a070',2);return h}
 if(L===2){F=bzSol(bzNg(x,y,r,n,rot),0,h,{c:W.c,pat:'brick'},{top:'#a88a70'});bzBand(F,h-.05,h,W.tr,.02)}
 else{F=bzSol(bzNg(x,y,r+.03,n,rot),0,.07,L>=5?{c:'#46557c',pat:'ash'}:{c:arMix(W.c,'#5a4a50',.35),pat:'stone'},{top:W.tr});F=bzSol(bzNg(x,y,r-.01,n,rot),.07,h-.07,L>=5?{c:arMix(W.c,'#8a94ac',.15),pat:'ash'}:W,{top:arMix(W.tr,'#6a5a58',.4)});bzBand(F,h-.13,h-.05,W.tr,.025);if(L>=6)bzBand(F,h-.17,h-.14,BZBR,.012)}
 // a ring of the type's colour round the turntable
 const p=bzP(x,y,h),q=r*.74*tw*.707;for(const [k,cc] of [[1.08,'#1c2444'],[1,c],[.8,'#2c3654'],[.72,'#46557c']]){cx.fillStyle=cc;cx.beginPath();cx.ellipse(p[0],p[1],q*k,q*k/2,0,0,7);cx.fill()}
 if(L>=4)for(const a of [.785,.785+1.5708,.785-1.5708,.785+3.1416].sort((a,b)=>Math.sin(a+.785)-Math.sin(b+.785))){const X=x+Math.cos(a)*r*.98,Y=y+Math.sin(a)*r*.98;if(X+Y<.8)continue;bzBox(X-.06,Y-.06,.12,.12,0,h+.06,{c:L>=6?'#46557c':W.tr},{top:L>=6?BZBR:L>=5?BZCU:undefined})}return h}

// ---------- Turret: a fat red gun that means it ----------
const bzTuH=L=>[.12,.16,.2,.23,.26,.29][L-1];
function arTurret(l,o){const L=kLv(l);bzBase(L,1,{k:.9});kBody(()=>{bzMount(L,BZK.cannon);if(L>=2){for(let i=0;i<Math.min(3,L-1);i++)bzCy(.93,.38+i*.1,.038,.032,0,.13,'#c9a05a','#e8c880')}if(L>=3)bzCrate(.3,.95,0,.11,'#6a7a4a')})}
function bzTuHead(A,L){const R=BZK.cannon,g=bzGm(L,'#3a4060',.2),k=.92+.04*L,fr2=Math.cos(A)+Math.sin(A)>-.2,n=L>=4?2:1,bw=(n>1?.095:.12)+.007*L,len=.42+.022*L,z=.17;kBody(()=>{
  const guns=()=>{for(const s of n>1?(Math.cos(A)-Math.sin(A)>0?[-.085,.085]:[.085,-.085]):[0]){const [p,q]=bzTub(A,.02,len,s*k,z,z+.035,bw*1.05,bw*.92,g);const B2=(a,b,w,c)=>arBand2(p[0],p[1],q[0],q[1],a,b,w*tw,c);B2(.42,.52,bw*1.16,R);bzMuz(p,q,bw*1.34,arSh(g,-.1),L>=6?BZBR:L>=5?BZCU:'#b9bccb')}};
  const body=()=>{bzSol(bzTB(A,-.2*k,.14*k,-.2*k,.2*k),0,.07,{c:'#2c3654'});const b=bzTR(A,[[-.27*k,.15*k],[-.16*k,.2*k],[.1*k,.2*k],[.17*k,.12*k],[.17*k,-.12*k],[.1*k,-.2*k],[-.16*k,-.2*k],[-.27*k,-.15*k]]);bzSol(b,.05,.17,{c:R});bzSlo(b,bzGrow(b,.66),.22,.075,R,{top:arMix(R,'#ffe0c0',.26)});
   // hatch, and a lamp
   const h=bzAt({x:0,y:0},A,-.07*k,0,.3);cx.fillStyle=arSh(R,-.35);cx.beginPath();cx.ellipse(h[0],h[1],tw*.075,tw*.04,0,0,7);cx.fill();cx.fillStyle=L>=6?BZBR:L>=5?BZCU:arMix(R,'#ffe0c0',.35);cx.beginPath();cx.ellipse(h[0],h[1]-tw*.012,tw*.055,tw*.028,0,0,7);cx.fill();};
  if(fr2){body();guns()}else{guns();body()}})}
ARLIVE.cannon=(o,l)=>{const L=kLv(l),z=bzTuH(L),A=bzHead(o,'cannon',L,z,bzTuHead,{rec:.05,up:.75});if(o.flash>0){const f=.5+.022*L;bzFlash(bzAt(o,A,f,0,z+.2),bzAt(o,A,f+.3,0,z+.22),o.flash,.34)}};

// ---------- Sniper nest: a tall blind on legs with one patient person in it ----------
const bzNeH=L=>[.6,.66,.72,.78,.84,.9][L-1];
const bzNeW=L=>L<3?bzWl(L):{...bzWl(L),c:arMix(bzWl(L).c,'#5a76ac',[0,0,0,.42,.5,.52][L-1])};
function arTower(l,o){const L=kLv(l),W=bzNeW(L),R=BZK.tower,H=bzNeH(L);bzBase(L,1,{k:.74,cast:.22});
 kBody(()=>{if(L<=2){const c=L===1?'#94683f':'#7a583c',leg=(x,y,tx,ty)=>bzRod(bzP(x,y,0),bzP(tx,ty,H),c,tw*.07);leg(.2,.2,.3,.3);leg(.8,.2,.7,.3);leg(.2,.8,.3,.7);for(const [a,b] of [[.05,.38],[.38,.72]]){arLn([bzP(.22,.8,a*H),bzP(.76,.76,b*H)],bzC(c,.1),tw*.03);arLn([bzP(.78,.78,a*H),bzP(.76,.24,b*H)],bzC(c,.9),tw*.03)}leg(.8,.8,.7,.7);if(L===2)bzSol(bzBR(.3,.3,.4,.4),0,.3,{c:W.c,pat:'brick'},{top:W.tr})
    ;for(let i=1;i<7;i++)arLn([bzP(.86,.62,H*i/7),bzP(.86,.5,H*i/7)],bzC('#c79a60',.5),Math.max(1,tw*.022));for(const y of [.62,.5])arLn([bzP(.88,y,0),bzP(.8,y,H)],bzC('#c79a60',.6),Math.max(1,tw*.022))}
  else{const b=bzSol(bzBR(.2,.2,.6,.6),0,.16,L>=5?{c:'#46557c',pat:'ash'}:{c:arMix(W.c,'#5a4a50',.35),pat:'stone'},{top:W.tr}),F=bzSol(bzBR(.27,.27,.46,.46),.16,H-.16,W);for(const f of F)bzIn(f,(a,h)=>{bqR(0,0,6,h,W.tr);bqR(a-6,0,6,h,W.tr);for(let i=0;i<(L>=5?2:1);i++)bqWin(a*.32,h*(.2+i*.36),a*.36,h*(L>=5?.22:.4),{lit:(i+L)%2===0||f.t<.5,fr:W.tr,my:2,mw:1.4})});if(L>=4)bzBand(F,(H-.16)*.55,(H-.16)*.55+.045,bzTrim(L),.02)}
  // the nest: a deck, then a rail with a coloured band
  bzSol(bzBR(.2,.2,.6,.6),H-.07,.07,{c:'#4a3a3c'});const D=bzSol(bzBR(.1,.1,.8,.8),H,.06,L<=2?{c:'#94683f',pat:'plank'}:{c:W.tr},{top:'#6a4a34'});
  const wl={c:L<=2?'#a87444':arMix(W.c,'#fff0d8',.05),pat:L<=2?'vpl':L<=4?'stone':0},pz=H+.06,ph=.17;bzBox(.1,.1,.8,.06,pz,ph,wl);bzBox(.1,.16,.06,.74,pz,ph,wl);
  const rw=.56+.012*L,z=pz+.56,q=bzBR(.04,.04,rw,rw),pc=L>=5?'#3a4a70':'#5a4032';for(const [a,b] of [[.13,.13],[rw-.02,.13],[.13,rw-.02],[rw-.02,rw-.02]])bzPole(a,b,pz,.56,pc,.055);
  if(L===1){bzSlo(bzOff(q,.05),bzGrow(q,.3),z,.2,'#5a80b8',{rows:3,top:'#8fb0de'});const p=bzP(.45,.55,z+.08);poly([[p[0]-tw*.06,p[1]],[p[0]+tw*.05,p[1]+tw*.03],[p[0]+tw*.05,p[1]-tw*.05],[p[0]-tw*.05,p[1]-tw*.08]],'#b8925a')}
  else{bzHip(q,z,.2+.025*L,L>=5?.66:.86,R,{ov:.05,rows:4,fc:bzTrim(L)});const tz=z+.25+.025*L,c=.04+rw/2;if(L>=5){const k=bzBR(c-.1,c-.1,.2,.2);bzSol(k,tz,.1,'#ffd890',{top:R});bzSlo(bzOff(k,.04),bzGrow(k,.1),tz+.1,.13,bzTrim(L))}else bzPole(c,c,tz-.04,.16+.02*L,'#d5d2cf',.022)}})}
// drawn over the turning part: the front rail
function bzNestTop(o,L){const H=bzNeH(L),W=bzNeW(L),R=BZK.tower,sp=arSprite('NT|'+L,1,()=>kBody(()=>{const wl={c:L<=2?'#a87444':arMix(W.c,'#fff0d8',.05),pat:L<=2?'vpl':L<=4?'stone':0},ph=.17,a=bzBox(.84,.1,.06,.8,0,ph,wl),b=bzBox(.1,.84,.8,.06,0,ph,wl);for(const f of [b.l,a.r])bzIn(f,(w,h)=>{bqR(0,h*.3,w,h*.4,R);bqR(0,h-3,w,3,bzTrim(L))});if(L>=3)for(const [x,y] of [[.84,.84],[.08,.84],[.84,.08]])bzBox(x-.02,y-.02,.1,.1,0,ph+.05,{c:W.tr},{top:L>=5?bzTrim(L):undefined})}),.55,.2),p=P(o.x,o.y),k=tw/sp.tw,go=()=>cx.drawImage(sp.c,p[0]-sp.ax*k,p[1]-sp.ay*k-(H+.06)*tw*.62,sp.w*k,sp.h*k);go();
 if(o.hit>0){const ga=cx.globalAlpha;cx.globalCompositeOperation='lighter';cx.globalAlpha=ga*Math.min(1,o.hit/.15)*.22;go();cx.globalAlpha=ga;cx.globalCompositeOperation='source-over'}}
// the shooter: big flat cap, blue coat, a rifle longer than they are
function bzNeHead(A,L){const c='#35588f',at=(f,s,z)=>bzAt({x:0,y:0},A,f,s,z),fr2=Math.cos(A)+Math.sin(A)>-.1;kBody(()=>{const gun=()=>{const w=.036+.003*L,[p,q]=bzTub(A,-.1,.56+.02*L,.07,.25,.27,w*1.3,w,L>=6?'#5a6a94':'#6a6f80');arBand2(p[0],p[1],q[0],q[1],0,.34,w*1.9*tw,'#7a4a2c');arBand2(p[0],p[1],q[0],q[1],.93,1,w*1.7*tw,L>=5?bzTrim(L):'#3a4060');const a=at(.05,.07,.315),b=at(.22,.07,.32);arLn([a,b],'#20284a',tw*.045);arLn([a,b],L>=5?bzTrim(L):'#8f95a8',tw*.022)};
   const man=()=>{const b=P(.5,.5),px=b[0],py=b[1];cx.fillStyle=arSh(c,-.3);arRR(px-tw*.115,py-tw*.2,tw*.23,tw*.22,tw*.07);cx.fill();cx.fillStyle=c;arRR(px-tw*.115,py-tw*.2,tw*.17,tw*.2,tw*.06);cx.fill();const h=at(.05,.0,.38);cx.fillStyle='#d99a72';cx.beginPath();cx.arc(h[0],h[1],tw*.088,0,7);cx.fill();cx.fillStyle='#efc09a';cx.beginPath();cx.arc(h[0]-tw*.02,h[1]-tw*.01,tw*.06,0,7);cx.fill();const k=at(.03,0,.46),e=at(.17,0,.43);cx.fillStyle='#6a4a3a';cx.beginPath();cx.ellipse(k[0],k[1],tw*.105,tw*.062,0,0,7);cx.fill();cx.fillStyle='#8a6248';cx.beginPath();cx.ellipse(k[0]-tw*.015,k[1]-tw*.018,tw*.08,tw*.042,0,0,7);cx.fill();arLn([k,e],'#6a4a3a',tw*.06)};
   if(fr2){man();gun()}else{gun();man()}})}
ARLIVE.tower=(o,l)=>{const L=kLv(l),z=bzNeH(L)+.06,act=o.ang!=null;
 // searchlight sweeping the street, from a cached beam
 const A=bzHead(o,'tower',L,z,bzNeHead,{rec:.03,up:.72,idle:2.6});
 if(!BPIC&&!LT()&&L>=2){const g=bzAt(o,A,act?2.1:1.5,0,0),lp=bzAt(o,A,.2,0,z+.1),rx=tw*(act?.36:.28),vx=g[0]-lp[0],vy=g[1]-lp[1],vl=Math.hypot(vx,vy)||1,nx=-vy/vl,ny=vx/vl,ga=cx.globalAlpha;cx.globalCompositeOperation='lighter';cx.globalAlpha=ga*(act?.13:.075);poly([[lp[0]+nx,lp[1]+ny],[g[0]+nx*rx,g[1]+ny*rx*.5],[g[0]-nx*rx,g[1]-ny*rx*.5],[lp[0]-nx,lp[1]-ny]],'#c8d8f4');cx.beginPath();cx.ellipse(g[0],g[1],rx,rx*.5,0,0,7);cx.fill();cx.globalAlpha=ga;cx.globalCompositeOperation='source-over'}
 if(o.flash>0)bzFlash(bzAt(o,A,.6,.07,z+.27),bzAt(o,A,.86,.07,z+.28),o.flash,.24,'#ffe6b0');bzNestTop(o,L)};

// ---------- Mortar pit: a sandbagged hole with a drainpipe of a barrel ----------
const bzMoH=L=>[.17,.19,.21,.23,.25,.27][L-1];
function arMortar(l,o){const L=kLv(l),W=bzWl(L),R=BZK.mortar,h=bzMoH(L);bzBase(L,1,{k:.9});
 kBody(()=>{const n=8,rot=Math.PI/8,out=bzNg(.5,.5,.47,n,rot),inn=bzNg(.5,.5,.32,n,rot);
  if(L<=2){bzCy(.5,.5,.45,.45,0,.03,'#4a3a38','#2c2434');bzBags(bzArcPts(.5,.5,.4,12),0,1.2,L===1?'#b8976a':'#cdaa74',L===1?2:3)}
  else{const F=bzSol(out,0,h,L>=5?{c:arMix(W.c,'#8a94ac',.15),pat:'ash'}:W,{top:W.tr});bzBand(F,h-.07,h-.01,R,.02);if(L>=5)bzBand(F,0,.07,'#46557c',.02);const q=inn.map(p=>bzP(p[0],p[1],h));cx.save();poly(q,bzC(W.c,.7));cx.clip();poly(inn.map(p=>bzP(p[0],p[1],.03)),'#2c2438');cx.restore();for(let i=0;i<8;i+=L>=4?1:2){const a=rot-i*.785,X=.5+Math.cos(a)*.4,Y=.5+Math.sin(a)*.4;if(L>=4)bzBox(X-.045,Y-.045,.09,.09,h,.045,L>=6?BZBR:L>=5?BZCU:W.tr)}}
  // shells standing by, each one written on
  for(let i=0;i<Math.min(4,1+Math.ceil(L/2));i++){const x=i<2?.95-.0*i:.3-.12*(i-2),y=i<2?.42-.13*i:.96,k=bzCy(x,y,.052,.052,0,.17,R,null),p=[k.px,k.py-k.h];kHoop(k,.25,'#5a3a24',Math.max(1,tw*.022));cx.fillStyle='#e6c27a';cx.beginPath();cx.moveTo(p[0]-k.a,p[1]);cx.quadraticCurveTo(p[0]-k.a*.8,p[1]-tw*.07,p[0],p[1]-tw*.095);cx.quadraticCurveTo(p[0]+k.a*.8,p[1]-tw*.07,p[0]+k.a,p[1]);cx.fill()}})}
function bzMoHead(A,L){const g=bzGm(L,'#3a4060',.15),R=BZK.mortar,at=(f,s,z)=>bzAt({x:0,y:0},A,f,s,z),w=.21+.011*L;kBody(()=>{const b=at(-.12,0,.08),e=at(.13+.008*L,0,.5+.035*L);for(const s of [-1,1]){const q=at(.24,s*.17,.0),m=kLp(b,e,.62);arLn([q,m],'#20284a',tw*.06);arLn([q,m],'#8a90a4',tw*.028)}bzCy(.5-.12*Math.cos(A),.5-.12*Math.sin(A),.15,.13,0,.07,'#2c3654');arTube(b[0],b[1],e[0],e[1],w*tw*1.05,w*tw,g,null);const B2=(a,c,k,cc)=>arBand2(b[0],b[1],e[0],e[1],a,c,w*k*tw,cc);B2(.04,.2,1.18,'#2c3654');B2(.4,.54,1.08,R);B2(.4,.425,1.1,arMix(R,'#fff0d8',.4));B2(.88,1,1.2,L>=6?BZBR:L>=5?BZCU:'#49557a');
   const q=Math.atan2(e[1]-b[1],e[0]-b[0])+Math.PI/2;for(const [k,cc] of [[.6,L>=6?'#ffdf98':L>=5?'#e09a68':'#aab2c8'],[.47,'#0c1024']]){cx.fillStyle=cc;cx.beginPath();cx.ellipse(e[0],e[1],w*k*tw,w*k*.55*tw,q,0,7);cx.fill()}})}
ARLIVE.mortar=(o,l)=>{const L=kLv(l),A=bzHead(o,'mortar',L,.05,bzMoHead,{rec:.03,up:.85,idle:.8}),e=bzAt(o,A,.13,0,.6+.035*L);if(o.flash>0){bzGlow(e[0],e[1],tw*.4,'#ffb45a',Math.min(1,o.flash*7));for(let i=0;i<3;i++){const k=1-Math.min(1,o.flash*8),r=tw*(.12+k*.16);cx.globalAlpha*=1;cx.drawImage(bzPuffS(),e[0]+(i-1)*tw*.1-r,e[1]-tw*(.12+k*.4)-r,r*2,r*2)}}};

// ---------- Flak gun: four long barrels pointed at whoever thought flying was clever ----------
const bzFlH=L=>[.12,.15,.18,.21,.24,.27][L-1];
function arFlak(l,o){const L=kLv(l);bzBase(L,1,{k:.9});kBody(()=>{bzMount(L,BZK.flak,{h:[.12,.15,.18,.21,.24,.27]});bzCrate(.94,.3,0,.13,'#6f7c3c');if(L>=3)bzCrate(.94,.46,0,.11,'#6f7c3c');if(L>=2){bzPole(.12,.95,0,.4,'#4a5478',.03);const p=bzP(.12,.95,.4);poly([[p[0],p[1]],[p[0]+tw*.17,p[1]+tw*.035],[p[0]+tw*.17,p[1]+tw*.1],[p[0],p[1]+tw*.075]],'#e8762e');poly([[p[0]+tw*.055,p[1]+tw*.012],[p[0]+tw*.11,p[1]+tw*.023],[p[0]+tw*.11,p[1]+tw*.092],[p[0]+tw*.055,p[1]+tw*.084]],'#f4e8cc')}})}
function bzFlHead(A,L){const R=BZK.flak,g=bzGm(L,'#3a4060',.2),fr2=Math.cos(A)+Math.sin(A)>-.1,at=(f,s,z)=>bzAt({x:0,y:0},A,f,s,z),ss=Math.cos(A)-Math.sin(A)>0?1:-1;kBody(()=>{
  const guns=()=>{for(const s of [-.15*ss,.15*ss])for(const dz of [.0,.12]){const w=.07+.004*L,p=at(-.04,s,.17+dz),q=at(.4+.014*L,s,.62+.02*L+dz);arTube(p[0],p[1],q[0],q[1],w*tw*1.15,w*tw*.8,g,null);bzMuz(p,q,w*1.45,L>=6?BZBR:L>=5?BZCU:'#4a5880',0,.075);arBand2(p[0],p[1],q[0],q[1],.0,.3,w*tw*1.5,arSh(g,-.25))}};
  const base=()=>{bzSol(bzTB(A,-.22,.1,-.13,.13),0,.12,{c:'#2c3654'});for(const s of [-.24*ss,.24*ss])bzSol(bzTB(A,-.16,.08,s-.035,s+.035),0,.3,{c:R},{top:arMix(R,'#fff0c8',.3)});bzSol(bzTB(A,-.18,.02,-.22,.22),.12,.12,{c:R},{top:arMix(R,'#fff0c8',.3)})};
  const seat=()=>{bzSol(bzTB(A,-.36,-.2,-.08,.08),.1,.04,{c:'#7a4a2c'});bzSol(bzTB(A,-.38,-.34,-.08,.08),.12,.16,{c:'#7a4a2c'})};
  const sh=()=>{bzSol(bzTB(A,.06,.1,-.3,.3),.07,.25+.01*L,{c:arMix(R,'#fff0c8',.06)},{top:L>=5?bzTrim(L):arMix(R,'#fff0c8',.45)})};
  if(fr2){seat();base();guns();sh()}else{sh();guns();base();seat()}})}
ARLIVE.flak=(o,l)=>{const L=kLv(l),z=bzFlH(L),A=bzHead(o,'flak',L,z,bzFlHead,{rec:.03,up:1.05});if(o.flash>0)for(const s of [-.15,.15]){const p=bzAt(o,A,.43,s,z+.74+.02*L),q=bzAt(o,A,.58,s,z+.98);bzFlash(p,q,o.flash,.2)}};

// ---------- Water cannon: a fat blue tank with a fire nozzle and no sense of humour ----------
const bzHoH=L=>[.4,.46,.51,.56,.62,.68][L-1];
function arHose(l,o){const L=kLv(l),W=bzWl(L),R=BZK.hose,h=bzHoH(L),mt=L>=6?BZBR:L>=5?BZCU:'#c9d0de';bzBase(L,1,{k:.86});
 kBody(()=>{const bh=[.05,.09,.1,.11,.12,.13][L-1],F=bzSol(bzNg(.5,.5,.45,8,.3927),0,bh,L>=5?{c:'#46557c',pat:'ash'}:W,{top:W.tr});
  const k=bzCy(.5,.5,.36,.36,bh,h-bh,R,arMix(R,'#e6fbff',.3));kHoop(k,.08,mt,Math.max(1.4,tw*.04));kHoop(k,.94,mt,Math.max(1.4,tw*.04));if(L>=3)kHoop(k,.5,mt,Math.max(1,tw*.024));
  // painted wave and a gauge that's always a bit high
  {const p=bzP(.5,.5,bh+(h-bh)*.5),r=k.a;cx.save();cx.beginPath();cx.ellipse(p[0],p[1]+tw*.02,r,r*.5,0,.35,Math.PI-.35);cx.strokeStyle='#e8f6f6';cx.lineWidth=tw*.045;cx.setLineDash([tw*.09,tw*.05]);cx.stroke();cx.setLineDash([]);cx.restore();const g=bzP(.74,.92-.14,bh+(h-bh)*.62);cx.fillStyle=mt;cx.beginPath();cx.arc(g[0],g[1],tw*.065,0,7);cx.fill();cx.fillStyle='#fff3d4';cx.beginPath();cx.arc(g[0],g[1],tw*.046,0,7);cx.fill();arLn([g,[g[0]+tw*.03,g[1]-tw*.02]],'#c0443c',Math.max(.8,tw*.018))}
  if(L>=4)for(const [x,y] of [[.14,.86],[.86,.14]]){const q=bzCy(x,y,.11,.11,0,h*.66,arMix(R,BZN,.1),arMix(R,'#e6fbff',.3));kHoop(q,.9,mt,Math.max(1,tw*.024));kHoop(q,.12,mt,Math.max(1,tw*.024))}
  // hydrant and hose on the corner
  bzCy(.88,.86,.05,.045,0,.15,'#c0443c','#e2694e');bzCy(.88,.86,.06,.06,.1,.025,'#e2694e');{const p=bzP(.68,.96,.02);cx.lineWidth=tw*.035;for(const [r,c] of [[.08,'#d9b25c'],[.045,'#b98d3c']]){cx.strokeStyle=c;cx.beginPath();cx.ellipse(p[0],p[1],tw*r,tw*r*.5,0,0,7);cx.stroke()}}})}
function bzHoHead(A,L){const R=BZK.hose,g=L>=6?BZBR:L>=5?BZCU:'#c0443c',fr2=Math.cos(A)+Math.sin(A)>-.15,at=(f,s,z)=>bzAt({x:0,y:0},A,f,s,z);kBody(()=>{const gun=()=>{const [p,q]=bzTub(A,-.04,.44+.018*L,0,.16,.23,.15,.085,g);const B2=(a,b,w,c)=>arBand2(p[0],p[1],q[0],q[1],a,b,w*tw,c);B2(.3,.38,.15,'#efe6d2');bzMuz(p,q,.135,'#efe6d2','#ffffff',.09)};
  const b=()=>{bzCy(.5,.5,.15,.12,0,.1,'#35466e','#59688f');const F=bzSol(bzTB(A,-.17,.07,-.1,.1),.08,.17,{c:g},{top:arMix(g,'#fff0d8',.35)});const p=at(-.17,0,.27),r=tw*.085;cx.strokeStyle='#20284a';cx.lineWidth=tw*.034;cx.beginPath();cx.ellipse(p[0],p[1],r,r*.62,0,0,7);cx.stroke();cx.strokeStyle='#efe6d2';cx.lineWidth=tw*.016;cx.stroke()};
  if(fr2){b();gun()}else{gun();b()}})}
ARLIVE.hose=(o,l)=>{const L=kLv(l),z=bzHoH(L),A=bzHead(o,'hose',L,z,bzHoHead,{rec:.02,up:.7}),f=.47+.018*L,p=bzAt(o,A,f,0,z+.23);if(o.flash>0){const ga=cx.globalAlpha,q=bzAt(o,A,f+.55,0,z+.12),k=Math.min(1,o.flash*8);cx.globalAlpha=ga*k*.9;cx.lineCap='round';arLn([p,q],'#8fd4ea',tw*.11);arLn([p,q],'#eafaff',tw*.05);cx.lineCap='butt';for(let i=0;i<4;i++){const r=tw*(.07+.03*i),t=.55+i*.18;cx.globalAlpha=ga*k*.55;cx.fillStyle='#d8f4fc';cx.beginPath();cx.arc(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+(i%2?1:-1)*tw*.03,r*.6,0,7);cx.fill()}cx.globalAlpha=ga}
 else if(!RM){const t=(TIME*.8+o.x)%1;cx.fillStyle='#bfeaf6';cx.beginPath();cx.arc(p[0],p[1]+t*t*tw*.42,Math.max(.8,tw*.018),0,7);cx.fill()}};

// ---------- Gatling nest: sandbags, brass and six barrels ----------
const bzGaH=L=>[.2,.22,.25,.28,.31,.34][L-1];
function arGat(l,o){const L=kLv(l),W=bzWl(L),R=BZK.gat,h=bzGaH(L);bzBase(L,1,{k:.92});
 kBody(()=>{const F=bzSol(bzNg(.5,.5,.4,8,.3927),0,h,L<=1?{c:'#7a5c40',pat:'vpl'}:L>=5?{c:'#46557c',pat:'ash'}:W,{top:'#6a5648'});bzBags(bzArcPts(.5,.5,.45,13),0,1.12,R,Math.min(3,1+Math.ceil(L/2)));if(L>=4)bzBags(bzArcPts(.5,.5,.4,12),h-.02,1,arMix(R,'#fff0d8',.12),1);
  if(L>=3)bzBarrel(.93,.32,0,.9,'#6a7a4a');bzCrate(.14,.93,0,.13,'#6f7c3c');{const p=bzP(.75,.96,.01);for(let i=0;i<5+L;i++){const x=p[0]+((i*37)%11-5)*tw*.022,y=p[1]+((i*23)%7-3)*tw*.011;arLn([[x,y],[x+tw*.028,y+((i%3)-1)*tw*.01]],'#e8bb58',Math.max(.9,tw*.018))}}
  if(L>=5){for(const [x,y] of [[.08,.5],[.5,.08]])bzBox(x-.05,y-.05,.1,.1,0,h+.12,L>=6?{c:'#46557c'}:{c:W.tr},{top:L>=6?BZBR:BZCU})}})}
function bzGaHead(A,L,st){const g=bzGm(L,'#3a4060',.15),R=BZK.gat,fr2=Math.cos(A)+Math.sin(A)>-.15,at=(f,s,z)=>bzAt({x:0,y:0},A,f,s,z),z=.22;kBody(()=>{const S=st>1?.52:0,rr=.075+.004*L,f1=.5+.02*L;
  const guns=()=>{const B=[],rc=L>=5?bzTrim(L):arMix(R,'#fff0d8',.1),drum=(f,w)=>{const p=at(f,0,z+.01),q=at(f+w,0,z+.012),a=Math.atan2(q[1]-p[1],q[0]-p[0]),W2=tw*rr*2.75;arTube(p[0],p[1],q[0],q[1],W2,W2,rc,null);cx.fillStyle=arMix(rc,'#fff0d8',.3);cx.beginPath();cx.ellipse(q[0],q[1],W2/2,W2*.3,a+Math.PI/2,0,7);cx.fill()};for(let i=0;i<6;i++){const a=i*1.0472+S;B.push([Math.cos(a)*rr,Math.sin(a)*rr])}B.sort((a,b)=>a[1]-b[1]);
   const run=(f0,f1b,tip)=>{for(const [s,dz] of B){const p=at(f0,s,z+dz),q=at(f1b,s,z+dz+.01);arLn([p,q],'#161c38',tw*.056);arLn([p,q],g,tw*.042);arLn([[p[0],p[1]-tw*.009],[q[0],q[1]-tw*.009]],arMix(g,'#fff0d8',.5),tw*.013);if(tip){cx.fillStyle='#0c1024';cx.beginPath();cx.arc(q[0],q[1],tw*.02,0,7);cx.fill()}}};
   const seq=[()=>drum(.1,.07),()=>run(.17,f1-.1),()=>drum(f1-.12,.05),()=>run(f1-.07,f1+.02,1)];if(!fr2)seq.reverse();for(const q of seq)q()};
  const body=()=>{bzCy(.5,.5,.13,.1,0,.1,'#35466e');bzSol(bzTB(A,-.22,.06,-.12,.12),.09,.23,{c:R},{top:arMix(R,'#fff0d8',.35)});const s=Math.cos(A)-Math.sin(A)>0?.17:-.17,c0=bzTR(A,[[-.08,s]])[0];const k=bzCy(c0[0],c0[1],.1,.1,.12,.16,'#6f7c3c','#94a254');kHoop(k,.5,L>=5?bzTrim(L):'#c9c4bd',Math.max(.8,tw*.02));for(const q of [-.06,.06]){const a=at(-.2,q,.2),b=at(-.33,q,.24);arLn([a,b],'#20284a',tw*.035)}};
  const sh=()=>{for(const s of [-.2,.2])bzSol(bzTB(A,.05,.09,s-.09,s+.09),.02,.36,{c:arMix(R,'#fff0d8',.05)},{top:L>=5?bzTrim(L):arMix(R,'#fff0d8',.4)})};
  if(fr2){body();sh();guns()}else{guns();sh();body()}})}
ARLIVE.gat=(o,l)=>{const L=kLv(l),z=bzGaH(L),fire=o.flash>0,A=bzHead(o,'gat',L,z,bzGaHead,{rec:.015,up:.72,st:fire&&!RM?1+(TIME*24|0)%2:1});if(fire){const f=.53+.02*L;bzFlash(bzAt(o,A,f,0,z+.24),bzAt(o,A,f+.2+.1*Math.random(),0,z+.25),Math.max(o.flash,.08),.26)}};

// ---------- Fuse box: a boring street cabinet, until it isn't ----------
const BZUP=new WeakMap();
const bzUpF=o=>{const r=Object.getPrototypeOf(o)===Object.prototype?o:Object.getPrototypeOf(o),w=o.up===true?1:+o.up||(o.flash>0?1:0);let q=BZUP.get(r);if(!q){q={v:w,t:TIME};BZUP.set(r,q)}const d=bzCl(TIME-q.t,0,.1);q.t=TIME;q.v+=bzCl(w-q.v,-d*2,d*5);return RM?w:q.v};
ARV.coil=o=>o.up||o.flash>0?1:0;
const bzCoH=L=>[.5,.54,.58,.62,.66,.7][L-1];
function arCoil(l,o,v){const L=kLv(l),R=BZK.coil,h=bzCoH(L),W=bzWl(L),mt=L>=6?BZBR:L>=5?BZCU:'#c9d0de';bzBase(L,1,{k:.72,pools:v?[[.5,.5,.8,.4,'#7fd0ff']]:[]});
 kBody(()=>{const F0=bzBox(.08,.11,.82,.74,0,.09,L>=4?{c:W.c,pat:W.pat}:{c:'#8a8688'},{top:'#c2b8a4'});const x=.15,y=.18,w=.68,d=.6;
  if(v){// open: doors swung out, copper inside
   bzBox(x,y,w,.05,.09,h,R);bzBox(x,y,.05,d,.09,h,R);bzBox(x,y,w,d,.09,.12,arMix(R,BZN,.4),{top:'#2c3654'});
   for(const [f,q] of [[bzFace([x,y+d],[x-.2,y+d+.2],.09,h),0],[bzFace([x+w,y+d],[x+w+.2,y+d+.2],.09,h),1]]){const A=f.at(0,0),B=f.at(f.w,0),C=f.at(f.w,h),D=f.at(0,h);poly([A,B,C,D],q?arMix(R,'#fff0d8',.12):arMix(R,BZN,.35));poly([kLp(D,C,.15),kLp(D,C,.85),kLp(kLp(D,A,.35),kLp(C,B,.35),.85),kLp(kLp(D,A,.35),kLp(C,B,.35),.15)],'#e6b83c')}}
  else{const F=bzBox(x,y,w,d,.09,h,R);bzIn(F.l,(a,b)=>{bqR(3,b*.06,a/2-4,b*.88,arMix(R,'#fff0d8',.14));bqR(a/2+1,b*.06,a/2-4,b*.88,arMix(R,'#fff0d8',.14));bqP([[a*.13,b*.36],[a*.87,b*.36],[a*.5,b*.93]],'#20284a');bqP([[a*.2,b*.395],[a*.8,b*.395],[a*.5,b*.86]],'#f0c23c');bqP([[a*.54,b*.76],[a*.38,b*.555],[a*.485,b*.555],[a*.43,b*.41],[a*.63,b*.615],[a*.525,b*.615]],'#20284a');bqR(a*.12,b*.12,a*.76,b*.17,'#fff3d4');bqT('NOTHING TO SEE',a*.5,b*.205,6.4,'#c0443c',{max:a*.7});bqO(a*.54,b*.45,2.4,mt)});
   bzIn(F.r,(a,b)=>{bqR(a*.2,b*.55,a*.6,b*.24,'#e8762e');bqT('LOST CAT',a*.5,b*.71,6,'#fff3d4',{max:a*.52});bqT('HE BITES',a*.5,b*.61,5,'#fff3d4',{max:a*.48});for(let i=0;i<4;i++)bqR(a*.2,b*(.14+i*.07),a*.6,2,'rgba(12,16,40,.4)',1)});
   bzSlo(bzOff(F.R,.05),bzOff(F.R,-.05),.09+h,.08,arMix(R,BZN,.12),{top:arMix(R,'#fff0d8',.25)});
   if(L>=3){const p=bzP(x+w/2,y+d/2,h+.17);bzCy(x+w/2,y+d/2,.06,.05,h+.16,.08,mt)}if(L>=5)bzBand(F,h-.06,h-.02,mt,.015)}
  // conduits into the ground, and someone's old coffee on top
  for(let i=0;i<1+Math.floor(L/2);i++)bzCy(.94,.28+i*.12,.035,.035,0,.2+.03*L,L>=5?BZCU:'#8a90a4');if(!v&&L<=4)bzCy(.68,.6,.028,.034,h+.17,.07,'#efe2c6','#5a3426')})}
function bzCoilSp(L){return arSprite('CC|'+L,1,()=>kBody(()=>{const mt=L>=6?BZBR:BZCU,n=5+Math.floor(L/2);bzCy(.5,.5,.14,.12,0,.08,'#35466e');for(let i=0;i<n;i++)bzCy(.5,.5,.13-.045*i/n,.125-.045*i/n,.08+i*.085,.055,i%2?'#e09258':mt);const z=.08+n*.085;bzCy(.5,.5,.05,.05,z,.08,'#efe6d2');const p=bzP(.5,.5,z+.17);const g=cx.createRadialGradient(p[0]-tw*.03,p[1]-tw*.04,1,p[0],p[1],tw*.12);g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#bfe8ff');g.addColorStop(1,'#4f8fc4');cx.fillStyle=g;cx.beginPath();cx.arc(p[0],p[1],tw*.115,0,7);cx.fill()}),1.1,.25)}
ARLIVE.coil=(o,l)=>{const L=kLv(l),f=bzUpF(o);if(f<=.02)return;const sp=bzCoilSp(L),k=tw/sp.tw,z0=.2,n=5+Math.floor(L/2),H=(.25+n*.085+.3),p=P(o.x-.02,o.y-.02),base=p[1]-z0*tw*.62;const vis=f,sy=sp.h*k*vis;
 // rises out of the cabinet
 cx.drawImage(sp.c,0,0,sp.c.width,sp.c.height,p[0]-sp.ax*k,base-sp.ay*k+(1-vis)*tw*.3+(1-vis)*sp.ay*k*.5,sp.w*k,sp.h*k*(.5+.5*vis));
 const t=bzP(o.x+.48,o.y+.48,z0+(.08+n*.085+.17)*vis);bzGlow(t[0],t[1],tw*(.4+(RM?0:.1*Math.sin(TIME*22))),'#7fd0ff',.55*f);
 if(!RM||o.flash>0){cx.strokeStyle='#e4f7ff';cx.lineWidth=Math.max(1,tw*.022);const m=o.flash>0?4:2;for(let i=0;i<m;i++){const a=Math.random()*6.28,r=tw*(.22+Math.random()*.2);cx.beginPath();cx.moveTo(t[0],t[1]);cx.lineTo(t[0]+Math.cos(a)*r*.5+(Math.random()-.5)*tw*.09,t[1]+Math.sin(a)*r*.4+(Math.random()-.5)*tw*.09);cx.lineTo(t[0]+Math.cos(a)*r,t[1]+Math.sin(a)*r*.8);cx.stroke()}}};

// ---------- Guard kennel: three very good dogs with one job ----------
const bzKeH=L=>[.34,.37,.4,.43,.46,.5][L-1];
function arKennel(l,o){const L=kLv(l),W=bzWl(L),R=BZK.kennel,h=bzKeH(L),wc=L<=2?{c:['#a5713f','#a86f3e'][L-1],pat:'plank'}:{c:arMix(W.c,'#b06a42',.25),pat:W.pat};bzBase(L,1,{k:.9});
 kBody(()=>{const x=.06,y=.1,w=.86,d=.56,F=bzBox(x,y,w,d,0,h,wc);if(L>=3)bzBand(F,0,.06,L>=5?'#46557c':arMix(W.c,'#5a4a50',.4),.015);
  bzIn(F.l,(a,b)=>{for(let i=0;i<3;i++){const u=a*(.07+i*.31),ww=a*.24,hh=b*.62;bqR(u-3,0,ww+6,hh*.55,L>=5?bzTrim(L):'#efdcb0');cx.fillStyle=bqC(L>=5?bzTrim(L):'#efdcb0');cx.beginPath();cx.arc(u+ww/2,-hh*.55,ww/2+3,0,7);cx.fill();cx.fillStyle='#1c1830';cx.fillRect(u,-hh*.55,ww,hh*.55);cx.beginPath();cx.arc(u+ww/2,-hh*.55,ww/2,0,7);cx.fill();bqT(['REX','NIGEL','BITEY'][i],u+ww/2,b*.86,6.6,'#fff0cc',{max:ww*1.15})}});
  bzIn(F.r,(a,b)=>{bqR(a*.12,b*.24,a*.76,b*.56,'#efe2c4');bqR(a*.12,b*.24,a*.76,b*.56,'rgba(0,0,0,0)',1);bqT('BEWARE',a*.5,b*.62,10,'#c0443c',{max:a*.66});bqT('OF DOG',a*.5,b*.4,10,'#c0443c',{max:a*.66})});
  bzGab(x,y,w,d,h,.26+.012*L,'x',R,wc,{ov:.06,rows:4,fc:L>=5?bzTrim(L):'#e2c794'});
  // the bone on the roof
  const z=h+.4+.012*L,a=bzP(.24,.4,z),b=bzP(.74,.36,z),bc=L>=6?'#ffdf98':'#fff3d8',r=tw*(.05+.003*L);bzPole(.49,.38,h+.26,.12,'#5a4032',.03);cx.lineCap='round';arLn([a,b],arSh(bc,-.25),tw*.09);for(const [p,s] of [[a,-1],[b,1]])for(const q of [-1,1]){cx.fillStyle=q<0?bc:arSh(bc,-.12);cx.beginPath();cx.arc(p[0]+s*tw*.015,p[1]+q*tw*.038,r,0,7);cx.fill()}arLn([[a[0],a[1]-tw*.012],[b[0],b[1]-tw*.012]],bc,tw*.055);cx.lineCap='butt';
  // bowls and a very chewed boot
  for(let i=0;i<Math.min(3,1+Math.floor(L/2));i++)bzCy(.24+i*.27,.92,.05,.06,0,.04,L>=5?bzTrim(L):'#c0443c','#5a3a2c');if(L>=2){const p=bzP(.94,.86,0);cx.fillStyle='#5a3a2c';arRR(p[0]-tw*.05,p[1]-tw*.075,tw*.05,tw*.08,tw*.012);cx.fill();arRR(p[0]-tw*.05,p[1]-tw*.03,tw*.1,tw*.036,tw*.015);cx.fill()}
  if(L>=4)bzLam(F.l,F.l.w*.985,h*.6,1)})}
const BZDG=[['#8a5a38','#c99a68','#3a2430'],['#4a4660','#d9b48a','#1c1830'],['#d9b27c','#f4e0b8','#8a5a38']];
function bzDogS(i){return arSprite('DOG|'+i,1,()=>kBody(()=>{const [c,m,e]=BZDG[i],p=P(.5,.5),x=p[0],y=p[1]-tw*.1,r=tw*.088,O=(a,b,w,h,k)=>{cx.fillStyle=k;cx.beginPath();cx.ellipse(x+a*r,y+b*r,w*r,h*r,0,0,7);cx.fill()};O(0,1.1,.75,.7,arSh(c,-.25));if(i===2){poly([[x-r*.9,y-r*.2],[x-r*.95,y-r*1.5],[x-r*.2,y-r*.8]],e);poly([[x+r*.9,y-r*.2],[x+r*.95,y-r*1.5],[x+r*.2,y-r*.8]],e)}O(0,0,1,.95,c);O(-.25,-.3,.6,.45,arMix(c,'#fff0d8',.2));if(i!==2){O(-.95,.1,.34,.7,e);O(.95,.1,.34,.7,e)}O(-.1,.45,.62,.48,m);O(-.14,.22,.24,.17,'#1a1428');for(const s of [-.42,.32]){O(s,-.18,.17,.19,'#fff');O(s-.03,-.15,.1,.13,'#1a1428')}arLn([[x-r*.7,y-r*.48],[x-r*.22,y-r*.34]],e,Math.max(.8,r*.16));arLn([[x+r*.62,y-r*.48],[x+r*.14,y-r*.34]],e,Math.max(.8,r*.16));O(0,1.05,.7,.2,['#c0443c','#d9a94f','#3f6fb0'][i])}),.42,.0)}
ARLIVE.kennel=(o,l)=>{if(!BATTLE||o.out||o.dogsOut||o.let)return;for(let i=0;i<3;i++){const T=RM?.5:TIME*.5+o.x*.7+o.y+i*1.7,k=RM?1:bzCl(1.6*Math.sin(T)+1.1,0,1);if(k<=0)continue;const sp=bzDogS(i),q=tw/sp.tw,p=bzP(o.x+.06+.86*(.19+i*.31),o.y+.66+.07*k,.05+.06*k);cx.save();cx.beginPath();const c=bzP(o.x+.06+.86*(.19+i*.31),o.y+.66,0);cx.rect(c[0]-tw*.17,c[1]-tw*.42,tw*.34,tw*.5);cx.clip();const w=sp.w*q,h2=sp.h*q;cx.drawImage(sp.c,p[0]-w/2,p[1]-sp.ay*q-sp.tw*q*.25+(1-k)*tw*.08,w,h2);cx.restore()}};
