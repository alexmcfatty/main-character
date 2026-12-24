// ---------- the city background (painted once per zoom; panning just re-blits it) ----------
// 22-city.js: camera cache, palette, plaza, city, weather. 23-city-props.js: cars, trees, lamps, signs, live traffic.
let BGB=null,BGo={ox:0,oy:0,tw:1,q:1,w:0,h:0},BGFX={neon:[],red:[],steam:[],shim:[],trees:[]};
function paintBg(){const v=CAM.view,canPan=N*tw>v.r-v.l+2||N*th+tw*.8>v.b-v.t+2,M=canPan?Math.round(Math.max(W,H)*.32):Math.round(tw*1.5),bw=W+2*M,bh=H+2*M,q=Math.min(DPR,W*H>700000?1.5:2);
 if(!BGB)BGB=document.createElement('canvas');BGB.width=Math.ceil(bw*q);BGB.height=Math.ceil(bh*q);const g=BGB.getContext('2d');g.setTransform(q,0,0,q,0,0);
 const keep=[cx,ox,oy];cx=g;ox+=M;oy+=M;BGFX={neon:[],red:[],steam:[],shim:[],trees:[]};{const S=strScene();CT_M=S.M}CT=LT()?CT_DAY:CT_NIGHT;CT_DIM=ctDim();ctSprClear();CT_SGN.length=0;
 try{arCity(g,bw,bh);if(CT_DIM<.99){g.fillStyle=`rgba(0,0,0,${1-CT_DIM})`;g.fillRect(0,0,bw,bh)}arProj(g,bh)}catch(e){console.warn('city paint',e)}finally{BGo={ox,oy,tw,q,w:bw,h:bh};cx=keep[0];ox=keep[1];oy=keep[2]}
 grPaint();CAM.dirty=false;bgBlit()}
