// ---------- view ----------
// Isometric night city (Gotham-style mood; no DC names or marks). Grid (x,y) -> screen through P. The camera (zoom = tw, pan = ox/oy)
// lives in those globals, so P/inv/foot/HU always agree and tap picking keeps working at any zoom.
// Speed: the city is painted once into a big background canvas (re-blitted while panning), buildings are cached as sprites per
// type+level, and only the moving bits (turret heads, searchlights, rain, steam, neon) are drawn every frame.
let W=0,H=0,DPR=1,tw=40,th=20,ox=0,oy=0,cx,cv,bg=null,TIME=0,shake=0;
// as sharp as the phone's own screen. A phone that can't keep up drops to 2 by itself (dprWatch)
let DPRMAX=3,DPRT=0,DPRE=.016;
function dprWatch(dt){if(DPR<=2||document.hidden||TIME<6||CAM.busy)return;DPRE+=(dt-DPRE)*.03;DPRT=DPRE>.026?DPRT+dt:0;if(DPRT>3){DPRMAX=2;DPRT=0;layout();if(typeof uiLay==='function'&&BATTLE)uiLay()}}
const CAM={z:1,fit:30,busy:false,dirty:false,init:false,mode:null,view:{l:0,r:0,t:0,b:0}};
function layout(){cv=$('cv');DPR=Math.min(DPRMAX,devicePixelRatio||1);
 const v0=CAM.view,g0=CAM.init?inv((v0.l+v0.r)/2,(v0.t+v0.b)/2):null;
 W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cx=cv.getContext('2d');cv.style.touchAction='none';
 const short=H<500,top=short?52:64,dock=short?70:86,sa=typeof SAFE!=='undefined'&&SAFE||[0,0,0,0];CAM.view={l:8+sa[3],r:W-8-sa[1],t:top+4+sa[0],b:H-dock-4-sa[2]};
 const aw=CAM.view.r-CAM.view.l,ah=CAM.view.b-CAM.view.t;
 camFit();SPR.clear();ARSM.b=0;
 if(!g0){CAM.init=true;camReset(true)}else{camSet(CAM.z);camCenter(g0.x,g0.y)}
 paintBg();if(typeof checkTurn==='function')checkTurn()}
const P=(x,y)=>[ox+(x-y)*tw/2,oy+(x+y)*th/2];
const HU=f=>f*tw*.62; // building height unit
function inv(sx,sy){const a=(sx-ox)/(tw/2),b=(sy-oy)/(th/2);return {x:(a+b)/2,y:(b-a)/2}}
function poly(pts,fill){cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}}
const up=(p,h)=>[p[0],p[1]-h];
// footprint corners (top, right, bottom, left) of an s x s footprint inset by ins cells
function foot(x,y,s,ins){return [P(x+ins,y+ins),P(x+s-ins,y+ins),P(x+s-ins,y+s-ins),P(x+ins,y+s-ins)]}
function prism(x,y,s,ins,h,top,left,right,g){const [a,b,c,d]=foot(x,y,s,ins);
 poly([d,c,up(c,h),up(d,h)],left);poly([c,b,up(b,h),up(c,h)],right);poly([up(a,h),up(b,h),up(c,h),up(d,h)],top);return [a,b,c,d]}
// a rectangle on a face: p0->p1 along the bottom edge, v measured up the face (0..1 of h)
function onFace(p0,p1,h,u0,u1,v0,v1,fill){const L=(u,v)=>[p0[0]+(p1[0]-p0[0])*u,p0[1]+(p1[1]-p0[1])*u-h*v];poly([L(u0,v0),L(u1,v0),L(u1,v1),L(u0,v1)],fill)}
function windows(p0,p1,h,cols,rows,seed,on,y0,y1){const r=rng(seed);const cw=1/(cols*2+1),rh=(y1-y0)/(rows*2+1);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const L=r()<on,u=cw*(1+i*2),v=y0+rh*(1+j*2);onFace(p0,p1,h,u,u+cw,v,v+rh,L?'#ffcf7a':'#171a21');if(L){cx.save();cx.globalCompositeOperation='lighter';onFace(p0,p1,h,u-cw*.4,u+cw*1.4,v-rh*.4,v+rh*1.4,'rgba(255,190,100,.12)');cx.restore()}}}
// height in px of a building at its level (B[t].h may be a number or an array by level)
function hOf(o){const t=B[o.t]||{},h=t.h;const f=Array.isArray(h)?h[Math.max(0,Math.min(h.length,o.l||1)-1)]:h;return HU(f==null?.5:f)}

