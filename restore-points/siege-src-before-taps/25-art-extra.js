// ---------- building art (Art owner) ----------
// Every building is painted once per type + level into a sprite (see arSprite in 20-art.js) at grid (0,0); moving parts live in ARLIVE.
// Levels climb through materials: 1 rough concrete, 2 brick, 3 gothic stone, 4 dark stone + iron, 5 black granite + brass, 6+ obsidian + gold.
const ARM=[
 {t:'#6a6964',l:'#58574f',r:'#3c3b37',tr:'#807e77',rf:'#3d3c39',pat:'conc'},
 {t:'#4a3f3a',l:'#70402f',r:'#4b2a21',tr:'#8d867c',rf:'#2f2b2a',pat:'brick'},
 {t:'#666d7b',l:'#606777',r:'#3f4552',tr:'#929aa9',rf:'#373c47',pat:'stone'},
 {t:'#4a505b',l:'#434953',r:'#292d34',tr:'#7a838f',rf:'#2a2e36',pat:'stone',ac:'#a8884a'},
 {t:'#34353c',l:'#303138',r:'#1c1d22',tr:'#d6b56d',rf:'#232429',pat:'gran',ac:'#d6b56d'},
 {t:'#2c2c33',l:'#2b2b32',r:'#17171b',tr:'#f0cc7c',rf:'#1e1e23',pat:'gran',ac:'#f0cc7c'}];
const arMat=l=>ARM[Math.max(0,Math.min(ARM.length-1,(l|0)-1))];
const MCONC={t:'#4a4946',l:'#403f3c',r:'#2c2b29',pat:0},MCONC2={t:'#7d7b76',l:'#6a6863',r:'#4a4845',pat:0},MWOOD={t:'#5d4834',l:'#4c3927',r:'#33261a',pat:0},
 MSTEEL={t:'#7d858f',l:'#68707a',r:'#474d55',pat:0},MIRON={t:'#3d424b',l:'#353a42',r:'#23262c',pat:0},MGOLD={t:'#f3dc9c',l:'#d6b56d',r:'#a27a36',pat:0};
const GOLDc=['#d6b56d','#a27a36'],MBRASS={t:'#c2a463',l:'#9c7c40',r:'#6a5126',pat:0};
// a disc painted flat on a face (p0->p1 bottom edge, z, h): centre (uc,vc) in face units, radius ru in u units
function arDisc(p0,p1,z,h,uc,vc,ru,fill,stroke,lw){const L=arL(p0,p1,z,h),fl=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),k=fl*1.09/Math.max(1,h),pts=[];
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2;pts.push(L(uc+Math.cos(a)*ru,vc+Math.sin(a)*ru*k))}poly(pts,fill);if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw||1;cx.stroke()}return {L,k}}
function arSandbags(gx,gy,r,z,layers,c){const n=Math.max(8,Math.round(r*28)),lumps=[];
 for(let k=0;k<layers;k++)for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*Math.PI*2;lumps.push({a,k,d:Math.cos(a)+Math.sin(a)})}
 lumps.sort((p,q)=>p.k-q.k||p.d-q.d).forEach(L=>{const p=Pz(gx+Math.cos(L.a)*r,gy+Math.sin(L.a)*r,z+L.k*tw*.065+tw*.035),sh=-.3+.25*Math.cos(L.a-2.4)+.1*L.k;
  cx.fillStyle=arSh(c,sh);cx.beginPath();cx.ellipse(p[0],p[1],tw*.075,tw*.045,0,0,7);cx.fill();cx.fillStyle='rgba(255,255,255,.07)';cx.beginPath();cx.ellipse(p[0]-tw*.015,p[1]-tw*.018,tw*.045,tw*.018,0,0,7);cx.fill();
  cx.strokeStyle='rgba(0,0,0,.3)';cx.lineWidth=.6;cx.beginPath();cx.ellipse(p[0],p[1],tw*.075,tw*.045,0,0,7);cx.stroke()})}
function arCorn(b,c1,c2,v0){arQ(b.lf,0,1,v0||.9,1,c1);arQ(b.rf,0,1,v0||.9,1,c2||arSh(c1,-.3))}
function arWarm(x,y,r,a){cx.save();cx.globalCompositeOperation='lighter';arGlow(x,y,r,'#ffb35c',a);cx.restore()}
function arMerlons(list,z,hh,m,top){list.sort((p,q)=>(p[0]+p[1])-(q[0]+q[1])).forEach(([x,y,w,d])=>arBox(x,y,w,d,z,hh,m,{pat:0,top:top||m.t}))}

// ---------- Manor (2x2) ----------
function arManorGeo(l,o){const H0=hOf(o),L5=Math.min(l,5),z0=tw*.045,i=.2,bw=2-2*i,bh=H0*(.72+.07*L5+.05*Math.max(0,Math.min(l,10)-5)),tiers=l>=8?2:l>=6?1:0,tierH=H0*.34,Z1=z0+bh+tiers*tierH,
 rh=l>=3?tw*(.2+.03*Math.min(l,7)):0,tH=l>=4?H0*(.42+.09*(Math.min(l,10)-4)):0,tZ=Z1+rh*.6,sH=l>=4?tw*(.42+.08*(Math.min(l,10)-4)):0;return {H0,L5,z0,i,bw,bh,tiers,tierH,Z1,rh,tH,tZ,sH,tip:tZ+tH+sH}}
