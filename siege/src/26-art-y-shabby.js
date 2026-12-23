// ---------- rough beginnings: levels 1 and 2 of every building are patched-up wrecks, so the later ones feel earned ----------
// Painted over the finished picture: a lean, a coat of dirt, stains, tin patches, boards and a tarp. Level 3 on is untouched.
// [height of the walls, height of the roof's middle (0 = no roof to cover), footprint size]
const SHB={th:[.5,.95,2],gym:[.5,.85,1],diner:[.45,.8,1],dojo:[.42,.75,1],office:[.75,1.1,1],study:[.45,.78,1],vault:[.4,.62,1],barracks:[.45,.72,1],flats:[.9,1.3,1],garage:[.4,.7,1.5],kennel:[.3,.45,1],yard:[.25,0,1.5],cannon:[.25,0,1],tower:[.8,0,1],mortar:[.25,0,1],flak:[.25,0,1],hose:[.25,0,1],coil:[.3,0,1],gat:[.25,0,1]};
const shLine=(pts,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.lineCap='round';cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke()};
function shGrime(t,l,s){const [wh,rh]=SHB[t],r=bzR(t.length,t.charCodeAt(0),t.charCodeAt(1),l),W=cx.canvas.width,H=cx.canvas.height,L=LT(),k=l===1?1:.55,u=tw*.62,dk=Math.max(1,tw*.014);
 // a point on the left (0) or right (1) wall: a along the wall 0-1, z up it
 const at=(f,a,z)=>f?bzP(s-.12,s-.12-a*(s-.24),z):bzP(.12+a*(s-.24),s-.12,z);
 cx.save();cx.globalCompositeOperation='source-atop';
 cx.save();cx.setTransform(1,0,0,1,0,0);cx.fillStyle=L?`rgba(150,122,84,${.40*k})`:`rgba(78,64,50,${.50*k})`;cx.fillRect(0,0,W,H);cx.restore();
 // damp and mud climbing up from the ground, and streaks running down
 for(const f of [0,1]){poly([at(f,-.1,0),at(f,1.1,0),at(f,1.1,wh*.22),at(f,.7,wh*.34),at(f,.45,wh*.2),at(f,.2,wh*.38),at(f,-.1,wh*.24)],`rgba(38,28,20,${.42*k})`);
  for(let i=0;i<5*s;i++){const a=r(),z=wh*(.55+r()*.45),d=wh*(.25+r()*.4);shLine([at(f,a,z),at(f,a+.01,z-d)],i%3?`rgba(28,20,16,${.38*k})`:`rgba(142,74,34,${.5*k})`,tw*(.02+r()*.035))}
  if(l===1){let a=.2+r()*.5,z=wh*.95;const c=[at(f,a,z)];for(let i=0;i<4;i++){a+=(r()-.5)*.16;z-=wh*.17;c.push(at(f,a,z))}shLine(c,'rgba(14,10,14,.75)',dk*1.2)}}
 // sheets of tin nailed over the holes
 const tin=(f,a,z,w,h,c)=>{const q=[at(f,a,z),at(f,a+w,z+h*.14),at(f,a+w,z+h),at(f,a,z+h*.9)];poly(q.map(p=>[p[0]+dk,p[1]+dk*1.6]),'rgba(10,8,14,.5)');poly(q,f?arSh(c,-.3):c);for(let i=1;i<5;i++)shLine([kLp(q[0],q[1],i/5),kLp(q[3],q[2],i/5)],'rgba(16,12,18,.32)',dk);shLine([q[3],q[2]],'rgba(255,240,214,.45)',dk);for(const p of q){cx.fillStyle='#1c1820';cx.beginPath();cx.arc((p[0]*5+(q[0][0]+q[2][0])/2)/6,(p[1]*5+(q[0][1]+q[2][1])/2)/6,dk*.8,0,7);cx.fill()}};
 const TC=['#8b8f90','#a05f38','#6f7f7a','#97734c'];
 for(let i=0;i<(l===1?3:1)*Math.max(1,s*.8);i++)tin(i%2,.08+r()*.6,wh*(.18+r()*.4),.2/Math.sqrt(s)+r()*.08,wh*.34,TC[(r()*4)|0]);
 // boards across a broken window
 const nail=(f,a,z)=>{for(const e of [-1,1]){const p=at(f,a-.13/s,z-e*wh*.12),q=at(f,a+.17/s,z+e*wh*.12);shLine([[p[0],p[1]+dk],[q[0],q[1]+dk]],'rgba(10,8,14,.6)',tw*.062);shLine([p,q],f?'#7a5a3a':'#a27c50',tw*.05);shLine([[p[0],p[1]-tw*.014],[q[0],q[1]-tw*.014]],'rgba(255,232,196,.3)',dk*.7)}};
 if(wh>.35){nail(1,.5+r()*.25,wh*.56);if(l===1)nail(0,.6+r()*.2,wh*.56)}
 cx.restore();
 // a tarp over the leak, held down with bricks: it hangs past the roof edge, so it is not clipped
 if(l===1&&rh&&t!=='kennel'){const c=bzP(s*.56,s*.5,rh),w=tw*.3*Math.sqrt(s),h=tw*.17*Math.sqrt(s),b=t.charCodeAt(1)%2?'#3f78a8':'#5f7d4a',q=[[c[0]-w*.62,c[1]-h*.35],[c[0]+w*.12,c[1]-h*.95],[c[0]+w*.86,c[1]+h*.12],[c[0]+w*.8,c[1]+h*.62],[c[0]+w*.42,c[1]+h*.6],[c[0]+w*.12,c[1]+h*1.12],[c[0]-w*.18,c[1]+h*.55]];
  poly(q.map(p=>[p[0]+dk*1.4,p[1]+dk*2.4]),'rgba(8,8,16,.45)');poly(q,b);poly([q[0],q[1],q[2],q[6]],arMix(b,'#ffffff',.16));cx.strokeStyle='#10121e';cx.lineWidth=dk;poly(q);cx.stroke();shLine([q[1],kLp(q[6],q[5],.6)],'rgba(12,16,34,.4)',dk);shLine([kLp(q[1],q[2],.55),q[4]],'rgba(12,16,34,.35)',dk);
  for(const p of [q[0],q[2],q[1]]){cx.fillStyle='#17131c';cx.fillRect(p[0]-tw*.045,p[1]-tw*.03,tw*.09,tw*.055);cx.fillStyle='#a8583e';cx.fillRect(p[0]-tw*.036,p[1]-tw*.024,tw*.072,tw*.036)}}
 // rubbish and weeds out the front
 const bag=(x,y,z)=>{const p=bzP(x,y,0),q=tw*z;cx.fillStyle='#0b0c12';cx.beginPath();cx.ellipse(p[0],p[1]-q*.8,q*1.12,q*.98,0,0,7);cx.fill();cx.fillStyle=L?'#474b57':'#2b2e3a';cx.beginPath();cx.ellipse(p[0],p[1]-q*.8,q,q*.86,0,0,7);cx.fill();shLine([[p[0],p[1]-q*1.6],[p[0]+q*.24,p[1]-q*2]],'#3a3e4c',dk*1.6);cx.fillStyle='rgba(214,226,246,.4)';cx.beginPath();cx.ellipse(p[0]-q*.36,p[1]-q*1.08,q*.28,q*.17,-.6,0,7);cx.fill()};
 if(l===1){bag(s*.12,s+.02,.07);bag(s*.24,s+.06,.055);if(s>1)bag(s+.02,s*.3,.075)}for(let i=0;i<(l===1?5:3);i++){const a=r();i%2?grWeed(s+.03,s*a,i+3,1.1):grWeed(s*a,s+.03,i+3,1.1)}}
