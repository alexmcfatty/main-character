// ---------- building kit 2 (Art owner): chunky brick, stone, timber, copper and brass, in one shared night light ----------
// Lengths AND heights here are in ground units, so a cube looks like a cube (a height of 1 is tw*.62 px, the same as B[t].h).
// A solid is a ring of ground points, listed left to right along the walls you can see: [D, C, B, A] for a box (use bzBR / bzCh).
// Walls come back as "faces": bzIn(face, () => {...}) lets you draw on one with plain canvas calls, 100 = one unit, up is minus y.
const BZN='#121a3a',BZU=()=>tw*.62;
const bzP=(x,y,z)=>{const p=P(x,y);return [p[0],p[1]-(z||0)*tw*.62]};
const bzCl=(v,a,b)=>v<a?a:v>b?b:v;
const bzR=(...a)=>rng(Math.abs(a.reduce((h,v)=>(h*31+Math.round(v*97))|0,17))%99991+1);
// how far a wall is turned away from the key light (upper left): 0 lit .. 1 in shadow
const bzT=(nx,ny)=>bzCl((.6+.5*nx-.6*ny)/1.1,0,1);
const bzC=(c,t)=>t>0?arMix(t>.3?arSh(c,-.2*t):c,BZN,.36*t):c;
// roof colours: one per type, used nowhere else as a big area
const BZK={th:'#459184',barracks:'#6a5cae',vault:'#2f7d4a',flats:'#b8623e',gym:'#c0443c',diner:'#d99a35',dojo:'#3c649c',office:'#5a6172',study:'#8c4a70',cannon:'#a5463a',tower:'#4377bd',mortar:'#b8812f',kennel:'#7f5230',flak:'#7d8c46',hose:'#3a93ad',coil:'#6d8f7c',gat:'#bd9350',yard:'#8a6a42'};
const BZBR='#d9a94f',BZCU='#c0713f',BZTI='#8a6240',BZDK='#2c3654',BZWA='#ffcb78',BZCR='#e9d8b0';
// walls by level: patched brick, sound brick, brick with sandstone, sandstone, pale stone, limestone on a navy base
const BZW=[{c:'#a0624a',pat:'brick',tr:'#8a6a48',wd:'#7a583a'},{c:'#ac5439',pat:'brick',tr:'#c79f74',wd:'#855c39'},{c:'#b0583c',pat:'brick',tr:'#e0c190',wd:'#7c5434'},{c:'#c69c66',pat:'stone',tr:'#ecd5a4',wd:'#704b30'},{c:'#d6b581',pat:'stone',tr:'#f2dfb4',wd:'#5f4430'},{c:'#e6ca98',pat:'ash',tr:'#f8ebc8',wd:'#4c3a30'}];
const bzWl=L=>BZW[bzCl(L|0,1,6)-1];
const bzTrim=L=>L>=6?BZBR:L>=5?BZCU:bzWl(L).tr;

// ---------- rings, faces, solids ----------
const bzBR=(x,y,w,d)=>[[x,y+d],[x+w,y+d],[x+w,y],[x,y]];
const bzCh=(x,y,w,d,c)=>[[x,y+d],[x+w-c,y+d],[x+w,y+d-c],[x+w,y],[x,y]];
const bzNg=(x,y,r,n,rot)=>{const a=[];for(let i=0;i<n;i++){const q=(rot||0)-i/n*Math.PI*2;a.push([x+Math.cos(q)*r,y+Math.sin(q)*r])}return a};
const bzCen=R=>{let x=0,y=0;for(const p of R){x+=p[0];y+=p[1]}return [x/R.length,y/R.length]};
const bzGrow=(R,k,c)=>{c=c||bzCen(R);return R.map(p=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k])};
// push every side out by e units (works for the boxes and chamfered boxes used here)
function bzOff(R,e){const n=R.length,N2=R.map((p,i)=>{const q=R[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;return [-dy/l,dx/l]});return R.map((p,i)=>{const a=N2[(i+n-1)%n],b=N2[i],k=1+a[0]*b[0]+a[1]*b[1];return [p[0]+(a[0]+b[0])/k*e,p[1]+(a[1]+b[1])/k*e]})}
function bzFace(p,q,z,h){const w=Math.hypot(q[0]-p[0],q[1]-p[1])||.001,dx=(q[0]-p[0])/w,dy=(q[1]-p[1])/w,nx=-dy,ny=dx,a=bzP(p[0],p[1],z),b=bzP(q[0],q[1],z);
 return {p,q,z,h,w,dx,dy,nx,ny,t:bzT(nx,ny),a,ux:(b[0]-a[0])/w,uy:(b[1]-a[1])/w,g:(u,o)=>[p[0]+dx*u+nx*(o||0),p[1]+dy*u+ny*(o||0)],at(u,v,o){const g=this.g(u,o);return bzP(g[0],g[1],z+v)}}}
let BZF=null;
function bzIn(f,fn){const k=BZF;cx.save();cx.transform(f.ux/100,f.uy/100,0,tw*.0062,f.a[0],f.a[1]);BZF=f;try{fn(f.w*100,f.h*100)}finally{BZF=k;cx.restore()}}
// draw flat on a level surface: x runs down-right, y runs down-left, 100 = one unit
function bzLay(x,y,z,fn){const p=bzP(x,y,z),k=BZF;cx.save();cx.transform(tw/200,tw/400,-tw/200,tw/400,p[0],p[1]);BZF=null;try{fn()}finally{BZF=k;cx.restore()}}
const bqC=c=>BZF&&c[0]==='#'?bzC(c,BZF.t):c;
function bqR(x,y,w,h,c,raw){cx.fillStyle=raw?c:bqC(c);cx.fillRect(x,-y-h,w,h)}
function bqP(pts,c,raw){cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],-p[1]):cx.moveTo(p[0],-p[1]));cx.closePath();cx.fillStyle=raw?c:bqC(c);cx.fill()}
function bqL(pts,c,w,raw){cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],-p[1]):cx.moveTo(p[0],-p[1]));cx.strokeStyle=raw?c:bqC(c);cx.lineWidth=w;cx.stroke()}
function bqO(x,y,r,c,s,w){cx.beginPath();cx.arc(x,-y,r,0,7);if(c){cx.fillStyle=bqC(c);cx.fill()}if(s){cx.strokeStyle=bqC(s);cx.lineWidth=w||2;cx.stroke()}}
function bqT(s,x,y,sz,c,o={}){cx.save();cx.font=`${o.i?'italic ':''}${o.wt||900} ${sz}px "Archivo Black","Archivo","Arial Black",Arial,sans-serif`;cx.textAlign=o.al||'center';cx.textBaseline='middle';cx.translate(x,-y);if(o.rot)cx.rotate(o.rot);if(o.sx)cx.scale(o.sx,1);const m=o.max?Math.min(1,o.max/Math.max(1,cx.measureText(s).width)):1;if(m<1)cx.scale(m,1);cx.fillStyle=o.raw?c:bqC(c);cx.fillText(s,0,sz*.04);cx.restore()}
const bqG=(x,y,r,a,c)=>{const p=BZF.at(x/100,y/100);kGl(p[0],p[1],tw*r,c||BZWA,a)};