function arManor(l,o){const m=arMat(l),G2=arManorGeo(l,o),{H0,L5,z0,i,bw,bh,tiers,tierH,Z1,rh,tH,tZ,sH}=G2;arShadow(2,.95);
 // forecourt: concrete pad, then stone steps with a brass edge from level 3
 arBox(.03,.03,1.94,1.94,0,z0,l>=3?{t:'#3b3f48',l:'#30343c',r:'#23262c',pat:0}:MCONC,{rim:false});if(l>=3)arLn([Pz(.03,1.97,z0),Pz(1.97,1.97,z0),Pz(1.97,.03,z0)],l>=5?'rgba(214,181,109,.6)':'rgba(190,200,215,.25)',Math.max(.8,tw*.012));
 const b=arBox(i,i,bw,bw,z0,bh,m,{top:m.rf,seed:5});
 arQ(b.lf,0,1,0,.07,arSh(m.l,-.25));arQ(b.rf,0,1,0,.07,arSh(m.r,-.25));arCorn(b,m.tr,null,.92);
 if(l>=2){arQ(b.lf,0,1,.49,.52,arSh(m.tr,-.15));arQ(b.rf,0,1,.49,.52,arSh(m.tr,-.4))}
 if(l>=5){arQ(b.lf,0,1,.07,.09,GOLDc[0]);arQ(b.rf,0,1,.07,.09,GOLDc[1])}
 const rows=Math.min(5,1+L5),cols=l>=3?4:3,arch=l>=3;
 arWin(b.lf,cols,rows,11+l,.48+.06*L5,.1,.9,{arch,sill:1,mull:l>=4});arWin(b.rf,cols,rows,23+l,.4+.06*L5,.1,.9,{arch,sill:1,mull:l>=4});
 // pilasters between bays (stone and up)
 if(l>=3)for(let k=1;k<cols;k++){const u=k/cols;arQ(b.lf,u-.012,u+.012,.07,.92,arSh(m.l,.12));arQ(b.rf,u-.012,u+.012,.07,.92,arSh(m.r,.08))}
 // emblem (level 8+): a brass diamond with a dark core on both faces
 if(l>=7)[[b.lf,GOLDc[0]],[b.rf,GOLDc[1]]].forEach(([L,c])=>{const k=b.h/Math.max(1,tw);poly([L(.5,.64),L(.57,.74),L(.5,.84),L(.43,.74)],'#15161a');cx.strokeStyle=c;cx.lineWidth=Math.max(1,tw*.025);cx.stroke();poly([L(.5,.69),L(.53,.74),L(.5,.79),L(.47,.74)],c)});
 // the front door on the left face, lit from inside
 {const L=b.lf,top=l>=3?.44:.36;poly(l>=3?[L(.41,0),L(.59,0),L(.59,top),L(.5,top+.12),L(.41,top)]:[L(.42,0),L(.58,0),L(.58,top),L(.42,top)],arSh(m.tr,-.35));
  const dg=cx.createLinearGradient(0,L(.5,0)[1],0,L(.5,top)[1]);dg.addColorStop(0,l>=2?'#ffcf80':'#3a3d44');dg.addColorStop(1,l>=2?'#c27a2e':'#2a2d33');poly(l>=3?[L(.44,0),L(.56,0),L(.56,top-.03),L(.5,top+.07),L(.44,top-.03)]:[L(.44,0),L(.56,0),L(.56,top-.03),L(.44,top-.03)],dg);
  if(l>=2){const p=L(.5,.1);arWarm(p[0],p[1]+tw*.1,tw*.55,.35)}
  const s1=L(.36,top*.75),s2=L(.64,top*.75);[s1,s2].forEach(p=>{cx.fillStyle='#ffe1a0';cx.fillRect(p[0]-1.2,p[1]-2,2.4,3);arWarm(p[0],p[1],tw*.22,.45)});
  if(l===1){arQ(L,.4,.6,.42,.5,'#b8994f')}
  if(l>=5){arQ(L,.37,.4,0,top+.06,GOLDc[0]);arQ(L,.6,.63,0,top+.06,GOLDc[1]);poly([L(.35,top+.06),L(.65,top+.06),L(.5,top+.2)],'#1c1d22');cx.strokeStyle=GOLDc[0];cx.lineWidth=Math.max(1,tw*.015);cx.stroke()}
  // steps
  arBox(.86,1.8,.28,.12,0,z0+tw*.012,l>=5?{t:'#3a3b42',l:'#2c2d33',r:'#1e1f23',pat:0}:MCONC2,{rim:false})}
 // roof: parapet, then clutter by level
 arInset(i,i,bw,bw,z0+bh,.05,arSh(m.rf,-.25));
 const turZ=z0+bh+tw*(.12+.05*L5)+(l>=6?tierH*.6:0),capH=tw*(.26+.04*L5)*(l>=8?1.6:l>=6?1.25:1),tw2=.15,capC=l>=5?GOLDc:[ '#3b404b','#262a31'];
 const turret=(gx,gy,zb)=>{const t=arBox(gx-tw2,gy-tw2,tw2*2,tw2*2,zb,turZ-zb,m,{pat:m.pat,seed:gx*9+gy});if(turZ-zb>tw*.2){arWin(t.lf,1,Math.max(1,Math.round((turZ-zb)/(tw*.3))),gx*5+gy,.6,.15,.85,{w:.5,arch:1});arWin(t.rf,1,Math.max(1,Math.round((turZ-zb)/(tw*.3))),gx*7+gy,.5,.15,.85,{w:.5,arch:1})}
  arQ(t.lf,0,1,Math.max(0,1-tw*.05/Math.max(1,turZ-zb)),1,m.tr);arQ(t.rf,0,1,Math.max(0,1-tw*.05/Math.max(1,turZ-zb)),1,arSh(m.tr,-.3));arPyr(gx,gy,tw2+.03,turZ,capH,capC[0],capC[1],l>=5?'#f1d999':null)};
 if(l===1){arBox(.5,.45,.4,.3,z0+bh,tw*.12,MSTEEL);arBox(1.2,.6,.25,.25,z0+bh,tw*.08,MCONC2);const p=Pz(1.4,1.3,z0+bh);arLn([p,[p[0],p[1]-tw*.45]],'#3a3d44',Math.max(1,tw*.02))}
 if(l===2){const legH=tw*.14,wx=.65,wy=.6;[[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]].forEach(([dx,dy])=>{const p=Pz(wx+dx,wy+dy,z0+bh);arLn([p,[p[0],p[1]-legH]],'#2a2522',Math.max(1,tw*.02))});
  const cy=arCyl(wx,wy,.22,z0+bh+legH,tw*.26,'#4a3828',null);arCylBand(cy,tw*.07,'rgba(0,0,0,.45)',1);arCylBand(cy,tw*.18,'rgba(0,0,0,.45)',1);poly([[cy.px-cy.rx*1.06,cy.py-cy.h],[cy.px+cy.rx*1.06,cy.py-cy.h],[cy.px,cy.py-cy.h-tw*.16]],'#33281f');poly([[cy.px,cy.py-cy.h],[cy.px+cy.rx*1.06,cy.py-cy.h],[cy.px,cy.py-cy.h-tw*.16]],'#221a14');
  arBox(1.35,1.2,.18,.18,z0+bh,tw*.22,ARM[1]);arBox(1.0,1.45,.16,.16,z0+bh,tw*.18,ARM[1]);
  // fire escape on the right face
  const L=b.rf;cx.strokeStyle='#1d1f24';cx.lineWidth=Math.max(1,tw*.018);for(let k=1;k<4;k++){const v=k*.26;cx.beginPath();const a=L(.15,v),c2=L(.55,v);cx.moveTo(a[0],a[1]);cx.lineTo(c2[0],c2[1]);cx.moveTo(a[0],a[1]);const d=L(.55,v+.26);cx.lineTo(d[0],d[1]);cx.stroke()}}
 if(l>=3){turret(i,i,z0+bh)}
 // setback tiers (6+)
 for(let k=0;k<tiers;k++){const ins=i+.22*(k+1),w=2-2*ins,zb=z0+bh+k*tierH,t=arBox(ins,ins,w,w,zb,tierH,m,{top:m.rf,seed:40+k});arWin(t.lf,3,1,50+k+l,.75,.15,.85,{arch:1,mull:1});arWin(t.rf,3,1,60+k+l,.65,.15,.85,{arch:1,mull:1});arCorn(t,m.tr,null,.86);arInset(ins,ins,w,w,zb+tierH,.04,arSh(m.rf,-.25))}
 // mansard / hip roof with lit dormers
 if(l>=3){const ins=i+.22*tiers+.06,w=2-2*ins,rc=l>=8?['#c9a85e','#8e6a2c','#e8cd8a']:l>=5?['#2e3038','#1d1e23','#3a3c45']:['#3d4350','#2a2e37','#4a505d'],R=arHip(ins,ins,w,w,Z1,rh,.3,rc[0],rc[1],rc[2]);
  if(l>=5)arLn([R.dd,R.c,R.b],'rgba(214,181,109,.75)',Math.max(1,tw*.02));
  [[R.dd,R.c,R.D,R.C],[R.c,R.b,R.C,R.B]].forEach(([p0,p1,q0,q1],f)=>{for(const u of [.3,.7]){const lp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],b0=lp(p0,p1,u-.06),b1=lp(p0,p1,u+.06),t0=lp(lp(p0,q0,.55),lp(p1,q1,.55),u-.06),t1=lp(lp(p0,q0,.55),lp(p1,q1,.55),u+.06);
   const lb0=lp(b0,t0,.25),lb1=lp(b1,t1,.25);poly([lb0,lb1,[lb1[0],lb1[1]-tw*.1],[(lb0[0]+lb1[0])/2,lb0[1]-tw*.15+(lb1[1]-lb0[1])/2],[lb0[0],lb0[1]-tw*.1]],f?'#2a2c33':'#3a3d46');
   const w0=lp(lb0,lb1,.25),w1=lp(lb0,lb1,.75);poly([[w0[0],w0[1]-tw*.015],[w1[0],w1[1]-tw*.015],[w1[0],w1[1]-tw*.08],[w0[0],w0[1]-tw*.08]],f?'#e0a95a':'#ffcf7a')}})}
 // central clock tower and spire (4+)
 if(l>=4){const tx=.72,tws=.56,tm=l>=5?m:ARM[3],t=arBox(tx,tx,tws,tws,tZ,tH,tm,{seed:71});arCorn(t,tm.tr,null,.9);
  arWin(t.lf,1,1,80+l,1,.08,.45,{arch:1,w:.7});arWin(t.rf,1,1,81+l,1,.08,.45,{arch:1,w:.7});
  // one clock face (left), a tall lit lancet window (right)
  {const p0=t.D,p1=t.C,d=arDisc(p0,p1,tZ,tH,.5,.7,.3,l>=5?GOLDc[1]:'#3a3f48');arDisc(p0,p1,tZ,tH,.5,.7,.25,'#e9dcb8');const cc=d.L(.5,.7);
   cx.save();cx.globalCompositeOperation='lighter';arGlow(cc[0],cc[1],tw*.4,'#ffdca0',.18);cx.restore();
   for(let q=0;q<12;q++){const a=q/12*Math.PI*2,r0=q%3?.2:.17;arLn([d.L(.5+Math.cos(a)*r0,.7+Math.sin(a)*r0*d.k),d.L(.5+Math.cos(a)*.23,.7+Math.sin(a)*.23*d.k)],'#3a3028',Math.max(.6,tw*.01))}
   arLn([cc,d.L(.5+.1,.7-.06*d.k)],'#2b2420',Math.max(1,tw*.022));arLn([cc,d.L(.5-.04,.7-.19*d.k)],'#2b2420',Math.max(.8,tw*.016))}
  arWin(t.rf,1,1,82+l,1,.55,.92,{arch:1,w:.45,ht:.8});
  // crown of merlons (7+)
  if(l>=7){const zt=tZ+tH,mm=[];for(const k of [0,.2,.4]){mm.push([tx+k,tx+tws-.07,.07,.07]);mm.push([tx+tws-.07,tx+k,.07,.07])}mm.push([tx+tws-.07,tx+tws-.07,.07,.07]);arMerlons(mm,zt,tw*.07,MGOLD,MGOLD.t)}
  arPyr(.5+tx-.22+.0,.5+tx-.22,tws/2+.04,tZ+tH,sH,l>=5?'#2a2b31':'#343944',l>=5?'#17181c':'#22262d',l>=5?'#f1d999':'#9aa2ae');
  if(l>=5){const T=Pz(1,1,tZ+tH);arLn([T,Pz(1,1,tZ+tH+sH)],'rgba(214,181,109,.5)',Math.max(.8,tw*.012))}}
 // corner turrets, back to front
 if(l>=3){turret(i,2-i,z0);turret(2-i,i,z0)}
 // flags (5+) on the left and right turrets
 if(l>=5)[[i,2-i],[2-i,i]].forEach(([gx,gy],f)=>{const T=Pz(gx,gy,turZ+capH);const top=[T[0],T[1]-tw*.28];arLn([T,top],'#c9c3b5',Math.max(.8,tw*.014));poly([top,[top[0]+tw*.2,top[1]+tw*.05],[top[0],top[1]+tw*.1]],f?'#6b2a2e':'#7a3035')});
 // warm uplights washing the facade (5+)
 if(l>=5){cx.save();cx.globalCompositeOperation='lighter';[[b.lf,.15],[b.lf,.85],[b.rf,.2],[b.rf,.8]].forEach(([L,u])=>{const p0=L(u,0),p1=L(u,.75),g=cx.createLinearGradient(p0[0],p0[1],p1[0],p1[1]);g.addColorStop(0,'rgba(255,190,110,.22)');g.addColorStop(1,'rgba(255,190,110,0)');cx.fillStyle=g;poly([L(u-.02,0),L(u+.02,0),L(u+.09,.8),L(u-.09,.8)]);cx.fill()});cx.restore()}}