for(const t in SHB)if(ARP[t]){const f=ARP[t],s=SHB[t][2],side=t.charCodeAt(0)%2?1:-1;ARP[t]=(l,o,v)=>{if(l>2||t==='th'&&l===1)return f(l,o,v);
 const b=P(s*.5,s*.8),k=side*(l===1?.085:.035)*(SHB[t][1]?1:.5);cx.save();cx.transform(1,0,-k,l===1?.95:1,k*b[1],l===1?b[1]*.05:0);try{f(l,o,v)}finally{cx.restore()}shGrime(t,l,s)}}

// ---------- Manor 1: not a Manor. A tin shed made of whatever fell off the back of a truck ----------
function shManor(){const wd={c:'#80603f',pat:'vpl',tr:'#5f452c'},tn={c:'#7d8078',pat:'corr',tr:'#5b5e5a'},rust='#96562f';
 poly([P(.02,.3),P(1.5,.06),P(1.98,.5),P(2.02,1.7),P(1.6,2.03),P(.4,1.98),P(-.02,1.4)],LT()?'#8d7452':'#3d3127');kSha(2,.86,.24);
 kBody(()=>{
  // the lean-to out the back
  const K=bzBox(.22,.3,.86,.8,0,.5,tn,{sd:4});poly([bzP(.12,.2,.62),bzP(1.16,.2,.62),bzP(1.16,1.18,.5),bzP(.12,1.18,.5)],rust);for(let i=1;i<8;i++)shLine([bzP(.12+i*.13,.2,.62),bzP(.12+i*.13,1.18,.5)],'rgba(16,10,14,.35)',tw*.014);void K;
  // the shed: planks on the left, mismatched tin on the right
  const G=bzBox(.42,.62,1.2,1.06,0,.62,wd,{sd:7});
  bzIn(G[0],(a,b)=>{bqR(a*.6,b*.02,a*.36,b*.92,'#77807f');for(let i=0;i<6;i++)bqR(a*(.61+i*.058),b*.02,2,b*.92,'rgba(12,10,20,.28)',1);bqR(a*.62,b*.1,a*.3,b*.26,'rgba(150,76,34,.6)',1);
   bqWin(a*.1,b*.34,a*.26,b*.34,{lit:1,fr:'#5f452c',mx:2,my:2});bqP([[a*.04,b*.42],[a*.42,b*.62],[a*.42,b*.72],[a*.04,b*.52]],'#a27c50');bqP([[a*.05,b*.66],[a*.41,b*.4],[a*.41,b*.49],[a*.05,b*.76]],'#8a663e')});
  bzIn(G[1],(a,b)=>{bqR(a*.02,0,a*.3,b*.8,rust);for(let i=0;i<5;i++)bqR(a*(.03+i*.058),0,2,b*.8,'rgba(12,10,20,.3)',1);
   bqP([[a*.4,0],[a*.72,0],[a*.69,b*.76],[a*.42,b*.72]],'#16131c');bqP([[a*.42,0],[a*.7,b*.03],[a*.66,b*.72],[a*.43,b*.68]],'#56707a');bqL([[a*.43,b*.12],[a*.66,b*.6]],'#a27c50',5);bqP([[a*.8,b*.3],[a*.95,b*.36],[a*.94,b*.64],[a*.81,b*.6]],'#0f0d16');bqL([[a*.8,b*.45],[a*.95,b*.5]],'#8a663e',4)});
  // a roof of odd sheets that do not meet, one of them flapping
  const S=[[.3,.5,.52,'#8b8f8c'],[.74,.52,.46,rust],[1.12,.46,.38,'#6f807c'],[1.42,.54,.34,'#a2764a']];S.forEach(([x,y,w,c],i)=>{const h=.66+[0,.05,.01,.09][i],q=[bzP(x,y,h+.16),bzP(x+w,y,h+.14),bzP(x+w,1.8,h-.04),bzP(x,1.8+.05*(i%2),h-.02)];poly(q.map(p=>[p[0],p[1]+tw*.035]),'#17131c');poly(q,c);for(let j=1;j<5;j++)shLine([kLp(q[0],q[1],j/5),kLp(q[3],q[2],j/5)],'rgba(14,10,18,.32)',tw*.014);shLine([q[3],q[2]],'rgba(255,240,214,.4)',tw*.016)});
  {const q=[bzP(.5,.72,.86),bzP(1.02,.62,.88),bzP(1.1,1.4,.74),bzP(.78,1.5,.7),bzP(.56,1.84,.58),bzP(.42,1.4,.74)];poly(q,'#3f78a8');poly([q[0],q[1],q[2],q[3]],'#5b93c0');shLine([q[0],q[3]],'rgba(12,16,34,.4)',tw*.014)}
  for(const [x,y,z] of [[.52,.8,.86],[1.04,1.36,.76],[1.5,.7,.84]])bzBox(x,y,.13,.08,z,.05,'#a8583e');
  bzCy(1.5,.92,.05,.05,.74,.34,'#4a4a50');
  // the prop holding it all up, and a hand-painted sign on a slant
  bzPole(1.72,1.76,0,.66,'#7a583a',.05);shLine([bzP(1.98,1.5,0),bzP(1.62,1.5,.5)],'#7a583a',tw*.05);
  const c=bzP(1.02,1.74,.86);cx.save();cx.translate(c[0],c[1]);cx.rotate(.13);cx.fillStyle='#17131c';cx.fillRect(-tw*.26,-tw*.105,tw*.52,tw*.21);cx.fillStyle='#c9ab78';cx.fillRect(-tw*.245,-tw*.09,tw*.49,tw*.18);cx.fillStyle='#8a2f28';cx.font=`900 ${tw*.15}px "Archivo Black","Arial Black",Arial,sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('H.Q.',0,tw*.008);cx.restore();
  bzBarrel(1.84,.9,0,1.25,'#8a4a2c');bzCrate(.3,1.86,0,.2);bzCrate(.5,1.92,0,.14,'#8d6a42');bzChair(1.2,1.92,0,'#c8483c')});
 for(let i=0;i<9;i++){const a=i/9;i%2?grWeed(2,2*a,i,1.2):grWeed(2*a,1.99,i,1.2)}}
{const f=ARP.th;ARP.th=(l,o,v)=>l===1?bzAbout(1.96,1.96,1.02,shManor):f(l,o,v)}
