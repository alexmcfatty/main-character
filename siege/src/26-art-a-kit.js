// ---------- building art kit (Art owner; read STYLE.md first) ----------
// Solid shapes with one cool key light from the upper left, a thin edge highlight, soft contact shadow and a thin dark outline.
// Everything here is only used while painting a cached sprite, except where a live part says otherwise.
// Real materials: concrete, brick, sandstone, then slate-blue stone and steel by level; each type has its own roof colour (KR).
const KM=[
 {t:'#a89c86',l:'#857a68',r:'#4b453c',tr:'#b3a78f',rf:'#5a6472',pat:'conc'},
 {t:'#a8745c',l:'#8c5744',r:'#4e2f27',tr:'#c4ab88',rf:'#4a5a70',pat:'brick'},
 {t:'#c2aa82',l:'#9f8662',r:'#5b4b36',tr:'#d8c49b',rf:'#445a74',pat:'stone'},
 {t:'#8294ab',l:'#566a86',r:'#2f3c52',tr:'#c9b68f',rf:'#3d5470',pat:'stone'},
 {t:'#c7ad80',l:'#a0835b',r:'#56442f',tr:'#dcc79a',rf:'#35506e',pat:0},
 {t:'#d3bb8c',l:'#ae9067',r:'#5f4c35',tr:'#e2cd9d',rf:'#3a6d68',pat:0}];
const kMat=l=>KM[Math.max(0,Math.min(KM.length-1,(l|0)-1))];
const KS={t:'#b4bccb',l:'#8792a6',r:'#4c566b',pat:0},KG={t:'#66768f',l:'#46546c',r:'#283145',pat:0},KDK={t:'#3f4d66',l:'#2b364a',r:'#192030',pat:0};
// a roof and trim colour per type: painted slate, copper or oxide, so each building reads from above
const KR={th:'#3f7268',cannon:'#8a4238',tower:'#3f659a',mortar:'#9a6b32',vault:'#3d7d68',barracks:'#5f5291'};
const kTy=(m,t)=>({...m,t:arMix(m.t,KR[t],.62),rf:KR[t],tr:arMix(m.tr,KR[t],.18)});
const BR='#c9a55c',BRD='#8f7644',WARM='#ffc777';
// one muted accent per type (STYLE.md); used on a light strip or a band only
const KA={th:BR,cannon:'#b24a4a',tower:'#5580b8',mortar:'#bd8840',vault:'#4f9476',barracks:'#7b66a2',wall:'#6a7078',mine:'#9c4144'};
const kAcc=o=>KA[o.t]||'#6a7078';
const KX={g:null,s:[]};
function kScr(i,w,h){const c=KX.s[i]||(KX.s[i]=document.createElement('canvas'));if(c.width<w)c.width=w;if(c.height<h)c.height=h;const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);return g}
// a small light: queued while a body is being painted (so it lands on top of the outline), drawn at once otherwise
function kGl(x,y,r,c,a){if(KX.g){KX.g.push([x,y,r,c,a]);return}cx.save();cx.globalCompositeOperation='lighter';arGlow(x,y,r,c,a);cx.restore()}
// paint the solid part of a sprite off to the side, then add side light, a thin outline and an edge light, then the few lights
function kBody(paint,cut){const M=cx,w=M.canvas.width,h=M.canvas.height,t=M.getTransform(),k=t.a||1,a=kScr(0,w,h);a.setTransform(t);cx=a;KX.g=[];const gl=KX.g;
 try{paint()}finally{cx=M;KX.g=null}
 a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;a.globalCompositeOperation='source-atop';const p=P(.5,.5),x0=(p[0]-tw)*k,x1=(p[0]+tw)*k,g=a.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(200,212,230,.06)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,8,16,.14)');a.fillStyle=g;a.fillRect(0,0,w,h);const lt=LT();
 if(lt){a.fillStyle='rgba(222,227,233,.2)';a.fillRect(0,0,w,h)}// pale daylight on the same materials
 const b=kScr(1,w,h),r=Math.max(.8,tw*k*.0115);b.drawImage(a.canvas,0,0,w,h,0,0,w,h);b.globalCompositeOperation='source-in';b.fillStyle='#06070d';b.fillRect(0,0,w,h);
 const q0=kScr(2,w,h),snip=g2=>{if(!cut)return;g2.save();g2.setTransform(t);g2.globalCompositeOperation='destination-out';cx=g2;try{cut()}finally{cx=M;g2.restore()}};
 for(let i=0;i<8;i++)q0.drawImage(b.canvas,0,0,w,h,Math.cos(i*.7854)*r,Math.sin(i*.7854)*r,w,h);snip(q0);
 M.save();M.setTransform(1,0,0,1,0,0);M.globalAlpha=.8;M.drawImage(q0.canvas,0,0,w,h,0,0,w,h);
 M.globalAlpha=1;M.drawImage(a.canvas,0,0,w,h,0,0,w,h);
 b.fillStyle='#d5dce6';b.fillRect(0,0,w,h);b.globalCompositeOperation='destination-out';b.drawImage(a.canvas,0,0,w,h,r*.8,r*.75,w,h);snip(b);M.globalAlpha=lt?.3:.42;M.drawImage(b.canvas,0,0,w,h,0,0,w,h);M.restore();
 for(const q of gl)kGl(q[0],q[1],q[2],q[3],q[4]*(lt?.35:1))}