// ---------- Turret ----------
const arTurZ=(l,o)=>tw*.035+Math.max(tw*.12,hOf(o))*(.85+.08*l);
function arTurret(l,o){const m=arMat(l),z0=tw*.035,hb=arTurZ(l,o)-z0;arShadow(1,.9);
 arBox(.08,.08,.84,.84,0,z0,{t:'#3a3b3f',l:'#2e2f33',r:'#222326',pat:0},{rim:false});
 if(l===1){arCyl(.5,.5,.3,z0,hb*.75,'#3d3e42','#2a2b2f');arSandbags(.5,.5,.37,z0,3,'#857858');return}
 const c=l===2?ARM[1].l:l===3?'#646b79':l===4?'#454b55':'#2d2e35',k=arCyl(.5,.5,.4,z0,hb,c,arSh(c,.12));
 if(l===2||l===3){const n=l===2?5:3;for(let j=1;j<n;j++)arCylBand(k,hb*j/n,'rgba(0,0,0,.3)',Math.max(.6,tw*.01))}
 if(l===4){arCylBand(k,hb*.72,'#8a6a2a',Math.max(1,tw*.04));cx.setLineDash([tw*.05,tw*.05]);arCylBand(k,hb*.72,'#1b1c1f',Math.max(1,tw*.04));cx.setLineDash([]);
  cx.fillStyle='rgba(255,255,255,.2)';for(let j=0;j<=10;j++){const a=j/10*Math.PI;cx.fillRect(k.px+Math.cos(a)*k.rx*.98-.6,k.py-hb*.3+Math.sin(a)*k.ry-.6,1.2,1.2)}}
 if(l>=5){arCylBand(k,hb*.1,GOLDc[0],Math.max(1,tw*.025));arCylBand(k,hb*.9,GOLDc[0],Math.max(1,tw*.025))}
 cx.fillStyle='#17181c';cx.beginPath();cx.ellipse(k.px,k.py-hb,k.rx*.78,k.ry*.78,0,0,7);cx.fill();
 if(l>=5){cx.strokeStyle=GOLDc[0];cx.lineWidth=Math.max(1,tw*.02);cx.beginPath();cx.ellipse(k.px,k.py-hb,k.rx*.95,k.ry*.95,0,0,7);cx.stroke()}
 if(l===3){const mm=[];for(let j=0;j<8;j++){const a=j/8*Math.PI*2,d=Math.cos(a)+Math.sin(a);if(d>.3)continue;mm.push([.5+Math.cos(a)*.34-.05,.5+Math.sin(a)*.34-.05,.1,.1])}arMerlons(mm,z0+hb,tw*.07,{t:'#737a88',l:'#606777',r:'#3f4552',pat:0})}}
const HEADC=['#666c75','#5c636d','#525a66','#3e444e','#2b2c32','#26262c'];
function arDir(an){const ca=Math.cos(an),sa=Math.sin(an)*.5,n=Math.hypot(ca,sa)||1;return {ca,sa,dx:ca/n,dy:sa/n,px:-sa/n,py:ca/n}}
function arBarrel(x0,y0,x1,y1,w,l){arTube(x0,y0,x1,y1,w,w*.9,l>=5?'#2c2d33':'#3b3f46',l>=5?'#d6b56d':null);if(l>=4)arBand2(x0,y0,x1,y1,.6,.7,w*1.15,l>=5?'#b8954f':'#1c1e22')}
const ARLIVE={};
// a shaded cylinder seen side-on from (x0,y0) to (x1,y1), widths w0 -> w1, with a dark bore at the muzzle
function arTube(x0,y0,x1,y1,w0,w1,c,rim){const a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a),g=cx.createLinearGradient(x0-nx*w0/2,y0-ny*w0/2,x0+nx*w0/2,y0+ny*w0/2);
 g.addColorStop(0,arSh(c,.5));g.addColorStop(.35,arSh(c,.1));g.addColorStop(1,arSh(c,-.6));poly([[x0+nx*w0/2,y0+ny*w0/2],[x1+nx*w1/2,y1+ny*w1/2],[x1-nx*w1/2,y1-ny*w1/2],[x0-nx*w0/2,y0-ny*w0/2]],g);
 cx.fillStyle=arSh(c,-.2);cx.beginPath();cx.ellipse(x1,y1,w1/2,w1*.3,a+Math.PI/2,0,7);cx.fill();cx.fillStyle='#08090a';cx.beginPath();cx.ellipse(x1,y1,w1*.3,w1*.18,a+Math.PI/2,0,7);cx.fill();
 if(rim){cx.strokeStyle=rim;cx.lineWidth=Math.max(.8,w1*.15);cx.beginPath();cx.ellipse(x1,y1,w1/2,w1*.3,a+Math.PI/2,0,7);cx.stroke()}}
function arBand2(x0,y0,x1,y1,t0,t1,w,c){const a=Math.atan2(y1-y0,x1-x0),nx=-Math.sin(a),ny=Math.cos(a),p=[x0+(x1-x0)*t0,y0+(y1-y0)*t0],q=[x0+(x1-x0)*t1,y0+(y1-y0)*t1];poly([[p[0]+nx*w/2,p[1]+ny*w/2],[q[0]+nx*w/2,q[1]+ny*w/2],[q[0]-nx*w/2,q[1]-ny*w/2],[p[0]-nx*w/2,p[1]-ny*w/2]],c)}
ARLIVE.cannon=(o,l)=>{const c=P(o.x+.5,o.y+.5),z=arTurZ(l,o),hx=c[0],hy=c[1]-z-tw*.035,an=o.ang==null?(RM?-2.3:-Math.PI*.75+Math.sin(TIME*.45+o.x*1.3+o.y*.7)*.7):o.ang,d=arDir(an);
 const rh=tw*(.13+.01*Math.min(l,6)),f=o.flash>0?Math.min(1,o.flash*8):0,len=tw*(.36+.035*Math.min(l,6))-f*tw*.07,bw=tw*(.07+.007*Math.min(l,6)),n=l>=4?2:1,back=d.dy<0;
 cx.fillStyle='#131418';cx.beginPath();cx.ellipse(hx,hy+tw*.03,rh*1.08,rh*.62,0,0,7);cx.fill();
 const bar=()=>{for(let i=0;i<n;i++){const off=n>1?(i-.5)*tw*.085:0,sx=hx+d.px*off,sy=hy+d.py*off*.5-tw*.02;arBarrel(sx,sy,sx+d.dx*len,sy+d.dy*len,bw,l)}};
 const shield=()=>{if(l<3)return;cx.strokeStyle=l>=5?'#2a2a30':'#30343b';cx.lineWidth=tw*.05;cx.beginPath();cx.ellipse(hx,hy+rh*.12,rh*1.12,rh*.84,0,an-1.05,an+1.05);cx.stroke();cx.strokeStyle=l>=5?'#d6b56d':'rgba(255,255,255,.18)';cx.lineWidth=Math.max(.8,tw*.012);cx.beginPath();cx.ellipse(hx,hy+rh*.12-tw*.02,rh*1.12,rh*.84,0,an-1.05,an+1.05);cx.stroke()};
 if(back){bar();shield()}
 const col=HEADC[Math.min(HEADC.length,l)-1],g=cx.createRadialGradient(hx-rh*.35,hy-rh*.45,rh*.05,hx,hy,rh*1.15);g.addColorStop(0,arSh(col,.45));g.addColorStop(.45,col);g.addColorStop(1,arSh(col,-.55));
 cx.fillStyle=g;cx.beginPath();cx.ellipse(hx,hy,rh,rh*.8,0,0,7);cx.fill();cx.strokeStyle=l>=5?'#d6b56d':'#15161a';cx.lineWidth=Math.max(1,tw*.02);cx.stroke();
 cx.fillStyle=arSh(col,-.4);cx.fillRect(hx-rh*.25,hy-rh*.55,rh*.5,rh*.18);
 if(l>=3){cx.save();cx.globalCompositeOperation='lighter';const ex=hx+d.dx*rh*.55,ey=hy+d.dy*rh*.55-rh*.2;arGlow(ex,ey,tw*.12,'#ff5a50',.5+(RM?0:.2*Math.sin(TIME*3+o.x)));cx.restore()}
 if(!back){shield();bar()}
 if(f>0){const ex=hx+d.dx*(len+bw),ey=hy+d.dy*(len+bw)-tw*.02;cx.save();cx.globalCompositeOperation='lighter';arGlow(ex,ey,tw*.45,'#ffb347',.85*f);poly([[ex+d.px*bw,ey+d.py*bw],[ex+d.dx*tw*.32,ey+d.dy*tw*.32],[ex-d.px*bw,ey-d.py*bw]],`rgba(255,230,160,${f})`);cx.restore()}};