// ---------- camera: drag to pan, pinch / wheel to zoom; a tap (small movement) still reaches the game ----------
const camZmin=()=>.9,camZmax=()=>Math.max(1.6,86/CAM.fit);
function camSet(z){CAM.z=Math.max(camZmin(),Math.min(camZmax(),z));tw=CAM.fit*CAM.z;th=tw/2}
function camDefZ(){const want=(W<900||H<560)?38:44;return CAM.fit<want?Math.min(2.4,want/CAM.fit):1}
function camCenter(gx,gy){const v=CAM.view;ox=(v.l+v.r)/2-(gx-gy)*tw/2;oy=(v.t+v.b)/2-(gx+gy)*th/2;camClamp()}
function camClamp(){const v=CAM.view,pad=tw*1.2,c=(lo,hi,mid)=>lo>hi?mid:Math.max(lo,Math.min(hi,mid));
 const wX=N*tw,wY=N*th+tw*.8;
 ox=wX<=v.r-v.l?(v.l+v.r)/2:c(v.r-pad-wX/2,v.l+pad+wX/2,ox);
 const cY=(v.t+v.b)/2-(N*th-tw*.8)/2;oy=wY<=v.b-v.t?cY:c(v.b-pad-N*th,v.t+pad+tw*.8,oy)}
// fit the land on screen (your plot, or the enemy's), not the whole 22 units. camRefit() after the plot has grown
function camFit(){const v=CAM.view;let n=N;try{n=curPlot().n}catch(e){}CAM.fit=Math.max(12,Math.min((v.r-v.l)/(n+1),2*(v.b-v.t)/(n+2)))}
function camRefit(){const f=CAM.fit;camFit();if(Math.abs(f-CAM.fit)>.01){SPR.clear();camSet(CAM.z);camReset()}}
function camReset(noPaint){camFit();camSet(camDefZ());let gx=N/2,gy=N/2,lift=.4;const b=typeof BATTLE!=='undefined'&&BATTLE;
 if(!b&&typeof G!=='undefined'&&G&&G.b){const m=G.b.find(o=>o.t==='th');if(m){const s=(B.th&&B.th.sz)||2;gx=m.x+s/2;gy=m.y+s/2;lift=.4+.16*Math.min(10,m.l||1)}}
 camCenter(gx-lift,gy-lift);if(!noPaint){clearTimeout(camT);CAM.busy=false;paintBg()}}
function camPan(dx,dy){ox+=dx;oy+=dy;camClamp();camMoved()}
function camZoom(z,fx,fy){const g=inv(fx,fy);camSet(z);ox=fx-(g.x-g.y)*tw/2;oy=fy-(g.x+g.y)*th/2;camClamp();camMoved()}
let camT=0;
// slide the view so a building sits in the middle, or as close as the edge of the land allows. Any other camera move (drag, pinch, reset) takes over
let CGL=null;
function camGlide(o){const s=B[o.t].sz||1,v=CAM.view,c=P(o.x+s/2,o.y+s/2),x0=ox,y0=oy;
 ox+=(v.l+v.r)/2-c[0];oy+=(v.t+v.b)/2-(c[1]-(pickH(o)-s*th/2)/2);camClamp();const x1=ox,y1=oy;CGL=null;
 if(Math.hypot(x1-x0,y1-y0)<2){ox=x0;oy=y0;return}if(RM){camMoved();return}
 ox=x0;oy=y0;CGL={x0,y0,x1,y1,x:x0,y:y0,tw,t:0,d:Math.min(.55,.3+Math.hypot(x1-x0,y1-y0)/2200)}}
function camGlideStep(dt){const g=CGL;if(!g)return;if(ox!==g.x||oy!==g.y||tw!==g.tw||BATTLE||RESULT){CGL=null;return}
 g.t+=dt;const k=Math.min(1,g.t/g.d),e=1-Math.pow(1-k,3);ox=g.x=g.x0+(g.x1-g.x0)*e;oy=g.y=g.y0+(g.y1-g.y0)*e;if(k>=1)CGL=null;camMoved()}