function bgBlit(){if(!BGB)return;const q=BGo.q;if(!bg||bg.width!==Math.ceil(W*q)||bg.height!==Math.ceil(H*q)){bg=bg||document.createElement('canvas');bg.width=Math.ceil(W*q);bg.height=Math.ceil(H*q)}
 const g=bg.getContext('2d'),lt=LT();g.setTransform(q,0,0,q,0,0);g.fillStyle=lt?'#cbd9e3':'#0f1526';g.fillRect(0,0,W,H);const k=tw/BGo.tw,dx=ox-BGo.ox*k,dy=oy-BGo.oy*k;
 g.drawImage(BGB,dx,dy,BGo.w*k,BGo.h*k);if(GR.c&&GR.w){const u=tw/GR.tw;g.drawImage(GR.c,0,0,GR.pw,GR.ph,ox+(GR.x-GR.ox)*u,oy+(GR.y-GR.oy)*u,GR.w*u,GR.h2*u)}
 if(CT_M>=10&&!lt){const dg=g.createLinearGradient(0,0,0,H*.42);dg.addColorStop(0,'rgba(150,72,34,.42)');dg.addColorStop(.45,'rgba(90,40,50,.16)');dg.addColorStop(1,'rgba(60,30,60,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=dg;g.fillRect(0,0,W,H);g.restore()}
 CAM.dirty=Math.abs(k-1)>.001||dx>.5||dy>.5||dx+BGo.w*k<W-.5||dy+BGo.h*k<H-.5;
 // grade: a cool key light from the upper left and a soft vignette that never reaches the middle
 const mg=g.createRadialGradient(W*.12,-H*.15,0,W*.12,-H*.15,Math.max(W,H)*.75);mg.addColorStop(0,lt?'rgba(255,255,255,.14)':'rgba(150,180,235,.09)');mg.addColorStop(1,'rgba(176,190,206,0)');g.fillStyle=mg;g.fillRect(0,0,W,H);
 const vg=g.createRadialGradient(W/2,H*.52,Math.min(W,H)*.6,W/2,H*.52,Math.max(W,H)*.74);vg.addColorStop(0,'rgba(8,10,13,0)');vg.addColorStop(1,lt?'rgba(60,66,74,.10)':'rgba(8,11,24,.40)');g.fillStyle=vg;g.fillRect(0,0,W,H)}
// City restoration (Economy G.proj): each restored district adds one very faint warm beam behind the block
function arProj(g,bh){const n=Math.min(32,(typeof G!=='undefined'&&G.proj)|0),lt=LT();for(let i=0;i<n;i++){const j=Math.floor(i/2)%4,e=i%2===0,
  x=e?-6.5-9*j:1.5+((i*5+3)%15),y=e?1.5+((i*7+2)%15):-6.5-9*j,p=P(x,y),top=Math.max(-bh*.2,p[1]-tw*(9+(i%3)*2)),w=tw*.28,c=lt?'150,122,66':'224,183,117';
  const lg=g.createLinearGradient(0,p[1],0,top);lg.addColorStop(0,`rgba(${c},${lt?.12:.075})`);lg.addColorStop(1,`rgba(${c},0)`);g.fillStyle=lg;
  g.beginPath();g.moveTo(p[0]-w*.25,p[1]);g.lineTo(p[0]+w*.25,p[1]);g.lineTo(p[0]+w*(1.2+(i%2)*.5),top);g.lineTo(p[0]-w*(1.2-(i%2)*.3),top);g.closePath();g.fill();
  const rg=g.createRadialGradient(p[0],p[1],0,p[0],p[1],tw*.6);rg.addColorStop(0,'rgba(224,183,117,.14)');rg.addColorStop(1,'rgba(224,183,117,0)');g.fillStyle=rg;g.fillRect(p[0]-tw*.6,p[1]-tw*.6,tw*1.2,tw*1.2)}}
const bgS=(x,y)=>{const k=tw/BGo.tw;return [ox+(x-BGo.ox)*k,oy+(y-BGo.oy)*k]};

// ---------- palette: one table for the night, one for the day ----------
const CT_NIGHT={day:0,sky:['#1b2540','#151d33','#0f1526'],haze:'#1c2740',road:['#141a28','#171e2e'],line:'rgba(214,176,98,.34)',zeb:'rgba(180,190,210,.18)',
 water:['#12304a','#0b1e33'],quay:'#2f3447',quayL:'#2a2e40',quayR:'#1d2131',lot:'#1f2a35',lotIn:'#1d2f2a',kerbL:'#56607a',kerbR:'#333c54',
 walk:'#394154',walkLn:'rgba(10,14,26,.30)',tile:'#434b5d',seam:'rgba(18,24,42,.34)',brass:'214,176,98',
 mats:[{t:'#3b3340',l:'#5a3a35',r:'#351f22',pat:'brick'},{t:'#3e4152',l:'#5a5046',r:'#332d2c',pat:'stone'},{t:'#333c52',l:'#3d4760',r:'#232a3d',pat:'conc'},{t:'#2a3954',l:'#304363',r:'#1b2740',pat:'gran'},{t:'#263650',l:'#2b3e5e',r:'#18233a',pat:0}],
 pane:'rgba(10,15,28,.5)',lit:.17,leaf:['#1c3a2e','#2a5340','#3b6d50'],trunk:'#33281f'};
const CT_DAY={day:1,sky:['#bcd4e6','#cadcea','#d8e4ec'],haze:'#cbd9e3',road:['#7f8794','#7a828f'],line:'rgba(255,255,255,.34)',zeb:'rgba(255,255,255,.30)',
 water:['#6f9fbd','#5a8bab'],quay:'#c4b9a4',quayL:'#a99f8c',quayR:'#8f8676',lot:'#a9b79a',lotIn:'#93ab82',kerbL:'#d6cfc0',kerbR:'#a8a192',
 walk:'#c6bda9',walkLn:'rgba(80,70,54,.15)',tile:'#d3cab7',seam:'rgba(96,84,64,.20)',brass:'150,120,62',
 mats:[{t:'#a99a90',l:'#b9826c',r:'#8d5d4c',pat:'brick'},{t:'#c9bda4',l:'#d0bd98',r:'#a3916f',pat:'stone'},{t:'#b3bcc4',l:'#bcc6ce',r:'#929da7',pat:'conc'},{t:'#98a9ba',l:'#9fb3c6',r:'#788ca0',pat:'gran'},{t:'#c6c3ba',l:'#d2cdc0',r:'#a8a394',pat:0}],
 pane:'rgba(82,92,102,.42)',lit:0,leaf:['#4d7a50','#619162','#7aa876'],trunk:'#6e5a45'};
let CT=CT_NIGHT,CT_DIM=1,CT_M=1; // CT_M: Manor level of the base on screen; the whole district follows it
// light mode lifts the whole canvas with a CSS filter (made for the night art); the day city cancels that out so it lands on its true colours
function ctDim(){if(!LT())return 1;try{const f=getComputedStyle($('cv')).filter||'',v=k=>{const m=f.match(new RegExp(k+'\\(([\\d.]+)'));return m?+m[1]:1};return Math.min(1,1/(v('brightness')*v('contrast')))}catch(e){return 1}}
const ctHz=(c,h)=>h>0?arMix(c,CT.haze,h):c;
const ctClamp=(v,a,b)=>v<a?a:v>b?b:v;
const ctHaze=d=>ctClamp((1-Math.exp(-Math.max(0,d-2)/12))*.9,0,.88); // how much a thing d cells behind the block fades into the haze

// city layout: the player's block [0,N) with a sidewalk, roads 2 wide, city blocks 7 wide behind, a quay and the harbour in front
function arIv(lo,hi){const out=[{a:-1,b:N+1,k:'c'},{a:N+3,b:N+4,k:'q'}];for(let j=0;j<4;j++){const b=-3-9*j;out.push({a:b-7,b,k:'k',j})}return out.filter(i=>i.b>lo&&i.a<hi)}
function arCity(g,bw,bh){const r=rng(4242),K=Math.max(2,th*.24),cs=[inv(0,0),inv(bw,0),inv(0,bh+tw*6),inv(bw,bh+tw*6)],day=CT.day;
 const X0=Math.max(-31,Math.floor(Math.min(...cs.map(c=>c.x)))-2),X1=Math.ceil(Math.max(...cs.map(c=>c.x)))+2,Y0=Math.max(-31,Math.floor(Math.min(...cs.map(c=>c.y)))-2),Y1=Math.ceil(Math.max(...cs.map(c=>c.y)))+2;
 const sky=g.createLinearGradient(0,0,0,bh);CT.sky.forEach((c,i)=>sky.addColorStop(i/2,c));g.fillStyle=sky;g.fillRect(0,0,bw,bh);
 const RX=[X0,Math.min(X1,N+4)],RY=[Y0,Math.min(Y1,N+4)];
 // asphalt (one sheet, a kerb lower than the blocks)
 {const a=Pz(RX[0],RY[0],-K),b=Pz(RX[1],RY[0],-K),c=Pz(RX[1],RY[1],-K),d=Pz(RX[0],RY[1],-K),ag=g.createLinearGradient(0,a[1],0,c[1]);ag.addColorStop(0,CT.road[0]);ag.addColorStop(1,CT.road[1]);poly([a,b,c,d],ag)}
 ctWater(g,r,X0,X1,Y0,Y1,K);
 const xs=arIv(X0,X1),ys=arIv(Y0,Y1),blds=[],lamps=[],DM=-31;
 ctRoads(g,r,X0,X1,Y0,Y1,RX,RY,DM,K);
 // blocks
 xs.forEach(X=>ys.forEach(Y=>{if(X.k==='c'&&Y.k==='c')return;if(X.k==='q'||Y.k==='q'){if(X.k==='k'&&X.b<DM||Y.k==='k'&&Y.b<DM)return;arBlockGround(X.a,Y.a,X.b-X.a,Y.b-Y.a,K,true);
   if(X.k==='q'&&Y.k!=='q'){for(let y=Math.ceil(Y.a)+1;y<Y.b;y+=8)lamps.push([N+3.6,y+.5,1])}if(Y.k==='q'&&X.k!=='q'){for(let x=Math.ceil(X.a)+1;x<X.b;x+=8)lamps.push([x+.5,N+3.6,1])}return}
  if(X.a<DM||Y.a<DM)return;arBlockGround(X.a,Y.a,X.b-X.a,Y.b-Y.a,K,false);
  const land=X.k==='k'&&Y.k==='k'&&X.j===0&&Y.j===0;if(land)blds.push({land:1,x:X.a+1.6,y:Y.a+1.6,w:3.8,d:3.8,h:0});
  arLots(X.a+.55,Y.a+.55,X.b-X.a-1.1,Y.b-Y.a-1.1,r,blds,land)}));
 // each lot comes back to life at its own Manor level: the street next door first, the far skyline last
 blds.forEach(b=>{const d=Math.max(0,-(b.x+b.w),-(b.y+b.d)),q=rng((b.seed|0)+5)();b.dev=b.land?1:d<4?1+Math.floor(q*4.99):d<9?3+Math.floor(q*4.99):5+Math.floor(q*4.99);if(!b.land&&d<4&&b.st===0&&b.w>1.3&&b.d>1.3)b.ter=1});
 // ground mist away from the block, laid before the buildings so their feet sink into it
 {const c=P(N/2,N/2),r0=(N*.72+3)*tw*.7071,r1=(N*.72+24)*tw*.7071;g.save();poly([Pz(X0-20,Y0-20,0),Pz(N+4,Y0-20,0),Pz(N+4,N+4,0),Pz(X0-20,N+4,0)]);g.clip();g.translate(c[0],c[1]);g.scale(1,.5);const fg=g.createRadialGradient(0,0,r0,0,0,r1);fg.addColorStop(0,arRGBA(CT.haze,0));fg.addColorStop(.5,arRGBA(CT.haze,.42));fg.addColorStop(1,arRGBA(CT.haze,.92));g.fillStyle=fg;g.fillRect(-r1*3,-r1*3,r1*6,r1*6);g.restore()}
 arBoard(K,r,lamps);
 // city buildings, back to front
 blds.sort((a,b)=>(a.x+a.w/2+a.y+a.d/2)-(b.x+b.w/2+b.y+b.d/2)).forEach(b=>{if(b.land)arLandmark(b);else if(CT_M<b.dev)ctUndone(b);else if(b.park)ctPark(b);else if(b.ter)ctTerrace(b);else arCB(b)});
 // a few trees and lamps
 ctFurniture();const live=lamps.filter((l,i)=>l[2]?CT_M>=4||i%3===0:CT_M>=2||i%2===0);live.forEach(l=>arLamp(l[0],l[1]));
 if(!day){g.save();g.globalCompositeOperation='lighter';live.forEach(([x,y,q])=>{const p=P(x,y);ctPool(p[0],p[1],tw*1.7,'#ffc777',.30);if(q)BGFX.shim.push([p[0],p[1]+tw*.95])});g.restore()}}
// a flat pool of light on the ground
function ctPool(x,y,rr,c,a){cx.save();cx.translate(x,y);cx.scale(1,.5);const h=arHex(c),g=cx.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,`rgba(${h},${a})`);g.addColorStop(.35,`rgba(${h},${a*.5})`);g.addColorStop(.7,`rgba(${h},${a*.14})`);g.addColorStop(1,`rgba(${h},0)`);cx.fillStyle=g;cx.fillRect(-rr,-rr,rr*2,rr*2);cx.restore()}

// ---------- water, roads, block ground ----------
function ctWater(g,r,X0,X1,Y0,Y1,K){if(!(X1>N+4||Y1>N+4))return;const WZ=-K*3.2,A=N+4;
 const gy=P(N+4,0)[1],gz=P(N+4,N+4)[1]+tw*3;const fill=p=>{const gg=g.createLinearGradient(0,gy,0,gz);gg.addColorStop(0,CT.water[0]);gg.addColorStop(1,CT.water[1]);poly(p,gg)};
 if(X1>A)fill([Pz(A,Y0,WZ),Pz(X1,Y0,WZ),Pz(X1,Y1,WZ),Pz(A,Y1,WZ)]);
 if(Y1>A)fill([Pz(X0,A,WZ),Pz(A,A,WZ),Pz(A,Y1,WZ),Pz(X0,Y1,WZ)]);
 // ripples: short level dashes, brighter in a moon path on the left
 const mx=ox-tw*N*.32;for(let i=0;i<500;i++){const wx=X0+r()*(X1-X0),wy=Y0+r()*(Y1-Y0);if(wx<A+.3&&wy<A+.3)continue;const p=Pz(wx,wy,WZ),near=Math.max(0,1-Math.abs(p[0]-mx)/(tw*3.2)),l=tw*(.14+r()*.5);
  g.fillStyle=CT.day?`rgba(255,255,255,${.08+.14*near*r()})`:`rgba(160,172,186,${.03+.12*near*r()})`;g.fillRect(p[0]-l/2,p[1],l,Math.max(1,tw*.022))}
 // quay walls
 arFace(P(A,A),P(A,Math.max(Y0,-40)),-K*3.2,K*3.2,CT.quayR,0);arFace(P(Math.max(X0,-40),A),P(A,A),-K*3.2,K*3.2,CT.quayL,0);
}
function ctRoads(g,r,X0,X1,Y0,Y1,RX,RY,DM,K){const roads=[-3,N+1,-12,-21,-30],isRoad=a=>roads.some(p=>a>=p&&a<p+2),isQW=a=>a>=N+3,z=-K,day=CT.day;
 const seg=(ax,ay,bx,by)=>{const a=Pz(ax,ay,z),b=Pz(bx,by,z);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])};
 // worn tyre tracks and patches, 
 g.lineWidth=tw*.11;g.strokeStyle=day?'rgba(40,44,52,.10)':'rgba(6,9,18,.26)';g.beginPath();roads.slice(0,2).forEach(p=>[.42,.78,1.22,1.58].forEach(o=>{seg(p+o,Math.max(Y0,-40),p+o,RY[1]);seg(Math.max(X0,-40),p+o,RX[1],p+o)}));g.stroke();
 // lane lines: a dashed centre, solid edges beside the player's block
 g.lineWidth=Math.max(1,tw*.045);g.strokeStyle=CT.line;g.beginPath();roads.forEach(p=>{const c=p+1;
  if(c>=X0-1&&c<=X1+1)for(let y=Math.max(Y0,DM);y<RY[1];y++)if(!isRoad(y)&&!isQW(y))seg(c,y+.15,c,y+.65);
  if(c>=Y0-1&&c<=Y1+1)for(let x=Math.max(X0,DM);x<RX[1];x++)if(!isRoad(x)&&!isQW(x))seg(x+.15,c,x+.65,c)});g.stroke();
 g.lineWidth=Math.max(1,tw*.025);g.strokeStyle=day?'rgba(255,255,255,.45)':'rgba(214,222,238,.17)';g.beginPath();[-1.14,N+1.14].forEach(c=>{seg(c,-1,c,N+1);seg(-1,c,N+1,c)});g.stroke();
 // crossings at every corner of the player's block
 const Z=CT.zeb,q=(a,b,c,d)=>poly([Pz(a,b,z),Pz(c,b,z),Pz(c,d,z),Pz(a,d,z)],Z);
 [-3,N+1].forEach(p=>{for(let i=0;i<7;i++){const u=p+.1+i*.27;[-.95,N+.2].forEach(v=>{q(u,v,u+.15,v+.75);q(v,u,v+.75,u+.15)})}});
 // tram tracks along the back street once the trams run again
 if(CT_M>=5){g.lineWidth=Math.max(1,tw*.03);g.strokeStyle=day?'rgba(60,66,76,.5)':'rgba(150,166,196,.26)';g.beginPath();[-1.28,-1.72].forEach(c=>seg(Math.max(X0,DM),c,RX[1],c));g.stroke()}
 // manholes and steam vents
 const hole=(x,y,vent)=>{const p=Pz(x,y,z);g.fillStyle=day?'rgba(50,54,62,.7)':'rgba(6,8,14,.75)';g.beginPath();g.ellipse(p[0],p[1],tw*.2,th*.2,0,0,7);g.fill();g.strokeStyle=day?'rgba(220,224,230,.5)':'rgba(150,164,190,.4)';g.lineWidth=1;g.beginPath();g.ellipse(p[0],p[1],tw*.17,th*.17,0,0,7);g.stroke();
  for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(p[0]+i*tw*.05-tw*.05,p[1]-th*.05);g.lineTo(p[0]+i*tw*.05+tw*.05,p[1]+th*.05);g.stroke()}if(vent)BGFX.steam.push([p[0],p[1]])};
 hole(-2,N*.3,true);hole(N*.62,-2,true);hole(N+2,N*.55,false);
 // parked cars along the kerbs
 const pc=day?['#9ea2a6','#7f858b','#6d7278']:['#2b3038','#23272d','#30343a'];
 [[-1.47,N*.21,1,0],[-1.47,N*.7,1,1],[N*.42,-1.47,0,2],[N+2.5,N*.6,1,1]].forEach(([x,y,al,c])=>ctCar(x,y,!!al,pc[c],z,0))}
