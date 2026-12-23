// ---------- view ----------
// Isometric night city (Gotham-style mood; no DC names or marks). Grid (x,y) -> screen through P. The camera (zoom = tw, pan = ox/oy)
// lives in those globals, so P/inv/foot/HU always agree and tap picking keeps working at any zoom.
// Speed: the city is painted once into a big background canvas (re-blitted while panning), buildings are cached as sprites per
// type+level, and only the moving bits (turret heads, searchlights, rain, steam, neon) are drawn every frame.
let W=0,H=0,DPR=1,tw=40,th=20,ox=0,oy=0,cx,cv,bg=null,TIME=0,shake=0;
const CAM={z:1,fit:30,busy:false,dirty:false,init:false,mode:null,view:{l:0,r:0,t:0,b:0}};
function layout(){cv=$('cv');DPR=Math.min(2,devicePixelRatio||1);
 const v0=CAM.view,g0=CAM.init?inv((v0.l+v0.r)/2,(v0.t+v0.b)/2):null;
 W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cx=cv.getContext('2d');cv.style.touchAction='none';
 const short=H<500,top=short?52:64,dock=short?70:86,sa=typeof SAFE!=='undefined'&&SAFE||[0,0,0,0];CAM.view={l:8+sa[3],r:W-8-sa[1],t:top+4+sa[0],b:H-dock-4-sa[2]};
 const aw=CAM.view.r-CAM.view.l,ah=CAM.view.b-CAM.view.t;
 CAM.fit=Math.max(12,Math.min(aw/(N+.4),2*ah/(N+1.6)));SPR.clear();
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
function camReset(noPaint){camSet(camDefZ());let gx=N/2,gy=N/2;const b=typeof BATTLE!=='undefined'&&BATTLE;
 if(!b&&typeof G!=='undefined'&&G&&G.b){const m=G.b.find(o=>o.t==='th');if(m){const s=(B.th&&B.th.sz)||2;gx=m.x+s/2;gy=m.y+s/2}}
 camCenter(gx-.4,gy-.4);if(!noPaint){clearTimeout(camT);CAM.busy=false;paintBg()}}
function camPan(dx,dy){ox+=dx;oy+=dy;camClamp();camMoved()}
function camZoom(z,fx,fy){const g=inv(fx,fy);camSet(z);ox=fx-(g.x-g.y)*tw/2;oy=fy-(g.x+g.y)*th/2;camClamp();camMoved()}
let camT=0;
function camMoved(){CAM.busy=true;bgBlit();clearTimeout(camT);camT=setTimeout(()=>{CAM.busy=false;if(CAM.dirty)paintBg()},170)}
{const GP=new Map();let GD=null;
 const pair=()=>{const [a,b]=[...GP.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y)||1,mx:(a.x+b.x)/2,my:(a.y+b.y)/2}};
 addEventListener('pointerdown',e=>{const c=$('cv');if(e.target!==c||!e.isTrusted)return;e.stopPropagation();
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

// ---------- the city background (painted once per zoom; panning just re-blits it) ----------
let BGB=null,BGo={ox:0,oy:0,tw:1,q:1,w:0,h:0},BGFX={neon:[],red:[],steam:[],shim:[],far:[]};
function paintBg(){const v=CAM.view,canPan=N*tw>v.r-v.l+2||N*th+tw*.8>v.b-v.t+2,M=canPan?Math.round(Math.max(W,H)*.32):Math.round(tw*1.5),bw=W+2*M,bh=H+2*M,q=Math.min(DPR,W*H>700000?1.5:2);
 if(!BGB)BGB=document.createElement('canvas');BGB.width=Math.ceil(bw*q);BGB.height=Math.ceil(bh*q);const g=BGB.getContext('2d');g.setTransform(q,0,0,q,0,0);
 const keep=[cx,ox,oy];cx=g;ox+=M;oy+=M;BGFX={neon:[],red:[],steam:[],shim:[],far:[]};
 try{arCity(g,bw,bh);arProj(g,bh)}catch(e){console.warn('city paint',e)}finally{BGo={ox,oy,tw,q,w:bw,h:bh};cx=keep[0];ox=keep[1];oy=keep[2]}
 CAM.dirty=false;bgBlit()}
function bgBlit(){if(!BGB)return;const q=BGo.q;if(!bg||bg.width!==Math.ceil(W*q)||bg.height!==Math.ceil(H*q)){bg=bg||document.createElement('canvas');bg.width=Math.ceil(W*q);bg.height=Math.ceil(H*q)}
 const g=bg.getContext('2d');g.setTransform(q,0,0,q,0,0);g.fillStyle=LT()?'#d9dee6':'#080a10';g.fillRect(0,0,W,H);const k=tw/BGo.tw,dx=ox-BGo.ox*k,dy=oy-BGo.oy*k;
 g.drawImage(BGB,dx,dy,BGo.w*k,BGo.h*k);CAM.dirty=Math.abs(k-1)>.001||dx>.5||dy>.5||dx+BGo.w*k<W-.5||dy+BGo.h*k<H-.5;
 const vg=g.createRadialGradient(W/2,H*.55,Math.min(W,H)*.3,W/2,H*.55,Math.max(W,H)*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,LT()?'rgba(40,50,70,.22)':'rgba(0,0,0,.62)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 const tg=g.createLinearGradient(0,0,0,H*.3);tg.addColorStop(0,LT()?'rgba(160,185,215,.35)':'rgba(6,8,14,.55)');tg.addColorStop(1,'rgba(6,8,14,0)');g.fillStyle=tg;g.fillRect(0,0,W,H*.3)}
// City restoration (Economy G.proj): each restored district sends a warm searchlight into the sky behind the block
function arProj(g,bh){const n=Math.min(32,(typeof G!=='undefined'&&G.proj)|0);for(let i=0;i<n;i++){const j=Math.floor(i/2)%4,e=i%2===0,
  x=e?-6.5-9*j:1.5+((i*5+3)%15),y=e?1.5+((i*7+2)%15):-6.5-9*j,p=P(x,y),top=Math.max(-bh*.2,p[1]-tw*(9+(i%3)*2)),w=tw*.28;
  const lg=g.createLinearGradient(0,p[1],0,top);lg.addColorStop(0,'rgba(241,217,153,.30)');lg.addColorStop(1,'rgba(241,217,153,0)');g.fillStyle=lg;
  g.beginPath();g.moveTo(p[0]-w*.25,p[1]);g.lineTo(p[0]+w*.25,p[1]);g.lineTo(p[0]+w*(1.2+(i%2)*.5),top);g.lineTo(p[0]-w*(1.2-(i%2)*.3),top);g.closePath();g.fill();
  const rg=g.createRadialGradient(p[0],p[1],0,p[0],p[1],tw*.6);rg.addColorStop(0,'rgba(255,230,170,.55)');rg.addColorStop(1,'rgba(255,230,170,0)');g.fillStyle=rg;g.fillRect(p[0]-tw*.6,p[1]-tw*.6,tw*1.2,tw*1.2)}}
const bgS=(x,y)=>{const k=tw/BGo.tw;return [ox+(x-BGo.ox)*k,oy+(y-BGo.oy)*k]};

// city layout: the player's block [0,N) with a sidewalk, roads 2 wide, city blocks 7 wide behind, a quay and the harbour in front
function arIv(lo,hi){const out=[{a:-1,b:N+1,k:'c'},{a:N+3,b:N+4,k:'q'}];for(let j=0;j<4;j++){const b=-3-9*j;out.push({a:b-7,b,k:'k',j})}return out.filter(i=>i.b>lo&&i.a<hi)}
const CMAT=[{t:'#2b2427',l:'#3b2723',r:'#271a17',pat:'brick'},{t:'#2c3038',l:'#3d424c',r:'#272b32',pat:'stone'},{t:'#2f2f30',l:'#3c3b39',r:'#282826',pat:'conc'},{t:'#22252c',l:'#2b2f38',r:'#1a1c22',pat:'gran'},{t:'#1d2129',l:'#232a35',r:'#161a21',pat:0}];
const NEON=['#4fb3a6','#c2606f','#d49a4a','#8b7fd6','#6f9fd8'];
function arCity(g,bw,bh){const r=rng(4242),K=Math.max(2,th*.22),cs=[inv(0,0),inv(bw,0),inv(0,bh+tw*6),inv(bw,bh+tw*6)];
 const X0=Math.max(-31,Math.floor(Math.min(...cs.map(c=>c.x)))-2),X1=Math.ceil(Math.max(...cs.map(c=>c.x)))+2,Y0=Math.max(-31,Math.floor(Math.min(...cs.map(c=>c.y)))-2),Y1=Math.ceil(Math.max(...cs.map(c=>c.y)))+2;
 const sky=g.createLinearGradient(0,0,0,bh),lt=LT();sky.addColorStop(0,lt?'#9fb8d6':'#0c1120');sky.addColorStop(.5,lt?'#c9d5e2':'#080b13');sky.addColorStop(1,lt?'#dfe4ea':'#05070b');g.fillStyle=sky;g.fillRect(0,0,bw,bh);
 // clouds lit from below by the city
 for(let i=0;i<7;i++){const p=P(-24+r()*(N+20),-24-r()*4),rr=tw*(5+r()*6);g.save();g.translate(p[0],p[1]-tw*(4+r()*4));g.scale(1,.32);const cg=g.createRadialGradient(0,0,0,0,0,rr);cg.addColorStop(0,'rgba(120,95,80,.10)');cg.addColorStop(1,'rgba(120,95,80,0)');g.fillStyle=cg;g.fillRect(-rr,-rr,rr*2,rr*2);g.restore()}
 const RX=[X0,Math.min(X1,N+4)],RY=[Y0,Math.min(Y1,N+4)];
 // asphalt (one sheet, a kerb lower than the blocks)
 {const a=Pz(RX[0],RY[0],-K),b=Pz(RX[1],RY[0],-K),c=Pz(RX[1],RY[1],-K),d=Pz(RX[0],RY[1],-K),ag=g.createLinearGradient(0,a[1],0,c[1]);ag.addColorStop(0,'#0c0e13');ag.addColorStop(1,'#121419');poly([a,b,c,d],ag)}
 // harbour water in front
 if(X1>N+4||Y1>N+4){const WZ=-K*3.2,wg=(p)=>{const gg=g.createLinearGradient(0,p[0][1],0,p[2][1]);gg.addColorStop(0,'#081019');gg.addColorStop(1,'#050a10');return gg};
  if(X1>N+4){const p=[Pz(N+4,Y0,WZ),Pz(X1,Y0,WZ),Pz(X1,Y1,WZ),Pz(N+4,Y1,WZ)];poly(p,wg(p))}
  if(Y1>N+4){const p=[Pz(X0,N+4,WZ),Pz(N+4,N+4,WZ),Pz(N+4,Y1,WZ),Pz(X0,Y1,WZ)];poly(p,wg(p))}
  g.strokeStyle='rgba(120,150,200,.07)';g.lineWidth=1;for(let i=0;i<160;i++){const wx=X0+r()*(X1-X0),wy=Y0+r()*(Y1-Y0);if(wx<N+4.3&&wy<N+4.3)continue;const p=Pz(wx,wy,WZ),l=tw*(.3+r()*.8);g.beginPath();g.moveTo(p[0]-l/2,p[1]);g.lineTo(p[0]+l/2,p[1]);g.stroke()}
  // quay walls
  arFace(P(N+4,N+4),P(N+4,Math.max(Y0,-40)),-K*3.2,K*3.2,'#2a2b2f','stone',5);arFace(P(Math.max(X0,-40),N+4),P(N+4,N+4),-K*3.2,K*3.2,'#33343a','stone',6)}
 const xs=arIv(X0,X1),ys=arIv(Y0,Y1),blds=[],lamps=[],DM=-31;
 // road markings
 const far=[];
 const roads=[[-3,-1],[N+1,N+3],[-12,-10],[-21,-19],[-30,-28]];
 const isRoad=a=>roads.some(([p,q])=>a>=p&&a<q),isQW=a=>a>=N+3;
 g.lineWidth=Math.max(1,tw*.03);g.strokeStyle='rgba(205,170,90,.32)';
 roads.forEach(([p])=>{const c=p+1;
  for(let y=Math.max(Y0,DM);y<RY[1];y++){if(isRoad(y)||isQW(y)||c<X0-1||c>X1+1)continue;const a=Pz(c,y+.15,-K),b=Pz(c,y+.65,-K);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
  for(let x=Math.max(X0,DM);x<RX[1];x++){if(isRoad(x)||isQW(x)||c<Y0-1||c>Y1+1)continue;const a=Pz(x+.15,c,-K),b=Pz(x+.65,c,-K);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}});
 // crossings beside the player's block
 const zebra=(x0,y0,alongY)=>{for(let i=0;i<6;i++){const u=.12+i*.3;if(alongY)poly([Pz(x0+u,y0,-K),Pz(x0+u+.16,y0,-K),Pz(x0+u+.16,y0+.7,-K),Pz(x0+u,y0+.7,-K)],'rgba(200,206,218,.13)');else poly([Pz(x0,y0+u,-K),Pz(x0+.7,y0+u,-K),Pz(x0+.7,y0+u+.16,-K),Pz(x0,y0+u+.16,-K)],'rgba(200,206,218,.13)')}};
 [-3,N+1].forEach(rx=>{zebra(rx,-.85,true);zebra(rx,N+.15,true)});[-3,N+1].forEach(ry=>{zebra(-.85,ry,false);zebra(N+.15,ry,false)});
 // manholes and steam vents
 const hole=(x,y,vent)=>{const p=Pz(x,y,-K);g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.ellipse(p[0],p[1],tw*.2,th*.2,0,0,7);g.fill();g.strokeStyle=vent?'rgba(140,140,150,.35)':'rgba(120,120,130,.3)';g.lineWidth=1;g.beginPath();g.ellipse(p[0],p[1],tw*.18,th*.18,0,0,7);g.stroke();
  if(vent){for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(p[0]+i*tw*.05-tw*.06,p[1]-th*.06);g.lineTo(p[0]+i*tw*.05+tw*.06,p[1]+th*.06);g.stroke()}BGFX.steam.push([p[0],p[1]])}};
 hole(-2,N*.3,true);hole(N*.62,-2,true);hole(N+2,N*.55,true);hole(-2,N*.8,false);hole(N*.25,-2,false);hole(N+2,N*.15,false);hole(N*.8,N+2,true);hole(-11,N*.5,false);
 // parked cars along the kerbs
 const car=(x,y,alongY,c)=>{const w=alongY?.42:.95,d=alongY?.95:.42,z=-K;arBox(x,y,w,d,z,th*.32,{t:c,l:arSh(c,-.15),r:arSh(c,-.4),pat:0},{rim:true});
  arBox(x+(alongY?.04:.22),y+(alongY?.22:.04),alongY?.34:.5,alongY?.5:.34,z+th*.32,th*.24,{t:arSh(c,-.2),l:'#1c2230',r:'#141922',pat:0},{rim:false});
  const tl=alongY?Pz(x+w*.5,y+d,z+th*.2):Pz(x+w,y+d*.5,z+th*.2);g.save();g.globalCompositeOperation='lighter';arGlow(tl[0],tl[1],tw*.14,'#ff3030',.5);g.restore()};
 car(-1.45,N*.18,true,'#2a2d35');car(-1.45,N*.66,true,'#3a2626');car(N*.4,-1.45,false,'#252a33');car(N+1.05,N*.38,true,'#2b3330');car(N*.7,N+1.05,false,'#33302a');
 // blocks
 xs.forEach(X=>ys.forEach(Y=>{if(X.k==='c'&&Y.k==='c')return;if(X.k==='q'||Y.k==='q'){if(X.k==='k'&&X.b<DM||Y.k==='k'&&Y.b<DM)return;const x0=X.k==='q'?X.a:X.a,y0=Y.a;arBlockGround(x0,y0,X.b-X.a,Y.b-Y.a,K,true);
   if(X.k==='q'&&Y.k!=='q'){for(let y=Math.ceil(Y.a)+1;y<Y.b;y+=3)lamps.push([N+3.5,y+.5,1])}if(Y.k==='q'&&X.k!=='q'){for(let x=Math.ceil(X.a)+1;x<X.b;x+=3)lamps.push([x+.5,N+3.5,1])}return}
  if(X.a<DM||Y.a<DM)return;arBlockGround(X.a,Y.a,X.b-X.a,Y.b-Y.a,K,false);
  const land=X.k==='k'&&Y.k==='k'&&X.j===0&&Y.j===0;if(land){blds.push({land:1,x:X.a+1.6,y:Y.a+1.6,w:3.8,d:3.8,h:0});arLots(X.a+.5,Y.a+.5,X.b-X.a-1,Y.b-Y.a-1,r,blds,true);return}
  arLots(X.a+.5,Y.a+.5,X.b-X.a-1,Y.b-Y.a-1,r,blds,false)}));
 // the player's block: sidewalk, kerb, plaza
 arBoard(K,r,lamps);
 // city buildings, back to front
 blds.sort((a,b)=>(a.x+a.w/2+a.y+a.d/2)-(b.x+b.w/2+b.y+b.d/2)).forEach(b=>{if(b.land)arLandmark(b);else arCB(b,far)});
 // lamps (back sidewalks and the quay) and their light
 lamps.forEach(([x,y])=>arLamp(x,y));
 g.save();g.globalCompositeOperation='lighter';lamps.forEach(([x,y,q])=>{const p=P(x,y);g.save();g.translate(p[0],p[1]);g.scale(1,.5);const lg=g.createRadialGradient(0,0,0,0,0,tw*2);lg.addColorStop(0,'rgba(255,190,105,.24)');lg.addColorStop(.5,'rgba(255,170,90,.08)');lg.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=lg;g.fillRect(-tw*2,-tw*2,tw*4,tw*4);g.restore();
  // wet reflection streak
  const rg=g.createLinearGradient(0,p[1],0,p[1]+tw*(q?1.6:.9));rg.addColorStop(0,'rgba(255,190,110,.20)');rg.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=rg;g.fillRect(p[0]-tw*.05,p[1],tw*.1,tw*(q?1.6:.9));
  if(q)BGFX.shim.push([p[0],p[1]+tw*.5])});g.restore();
 // atmospheric fog away from the block, then distant lights glinting through it
 {const c=P(N/2,N/2),r0=(N*.72+4)*tw*.7071,r1=(N*.72+26)*tw*.7071;g.save();g.translate(c[0],c[1]);g.scale(1,.5);const fg=g.createRadialGradient(0,0,r0,0,0,r1);fg.addColorStop(0,'rgba(9,12,20,0)');fg.addColorStop(.45,'rgba(9,12,20,.55)');fg.addColorStop(1,'rgba(9,12,20,.94)');g.fillStyle=fg;g.fillRect(-r1*3,-r1*3,r1*6,r1*6);g.restore()}
 g.save();g.globalCompositeOperation='lighter';far.forEach(([x,y,s,c])=>{g.fillStyle=c;g.fillRect(x,y,s,s*1.3)});g.restore();
 // moon haze
 {const p=P(-26,-12);arGlow(p[0],p[1]-tw*10,tw*7,'#9fb0d0',.07)}}
function arBlockGround(x,y,w,d,K,quay){const a=P(x,y),b=P(x+w,y),c=P(x+w,y+d),dd=P(x,y+d);poly([a,b,c,dd],quay?'#1a1b1f':'#17181c');
 arFace(dd,c,-K,K,'#2b2d33',0);arFace(c,b,-K,K,'#212227',0);
 if(!quay&&w>1.2&&d>1.2)poly([Pz(x+.45,y+.45,0),Pz(x+w-.45,y+.45,0),Pz(x+w-.45,y+d-.45,0),Pz(x+.45,y+d-.45,0)],'#101114');
 if(quay){cx.strokeStyle='rgba(255,255,255,.05)';cx.lineWidth=1;for(let i=1;i<Math.max(w,d);i++){const p=w>d?[P(x+i,y),P(x+i,y+d)]:[P(x,y+i),P(x+w,y+i)];cx.beginPath();cx.moveTo(p[0][0],p[0][1]);cx.lineTo(p[1][0],p[1][1]);cx.stroke()}}}
function arLots(x,y,w,d,r,out,small){const split=(x,y,w,d,n)=>{if(n>3||(w<3.4&&d<3.4&&(n>0||r()<.5))){out.push({x:x+.1,y:y+.1,w:w-.2,d:d-.2,seed:r()*1e6|0,st:(r()*5)|0,hr:r(),small});return}
  if(w>=d){const k=w*(.38+r()*.24);split(x,y,k,d,n+1);split(x+k,y,w-k,d,n+1)}else{const k=d*(.38+r()*.24);split(x,y,w,k,n+1);split(x,y+k,w,d-k,n+1)}};
 if(small){const k=w*.22;out.push({x:x+.1,y:y+.1,w:k-.2,d:d-.2,seed:r()*1e6|0,st:0,hr:.2,small});out.push({x:x+w-k+.1,y:y+.1,w:k-.2,d:d-.2,seed:r()*1e6|0,st:2,hr:.3,small});return}split(x,y,w,d,0)}
function arCB(b,far){const dist=Math.max(0,-(b.x+b.w),-(b.y+b.d)),r=rng(b.seed),m=CMAT[b.st],near=dist<5;
 let h=tw*(near?.7+b.hr*1.3:1+b.hr*2.6+Math.min(2,dist*.06));if(b.small)h=tw*(.5+b.hr*.6);
 const k=arBox(b.x,b.y,b.w,b.d,0,h,m,{pat:dist<9?m.pat:0,seed:b.seed});
 arInset(b.x,b.y,b.w,b.d,h,.06,arSh(m.t,-.25));
 // lit windows only (unlit are part of the dark face)
 const rows=Math.max(1,Math.floor(h/(tw*.15))),on=.16+r()*.22,lit=[];
 [[k.D,k.C,b.w],[k.C,k.B,b.d]].forEach(([p0,p1,len],f)=>{const L=arL(p0,p1,0,h),cols=Math.max(1,Math.round(len*2.6)),cw=.42/cols,rh=1/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(r()>on)continue;const uc=(i+.5)/cols,va=j*rh+rh*.3,vb=va+rh*.42;if(vb>.95)continue;const c=WCOL[(r()*WCOL.length)|0];
   arQ(L,uc-cw/2,uc+cw/2,va,vb,f?arSh(c,-.25):c);if(dist>5&&far.length<2500){const p=L(uc,va+rh*.2);far.push([p[0]-1,p[1]-1,Math.max(1.2,tw*.035),'rgba(255,190,110,.45)'])}}});
 if(dist<6&&rows>2){cx.save();cx.globalCompositeOperation='lighter';const L=arL(k.D,k.C,0,h);arQ(L,0,1,0,.3,'rgba(255,150,70,.025)');cx.restore()}
 // rooftop clutter
 const Z=h,cxg=b.x+b.w/2,cyg=b.y+b.d/2,rr=r();
 if(b.w>1.1&&b.d>1.1&&rr<.45){const wx=b.x+b.w*.3,wy=b.y+b.d*.35,legH=tw*.12;cx.strokeStyle='#22201e';cx.lineWidth=Math.max(1,tw*.02);[[-.12,-.12],[.12,-.12],[-.12,.12],[.12,.12]].forEach(([dx,dy])=>{const p=Pz(wx+dx,wy+dy,Z);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0],p[1]-legH);cx.stroke()});
  const cy=arCyl(wx,wy,.2,Z+legH,tw*.22,'#3a2d24',null);arCylBand(cy,tw*.06,'rgba(0,0,0,.4)',1);arCylBand(cy,tw*.15,'rgba(0,0,0,.4)',1);poly([[cy.px-cy.rx*1.05,cy.py-cy.h],[cy.px+cy.rx*1.05,cy.py-cy.h],[cy.px,cy.py-cy.h-tw*.14]],'#2a221d');poly([[cy.px,cy.py-cy.h],[cy.px+cy.rx*1.05,cy.py-cy.h],[cy.px,cy.py-cy.h-tw*.14]],'#1d1714')}
 else if(rr<.8){const n=1+(r()*3|0);for(let i=0;i<n;i++){const ax=b.x+.15+r()*(b.w-.5),ay=b.y+.15+r()*(b.d-.5);arBox(ax,ay,.24,.2,Z,tw*.08,{t:'#4a4d53',l:'#36383d',r:'#26282c',pat:0},{rim:false})}}
 if(h>tw*1.9&&r()<.6){const p=Pz(cxg,cyg,Z);cx.strokeStyle='#30333a';cx.lineWidth=Math.max(1,tw*.02);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0],p[1]-tw*.55);cx.stroke();BGFX.red.push([p[0],p[1]-tw*.55])}
 if(b.st===3&&h>tw*1.6){const t2=arBox(b.x+b.w*.2,b.y+b.d*.2,b.w*.6,b.d*.6,Z,h*.22,m,{pat:0});arPyr(cxg,cyg,Math.min(b.w,b.d)*.22,Z+h*.22,tw*.6,m.l,m.r)}
 // neon: a blade sign on the street corner, or a billboard on the roof
 if(dist<10&&r()<.3){const c=NEON[(r()*NEON.length)|0],L=arL(k.D,k.C,0,h),v0=Math.min(.5,tw*.5/h),v1=Math.min(.95,v0+tw*.9/h),pa=L(.9,v0),pb=L(.9,v1),wd=tw*.12;
  poly([[pa[0],pa[1]],[pa[0]+wd,pa[1]+wd*.5],[pb[0]+wd,pb[1]+wd*.5],[pb[0],pb[1]]],'#121318');cx.strokeStyle=arRGBA(c,.85);cx.lineWidth=Math.max(1,tw*.022);cx.beginPath();cx.moveTo(pa[0]+wd*.2,pa[1]+wd*.1);cx.lineTo(pb[0]+wd*.2,pb[1]+wd*.1);cx.moveTo(pa[0]+wd*.8,pa[1]+wd*.4);cx.lineTo(pb[0]+wd*.8,pb[1]+wd*.4);cx.stroke();
  for(let i=1;i<4;i++){const q0=[pa[0]+(pb[0]-pa[0])*i/4,pa[1]+(pb[1]-pa[1])*i/4];cx.fillStyle=arRGBA(c,.75);cx.fillRect(q0[0]+wd*.3,q0[1]+wd*.1,wd*.4,Math.max(1,tw*.05))}
  const m0=[(pa[0]+pb[0])/2+wd/2,(pa[1]+pb[1])/2+wd/4];BGFX.neon.push({x:m0[0],y:m0[1],r:tw*.9,c})}
 else if(dist<12&&b.w>1.3&&r()<.22){const c=NEON[(r()*NEON.length)|0],y0=b.y+b.d*.55,a=Pz(b.x+b.w*.15,y0,Z+tw*.12),bb=Pz(b.x+b.w*.85,y0,Z+tw*.12),hh=tw*.32;
  arLn([Pz(b.x+b.w*.25,y0,Z),Pz(b.x+b.w*.25,y0,Z+tw*.12)],'#2a2c31',Math.max(1,tw*.025));arLn([Pz(b.x+b.w*.75,y0,Z),Pz(b.x+b.w*.75,y0,Z+tw*.12)],'#2a2c31',Math.max(1,tw*.025));
  const bgd=cx.createLinearGradient(a[0],a[1],bb[0],bb[1]);bgd.addColorStop(0,arRGBA(c,.35));bgd.addColorStop(1,arRGBA(c,.15));poly([a,bb,[bb[0],bb[1]-hh],[a[0],a[1]-hh]],bgd);
  cx.strokeStyle=arRGBA(c,.7);cx.lineWidth=1;poly([a,bb,[bb[0],bb[1]-hh],[a[0],a[1]-hh]]);cx.stroke();BGFX.neon.push({x:(a[0]+bb[0])/2,y:(a[1]+bb[1])/2-hh/2,r:tw*1.1,c})}}