// soft contact shadow, plus a fainter one falling away from the key light
function kSha(s,k,cast){const e=(gx,gy,r,a)=>{const p=P(gx,gy),g=cx.createRadialGradient(p[0],p[1],r*.2,p[0],p[1],r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.6,`rgba(0,0,0,${a*.6})`);g.addColorStop(1,'rgba(0,0,0,0)');cx.save();cx.translate(p[0],p[1]);cx.scale(1,.5);cx.translate(-p[0],-p[1]);cx.fillStyle=g;cx.fillRect(p[0]-r,p[1]-r,r*2,r*2);cx.restore()};
 const L=LT()?.6:1;if(cast)e(s/2+cast,s/2-cast*.15,s*tw*.62*(k||1),.2*L);e(s/2,s/2,s*tw*.68*(k||1),.6*L)}
const kLam=(nx,ny)=>Math.max(0,Math.min(1,(ny*.95-nx*.3+.3)/1.3));
const kSC=(c,nx,ny,up)=>arSh(c,Math.max(-.7,Math.min(.6,-.46+.5*kLam(nx,ny)+(up||0)*.12)));
function kSol(b0,t0,z,h,c,top,o={}){const n=b0.length,b=b0.map(q=>Pz(q[0],q[1],z)),t=t0.map(q=>Pz(q[0],q[1],z+h)),F=[],lw=Math.max(.6,tw*.012);
 for(let i=0;i<n;i++){const j=(i+1)%n,q=[b[i],b[j],t[j],t[i]];let A=0;for(let k=0;k<4;k++){const u=q[k],v=q[(k+1)%4];A+=u[0]*v[1]-v[0]*u[1]}if(A<=.01)continue;
  const dx=b0[j][0]-b0[i][0]||t0[j][0]-t0[i][0],dy=b0[j][1]-b0[i][1]||t0[j][1]-t0[i][1],l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l,sl=o.up||0,col=kSC(c,nx,ny,sl);
  const L=(u,v)=>{const xb=b[j][0]+(b[i][0]-b[j][0])*u,yb=b[j][1]+(b[i][1]-b[j][1])*u,xt=t[j][0]+(t[i][0]-t[j][0])*u,yt=t[j][1]+(t[i][1]-t[j][1])*u;return [xb+(xt-xb)*v,yb+(yt-yb)*v]};
  F.push({i,j,nx,ny,L,q,col,d:nx+ny})}
 F.sort((p,q)=>p.d-q.d);for(const f of F){let fl=f.col;if(!o.flat&&h>tw*.05){const m0=f.L(.5,0),m1=f.L(.5,1),g=cx.createLinearGradient(0,m0[1],0,Math.min(m1[1],m0[1]-1));g.addColorStop(0,arSh(f.col,-.3));g.addColorStop(.35,f.col);g.addColorStop(1,arSh(f.col,.1));fl=g}
  poly(f.q,fl);cx.strokeStyle=f.col;cx.lineWidth=.5;cx.stroke();
  if(o.pat&&h>tw*.08){const pl=[f.q[1][0],f.q[1][1]+z],pr=[f.q[0][0],f.q[0][1]+z];arPat(pl,pr,z,h,o.pat,(o.seed|0)+f.i)}}
 if(!o.flat)for(const f of F)if(F.some(q=>q.j===f.i))arLn([b[f.i],t[f.i]],'rgba(214,222,234,.16)',lw);
 if(top){poly(t,top);if(!o.flat)for(const f of F)arLn([t[f.i],t[f.j]],arSh(typeof top==='string'&&top[0]==='#'?top:c,.4),lw*1.2)}
 return {F,t,b,z,h,Z:z+h}}