function arBlockGround(x,y,w,d,K,quay){const h=quay?0:ctHaze(Math.max(-(x+w),-(y+d)))*.8,a=P(x,y),b=P(x+w,y),c=P(x+w,y+d),dd=P(x,y+d);poly([a,b,c,dd],quay?CT.quay:ctHz(CT.lot,h));
 arFace(dd,c,-K,K,ctHz(quay?CT.quayL:CT.kerbL,h),0);arFace(c,b,-K,K,ctHz(quay?CT.quayR:CT.kerbR,h),0);arLn([dd,c,b],CT.day?'rgba(255,255,255,.4)':'rgba(190,210,245,.22)',1);
 if(!quay&&w>1.2&&d>1.2)poly([Pz(x+.5,y+.5,0),Pz(x+w-.5,y+.5,0),Pz(x+w-.5,y+d-.5,0),Pz(x+.5,y+d-.5,0)],ctHz(CT.lotIn,h));
 cx.strokeStyle=CT.walkLn;cx.lineWidth=1;cx.beginPath();const L=(p,q)=>{cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1])};
 if(quay)for(let i=1;i<Math.max(w,d);i++)w>d?L(P(x+i,y),P(x+i,y+d)):L(P(x,y+i),P(x+w,y+i));
 else{for(let i=1;i<w;i++)L(P(x+i,y+d-.5),P(x+i,y+d));for(let i=1;i<d;i++)L(P(x+w-.5,y+i),P(x+w,y+i))}cx.stroke()}
function arLots(x,y,w,d,r,out,small){const split=(x,y,w,d,n)=>{if(n>5||(w<3.5&&d<3.5&&(n>0||r()<.5))){const b={x:x+.08,y:y+.08,w:w-.16,d:d-.16,seed:r()*1e6|0,st:(r()*5)|0,hr:r()};if(w>1.6&&d>1.6&&r()<.05)b.park=1;out.push(b);return}
  if(w>=d){const k=w*(.38+r()*.24);split(x,y,k,d,n+1);split(x+k,y,w-k,d,n+1)}else{const k=d*(.38+r()*.24);split(x,y,w,k,n+1);split(x,y+k,w,d-k,n+1)}};
 if(small){const k=w*.22;out.push({x:x+.1,y:y+.1,w:k-.2,d:d-.2,seed:r()*1e6|0,st:0,hr:.2,small});out.push({x:x+w-k+.1,y:y+.1,w:k-.2,d:d-.2,seed:r()*1e6|0,st:2,hr:.3,small});return}split(x,y,w,d,0)}