function arLandmark(b){const x=b.x,y=b.y,st=CMAT[1],m={t:'#3a3f4a',l:'#454b57',r:'#2c3039',pat:'stone'},h0=tw*1.2;
 arBox(x,y,b.w,b.d,0,h0,m);arWin(arL(P(x,y+b.d),P(x+b.w,y+b.d),0,h0),6,3,9,.5,.12,.9,{arch:1});arWin(arL(P(x+b.w,y+b.d),P(x+b.w,y),0,h0),6,3,10,.4,.12,.9,{arch:1});
 arHip(x,y,b.w,b.d,h0,tw*.5,.3,'#2b2f38','#20232a','#353a44');
 const tx=x+b.w/2-.75,ty=y+b.d/2-.75,h1=tw*3.2,t=arBox(tx,ty,1.5,1.5,h0,h1,m);arWin(t.lf,2,6,12,.35,.05,.78,{arch:1,w:.6});arWin(t.rf,2,6,13,.3,.05,.78,{arch:1,w:.6});
 // one lit clock face on the left of the tower
 {const L=t.lf,cc=L(.5,.88);cx.fillStyle='#2b2420';cx.beginPath();cx.ellipse(cc[0],cc[1],tw*.36,tw*.42,0,0,7);cx.fill();cx.save();cx.globalCompositeOperation='lighter';arGlow(cc[0],cc[1],tw*.9,'#ffdca0',.16);cx.restore();cx.fillStyle='#eadfc0';cx.beginPath();cx.ellipse(cc[0],cc[1],tw*.3,tw*.36,0,0,7);cx.fill();
  arLn([cc,[cc[0]+tw*.14,cc[1]+tw*.06]],'#2b2420',Math.max(1,tw*.03));arLn([cc,[cc[0]-tw*.03,cc[1]-tw*.26]],'#2b2420',Math.max(1,tw*.025))}
 const T=arPyr(tx+.75,ty+.75,.8,h0+h1,tw*2.2,'#2f343e','#1f232a','#b8994f');BGFX.red.push([T[0],T[1]-tw*.12]);
 [[tx,ty+1.5],[tx+1.5,ty+1.5],[tx+1.5,ty]].forEach(([px,py])=>arPyr(px,py,.18,h0+h1,tw*.8,'#353a45','#23272e'))}