function bzPat(pat,w,h,sd,c){const r=bzR(sd||1,w,h),dk=(a)=>`rgba(18,14,40,${a})`,lt=a=>`rgba(255,232,196,${a})`;
 if(pat==='brick'){const bh=7,bw=15;for(let j=0;j*bh<h;j++)for(let i=-1;i*bw<w;i++){const x0=Math.max(0,i*bw+(j%2)*bw/2),x1=Math.min(w,(i+1)*bw+(j%2)*bw/2-1.6),q=r();if(x1-x0<3||q>.42)continue;bqR(x0,j*bh,x1-x0,Math.min(bh-1.6,h-j*bh),q<.2?dk(.2):q<.3?dk(.1):lt(.17),1)}}
 else if(pat==='stone'){const n=Math.max(2,Math.round(h/13)),bh=h/n,bw=26;for(let j=0;j<n;j++){for(let i=-1;i*bw<w;i++){const x0=Math.max(0,i*bw+(j%2)*13),x1=Math.min(w,(i+1)*bw+(j%2)*13);if(x1-x0<4)continue;const q=r();if(q<.5)bqR(x0,j*bh,x1-x0,bh,q<.26?dk(.1):lt(.14),1);bqR(x1-1.5,j*bh,1.5,bh,dk(.26),1)}bqR(0,j*bh,w,1.5,dk(.28),1);bqR(0,j*bh+bh-1.2,w,1.2,lt(.16),1)}}
 else if(pat==='ash'){const n=Math.max(1,Math.round(h/20)),bh=h/n;for(let j=1;j<n;j++){bqR(0,j*bh,w,1.4,dk(.2),1);bqR(0,j*bh-1.3,w,1.3,lt(.2),1)}for(let i=0;i<w/40;i++)bqR(r()*w*.9,(r()*n|0)*bh,14+r()*20,bh,r()<.5?dk(.06):lt(.12),1)}
 else if(pat==='plank'){const n=Math.max(2,Math.round(h/9)),bh=h/n;for(let j=0;j<n;j++){if(r()<.5)bqR(0,j*bh,w,bh,r()<.5?dk(.13):lt(.1),1);bqR(0,j*bh,w,1.5,dk(.34),1);if(r()<.6)bqR(r()*w,j*bh,1.5,bh,dk(.34),1)}}
 else if(pat==='vpl'){const n=Math.max(2,Math.round(w/9)),bw=w/n;for(let j=0;j<n;j++){if(r()<.55)bqR(j*bw,0,bw,h,r()<.5?dk(.13):lt(.12),1);bqR(j*bw,0,1.5,h,dk(.36),1)}}
 else if(pat==='corr'){const n=Math.max(3,Math.round(w/6)),bw=w/n;for(let j=0;j<n;j++){bqR(j*bw,0,bw*.45,h,dk(.2),1);bqR(j*bw+bw*.5,0,bw*.22,h,lt(.18),1)}}
 else if(pat==='steel'){const n=Math.max(1,Math.round(w/28)),m=Math.max(1,Math.round(h/26));for(let i=1;i<n;i++)bqR(i*w/n,0,1.6,h,dk(.42),1);for(let j=1;j<m;j++)bqR(0,j*h/m,w,1.6,dk(.42),1);for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const x=bzCl(i*w/n+(i<n?3:-5),1,w-3),y=bzCl(j*h/m+(j<m?3:-5),1,h-3);bqR(x,y,2.2,2.2,lt(.3),1)}}}
// one wall, lit from above and warmed at street level
function bzWall(f,m,sd){const c=bzC(m.c,f.t);bzIn(f,(w,h)=>{const g=cx.createLinearGradient(0,0,0,-h);g.addColorStop(0,arMix(arSh(c,-.24),'#7a3a20',.12));g.addColorStop(Math.min(.6,22/Math.max(24,h)),c);g.addColorStop(1,arMix(c,'#ffe9c8',f.t<.5?.13:.05));cx.fillStyle=g;cx.fillRect(-.4,-h-.4,w+.8,h+.8);if(m.pat)bzPat(m.pat,w,h,(sd||1)+f.t*3,m.c)})}
const bzVis=(a,b,c,d)=>{let A=0;const q=[a,b,c,d];for(let k=0;k<4;k++){const u=q[k],v=q[(k+1)%4];A+=u[0]*v[1]-v[0]*u[1]}return A<-.02};
// a straight-sided solid; returns its visible faces left to right, plus Z (its top)
function bzSol(R,z,h,m,o={}){if(typeof m==='string')m={c:m};const n=R.length,F=[];for(let i=0;i<n;i++){const f=bzFace(R[i],R[(i+1)%n],z,h);if(bzVis(f.at(0,0),f.at(f.w,0),f.at(f.w,h),f.at(0,h)))F.push(f)}
 F.sort((a,b)=>a.a[0]-b.a[0]);F.forEach((f,i)=>bzWall(f,m,(o.sd||3)+i*7));
 const T=R.map(p=>bzP(p[0],p[1],z+h)),tc=o.top||arMix(m.c,'#ffe9c8',.3);if(o.top!==null){poly(T,tc);cx.strokeStyle=tc;cx.lineWidth=.5;cx.stroke()}
 const lw=Math.max(.7,tw*.014);F.forEach((f,i)=>{if(o.top!==null)arLn([f.at(0,h),f.at(f.w,h)],arMix(tc,'#fff4dc',f.t<.5?.5:.15),lw);if(i)arLn([f.at(0,0),f.at(0,h)],'rgba(255,236,205,.22)',lw)});
 F.R=R;F.z=z;F.Z=z+h;F.l=F[0];F.r=F[F.length-1];return F}