// ---------- city buildings ----------
// window layouts by style: columns per cell, pane width, pane height, floor height (tw)
const CT_WIN=[{c:2.5,w:.42,h:.5,f:.2},{c:2.1,w:.4,h:.62,f:.24},{c:1.6,w:.62,h:.42,f:.19},{c:3.2,w:.7,h:.8,f:.17},{c:1.9,w:.34,h:.9,f:.26}];
function ctWindows(L,len,h,z0,b,r,hz,dim){const CTL=CT.lit*(.35+.13*CT_M+(CT_M>=8?.3*(CT_M-7):0));const S=CT_WIN[b.st],floor=tw*S.f,rows=Math.floor((h-z0-tw*.08)/floor),cols=Math.max(1,Math.round(len*S.c));if(rows<1)return;
 const cw=S.w/cols,on=CTL*(.45+r()*.9),lit=[],far=hz>.5;if(!far){cx.fillStyle=CT.pane;cx.beginPath()}
 for(let j=0;j<rows;j++){const va=(z0+j*floor+floor*(1-S.h)*.5)/h,vb=va+floor*S.h/h,fl=CT.lit&&r()<.03?.5:on;for(let i=0;i<cols;i++){const uc=(i+.5)/cols;if(r()<fl){lit.push([uc,va,vb,r()]);continue}if(far)continue;
   const a=L(uc-cw/2,va),q=L(uc+cw/2,va),c=L(uc+cw/2,vb),d=L(uc-cw/2,vb);cx.moveTo(a[0],a[1]);cx.lineTo(q[0],q[1]);cx.lineTo(c[0],c[1]);cx.lineTo(d[0],d[1]);cx.closePath()}}
 if(!far)cx.fill();
 if(CT.day&&!far){cx.save();cx.globalAlpha=.12*(1-hz);poly([L(.1,.1),L(.28,.1),L(.6,1),L(.42,1)],'rgba(255,255,255,.55)');cx.restore()}
 lit.forEach(([uc,va,vb,q])=>{const c=q>.6?'#c9a468':'#b08d58';arQ(L,uc-cw/2,uc+cw/2,va,vb,ctHz(dim?arSh(c,-.18):c,hz*.62))});
 if(!CT.day&&!far&&lit.length){cx.save();cx.globalCompositeOperation='lighter';lit.forEach(([uc,va,vb])=>{const e=(vb-va)*.4;arQ(L,uc-cw*.95,uc+cw*.95,va-e,vb+e,'rgba(224,183,117,.035)')});cx.restore()}}
// shopfronts along the street: lit glass, an awning, light on the pavement
// street level: dark glass between piers, a doorway lit here and there
const CT_AWN=['#8a4238','#3d7d68','#a87a3c','#3f659a'],ctSeed=p=>Math.abs(Math.round(p[0]*3+p[1]*7)),ctOff=(p,dim)=>[p[0]+(dim?1:-1)*tw*.05,p[1]+tw*.03];
function ctShops(L,p0,p1,len,h,r,hz,dim){const vh=Math.min(.7,tw*.27/h),n=Math.max(1,Math.round(len*.9));
 for(let i=0;i<n;i++){const u0=(i+.1)/n,u1=(i+.9)/n,open=!CT.day&&r()<.1+.05*CT_M,c=CT.day?'#7d868e':open?'#c9a468':'#14171c';arQ(L,u0,u1,.02*vh,vh*.74,ctHz(dim?arSh(c,-.15):c,hz*.5));const m=(u0+u1)/2;arLn([L(m,0),L(m,vh*.74)],'rgba(12,14,18,.5)',Math.max(.6,tw*.012));
  if((open||CT.day)&&vh*h>4){const ac=CT_AWN[(ctSeed(p0)+i)%CT_AWN.length];poly([L(u0-.02,vh*.98),L(u1+.02,vh*.98),ctOff(L(u1+.02,vh*.72),dim),ctOff(L(u0-.02,vh*.72),dim)],ctHz(CT.day?arSh(ac,.12):arSh(ac,dim?-.35:-.15),hz*.5))}
  if(open){const q=L(m,0);cx.save();cx.globalCompositeOperation='lighter';ctPool(q[0]+(dim?1:-1)*tw*.16,q[1]+tw*.1,tw*.4,'#e0b775',.09*(1-hz));cx.restore()}}}
function arCB(b){const dist=Math.max(0,-(b.x+b.w),-(b.y+b.d)),r=rng(b.seed),hz=ctHaze(dist),m0=CT.mats[b.st],near=dist<4.5,s=CT_WIN[b.st];
 let h=tw*(near?.75+b.hr*1.05:dist<9?1.2+b.hr*1.6:1.7+b.hr*2.8+Math.min(1.6,dist*.05));if(b.small)h=tw*(.6+b.hr*.6);
 const m={t:ctHz(m0.t,hz),l:ctHz(m0.l,hz),r:ctHz(m0.r,hz),pat:m0.pat},k=arBox(b.x,b.y,b.w,b.d,0,h,m,{pat:dist<6&&tw>26&&!CT.day&&b.st?m.pat:0,seed:b.seed});
 // parapet and roof deck
 arInset(b.x,b.y,b.w,b.d,h,.07,ctHz(arSh(m0.t,-.2),hz));if(dist<8)arInset(b.x,b.y,b.w,b.d,h-tw*.02,.12,ctHz(arSh(m0.t,-.08),hz));
 const front=near&&h>tw*.6,z0=front?tw*.36:tw*.1;
 ctWindows(k.lf,b.w,h,z0,b,r,hz,0);ctWindows(k.rf,b.d,h,z0,b,r,hz,1);
 if(front){arQ(k.lf,0,1,tw*.3/h,tw*.335/h,ctHz(arSh(m0.l,.2),hz));arQ(k.rf,0,1,tw*.3/h,tw*.335/h,ctHz(arSh(m0.r,.2),hz));ctShops(k.lf,k.D,k.C,b.w,h,r,hz,0);ctShops(k.rf,k.C,k.B,b.d,h,r,hz,1)}
 // mist rising from the street behind the front row
 if(dist>5){const mh=Math.min(h,tw*1.5),y0=k.C[1],mg=cx.createLinearGradient(0,y0,0,y0-mh-tw*.4);mg.addColorStop(0,arRGBA(CT.haze,.75*hz+.12));mg.addColorStop(1,arRGBA(CT.haze,0));poly([k.D,k.C,k.B,up(k.B,mh),up(k.C,mh),up(k.D,mh)],mg)}
 ctRoof(b,r,h,hz,dist,m,m0,near);ctSigns(b,k,r,h,hz,dist)}
function ctRoof(b,r,Z,hz,dist,m,m0,near){const cxg=b.x+b.w/2,cyg=b.y+b.d/2,C=c=>ctHz(c,hz),day=CT.day;let topZ=Z;
 // a set-back on the tall ones, plant boxes on the rest
 if(Z>tw*1.9&&b.st!==0&&b.w>1.2&&b.d>1.2){const h2=Z*(.12+r()*.14);const k2=arBox(b.x+b.w*.18,b.y+b.d*.18,b.w*.64,b.d*.64,Z,h2,m,{pat:0});ctWindows(k2.lf,b.w*.64,h2,tw*.04,b,r,hz,0);ctWindows(k2.rf,b.d*.64,h2,tw*.04,b,r,hz,1);topZ=Z+h2}
 else if(dist<10&&r()<.6){const ax=b.x+.2+r()*Math.max(.1,b.w-.8),ay=b.y+.2+r()*Math.max(.1,b.d-.7);arBox(ax,ay,.36,.28,Z,tw*.1,{t:C(arSh(m0.t,.05)),l:C(arSh(m0.l,.03)),r:C(m0.r),pat:0},{rim:false})}
 if(Z>tw*2.4&&r()<.25){const p=Pz(cxg,cyg,topZ);cx.strokeStyle=C(day?'#8b9095':'#3d444f');cx.lineWidth=Math.max(1,tw*.018);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0],p[1]-tw*.45);cx.stroke();if(!day&&BGFX.red.length<3)BGFX.red.push([p[0],p[1]-tw*.45])}}