// ---------- Sniper nest ----------
const arTowG=(l,o)=>{const H=Math.max(tw*.4,hOf(o))*(.82+.07*l),ph=tw*.075;return {H,ph,lz:H+ph+tw*.07}};
function arTower(l,o){const m=arMat(l),{H,ph}=arTowG(l,o);arShadow(1,.8);
 if(l===1){const W2=Math.max(1,tw*.025),post=(x,y)=>arBox(x,y,.07,.07,0,H,MWOOD,{pat:0,rim:false});
  post(.26,.26);post(.67,.26);post(.26,.67);
  const br=(a,b,c2,d2)=>arLn([Pz(a[0],a[1],a[2]),Pz(b[0],b[1],b[2])],'#5a4430',W2);
  [[.3,.74],[.74,.3]].forEach(([u,v],f)=>{for(const [z1,z2] of [[0,H*.5],[H*.5,H]]){if(f===0){br([.3,.74,z1],[.71,.74,z2]);br([.71,.74,z1],[.3,.74,z2])}else{br([.74,.3,z1],[.74,.71,z2]);br([.74,.71,z1],[.74,.3,z2])}}});
  post(.67,.67);
  // ladder
  for(let k=0;k<6;k++){const z=H*(k+.5)/6;arLn([Pz(.42,.76,z),Pz(.56,.76,z)],'#6b5238',Math.max(.8,tw*.015))}arLn([Pz(.42,.76,0),Pz(.42,.76,H)],'#5a4430',W2);arLn([Pz(.56,.76,0),Pz(.56,.76,H)],'#5a4430',W2);
  arBox(.18,.18,.64,.64,H,ph,MWOOD);arSandbags(.5,.5,.26,H+ph-tw*.035,1,'#857858');return}
 if(l>=3)arBox(.22,.22,.56,.56,0,tw*.12,m,{pat:m.pat});
 const si=l===2?.3:.29,sw=1-2*si,b=arBox(si,si,sw,sw,0,H,l===4?{...m}:m,{seed:31});
 arWin(b.lf,1,Math.max(2,l),31+l,l>=4?.75:.45,.12,.86,{arch:l>=3,w:.6,ht:.62});arWin(b.rf,1,Math.max(2,l),37+l,l>=4?.65:.35,.12,.86,{arch:l>=3,w:.6,ht:.62});
 if(l===4){[.3,.62].forEach(v=>{arQ(b.lf,0,1,v,v+.035,'#2a2e35');arQ(b.rf,0,1,v,v+.035,'#1e2126')})}
 if(l>=5){[.3,.62,.95].forEach(v=>{arQ(b.lf,0,1,v,v+.025,GOLDc[0]);arQ(b.rf,0,1,v,v+.025,GOLDc[1])})}
 if(l>=4){[[si,1-si],[1-si,1-si],[1-si,si]].forEach(([x,y])=>arBox(x-.04,y-.04,.08,.08,0,H*.8,m,{pat:0}))}
 // corbels under the overhang
 const cz=tw*.14;cx.fillStyle=arSh(m.r,-.2);[.36,.5,.64].forEach(x=>{poly([Pz(x,.84,H),Pz(x,1-si,H-cz),Pz(x,1-si,H)],arSh(m.l,-.1));poly([Pz(.84,x,H),Pz(1-si,x,H-cz),Pz(1-si,x,H)],arSh(m.r,-.15))});
 const pm=l===2?MCONC2:l>=4?{t:'#3a3f49',l:'#2f343c',r:'#1f2228',pat:'iron'}:{t:'#7a8190',l:'#646b7a',r:'#454b56',pat:0};
 const pl=arBox(.15,.15,.7,.7,H,ph,pm);if(l>=5){arQ(pl.lf,0,1,.75,1,GOLDc[0]);arQ(pl.rf,0,1,.75,1,GOLDc[1])}
 const Z=H+ph;
 if(l===2){cx.strokeStyle='#2a2c31';cx.lineWidth=Math.max(.8,tw*.014);[[[.15,.85],[.85,.85],[.85,.15]]].forEach(r2=>{cx.beginPath();r2.forEach((p,i)=>{const q=Pz(p[0],p[1],Z+tw*.08);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])});cx.stroke()});[.15,.5,.85].forEach(u=>{arLn([Pz(u,.85,Z),Pz(u,.85,Z+tw*.08)],'#2a2c31',1);arLn([Pz(.85,u,Z),Pz(.85,u,Z+tw*.08)],'#2a2c31',1)})}
 else{const mm=[];for(const k of [.15,.35,.55,.75]){mm.push([k,.15,.1,.08]);mm.push([.15,k,.08,.1]);mm.push([k,.77,.1,.08]);mm.push([.77,k,.08,.1])}
  arMerlons(mm,Z,tw*.075,l>=4?{t:'#4a505b',l:'#3d424b',r:'#272a30',pat:0}:{t:'#7a8190',l:'#646b7a',r:'#454b56',pat:0},l>=5?MGOLD.t:null)}
 const k=arCyl(.5,.5,.1,Z,tw*.05,'#2a2d33')}
ARLIVE.tower=(o,l)=>{const {lz}=arTowG(l,o),c=P(o.x+.5,o.y+.5),lx=c[0],ly=c[1]-lz,act=o.ang!=null,an=act?o.ang:(RM?-2.2:TIME*.55+o.x*1.7+o.y),d=arDir(an);
 const D=tw*(act?3.4:2.3),gx=c[0]+d.ca*D,gy=c[1]+d.sa*D,rx=tw*(act?.55:.42);
 cx.save();cx.globalCompositeOperation='lighter';const vx=gx-lx,vy=gy-ly,vl=Math.hypot(vx,vy)||1,nx=-vy/vl,ny=vx/vl,gr=cx.createLinearGradient(lx,ly,gx,gy);gr.addColorStop(0,`rgba(200,220,255,${act?.3:.2})`);gr.addColorStop(1,'rgba(200,220,255,.04)');
 cx.fillStyle=gr;cx.beginPath();cx.moveTo(lx+nx*2,ly+ny*2);cx.lineTo(gx+nx*rx,gy+ny*rx*.5);cx.lineTo(gx-nx*rx,gy-ny*rx*.5);cx.lineTo(lx-nx*2,ly-ny*2);cx.closePath();cx.fill();
 cx.translate(gx,gy);cx.scale(1,.5);arGlow(0,0,rx*1.2,'#c8dcff',act?.26:.17);cx.restore();
 cx.fillStyle='#1b1d22';cx.beginPath();cx.ellipse(lx,ly,tw*.09,tw*.07,0,0,7);cx.fill();cx.strokeStyle=l>=5?'#d6b56d':'#3a3e46';cx.lineWidth=Math.max(1,tw*.018);cx.stroke();
 const ex=lx+d.dx*tw*.07,ey=ly+d.dy*tw*.07-tw*.01;cx.fillStyle='#eef4ff';cx.beginPath();cx.ellipse(ex,ey,tw*.045,tw*.04,0,0,7);cx.fill();
 cx.save();cx.globalCompositeOperation='lighter';arGlow(ex,ey,tw*.25,'#dbe8ff',.6);
 if(o.flash>0)arGlow(ex,ey,tw*.35,'#ffb347',Math.min(1,o.flash*8));
 if(l>=4&&(RM||(TIME+o.x)%1.4<.5)){const p=Pz(o.x+.82,o.y+.82,lz-tw*.02);arGlow(p[0],p[1],tw*.18,'#ff3b30',.6)}cx.restore()};

// ---------- Mortar pit ----------
const arMorG=(l,o)=>({hb:Math.min(Math.max(hOf(o),tw*.14),tw*.28)*(.8+.06*l),z0:tw*.03});
function arMortar(l,o){const m=arMat(l),{hb,z0}=arMorG(l,o);arShadow(1,.9);
 arBox(.06,.06,.88,.88,0,z0,MCONC,{rim:false});
 if(l>=2){arBox(.06,.08,.2,.18,z0,tw*.12,MWOOD);arBox(.08,.27,.16,.14,z0,tw*.09,MWOOD)}
 if(l>=4){for(const [x,y] of [[.86,.12],[.86,.22],[.78,.1]]){const k=arCyl(x,y,.035,z0,tw*.12,'#b08a45',null);poly([[k.px-k.rx,k.py-k.h],[k.px+k.rx,k.py-k.h],[k.px,k.py-k.h-tw*.05]],'#8c6a30')}}
 if(l===1){cx.fillStyle='#141518';cx.beginPath();const p=Pz(.5,.5,z0);cx.ellipse(p[0],p[1],tw*.26,th*.26,0,0,7);cx.fill();arSandbags(.5,.5,.38,z0,2,'#857858');return}
 const c=l===2?ARM[1].l:l===3?'#646b79':l===4?'#454b55':'#2d2e35',k=arCyl(.5,.5,.42,z0,hb,c,arSh(c,.18));
 if(l===2||l===3)arCylBand(k,hb*.5,'rgba(0,0,0,.3)',Math.max(.6,tw*.01));
 if(l===4){cx.fillStyle='rgba(255,255,255,.22)';for(let j=0;j<=12;j++){const a=j/12*Math.PI;cx.fillRect(k.px+Math.cos(a)*k.rx*.98-.6,k.py-hb*.5+Math.sin(a)*k.ry-.6,1.2,1.2)}}
 if(l>=5){arCylBand(k,hb*.15,GOLDc[0],Math.max(1,tw*.025));arCylBand(k,hb*.85,GOLDc[0],Math.max(1,tw*.025))}
 const hg=cx.createRadialGradient(k.px,k.py-hb+k.ry*.2,0,k.px,k.py-hb,k.rx*.8);hg.addColorStop(0,'#08090b');hg.addColorStop(1,'#25272c');cx.fillStyle=hg;cx.beginPath();cx.ellipse(k.px,k.py-hb,k.rx*.8,k.ry*.8,0,0,7);cx.fill();
 cx.strokeStyle='rgba(255,255,255,.12)';cx.lineWidth=1;cx.beginPath();cx.ellipse(k.px,k.py-hb,k.rx*.8,k.ry*.8,0,Math.PI*1.05,Math.PI*1.95);cx.stroke();
 if(l>=3){const mm=[];for(let j=0;j<8;j++){const a=j/8*Math.PI*2+.39;mm.push([.5+Math.cos(a)*.38-.04,.5+Math.sin(a)*.38-.04,.08,.08])}arMerlons(mm,z0+hb,tw*.05,{t:arSh(c,.2),l:c,r:arSh(c,-.4),pat:0},l>=5?MGOLD.t:null)}}
ARLIVE.mortar=(o,l)=>{const {hb,z0}=arMorG(l,o),c=P(o.x+.5,o.y+.5),bx=c[0],by=c[1]-z0-hb*.3,an=o.ang==null?-Math.PI*.72+(o.x%3)*.25:o.ang,d=arDir(an),f=o.flash>0?Math.min(1,o.flash*6):0;
 const len=tw*(.36+.025*Math.min(l,6))*(1-f*.12),ex=bx+d.dx*len*.5,ey=by+d.dy*len*.5-len*.72,w=tw*(.1+.008*Math.min(l,6));
 cx.fillStyle='#1a1b1f';cx.beginPath();cx.ellipse(bx,by,tw*.14,th*.14,0,0,7);cx.fill();
 const mx=bx+(ex-bx)*.55,my=by+(ey-by)*.55;arLn([[mx,my],[bx-d.px*tw*.12+d.dx*tw*.12,by-d.py*tw*.06+tw*.04]],'#2a2d33',Math.max(1,tw*.025));arLn([[mx,my],[bx+d.px*tw*.12+d.dx*tw*.12,by+d.py*tw*.06+tw*.04]],'#2a2d33',Math.max(1,tw*.025));
 arTube(bx,by,ex,ey,w*.95,w,l>=5?'#2b2c32':l>=3?'#3a3e45':'#4a4f57',l>=5?'#d6b56d':null);[.3,.62].forEach(t=>arBand2(bx,by,ex,ey,t,t+.07,w*1.12,l>=5?'#b8954f':l>=3?'#1c1e22':'#3a3e45'));
 if(f>0){cx.save();cx.globalCompositeOperation='lighter';arGlow(ex,ey-tw*.05,tw*.55,'#ffb347',.9*f);cx.restore();for(let i=0;i<3;i++){cx.fillStyle=`rgba(70,72,80,${.35*f})`;cx.beginPath();cx.arc(ex+(i-1)*tw*.1,ey-tw*(.15+(1-f)*.5)-i*tw*.06,tw*(.1+(1-f)*.15),0,7);cx.fill()}}};