function camMoved(){CAM.busy=true;bgBlit();clearTimeout(camT);camT=setTimeout(()=>{CAM.busy=false;if(CAM.dirty)paintBg()},170)}
{const GP=new Map();let GD=null;
 const pair=()=>{const [a,b]=[...GP.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y)||1,mx:(a.x+b.x)/2,my:(a.y+b.y)/2}};
 addEventListener('pointerdown',e=>{const c=$('cv');if(e.target!==c||!e.isTrusted)return;e.stopPropagation();CGL=null;
  GP.set(e.pointerId,{x:e.clientX,y:e.clientY});try{c.setPointerCapture(e.pointerId)}catch(x){}
  if(GP.size===1)GD={id:e.pointerId,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,pinch:false,type:e.pointerType};
  else if(GD&&GP.size===2){const p=pair();GD.moved=true;GD.pinch=true;GD.d0=p.d;GD.z0=CAM.z;GD.mx=p.mx;GD.my=p.my}},true);
 addEventListener('pointermove',e=>{const p=GP.get(e.pointerId);if(!p||!GD)return;p.x=e.clientX;p.y=e.clientY;
  if(GD.pinch&&GP.size>=2){const q=pair();camPan(q.mx-GD.mx,q.my-GD.my);camZoom(GD.z0*q.d/GD.d0,q.mx,q.my);GD.mx=q.mx;GD.my=q.my;return}
  if(e.pointerId!==GD.id)return;
  if(!GD.moved&&Math.hypot(e.clientX-GD.sx,e.clientY-GD.sy)>(GD.type==='mouse'?5:10))GD.moved=true;
  if(GD.moved)camPan(e.clientX-GD.lx,e.clientY-GD.ly);GD.lx=e.clientX;GD.ly=e.clientY},true);
 const end=e=>{if(!GP.has(e.pointerId))return;GP.delete(e.pointerId);
  if(GD&&!GD.moved&&e.type==='pointerup'&&e.pointerId===GD.id){const c=$('cv');try{c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,clientX:GD.sx,clientY:GD.sy,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:true,button:0}))}catch(x){}}
  if(!GP.size)GD=null;else if(GD&&GP.size===1){const [id,q]=[...GP.entries()][0];GD.id=id;GD.lx=q.x;GD.ly=q.y;GD.pinch=false;GD.moved=true}};
 addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
 $('cv').addEventListener('wheel',e=>{e.preventDefault();const f=Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016));camZoom(CAM.z*f,e.clientX,e.clientY)},{passive:false});
 window.camReset=()=>camReset();
 window.siegeCam=(z,gx,gy)=>{if(z)camSet(z);if(gx!=null)camCenter(gx,gy);paintBg();return {z:CAM.z,tw}}}

// ---------- colour + drawing helpers (shared by the city and the buildings) ----------
const arHexC={};
function arHex(c){if(arHexC[c])return arHexC[c];let s=c.replace('#','');if(s.length===3)s=s.split('').map(q=>q+q).join('');const n=parseInt(s.slice(0,6),16);return arHexC[c]=[n>>16&255,n>>8&255,n&255]}
function arMix(a,b,t){const A=arHex(a),C=arHex(b);return '#'+A.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(C[i]-v)*t))).toString(16).padStart(2,'0')).join('')}
const arSh=(c,t)=>t>0?arMix(c,'#ffffff',t):arMix(c,'#000000',-t);
const arRGBA=(c,a)=>{const h=arHex(c);return `rgba(${h[0]},${h[1]},${h[2]},${a})`};
const Pz=(x,y,z)=>{const p=P(x,y);return [p[0],p[1]-z]};
const arL=(p0,p1,z,h)=>(u,v)=>[p0[0]+(p1[0]-p0[0])*u,p0[1]+(p1[1]-p0[1])*u-z-h*v];
function arQ(L,u0,u1,v0,v1,f){poly([L(u0,v0),L(u1,v0),L(u1,v1),L(u0,v1)],f)}
function arLn(pts,c,w){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.stroke()}
function arRR(x,y,w,h,r){r=Math.min(r,w/2,h/2);cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function arGlow(x,y,r,c,a){const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,arRGBA(c,a));g.addColorStop(1,arRGBA(c,0));cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2)}
// a vertical face from p0 to p1 (ground points), raised z, h tall, shaded bottom (warm street bounce) to top (cool sky)
function arFace(p0,p1,z,h,c,pat,seed){const q=[[p0[0],p0[1]-z],[p1[0],p1[1]-z],[p1[0],p1[1]-z-h],[p0[0],p0[1]-z-h]];
 if(h<1.5){poly(q,c);return}const mx=(p0[0]+p1[0])/2,my=(p0[1]+p1[1])/2-z,g=cx.createLinearGradient(mx,my,mx,my-h);
 g.addColorStop(0,arMix(arSh(c,-.32),'#ff9a40',.05));g.addColorStop(.5,c);g.addColorStop(1,arSh(c,.08));poly(q,g);if(pat)arPat(p0,p1,z,h,pat,seed)}
