// ---------- the land the village stands in (painted once per zoom; panning just re-blits it) ----------
// Two layers: BGB is the whole world outside the plot (ground, water, forest, mountains), GR is the plot itself (checker lawn, paths, kerb),
// so moving a building only repaints the plot. Pictures come from render/m_land.py (land.<thing>_<look>). A little live water, ships,
// cloud shadows, gulls and snow go on top (23-land-props.js).
let BGB=null,BGo={ox:0,oy:0,tw:1,q:1,w:0,h:0};
// look = picture level (1 green, 2 deep forest, 3 autumn, 4 snow, 5 golden). grass: base, light, dark. plot: the two checker tones.
// fw = how wide the water is (0 = open sea), left = water on the bottom left too, kind: water, ice or cloud
const LAND={
 home:{look:1,grass:['#6fae38','#86c245','#5b9a30'],plot:['#98d74e','#80c33e'],rim:'#4f8a2c',haze:'#cfe9f7',far:'#b9dcef',sand:['#ecd49a','#d3b478'],water:['#1f8fc4','#37aedb','#7fdcec'],dirt:['#c99f63','#a77c46'],fw:15,stream:1,mt:1,dens:1.2,mix:['pine_1','pine_1','tree_1','pine_1']},
 coast:{look:1,grass:['#ecd59b','#f7e6b6','#dcc081'],plot:['#a9cf5c','#9bc250'],rim:'#7d9a45',haze:'#d5eefa',far:'#bfe2f3',sand:['#f7e6b4','#e0c486'],water:['#1691c9','#2fb8de','#8be6ea'],dirt:['#cda56b','#ad8450'],fw:0,left:1,stream:0,mt:1,dens:.42,mix:['pine_1','tree_1','pine_1'],sandy:1},
 march:{look:2,grass:['#5a9d3c','#70b347','#488832'],plot:['#8ccd52','#79bb45'],rim:'#35682a',haze:'#c3dfe0',far:'#a7cfcb',sand:['#b9a87c','#94845c'],water:['#1d7f9c','#2f9db0','#74cfcb'],dirt:['#ad8450','#8a6438'],fw:5,stream:1,mt:1,dens:1.5,mix:['pine_2','pine_2','pine_1','pine_2'],shroom:1},
 hills:{look:3,grass:['#d2ab45','#e4c25a','#bb9038'],plot:['#d9d066','#c6bc52'],rim:'#8a6b2c',haze:'#f3e2cb',far:'#e8cdb0',sand:['#c9a27a','#a67c57'],water:['#2a83a8','#45a5bf','#93d6d6'],dirt:['#b9835a','#94623e'],fw:6,stream:1,mt:3,dens:.8,mix:['pine_3','tree_3','pine_2','tree_3','pine_3'],rocky:1},
 reach:{look:4,grass:['#e9f3fb','#ffffff','#cfe1f0'],plot:['#f3f9fe','#dfecf7'],rim:'#9dbbd4',haze:'#dcecf8',far:'#c5def0',sand:['#dcebf5','#b7d2e4'],water:['#2f86b8','#59b4d8','#b5e8f5'],dirt:['#c3d6e4','#a3bdd0'],fw:14,stream:0,mt:4,dens:.9,mix:['pine_4','pine_4','pine_4'],snow:1,kind:'ice'},
 gate:{look:5,grass:['#e6cc58','#f6e27c','#d0b244'],plot:['#d6e07c','#c6d267'],rim:'#a8862a',haze:'#fdf0cf',far:'#fbe0b0',sand:['#f3e4bd','#d9c08a'],water:['#cfe0f6','#e6effb','#ffffff'],dirt:['#f3e6c4','#cdb27a'],fw:0,left:1,stream:0,mt:5,dens:.7,mix:['tree_5','pine_5','tree_5','pine_1'],kind:'cloud'}};
const LAND_CH=['coast','march','hills','reach','gate'],LAND_RV=['home','march','coast','hills'];
const LD={T:LAND.home,k:'home',M:1,p:null,list:[],key:'',sp:[],pend:0};
// which land a base stands in: yours is the fjord, a story level follows its chapter, a rival keeps one picked by their name
function ldPick(b){if(!b)return 'home';const e=b.e||{};if(!e.rival&&e.id>=0&&e.id<50)return LAND_CH[Math.min(4,e.id/10|0)];let h=7;for(const c of String(e.name||''))h=(h*31+c.charCodeAt(0))|0;return LAND_RV[Math.abs(h)%LAND_RV.length]}

function strPlot(M){return plotOf(Math.max(1,Math.min(10,M|0||1)))}
// what is on screen: your base, or the base being raided
function strScene(){const b=typeof BATTLE!=='undefined'&&BATTLE&&!BATTLE.sim?BATTLE:typeof fxStage==='function'?fxStage():null,M=Math.max(1,Math.min(10,(b?b.e&&b.e.tl:thL())|0||1));
 return {b,M,p:b&&b.plot&&b.plot.n?b.plot:strPlot(M),list:b?b.b:G.b,k:ldPick(b)}}