// the one taller neighbour: a plain stone block with two set-backs
function arLandmark(b){const m={...CT.mats[1],pat:'stone'},r=rng(77),q={st:1};[[0,1.1],[.7,1.5],[1.25,1.1]].reduce((z,[i,h])=>{const H1=tw*h,w=b.w-2*i,k=arBox(b.x+i,b.y+i,w,w,z,H1,m,{pat:0});ctWindows(k.lf,w,H1,tw*.1,q,r,.12,0);ctWindows(k.rf,w,H1,tw*.1,q,r,.12,1);return z+H1},0)}
// ---------- the player's block: sidewalk, kerb and plaza ----------
function arBoard(K,r,lamps){const n=N,day=CT.day,seg=(a,b)=>{cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])};
 // soft contact shadow so the block sits on the road
 cx.save();cx.lineJoin='round';for(let i=3;i>0;i--){cx.strokeStyle=`rgba(4,6,9,${(day?.03:.09)*i})`;cx.lineWidth=tw*.14*(4-i);poly([Pz(-1,-1,-K),Pz(n+1,-1,-K),Pz(n+1,n+1,-K),Pz(-1,n+1,-K)]);cx.stroke()}cx.restore();
 poly([P(-1,-1),P(n+1,-1),P(n+1,n+1),P(-1,n+1)],CT.walk);arFace(P(-1,n+1),P(n+1,n+1),-K,K,CT.kerbL,0);arFace(P(n+1,n+1),P(n+1,-1),-K,K,CT.kerbR,0);
 cx.strokeStyle=CT.walkLn;cx.lineWidth=1;cx.beginPath();for(let i=-1;i<=n+1;i++){seg(P(i,-1),P(i,0));seg(P(i,n),P(i,n+1));seg(P(-1,i),P(0,i));seg(P(n,i),P(n+1,i))}cx.stroke();
 arLn([P(-1,n+1),P(n+1,n+1),P(n+1,-1)],day?'rgba(255,255,255,.5)':'rgba(154,160,168,.28)',Math.max(.8,tw*.018));
 // the ground inside the block (plot, streets, vacant land) is its own layer: see grPaint in this file
 poly([P(0,0),P(n,0),P(n,n),P(0,n)],CT.tile);
 for(let i=3;i<=n;i+=8)lamps.push([i,-.6,0],[-.6,i,0]);}

// ---------- the ground inside the block: plot, streets, pads, lawns and the vacant land you haven't claimed ----------
// Painted flat in grid units with repeating textures into its own canvas (GR). Repainted only when the base, the Manor, the theme
// or the zoom changes (grCheck, called once a frame, compares a cheap hash).
const PLOT_FB=[26,28,30,32,34,36,38,40,42,44];
function strPlot(M){M=Math.max(1,Math.min(10,M|0||1));if(typeof plotOf==='function'){const p=plotOf(M);if(p&&p.n)return p}const n=PLOT_FB[M-1]/2,a=(N-n)/2;return {n,a,b:a+n}}
// what is on screen: your base, or the base being raided
function strScene(){const b=typeof BATTLE!=='undefined'&&BATTLE&&!BATTLE.sim?BATTLE:typeof fxStage==='function'?fxStage():null,M=Math.max(1,Math.min(10,(b?b.e&&b.e.tl:thL())|0||1));
 return {b,M,p:b&&b.plot&&b.plot.n?b.plot:strPlot(M),list:b?b.b:G.b}}
const GR={c:null,h:0,wait:0,ox:0,oy:0,tw:1,x:0,y:0,w:0,h2:0,pw:0,ph:0,net:null,M:1,p:null};
function grHash(S){let h=(S.M*31+(LT()?7:3)+(S.b?1000:0))|0;for(const o of S.list){const t=o.t;h=(Math.imul(h,31)+t.charCodeAt(0)*7+t.charCodeAt(1)*13+t.length+o.x*2+o.y*176)|0}return h}
function grCheck(dt){if(CAM.busy||SEL&&SEL.moving||typeof EDIT!=='undefined'&&EDIT&&EDIT.drag)return;const S=strScene(),h=grHash(S);if(h===GR.h){GR.wait=0;return}
 if(S.M!==CT_M){paintBg();return}GR.wait+=dt;if(GR.wait<.25&&GR.net)return;GR.wait=0;grPaint(S,h);bgBlit()}

// ground colours by Manor level (1-2, 3-4, 5-6, 7-8, 9-10): b = plot, p = streets, k = street edge, pad = under buildings
const GC_NIGHT=[{b:'#3d3f47',p:'#62553f',k:'#2c2b2d',pad:'#4b4a4d',bt:'asph',pt:'dirt'},{b:'#40444f',p:'#6d4f43',k:'#7f6a55',pad:'#4f525c',bt:'asph',pt:'brick'},{b:'#434856',p:'#74664f',k:'#94835f',pad:'#565a66',bt:'pave',pt:'cobble'},
 {b:'#48505f',p:'#8a7b61',k:'#b3a383',pad:'#5d6472',bt:'slab',pt:'slab'},{b:'#545868',p:'#8f8069',k:'#c79a4b',pad:'#6a6a74',bt:'fine',pt:'fine'}];
const GC_DAY=[{b:'#a8a59d',p:'#b89c74',k:'#8d8679',pad:'#b9b5aa',bt:'asph',pt:'dirt'},{b:'#b1afa8',p:'#b98a72',k:'#d3c4a6',pad:'#c2bfb6',bt:'asph',pt:'brick'},{b:'#bdb7a7',p:'#cfb88c',k:'#e6dabb',pad:'#cdc7b8',bt:'pave',pt:'cobble'},
 {b:'#c5c1b7',p:'#d9c9a4',k:'#efe5cb',pad:'#d6d2c7',bt:'slab',pt:'slab'},{b:'#d2cab8',p:'#e6d8b7',k:'#a9833f',pad:'#e0d9c8',bt:'fine',pt:'fine'}];
// Manor 1 is a bare dirt lot, Manor 2 a broken old car park
const GC_LOT={n:[{b:'#4a3c2e',p:'#5e4b36',k:'#2c2620',pad:'#41352a',bt:'waste',pt:'dirt'},{b:'#40392f',p:'#64533c',k:'#2f2a24',pad:'#464038',bt:'asph',pt:'dirt'}],d:[{b:'#a88d66',p:'#bd9f72',k:'#7d6a4d',pad:'#97805d',bt:'waste',pt:'dirt'},{b:'#a59b88',p:'#b89c74',k:'#857a68',pad:'#a89c88',bt:'asph',pt:'dirt'}]};
const grCol=M=>M<=2?GC_LOT[CT.day?'d':'n'][M-1]:(CT.day?GC_DAY:GC_NIGHT)[Math.min(4,(M-1)>>1)];
// a 4 x 4 unit texture seen from straight above, 64 px to the unit
const GTX={};
function grTex(kind,col){const key=kind+col;if(GTX[key])return GTX[key];const c=document.createElement('canvas'),S=256,g=c.getContext('2d');c.width=c.height=S;const r=rng(kind.length*97+kind.charCodeAt(0)*7);g.fillStyle=col;g.fillRect(0,0,S,S);
 const day=CT.day,dk=a=>`rgba(${day?'70,56,36':'8,10,20'},${a})`,lt=a=>`rgba(255,244,222,${a})`,wrap=(x,y,w,h,f)=>{g.fillStyle=f;for(const X of [x,x-S])for(const Y of [y,y-S])if(X+w>0&&Y+h>0)g.fillRect(X,Y,w,h)},
  blot=(n,R,a)=>{for(let i=0;i<n;i++){const x=r()*S,y=r()*S,q=R*(.5+r()),d=r()<.5;for(const X of [x,x-S,x+S])for(const Y of [y,y-S,y+S]){const z=g.createRadialGradient(X,Y,0,X,Y,q);z.addColorStop(0,d?dk(a):lt(a*.5));z.addColorStop(1,d?dk(0):lt(0));g.fillStyle=z;g.fillRect(X-q,Y-q,q*2,q*2)}}},
  speck=(n,a)=>{for(let i=0;i<n;i++)wrap(r()*S,r()*S,1+r()*2,1+r()*2,r()<.55?dk(a):lt(a*.6))},
  tiles=(w,h,off,j,v)=>{for(let y=0,row=0;y<S;y+=h,row++)for(let x=0;x<S;x+=w){const X=x+(row%2)*off*w,q=r();wrap(X,y,w,h,q<.5?dk(v*r()):lt(v*.7*r()));wrap(X,y,w,1.6,dk(j));wrap(X,y,1.6,h,dk(j));wrap(X+1.6,y+1.6,w-1.6,1.2,lt(j*.22))}};
 if(kind==='asph'){blot(9,60,.10);speck(1500,.13)}else if(kind==='dirt'){blot(16,46,.16);speck(900,.2);for(let i=0;i<40;i++)wrap(r()*S,r()*S,3+r()*3,2+r()*3,lt(.10))}
 else if(kind==='brick')tiles(16,8,.5,.26,.16);else if(kind==='cobble')tiles(16,16,.5,.24,.16);else if(kind==='pave')tiles(32,32,0,.15,.05);else if(kind==='slab')tiles(64,32,.5,.18,.06);else if(kind==='fine')tiles(64,64,0,.13,.04);
 else if(kind==='turf'){blot(10,50,.12);for(let i=0;i<1500;i++)wrap(r()*S,r()*S,1.4,3+r()*3,r()<.5?dk(.14):`rgba(190,214,130,${day?.12:.07})`)}
 else if(kind==='waste'){blot(18,54,.2);speck(1300,.2);for(let i=0;i<60;i++)wrap(r()*S,r()*S,3+r()*4,2+r()*4,i%3?dk(.2):lt(.12))}
 return GTX[key]=c}