const bzBox=(x,y,w,d,z,h,m,o)=>bzSol(bzBR(x,y,w,d),z,h,typeof m==='string'?{c:m}:m,o);
// box standing proud of a face: from (u,v), w wide, h tall, o deep
function bzOn(f,u,v,w,h,o,m,op){const a=f.g(u,0),b=f.g(u+w,0),c=f.g(u+w,o),d=f.g(u,o);return bzSol([d,c,b,a],f.z+v,h,typeof m==='string'?{c:m}:m,op)}
// dark line of shadow under something that sticks out, on every face
function bzUnder(F,v,k,a){for(const f of F)bzIn(f,(w)=>{const g=cx.createLinearGradient(0,-v*100,0,-(v-k)*100);g.addColorStop(0,`rgba(10,10,34,${a||.5})`);g.addColorStop(1,'rgba(10,10,34,0)');cx.fillStyle=g;cx.fillRect(0,-v*100,w,k*100)})}
// a band running round the visible faces: v0..v1 in units above the base of the solid
function bzBand(F,v0,v1,c,proud){if(proud){const G=bzSol(bzOff(F.R,proud),F.z+v0,v1-v0,{c},{top:null}),h=v1-v0,tc=arMix(c,'#ffe9c8',.35);for(const f of G)poly([f.at(0,h),f.at(f.w,h),f.at(f.w-proud*(f.nx&&f.ny?.4:1),h,-proud),f.at(proud*(f.nx&&f.ny?.4:1),h,-proud)],bzC(tc,f.t*.5));return G}for(const f of F)bzIn(f,w=>{bqR(-.3,v0*100,w+.6,(v1-v0)*100,c);bqR(-.3,v1*100-1.4,w+.6,1.4,'rgba(255,240,210,.35)',1)})}
// sloping sides between two rings with the same number of points (roofs, bases, domes); rows draws tile lines
function bzSlo(R0,R1,z,h,c,o={}){const n=R0.length,Q=[];for(let i=0;i<n;i++){const j=(i+1)%n,a=bzP(R0[i][0],R0[i][1],z),b=bzP(R0[j][0],R0[j][1],z),d=bzP(R1[j][0],R1[j][1],z+h),e=bzP(R1[i][0],R1[i][1],z+h);if(!bzVis(a,b,d,e))continue;const dx=R0[j][0]-R0[i][0],dy=R0[j][1]-R0[i][1],l=Math.hypot(dx,dy)||1;Q.push({a,b,d,e,t:bzT(-dy/l,dx/l),k:(-dy+dx)/l})}
 Q.sort((p,q)=>p.k-q.k);const lw=Math.max(.6,tw*.013);
 for(const q of Q){const back=q.k<0,cc=back?arMix(bzC(c,q.t*.5),'#dfe8ff',.12):arMix(bzC(c,q.t*.85),'#ffe9c8',q.t<.3?.1:.02),g=cx.createLinearGradient(0,Math.max(q.a[1],q.b[1]),0,Math.min(q.d[1],q.e[1]));g.addColorStop(0,arSh(cc,-.12));g.addColorStop(1,arMix(cc,'#fff0d8',.12));poly([q.a,q.b,q.d,q.e],o.flat?cc:g);cx.strokeStyle=cc;cx.lineWidth=.6;cx.stroke();
  const L=(u,v)=>kLp(kLp(q.a,q.b,u),kLp(q.e,q.d,u),v);
  if(o.rows&&!back)for(let i=1;i<o.rows;i++){arLn([L(0,i/o.rows),L(1,i/o.rows)],'rgba(14,14,40,.3)',lw);if(o.rows<9)arLn([L(0,i/o.rows-.035),L(1,i/o.rows-.035)],'rgba(255,240,214,.13)',lw*.8)}
  if(o.seam&&!back){const n2=Math.max(2,Math.round(Math.hypot(q.b[0]-q.a[0],q.b[1]-q.a[1])/(tw*o.seam)));for(let i=1;i<n2;i++){arLn([L(i/n2,0),L(i/n2,1)],'rgba(14,14,40,.34)',lw);arLn([L(i/n2+.02,0),L(i/n2+.02,1)],'rgba(255,240,214,.18)',lw*.7)}}
  if(!back){arLn([q.a,q.b],'rgba(255,240,214,.4)',lw);arLn([q.b,q.d],'rgba(255,240,214,.22)',lw)}}
 if(o.top){const T=R1.map(p=>bzP(p[0],p[1],z+h));poly(T,o.top);arLn([T[0],...T.slice(1,n-1)],arMix(o.top,'#fff0d8',.45),lw)}return Q}
// hipped or mansard roof over a ring, with a chunky eave
function bzHip(R,z,h,k,c,o={}){const ov=o.ov==null?.06:o.ov,E=bzOff(R,ov),ft=o.ft==null?.05:o.ft;if(ov>0&&ft)bzSol(E,z,ft,{c:o.fc||arMix(c,BZN,.35)},{top:c});
 const C=bzCen(R),b=[Math.max(...R.map(p=>Math.abs(p[0]-C[0]))),Math.max(...R.map(p=>Math.abs(p[1]-C[1])))],m=Math.min(b[0],b[1])*k,T=R.map(p=>[C[0]+(p[0]-C[0])*(1-m/b[0]),C[1]+(p[1]-C[1])*(1-m/b[1])]);
 bzSlo(E,T,z+ft,h,c,{rows:o.rows==null?Math.max(3,Math.round(h/.09)):o.rows,seam:o.seam,top:o.top||arMix(c,'#ffe9c8',.2)});return {T,Z:z+ft+h}}