function paintBg(){const v=CAM.view,canPan=N*tw>v.r-v.l+2||N*th+tw*.8>v.b-v.t+2,M=canPan?Math.round(Math.max(W,H)*.32):Math.round(tw*1.5),bw=W+2*M,bh=H+2*M,q=Math.min(DPR,Math.max(1.5,Math.sqrt((DPR>2?11e6:8e6)/(bw*bh))));
 if(!BGB)BGB=document.createElement('canvas');const cw=Math.ceil(bw*q),ch=Math.ceil(bh*q);if(BGB.width!==cw||BGB.height!==ch){BGB.width=cw;BGB.height=ch}const g=BGB.getContext('2d');g.setTransform(q,0,0,q,0,0);
 const S=strScene(),keep=[cx,ox,oy];LD.k=S.k;LD.T=LAND[S.k];LD.M=S.M;LD.p=S.p;cx=g;ox+=M;oy+=M;
 try{ldWorld(g,bw,bh,q)}catch(e){console.warn('land paint',e)}finally{BGo={ox,oy,tw,q,w:bw,h:bh};cx=keep[0];ox=keep[1];oy=keep[2]}
 grPaint(S);CAM.dirty=false;bgBlit()}
function bgBlit(){if(!BGB)return;const q=BGo.q,w=Math.ceil(W*q),h=Math.ceil(H*q);if(!bg||bg.width!==w||bg.height!==h){bg=bg||document.createElement('canvas');bg.width=w;bg.height=h}
 const g=bg.getContext('2d');g.setTransform(q,0,0,q,0,0);const k=tw/BGo.tw,dx=ox-BGo.ox*k,dy=oy-BGo.oy*k;CAM.dirty=Math.abs(k-1)>.001||dx>.5||dy>.5||dx+BGo.w*k<W-.5||dy+BGo.h*k<H-.5;
 if(CAM.dirty){g.fillStyle=LD.T.grass[0];g.fillRect(0,0,W,H)}
 g.drawImage(BGB,dx,dy,BGo.w*k,BGo.h*k);if(GR.c&&GR.w){const u=tw/GR.tw;g.drawImage(GR.c,0,0,GR.pw,GR.ph,ox+(GR.x-GR.ox)*u,oy+(GR.y-GR.oy)*u,GR.w*u,GR.h2*u)}}
// new pictures landed: paint again, once the ones we asked for are all in (or after a second and a half, whichever is first)
function vkOnArrive(groups){if(!groups.has('land'))return;clearTimeout(LD.wt);const now=performance.now();if(!LD.pend)LD.pend=now;let wait=false;for(const [n,s] of VKI)if(!s.ok&&n.startsWith('land.')){wait=true;break}
 if(wait&&now-LD.pend<1500){LD.wt=setTimeout(()=>vkOnArrive(groups),200);return}LD.pend=0;if(CAM.busy)CAM.dirty=true;else paintBg()}

// ---------- ground ----------
const ldFlat=(g,q)=>g.setTransform(q*tw/2,q*th/2,-q*tw/2,q*th/2,q*ox,q*oy); // draw in grid units, straight onto the ground
// an 8 x 8 unit piece of ground seen from above, 64 px to the unit, that repeats without a seam
const LDX={};
function ldTex(kind,c){const key=kind+c.join();if(LDX[key])return LDX[key];const S=512,e=document.createElement('canvas'),g=e.getContext('2d'),r=rng(kind.length*131+7);e.width=e.height=S;g.fillStyle=c[0];g.fillRect(0,0,S,S);
 const wrap=(x,y,R,f)=>{for(const X of [x-S,x,x+S])for(const Y of [y-S,y,y+S])if(X+R>0&&Y+R>0&&X-R<S&&Y-R<S)f(X,Y)};
 for(let i=0;i<34;i++){const x=r()*S,y=r()*S,R=30+r()*70,q=arHex(r()<.5?c[1]:c[2]).join();wrap(x,y,R,(X,Y)=>{const z=g.createRadialGradient(X,Y,0,X,Y,R);z.addColorStop(0,`rgba(${q},.42)`);z.addColorStop(.6,`rgba(${q},.24)`);z.addColorStop(1,`rgba(${q},0)`);g.fillStyle=z;g.fillRect(X-R,Y-R,2*R,2*R)})}
 if(kind==='grass'){g.lineCap='round';for(let i=0;i<620;i++){const x=r()*S,y=r()*S,l=5+r()*7,a=-2.36+(r()-.5)*.9;g.strokeStyle=arRGBA(r()<.55?c[1]:c[2],.5);g.lineWidth=1.6+r()*1.4;wrap(x,y,12,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);g.stroke()})}}
 else for(let i=0;i<420;i++){const x=r()*S,y=r()*S,R=1+r()*2.4;g.fillStyle=arRGBA(r()<.5?c[1]:c[2],.6);wrap(x,y,R,(X,Y)=>{g.beginPath();g.arc(X,Y,R,0,7);g.fill()})}
 return LDX[key]=e}