function arPat(p0,p1,z,h,pat,seed){const L=arL(p0,p1,z,h),fl=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),r=rng((seed|0)+7),lw=Math.max(.5,tw*.011);cx.lineWidth=lw;
 const hl=(rows)=>{cx.beginPath();for(let j=1;j<rows;j++){const a=L(0,j/rows),b=L(1,j/rows);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.stroke()};
 const blocks=(rows,cols,joint,var1)=>{for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){const o=(j%2)*.5/cols,u0=Math.max(0,i/cols+o),u1=Math.min(1,(i+1)/cols+o);if(u1<=u0)continue;if(r()<var1)arQ(L,u0,u1,j/rows,(j+1)/rows,r()<.55?'rgba(0,0,0,.16)':'rgba(255,225,190,.06)')}
  cx.strokeStyle=joint;hl(rows);cx.beginPath();for(let j=0;j<rows;j++)for(let i=0;i<=cols;i++){const u=i/cols+(j%2)*.5/cols;if(u<=.01||u>=.99)continue;const a=L(u,j/rows),b=L(u,(j+1)/rows);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.stroke()};
 if(pat==='brick')blocks(Math.max(2,Math.round(h/(tw*.045))),Math.max(2,Math.round(fl/(tw*.09))),'rgba(0,0,0,.32)',.22);
 else if(pat==='stone'){blocks(Math.max(2,Math.round(h/(tw*.1))),Math.max(1,Math.round(fl/(tw*.2))),'rgba(0,0,0,.38)',.35);cx.strokeStyle='rgba(255,255,255,.05)';const rows=Math.max(2,Math.round(h/(tw*.1)));cx.beginPath();for(let j=1;j<rows;j++){const a=L(0,j/rows-.012),b=L(1,j/rows-.012);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.stroke()}
 else if(pat==='conc'){cx.strokeStyle='rgba(0,0,0,.22)';const c2=Math.max(1,Math.round(fl/(tw*.28)));cx.beginPath();for(let i=1;i<c2;i++){const a=L(i/c2,0),b=L(i/c2,1);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.stroke();hl(2);
  for(let k=0;k<3;k++){const u=r()*.9,w=.02+r()*.05;arQ(L,u,u+w,.25+r()*.5,1,'rgba(0,0,0,.12)')}}
 else if(pat==='gran'){cx.strokeStyle='rgba(255,255,255,.05)';const c2=Math.max(2,Math.round(fl/(tw*.16)));cx.beginPath();for(let i=1;i<c2;i++){const a=L(i/c2,0),b=L(i/c2,1);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.stroke();poly([L(.12,0),L(.3,0),L(.55,1),L(.37,1)],'rgba(255,255,255,.035)')}
 else if(pat==='iron'){const rows=Math.max(1,Math.round(h/(tw*.12))),cols=Math.max(1,Math.round(fl/(tw*.18)));cx.strokeStyle='rgba(0,0,0,.4)';hl(rows);cx.beginPath();for(let i=1;i<cols;i++){const a=L(i/cols,0),b=L(i/cols,1);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.stroke();
  cx.fillStyle='rgba(255,255,255,.16)';const rs=Math.max(.8,tw*.014);for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const p=L(Math.min(.97,Math.max(.03,i/cols)),Math.min(.95,Math.max(.05,j/rows)));cx.fillRect(p[0]-rs/2,p[1]-rs/2,rs,rs)}}
 else if(pat==='corr'){const n=Math.max(3,Math.round(fl/(tw*.035)));cx.beginPath();for(let i=1;i<n;i+=2){const a=L(i/n,0),b=L(i/n,1);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.strokeStyle='rgba(0,0,0,.28)';cx.stroke();cx.beginPath();for(let i=2;i<n;i+=2){const a=L(i/n,0),b=L(i/n,1);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])}cx.strokeStyle='rgba(255,255,255,.07)';cx.stroke()}}
// a box on footprint [x,x+w] x [y,y+d] from height z to z+h, with material m {t,l,r,pat}
function arBox(x,y,w,d,z,h,m,o={}){const A=P(x,y),Bp=P(x+w,y),C=P(x+w,y+d),D=P(x,y+d),pat=o.pat===undefined?m.pat:o.pat,sd=o.seed==null?((x*7+y*13)*10|0):o.seed;
 arFace(D,C,z,h,m.l,pat,sd);arFace(C,Bp,z,h,m.r,pat,sd+1);const Z=z+h,T=[[A[0],A[1]-Z],[Bp[0],Bp[1]-Z],[C[0],C[1]-Z],[D[0],D[1]-Z]];poly(T,o.top||m.t);
 if(o.rim!==false&&h>.5){const lw=Math.max(.6,tw*.012);arLn([T[3],T[2],T[1]],'rgba(200,214,240,.2)',lw);arLn([[C[0],C[1]-z],T[2]],'rgba(255,255,255,.06)',lw)}
 return {A,B:Bp,C,D,z,h,Z,T,lf:arL(D,C,z,h),rf:arL(C,Bp,z,h)}}
function arInset(x,y,w,d,Z,ins,c){poly([Pz(x+ins,y+ins,Z),Pz(x+w-ins,y+ins,Z),Pz(x+w-ins,y+d-ins,Z),Pz(x+ins,y+d-ins,Z)],c)}
// square pyramid centred on (gx,gy), half width hw (grid), from z up h px
function arPyr(gx,gy,hw,z,h,cl,cr,tip){const C=Pz(gx+hw,gy+hw,z),Bp=Pz(gx+hw,gy-hw,z),D=Pz(gx-hw,gy+hw,z),p=P(gx,gy),T=[p[0],p[1]-z-h];
 poly([D,C,T],cl);poly([C,Bp,T],cr);arLn([C,T],'rgba(255,255,255,.08)',Math.max(.5,tw*.01));
 if(tip){arLn([T,[T[0],T[1]-tw*.12]],tip,Math.max(1,tw*.02));cx.fillStyle=tip;cx.beginPath();cx.arc(T[0],T[1]-tw*.12,Math.max(1,tw*.025),0,7);cx.fill()}return T}
// hip roof: base rect at z, top rect inset by k (fraction), h tall
function arHip(x,y,w,d,z,h,k,cl,cr,ct){const iw=w*k,id=d*k,a=Pz(x,y,z),b=Pz(x+w,y,z),c=Pz(x+w,y+d,z),dd=Pz(x,y+d,z),A=Pz(x+iw,y+id,z+h),Bq=Pz(x+w-iw,y+id,z+h),C=Pz(x+w-iw,y+d-id,z+h),D=Pz(x+iw,y+d-id,z+h);
 poly([a,b,Bq,A],arSh(ct,-.1));poly([dd,a,A,D],arSh(cl,-.15));poly([A,Bq,C,D],ct);poly([dd,c,C,D],cl);poly([c,b,Bq,C],cr);arLn([c,C],'rgba(255,255,255,.08)',Math.max(.5,tw*.01));arLn([D,C,Bq],'rgba(200,214,240,.16)',Math.max(.5,tw*.01));return {A,B:Bq,C,D,dd,c,b}}
// gable roof, ridge along x
function arGable(x,y,w,d,z,h,cs,cg){const a=Pz(x,y,z),b=Pz(x+w,y,z),c=Pz(x+w,y+d,z),dd=Pz(x,y+d,z),r0=Pz(x,y+d/2,z+h),r1=Pz(x+w,y+d/2,z+h);
 poly([a,b,r1,r0],arSh(cs,-.2));poly([dd,c,r1,r0],cs);poly([c,b,r1],cg);arLn([r0,r1],'rgba(210,220,240,.22)',Math.max(.6,tw*.014));arLn([dd,c],'rgba(0,0,0,.35)',Math.max(.6,tw*.014))}
function arCyl(gx,gy,r,z,h,c,top){const p=P(gx,gy),px=p[0],py=p[1]-z,rx=r*tw*.7071,ry=r*th*.7071,g=cx.createLinearGradient(px-rx,0,px+rx,0);
 g.addColorStop(0,arSh(c,.14));g.addColorStop(.4,c);g.addColorStop(1,arSh(c,-.5));cx.fillStyle=g;cx.beginPath();cx.moveTo(px-rx,py-h);cx.lineTo(px-rx,py);cx.ellipse(px,py,rx,ry,0,Math.PI,0,true);cx.lineTo(px+rx,py-h);cx.closePath();cx.fill();
 if(top!==null){cx.fillStyle=top||arSh(c,.1);cx.beginPath();cx.ellipse(px,py-h,rx,ry,0,0,Math.PI*2);cx.fill()}return {px,py,rx,ry,h}}
function arCylBand(k,v,c,w){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.ellipse(k.px,k.py-v,k.rx,k.ry,0,0,Math.PI);cx.stroke()}
const WCOL=['#ffcf7a','#ffd88e','#f6b55e','#ffe3a6','#f2a85a','#ffc46b'];
function arWin(L,cols,rows,seed,on,v0,v1,o={}){const r=rng((seed|0)+3),cw=.5/cols*(o.w||1),rh=(v1-v0)/rows,glow=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const uc=(i+.5)/cols,u0=uc-cw/2,u1=uc+cw/2,va=v0+rh*.2,vb=va+rh*(o.ht||.56),lit=r()<on,col=lit?WCOL[(r()*WCOL.length)|0]:(o.dark||'#0f1117');
  const pts=o.arch?[L(u0,va),L(u1,va),L(u1,vb),L(uc,vb+(vb-va)*.34),L(u0,vb)]:[L(u0,va),L(u1,va),L(u1,vb),L(u0,vb)];poly(pts,col);
  if(!lit){poly([L(u0,vb-(vb-va)*.25),L(u1,vb-(vb-va)*.25),L(u1,vb),L(u0,vb)],'rgba(120,140,190,.10)')}
  else{if(o.mull)arLn([L(uc,va),L(uc,vb)],'rgba(40,25,10,.55)',Math.max(.5,tw*.01));glow.push([u0,u1,va,vb])}
  if(o.sill)arLn([L(u0-cw*.15,va),L(u1+cw*.15,va)],o.sill===1?'rgba(200,205,215,.35)':o.sill,Math.max(.6,tw*.014))}
 if(glow.length){cx.save();cx.globalCompositeOperation='lighter';glow.forEach(([u0,u1,va,vb])=>{const w=(u1-u0)*.6,hh=(vb-va)*.45;arQ(L,u0-w,u1+w,va-hh,vb+hh,'rgba(255,165,70,.11)')});cx.restore()}}
function arShadow(s,k){const p=P(s/2,s/2),rx=s*tw*.66*(k||1),g=cx.createRadialGradient(p[0],p[1],0,p[0],p[1],rx);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.7,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');
 cx.save();cx.translate(p[0],p[1]);cx.scale(1,.5);cx.translate(-p[0],-p[1]);cx.fillStyle=g;cx.beginPath();cx.arc(p[0],p[1],rx,0,7);cx.fill();cx.restore();poly(foot(0,0,s,.03),'rgba(0,0,0,.28)')}

// ---------- buildings: cached sprites + live parts ----------
const SPR=new Map(),ARSM={b:0,max:80e6};
// s: footprint painted, up: room above the footprint's middle (tile sizes), pad: room at the sides. Oldest unused pictures are dropped past ARSM.max bytes.
function arSprite(key,s,paint,up2,pad2){let sp=SPR.get(key);const lt=LT();if(sp){sp.u=TIME;if(sp.tw===tw&&sp.lt===lt||ARB<=0||CAM.busy)return sp}ARB--;
 const pad=Math.ceil(tw*(pad2||.55)),upx=Math.ceil(tw*(up2||(key.startsWith('w')?1.3:2.2+s*1.7))),w=Math.ceil(s*tw+pad*2),h=Math.ceil(s*th+upx+Math.min(pad,tw*.4)),c=sp&&sp.c||document.createElement('canvas');
 c.width=Math.ceil(w*DPR);c.height=Math.ceil(h*DPR);const g=c.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);
 const keep=[cx,ox,oy];cx=g;ox=pad+s*tw/2;oy=upx;try{paint()}catch(e){console.warn('sprite',key,e)}finally{cx=keep[0];ox=keep[1];oy=keep[2]}
 if(sp)ARSM.b-=sp.n;sp={c,w,h,ax:pad+s*tw/2,ay:upx,tw,lt,u:TIME,n:c.width*c.height*4};ARSM.b+=sp.n;SPR.set(key,sp);if(ARSM.b>ARSM.max)arTrim();return sp}