// ---------- Barricade (joins its neighbours) ----------
function arWall(l,mask,o){const m=arMat(l),hs=Math.max(tw*.12,hOf({t:'wall',l}))*.95,hp=hs*1.32,a=.35,b=.65,p0=mask?.3:.26,p1=1-p0,W2=Math.max(1,tw*.02);
 poly(foot(0,0,1,.12),'rgba(0,0,0,.28)');
 const seg=(x,y,w,d,alongX)=>{const k=arBox(x,y,w,d,0,hs,m,{seed:7+l});
  if(l===1){arQ(k.lf,0,1,0,.2,arSh(m.l,-.2));arQ(k.rf,0,1,0,.2,arSh(m.r,-.2));arQ(k.lf,0,1,.62,.74,'#7c6330');arQ(k.rf,0,1,.62,.74,'#5a4824')}
  else if(l===2)arBox(x-(alongX?0:.03),y-(alongX?.03:0),w+(alongX?0:.06),d+(alongX?.06:0),hs,tw*.035,MCONC2,{rim:true});
  else if(l===3){const len=alongX?w:d,n=Math.max(1,Math.round(len/.16)),mm=[];for(let i=0;i<n;i+=2){const t=i/n*len;mm.push(alongX?[x+t,y,.08,d]:[x,y+t,w,.08])}arMerlons(mm,hs,tw*.06,m)}
  else if(l===4){arQ(k.lf,0,1,.82,1,'#2a2e35');arQ(k.rf,0,1,.82,1,'#1e2126');const len=alongX?w:d,n=Math.max(1,Math.round(len/.1));for(let i=0;i<n;i++){const t=(i+.5)/n*len,p=alongX?Pz(x+t,y+d/2,hs):Pz(x+w/2,y+t,hs);poly([[p[0]-tw*.02,p[1]],[p[0]+tw*.02,p[1]],[p[0],p[1]-tw*.1]],'#5b626d')}}
  else{arBox(x-(alongX?0:.02),y-(alongX?.02:0),w+(alongX?0:.04),d+(alongX?.04:0),hs,tw*.025,MBRASS,{rim:false});arQ(k.lf,0,1,.12,.16,'#8a6d36');arQ(k.rf,0,1,.12,.16,'#5e4a24');if(l>=6){arQ(k.lf,0,1,.45,.5,GOLDc[0]);arQ(k.rf,0,1,.45,.5,GOLDc[1])}}};
 if(mask&1)seg(0,a,p0,b-a,true);if(mask&2)seg(a,0,b-a,p0,false);
 const pk=arBox(p0,p0,p1-p0,p1-p0,0,hp,m,{seed:3+l}),hw=(p1-p0)/2;
 if(l===1){arQ(pk.lf,0,1,.62,.74,'#7c6330');arQ(pk.rf,0,1,.62,.74,'#5a4824')}
 else if(l===2)arBox(p0-.03,p0-.03,p1-p0+.06,p1-p0+.06,hp,tw*.04,MCONC2);
 else if(l===3)arPyr(.5,.5,hw+.03,hp,tw*.14,arSh(m.l,.05),m.r);
 else if(l===4){arBox(p0-.02,p0-.02,p1-p0+.04,p1-p0+.04,hp,tw*.035,MIRON);arPyr(.5,.5,.05,hp+tw*.035,tw*.18,'#6b727d','#3d424a')}
 else{arBox(p0-.03,p0-.03,p1-p0+.06,p1-p0+.06,hp,tw*.03,MBRASS);arPyr(.5,.5,hw*.55,hp+tw*.03,tw*.16,'#b8954f','#7a5f2c',l>=6?'#f3dc9c':null);arQ(pk.lf,0,1,.12,.16,'#8a6d36');arQ(pk.rf,0,1,.12,.16,'#5e4a24')}
 if(mask&4)seg(p1,a,1-p1,b-a,true);if(mask&8)seg(a,p1,b-a,1-p1,false)}

// ---------- Vault ----------
const arVauG=(l,o)=>Math.max(tw*.22,hOf(o))*(.82+.08*l);
function arVault(l,o){const H=arVauG(l,o);arShadow(1,.9);
 if(l===1){arBox(.12,.12,.76,.76,0,tw*.05,MWOOD);cx.strokeStyle='rgba(0,0,0,.4)';cx.lineWidth=1;for(let k=1;k<4;k++){const a=Pz(.12,.12+k*.19,tw*.05),b=Pz(.88,.12+k*.19,tw*.05);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()}
  const b=arBox(.2,.2,.6,.6,tw*.05,H,MSTEEL,{pat:0});arQ(b.lf,.12,.88,.1,.9,'#5d646d');arQ(b.lf,.16,.84,.14,.86,'#6e7680');
  arDisc(b.D,b.C,b.z,b.h,.66,.55,.1,'#2b2e33','#9aa2ac',1);arLn([b.lf(.3,.45),b.lf(.3,.65)],'#2b2e33',Math.max(1.5,tw*.03));arQ(b.lf,.38,.56,.78,.83,'#b8994f');return}
 const bm=l===2?ARM[1]:l===3?ARM[2]:l===4?{...ARM[3],pat:'iron'}:arMat(l),b=arBox(.12,.12,.76,.76,0,H,bm,{seed:9});arCorn(b,bm.tr,null,.88);
 if(l===2){arQ(b.lf,.3,.7,0,.72,'#3a3f46');arQ(b.lf,.33,.67,0,.69,'#5d646d');for(let k=1;k<5;k++){const u=.33+.34*k/5;arLn([b.lf(u,0),b.lf(u,.69)],'#30353b',Math.max(1,tw*.018))}const p=b.lf(.5,.8);cx.fillStyle='#ffd994';cx.fillRect(p[0]-1.5,p[1]-1.5,3,3);arWarm(p[0],p[1],tw*.3,.4);
  arBox(.1,.1,.8,.8,H,tw*.04,MCONC2);return}
 if(l===3){[[.1,.2],[.8,.9]].forEach(([u0,u1])=>{arQ(b.lf,u0,u1,0,.88,'#8e96a5');arQ(b.lf,u0+.015,u0+.03,0,.88,'rgba(0,0,0,.18)');arQ(b.lf,u0-.02,u1+.02,.8,.88,'#a2aab8')});
  const t1=b.lf(0,1),t2=b.lf(1,1),tp=[(t1[0]+t2[0])/2,(t1[1]+t2[1])/2-tw*.16];poly([t1,t2,tp],'#737b8a');arLn([t1,tp,t2],'#a2aab8',Math.max(1,tw*.015));
  arDisc(b.D,b.C,0,H,.5,.4,.19,'#3d434b','#a2aab8',1.2);arDisc(b.D,b.C,0,H,.5,.4,.11,'#5d646d');arWin(b.rf,2,1,92,.6,.3,.8,{arch:1});return}
 const gold=l>=5,dc=gold?['#d6b56d','#a27a36','#f3dc9c']:['#5d646d','#3d434b','#9aa2ac'];
 arDisc(b.D,b.C,0,H,.5,.46,.36,'#121316');arDisc(b.D,b.C,0,H,.5,.46,.31,dc[1],dc[0],Math.max(1,tw*.02));arDisc(b.D,b.C,0,H,.5,.46,.22,dc[0],dc[1],Math.max(1,tw*.015));
 const dd=arDisc(b.D,b.C,0,H,.5,.46,.06,dc[2]);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;arLn([dd.L(.5,.46),dd.L(.5+Math.cos(a)*.15,.46+Math.sin(a)*.15*dd.k)],dc[2],Math.max(1,tw*.02))}
 cx.fillStyle=dc[2];for(let i=0;i<10;i++){const a=i/10*Math.PI*2,p=dd.L(.5+Math.cos(a)*.27,.46+Math.sin(a)*.27*dd.k);cx.fillRect(p[0]-.8,p[1]-.8,1.6,1.6)}
 arWin(b.rf,2,1,93,.7,.35,.75,{w:.6});
 if(gold){arQ(b.lf,0,1,.06,.09,GOLDc[0]);arQ(b.rf,0,1,.06,.09,GOLDc[1]);
  const bars=[[.3,.3],[.5,.3],[.3,.5],[.5,.5],[.4,.4]];bars.forEach(([x,y],i)=>arBox(x,y,.18,.09,H+(i===4?tw*.05:0),tw*.05,MGOLD,{rim:false}));const p=Pz(.5,.5,H+tw*.1);arWarm(p[0],p[1],tw*.5,.35)}}
ARLIVE.vault=(o,l)=>{if(l<2)return;const H=arVauG(l,o),p=arL(P(o.x+.12,o.y+.88),P(o.x+.88,o.y+.88),0,H)(.88,.8),on=RM?1:.55+.45*Math.sin(TIME*2.4+o.x);cx.save();cx.globalCompositeOperation='lighter';arGlow(p[0],p[1],tw*.16,'#3fb584',.7*on);cx.fillStyle='#8ff0c4';cx.fillRect(p[0]-1,p[1]-1,2,2);cx.restore()};