const ldPat=(g,kind,c)=>{const p=g.createPattern(ldTex(kind,c),'repeat');p.setTransform(new DOMMatrix().scale(1/64));return p};
// shoreline: x of the fjord's near bank at y (and, for the lands with sea on both sides, y of the bottom left bank at x)
const ldX=y=>N+3.5+.42*Math.sin(y*.42+1)+.22*Math.sin(y*1.13+.5),ldY=x=>N+3.6+.4*Math.sin(x*.37+2)+.24*Math.sin(x*.97),ldX2=(T,y)=>ldX(y)+T.fw+1.1*Math.sin(y*.23+2)+.4*Math.sin(y*.8),ldS=y=>-3.55+.42*Math.sin(y*.55)+.18*Math.sin(y*1.3);
function ldWet(T,x,y,m){m=m||0;if(T.stream&&y>5-m&&Math.abs(x-ldS(y))<.75+m)return true;if(T.left&&x>N-1&&y>N-1)return x+y>2*N+4.5-m*1.4;if(T.left&&y>ldY(x)-m)return true;return x>ldX(y)-m&&(!T.fw||x<ldX2(T,y)+m)}
const LDP={};
function ldPaths(T){if(LDP[LD.k])return LDP[LD.k];const w=new Path2D(),near=[],A=-46,Z=96;
 if(T.left){for(let x=A;x<=N-1;x+=.5)near.push([x,ldY(x)]);const a=near[near.length-1],c=[N+3.5,N+3.6],e=[ldX(N-1),N-1];for(let i=1;i<=14;i++){const t=i/14,u=1-t;near.push([u*u*a[0]+2*u*t*c[0]+t*t*e[0],u*u*a[1]+2*u*t*c[1]+t*t*e[1]])}for(let y=N-1.5;y>=A;y-=.5)near.push([ldX(y),y])}
 else for(let y=Z;y>=A;y-=.5)near.push([ldX(y),y]);
 near.forEach((p,i)=>i?w.lineTo(p[0],p[1]):w.moveTo(p[0],p[1]));const line=new Path2D(w);
 if(T.fw){const f=new Path2D();for(let y=A;y<=Z;y+=.5){w.lineTo(ldX2(T,y),y);y===A?f.moveTo(ldX2(T,y),y):f.lineTo(ldX2(T,y),y)}line.addPath(f)}else{w.lineTo(130,A);w.lineTo(130,130);w.lineTo(A,130)}w.closePath();
 const s=new Path2D();for(let y=5.1;y<=Z;y+=.5)y===5.1?s.moveTo(ldS(y),y):s.lineTo(ldS(y),y);return LDP[LD.k]={w,line,near,s}}
function ldWorld(g,bw,bh,q){const T=LD.T,p=LD.p,scrn=()=>g.setTransform(q,0,0,q,0,0),flat=()=>ldFlat(g,q),U=ldPaths(T);g.lineCap=g.lineJoin='round';g.globalAlpha=1;g.globalCompositeOperation='source-over';
 // sky haze, then two rows of far mountains, each behind its own veil
 g.fillStyle=T.haze;g.fillRect(0,0,bw,bh);const D=ldScatter(T,p),put=o=>{const a=P(o.x,o.y),m=vkMeta(o.n);if(!m)return;const k=tw*o.k/VKT;if(a[0]+(m[2]-m[4])*k<0||a[0]-m[4]*k>bw||a[1]-m[5]*k>bh||a[1]+(m[3]-m[5])*k<0)return;vkBlit(o.n,o.x-o.s*o.k/2,o.y-o.s*o.k/2,{k:o.k})};
 if(!T.left){flat();g.fillStyle=ldPat(g,T.sandy?'sand':'grass',T.grass);g.fillRect(N-7,-46,12,40);if(T.fw)g.fillRect(N+T.fw,-46,60,40)}
 for(const row of [D.far,D.mid]){row.forEach(put);scrn();g.fillStyle=arRGBA(T.far,row===D.far?.5:.3);g.fillRect(0,0,bw,bh)}
 // the ground
 flat();g.fillStyle=ldPat(g,T.sandy?'sand':'grass',T.grass);g.fillRect(-9.5,-9.5,150,150);
 {const r=rng(41);for(let i=0;i<170;i++){const x=-9+r()*66,y=-9+r()*66,R=1.4+r()*3.2,c=arHex(T.sandy&&r()<.6?'#a3d058':r()<.5?T.grass[1]:T.grass[2]).join(),z=g.createRadialGradient(x,y,0,x,y,R),a=T.sandy?.8:.38;z.addColorStop(0,`rgba(${c},${a})`);z.addColorStop(.55,`rgba(${c},${a*.6})`);z.addColorStop(1,`rgba(${c},0)`);g.fillStyle=z;g.fillRect(x-R,y-R,2*R,2*R)}}
 // trails: down to the jetty, and off into the woods
 const c0=N/2,tr=new Path2D();if(!T.left){tr.moveTo(c0,c0);tr.lineTo(c0,p.b);tr.bezierCurveTo(c0,N+3,c0-2.5,N+5,c0-2,N+10);tr.bezierCurveTo(c0-1.5,N+15,c0+3,N+18,c0+2,N+30)}if(T.kind!=='cloud'){tr.moveTo(c0,c0);tr.lineTo(p.b,LDJ.y+2.5);tr.bezierCurveTo(N+1,LDJ.y+2.2,N+1.5,LDJ.y,N+4,LDJ.y)}
 g.strokeStyle=arRGBA(T.dirt[1],.35);g.lineWidth=1.05;g.stroke(tr);g.strokeStyle=ldPat(g,'dirt',[T.dirt[0],arSh(T.dirt[0],.18),T.dirt[1]]);g.lineWidth=.78;g.stroke(tr);
 ldWater(g,T,U,flat,scrn,bw,bh);
 // where the plot meets the wild ground: a soft shade, so the lawn sits a little proud
 flat();for(let i=3;i>0;i--){g.strokeStyle=arRGBA(T.rim,.13);g.lineWidth=.32*i;g.strokeRect(p.a-.12,p.a-.12,p.n+.24,p.n+.24)}
 // wild flowers and clover close in, where nothing tall may stand
 {const r=rng(88),cs=T.look===4?['#b9d3e6','#ffffff','#c9deed']:T.sandy?['#fff8e0','#c9ab70','#9fc255']:['#ffffff','#ffe27a','#ffb3c8',arSh(T.grass[1],.2),T.grass[2],T.grass[1]];for(let i=0;i<620;i++){const x=p.a-5+r()*(p.n+10),y=p.a-5+r()*(p.n+10),f=Math.max(x-p.b,y-p.b,p.a-x,p.a-y);if(f<.3||ldWet(T,x,y,.8))continue;const c=cs[r()*cs.length|0];g.fillStyle=c;for(let j=0;j<4;j++){g.beginPath();g.arc(x+(r()-.5)*.5,y+(r()-.5)*.5,.03+r()*.025,0,7);g.fill()}}}
 scrn();D.list.forEach(put);
 // cool air over the far end
 const t0=P(-9,-9)[1],t1=P(-1,-1)[1],hz=g.createLinearGradient(0,t0-tw*2,0,t1);hz.addColorStop(0,arRGBA(T.haze,.75));hz.addColorStop(1,arRGBA(T.haze,0));g.fillStyle=hz;g.fillRect(0,0,bw,Math.max(0,t1));
 // points where the water twinkles
 const r=rng(99);LD.sp=[];for(let i=0;i<900&&LD.sp.length<150;i++){const x=-12+r()*66,y=-12+r()*66;if(!ldWet(T,x,y,-.5)||ldDry(T,x,y))continue;const a=P(x,y);if(a[0]>0&&a[0]<bw&&a[1]>0&&a[1]<bh)LD.sp.push([x,y,r()*6.3,.6+r()*.8])}}
