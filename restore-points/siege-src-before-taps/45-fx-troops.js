// ---------- FX: unlockable archetype troops (original designs, no real heroes) ----------
// Archetype comes from T[k].look (if Economy sets it) or the key/name; unknown kinds get a neat generic fxCrew look.
const FX_ARCH_KEYS=['speed','titan','fly','shade','spark','medic','hero'];
const FX_ARCHC={};
function fxArch(k){if(FX_ARCHC[k])return FX_ARCHC[k];const t=T[k]||{},s=((t.look||'')+' '+k+' '+(t.n||'')).toLowerCase();let a='generic';
 if(k==='brawler'||k==='archer'||k==='breaker'||k==='heavy')a=k;
 else if(t.hero)a='hero';else if(t.air||t.fly)a='fly';else if(t.tg==='heal'||t.heal)a='medic';else if(t.chain)a='spark';else if(t.cloak)a='shade';
 else if(/speed|dash|blur|runner|bolt/.test(s))a='speed';else if(/titan|giant|coloss|juggern/.test(s))a='titan';
 else if(/fly|air|wing|glide|hawk|raven/.test(s))a='fly';else if(/shade|ghost|stealth|phantom|shadow/.test(s))a='shade';
 else if(/spark|volt|shock|storm|tesla|zap|arc/.test(s))a='spark';else if(/medic|heal|doc|mend/.test(s))a='medic';else if(/hero|champ|captain|legend|knight|warden/.test(s))a='hero';
 return FX_ARCHC[k]=a}