function arLamp(x,y){const p=P(x,y),hh=tw*.95;cx.strokeStyle='#1d1f24';cx.lineWidth=Math.max(1.5,tw*.04);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0],p[1]-hh);cx.stroke();
 cx.strokeStyle='#2c2f35';cx.lineWidth=Math.max(1,tw*.02);cx.beginPath();cx.moveTo(p[0],p[1]-hh*.98);cx.quadraticCurveTo(p[0]+tw*.08,p[1]-hh*1.08,p[0]+tw*.16,p[1]-hh*.98);cx.stroke();
 const lx=p[0]+tw*.16,ly=p[1]-hh*.92;poly([[lx-tw*.05,ly-tw*.07],[lx+tw*.05,ly-tw*.07],[lx+tw*.035,ly+tw*.03],[lx-tw*.035,ly+tw*.03]],'#ffd994');
 cx.save();cx.globalCompositeOperation='lighter';arGlow(lx,ly,tw*.55,'#ffc070',.45);cx.restore()}
function arBoard(K,r,lamps){const n=N;
 // sidewalk ring and kerb
 poly([P(-1,-1),P(n+1,-1),P(n+1,n+1),P(-1,n+1)],'#1d1f24');arFace(P(-1,n+1),P(n+1,n+1),-K,K,'#34363c','stone',3);arFace(P(n+1,n+1),P(n+1,-1),-K,K,'#26282d','stone',4);
 cx.strokeStyle='rgba(0,0,0,.35)';cx.lineWidth=1;cx.beginPath();for(let i=-1;i<=n+1;i++){[[P(i,-1),P(i,0)],[P(i,n),P(i,n+1)],[P(-1,i),P(0,i)],[P(n,i),P(n+1,i)]].forEach(([a,b])=>{cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1])})}cx.stroke();
 arLn([P(-1,n+1),P(n+1,n+1),P(n+1,-1)],'rgba(200,210,230,.16)',1);
 // plaza: wet flagstones
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=20+r()*6|0,q=(x+y)%2?0:2;poly(foot(x,y,1,0),`rgb(${v+q},${v+2+q},${v+7+q})`);if(r()<.35)poly(foot(x+(r()<.5?0:.5),y+(r()<.5?0:.5),.5,.02),r()<.5?'rgba(255,255,255,.025)':'rgba(0,0,0,.08)')}
 cx.strokeStyle='rgba(0,0,0,.3)';cx.lineWidth=1;cx.beginPath();for(let i=0;i<=n;i+=.5){const a=P(i,0),b=P(i,n),c=P(0,i),d=P(n,i);cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.moveTo(c[0],c[1]);cx.lineTo(d[0],d[1])}cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.045)';cx.beginPath();for(let i=0;i<=n;i++){const a=P(i,0),b=P(i,n),c=P(0,i),d=P(n,i);cx.moveTo(a[0]+.5,a[1]+.5);cx.lineTo(b[0]+.5,b[1]+.5);cx.moveTo(c[0]+.5,c[1]+.5);cx.lineTo(d[0]+.5,d[1]+.5)}cx.stroke();
 // brass-edged granite border round the plaza
 arLn([P(0,0),P(n,0),P(n,n),P(0,n),P(0,0)],'rgba(214,181,109,.28)',Math.max(1,tw*.025));
 // puddles reflecting the sky and the lamps
 for(let i=0;i<Math.round(n*n/9);i++){const p=P(.5+r()*(n-1),.5+r()*(n-1)),rr=tw*(.25+r()*.55),pg=cx.createRadialGradient(p[0],p[1],0,p[0],p[1],rr);pg.addColorStop(0,'rgba(110,135,190,.16)');pg.addColorStop(.7,'rgba(70,90,140,.07)');pg.addColorStop(1,'rgba(70,90,140,0)');cx.fillStyle=pg;cx.beginPath();cx.ellipse(p[0],p[1],rr,rr*.45,0,0,7);cx.fill();
  if(r()<.5){cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle='rgba(255,200,130,.08)';cx.fillRect(p[0]-1,p[1]-rr*.25,2,rr*.5);cx.restore()}}
 // a drain grate and bollard lights on the front edge
 for(let i=1;i<n;i+=Math.max(2,Math.round(n/5))){[P(i+.5,n+.5),P(n+.5,i+.5)].forEach(p=>{cx.fillStyle='#2a2c31';cx.fillRect(p[0]-tw*.03,p[1]-tw*.12,tw*.06,tw*.12);cx.fillStyle='#ffd994';cx.fillRect(p[0]-tw*.03,p[1]-tw*.13,tw*.06,tw*.03);cx.save();cx.globalCompositeOperation='lighter';arGlow(p[0],p[1]-tw*.1,tw*.4,'#ffc070',.3);cx.restore()})}
 // lamp posts along the back sidewalks
 for(let i=0;i<=n;i+=Math.max(3,Math.round(n/4)))lamps.push([i+.0,-.55,0],[-.55,i+.0,0]);
 // soft moonlight on the plaza
 const c=P(n/2,n/2);cx.save();cx.globalCompositeOperation='lighter';cx.translate(c[0],c[1]);cx.scale(1,.5);arGlow(0,0,n*tw*.55,'#6b84b8',.06);cx.restore()}