const ldDry=(T,x,y)=>T.stream&&Math.abs(x-ldS(y))<1.2;
function ldWater(g,T,U,flat,scrn,bw,bh){const [deep,mid,lite]=T.water,A=arRGBA;flat();
 if(T.stream){g.strokeStyle=A(T.sand[1],.75);g.lineWidth=1.75;g.stroke(U.s);g.strokeStyle=T.sand[0];g.lineWidth=1.5;g.stroke(U.s);g.strokeStyle=lite;g.lineWidth=1.16;g.stroke(U.s);g.strokeStyle=mid;g.lineWidth=.86;g.stroke(U.s);g.strokeStyle=A('#ffffff',.5);g.lineWidth=.05;g.setLineDash([.5,1.3]);g.stroke(U.s);g.setLineDash([])}
 if(T.kind==='cloud')return ldSky(g,T,U,flat,scrn,bw,bh);
 const sd=ldPat(g,'sand',[T.sand[0],arSh(T.sand[0],.3),T.sand[1]]);g.strokeStyle=A(T.sand[0],.4);g.lineWidth=T.sandy?5:3.1;g.stroke(U.line);g.strokeStyle=sd;g.lineWidth=T.sandy?3.6:2.3;g.stroke(U.line);g.strokeStyle=A(T.sand[1],.8);g.lineWidth=.62;g.stroke(U.line);
 g.fillStyle=deep;g.fill(U.w);g.save();g.clip(U.w);for(const [w,c,a] of [[9,mid,.30],[6.4,mid,.45],[4.4,mid,.8],[2.9,lite,.4],[1.9,lite,.6],[1.05,arSh(lite,.4),.75]]){g.strokeStyle=A(c,a);g.lineWidth=w;g.stroke(U.line)}
 const r=rng(515);for(let i=0;i<70;i++){const x=N+3+r()*40,y=-14+r()*66,R=1.5+r()*3;g.fillStyle=A(r()<.5?mid:arSh(deep,-.12),.16);g.beginPath();g.ellipse(x,y,R,R*.6,.78,0,7);g.fill()}
 g.strokeStyle='#ffffff';g.lineWidth=.24;g.stroke(U.line);scrn();
 // little wave marks
 g.lineWidth=Math.max(1,tw*.03);for(let i=0;i<520;i++){const x=-14+r()*78,y=-14+r()*78,a=P(x,y),w=tw*(.10+r()*.12);if(a[0]<0||a[0]>bw||a[1]<0||a[1]>bh||!ldWet(T,x,y,-1.3))continue;g.strokeStyle=A(r()<.6?arSh(lite,.35):'#ffffff',.42);g.beginPath();g.moveTo(a[0]-w,a[1]);g.quadraticCurveTo(a[0]-w/2,a[1]-w*.5,a[0],a[1]);g.quadraticCurveTo(a[0]+w/2,a[1]-w*.5,a[0]+w,a[1]);g.stroke()}
 g.restore();scrn();
 // pebbles along the beach
 for(let i=0;i<U.near.length;i+=1){const [x,y]=U.near[i];for(let j=0;j<3;j++){const a=P(x-.25-r()*(T.sandy?2.2:.85),y+(T.left&&y>N?-.25-r()*1.6:r()*.6)),s=tw*(.025+r()*.05);if(a[0]<0||a[0]>bw||a[1]<0||a[1]>bh)continue;g.fillStyle='rgba(60,45,30,.25)';g.beginPath();g.ellipse(a[0]+s*.4,a[1]+s*.35,s,s*.6,0,0,7);g.fill();g.fillStyle=['#c9ced4','#a9afb8','#e9dcc2','#b8a08a'][r()*4|0];g.beginPath();g.ellipse(a[0],a[1],s,s*.66,0,0,7);g.fill()}}}