const FX_ARCH_COL={speed:'#ffd34d',titan:'#c96f3b',fly:'#8fd3ff',shade:'#9b7cff',spark:'#5fe0ff',medic:'#5fe39a',hero:'#f1d999',generic:'#d6b56d'};
const fxArchScale=a=>a==='titan'?1.9:a==='hero'?1.35:a==='speed'?.95:a==='fly'?1.05:1;
const fxAir=u=>{const t=T[u.k]||{};return !!(u.fly||u.air||t.air||t.fly||fxArch(u.k)==='fly')};
// draws an archetype at feet X,Y (already lifted for flyers)
function fxCrewX(a,X,Y,s,fxs,back,ph,moving,aq,lv,tilt,col){
 const r=tw*.2*s,L=fxClamp(lv|0,1,5),trim=FX_LVC[L-1],sw=moving?Math.sin(ph):0,bob=moving?Math.abs(Math.cos(ph))*r*.12:0;
 cx.save();cx.translate(X,Y);if(tilt)cx.rotate(tilt);cx.scale(fxs<0?-1:1,1);cx.lineCap='round';cx.lineJoin='round';
 const lean=a==='speed'&&moving?.35:a==='fly'?.5:0;
 const big=a==='titan',hip=-r*(big?1.1:.95)-bob,sh=hip-r*(big?1.2:1.0),hy=sh-r*(big?.4:.5),lw=r*(big?.48:.28),step=sw*r*(a==='speed'?.6:.38);
 const body=a==='shade'?'#1c1830':a==='titan'?'#3a3d46':a==='hero'?'#2a2e3a':'#2b2f39';
 if(lean){cx.rotate(lean*.5)}
 // speedster afterimages
 if(a==='speed'&&moving&&!RM){cx.fillStyle=col;for(let i=1;i<=2;i++){cx.globalAlpha=.16/i;cx.beginPath();cx.ellipse(-i*r*.45,sh+r*.5,r*.32,r*.55,0,0,FX_TAU);cx.fill()}
  cx.strokeStyle=col;cx.globalAlpha=.7;cx.lineWidth=Math.max(1,r*.05);cx.beginPath();for(let i=0;i<3;i++){const yy=sh+r*(.15+i*.38),o=((TIME*6+i*.37)%1)*r*.4;cx.moveTo(-r*.55-o,yy);cx.lineTo(-r*(1.3+i*.25)-o,yy)}cx.stroke();cx.globalAlpha=1}
 // legs (flyers trail theirs)
 if(a==='fly'){fxLimb(-r*.1,hip,-r*.55,-r*.05,lw,'#1d2027');fxLimb(r*.1,hip,-r*.35,r*.02,lw,'#2a2e36')}
 else{fxLimb(-r*.12,hip,-r*.12-step,-r*.02,lw,'#15171c');fxLimb(r*.12,hip,r*.12+step,-r*.02,lw,'#262a32')}
 // capes
 if(a==='hero'||a==='fly'){const fl=Math.sin(TIME*7+ph)*r*.15,len=a==='fly'?1.7:1.0;fxShape([-r*.45,sh+r*.02,r*.3,sh+r*.02,-r*(.3+len*.5),hip+r*.9,-r*(.9+len*.7)+fl,hip+r*(.5-len*.2)],a==='hero'?'#6a1f22':'#1d2a3a');
  if(L>=3){cx.strokeStyle=trim;cx.lineWidth=Math.max(1,r*.06);cx.beginPath();cx.moveTo(-r*(.3+len*.5),hip+r*.9);cx.lineTo(-r*(.9+len*.7)+fl,hip+r*(.5-len*.2));cx.stroke()}}
 if(a==='shade'){const fl=Math.sin(TIME*4+ph);fxShape([-r*.5,sh,r*.45,sh,r*.7,-r*.05,r*.2+fl*r*.1,-r*.25,-r*.1,-r*.02,-r*.45-fl*r*.1,-r*.22,-r*.75,-r*.04],'#15122a')}
 // torso
 if(big){fxShape([-r*.9,sh,r*.9,sh,r*.66,hip+r*.15,-r*.66,hip+r*.15],body);fxEll(-r*.8,sh+r*.08,r*.36,r*.26,'#555a65');fxEll(r*.8,sh+r*.08,r*.36,r*.26,'#6a707c');if(L>=3){fxEll(r*.8,sh+r*.02,r*.36,r*.1,trim)}
  cx.strokeStyle='rgba(255,150,80,.55)';cx.lineWidth=Math.max(1,r*.05);cx.beginPath();cx.moveTo(-r*.3,sh+r*.3);cx.lineTo(-r*.05,sh+r*.6);cx.lineTo(r*.25,sh+r*.4);cx.stroke()}
 else if(a==='hero'){fxShape([-r*.62,sh,r*.62,sh,r*.42,hip+r*.2,-r*.42,hip+r*.2],body);fxShape([0,sh+r*.2,r*.24,sh+r*.38,0,sh+r*.7,-r*.24,sh+r*.38],col)}
 else{fxShape([-r*.48,sh,r*.48,sh,r*.42,hip+r*.25,-r*.45,hip+r*.25],body)}
 cx.fillStyle='rgba(255,255,255,.07)';cx.fillRect(r*.05,sh+r*.1,r*(big?.6:.32),hip-sh);
 cx.strokeStyle=col;cx.globalAlpha=.6;cx.lineWidth=Math.max(1,r*.09);cx.beginPath();cx.moveTo(r*(big?.9:.48),sh);cx.lineTo(r*(big?.66:.42),hip+r*.2);cx.stroke();cx.globalAlpha=1;
 if(L>=2){cx.fillStyle=trim;cx.fillRect(-r*(big?.66:.45),hip-r*.08,r*(big?1.32:.9),r*.13)}
 // arms + signature
 const shX=r*(big?.78:.4),shY=sh+r*.2;
 if(a==='titan'){const dn=aq>=0?(aq<.45?-Math.sin(aq/.45*1.57)*r*1.1:fxLerp(-r*1.1,r*.3,Math.min(1,(aq-.45)/.2))):sw*r*.15;fxEll(shX+r*.25,shY+r*.62+dn,r*.3,r*.26,'#5a5f6a');fxEll(-shX*.3,shY+r*.66-dn*.3,r*.26,r*.23,'#3e424b');if(aq>.45&&aq<.75)fxGlow(shX+r*.3,shY+r*.8,r*2,'#ffb070',.6)}
 else if(a==='spark'){const hx=shX+r*.55,hy2=shY+r*.15;fxLimb(shX,shY,hx,hy2,r*.2,'#1b1f27');fxGlow(hx,hy2,r*(.7+(aq>=0?.8*(1-aq):0)),col,.9);
  if(!RM){cx.strokeStyle='#e8fbff';cx.lineWidth=Math.max(1,r*.05);cx.beginPath();for(let i=0;i<3;i++){let px=hx,py=hy2;cx.moveTo(px,py);const an=TIME*20+i*2.1;for(let j=0;j<3;j++){px+=Math.cos(an+j)*r*.25+(Math.random()-.5)*r*.2;py+=Math.sin(an+j)*r*.25+(Math.random()-.5)*r*.2;cx.lineTo(px,py)}}cx.stroke()}}
 else if(a==='medic'){fxLimb(shX,shY,shX+r*.5,shY+r*.2,r*.2,'#1b1f27');fxEll(shX+r*.6,shY+r*.22,r*.2,r*.24,'#cfeee0');fxGlow(shX+r*.6,shY+r*.22,r*.8,col,.8);cx.fillStyle=col;cx.fillRect(-r*.45,sh+r*.35,r*.9,r*.12)}
 else if(a==='shade'){const ex=aq>=0?Math.sin(aq*Math.PI)*r*.5:0;fxLimb(shX,shY,shX+r*.5+ex,shY+r*.25,r*.16,'#15122a');fxLimb(shX+r*.5+ex,shY+r*.25,shX+r*1.1+ex,shY,r*.08,'#c9c2ff');if(aq>=0&&aq<.4)fxGlow(shX+r*1.1,shY,r*.9,col,1)}
 else if(a==='fly'){fxLimb(shX,shY,shX+r*.9,shY-r*.15,r*.2,'#1b1f27');fxGlow(shX+r*.95,shY-r*.15,r*.35+(aq>=0?r*.8*(1-aq):0),col,.8)}
 else if(a==='hero'){let ang=-.3+sw*.3;if(aq>=0)ang=aq<.35?fxLerp(-.3,-2.4,aq/.35):fxLerp(-2.4,.7,Math.min(1,(aq-.35)/.3));const hx=shX+Math.cos(ang+1.57)*r*.7,hy2=shY+Math.sin(ang+1.57)*r*.7;fxLimb(shX,shY,hx,hy2,r*.24,'#20242d');
  const bx=hx+Math.cos(ang+1.3)*r*1.2,by=hy2+Math.sin(ang+1.3)*r*1.2;fxLimb(hx,hy2,bx,by,r*.14,'#e9e2cf');fxGlow(bx,by,r*.5,col,.6);if(aq>.4&&aq<.75)fxGlow(bx,by,r*1.4,col,.9)}
 else{let ang=-.4+sw*.35;if(aq>=0)ang=aq<.35?fxLerp(-.4,-2,aq/.35):fxLerp(-2,.5,Math.min(1,(aq-.35)/.3));fxLimb(shX,shY,shX+Math.cos(ang+1.57)*r*.8,shY+Math.sin(ang+1.57)*r*.8,r*.22,'#1b1f27')}
 // heads
 const hr=r*(big?.34:.4);
 if(a==='titan'){fxEll(0,hy,hr*1.1,hr,'#4a4e58');if(!back){cx.fillStyle=col;cx.fillRect(hr*.05,hy-hr*.1,hr*.9,hr*.2);fxGlow(hr*.5,hy,hr*1.4,col,.6)}}
 else if(a==='speed'||a==='spark'||a==='fly'){fxEll(0,hy,hr,hr*.95,'#2a2e38');fxShape([-hr,hy-hr*.2,hr*.2,hy-hr*1.05,hr*.9,hy-hr*.5,-hr*.2,hy-hr*.4],a==='speed'?col:'#20242d');
  if(!back){cx.fillStyle=a==='speed'?'#111':col;cx.fillRect(hr*.15,hy-hr*.1,hr*.75,hr*.22);if(a!=='speed')fxGlow(hr*.5,hy,hr,col,.5)}}
 else if(a==='hero'){fxEll(0,hy,hr,hr,'#2a2e38');fxShape([-hr*1.05,hy-hr*.25,hr*1.05,hy-hr*.25,hr*.7,hy-hr*.95,-hr*.7,hy-hr*.95],col);if(!back){cx.fillStyle='#fff6da';cx.fillRect(hr*.15,hy,hr*.25,hr*.12);cx.fillRect(hr*.55,hy,hr*.25,hr*.12);fxGlow(hr*.5,hy+hr*.05,hr*1.1,col,.5)}}
 else{fxShape([-hr*1.1,hy+hr*.6,-hr*.85,hy-hr*.9,0,hy-hr*1.4,hr*.95,hy-hr*.6,hr*1.05,hy+hr*.7],a==='shade'?'#1c1830':'#252832');if(!back){fxEll(hr*.3,hy+hr*.08,hr*.6,hr*.6,'#050507');cx.fillStyle=col;cx.fillRect(hr*.12,hy-hr*.02,hr*.24,hr*.12);cx.fillRect(hr*.5,hy-hr*.02,hr*.24,hr*.12);fxGlow(hr*.45,hy+hr*.03,hr*.9,col,.5)}}
 cx.restore()}
function fxCrewAny(u,X,Y,s,fxs,back,ph,mv,aq,tilt){const a=fxArch(u.k);if(a==='brawler'||a==='archer'||a==='breaker'||a==='heavy')fxCrew(u.k,X,Y,s,fxs,back,ph,mv,aq,u.lv||1,tilt);
 else fxCrewX(a,X,Y,s,fxs,back,ph,mv,aq,u.lv||1,tilt,(T[u.k]&&T[u.k].c)||FX_ARCH_COL[a])}
const fxKScale=k=>{const a=fxArch(k);return a==='heavy'?1.4:a==='breaker'?1.05:a==='brawler'||a==='archer'?1:fxArchScale(a)};
// extra effect kinds for unlockable troops (drawn inside the additive pass). Fields as in CONTRACT.md "Economy additions".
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