function kRing(gx,gy,r,n,rot){const a=[];for(let i=0;i<n;i++){const q=rot+i/n*Math.PI*2;a.push([gx+Math.cos(q)*r,gy+Math.sin(q)*r])}return a}
function kNg(gx,gy,r0,r1,n,z,h,c,top,o={}){const rot=o.rot==null?Math.PI/n:o.rot;return kSol(kRing(gx,gy,r0,n,rot),kRing(gx,gy,Math.max(r1,.001),n,rot),z,h,c,top,o)}
function kBand(s,v0,v1,c){for(const f of s.F)arQ(f.L,0,1,v0,v1,kSC(c,f.nx,f.ny,.6))}
function kBox(x,y,w,d,z,h,m,o={}){const b=arBox(x,y,w,d,z,h,m,{...o,rim:false}),lw=Math.max(.7,tw*.013);
 if(h>tw*.1&&o.ao!==false){const v=Math.min(.3,tw*.1/h);arQ(b.lf,0,1,0,v*.45,'rgba(0,0,0,.2)');arQ(b.rf,0,1,0,v*.45,'rgba(0,0,0,.2)');arQ(b.lf,0,1,0,v,'rgba(0,0,0,.14)');arQ(b.rf,0,1,0,v,'rgba(0,0,0,.14)')}
 if(h>.8){arLn([b.T[3],b.T[2]],arSh(m.t,.3),lw);arLn([b.T[2],b.T[1]],arSh(m.t,.12),lw);if(h>tw*.05)arLn([[b.C[0],b.C[1]-z],b.T[2]],'rgba(214,222,234,.17)',lw*.8)}return b}
function kCor(x,y,w,d,z,h,ov,m,sh){if(sh!==0){const s=(sh||.07)*tw,D=P(x,y+d),C=P(x+w,y+d),A=P(x+w,y);for(let i=1;i<=2;i++){poly([[D[0],D[1]-z],[C[0],C[1]-z],[C[0],C[1]-z+s*i/2],[D[0],D[1]-z+s*i/2]],'rgba(0,0,0,.2)');poly([[C[0],C[1]-z],[A[0],A[1]-z],[A[0],A[1]-z+s*i/2],[C[0],C[1]-z+s*i/2]],'rgba(0,0,0,.2)')}}
 return kBox(x-ov,y-ov,w+ov*2,d+ov*2,z,h,m,{ao:false,pat:0})}
function kCyl(gx,gy,r0,r1,z,h,c,top){const p=P(gx,gy),px=p[0],py=p[1]-z,a=r0*tw*.7071,b=r1*tw*.7071,m=Math.max(a,b),g=cx.createLinearGradient(px-m,0,px+m,0);
 g.addColorStop(0,arSh(c,-.08));g.addColorStop(.2,arSh(c,.38));g.addColorStop(.42,c);g.addColorStop(.82,arSh(c,-.5));g.addColorStop(1,arSh(c,-.3));cx.fillStyle=g;cx.beginPath();cx.moveTo(px-b,py-h);cx.lineTo(px-a,py);cx.ellipse(px,py,a,a/2,0,Math.PI,0,true);cx.lineTo(px+b,py-h);if(b>.5)cx.ellipse(px,py-h,b,b/2,0,0,Math.PI,true);cx.closePath();cx.fill();
 if(top!==null&&b>.5){cx.fillStyle=top||arSh(c,.22);cx.beginPath();cx.ellipse(px,py-h,b,b/2,0,0,7);cx.fill();cx.strokeStyle='rgba(255,255,255,.3)';cx.lineWidth=Math.max(.6,tw*.012);cx.beginPath();cx.ellipse(px,py-h,b,b/2,0,.2,Math.PI-.1);cx.stroke()}
 return {px,py,a,b,h}}