// ---------- weather and live city ----------
const RAIN=[...Array(170)].map(()=>({x:Math.random(),y:Math.random(),s:.6+Math.random()*.8}));
const SPLASH=[];let LTt=8+Math.random()*10,LTa=0,ARB=4;
function weather(dt){ARB=4;
 const bm=typeof BATTLE!=='undefined'&&!!BATTLE&&!BATTLE.sim;if(CAM.mode!==bm){const first=CAM.mode===null;CAM.mode=bm;if(!first)camReset()}
 const k=tw/BGo.tw;cx.save();
 // steam from vents
 BGFX.steam.forEach(([sx,sy],i)=>{const [x,y]=bgS(sx,sy);if(x<-tw*2||x>W+tw*2||y<-tw*3||y>H+tw)return;for(let j=0;j<(RM?2:5);j++){const ph=RM?(j+.5)/2:((TIME*.22+j/5+i*.37)%1),r=tw*(.16+ph*.6),a=.2*(1-ph)*Math.min(1,ph*5);arGlow(x+ph*tw*.5+Math.sin(TIME+j)*tw*.05,y-ph*tw*1.7,r,'#9aa2b0',a)}});
 cx.globalCompositeOperation='lighter';
 // neon hum and the odd flicker
 BGFX.neon.forEach((n,i)=>{const [x,y]=bgS(n.x,n.y),r=n.r*k;if(x<-r||x>W+r||y<-r||y>H+r)return;const ph=(TIME*.21+i*.618)%1,f=RM?.8:ph<.035?(Math.sin(TIME*70)>0?1:0):.75+.25*Math.sin(TIME*2.3+i);if(f>0)arGlow(x,y,r,n.c,.13*f)});
 // aviation lights
 BGFX.red.forEach(([sx,sy],i)=>{const [x,y]=bgS(sx,sy);if(x<-9||x>W+9||y<-9||y>H+9)return;const on=RM||((TIME*.7+i*.31)%1.6)<.5;if(on){arGlow(x,y,tw*.3,'#ff3b30',.55);cx.fillStyle='#ff6a5a';cx.fillRect(x-1,y-1,2,2)}});
 // lamp light shimmering on the harbour
 if(!RM)BGFX.shim.forEach(([sx,sy],i)=>{const [x,y]=bgS(sx,sy);if(x<-tw||x>W+tw||y<-tw||y>H+tw)return;for(let j=0;j<4;j++){const yy=y+j*tw*.22,w=tw*(.18+.12*Math.sin(TIME*2.2+j*1.7+i));cx.fillStyle=`rgba(255,190,110,${.16-.03*j})`;cx.fillRect(x-w/2+Math.sin(TIME*1.3+j)*tw*.06,yy,w,Math.max(1,tw*.025))}});
 cx.restore();
 if(RM)return;
 cx.save();cx.globalCompositeOperation='lighter';
 // searchlights sweeping the clouds from the far side of the city
 [[-14,-5,.0],[-5,-16,2.1],[-22,-20,4.2]].forEach(([gx,gy,ph],i)=>{const p=P(gx,gy),a=-Math.PI/2+Math.sin(TIME*.18+ph)*.55,len=Math.max(W,H)*1.1,wd=.045+.01*i,ex=p[0]+Math.cos(a)*len,ey=p[1]+Math.sin(a)*len;if(p[1]<-len*.2)return;
  const gr=cx.createLinearGradient(p[0],p[1],ex,ey);gr.addColorStop(0,'rgba(220,228,255,.10)');gr.addColorStop(1,'rgba(220,228,255,0)');cx.fillStyle=gr;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0]+Math.cos(a-wd)*len,p[1]+Math.sin(a-wd)*len);cx.lineTo(p[0]+Math.cos(a+wd)*len,p[1]+Math.sin(a+wd)*len);cx.closePath();cx.fill()});
 // a patrol searchlight drifting over the block
 {const t=TIME*.13,gx=N/2+Math.sin(t)*N*.42,gy=N/2+Math.sin(t*1.7+1)*N*.38,p=P(gx,gy),sx=W*.06,sy=-30,rr=tw*1.3;
  const gr=cx.createLinearGradient(sx,sy,p[0],p[1]);gr.addColorStop(0,'rgba(255,236,190,.07)');gr.addColorStop(1,'rgba(255,236,190,.025)');cx.fillStyle=gr;cx.beginPath();cx.moveTo(sx-6,sy);cx.lineTo(p[0]-rr,p[1]);cx.lineTo(p[0]+rr,p[1]);cx.lineTo(sx+6,sy);cx.closePath();cx.fill();
  cx.translate(p[0],p[1]);cx.scale(1,.5);arGlow(0,0,rr,'#ffeec0',.09);cx.setTransform(DPR,0,0,DPR,0,0)}
 // rain
 cx.strokeStyle='rgba(150,175,220,.16)';cx.lineWidth=1;cx.beginPath();
 RAIN.forEach(p=>{p.y+=dt*1.3*p.s;p.x+=dt*.18*p.s;if(p.y>1){p.y-=1;p.x=Math.random()}if(p.x>1)p.x-=1;const x=p.x*W,y=p.y*H;cx.moveTo(x,y);cx.lineTo(x-3*p.s,y-12*p.s)});cx.stroke();
 // splashes on the ground
 if(SPLASH.length<40&&Math.random()<dt*40){const v=CAM.view;SPLASH.push({x:v.l+Math.random()*(v.r-v.l),y:v.t+Math.random()*(v.b-v.t),t:0})}
 cx.lineWidth=1;for(let i=SPLASH.length-1;i>=0;i--){const s=SPLASH[i];s.t+=dt;if(s.t>.35){SPLASH.splice(i,1);continue}const f=s.t/.35,rr=tw*.12*f;cx.strokeStyle=`rgba(170,190,230,${.3*(1-f)})`;cx.beginPath();cx.ellipse(s.x,s.y,rr,rr*.45,0,0,7);cx.stroke()}
 // distant lightning, now and then
 LTt-=dt;if(LTt<=0){LTa=.45;LTt=10+Math.random()*16}if(LTa>0){LTa-=dt;const f=LTa>.3?1:LTa>.22?.2:LTa>.12?.8:LTa/.12*.5,gr=cx.createLinearGradient(0,0,0,H);gr.addColorStop(0,`rgba(170,185,235,${.16*f})`);gr.addColorStop(1,`rgba(170,185,235,${.03*f})`);cx.fillStyle=gr;cx.fillRect(0,0,W,H)}
 cx.restore()}