function arTrim(){const a=[...SPR.entries()].filter(q=>TIME-q[1].u>3).sort((p,q)=>p[1].u-q[1].u);for(const [k,sp] of a){if(ARSM.b<ARSM.max*.7)break;SPR.delete(k);ARSM.b-=sp.n;sp.c.width=sp.c.height=0}}
function arBlit(sp,x,y){const p=P(x,y),k=tw/sp.tw;cx.drawImage(sp.c,p[0]-sp.ax*k,p[1]-sp.ay*k,sp.w*k,sp.h*k)}
const ARW={s:new Set(),list:null,t:-1,n:-1};
function arWallMask(o){const list=(typeof BATTLE!=='undefined'&&BATTLE)?BATTLE.b:(typeof G!=='undefined'&&G?G.b:[]);
 if(ARW.list!==list||ARW.t!==TIME||ARW.n!==list.length){ARW.s=new Set();for(const q of list)if(q.t==='wall'&&!q.dead)ARW.s.add(q.x+','+q.y);ARW.list=list;ARW.t=TIME;ARW.n=list.length}
 const S=ARW.s,h=(dx,dy)=>S.has((o.x+dx*CELL)+','+(o.y+dy*CELL));return (h(-1,0)?1:0)|(h(0,-1)?2:0)|(h(1,0)?4:0)|(h(0,1)?8:0)}