// Valhalla's Gate: the highland ends in a cliff above a sea of clouds
function ldSky(g,T,U,flat,scrn,bw,bh){flat();g.save();g.fillStyle='#a9c8ee';g.fill(U.w);g.clip(U.w);scrn();const r=rng(616),puff=(x,y,R,a,c)=>{const z=g.createRadialGradient(x-R*.2,y-R*.3,0,x,y,R);z.addColorStop(0,arRGBA(c,a));z.addColorStop(.74,arRGBA(c,a*.95));z.addColorStop(1,arRGBA(c,0));g.fillStyle=z;g.fillRect(x-R,y-R,2*R,2*R)};
 const spots=[];for(let i=0;i<2600;i++){const x=-20+r()*90,y=-20+r()*90;if(ldWet(T,x,y,.5))spots.push([x,y,r()])}spots.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y,s])=>{const a=P(x,y),R=tw*(.55+s*1.15);if(a[0]<-R||a[0]>bw+R||a[1]<-R||a[1]>bh+R)return;puff(a[0]+R*.1,a[1]+R*.32,R*1.05,.4,'#b4c4ea');puff(a[0],a[1],R,.9,s<.2?'#fff3dc':s<.5?'#f3f6ff':'#ffffff')});
 g.restore();scrn();const pts=U.near.map(q=>P(q[0],q[1])),hh=tw*1.25,c=['#c3a878','#b2966a','#d2b98a','#a88a60'];
 for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(b[0]<0||a[0]>bw||a[1]>bh+hh||a[1]<-hh*2)continue;const lit=b[1]>a[1],h1=hh*1.1,h2=h1,z=g.createLinearGradient(0,a[1],0,a[1]+hh*1.1),k=c[[0,2,0,1,3,1][(i>>1)%6]];z.addColorStop(0,arSh(k,lit?.18:-.12));z.addColorStop(.55,arSh(k,lit?-.02:-.3));z.addColorStop(1,arRGBA(arSh(k,lit?-.02:-.3),0));g.fillStyle=z;g.beginPath();g.moveTo(a[0]-.4,a[1]);g.lineTo(b[0]+.4,b[1]);g.lineTo(b[0]+.4,b[1]+h2);g.lineTo(a[0]-.4,a[1]+h1);g.closePath();g.fill()}
 for(let i=0;i<pts.length;i+=2){const a=pts[i],R=tw*(.5+.4*r());if(a[0]<-R||a[0]>bw+R||a[1]>bh+R||a[1]<-R*3)continue;puff(a[0]+(r()-.5)*tw*.4,a[1]+hh*(.95+.3*r()),R,.8,'#ffffff')}
 flat();g.strokeStyle=T.sand[0];g.lineWidth=.42;g.stroke(U.line);g.strokeStyle=T.grass[1];g.lineWidth=.2;g.stroke(U.line)}