// ---------- buildings: cached sprites + live parts ----------
const SPR=new Map();
function arSprite(key,s,paint){let sp=SPR.get(key);if(sp&&(sp.tw===tw||ARB<=0||CAM.busy))return sp;ARB--;
 const pad=Math.ceil(tw*.7),upx=Math.ceil(tw*(2.2+s*1.7)),w=Math.ceil(s*tw+pad*2),h=Math.ceil(s*th+upx+pad),c=sp&&sp.c||document.createElement('canvas');
 c.width=Math.ceil(w*DPR);c.height=Math.ceil(h*DPR);const g=c.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);
 const keep=[cx,ox,oy];cx=g;ox=pad+s*tw/2;oy=upx;try{paint()}catch(e){console.warn('sprite',key,e)}finally{cx=keep[0];ox=keep[1];oy=keep[2]}
 sp={c,w,h,ax:pad+s*tw/2,ay:upx,tw};SPR.set(key,sp);return sp}
function arBlit(sp,x,y){const p=P(x,y),k=tw/sp.tw;cx.drawImage(sp.c,p[0]-sp.ax*k,p[1]-sp.ay*k,sp.w*k,sp.h*k)}
const ARW={s:new Set(),list:null,t:-1,n:-1};
function arWallMask(o){const list=(typeof BATTLE!=='undefined'&&BATTLE)?BATTLE.b:(typeof G!=='undefined'&&G?G.b:[]);
 if(ARW.list!==list||ARW.t!==TIME||ARW.n!==list.length){ARW.s=new Set();for(const q of list)if(q.t==='wall'&&!q.dead)ARW.s.add(q.x+','+q.y);ARW.list=list;ARW.t=TIME;ARW.n=list.length}
 const S=ARW.s,h=(dx,dy)=>S.has((o.x+dx)+','+(o.y+dy));return (h(-1,0)?1:0)|(h(0,-1)?2:0)|(h(1,0)?4:0)|(h(0,1)?8:0)}