// sprite cache key + painter for a building (shared by drawing and tap picking)
function arKey(o){const t=B[o.t]||{},s=arS(o),l=Math.max(1,o.l|0||1);
 if(o.t==='wall'){const m=arWallMask(o);return ['wall|'+l+'|'+m,()=>arWall(l,m,o)]}
 if(typeof ARP!=='undefined'&&ARP[o.t]){const v=ARV[o.t]?ARV[o.t](o,l):0;return [o.t+'|'+l+(v?'|'+v:''),()=>ARP[o.t](l,o,v)]}
 return ['gen|'+o.t+'|'+l+'|'+s,()=>arGeneric(l,o,s)]}
// is screen point (sx,sy) on a painted pixel of this building's cached sprite? null = no sprite cached yet
function arSpriteHit(o,sx,sy){const vn=vkOf(o),sp=vn?vkSp(vn):SPR.get(arKey(o)[0]);if(!sp)return null;const p=P(o.x,o.y),k=tw*arK(o)/sp.tw,lx=(sx-(p[0]-sp.ax*k))/k,ly=(sy-(p[1]-sp.ay*k))/k;
 if(lx<0||ly<0||lx>=sp.w||ly>=sp.h)return false;const r=sp.c.width/sp.w;
 try{const g=sp.c.getContext('2d'),d=g.getImageData(Math.floor(lx*r),Math.floor(ly*r),1,1).data;return d[3]>205}catch(e){return null}}