function kHoop(k,v,c,w){const r=k.a+(k.b-k.a)*v,y=k.py-k.h*v,g=cx.createLinearGradient(k.px-r,0,k.px+r,0);g.addColorStop(0,c);g.addColorStop(.22,arSh(c,.5));g.addColorStop(.5,c);g.addColorStop(1,arSh(c,-.55));cx.strokeStyle=g;cx.lineWidth=w;cx.beginPath();cx.ellipse(k.px,y,r,r/2,0,-.02,Math.PI+.02);cx.stroke()}
function kBulb(x,y,r,c,a,k){cx.fillStyle=arSh(c,.55);cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();kGl(x,y,r*(k||4),c,a==null?.3:a)}
const kLp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function kArc(L,u0,u1,va,vb,arch){const uc=(u0+u1)/2,H=vb-va;if(!arch)return [L(u0,va),L(u1,va),L(u1,vb),L(u0,vb)];
 const s=vb-H*.34,p=[L(u0,va),L(u1,va)],w=(u1-u0)/2;for(let i=0;i<=8;i++){const t=i/8;let U,V;if(arch==='r'){U=uc+w*Math.cos(t*Math.PI);V=s+H*.34*Math.sin(t*Math.PI)}else{const q=t<.5?t*2:2-t*2;U=t<.5?u1-w*q*q*.55-w*q*.45:u0+w*q*q*.55+w*q*.45;V=s+H*.34*Math.sin(q*Math.PI/2)}p.push(L(U,V))}return p}
// tall dark glazing with a few warm panes; no frames, just a lit sill and a shadowed head
function kGlz(L,cols,rows,seed,on,v0,v1,o={}){const r=rng((seed|0)+3),cw=(o.w||.36)/cols,rh=(v1-v0)/rows,u0=o.u0||0,us=o.u1?o.u1-u0:1,k=o.dim||1;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const uc=u0+us*(i+.5)/cols,a=uc-cw*us/2,b=uc+cw*us/2,va=v0+rh*(j+.1),vb=v0+rh*(j+(o.ht||.86)),lit=r()<on,q=kArc(L,a,b,va,vb,o.arch),A=L(uc,va),Z=L(uc,vb),g=cx.createLinearGradient(0,A[1],0,Z[1]);
  if(lit){g.addColorStop(0,arSh('#b98d50',k-1));g.addColorStop(1,arSh(WARM,k-1))}else{g.addColorStop(0,'#12151a');g.addColorStop(1,o.r?'#252b34':'#343d49')}poly(q,g);
  arLn([L(a,va),L(b,va)],o.r?'rgba(190,200,214,.22)':'rgba(214,222,234,.42)',Math.max(.6,tw*.011));if(lit&&o.glow!==0){const m=L(uc,(va+vb)/2);kGl(m[0],m[1],Math.max(2,Math.abs(A[1]-Z[1])*.8),WARM,.09)}}}