// sprite cache key + painter for a building (shared by drawing and tap picking)
function arKey(o){const t=B[o.t]||{},s=t.sz||1,l=Math.max(1,o.l|0||1);
 if(o.t==='wall'){const m=arWallMask(o);return ['wall|'+l+'|'+m,()=>arWall(l,m,o)]}
 if(typeof ARP!=='undefined'&&ARP[o.t])return [o.t+'|'+l,()=>ARP[o.t](l,o)];
 return ['gen|'+o.t+'|'+l+'|'+s,()=>arGeneric(l,o,s)]}
// is screen point (sx,sy) on a painted pixel of this building's cached sprite? null = no sprite cached yet
function arSpriteHit(o,sx,sy){const sp=SPR.get(arKey(o)[0]);if(!sp)return null;const p=P(o.x,o.y),k=tw/sp.tw,lx=(sx-(p[0]-sp.ax*k))/k,ly=(sy-(p[1]-sp.ay*k))/k;
 if(lx<0||ly<0||lx>=sp.w||ly>=sp.h)return false;const r=sp.c.width/sp.w;
 try{const g=sp.c.getContext('2d'),d=g.getImageData(Math.floor(lx*r),Math.floor(ly*r),1,1).data;return d[3]>70}catch(e){return null}}
function drawB(o,opt={}){if(o.dead){ruin(o);return}const t=B[o.t]||{},s=t.sz||1,a=opt.alpha==null?1:opt.alpha,l=Math.max(1,o.l|0||1);
 cx.save();cx.globalAlpha=a;const [key,paint]=arKey(o);
 const sp=arSprite(key,s,paint);arBlit(sp,o.x,o.y);
 if(o.hit>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=a*Math.min(1,o.hit/.15)*.7;arBlit(sp,o.x,o.y);cx.globalCompositeOperation='source-over';cx.globalAlpha=a}
 if(typeof ARLIVE!=='undefined'&&ARLIVE[o.t])try{ARLIVE[o.t](o,l,s)}catch(e){}
 if(o.stun>0)arStun(o,s);if(opt.sel)arSel(o,s,l);cx.restore()}