// ---------- what stands where: worked out once for each land and plot size, in grid units ----------
const LDJ={y:5}; // the jetty's line
function ldScatter(T,p){const key=LD.k+p.n+'|'+LD.M;if(LD.key===key)return LD.D;LD.key=key;const r=rng(1207+LD.k.length*37),L=T.look,list=[],far=[],mid=[],occ2=new Map(),pick=a=>a[r()*a.length|0];
 const VN={pine:4,grove:2,tree:2,rock:3,bush:2,flower:4,shroom:2,stump:2,cliff:2,mountain:3,rack:2,floe:2},SZ={grove:3,cliff:3,mountain:4,falls:3,bush:.6,tuft:.6,flower:.7,shroom:.7,rack:1.4,floe:2,jetty:4,ship:5};
 const add=(w,l,x,y,k,v,to)=>{const n=VN[w];(to||list).push({n:'land.'+w+'_'+l+(n?'_'+(v==null?r()*n|0:v):''),x,y,k:k||1,s:SZ[w]||1})};
 const cell=(x,y)=>(x>>1)+','+(y>>1),free=(x,y,R)=>{for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const q=occ2.get(((x>>1)+i)+','+((y>>1)+j));if(q)for(const o of q)if(Math.hypot(o[0]-x,o[1]-y)<R+o[2])return false}return true},take=(x,y,R)=>{const k=cell(x,y),q=occ2.get(k);q?q.push([x,y,R]):occ2.set(k,[[x,y,R]])};
 // far enough from the plot that nothing tall leans over it, or over the strip warriors land on. h: height, R: radius
 const clear=(x,y,h,R)=>{const f=Math.max(x-p.b,y-p.b),b=Math.max(p.a-x,p.a-y);return f>0&&f>=b?f-R>=1.6+h*1.22||(b>1.7+R&&f<=0):b-R>=1.65},trail=(x,y,R)=>!T.left&&y>p.b-1&&Math.abs(x-(N/2-1.4*Math.sin(Math.max(0,y-N)*.25)))<.9+R&&y<N+22||T.kind!=='cloud'&&x>p.b-1&&Math.abs(y-LDJ.y-1.2)<1.9+R;
 const ok=(x,y,h,R)=>clear(x,y,h,R)&&!ldWet(T,x,y,R+.55)&&!trail(x,y,R)&&free(x,y,R);
 // mountains: three rows behind the two far edges
 const X1=N+3,rowOf=(d,step,k,to)=>{for(let t=-d;t<78;t+=step*(.85+r()*.3)){const k2=k*(.85+r()*.35);if(t<78&&!(T.left&&t>N-1))add('mountain',T.mt,-d,t,k2,null,to);if(t>-d+step*.7&&t<X1-k2*1.6)add('mountain',T.mt,t,-d,k2,null,to)}to.sort((a,b)=>a.x+a.y-b.x-b.y)};
 rowOf(18.5,5.4,2.1,far);rowOf(12.4,4.3,1.65,mid);const nearR=[];rowOf(7.1,3.4,1.12,nearR);nearR.forEach(o=>{if(!(T.stream&&o.y>1&&o.y<8&&o.x<0)){list.push(o);take(o.x,o.y,1.9)}});
 if(T.stream){list.push({n:'land.falls_'+(vkHas('land.falls_'+L)?L:1),x:-4.75,y:4.1,k:1.12,s:3});take(-4.75,4.1,2);LD.falls=1}else LD.falls=0;
 // set pieces
 const Cl=L===2?1:L;for(const [x,y,v] of [[-3.4,14,0],[14,-3.7,1],[-4,24,1],[5,N+9,1],[N-2,N+12,0],[-3,N+14,0],[N+5+T.fw,N+4,1],[N+6+T.fw,-1,0],[-6,34,0],[18,N+22,1]])if(ok(x,y,1.7,1.5)){add('cliff',Cl,x,y,.95,v);take(x,y,1.45)}
 if(T.rocky)for(let i=0;i<26;i++){const x=-5+r()*46,y=-5+r()*46;if(ok(x,y,1.7,1.4)){add('cliff',3,x,y,.7+r()*.3);take(x,y,1.3)}}
 if(T.kind!=='cloud'&&T.fw!==5&&T.fw!==6){list.push({n:'land.jetty_'+(LD.k==='home'?LD.M<5?1:LD.M<9?2:3:LD.M<4?1:2),x:N+4.7,y:LDJ.y,k:1,s:4});for(const [x,y,v] of [[N+2.55,LDJ.y-2.6,0],[N+2.3,LDJ.y+4.1,1],[N+2.5,LDJ.y+10,0]])if(x-.6>p.b){if(x-.7>=p.b+1.2||1){add('rack',1,x,y,.85,v);take(x,y,.8)}}}
 const ring=L===5?[[-3.2,8],[8,-3.2],[-3.2,17],[17,-3.2],[N+2.9,3],[N+2.9,10],[N+2.9,17],[4,N+2.9],[11,N+2.9],[18,N+2.9]]:[[-2.9,11],[11,-3],[N+2.4,N+2.9]];for(const [x,y] of ring)if(!ldWet(T,x,y,.5)&&free(x,y,.4)){add('stone',L===5?5:1,x,y,.8);take(x,y,.5)}
 // the forest: whole groves where there's room, single trees between, thinner round the plot
 const nz=(x,y)=>Math.sin(x*.31+1.3)*Math.cos(y*.27-.6)+.6*Math.sin(x*.13-y*.17+2),dn=T.dens;
 for(let y=-6;y<82;y+=2.75)for(let x=-6;x<82;x+=2.75){if(Math.abs(x-y)>62)continue;const u=x+(r()-.5)*1.3,v=y+(r()-.5)*1.3,q=nz(u,v);if(q<.5-dn*.62||r()>.55+dn*.3)continue;if(ok(u,v,1.5,1.45)){add('grove',T.sandy?1:L,u,v,.92+r()*.16);take(u,v,1.3)}}
 for(let y=-5.5;y<82;y+=1.3)for(let x=-5.5;x<82;x+=1.3){if(Math.abs(x-y)>62)continue;const u=x+(r()-.5)*.9,v=y+(r()-.5)*.9,q=r(),far2=Math.max(u-N,v-N)>9;
  if(q<.34*dn){const m=pick(T.mix).split('_'),k=.8+r()*.35;let z=m[0]==='pine'?r()*4|0:r()*2|0;if(m[0]==='pine'&&z!==2&&!ok(u,v,1.9*k,.45))z=2;const h=m[0]==='pine'?[1.95,1.5,1.05,1.75][z]:[1.7,1.3][z];if(ok(u,v,h*k,.42)){add(m[0],m[1],u,v,k,z);take(u,v,.42);continue}}
  if(q>.93-(T.rocky?.16:0)&&ok(u,v,.8,.4)){add('rock',L,u,v,.75+r()*.5);take(u,v,.45);continue}
  if(far2&&r()<.5)continue;
  if(q>.80&&q<.86&&ok(u,v,.5,.4)&&!T.sandy&&L<5){add('stump',L===4?4:1,u,v,.75+r()*.15);take(u,v,.45);continue}
  if(q>.60&&q<.76&&ok(u,v,.45,.3)){add('bush',L===2?1:L,u,v,.9+r()*.4);take(u,v,.3);continue}
  if(q>.5&&q<.6&&L!==4&&!T.sandy&&ok(u,v,.1,.3)){add(T.shroom||r()<.2?'shroom':'flower',1,u,v,.9+r()*.3);take(u,v,.3);continue}
  if(ok(u,v,.1,.25)){add('tuft',L===2?1:L,u,v,.8+r()*.5)}}
 // rocks (or ice floes, or nothing) standing in the water
 if(T.kind!=='cloud')for(let i=0;i<(T.kind==='ice'?70:26);i++){const x=(T.left?-10:N)+r()*(T.left?64:20),y=-10+r()*60;if(ldWet(T,x,y,-1.6)&&!(T.stream&&x<2)&&!(x<N+13&&Math.abs(y-LDJ.y)<7)&&free(x,y,1.2)){T.kind==='ice'?add('floe',1,x,y,.7+r()*.6):add('rock',L,x,y,.9+r()*.6,r()*2|0);take(x,y,1.2)}}
 list.sort((a,b)=>a.x+a.y-b.x-b.y);return LD.D={list,far,mid}}