// Art is painted for a footprint of B.asz units and drawn at B.sz: inside arScaled the tile size and the position are scaled
// together, so painters and live parts never need to know.
const arK=o=>{const t=B[o.t]||{};return (t.sz||1)/(t.asz||t.sz||1)};
const arS=o=>{const t=B[o.t]||{};return t.asz||t.sz||1};
const hOut=o=>hOf(o)*arK(o); // height on screen, for code outside the painters
function arScaled(o,fn){const k=arK(o);if(k===1)return fn(o);const a=tw,b=th;tw*=k;th*=k;try{const q=Object.create(o);q.x=o.x/k;q.y=o.y/k;return fn(q)}finally{tw=a;th=b}}
// room a building's picture needs above its middle, from its height (B[t].h)
const arUp=(t,l)=>{const h=(B[t]||{}).h,f=Array.isArray(h)?h[Math.max(0,Math.min(h.length,l)-1)]:h||.5;return t==='wall'?1.2:f*.62+(typeof SGP!=='undefined'&&SGP[t]?1.35:.75)};
function drawB(o0,opt={}){if(o0.dead){ruin(o0);return}const vn=vkOf(o0);if(vn){vkB(o0,opt,vn);return}const K=arKey(o0);arScaled(o0,o=>drawB1(o,opt,K))}
// a building from its rendered picture, plus its live parts (VKLIVE: turning heads, fire, smoke, flags; 21-vk-live.js)
function vkB(o,opt,n){const s=(B[o.t]||{}).sz||1,l=Math.max(1,o.l|0||1),a=opt.alpha==null?1:opt.alpha;cx.save();cx.globalAlpha=a;vkBlit(n,o.x,o.y);
 if(o.hit>0){cx.globalCompositeOperation='lighter';vkBlit(n,o.x,o.y,{a:Math.min(1,o.hit/.15)*.22});cx.globalCompositeOperation='source-over'}
 if(typeof VKLIVE!=='undefined'&&VKLIVE[o.t])try{VKLIVE[o.t](o,l,s)}catch(e){}
 if(o.stun>0)arStun(o,s);if(opt.sel)arSel(o,s,l);cx.restore()}
function drawB1(o,opt,K){const t=B[o.t]||{},s=arS(o),a=opt.alpha==null?1:opt.alpha,l=Math.max(1,o.l|0||1);
 cx.save();cx.globalAlpha=a;const [key,paint]=K;
 const sp=arSprite(key,s,paint,arUp(o.t,l),o.t==='lamp'?.95:0);arBlit(sp,o.x,o.y);
 if(o.hit>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=a*Math.min(1,o.hit/.15)*.22;arBlit(sp,o.x,o.y);cx.globalCompositeOperation='source-over';cx.globalAlpha=a}
 if(typeof ARLIVE!=='undefined'&&ARLIVE[o.t])try{ARLIVE[o.t](o,l,s)}catch(e){}
 if(o.stun>0)arStun(o,s);if(opt.sel)arSel(o,s,l);cx.restore()}
function arStun(o,s){const c=P(o.x+s/2,o.y+s/2),y=c[1]-hOf(o)-tw*.12;for(let i=0;i<3;i++){const a=(RM?0:TIME*4)+i*2.094,x=c[0]+Math.cos(a)*tw*.24*s,yy=y+Math.sin(a)*tw*.09;bzGlow(x,yy,tw*.14,'#9fe8ff',.8);cx.fillStyle='#e8fbff';const r=Math.max(1.5,tw*.035);cx.beginPath();cx.moveTo(x-r,yy);cx.lineTo(x,yy-r*1.6);cx.lineTo(x+r,yy);cx.lineTo(x,yy+r*1.6);cx.fill()}}
function arSel(o,s,l){const f=foot(o.x,o.y,s,0),pulse=RM?.5:.5+.5*Math.sin(TIME*4);cx.globalAlpha=1;poly(f,`rgba(241,217,153,${.07+.06*pulse})`);
 cx.strokeStyle='#f1d999';cx.lineWidth=2;cx.setLineDash([6,4]);cx.lineDashOffset=RM?0:-TIME*16;poly(f);cx.stroke();cx.setLineDash([]);
 const p=P(o.x+s,o.y+s),txt='LV '+l;cx.font=`800 ${Math.max(9,Math.min(12,tw*.26))|0}px "Archivo","Arial Black",Arial,sans-serif`;const w=cx.measureText(txt).width+12,hh=Math.max(14,Math.min(18,tw*.38));
 cx.fillStyle='rgba(10,11,15,.88)';arRR(p[0]-w/2,p[1]+3,w,hh,hh/2);cx.fill();cx.strokeStyle='rgba(214,181,109,.7)';cx.lineWidth=1;cx.stroke();cx.fillStyle='#f1d999';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(txt,p[0],p[1]+3+hh/2+.5);cx.textAlign='start';cx.textBaseline='alphabetic'}