// ---------- Armoury ----------
const arArmG=(l,o)=>Math.max(tw*.25,hOf(o))*(.8+.08*l);
function arArmoury(l,o){const m=arMat(l),H=arArmG(l,o);arShadow(1,.95);
 const bm=l===1?{t:'#555a60',l:'#50555b',r:'#363a3f',pat:'corr'}:l===4?{...ARM[3],pat:'iron'}:m,b=arBox(.1,.12,.72,.74,0,H,bm,{seed:13});
 if(l>=2)arCorn(b,bm.tr||'#7a7d82',null,.9);
 // crates by the door
 if(l>=2){arBox(.84,.5,.13,.15,0,tw*.1,MWOOD);arBox(.84,.68,.13,.14,0,tw*.08,MWOOD);if(l>=4)arBox(.85,.52,.11,.12,tw*.1,tw*.08,MWOOD)}
 const L=b.lf;
 if(l<=2){arQ(L,.2,.8,0,.68,'#1f2227');for(let k=1;k<9;k++)arLn([L(.2,k*.075),L(.8,k*.075)],'rgba(255,255,255,.07)',Math.max(.6,tw*.01));arQ(L,.2,.8,0,.035,'#ffb860');const p=L(.5,0);arWarm(p[0],p[1],tw*.45,.3);
  const lp=L(.5,.78);cx.fillStyle='#ffd994';cx.fillRect(lp[0]-2,lp[1]-1,4,2);arWarm(lp[0],lp[1],tw*.3,.4)}
 else{const top=.66,pts=[L(.24,0),L(.76,0),L(.76,top),L(.5,top+.2),L(.24,top)];poly(pts,arSh(bm.tr||'#888',-.3));const dg=cx.createLinearGradient(0,L(.5,0)[1],0,L(.5,top)[1]);dg.addColorStop(0,'#ffcc80');dg.addColorStop(1,'#a8601f');poly([L(.28,0),L(.72,0),L(.72,top-.03),L(.5,top+.14),L(.28,top-.03)],dg);
  for(const u of [.36,.46,.56,.66])arLn([L(u,.08),L(u,.5)],'rgba(60,35,15,.6)',Math.max(1,tw*.02));arLn([L(.3,.3),L(.7,.3)],'rgba(60,35,15,.5)',Math.max(1,tw*.015));
  if(l>=5)cx.strokeStyle=GOLDc[0],cx.lineWidth=Math.max(1,tw*.02),poly(pts),cx.stroke();
  cx.save();cx.globalCompositeOperation='lighter';const g0=L(.5,0);poly([L(.28,0),L(.72,0),Pz(o?.75:.75,1.0,0),Pz(.25,1.0,0)].map((p,i)=>i<2?[p[0],p[1]+1]:p),'rgba(255,170,80,.12)');cx.restore()}
 if(l>=2)arWin(b.rf,3,l>=4?2:1,40+l,.55,.3,.85,{arch:l>=3,sill:1});
 // banner on the right face
 if(l>=3){const R=b.rf;poly([R(.08,.9),R(.2,.9),R(.2,.28),R(.14,.2),R(.08,.28)],l>=5?'#3b2f55':'#4b3d63');if(l>=5){cx.strokeStyle=GOLDc[0];cx.lineWidth=Math.max(.8,tw*.012);cx.stroke()}const c0=R(.14,.62);poly([[c0[0],c0[1]-tw*.06],[c0[0]+tw*.035,c0[1]],[c0[0],c0[1]+tw*.06],[c0[0]-tw*.035,c0[1]]],l>=5?'#d6b56d':'#b184dc')}
 // roofs
 const Z=H;if(l===1)arGable(.06,.1,.8,.78,Z,tw*.2,'#5e4636','#4a3528');
 else if(l===2){arGable(.06,.1,.8,.78,Z,tw*.22,'#3a3d45','#2a2c33');const k=arCyl(.6,.3,.06,Z+tw*.08,tw*.14,'#555a62')}
 else if(l===3){arInset(.1,.12,.72,.74,Z,.04,'#2f343c');const mm=[];for(const k of [.12,.32,.52,.72]){mm.push([k,.12,.08,.06]);mm.push([.1,k,.06,.08]);mm.push([k,.8,.08,.06]);mm.push([.76,k,.06,.08])}arMerlons(mm,Z,tw*.07,ARM[2])}
 else{const rc=l>=5?['#2a2b31','#18191d','#33343b']:['#3d434c','#2a2e35','#4a505a'];const R=arHip(.08,.1,.76,.78,Z,tw*.24,.32,rc[0],rc[1],rc[2]);if(l>=5)arLn([R.dd,R.c,R.b],'rgba(214,181,109,.8)',Math.max(1,tw*.02));
  arCyl(.32,.4,.05,Z+tw*.12,tw*.14,'#4f555e');arCyl(.5,.36,.05,Z+tw*.1,tw*.14,'#4f555e');
  const fp=Pz(.82,.86,H*.92);cx.fillStyle='#d8e4ff';cx.fillRect(fp[0]-2,fp[1]-1.5,4,3);cx.save();cx.globalCompositeOperation='lighter';arGlow(fp[0],fp[1],tw*.35,'#cfe0ff',.35);cx.restore()}
 arArmTop(l,o)}
function arArmTop(l,o){if(l<6)return;const m=arMat(l),H=arArmG(l,o),zt=H*.55,t=arBox(.04,.06,.24,.24,0,H+tw*.28,m,{seed:66});arWin(t.lf,1,2,67+l,.8,.35,.9,{arch:1,w:.6});arWin(t.rf,1,2,68+l,.7,.35,.9,{arch:1,w:.6});
 arPyr(.16,.18,.15,H+tw*.28,tw*.32,'#b8954f','#7a5f2c','#f3dc9c');if(l>=7){const R=t.rf;poly([R(.2,.3),R(.8,.3),R(.8,-.0),R(.5,-.12),R(.2,0)].map(p=>p),'#3b2f55')}
 if(l>=8){const p=Pz(.46,.49,H+tw*.25);poly([[p[0],p[1]-tw*.2],[p[0]+tw*.08,p[1]-tw*.1],[p[0],p[1]],[p[0]-tw*.08,p[1]-tw*.1]],'#d6b56d');arWarm(p[0],p[1]-tw*.1,tw*.4,.3)}}
ARLIVE.barracks=(o,l)=>{const H=arArmG(l,o),rz=H+(l<=2?tw*.21:l===3?tw*.08:tw*.25),p=Pz(o.x+.46,o.y+.49,rz),on=RM||Math.sin(TIME*3+o.x)>0;
 cx.fillStyle=on?'#ff4b4b':'#5a1c1c';cx.beginPath();cx.arc(p[0],p[1]-tw*.03,Math.max(1.5,tw*.04),0,7);cx.fill();if(on){cx.save();cx.globalCompositeOperation='lighter';arGlow(p[0],p[1]-tw*.03,tw*.25,'#ff4040',.5);cx.restore()}};
ARLIVE.th=(o,l)=>{if(l<7)return;const g=arManorGeo(l,o),p=Pz(o.x+1,o.y+1,g.tip+tw*.12),f=RM?1:.6+.4*Math.sin(TIME*2.2);cx.save();cx.globalCompositeOperation='lighter';arGlow(p[0],p[1],tw*(.35+.05*Math.min(l-6,4)),'#ffd27a',.7*f);
 if(l>=8&&!RM){[-1,1].forEach(s=>{const a=-Math.PI/2+s*.18+Math.sin(TIME*.35+s)*.12,L=tw*6,gr=cx.createLinearGradient(p[0],p[1],p[0]+Math.cos(a)*L,p[1]+Math.sin(a)*L);gr.addColorStop(0,'rgba(255,215,140,.16)');gr.addColorStop(1,'rgba(255,215,140,0)');cx.fillStyle=gr;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0]+Math.cos(a-.05)*L,p[1]+Math.sin(a-.05)*L);cx.lineTo(p[0]+Math.cos(a+.05)*L,p[1]+Math.sin(a+.05)*L);cx.closePath();cx.fill()})}cx.restore()};

// ---------- anything new from the Economy side: a tidy generic building in its accent colour ----------
function arGeneric(l,o,s){const m=arMat(l),t=B[o.t]||{},H=Math.max(tw*.2,hOf(o)),c=t.c||'#d6b56d';arShadow(s,.9);
 const b=arBox(.12,.12,s-.24,s-.24,0,H,m,{seed:17});arQ(b.lf,0,1,.72,.8,c);arQ(b.rf,0,1,.72,.8,arSh(c,-.35));arCorn(b,m.tr,null,.92);
 if(H>tw*.35){arWin(b.lf,Math.max(1,Math.round(s*2)),Math.max(1,Math.round(H/(tw*.3))),19+l,.5,.08,.68,{sill:1});arWin(b.rf,Math.max(1,Math.round(s*2)),Math.max(1,Math.round(H/(tw*.3))),29+l,.4,.08,.68,{sill:1})}
 arInset(.12,.12,s-.24,s-.24,H,.05,arSh(m.rf,-.2));const p=Pz(s/2,s/2,H);cx.fillStyle=c;cx.beginPath();cx.arc(p[0],p[1]-tw*.05,Math.max(1.5,tw*.05),0,7);cx.fill();cx.save();cx.globalCompositeOperation='lighter';arGlow(p[0],p[1]-tw*.05,tw*.3,c,.4);cx.restore()}