const grPat=(g,kind,col)=>{const p=g.createPattern(grTex(kind,col),'repeat');p.setTransform(new DOMMatrix().scale(1/64));return p};

// ---------- streets: a tree of lanes from the Manor's front to every building, plus the main avenue to the block's edge ----------
// Returns {cells: Map key -> [cx,cy,wide], adj: Map key -> [keys], av: [[x,y]...] , ln: [[[x,y]...]...], gate:[x,y]} in units (cell centres).
const NC=N*2,LNK=(x,y)=>y*NC+x;
function strNet(list,p){const cost=new Float32Array(NC*NC).fill(1e9),A=Math.round(p.a*2),Z=Math.round(p.b*2)-1,own=new Int16Array(NC*NC).fill(-1);
 for(let y=A;y<=Z;y++)for(let x=A;x<=Z;x++)cost[LNK(x,y)]=(x===A||y===A||x===Z||y===Z)?2.2:1;
 list.forEach((o,i)=>{const D=B[o.t];if(!D)return;const n=Math.round((D.sz||1)*2),X=Math.round(o.x*2),Y=Math.round(o.y*2),c=o.t==='wall'?9:D.walk&&n===1?(o.t==='mine'||o.t==='spikes'||o.t==='oil'?1:5):1e9;
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){const u=X+a,v=Y+b;if(u>=0&&v>=0&&u<NC&&v<NC){cost[LNK(u,v)]=c;own[LNK(u,v)]=i}}});
 // where the layouts part marks its own streets, prefer them
 if(typeof streets==='function')try{const q=streets(list),cs=Array.isArray(q)?q:q&&q.cells;if(cs)for(const e of cs){let x,y;if(typeof e==='string')[x,y]=e.split(',').map(Number);else if(Array.isArray(e)){x=Math.round(e[0]*2);y=Math.round(e[1]*2)}else{x=Math.round(e.x*2);y=Math.round(e.y*2)}const k=LNK(x,y);if(x>=0&&y>=0&&x<NC&&y<NC&&cost[k]<3)cost[k]=.35}}catch(e){}
 const DX=[1,0,-1,0],DY=[0,1,0,-1];
 // cheapest paths with a small charge for each turn, so streets run straight
 const flood=src=>{const D=new Float32Array(NC*NC*4).fill(1e9),F=new Int32Array(NC*NC*4).fill(-1),bk=[];const push=(c,s)=>{const i=c*4|0;(bk[i]||(bk[i]=[])).push(s)};src.forEach(([x,y])=>{for(let d=0;d<4;d++){D[LNK(x,y)*4+d]=0;push(0,LNK(x,y)*4+d)}});
  for(let i=0;i<bk.length;i++){const q=bk[i];if(!q)continue;for(let j=0;j<q.length;j++){const s=q[j],c=D[s];if((c*4|0)<i)continue;const k=s>>2,d=s&3,x=k%NC,y=k/NC|0;for(let e=0;e<4;e++){if(e===(d+2)%4)continue;const X=x+DX[e],Y=y+DY[e];if(X<A||Y<A||X>Z||Y>Z)continue;const K=LNK(X,Y),w=cost[K];if(w>1e8)continue;const n=c+w+(e===d?0:.9),S2=K*4+e;if(n<D[S2]-1e-4){D[S2]=n;F[S2]=s;push(n,S2)}}}}
  return {at:(x,y)=>{let b=1e9,s=-1;for(let d=0;d<4;d++){const v=D[LNK(x,y)*4+d];if(v<b){b=v;s=LNK(x,y)*4+d}}return [b,s]},from:s=>{const o=[];while(s>=0){const k=s>>2;if(!o.length||o[o.length-1]!==k)o.push(k);s=F[s]}return o}}};
 const cells=new Map(),adj=new Map(),ctrK=k=>[(k%NC)/2+.25,(k/NC|0)/2+.25],link=(a,b)=>{if(a===b)return;for(const [u,v] of [[a,b],[b,a]]){const q=adj.get(u);if(!q)adj.set(u,[v]);else if(!q.includes(v))q.push(v)}};
 const lay=(ks,w)=>{ks.forEach((k,i)=>{const c=cells.get(k);if(!c)cells.set(k,[...ctrK(k),w,own[k]>=0&&list[own[k]].t==='wall'?1:0]);else if(w>c[2])c[2]=w;if(i)link(ks[i-1],k)})};
 const th=list.find(o=>o.t==='th'),rim=(o,front)=>{const n=Math.round((B[o.t].sz||1)*2),X=Math.round(o.x*2),Y=Math.round(o.y*2),q=[];for(let i=0;i<n;i++){q.push([X+i,Y+n,0],[X+n,Y+i,0]);if(!front)q.push([X+i,Y-1,1.2],[X-1,Y+i,1.2])}return q.filter(([x,y])=>x>=A&&y>=A&&x<=Z&&y<=Z&&cost[LNK(x,y)]<1e8)};
 let av=[],gate=null;const ln=[];
 if(th){const n=4,X=Math.round(th.x*2),Y=Math.round(th.y*2),mid=[[X+1,Y+n],[X+2,Y+n]].filter(([x,y])=>y<=Z&&cost[LNK(x,y)]<1e8),src=mid.length?mid:rim(th).slice(0,1);
  if(src.length){const f=flood(src);let b=1e9,s=-1;for(let i=A+2;i<=Z-2;i++)for(const [x,y,e] of [[i,Z,0],[Z,i,1.5]]){const q=f.at(x,y);if(q[0]+e<b){b=q[0]+e;s=q[1]}}
   if(s>=0){const ks=f.from(s).reverse();lay(ks,2);av=ks.map(ctrK);gate=av[av.length-1]}else lay([LNK(...src[0])],2)}}
 if(!cells.size)return {cells,adj,av,ln,gate};
 const f=flood([...cells.keys()].map(k=>[k%NC,k/NC|0]));
 list.map(o=>o).filter(o=>B[o.t]&&(B[o.t].sz||1)>=1&&o.t!=='th').map(o=>{let b=1e9,s=-1;for(const [x,y,e] of rim(o)){const q=f.at(x,y);if(q[0]+e<b){b=q[0]+e;s=q[1]}}return [b,s,o]}).filter(q=>q[1]>=0).sort((a,b)=>a[0]-b[0]).forEach(([,s,o])=>{const ks=f.from(s),cut=[];for(const k of ks){cut.push(k);if(cells.has(k)&&cut.length>1)break}if(cut.length>1||!cells.has(cut[0])){lay(cut,1);ln.push(cut.map(ctrK))}});
 return {cells,adj,av,ln,gate,own}}
// a rounded path through cell centres, in grid units
function grRound(pts,rd){const q=new Path2D(),c=[pts[0]];for(let i=1;i<pts.length-1;i++){const [a,b,d]=[pts[i-1],pts[i],pts[i+1]];if((b[0]-a[0])*(d[1]-b[1])!==(b[1]-a[1])*(d[0]-b[0]))c.push(b)}if(pts.length>1)c.push(pts[pts.length-1]);q.moveTo(c[0][0],c[0][1]);for(let i=1;i<c.length-1;i++)q.arcTo(c[i][0],c[i][1],c[i+1][0],c[i+1][1],rd);const e=c[c.length-1];q.lineTo(e[0]+(c.length<2?.01:0),e[1]);return q}