function ruin(o0){const vn=vkRuin(o0);if(vn){const s=(B[o0.t]||{}).sz||1;vkBlit(vn,o0.x,o0.y);if(o0.t!=='wall')vkEmbers(o0,s);return}arScaled(o0,ruin1)}
// ruins: ruin.<size>_<level> where size is a (.5), b (1), c (1.5), d (2); walls ruin.wall_<level>; the hall ruin.th_<level>
function vkRuin(o){const s=(B[o.t]||{}).sz||1,l=Math.max(1,o.l|0||1);return o.t==='wall'?vkName('ruin.wall',l):o.t==='th'&&vkName('ruin.th',l)||vkName('ruin.'+(s<=.5?'a':s<=1?'b':s<=1.5?'c':'d'),Math.min(6,l))}
function vkEmbers(o,s){const c=P(o.x+s/2,o.y+s/2),r=rng(o.x*7+o.y*13);for(let i=0;i<3*s;i++){const ex=c[0]+(r()-.5)*tw*s*.6,ey=c[1]+(r()-.5)*th*s*.5,f=RM?.6:.5+.5*Math.sin(TIME*(5+r()*4)+i*2);bzGlow(ex,ey,tw*.16,'#ff7a2a',.35*f)}
 if(!RM)bzSmoke([c[0],c[1]-tw*.15],.12*Math.sqrt(s),o.x*.13+o.y*.29,4,.24,.42)}
function ruin1(o){const t=B[o.t]||{},s=arS(o),l=Math.max(1,o.l|0||1),wall=o.t==='wall',sp=arSprite('ruin|'+o.t+'|'+(o.t==='th'?l:Math.min(l,6)),s,()=>arRuin(s,l,wall,o.t),1.6+s*.5);cx.save();arBlit(sp,o.x,o.y);
 if(!wall){const c=P(o.x+s/2,o.y+s/2),r=rng(o.x*7+o.y*13);
  for(let i=0;i<3*s;i++){const ex=c[0]+(r()-.5)*tw*s*.6,ey=c[1]+(r()-.5)*th*s*.5,f=RM?.6:.5+.5*Math.sin(TIME*(5+r()*4)+i*2);cx.fillStyle=`rgba(255,${140+r()*60|0},60,${.7*f})`;cx.fillRect(ex-1,ey-1,2,2);bzGlow(ex,ey,tw*.16,'#ff7a2a',.3*f)}
  if(RM)cx.drawImage(bzPuffS(),c[0]-tw*.3,c[1]-tw*.7,tw*.6,tw*.6);else bzSmoke([c[0],c[1]-tw*.15],.12*Math.sqrt(s),o.x*.13+o.y*.29,4,.24,.42)}
 cx.restore()}
function hpBar(px,py,f,c,w){const W2=tw*(w||.8),hh=Math.max(3,Math.min(6,tw*.09));f=Math.max(0,Math.min(1,f));
 cx.fillStyle='rgba(0,0,0,.78)';arRR(px-W2/2-1.5,py-1.5,W2+3,hh+3,(hh+3)/2);cx.fill();
 if(f>0){cx.fillStyle=f<.3?'#e0565b':c;arRR(px-W2/2,py,Math.max(hh,W2*f),hh,hh/2);cx.fill();cx.fillStyle='rgba(255,255,255,.28)';cx.fillRect(px-W2/2+hh/2,py+.5,Math.max(0,W2*f-hh),Math.max(1,hh*.3))}}
// cells are half units: keys are 'cx,cy' with cx = x*2
function cellsAt(x,y,s){const a=[],n=Math.round(s*2),X=Math.round(x*2),Y=Math.round(y*2);for(let i=0;i<n;i++)for(let j=0;j<n;j++)a.push((X+i)+','+(Y+j));return a} // hoisted: old saves are upgraded while the file loads
const cellKey=(x,y)=>Math.floor(x*2+1e-6)+','+Math.floor(y*2+1e-6);
const cellsOf=o=>cellsAt(o.x,o.y,(B[o.t]||{}).sz||1);
const occ=(list,skip)=>{const m=new Map();list.forEach(o=>{if(o!==skip&&!o.dead)cellsOf(o).forEach(c=>m.set(c,o))});return m};