// gable roof: ax 'x' = the ridge runs along x (gable end faces right), 'y' = the ridge runs along y (gable end faces left)
function bzGab(x,y,w,d,z,h,ax,c,m,o={}){const ov=o.ov==null?.05:o.ov,t=o.ft==null?.05:o.ft,lw=Math.max(.7,tw*.014),fcz=arMix(c,BZN,.3),X=ax==='x';
 const end=X?bzFace([x+w,y+d],[x+w,y],z,h):bzFace([x,y+d],[x+w,y+d],z,h),W2=X?d:w;
 // gable wall
 {const cc=bzC(m.c,end.t);poly([end.at(0,0),end.at(W2,0),end.at(W2/2,h)],cc);cx.save();cx.clip();bzIn(end,(a,b)=>{if(m.pat)bzPat(m.pat,a,b,o.sd||5,m.c);if(o.gab)o.gab(a,b)});cx.restore()}
 const e=ov,sl=h/(W2/2),zz=z-e*sl;// eaves drop as they stick out
 const S=(u,s,k)=>X?bzP(x-e+(w+2*e)*u,s<0?y-e:s>0?y+d+e:y+d/2,k):bzP(s<0?x-e:s>0?x+w+e:x+w/2,y-e+(d+2*e)*u,k);
 // far slope (seen on low roofs), near slope, then the thick edges
 {const q=[S(0,-1,zz+t),S(1,-1,zz+t),S(1,0,z+h+t),S(0,0,z+h+t)];poly(q,arMix(bzC(c,X?.2:.05),'#dfe8ff',.12))}
 const cc=arMix(bzC(c,X?0:.8),'#ffe9c8',X?.1:.02),a0=S(0,1,zz+t),a1=S(1,1,zz+t),r1=S(1,0,z+h+t),r0=S(0,0,z+h+t),g=cx.createLinearGradient(0,Math.max(a0[1],a1[1]),0,Math.min(r0[1],r1[1]));g.addColorStop(0,arSh(cc,-.14));g.addColorStop(1,arMix(cc,'#fff0d8',.14));poly([a0,a1,r1,r0],g);
 const L=(u,v)=>kLp(kLp(a0,a1,u),kLp(r0,r1,u),v),rows=o.rows==null?Math.max(3,Math.round(h/.1)):o.rows;
 if(o.seam){const n2=Math.max(3,Math.round((X?w:d)/o.seam));for(let i=1;i<n2;i++){arLn([L(i/n2,0),L(i/n2,1)],'rgba(14,14,40,.32)',lw);arLn([L(i/n2+.015,0),L(i/n2+.015,1)],'rgba(255,240,214,.2)',lw*.7)}}else for(let i=1;i<rows;i++)arLn([L(0,i/rows),L(1,i/rows)],'rgba(14,14,40,.3)',lw);
 poly([a0,a1,S(1,1,zz),S(0,1,zz)],X?arSh(cc,-.3):arSh(cc,-.35));
 const eu=1,ea=S(eu,-1,zz+t),eb=S(eu,1,zz+t),er=S(eu,0,z+h+t),fa=S(eu,-1,zz),fb=S(eu,1,zz),fr2=S(eu,0,z+h),ec=o.fc||arMix(c,'#ffe9c8',X?-.0:.25);
 poly([ea,er,fr2,fa],X?bzC(ec,.7):ec);poly([eb,er,fr2,fb],X?bzC(ec,.7):ec);arLn([ea,er,eb],'rgba(255,240,214,.4)',lw);arLn([r0,r1],'rgba(255,244,224,.55)',lw*1.4);return end}
// flat roof behind a raised coping
function bzFlat(R,z,c,o={}){const cp=o.cp==null?.07:o.cp,ov=o.ov==null?.03:o.ov,E=bzOff(R,ov),I=bzOff(R,-(o.in||.06)),tc=o.tr||'#d8c096';bzSol(E,z,cp,{c:tc},{top:arMix(tc,'#fff0d8',.25)});
 const q=I.map(p=>bzP(p[0],p[1],z+cp)),dp=tw*.62*(o.dp||cp*.9);cx.save();poly(q,bzC(arMix(tc,'#5a4a50',.3),.3));cx.clip();poly(q.map(p=>[p[0],p[1]+dp]),c);cx.restore();return z+cp-(o.dp||cp*.9)}

// ---------- parts ----------
function bqWin(x,y,w,h,o={}){const f=o.fr==null?'#ecd5a4':o.fr,b=o.b==null?3:o.b;if(f)bqR(x-b,y-b*.6,w+2*b,h+1.6*b,f);
 const lit=o.lit,g=cx.createLinearGradient(0,-y,0,-y-h);if(lit){g.addColorStop(0,'#ffa64e');g.addColorStop(.5,'#ffc873');g.addColorStop(1,'#ffe6a8')}else{g.addColorStop(0,bqC('#3d5880'));g.addColorStop(1,bqC('#1b2848'))}
 cx.fillStyle=g;cx.fillRect(x,-y-h,w,h);
 if(!lit){bqP([[x+w*.12,y],[x+w*.38,y],[x+w*.8,y+h],[x+w*.54,y+h]],'rgba(190,215,255,.17)',1)}else if(o.in)o.in(x,y,w,h);
 const mc=o.mc||(lit?'#7a4a28':'#141c36'),mw=o.mw||2;for(let i=1;i<(o.mx||1);i++)bqR(x+w*i/o.mx-mw/2,y,mw,h,mc);for(let j=1;j<(o.my||1);j++)bqR(x,y+h*j/o.my-mw/2,w,mw,mc);
 bqR(x,y+h-2.4,w,2.4,'rgba(12,10,34,.4)',1);
 if(o.sill){bqR(x-b-2,y-b*.6-4,w+2*b+4,4.4,o.sill);bqR(x-b-2,y-b*.6-6.4,w+2*b+4,2.4,'rgba(10,10,34,.3)',1)}
 if(o.hd){bqR(x-b-1.5,y+h+b,w+2*b+3,4.5,o.hd)}
 if(o.box){bqR(x-b,y-7,w+2*b,6,'#7a4b30');for(let i=0;i<5;i++)bqO(x+w*(i+.4)/4.6,y+.5+(i%2)*1.6,3.4,i%2?'#5f9a55':'#3f7a4a');}
 if(o.shut){const s=w*.42;for(const q of [x-b-s,x+w+b]){bqR(q,y-1,s,h+2,o.shut);for(let j=1;j<4;j++)bqR(q+1,y+h*j/4,s-2,1.4,'rgba(10,10,34,.35)',1)}}
 if(lit&&o.gl!==0)bqG(x+w/2,y+h/2,Math.max(w,h)*.0095*(o.gk||1)*.62,o.ga||.13)}