// upright ribs standing slightly proud of a wall: lit on the left edge, dark on the right
function kFin(L,us,w,v0,v1,m,r){const c=r?arSh(m.r,.1):arSh(m.l,.14),lw=Math.max(.5,tw*.01);for(const x of us){arQ(L,x+w*.5,x+w*.95,v0,v1,'rgba(0,0,0,.26)');arQ(L,x-w/2,x+w/2,v0,v1,c);arLn([L(x-w/2,v0),L(x-w/2,v1)],r?'rgba(214,222,234,.16)':'rgba(214,222,234,.36)',lw)}}
// thin panel joints
function kPan(L,cols,rows,a){const c=`rgba(0,0,0,${a||.24})`,lw=Math.max(.5,tw*.01);for(let i=1;i<cols;i++)arLn([L(i/cols,0),L(i/cols,1)],c,lw);for(let j=1;j<rows;j++)arLn([L(0,j/rows),L(1,j/rows)],c,lw)}
// flat roof behind a low parapet
function kRoof(x,y,w,d,Z,m,ins,dp){ins=ins||.05;dp=dp==null?tw*.05:dp;const q=[Pz(x+ins,y+ins,Z),Pz(x+w-ins,y+ins,Z),Pz(x+w-ins,y+d-ins,Z),Pz(x+ins,y+d-ins,Z)];cx.save();poly(q,arSh(m.rf||m.r,-.35));cx.clip();poly(q.map(p=>[p[0],p[1]+dp]),m.rf||m.l);cx.restore();arLn([q[3],q[0],q[1]],'rgba(0,0,0,.35)',Math.max(.5,tw*.01))}
// a wall block with a flat parapet roof and a slim coping
function kBlk(x,y,w,d,z,h,m,o={}){const b=kBox(x,y,w,d,z,h,m,o);if(m.pat===0&&o.pan)for(const L of [b.lf,b.rf])kPan(L,o.pan[0],o.pan[1]);if(o.cope!==0){const c=tw*.03;kCor(x,y,w,d,z+h-c,c+tw*.012,.018,{t:m.t,l:arSh(m.l,.16),r:arSh(m.r,.1),pat:0},.05)}kRoof(x,y,w,d,z+h+tw*.012,m,o.ins);return b}
// a thin line of metal or light along both street faces
function kLine(b,v,t,c,d){const k=tw*t/b.h;arQ(b.lf,0,1,v,v+k,c);arQ(b.rf,0,1,v,v+k,d||arSh(c,-.4))}
// a dim light strip on one face
function kStrip(L,u0,u1,v,t,c,h,a){const k=tw*t/h;arQ(L,u0-.01,u1+.01,v-k*.7,v+k*1.7,'#0d0f13');arQ(L,u0,u1,v,v+k,arSh(c,.28));const p=L((u0+u1)/2,v);kGl(p[0],p[1],tw*.16,c,a==null?.28:a)}
// the plain slab under a defence or store
function kSlab(z){const h=tw*(z||.04);kBox(.05,.05,.9,.9,0,h,{t:'#5d6780',l:'#475169',r:'#2a3246',pat:0},{ao:false});return h}

// ---------- pictures for menu cards ----------
const BPICS={};
// building t at level l, whole and centred on a clear background, S px (drawn at 2x or better). '' if it can't be drawn.
function buildPic(t,l,S){S=S||192;l=l||1;const key=t+'|'+l+'|'+S;if(BPICS[key])return BPICS[key];if(!B[t])return '';
 const keep=[cx,ox,oy,tw,th,TIME,KX.g],s=B[t].asz||B[t].sz||1,R=Math.max(2,Math.min(3,DPR||1)),Q=Math.round(S*R),o={t,l,x:0,y:0,hp:1,max:1,ang:null,flash:0,hit:0,stun:0};let url='';
 try{const mk=()=>{const c=document.createElement('canvas');c.width=c.height=Q;return c};
  // first pass at a safe scale to find the painted box, second pass framed to it
  const go=(T,X,Y)=>{const c=mk();cx=c.getContext('2d',{willReadFrequently:true});cx.setTransform(1,0,0,1,0,0);tw=T;th=T/2;ox=X;oy=Y;TIME=.6;KX.g=null;BPIC=1;if(t==='wall')arWall(l,10,o);else arKey(o)[1]();if(ARLIVE[t]){cx.save();try{ARLIVE[t](o,l,s)}catch(e){}cx.restore()}return c};
  const hs=[].concat(B[t].h||1),ht=(hs[l-1]||hs[hs.length-1]||1)*.62,T0=Q/Math.max(s*1.5+1.3,(s*.5+ht+1.1)/.86),c0=go(T0,Q/2,Q*.86-s*T0/2),d=cx.getImageData(0,0,Q,Q).data;let x0=Q,x1=0,y0=Q,y1=0;for(let y=0;y<Q;y+=2)for(let x=0;x<Q;x+=2)if(d[(y*Q+x)*4+3]>96){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1>x0&&y1>y0){const k=Math.min(Q*.92/(x1-x0+4),Q*.92/(y1-y0+4)),T=T0*k;const c=go(T,Q/2-((x0+x1)/2-Q/2)*k,Q/2+(Q*.86-s*T0/2-(y0+y1)/2)*k);url=c.toDataURL()}}
 catch(e){url=''}finally{[cx,ox,oy,tw,th,TIME,KX.g]=keep;BPIC=0}
 if(url)BPICS[key]=url;return url}
let BPIC=0;