// ---------- the plot: a neat two-tone lawn, trodden paths and a kerb that gets grander with the Hall ----------
// Repainted only when the base, the plot, the land or the zoom changes (grCheck, called once a frame, compares a cheap hash).
const GR={c:null,h:0,wait:0,ox:0,oy:0,tw:1,x:0,y:0,w:0,h2:0,pw:0,ph:0,net:null,M:1,p:null};
function grHash(S){let h=(S.M*31+(S.b?1000:0))|0;for(const o of S.list){const t=o.t;h=(Math.imul(h,31)+t.charCodeAt(0)*7+t.charCodeAt(1)*13+t.length+o.x*2+o.y*176)|0}return h}
function grCheck(dt){if(CAM.busy||SEL&&SEL.moving||typeof EDIT!=='undefined'&&EDIT&&EDIT.drag)return;const S=strScene();if(S.k!==LD.k||S.M!==LD.M||S.p.n!==LD.p.n){paintBg();return}const h=grHash(S);if(h===GR.h){GR.wait=0;return}
 GR.wait+=dt;if(GR.wait<.25&&GR.net)return;GR.wait=0;grPaint(S,h);bgBlit()}
// ---------- paths: a tree of lanes from the Hall's front to every building, plus the main avenue to the plot's edge ----------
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

function grPaint(S,h){S=S||strScene();h=h==null?grHash(S):h;const {M,p,list}=S,q=BGo.q,e=.6,x0=ox+(p.a-p.b-2*e)*tw/2,x1=ox+(p.b-p.a+2*e)*tw/2,y0=oy+(p.a-e)*th-tw*.4,y1=oy+(p.b+e)*th+tw*.2;
 // only the part of the plot inside the painted window
 const l=Math.max(x0,ox-BGo.ox),t=Math.max(y0,oy-BGo.oy),w=Math.max(1,Math.min(x1,ox-BGo.ox+BGo.w)-l),hh=Math.max(1,Math.min(y1,oy-BGo.oy+BGo.h)-t);
 if(!GR.c)GR.c=document.createElement('canvas');const pw=Math.ceil(w*q),ph=Math.ceil(hh*q);if(GR.c.width<pw||GR.c.height<ph||GR.c.width>pw*1.6){GR.c.width=pw;GR.c.height=ph}
 const g=GR.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GR.c.width,GR.c.height);
 const keep=[cx,ox,oy],net=strNet(list,p);cx=g;ox-=l;oy-=t;GR.net=net;GR.M=M;GR.p=p;
 try{grLawn(g,LD.T,M,p,net,q);g.setTransform(q,0,0,q,0,0);grKerb(LD.T,M,p,net.gate)}catch(x){console.warn('ground',x)}finally{cx=keep[0];ox=keep[1];oy=keep[2]}
 Object.assign(GR,{h,ox:ox-l,oy:oy-t,tw,x:0,y:0,w:pw/q,pw,ph});GR.h2=ph/q;if(typeof lifeReset==='function')lifeReset(net)}