// a grid of windows; on = share lit
function bqWins(n,m,x0,x1,y0,y1,w,h,sd,on,o={}){const r=bzR(sd,n,m);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const cxx=x0+(x1-x0)*(i+.5)/n,cy=y0+(y1-y0)*(j+.5)/m;bqWin(cxx-w/2,cy-h/2,w,h,{...o,lit:r()<on,box:o.box&&r()<.4})}}
function bqDoor(x,w,h,c,o={}){const f=o.fr||'#e0c190';bqR(x-4,0,w+8,h+(o.tr?14:5),f);if(o.tr){bqR(x,h+1,w,9,'#ffd888',1);bqG(x+w/2,h+5,.16,.2)}bqR(x,0,w,h,c);if(o.open){const g=cx.createLinearGradient(0,0,0,-h);g.addColorStop(0,'#ff9d48');g.addColorStop(1,'#ffdf9a');cx.fillStyle=g;cx.fillRect(x+w*.1,-h,w*.8,h);bqG(x+w/2,h*.4,.34,.24)}else{const n=o.dbl?2:1;for(let i=0;i<n;i++){const a=x+w*i/n;bqR(a+w/n*.18,h*.52,w/n*.64,h*.34,o.gls?'#ffcf7e':arMix(c,'#000000',.28),!!o.gls);bqR(a+w/n*.18,h*.12,w/n*.64,h*.28,arMix(c,'#000000',.28))}if(n===2)bqR(x+w/2-.9,0,1.8,h,'rgba(10,10,34,.6)',1);bqO(x+(n===2?w*.4:w*.82),h*.46,2,BZBR);if(n===2)bqO(x+w*.6,h*.46,2,BZBR)}}
// roller door; up = how far open (0..1), ins = what you see inside
function bqRoll(x,w,h,c,up2,ins,o={}){bqR(x-5,0,w+10,h+7,o.fr||'#3a4260');const g=cx.createLinearGradient(0,0,0,-h);g.addColorStop(0,'#ffb25c');g.addColorStop(1,'#a85a34');cx.fillStyle=up2>.04?g:bqC('#20284a');cx.fillRect(x,-h,w,h);if(up2>.04){cx.save();cx.beginPath();cx.rect(x,-h*up2,w,h*up2);cx.clip();if(ins)ins(x,w,h*up2);cx.restore();bqG(x+w/2,h*up2*.4,w*.0068,.22)}
 const n=Math.max(3,Math.round(h/8));for(let j=0;j<n;j++){const y=h*up2+j*h/n;if(y>=h-.5)break;const hh=Math.min(h/n,h-y);bqR(x,y,w,hh,c);bqR(x,y,w,1.6,'rgba(10,10,34,.42)',1);bqR(x,y+hh-1.4,w,1.4,'rgba(255,240,214,.25)',1)}bqR(x,h*up2,w,3,arMix(c,'#000000',.35));bqR(x-5,h,w+10,6,arMix(c,BZN,.35))}
// striped awning on a face: from u, w wide, top at v, drops dv while it comes out o
function bzAwn(f,u,v,w,o,dv,c1,c2,op={}){const n=op.n||Math.max(3,Math.round(w/.11)),k=bzC(c1,f.t*.8),k2=bzC(c2||c1,f.t*.8);
 bzIn(f,()=>{bqR(u*100,(v-dv-.16)*100,w*100,.17*100,'rgba(10,10,34,.28)',1)});
 poly([f.at(u+w,v),f.at(u+w,v-dv,o),f.at(u+w,v-dv-.0,.0)],arSh(k,-.45));
 for(let i=0;i<n;i++){const a=u+w*i/n,b=u+w*(i+1)/n,q=i%2?k2:k;poly([f.at(a,v),f.at(b,v),f.at(b,v-dv,o),f.at(a,v-dv,o)],q);const p0=f.at(a,v-dv,o),p1=f.at(b,v-dv,o),d=tw*.62*.055;poly([p0,p1,[p1[0],p1[1]+d],[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2+d*1.5],[p0[0],p0[1]+d]],arSh(q,-.18))}
 arLn([f.at(u,v),f.at(u+w,v)],'rgba(255,240,214,.4)',Math.max(.6,tw*.012))}
// flat canopy on two posts
function bzCan(f,u,v,w,o,th2,c,post){if(post)for(const q of [u+.04,u+w-.04]){const a=f.at(q,-0,o-.03),b=f.at(q,v,o-.03);arLn([a,b],bzC(post,.5),Math.max(1.4,tw*.045));arLn([[a[0]-tw*.01,a[1]],[b[0]-tw*.01,b[1]]],bzC(post,0),Math.max(.7,tw*.018))}
 return bzOn(f,u,v,w,th2,o,{c})}