function grPaint(S,h){S=S||strScene();h=h==null?grHash(S):h;const {M,p,list}=S,q=BGo.q;
 // the part of the block inside the painted window
 const kx=ox-N*tw/2-tw*.6,ky=oy-tw*.8,l=Math.max(kx,ox-BGo.ox),t=Math.max(ky,oy-BGo.oy),R=Math.min(ox+N*tw/2+tw*.6,ox-BGo.ox+BGo.w),Bm=Math.min(oy+N*th+tw*.6,oy-BGo.oy+BGo.h),w=Math.max(1,R-l),hh=Math.max(1,Bm-t);
 if(!GR.c)GR.c=document.createElement('canvas');const pw=Math.ceil(w*q),ph=Math.ceil(hh*q);if(GR.c.width<pw||GR.c.height<ph||GR.c.width>pw*1.6){GR.c.width=pw;GR.c.height=ph}
 const g=GR.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GR.c.width,GR.c.height);
 const keep=[cx,ox,oy],net=strNet(list,p);cx=g;ox-=l;oy-=t;GR.net=net;GR.M=M;GR.p=p;
 try{const flat=()=>g.setTransform(q*tw/2,q*th/2,-q*tw/2,q*th/2,q*ox,q*oy),scrn=()=>g.setTransform(q,0,0,q,0,0);flat();grLand(g,M,p,flat,scrn);grPlot(g,M,p,list,net,flat,scrn);scrn();grEdge(g,M,p,net);
  if(CT_DIM<.99){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(0,0,0,${1-CT_DIM})`;g.fillRect(0,0,pw,ph);g.globalCompositeOperation='source-over'}}
 catch(e){console.warn('ground',e)}finally{cx=keep[0];ox=keep[1];oy=keep[2]}
 Object.assign(GR,{h,ox,oy,tw,x:l,y:t,w:pw/q,pw,ph});GR.h2=ph/q;if(typeof lifeReset==='function')lifeReset(net)}
// vacant land outside the plot: churned dirt, old slabs, weeds and puddles; the same bits stay put as the plot grows over them
function grLand(g,M,p,flat,scrn){const day=CT.day,n=N,r=rng(818);if(p.n>=n)return;
 g.save();g.beginPath();g.rect(0,0,n,n);g.clip(); g.fillStyle=grPat(g,'waste',day?'#9d9484':M>6?'#37363a':'#36322f');g.fillRect(0,0,n,n);
 for(let i=0;i<26;i++){const x=r()*n,y=r()*n,w=.7+r()*2,d=.7+r()*2,k=r();g.save();g.translate(x,y);g.rotate((r()-.5)*.3);g.fillStyle=k<.6?(day?'rgba(168,166,160,.5)':'rgba(70,74,86,.42)'):day?'rgba(120,100,70,.28)':'rgba(24,20,18,.35)';g.beginPath();g.moveTo(0,0);g.lineTo(w*.6,-.08);g.lineTo(w,.1);g.lineTo(w*.94,d*.6);g.lineTo(w,d);g.lineTo(w*.4,d*.93);g.lineTo(0,d);g.closePath();g.fill();g.restore()}
 // tyre tracks
 g.strokeStyle=day?'rgba(90,72,46,.22)':'rgba(12,10,12,.34)';g.lineWidth=.09;for(const [a,b,c,d] of [[.6,2,3,20.6],[2,21,20,19.6],[21.2,3,19.8,19]])for(const o of [0,.42]){g.beginPath();g.moveTo(a+o,b);g.bezierCurveTo(a+o+.6,b+(d-b)*.3,c+o-.8,b+(d-b)*.7,c+o,d);g.stroke()}g.restore()}
function grPlot(g,M,p,list,net,flat,scrn){const C=grCol(M),day=CT.day,T5=Math.min(4,(M-1)>>1),{a,b,n}=p,r=rng(77+T5*5),bk=(c,al)=>arRGBA(c,al);
 // dark lip, then the paving
 g.fillStyle=day?'rgba(60,46,30,.28)':'rgba(4,6,14,.5)';g.fillRect(a-.16,a-.16,n+.42,n+.42);
 g.fillStyle=grPat(g,C.bt,M%2?C.b:arSh(C.b,.035));g.fillRect(a,a,n,n);g.save();g.beginPath();g.rect(a,a,n,n);g.clip();
 const R2=(x,y,w,d,rd)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,d,rd);else g.rect(x,y,w,d)};
 if(T5===0){// a rough lot: patches of old bitumen, cracks, bare dirt
  for(let i=0;i<Math.round(n*.9);i++){const x=a+r()*n,y=a+r()*n,w=.6+r()*1.7,d=.5+r()*1.2;R2(x,y,w,d,.12);g.fillStyle=r()<.55?(day?'rgba(84,80,74,.18)':'rgba(16,18,26,.24)'):day?'rgba(150,118,74,.30)':'rgba(104,84,58,.24)';g.fill()}
  if(M===1){// tyre ruts, oil and churned mud
   g.lineCap='round';for(let i=0;i<7;i++){const x=a+r()*n,y=a+r()*n,h=r()<.5,L=2+r()*3;for(const o of [0,.36]){g.strokeStyle=day?'rgba(84,62,36,.32)':'rgba(16,11,8,.46)';g.lineWidth=.12;g.beginPath();g.moveTo(x+(h?0:o),y+(h?o:0));g.quadraticCurveTo(x+(h?L/2:o+.3),y+(h?o+.3:L/2),x+(h?L:o),y+(h?o:L));g.stroke()}}
   for(let i=0;i<9;i++){const x=a+r()*n,y=a+r()*n,R=.3+r()*.5;g.fillStyle=i%3?(day?'rgba(92,68,40,.3)':'rgba(20,14,10,.42)'):'rgba(8,8,14,.5)';g.beginPath();g.ellipse(x,y,R,R*.7,r()*3,0,7);g.fill()}}
  g.lineWidth=.035;g.strokeStyle=day?'rgba(60,54,46,.42)':'rgba(8,9,14,.62)';for(let i=0;i<n*1.3;i++){let x=a+r()*n,y=a+r()*n,an=r()*6.28;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){an+=(r()-.5)*1.3;x+=Math.cos(an)*.45;y+=Math.sin(an)*.45;g.lineTo(x,y)}g.stroke()}}
 // lawns: open ground away from the streets, from the middle levels on
 const own=net.own,free=(x,y)=>x>=0&&y>=0&&x<NC&&y<NC&&x/2>=a&&y/2>=a&&x/2<b&&y/2<b&&(own?own[LNK(x,y)]<0||['tree','bench','lamp','flag','gargoyle'].includes(list[own[LNK(x,y)]].t):true)&&!net.cells.has(LNK(x,y));
 if(T5>=1){const on=new Set(),big=new Path2D(),A=Math.round(a*2),Z=Math.round(b*2)-1;const gp=[0,9,8,7,6][T5],mg=[0,1,1,2,2][T5],cut=(x,y)=>(x-A)%gp===mg+gp-3||(y-A)%gp===mg+gp-3||x<A+mg||y<A+mg||x>Z-mg||y>Z-mg,free0=free,fr=(x,y)=>free0(x,y)&&!cut(x,y);for(let y=A;y<Z;y++)for(let x=A;x<Z;x++)if(fr(x,y)&&fr(x+1,y)&&fr(x,y+1)&&fr(x+1,y+1))for(const k of [[x,y],[x+1,y],[x,y+1],[x+1,y+1]])on.add(LNK(...k));
  on.forEach(k=>{const x=k%NC,y=k/NC|0,h=(d,e)=>on.has(LNK(x+d,y+e)),i=.1,x0=x/2+(h(-1,0)?0:i),y0=y/2+(h(0,-1)?0:i),x1=x/2+.5-(h(1,0)?0:i),y1=y/2+.5-(h(0,1)?0:i),c=(u,v)=>h(u,0)||h(0,v)?0:.18;if(big.roundRect)big.roundRect(x0-.004,y0-.004,x1-x0+.008,y1-y0+.008,[c(-1,-1),c(1,-1),c(1,1),c(-1,1)]);else big.rect(x0,y0,x1-x0,y1-y0)});
  const gc=day?['#8fa06c','#8ba56c','#86a56a','#7fa267'][T5-1]:['#384038','#34453c','#31493c','#304c3d'][T5-1];
  g.lineJoin='round';if(T5>=2){g.save();g.strokeStyle=bk(C.k,day?.9:.34);g.lineWidth=.1;g.stroke(big);g.restore()}
  g.fillStyle=grPat(g,'turf',gc);g.fill(big)}
 // streets
 const wide=[.8,.86,.92,.98,1.04][T5],thin=[.34,.4,.44,.48,.5][T5],paths=net.ln.map(q=>grRound(q,.24)),av=net.av.length>1?grRound([...net.av,[net.gate[0]+(net.gate[0]>b-.6?1:0),net.gate[1]+(net.gate[1]>b-.6?1:0)]],.45):null;
 g.lineCap='round';g.lineJoin='round';const stroke=(st,wA,wL,al)=>{g.globalAlpha=al==null?1:al;g.strokeStyle=st;g.lineWidth=wL;for(const q of paths)g.stroke(q);if(av){g.lineWidth=wA;g.stroke(av)}g.globalAlpha=1};
 if(T5===0){stroke(C.p,wide*1.15,thin*1.5,.28);stroke(grPat(g,'dirt',C.p),wide*.85,thin,.8);if(av){g.strokeStyle=day?'rgba(80,62,38,.25)':'rgba(20,16,14,.4)';g.lineWidth=.1;g.stroke(av)}}
 else{stroke(day?'rgba(70,54,34,.3)':'rgba(6,8,16,.42)',wide+.24,thin+.2);if(T5<4)stroke(C.k,wide+.12,thin+.1,day?.95:.6);else stroke(C.p,wide+.12,thin+.1);stroke(grPat(g,C.pt,C.p),wide,thin);
  if(T5===4&&av){g.save();g.strokeStyle=bk(C.k,.85);g.lineWidth=wide-.16;g.stroke(av);g.strokeStyle=grPat(g,C.pt,arSh(C.p,.05));g.lineWidth=wide-.21;g.stroke(av);g.restore()}
  else if(av&&T5===1){g.save();g.strokeStyle=day?'rgba(255,246,220,.55)':'rgba(226,206,160,.34)';g.lineWidth=.045;g.setLineDash([.3,.3]);g.lineCap='butt';g.stroke(av);g.restore()}}
 // pads: every building stands on its own slab
 list.forEach(o=>{const s=B[o.t]&&B[o.t].sz||1;if(!B[o.t]||s<1||o.t==='court'||o.t==='helipad')return;if(M===1){g.fillStyle=day?'rgba(84,62,38,.34)':'rgba(18,13,10,.5)';g.beginPath();g.ellipse(o.x+s/2,o.y+s/2,s*.74,s*.7,.6,0,7);g.fill();return}const e=T5?.1:.07;g.fillStyle=day?'rgba(60,46,30,.20)':'rgba(5,7,15,.34)';R2(o.x-e-.05,o.y-e-.05,s+2*e+.12,s+2*e+.12,.12);g.fill();g.fillStyle=C.pad;R2(o.x-e,o.y-e,s+2*e,s+2*e,.09);g.fill();if(T5>=2){g.strokeStyle=bk(T5===4?C.k:arSh(C.pad,.3),T5===4?.5:.4);g.lineWidth=.03;g.stroke()}});
 // the forecourt: a proper apron in front of the Manor
 const th0=list.find(o=>o.t==='th');if(th0&&T5>=1){const m=th0.x+1,y0=th0.y+2.05,y1=th0.y+2.5+.12*T5,wd=.7+.12*T5;g.fillStyle=grPat(g,C.pt,arSh(C.p,.06));g.strokeStyle=bk(C.k,.8);g.lineWidth=.05;R2(m-wd,y0,wd*2,y1-y0+.2,.14);g.fill();g.stroke();
  if(T5===4){g.lineWidth=.035;for(const q of [.34,.2]){g.beginPath();g.arc(m,y0+.34,q,0,7);g.stroke()}}}
 // brass inlay: one thin line in from the edge and a grid of small studs
 if(T5===4){g.strokeStyle=bk(C.k,day?.7:.5);g.lineWidth=.04;g.strokeRect(a+.22,a+.22,n-.44,n-.44);if(M===10){g.strokeRect(a+.36,a+.36,n-.72,n-.72)}g.fillStyle=bk(C.k,.55);for(let y=a+2;y<b-.5;y+=2)for(let x=a+2;x<b-.5;x+=2)if(free(x*2,y*2)){g.save();g.translate(x,y);g.rotate(.785);g.fillRect(-.055,-.055,.11,.11);g.restore()}}
 // small wear and fittings on open ground
 const spots=[];for(let i=0;i<260&&spots.length<18+M;i++){const x=Math.floor((a+r()*n)*2),y=Math.floor((a+r()*n)*2);if(free(x,y)&&!(T5>=1&&free(x+1,y)&&free(x,y+1)))spots.push([x/2+.25,y/2+.25])}
 if(T5<=1)spots.slice(0,M===1?11:T5?3:7).forEach(([x,y],i)=>{// puddles hold a little sky
  g.save();g.translate(x,y);g.rotate(i);g.fillStyle=day?'rgba(120,150,176,.55)':'rgba(62,86,128,.55)';g.beginPath();g.ellipse(0,0,.34+.1*(i%3),.2,0,0,7);g.fill();g.fillStyle=day?'rgba(240,248,255,.5)':'rgba(170,196,236,.26)';g.beginPath();g.ellipse(-.06,-.05,.16,.06,.2,0,7);g.fill();g.restore()});
 if(T5===3||T5===2)net.ln.forEach((q,i)=>{if(q.length<6||i%2)return;const [x,y]=q[q.length>>1];g.fillStyle=day?'rgba(80,76,70,.6)':'rgba(14,16,24,.7)';g.fillRect(x-.13,y-.09,.26,.18);g.strokeStyle=bk(arSh(C.p,.2),.5);g.lineWidth=.02;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x-.1+k*.065,y-.07);g.lineTo(x-.1+k*.065,y+.07);g.stroke()}});
 g.restore();
 // light: cool middle, warm wash round the Manor that grows with it
 if(!day&&th0){const X=th0.x+1,Y=th0.y+1.4,R0=2.4+.42*M,w=g.createRadialGradient(X,Y,.4,X,Y,R0);w.addColorStop(0,`rgba(255,190,110,${.10+.012*M})`);w.addColorStop(.5,`rgba(255,180,100,${.04+.006*M})`);w.addColorStop(1,'rgba(255,180,100,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=w;g.beginPath();g.rect(a,a,n,n);g.clip();g.fillRect(X-R0,Y-R0,R0*2,R0*2);g.restore()}
 scrn();if(T5<=1){const k=T5?.5:1;for(let i=0;i<spots.length;i++)if(M===1?i>3&&i%2:i>6&&i%2<k*2){grWeed(spots[i][0],spots[i][1],i,M<=2?1.5:1);if(M<=2&&i%3===0)grScrap(spots[i][0],spots[i][1],i)}}flat()}

// ---------- weather (over everything) ----------
const RAIN=[...Array(46)].map((_,i)=>({x:Math.random(),y:Math.random(),s:.7+Math.random()*.7,n:i%7===0}));
const SPLASH=[];let ARB=4;
function weather(dt){ARB=4;
 const bm=typeof BATTLE!=='undefined'&&!!BATTLE&&!BATTLE.sim||typeof fxStage==='function'&&!!fxStage();if(CAM.mode!==bm){const first=CAM.mode===null;CAM.mode=bm;if(!first)camReset()}
 if(RM||LT())return;
 cx.save();
 // fine rain: a few near streaks, mostly a faint far sheet
 RAIN.forEach(p=>{p.y+=dt*1.25*p.s;p.x+=dt*.16*p.s;if(p.y>1.04){p.y=-.04;p.x=Math.random()}if(p.x>1)p.x-=1});
 cx.lineWidth=1;for(let k=0;k<2;k++){cx.strokeStyle=k?'rgba(176,186,198,.13)':'rgba(166,176,188,.08)';cx.beginPath();for(const p of RAIN)if(!!k===p.n){const x=p.x*W,y=p.y*H,l=k?15:9;cx.moveTo(x,y);cx.lineTo(x-l*.22,y-l)}cx.stroke()}
 cx.restore()}