function arStun(o,s){const c=P(o.x+s/2,o.y+s/2),y=c[1]-hOf(o)-tw*.25;cx.save();cx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const a=(RM?0:TIME*4)+i*2.094,x=c[0]+Math.cos(a)*tw*.22*s,yy=y+Math.sin(a)*tw*.08;arGlow(x,yy,tw*.12,'#9fe8ff',.7);cx.fillStyle='#e8fbff';cx.fillRect(x-1,yy-1,2,2)}cx.restore()}
function arSel(o,s,l){const f=foot(o.x,o.y,s,0),pulse=RM?.5:.5+.5*Math.sin(TIME*4);cx.globalAlpha=1;poly(f,`rgba(241,217,153,${.07+.06*pulse})`);
 cx.strokeStyle='#f1d999';cx.lineWidth=2;cx.setLineDash([6,4]);cx.lineDashOffset=RM?0:-TIME*16;poly(f);cx.stroke();cx.setLineDash([]);
 const p=P(o.x+s,o.y+s),txt='LV '+l;cx.font=`800 ${Math.max(9,Math.min(12,tw*.26))|0}px "Archivo","Arial Black",Arial,sans-serif`;const w=cx.measureText(txt).width+12,hh=Math.max(14,Math.min(18,tw*.38));
 cx.fillStyle='rgba(10,11,15,.88)';arRR(p[0]-w/2,p[1]+3,w,hh,hh/2);cx.fill();cx.strokeStyle='rgba(214,181,109,.7)';cx.lineWidth=1;cx.stroke();cx.fillStyle='#f1d999';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(txt,p[0],p[1]+3+hh/2+.5);cx.textAlign='start';cx.textBaseline='alphabetic'}
