// ---------- big round signs: one per working building, so you can tell them apart from across the city ----------
// Icons are drawn in a 24x24 box centred on 0,0. z = where the sign's middle sits, in units above the ground, by art level.
const SGI={
 gym(g){g.fillRect(-7,-1.5,14,3);for(const k of [-1,1]){g.fillRect(k*5.2-1.5,-6.5,3,13);g.fillRect(k*8.6-1.3,-4.4,2.6,8.8)}},
 dojo(g){g.beginPath();g.moveTo(-10,-8);g.quadraticCurveTo(0,-5,10,-8);g.lineTo(9.2,-4.4);g.quadraticCurveTo(0,-2,-9.2,-4.4);g.closePath();g.fill();g.fillRect(-7.6,-.8,15.2,2.4);g.fillRect(-6.4,-4,2.8,13);g.fillRect(3.6,-4,2.8,13)},
 office(g){for(const [x,h] of [[-6.4,6],[-.9,10],[4.6,15]])g.fillRect(x-1.6,8-h,4,h);},
 study(g){for(const k of [-1,1]){g.beginPath();g.moveTo(k*.9,-5.2);g.quadraticCurveTo(k*5,-8.4,k*10,-6.4);g.lineTo(k*10,5.6);g.quadraticCurveTo(k*5,3.6,k*.9,7);g.closePath();g.fill()}},
 vault(g){g.lineWidth=2.6;g.beginPath();g.arc(0,0,6.2,0,7);g.stroke();for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.fillRect(-1.2,-10,2.4,8.6);g.restore()}g.beginPath();g.arc(0,0,2.9,0,7);g.fill()},
 barracks(g){for(const k of [-1,1]){g.save();g.rotate(k*.78);g.fillRect(-1.3,-5,2.6,14.5);g.fillRect(-4.8,-9.4,9.6,5);g.restore()}},
 yard(g){for(const [x,y,s] of [[-6.2,.8,.8],[6.2,.8,.8],[0,-1,1.1]]){g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.arc(0,-4.4,3.3,0,7);g.fill();g.beginPath();g.moveTo(-5,8);g.quadraticCurveTo(-5,.4,0,.4);g.quadraticCurveTo(5,.4,5,8);g.closePath();g.fill();g.restore()}},
 kennel(g){g.beginPath();g.ellipse(0,4,5,4.3,0,0,7);g.fill();for(const [x,y] of [[-7,-1],[-2.7,-5],[2.7,-5],[7,-1]]){g.beginPath();g.ellipse(x,y,2.1,2.9,x*.06,0,7);g.fill()}},
 garage(g){g.save();g.rotate(.78);g.fillRect(-1.9,-4,3.8,13.4);g.beginPath();g.arc(0,-5.4,5.2,0,7);g.fill();g.globalCompositeOperation='destination-out';g.fillRect(-1.9,-11.5,3.8,6.4);g.restore()}};
const SGC={gym:'#c8362f',dojo:'#2f62b5',office:'#e0a42a',study:'#8d3f86',vault:'#1f8a50',barracks:'#5b49a8',yard:'#a9682c',kennel:'#7a4a26',garage:'#4a5a78'};
// x,y = where the pole stands, z = foot of the pole by art level 1-6, h = pole length, r = size
const SGP={gym:[.5,.44,[.75,.84,.93,1.02,1.1,1.18],.26,.23],dojo:[.5,.5,[.95,1.05,1.12,1.2,1.28,1.36],.2,.23],office:[.5,.5,[1.1,1.24,1.5,1.7,1.9,2.05],.14,.23],study:[.6,.45,[.85,.92,1,1.08,1.15,1.22],.22,.23],
 vault:[.5,.5,[.7,.78,.86,.94,1.02,1.1],.2,.23],barracks:[.5,.5,[.85,.95,1.05,1.12,1.2,1.3],.24,.25],yard:[.25,.25,[.2,.2,.2,.2,.2,.2],1.05,.25],kennel:[.5,.4,[.42,.46,.5,.54,.58,.62],.22,.2],garage:[1,.5,[.6,.6,.6,.6,.6,.6],.35,.26]};
const SGT={};
function sgTile(t){if(SGT[t])return SGT[t];const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');g.setTransform(6.4,0,0,6.4,96,96);g.fillStyle=g.strokeStyle='#fff6e2';SGI[t](g);return SGT[t]=c}
// the first sign is house paint on an old board, nailed to a stick; level 2 is the real thing, chipped and faded
function sgRough(t,l,x,y,z,h,r,c){const old=arMix(c,'#7a6a56',l===1?.42:.22);kBody(()=>{const p=bzP(x,y,z+h),X=p[0],Y=p[1]-r*.75,a=(t.charCodeAt(1)%2?1:-1)*(l===1?.08:.04);bzPole(x,y,z,h,l===1?'#6b4c30':'#4a4a4e',.05);cx.save();cx.translate(X,Y);cx.rotate(a);
  if(l===1){cx.fillStyle='#8a663e';for(let i=0;i<3;i++){const w=r*(1.06+[.06,-.05,.02][i]);cx.fillRect(-w,-r+i*r*.68,w*2,r*.64)}cx.fillStyle=old;cx.beginPath();cx.arc(0,0,r*.86,0,7);cx.fill();cx.fillStyle='rgba(20,14,16,.5)';for(const q of [-.34,.34])cx.fillRect(-r*1.02,r*q-r*.03,r*2.04,r*.055)}
  else{cx.fillStyle='#c4b48e';cx.beginPath();cx.arc(0,0,r*1.1,0,7);cx.fill();cx.fillStyle=old;cx.beginPath();cx.arc(0,0,r*.94,0,7);cx.fill()}
  cx.globalAlpha=.93;cx.drawImage(sgTile(t),-r*.88,-r*.88,r*1.76,r*1.76);cx.globalAlpha=1;cx.fillStyle='rgba(110,58,28,.6)';for(const [u,v,q] of l===1?[[-.7,.5,.13],[.62,-.62,.1],[.5,.7,.12]]:[[-.72,.5,.1],[.66,-.55,.08]]){cx.beginPath();cx.arc(r*u,r*v,r*q,0,7);cx.fill()}cx.restore()})}
function arSign(t,l){const p0=SGP[t],L=kLv(l),x=p0[0],y=p0[1],z=p0[2][L-1],h=p0[3],r=p0[4]*tw*.8,c=SGC[t];if(l<=2)return sgRough(t,l,x,y,z,h*(l===1?.55:.8),r*(l===1?.72:.86),c);
 kBody(()=>{bzPole(x,y,z,h,'#38425e',.05);const p=bzP(x,y,z+h),X=p[0],Y=p[1]-r*.75,d=(k,f,ox0,oy0)=>{cx.fillStyle=f;cx.beginPath();cx.arc(X+(ox0||0),Y+(oy0||0),r*k,0,7);cx.fill()};
  d(1.12,arMix(c,'#0c1026',.6),tw*.035,tw*.014);d(1.12,L>=5?'#f0c869':'#f3e6c6');const g=cx.createLinearGradient(0,Y-r,0,Y+r);g.addColorStop(0,arMix(c,'#ffffff',.2));g.addColorStop(1,arMix(c,'#0c1026',.14));d(.95,g);
  cx.drawImage(sgTile(t),X-r*.98,Y-r*.98,r*1.96,r*1.96);kGl(X,Y,r*2,arMix(c,'#ffe0b0',.5),.16)})}
for(const t in SGP)if(ARP[t]){const f=ARP[t];ARP[t]=(l,o,v)=>{f(l,o,v);arSign(t,l)}}