function bzSign(f,u,v,w,h,c,txt,o={}){const q=bzOn(f,u,v,w,h,o.o||.05,{c:o.ed||arMix(c,BZN,.25)}),s=q.find(k=>Math.abs(k.nx-f.nx)<.01&&Math.abs(k.ny-f.ny)<.01)||q.l;bzIn(s,(a,b)=>{const m=Math.min(a,b)*.08;bqR(m,m,a-2*m,b-2*m,c);if(txt)bqT(txt,a/2,b/2,o.sz||b*.66,o.tc||BZCR,{max:a*.86,raw:o.lit,i:o.i});if(o.art)o.art(a,b);if(o.lit)bqG(a/2,b/2,Math.max(w,h)*.5,.14,o.gc)});return s}
// free-standing things (gx,gy ground centre, z units)
const bzRod=(a,b,c,w)=>{arLn([a,b],bzC(c,.9),w);arLn([[a[0]-w*.22,a[1]],[b[0]-w*.22,b[1]]],arMix(c,'#fff0d8',.25),w*.36)};
const bzPole=(x,y,z,h,c,w)=>bzRod(bzP(x,y,z),bzP(x,y,z+h),c,Math.max(1.2,tw*(w||.035)));
const bzCy=(x,y,r0,r1,z,h,c,top)=>kCyl(x,y,r0,r1,z*tw*.62,h*tw*.62,c,top);
function bzBarrel(x,y,z,s,c,b){const k=bzCy(x,y,.075*s,.075*s,z,.2*s,c);kHoop(k,.25,b||'#3a3f58',Math.max(.7,tw*.016*s));kHoop(k,.75,b||'#3a3f58',Math.max(.7,tw*.016*s));return k}
function bzCrate(x,y,z,s,c){const F=bzBox(x-s/2,y-s/2,s,s,z,s*.9,c||'#a5794a');for(const f of F)bzIn(f,(w,h)=>{bqR(0,0,w,h*.16,'rgba(20,14,40,.3)',1);bqR(0,h*.84,w,h*.16,'rgba(255,240,214,.22)',1);bqL([[1,1],[w-1,h-1]],'rgba(20,14,40,.35)',h*.13,1)})}
function bzLeaf(px,py,r,c,sd){const q=bzR(sd||1,7),d=arMix(c,BZN,.45),l=arMix(c,'#f5e6a0',.28),b=(x,y,s,k)=>{cx.fillStyle=k;cx.beginPath();cx.arc(px+x*r,py+y*r,s*r,0,7);cx.fill()};b(.12,.16,.92,d);b(.5,.2,.55,d);b(-.45,.25,.5,d);b(0,-.05,.86,c);b(-.42,.08,.5,c);b(.42,0,.5,c);b(-.22,-.32,.5,l);b(-.5,0,.26,l);b(.2,-.45,.26,l);for(let i=0;i<4;i++)b((q()-.5)*1.1,(q()-.3)*.9,.12+q()*.09,i%2?d:l)}
function bzPot(x,y,z,s,c){const p=bzP(x,y,z);bzCy(x,y,.05*s,.07*s,z,.1*s,'#b0643f');bzLeaf(p[0],p[1]-tw*.135*s,tw*.085*s,c||'#4d8a4e',x*9+y)}
function bzHedge(x,y,w,d,z,h){const F=bzBox(x,y,w,d,z,h,'#3f7a4a',{top:'#62a05c'});for(const f of F)bzIn(f,(a,b)=>{const r=bzR(x,y,a);for(let i=0;i<a*b/60;i++)bqO(r()*a,r()*b,3,i%2?'#5a9655':'#2d5f40')})}
function bzChim(x,y,z,h,s,c){const F=bzBox(x-s/2,y-s/2,s,s,z,h,{c:c||'#a8543a',pat:'brick'},{sd:x*9});bzBox(x-s/2-.02,y-s/2-.02,s+.04,s+.04,z+h,.05,'#d8b98a',{top:'#3a3040'})}
function bzTank(x,y,z,s,c){for(const [a,b] of [[-.6,.6],[.6,-.6],[.6,.6]])bzPole(x+a*.13*s,y+b*.13*s,z,.16*s,'#5a4a48',.022*s);const k=bzCy(x,y,.17*s,.17*s,z+.14*s,.3*s,c||'#9a6a44');kHoop(k,.25,'#3a3040',Math.max(.7,tw*.014));kHoop(k,.7,'#3a3040',Math.max(.7,tw*.014));bzCy(x,y,.2*s,.01,z+.44*s,.13*s,arMix(c||'#9a6a44',BZN,.3),null)}
function bzVent(x,y,z,s){bzBox(x-s/2,y-s/2,s,s,z,s*.62,'#a7a5a8',{top:'#c9c4bd'});const p=bzP(x,y,z+s*.62);cx.fillStyle='#2a3050';cx.beginPath();cx.ellipse(p[0],p[1],s*tw*.28,s*tw*.14,0,0,7);cx.fill();cx.strokeStyle='#e2d8c4';cx.lineWidth=Math.max(.6,tw*.012);for(let i=0;i<2;i++){const a=i*1.57+.5;cx.beginPath();cx.moveTo(p[0]-Math.cos(a)*s*tw*.24,p[1]-Math.sin(a)*s*tw*.12);cx.lineTo(p[0]+Math.cos(a)*s*tw*.24,p[1]+Math.sin(a)*s*tw*.12);cx.stroke()}}
function bzLan(px,py,s,c){const w=tw*.05*s,h=tw*.075*s;cx.fillStyle='#2a2438';cx.fillRect(px-w*.65,py-h*.72,w*1.3,h*1.44);cx.fillStyle=c||'#ffdf9a';cx.fillRect(px-w*.42,py-h*.5,w*.84,h);kGl(px,py,tw*.17*s,c||BZWA,.36)}
// a wall lantern on a face at (u,v)
const bzLam=(f,u,v,s)=>{const a=f.at(u,v+.03),b=f.at(u,v,.05);arLn([a,b],'#2a2438',Math.max(1,tw*.02));bzLan(b[0],b[1],s||1)};
function bzStr(a,b,n,sag){cx.strokeStyle='#241f38';cx.lineWidth=Math.max(.6,tw*.012);cx.beginPath();const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+Math.sin(t*Math.PI)*(sag||.1)*tw];for(let i=0;i<=12;i++){const q=p(i/12);i?cx.lineTo(q[0],q[1]):cx.moveTo(q[0],q[1])}cx.stroke();for(let i=0;i<n;i++){const q=p((i+.5)/n),r=Math.max(.9,tw*.02);cx.fillStyle='#ffe3a0';cx.beginPath();cx.arc(q[0],q[1]+r*.6,r,0,7);cx.fill();kGl(q[0],q[1],tw*.07,BZWA,.3)}}
// sandbags along a ring of points
function bzBags(pts,z,s,c,rows){const B2=[];for(let j=0;j<rows;j++)pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],k=j%2?.5:0;if(j%2&&i===pts.length-1&&!pts.loop)return;B2.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,j,i])});B2.sort((a,b)=>a[2]-b[2]||(a[0]+a[1])-(b[0]+b[1]));
 // draw row by row from the back so near bags overlap far ones
 B2.sort((a,b)=>(a[0]+a[1]+a[2]*.02)-(b[0]+b[1]+b[2]*.02));for(const [x,y,j,i] of B2){const p=bzP(x,y,z+j*.085*s+.05*s),w=tw*.105*s,h=tw*.052*s,t=bzCl(.5+(x-y)*.55,0,1),cc=bzC(arMix(c,i%3?c:'#8a6a48',.35),t*.8);cx.fillStyle=arSh(cc,-.42);cx.beginPath();cx.ellipse(p[0],p[1]+h*.22,w,h,0,0,7);cx.fill();cx.fillStyle=cc;cx.beginPath();cx.ellipse(p[0],p[1],w*.96,h*.9,0,0,7);cx.fill();cx.fillStyle=arMix(cc,'#fff0d8',.3);cx.beginPath();cx.ellipse(p[0]-w*.2,p[1]-h*.35,w*.5,h*.32,0,0,7);cx.fill()}}