// ---------- ruins: scorched rubble (smoke and embers are drawn live in ruin()) ----------
function arRuin(s,l,wall){const m=arMat(l),r=rng(s*31+l*7+(wall?5:0)),c=P(s/2,s/2);
 cx.save();cx.translate(c[0],c[1]);cx.scale(1,.5);const g=cx.createRadialGradient(0,0,0,0,0,s*tw*.62);g.addColorStop(0,'rgba(5,4,4,.85)');g.addColorStop(.6,'rgba(12,10,9,.55)');g.addColorStop(1,'rgba(12,10,9,0)');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,s*tw*.62,0,7);cx.fill();cx.restore();
 const n=wall?6:Math.round(13*s*s),ch=[];
 for(let i=0;i<n;i++){const w=.07+r()*.14,d=.07+r()*.14;ch.push({x:.12+r()*(s-.24-w),y:.12+r()*(s-.24-d),w,d,h:tw*(.025+r()*(wall?.06:.1)),k:r()})}
 if(!wall){ch.push({x:s*.22,y:s*.3,w:.08,d:s*.38,h:tw*(.22+r()*.15)*Math.sqrt(s),k:.2,stub:1});ch.push({x:s*.55,y:s*.2,w:s*.3,d:.08,h:tw*(.15+r()*.12)*Math.sqrt(s),k:.6,stub:1})}
 ch.sort((a,b)=>(a.x+a.y+a.w+a.d)-(b.x+b.y+b.w+b.d)).forEach(q=>{const ash=q.stub?.25:.35+q.k*.4,mm={t:arMix(m.t,'#2a2a2c',ash),l:arMix(m.l,'#232325',ash),r:arMix(m.r,'#161618',ash),pat:q.stub?m.pat:0};arBox(q.x,q.y,q.w,q.d,0,q.h,mm,{rim:!q.stub});
  if(q.stub){const t=Pz(q.x+q.w,q.y+q.d,q.h);poly([t,[t[0]-tw*.05,t[1]+tw*.06],[t[0]+tw*.02,t[1]+tw*.08]],'#0d0d0f')}});
 if(!wall){cx.lineCap='round';for(let i=0;i<4;i++){const p=Pz(.25+r()*(s-.5),.25+r()*(s-.5),tw*.05);arLn([p,[p[0]+(r()-.5)*tw*.25,p[1]-tw*(.12+r()*.2)]],'#6a3f2a',Math.max(.8,tw*.016))}cx.lineCap='butt'}
 cx.fillStyle='rgba(150,150,155,.25)';for(let i=0;i<20*s;i++){const p=P(.1+r()*(s-.2),.1+r()*(s-.2));cx.fillRect(p[0],p[1],1,1)}}

// ---------- decor and traps ----------
function arLampD(l,o){arShadow(1,.35);const p=P(.5,.5);cx.save();cx.globalCompositeOperation='lighter';cx.translate(p[0],p[1]);cx.scale(1,.5);arGlow(0,0,tw*.9,'#ffc070',.28);cx.restore();
 arBox(.42,.42,.16,.16,0,tw*.08,{t:'#3a3c42',l:'#2c2e33',r:'#1f2024',pat:0});const H=Math.max(tw*.5,hOf(o)),q=Pz(.5,.5,tw*.08);
 cx.lineCap='round';arLn([q,[q[0],q[1]-H]],'#1a1b1f',Math.max(2,tw*.05));arLn([[q[0]-tw*.01,q[1]],[q[0]-tw*.01,q[1]-H]],'rgba(255,255,255,.12)',Math.max(.6,tw*.012));
 const t=[q[0],q[1]-H];arLn([[t[0]-tw*.12,t[1]+tw*.02],[t[0]+tw*.12,t[1]+tw*.02]],'#1a1b1f',Math.max(1,tw*.025));cx.lineCap='butt';
 [-1,1].forEach(sd=>{const x=t[0]+sd*tw*.12,y=t[1]+tw*.06;poly([[x-tw*.05,y-tw*.1],[x+tw*.05,y-tw*.1],[x+tw*.035,y+tw*.02],[x-tw*.035,y+tw*.02]],'#ffd994');poly([[x-tw*.06,y-tw*.1],[x+tw*.06,y-tw*.1],[x,y-tw*.16]],'#1a1b1f');arWarm(x,y-tw*.04,tw*.4,.45)})}
function arBench(l,o){arShadow(1,.45);const z=tw*.09,wood='#6b5238',iron='#1c1d21';[[.3],[.7]].forEach(([x])=>{arLn([Pz(x,.42,0),Pz(x,.42,z)],iron,Math.max(1,tw*.025));arLn([Pz(x,.6,0),Pz(x,.6,z)],iron,Math.max(1,tw*.025));arLn([Pz(x,.4,z),Pz(x,.4,z+tw*.13)],iron,Math.max(1,tw*.025))});
 for(let k=0;k<3;k++)arBox(.24,.42+k*.06,.52,.045,z,tw*.015,{t:arSh(wood,k*.05),l:arSh(wood,-.2),r:arSh(wood,-.4),pat:0},{rim:false});
 for(let k=0;k<2;k++){const zz=z+tw*.06+k*tw*.05;poly([Pz(.24,.4,zz),Pz(.76,.4,zz),Pz(.76,.4,zz+tw*.03),Pz(.24,.4,zz+tw*.03)],arSh(wood,-.1))}}
function arFlag(l,o){arShadow(1,.4);arBox(.36,.36,.28,.28,0,tw*.1,ARM[2]);arBox(.4,.4,.2,.2,tw*.1,tw*.05,ARM[2]);const H=Math.max(tw*.7,hOf(o)),q=Pz(.5,.5,tw*.15);
 arLn([q,[q[0],q[1]-H]],'#c9c3b5',Math.max(1.2,tw*.025));cx.fillStyle='#d6b56d';cx.beginPath();cx.arc(q[0],q[1]-H,Math.max(1.5,tw*.03),0,7);cx.fill();
}
function arBanner(o,q,H,ph){const t=[q[0],q[1]-H+tw*.04],fw=tw*.5,fh=tw*.32,c=(B[o.t]&&B[o.t].c)||'#c23b3b',fc=arMix(c,'#2a0f10',.45),w1=Math.sin(ph)*.12,w2=Math.sin(ph+1.3)*.12;
 cx.beginPath();cx.moveTo(t[0],t[1]);cx.bezierCurveTo(t[0]+fw*.35,t[1]-fh*(.12+w1),t[0]+fw*.65,t[1]+fh*(.15+w2),t[0]+fw,t[1]+fh*(.02+w1*.5));cx.lineTo(t[0]+fw*.92,t[1]+fh*(.5+w2*.3));cx.lineTo(t[0]+fw,t[1]+fh*(1+w1*.5));cx.bezierCurveTo(t[0]+fw*.65,t[1]+fh*(1.12+w2),t[0]+fw*.35,t[1]+fh*(.85+w1),t[0],t[1]+fh);cx.closePath();
 const g=cx.createLinearGradient(t[0],0,t[0]+fw,0);g.addColorStop(0,fc);g.addColorStop(.5,arSh(fc,.15+w1));g.addColorStop(1,arSh(fc,-.3));cx.fillStyle=g;cx.fill();cx.strokeStyle='#b8954f';cx.lineWidth=Math.max(.8,tw*.012);cx.stroke();
 const cc=[t[0]+fw*.42,t[1]+fh*(.52+w2*.3)];poly([[cc[0],cc[1]-fh*.25],[cc[0]+fw*.1,cc[1]],[cc[0],cc[1]+fh*.25],[cc[0]-fw*.1,cc[1]]],'#d6b56d')}
ARLIVE.flag=(o)=>{const H=Math.max(tw*.7,hOf(o)),q=Pz(o.x+.5,o.y+.5,tw*.15);arBanner(o,q,H,RM?0:TIME*2.2+o.x+o.y*.7)};
function arGarg(l,o){arShadow(1,.55);const b=arBox(.28,.28,.44,.44,0,tw*.3,ARM[2],{seed:8});arCorn(b,'#8f97a6',null,.85);const p=Pz(.5,.5,tw*.3),s=tw,st='#6d7482',dk='#454b56';
 // crouched stone watcher: haunches, chest, wings folded up behind, horned head, ember eyes
 poly([[p[0]-s*.2,p[1]-s*.02],[p[0]-s*.3,p[1]-s*.34],[p[0]-s*.08,p[1]-s*.22]],dk);poly([[p[0]+s*.2,p[1]-s*.02],[p[0]+s*.3,p[1]-s*.34],[p[0]+s*.08,p[1]-s*.22]],arSh(dk,-.2));
 cx.fillStyle=st;cx.beginPath();cx.ellipse(p[0],p[1]-s*.1,s*.15,s*.11,0,0,7);cx.fill();cx.fillStyle=arSh(st,.08);cx.beginPath();cx.ellipse(p[0]-s*.02,p[1]-s*.2,s*.09,s*.11,0,0,7);cx.fill();
 cx.fillStyle=arSh(st,-.1);cx.beginPath();cx.ellipse(p[0],p[1]-s*.33,s*.075,s*.065,0,0,7);cx.fill();poly([[p[0]-s*.05,p[1]-s*.37],[p[0]-s*.09,p[1]-s*.46],[p[0]-s*.02,p[1]-s*.39]],dk);poly([[p[0]+s*.05,p[1]-s*.37],[p[0]+s*.09,p[1]-s*.46],[p[0]+s*.02,p[1]-s*.39]],dk);
 [[-1],[1]].forEach(([d])=>{cx.fillStyle='#ffb24a';cx.fillRect(p[0]+d*s*.03-1,p[1]-s*.34-1,2,1.6)});arWarm(p[0],p[1]-s*.34,s*.15,.35);
 cx.fillStyle=arSh(st,-.25);[-1,1].forEach(d=>{cx.beginPath();cx.ellipse(p[0]+d*s*.08,p[1]-s*.02,s*.05,s*.03,0,0,7);cx.fill()})}