function grLawn(g,T,M,p,net,q){const {a,b,n}=p,[c1,c2]=T.plot,r=rng(77),T5=Math.min(4,(M-1)>>1);ldFlat(g,q);g.lineCap=g.lineJoin='round';
 g.save();g.beginPath();g.rect(a-.05,a-.05,n+.1,n+.1);g.clip();g.fillStyle=ldPat(g,LD.k==='reach'?'sand':'grass',[c2,arSh(c2,.12),arSh(c2,-.08)]);g.fillRect(a-.1,a-.1,n+.2,n+.2);
 g.fillStyle=arRGBA(arSh(c1,.1),.62);for(let y=0;y<n;y++)for(let x=y%2;x<n;x+=2)g.fillRect(a+x,a+y,1,1);
 for(let i=0;i<n*1.6;i++){const x=a+r()*n,y=a+r()*n,R=1+r()*2.4,z=g.createRadialGradient(x,y,0,x,y,R),c=r()<.5?'255,255,210':arHex(T.grass[2]).join();z.addColorStop(0,`rgba(${c},.13)`);z.addColorStop(1,`rgba(${c},0)`);g.fillStyle=z;g.fillRect(x-R,y-R,2*R,2*R)}
 // paths: trodden earth, then gravel, then pale flags
 const D=T.look===4||T.look===5?T.dirt:[T.dirt,T.dirt,['#d3bf93','#a8905f'],['#cfcbbd','#99968c'],['#f0e6cd','#c9a24a']][T5],av=net.av.length>1?grRound([...net.av,[net.gate[0]+(net.gate[0]>b-.6?1:0),net.gate[1]+(net.gate[1]>b-.6?1:0)]],.45):null,ln=net.ln.map(z=>grRound(z,.24)),wide=.62+.05*T5,thin=.27+.035*T5;
 const st=(c,W1,W2)=>{g.strokeStyle=c;g.lineWidth=W2;for(const z of ln)g.stroke(z);if(av){g.lineWidth=W1;g.stroke(av)}};g.globalAlpha=.4;st(D[1],wide+.16,thin+.13);g.globalAlpha=T5>2?.95:.85;st(ldPat(g,'dirt',[D[0],arSh(D[0],.16),D[1]]),wide,thin);g.globalAlpha=1;
 // daisies
 if(T.look!==4)for(let i=0;i<n*3;i++){const x=a+r()*n,y=a+r()*n;if(net.cells.has(LNK(x*2|0,y*2|0)))continue;const c=['#ffffff','#fff2a8','#ffd0dd'][i%3];for(let j=0;j<3;j++){g.fillStyle=arRGBA(c,.9);g.beginPath();g.arc(x+(r()-.5)*.4,y+(r()-.5)*.4,.035,0,7);g.fill()}}
 g.restore()}
// logs, sawn timber, cut stone, dark stone with iron, white stone with gold: one low course round the plot, with a gap at the gate
const LDK=[['#b98a55','#94683a','#6e4a28'],['#d39a5a','#ad6f38','#7f4c26'],['#d3d7da','#a9afb6','#7d838d'],['#8f98a6','#6d7582','#4b525e'],['#fffaf0','#e6dcc6','#b9ab8f']];
function grKerb(T,M,p,gate){const k=Math.min(4,(M-1)>>1),C=T.look===4&&k<2?['#ffffff','#b48555','#7f5634']:LDK[k],{a,b,n}=p,w=.17,h=tw*[.09,.10,.10,.12,.12][k],inG=(x,y)=>gate&&Math.hypot(x-(gate[0]>b-.6?b:gate[0]),y-(gate[1]>b-.6?b:gate[1]))<.95,r=rng(5+k);
 const bx=(x,y,W1,D1,h1,c)=>{const Z=(u,v,z)=>{const q=P(u,v);return [q[0],q[1]-z]};poly([Z(x,y+D1,0),Z(x+W1,y+D1,0),Z(x+W1,y+D1,h1),Z(x,y+D1,h1)],c[1]);poly([Z(x+W1,y+D1,0),Z(x+W1,y,0),Z(x+W1,y,h1),Z(x+W1,y+D1,h1)],c[2]);poly([Z(x,y,h1),Z(x+W1,y,h1),Z(x+W1,y+D1,h1),Z(x,y+D1,h1)],c[0])};
 const side=(alX,at)=>{const L=k===1?2:1;for(let i=0;i<n;i+=L){const u=a+i,len=Math.min(L,n-i),mx=alX?u+len/2:at,my=alX?at:u+len/2;if(at>b-.1&&(inG(alX?u:at,alX?at:u)||inG(alX?u+len:at,alX?at:u+len)||inG(mx,my)))continue;const j=k?0:(r()-.5)*.05,g0=k===4?.015:.035,hh=h*(k?1:.85+r()*.3);alX?bx(u+g0,at+j,len-2*g0,w,hh,C):bx(at+j,u+g0,w,len-2*g0,hh,C);
   if(k===4&&i%2===0){const c=alX?[u+len/2-.09,at+w/2-.09]:[at+w/2-.09,u+len/2-.09];cx.save();const q=P(c[0],c[1]);cx.translate(0,-hh);poly([q,P(c[0]+.18,c[1]),P(c[0]+.18,c[1]+.18),P(c[0],c[1]+.18)],'#ffc22e');cx.restore()}}};
 side(true,a-w-.02);side(false,a-w-.02);const post=(x,y)=>bx(x-.13,y-.13,.26,.26,h*2.1,k===4?['#ffd75e','#ffc22e','#d9930f']:C);post(a-.1,a-.1);post(b+.1,a-.1);post(a-.1,b+.1);side(true,b+.02);side(false,b+.02);post(b+.1,b+.1);
 if(gate){const bot=gate[1]>b-.6;for(const s of [-1,1]){const x=bot?gate[0]+s*.95:b+.1,y=bot?b+.1:gate[1]+s*.95;post(x,y)}}}