function ruin(o){const t=B[o.t]||{},s=t.sz||1,l=Math.max(1,o.l|0||1),wall=o.t==='wall',sp=arSprite('ruin|'+s+'|'+(wall?1:0)+'|'+Math.min(l,6),s,()=>arRuin(s,l,wall));cx.save();arBlit(sp,o.x,o.y);
 if(!wall){const c=P(o.x+s/2,o.y+s/2),r=rng(o.x*7+o.y*13);
  cx.globalCompositeOperation='lighter';for(let i=0;i<3*s;i++){const ex=c[0]+(r()-.5)*tw*s*.6,ey=c[1]+(r()-.5)*th*s*.5,f=RM?.6:.5+.5*Math.sin(TIME*(5+r()*4)+i*2);cx.fillStyle=`rgba(255,${120+r()*60|0},40,${.5*f})`;cx.fillRect(ex-1,ey-1,2,2);arGlow(ex,ey,tw*.16,'#ff7a2a',.12*f)}
  cx.globalCompositeOperation='source-over';for(let j=0;j<(RM?1:4);j++){const ph=RM?.4:((TIME*.3+j/4+(o.x*.13+o.y*.29))%1),rr=tw*(.12+ph*.42)*Math.sqrt(s);cx.fillStyle=`rgba(46,47,54,${.4*(1-ph)*Math.min(1,ph*6)})`;cx.beginPath();cx.arc(c[0]+ph*tw*.35+Math.sin(TIME*.8+j)*tw*.05,c[1]-tw*.15-ph*tw*1.4*Math.sqrt(s),rr,0,7);cx.fill()}}
 cx.restore()}
function hpBar(px,py,f,c,w){const W2=tw*(w||.8),hh=Math.max(3,Math.min(6,tw*.09));f=Math.max(0,Math.min(1,f));
 cx.fillStyle='rgba(0,0,0,.78)';arRR(px-W2/2-1.5,py-1.5,W2+3,hh+3,(hh+3)/2);cx.fill();
 if(f>0){cx.fillStyle=f<.3?'#e0565b':c;arRR(px-W2/2,py,Math.max(hh,W2*f),hh,hh/2);cx.fill();cx.fillStyle='rgba(255,255,255,.28)';cx.fillRect(px-W2/2+hh/2,py+.5,Math.max(0,W2*f-hh),Math.max(1,hh*.3))}}
const cellsOf=o=>{const s=(B[o.t]||{}).sz||1,a=[];for(let i=0;i<s;i++)for(let j=0;j<s;j++)a.push((o.x+i)+','+(o.y+j));return a};
const occ=(list,skip)=>{const m=new Map();list.forEach(o=>{if(o!==skip&&!o.dead)cellsOf(o).forEach(c=>m.set(c,o))});return m};