const bzArcPts=(x,y,r,n,a0,a1)=>{const o=[];for(let i=0;i<n;i++){const a=a0==null?i/n*Math.PI*2:a0+(a1-a0)*i/(n-1);o.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}if(a0==null)o.loop=1;return o};
// a chair, because someone has to sit out the front
function bzChair(x,y,z,c){bzBox(x-.05,y-.05,.1,.1,z+.07,.025,c);for(const [a,b] of [[-.04,.04],[.04,.04],[.04,-.04]])bzPole(x+a,y+b,z,.08,arMix(c,BZN,.4),.012);bzBox(x-.05,y-.055,.1,.02,z+.09,.11,c)}

// ---------- ground plates: what each building stands on, flush with the street ----------
function bzPlate(L,s,o={}){const d=LT(),e=o.e==null?.02:o.e,q=(x0,y0,x1,y1)=>[P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)],C=c=>d?arMix(c,'#efe6d2',.38):c,lw=Math.max(.6,tw*.012),r=bzR(L,s,o.sd||1);
 if(L<=1){const n=22,pt=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,m=1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),k=s*.5*Math.min(1.16,m)*(.9+r()*.1);pt.push(P(s/2+Math.cos(a)*k,s/2+Math.sin(a)*k))}poly(pt,C('#57493f'));cx.save();cx.clip();for(let i=0;i<9*s;i++){const p=P(r()*s,r()*s);cx.fillStyle=i%2?'rgba(30,22,34,.25)':'rgba(190,150,110,.16)';cx.beginPath();cx.ellipse(p[0],p[1],tw*(.05+r()*.12),tw*(.02+r()*.05),0,0,7);cx.fill()}cx.restore();for(let i=0;i<5*s;i++){const a=r()*6.28,p=P(s/2+Math.cos(a)*s*.47,s/2+Math.sin(a)*s*.47);for(let k=-1;k<2;k++)arLn([p,[p[0]+k*tw*.025,p[1]-tw*(.04+r()*.04)]],C(k?'#4a7a46':'#6d9a50'),lw)}return}
 const base=['','','#6d6a70','#8a5a48','#8f8068','#ab9672','#c4ad82'][L],ed=['','','#8a8688','#c2a47a','#c4b08a','#d8c294','#ecd6a4'][L],th2=.025;
 {const a=P(e,s-e),b=P(s-e,s-e),c=P(s-e,e),h=th2*tw*.62;poly([a,b,[b[0],b[1]+h],[a[0],a[1]+h]],C(arSh(ed,-.35)));poly([b,c,[c[0],c[1]+h],[b[0],b[1]+h]],C(bzC(ed,1)))}
 poly(q(e,e,s-e,s-e),C(ed));const i=L===2?.02:.055,g=q(e+i,e+i,s-e-i,s-e-i);poly(g,C(base));cx.save();cx.clip();
 const ln=(a,b,c)=>arLn([P(a[0],a[1]),P(b[0],b[1])],c,lw);
 if(L===2){for(let k=1;k<s*2;k++){ln([k/2,0],[k/2,s],'rgba(20,18,40,.3)');ln([0,k/2],[s,k/2],'rgba(20,18,40,.3)')}for(let k=0;k<2*s;k++){let x=r()*s,y=r()*s;for(let j=0;j<4;j++){const nx=x+(r()-.3)*.18,ny=y+(r()-.5)*.18;ln([x,y],[nx,ny],'rgba(18,16,38,.5)');x=nx;y=ny}}}
 else if(L===3){const n=Math.round(s*9);for(let j=0;j<n;j++){ln([0,j*s/n],[s,j*s/n],'rgba(24,14,34,.3)');for(let k=0;k<n/2;k++){const x=(k+(j%2)/2)*s*2/n;ln([x,j*s/n],[x,(j+1)*s/n],'rgba(24,14,34,.24)');if(r()<.2)poly(q(x,j*s/n,x+s*2/n,(j+1)*s/n),r()<.5?'rgba(255,210,170,.12)':'rgba(24,14,34,.16)')}}}
 else{const n=Math.round(s*(L===4?4:3));for(let j=0;j<n;j++)for(let k=0;k<n;k++)if((j+k)%2||r()<.2)poly(q(k*s/n,j*s/n,(k+1)*s/n,(j+1)*s/n),L===4?(r()<.5?'rgba(255,230,190,.1)':'rgba(24,18,40,.12)'):'rgba(255,240,210,.12)');for(let k=1;k<n;k++){ln([k*s/n,0],[k*s/n,s],'rgba(24,18,40,.26)');ln([0,k*s/n],[s,k*s/n],'rgba(24,18,40,.26)')}}
 cx.restore();if(L>=6){const m=.085;cx.strokeStyle=BZBR;cx.lineWidth=Math.max(.8,tw*.016);poly(q(m,m,s-m,s-m));cx.stroke()}}
// warm light lying on the ground
function bzPool(gx,gy,r,a,c){if(LT())return;const p=P(gx,gy);cx.save();cx.globalCompositeOperation='lighter';cx.translate(p[0],p[1]);cx.scale(1,.5);arGlow(0,0,r*tw,c||BZWA,a);cx.restore()}
// the usual start: plate, contact shadow, light on the ground
function bzBase(L,s,o={}){bzPlate(L,s,o);kSha(s,o.k||.92,o.cast==null?.16*s:o.cast);for(const q of o.pools||[])bzPool(...q)}