function arStatue(l,o){arShadow(1,.7);const b1=arBox(.16,.16,.68,.68,0,tw*.06,{t:'#3b3f48',l:'#30343c',r:'#23262c',pat:0}),b2=arBox(.26,.26,.48,.48,tw*.06,tw*.28,ARM[4],{seed:4});arQ(b2.lf,.25,.75,.35,.6,'#b8954f');arQ(b2.lf,.3,.7,.42,.53,'#7a5f2c');arCorn(b2,'#d6b56d',null,.9);
 const p=Pz(.5,.5,tw*.34),s=tw*1.05,br='#5f6b5c',hi='#8fa08a',dk='#3a443a';
 cx.save();cx.globalCompositeOperation='lighter';[[-1],[1]].forEach(([d])=>{const g=cx.createLinearGradient(p[0],p[1],p[0],p[1]-s*.8);g.addColorStop(0,'rgba(255,200,120,.22)');g.addColorStop(1,'rgba(255,200,120,0)');cx.fillStyle=g;poly([[p[0]+d*s*.04,p[1]],[p[0]+d*s*.22,p[1]-s*.8],[p[0]+d*s*.02,p[1]-s*.8]]);cx.fill()});cx.restore();
 // a figure in a long coat, one hand on the lapel, looking over the city
 poly([[p[0]-s*.07,p[1]],[p[0]-s*.02,p[1]],[p[0]-s*.02,p[1]-s*.18],[p[0]-s*.06,p[1]-s*.18]],dk);poly([[p[0]+s*.02,p[1]],[p[0]+s*.07,p[1]],[p[0]+s*.06,p[1]-s*.18],[p[0]+s*.02,p[1]-s*.18]],dk);
 const g=cx.createLinearGradient(p[0]-s*.13,0,p[0]+s*.13,0);g.addColorStop(0,hi);g.addColorStop(.45,br);g.addColorStop(1,dk);poly([[p[0]-s*.13,p[1]-s*.12],[p[0]+s*.13,p[1]-s*.12],[p[0]+s*.1,p[1]-s*.52],[p[0]-s*.1,p[1]-s*.52]],g);
 poly([[p[0]-s*.12,p[1]-s*.5],[p[0]+s*.12,p[1]-s*.5],[p[0]+s*.08,p[1]-s*.56],[p[0]-s*.08,p[1]-s*.56]],br);arLn([[p[0],p[1]-s*.52],[p[0],p[1]-s*.14]],dk,Math.max(.6,tw*.01));
 cx.fillStyle=br;cx.beginPath();cx.arc(p[0]+s*.01,p[1]-s*.62,s*.055,0,7);cx.fill();cx.fillStyle=hi;cx.beginPath();cx.arc(p[0]-s*.01,p[1]-s*.635,s*.03,0,7);cx.fill();
 arLn([[p[0]+s*.1,p[1]-s*.48],[p[0]+s*.03,p[1]-s*.38]],br,Math.max(1.5,tw*.035))}
function arMine(l,o){const p=P(.5,.5);cx.fillStyle='rgba(0,0,0,.45)';cx.beginPath();cx.ellipse(p[0],p[1],tw*.2,th*.2,0,0,7);cx.fill();const k=arCyl(.5,.5,.14,0,tw*.04,'#3a3d33','#4a4e42');
 cx.strokeStyle='rgba(0,0,0,.4)';cx.lineWidth=1;cx.beginPath();cx.ellipse(k.px,k.py-k.h,k.rx*.6,k.ry*.6,0,0,7);cx.stroke();cx.fillStyle='#2a2c26';cx.fillRect(k.px-tw*.02,k.py-k.h-tw*.035,tw*.04,tw*.03)}
function arSpikes(l,o){poly(foot(0,0,1,.08),'rgba(0,0,0,.35)');arBox(.1,.3,.8,.4,0,tw*.02,{t:'#2b2d31',l:'#232529',r:'#1a1b1e',pat:0},{rim:false});
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){const p=Pz(.16+i*.11,.36+j*.13,tw*.02);poly([[p[0]-tw*.02,p[1]],[p[0]+tw*.02,p[1]],[p[0],p[1]-tw*.07]],j%2?'#b9bec6':'#8e949c');arLn([[p[0],p[1]-tw*.07],[p[0]+tw*.02,p[1]]],'rgba(0,0,0,.3)',.6)}}
function arGarage(l,o){arShadow(2,.95);const m={t:'#3a3c42',l:'#4a3a33',r:'#33282a',pat:'brick'},H=Math.max(tw*.35,hOf(o))*1.1;arBox(.06,.06,1.88,1.88,0,tw*.03,MCONC,{rim:false});
 const b=arBox(.14,.14,1.72,1.6,tw*.03,H,m,{seed:21});arCorn(b,'#8d867c',null,.9);const L=b.lf;
 [[.08,.46],[.54,.92]].forEach(([u0,u1],i)=>{arQ(L,u0,u1,0,.72,'#121317');if(i===0){for(let k=1;k<10;k++)arLn([L(u0,k*.072),L(u1,k*.072)],'rgba(255,255,255,.06)',Math.max(.6,tw*.01))}
  else{const dg=cx.createLinearGradient(0,L(.7,0)[1],0,L(.7,.7)[1]);dg.addColorStop(0,'#6b4a26');dg.addColorStop(1,'#1d1610');arQ(L,u0+.02,u1-.02,0,.7,dg);
   // an armoured car nosing out, headlights on
   const c0=L(u0+.06,.05),c1=L(u1-.06,.05);poly([c0,c1,[c1[0],c1[1]-tw*.22],[c0[0],c0[1]-tw*.22]],'#1b1d22');poly([[c0[0]+tw*.05,c0[1]-tw*.22],[c1[0]-tw*.05,c1[1]-tw*.22],[c1[0]-tw*.1,c1[1]-tw*.34],[c0[0]+tw*.1,c0[1]-tw*.34]],'#14161a');
   [c0,c1].forEach((c,j)=>{const hx=c[0]+(j?-tw*.08:tw*.08),hy=c[1]-tw*.12;cx.fillStyle='#fff3d0';cx.fillRect(hx-2,hy-1.5,4,3);arWarm(hx,hy,tw*.35,.5)})}
  const lp=L((u0+u1)/2,.82);cx.fillStyle='#ffd994';cx.fillRect(lp[0]-2,lp[1]-1,4,2);arWarm(lp[0],lp[1],tw*.3,.35)});
 arWin(b.rf,3,1,22,.6,.4,.8,{sill:1});arInset(.14,.14,1.72,1.6,tw*.03+H,.05,'#26272b');
 // rooftop sign
 const s0=Pz(.5,.9,H+tw*.03),s1=Pz(1.5,.9,H+tw*.03);arLn([s0,[s0[0],s0[1]-tw*.12]],'#2a2c31',Math.max(1,tw*.02));arLn([s1,[s1[0],s1[1]-tw*.12]],'#2a2c31',Math.max(1,tw*.02));
 poly([[s0[0],s0[1]-tw*.12],[s1[0],s1[1]-tw*.12],[s1[0],s1[1]-tw*.34],[s0[0],s0[1]-tw*.34]],'#15161a');cx.strokeStyle='rgba(212,154,74,.85)';cx.lineWidth=Math.max(1,tw*.02);cx.stroke();
 for(let k=0;k<5;k++){const a=[s0[0]+(s1[0]-s0[0])*(.12+k*.17),s0[1]+(s1[1]-s0[1])*(.12+k*.17)-tw*.23];cx.fillStyle='rgba(230,170,90,.9)';cx.fillRect(a[0]-tw*.04,a[1]-tw*.05,tw*.08,tw*.1)}
 cx.save();cx.globalCompositeOperation='lighter';const sc=[(s0[0]+s1[0])/2,(s0[1]+s1[1])/2-tw*.23];arGlow(sc[0],sc[1],tw*.9,'#d49a4a',.2);cx.restore()}
function arHeli(l,o){arShadow(2,1);const z=Math.max(tw*.08,hOf(o)),b=arBox(.08,.08,1.84,1.84,0,z,{t:'#3a3d43',l:'#2e3035',r:'#212226',pat:'conc'},{seed:31});
 const c=Pz(1,1,z);cx.save();cx.translate(c[0],c[1]);cx.scale(1,.5);cx.strokeStyle='rgba(230,232,236,.75)';cx.lineWidth=Math.max(1.5,tw*.035);cx.beginPath();cx.arc(0,0,tw*.62,0,7);cx.stroke();cx.strokeStyle='rgba(214,181,109,.5)';cx.lineWidth=Math.max(1,tw*.015);cx.beginPath();cx.arc(0,0,tw*.74,0,7);cx.stroke();cx.restore();
 const hp=(x0,y0,x1,y1)=>poly([Pz(x0,y0,z),Pz(x1,y0,z),Pz(x1,y1,z),Pz(x0,y1,z)],'rgba(230,232,236,.8)');hp(.72,.68,.82,1.32);hp(1.18,.68,1.28,1.32);hp(.82,.95,1.18,1.05);
 cx.strokeStyle='rgba(214,181,109,.55)';cx.lineWidth=1;poly([Pz(.14,.14,z),Pz(1.86,.14,z),Pz(1.86,1.86,z),Pz(.14,1.86,z)]);cx.stroke();
 // windsock
 const q=Pz(1.8,.2,z);arLn([q,[q[0],q[1]-tw*.5]],'#c9c3b5',Math.max(1,tw*.02));poly([[q[0],q[1]-tw*.5],[q[0]+tw*.22,q[1]-tw*.45],[q[0]+tw*.22,q[1]-tw*.4],[q[0],q[1]-tw*.38]],'#c2603a');arLn([[q[0]+tw*.08,q[1]-tw*.48],[q[0]+tw*.08,q[1]-tw*.39]],'#e8e2d6',Math.max(1,tw*.03))}
ARLIVE.helipad=(o,l)=>{const z=Math.max(tw*.08,hOf(o));cx.save();cx.globalCompositeOperation='lighter';[[.14,.14],[1.86,.14],[1.86,1.86],[.14,1.86],[1,.14],[1.86,1],[1,1.86],[.14,1]].forEach(([x,y],i)=>{const p=Pz(o.x+x,o.y+y,z),on=RM||((TIME*1.2-i*.12)%1)<.35;cx.fillStyle=on?'#9cff9c':'#2c5a2c';cx.fillRect(p[0]-1.5,p[1]-1.5,3,3);if(on)arGlow(p[0],p[1],tw*.18,'#7cff8c',.4)});cx.restore()};
ARLIVE.mine=(o)=>{const p=Pz(o.x+.5,o.y+.5,tw*.05),on=RM||(TIME+o.x*.3)%1.2<.15;if(!on)return;cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle='#ff4a3a';cx.fillRect(p[0]-1,p[1]-1,2,2);arGlow(p[0],p[1],tw*.15,'#ff3b30',.6);cx.restore()};
const ARP={th:arManor,cannon:arTurret,tower:arTower,mortar:arMortar,vault:arVault,barracks:arArmoury,lamp:arLampD,bench:arBench,flag:arFlag,gargoyle:arGarg,statue:arStatue,mine:arMine,spikes:arSpikes,garage:arGarage,helipad:arHeli};