// ---------- live parts, all from cached sprites ----------
let BZPUF=null;
function bzPuffS(){if(BZPUF)return BZPUF;const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d'),r=g.createRadialGradient(20,18,2,24,24,23);r.addColorStop(0,'rgba(226,222,226,.95)');r.addColorStop(.55,'rgba(190,190,206,.55)');r.addColorStop(1,'rgba(170,174,200,0)');g.fillStyle=r;g.fillRect(0,0,48,48);return BZPUF=c}
function bzSmoke(p,sz,sd,n,sp,al){if(RM)return;const s=bzPuffS(),ga=cx.globalAlpha;for(let i=0;i<(n||3);i++){const t=((TIME*(sp||.22)+i/(n||3)+sd*.37)%1+1)%1,r=tw*sz*(.45+t*1.2);cx.globalAlpha=ga*(al||.5)*Math.min(1,t*5)*(1-t);cx.drawImage(s,p[0]-r+t*tw*sz*1.3+Math.sin(t*5+sd)*tw*.02,p[1]-r-t*tw*sz*5.2,r*2,r*2)}cx.globalAlpha=ga}
const bzGlow=(x,y,r,c,a)=>{const ga=cx.globalAlpha,k=cx.globalCompositeOperation;cx.globalCompositeOperation='lighter';fxGlow(x,y,r,c,a*ga*(LT()?.45:1));cx.globalAlpha=ga;cx.globalCompositeOperation=k};
// a turning part, drawn once per direction: paint(angle, level) draws it at the middle of a 1x1 tile standing on the ground
const BZDIR=36,BZLK=new WeakMap();
// where a turning part points: at its target, or idly looking about
function bzAim(o,o2={}){let an=o.ang;
 if(an==null){// idle: look somewhere, wait, look somewhere else
  const sd=(o.x*3.1+o.y*1.7),T=RM?0:TIME*.17+sd,i=Math.floor(T),f=bzCl((T-i)*9,0,1),r=k=>{const v=Math.sin((k+sd)*12.9898)*43758.5;return (v-Math.floor(v)-.5)*(o2.idle||1.7)};an=(o2.rest==null?.75:o2.rest)+r(i-1)+(r(i)-r(i-1))*f}
 return an}
function bzHead(o,t,L,z,paint,o2={}){const an=bzAim(o,o2);
 const a=an-Math.PI/4,i=((Math.round(a/(Math.PI*2)*BZDIR)%BZDIR)+BZDIR)%BZDIR,A=i/BZDIR*Math.PI*2,st=o2.st||0,key='H|'+t+'|'+L+'|'+i+(st?'|'+st:''),sp=arSprite(key,1,()=>paint(A,L,st),o2.up||.62,.3),rc=(o2.rec||0)*bzCl((o.flash||0)*8,0,1);
 const x=o.x-Math.cos(A)*rc,y=o.y-Math.sin(A)*rc,p=P(x,y),k=tw/sp.tw;cx.drawImage(sp.c,p[0]-sp.ax*k,p[1]-sp.ay*k-z*tw*.62,sp.w*k,sp.h*k);
 if(o.hit>0){const ga=cx.globalAlpha;cx.globalCompositeOperation='lighter';cx.globalAlpha=ga*Math.min(1,o.hit/.15)*.22;cx.drawImage(sp.c,p[0]-sp.ax*k,p[1]-sp.ay*k-z*tw*.62,sp.w*k,sp.h*k);cx.globalAlpha=ga;cx.globalCompositeOperation='source-over'}
 return A}
// a point in front (f), to the side (s) and above (z) of the middle of the tile, turned by A
const bzAt=(o,A,f,s,z)=>bzP(o.x+.5+f*Math.cos(A)-s*Math.sin(A),o.y+.5+f*Math.sin(A)+s*Math.cos(A),z);
function bzFlash(p,q,f,r,c){if(!(f>0))return;const k=bzCl(f*8,0,1),dx=q[0]-p[0],dy=q[1]-p[1],ga=cx.globalAlpha;cx.globalCompositeOperation='lighter';cx.globalAlpha=ga*k;cx.fillStyle=c||'#ffd98c';poly([[p[0]-dy*.26,p[1]+dx*.26],q,[p[0]+dy*.26,p[1]-dx*.26],[p[0]-dx*.15,p[1]-dy*.15]],c||'#ffd98c');cx.globalAlpha=ga;cx.globalCompositeOperation='source-over';bzGlow(p[0],p[1],tw*r,c||'#ffb45a',.8*k)}
// a solid turned with the head: local ring of [forward, side] points
const bzTR=(A,pts)=>{const c=Math.cos(A),s=Math.sin(A);return pts.map(([f,q])=>[.5+f*c-q*s,.5+f*s+q*c])};
const bzTB=(A,f0,f1,s0,s1)=>bzTR(A,[[f0,s1],[f1,s1],[f1,s0],[f0,s0]]);
function bzTub(A,f0,f1,s,z0,z1,w0,w1,c,rim){const p=bzAt({x:0,y:0},A,f0,s,z0),q=bzAt({x:0,y:0},A,f1,s,z1);arTube(p[0],p[1],q[0],q[1],w0*tw,w1*tw,c,rim);return [p,q]}
// a proper muzzle: collar with a rim and a dark bore, on the end of a tube running p -> q
function bzMuz(p,q,w,c,rim,len){const a=Math.atan2(q[1]-p[1],q[0]-p[0]),L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,k=Math.min(.9,(len||.1)*tw/L),m=kLp(q,p,k),W2=w*tw;arTube(m[0],m[1],q[0],q[1],W2,W2,c,null);const E=(k2,cc)=>{cx.fillStyle=cc;cx.beginPath();cx.ellipse(q[0],q[1],W2/2*k2,W2*.3*k2,a+Math.PI/2,0,7);cx.fill()};E(1,rim||arMix(c,'#fff0d8',.35));E(.68,'#0c1024')}
// draw something k times bigger, keeping the ground point (gx,gy) where it is
function bzAbout(gx,gy,k,fn){const p=P(gx,gy),q=[tw,th,ox,oy];tw*=k;th*=k;const r=P(gx,gy);ox+=p[0]-r[0];oy+=p[1]-r[1];try{fn()}finally{[tw,th,ox,oy]=q}}
