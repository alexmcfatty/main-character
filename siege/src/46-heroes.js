// ---------- The crew: figure engine and drawing kit (original designs; cast in 47-cast-*.js, spec in DESIGN.md section 9) ----------
// Units: feet at 0,0, y up is negative, 100 units = 1 world unit (tw px) on the map. Every figure faces right; the game mirrors it.
// A pose places hips, hands and feet; limbs are smooth tapered tubes; each cast member paints their own clothes, head and gear.
// A finished frame gets a rim light and a dark outline and is kept in a sheet, so a raider on the map costs one drawImage.
const HERO=(()=>{
let g=null,OL=2,HD=false,UU=1; // context, line weight, large picture?, device px per unit
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,mx=Math.max,mn=Math.min,ab=Math.abs,lp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v;
let SK0='',SK1='';const mixC=new Map();function mix(c,d,f){if(c===SK0)c=SK1;const key=c+d+f;let v=mixC.get(key);if(v)return v;const a=fxHex(c),b=fxHex(d);v='#'+[0,1,2].map(i=>Math.round(lp(a[i],b[i],f)).toString(16).padStart(2,'0')).join('');mixC.set(key,v);return v}
// pop: more colour and a bit more light, so clothes read like painted plastic; deep: the same hue, darker and richer
const popC=new Map(),hsl=(c,ks,l0,l1)=>{const [R1,G1,B1]=fxHex(c),m=mx(R1,G1,B1),n=mn(R1,G1,B1),a=(m+n)/2;return '#'+[R1,G1,B1].map(v=>Math.round(cl(cl(a+(v-a)*ks,0,255)*l1+l0,0,255)).toString(16).padStart(2,'0')).join('')};
function pop(c){if(typeof c!=='string'||c[0]!=='#')return c;let v=popC.get(c);if(!v){v=hsl(c,1.34,8,1.08);popC.set(c,v)}return v}
const deepC=new Map();function deep(c){let v=deepC.get(c);if(!v){const [a,b,e]=fxHex(c),warm=a>150&&b>a*.45&&e<b*.85;v=warm?mix(hsl(c,1.2,0,.62),'#8a2a18',.34):mix(hsl(c,1.25,0,.56),'#3a1450',.18);deepC.set(c,v)}return v}
const NAVY='#161b3c',WARM='#ffdfa8',dk=(c,f)=>mix(c,NAVY,f),li=(c,f)=>mix(c,WARM,f),ink=c=>mix(c,'#1a0c22',.68),rgba=(c,a)=>{const r=fxHex(c);return `rgba(${r[0]},${r[1]},${r[2]},${a})`};
// keyframes: K(q, t0,v0, t1,v1, ...) with smooth steps; KS holds the ease sharper for strikes
function K(q,...a){if(q<=a[0])return a[1];for(let i=2;i<a.length;i+=2)if(q<=a[i]){let t=(q-a[i-2])/(a[i]-a[i-2]);t=t*t*(3-2*t);return lp(a[i-1],a[i+1],t)}return a[a.length-1]}
// ---- paths ----
function pS(p){const n=p.length/2;g.beginPath();g.moveTo(p[0],p[1]);const tx=[],ty=[];for(let i=0;i<n;i++){const a=(i-1+n)%n*2,c=(i+1)%n*2,x=p[c]-p[a],y=p[c+1]-p[a+1],d=Math.hypot(x,y)||1;tx.push(x/d);ty.push(y/d)}
 for(let i=0;i<n;i++){const j=(i+1)%n,x=p[i*2],y=p[i*2+1],X=p[j*2],Y=p[j*2+1],d=Math.hypot(X-x,Y-y)*.36;g.bezierCurveTo(x+tx[i]*d,y+ty[i]*d,X-tx[j]*d,Y-ty[j]*d,X,Y)}g.closePath()}
function pR(p,r){const n=p.length/2;g.beginPath();g.moveTo((p[n*2-2]+p[0])/2,(p[n*2-1]+p[1])/2);for(let i=0;i<n;i++){const j=(i+1)%n;g.arcTo(p[i*2],p[i*2+1],p[j*2],p[j*2+1],mn(r,Math.hypot(p[j*2]-p[i*2],p[j*2+1]-p[i*2+1])*.48))}g.closePath()}
function bbox(p){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=mn(a,p[i]);c=mx(c,p[i]);b=mn(b,p[i+1]);d=mx(d,p[i+1])}return [a,b,c,d]}
// ---- one painted form: coloured dark line, warm-to-navy gradient, a soft core shadow lower right and a warm light upper left ----
// o: f flat, ol line weight (0 none), hi/lo strengths, s size of the shading band, in: painter clipped to the form
function form(mk,b,c,o={}){const w=b[2]-b[0],h=b[3]-b[1];if(c===SK0)c=SK1;const ik0=o.ink||ink(c);c=pop(c);
 if(o.ol!==0){mk();g.lineJoin='round';g.lineCap='round';g.strokeStyle=ik0;g.lineWidth=OL*1.15*(o.ol||1);g.stroke()}
 mk();if(o.f){g.fillStyle=c;g.fill();if(o.in){g.save();g.clip();o.in();g.restore()}return}
 const hi=o.hi==null?.2:o.hi,lo=o.lo==null?.32:o.lo,D0=deep(c),q=g.createLinearGradient(b[0]+w*.22,b[1],b[0]+w*.68,b[3]);q.addColorStop(0,mix(c,'#fff2d0',mn(.6,hi*1.5)));q.addColorStop(.36,c);q.addColorStop(.72,mix(c,D0,lo*.8));q.addColorStop(1,mix(c,D0,mn(1,lo*1.9)));g.fillStyle=q;g.fill();
 g.save();g.clip();if(o.in)o.in();
 const s=o.s||mn(7,mn(w,h)*.24);
 g.lineJoin='round';for(const f of HD?[1,.9,.8,.7,.6,.5,.4,.3,.2,.1]:[.8]){const d=s*f;g.save();g.translate(-d*.85,-d*.6);mk();g.strokeStyle=rgba(D0,(HD?.068:.36)*(lo/.38));g.lineWidth=d*2;g.stroke();g.restore()}
 // light bounced up from the ground on the shadow edge, then the shiny spot up top
 if(mn(w,h)>6){const d=s*.3;g.save();g.translate(-d*.4,-d*.4);mk();g.strokeStyle=rgba('#ffb98a',HD?.2:.16);g.lineWidth=d;g.stroke();g.restore();
  const X=b[0]+w*.33,Y=b[1]+h*.24,rr=mn(w,h)*.42,k=g.createRadialGradient(X,Y,0,X,Y,rr);k.addColorStop(0,`rgba(255,250,232,${.3+hi*.75})`);k.addColorStop(.45,`rgba(255,246,220,${.1+hi*.3})`);k.addColorStop(1,'rgba(255,246,220,0)');g.fillStyle=k;g.fillRect(X-rr,Y-rr,rr*2,rr*2)}
 g.restore()}
// body shape: while a torso is painted every point goes through WP, so clothes, belts and badges follow the belly
let WP=null;const wp=p=>{if(!WP)return p;const o=[];for(let i=0;i<p.length;i+=2)o.push(...WP(p[i],p[i+1]));return o};
const S=(p,c,o)=>{p=wp(p);form(()=>pS(p),bbox(p),c,o)},R=(p,r,c,o)=>{p=wp(p);form(()=>pR(p,r),bbox(p),c,o)};
const E=(x,y,rx,ry,c,o,a)=>{if(WP)[x,y]=WP(x,y);return form(()=>{g.beginPath();g.ellipse(x,y,ab(rx),ab(ry),a||0,0,TAU)},[x-rx,y-ry,x+rx,y+ry],c,o)};
const B2=(x,y,w,h,r,c,o)=>R([x,y,x+w,y,x+w,y+h,x,y+h],r,c,o); // box
// a tapered smooth tube through 2 to 4 points; rs radii per point
function tubeP(p,rs,m){const n=p.length/2,out=[],bk=[],N1=m||(n>2?22:3);for(let i=0;i<=N1;i++){const f=i/N1*(n-1),k=mn(n-2,Math.floor(f)),t=f-k,P0=mx(0,k-1),P3=mn(n-1,k+2),c=(a,b,d,e)=>.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t),d1=(a,b,d,e)=>.5*((d-a)+2*(2*a-5*b+4*d-e)*t+3*(3*b-a-3*d+e)*t*t);
  const x=c(p[P0*2],p[k*2],p[k*2+2],p[P3*2]),y=c(p[P0*2+1],p[k*2+1],p[k*2+3],p[P3*2+1]);let dx=d1(p[P0*2],p[k*2],p[k*2+2],p[P3*2]),dy=d1(p[P0*2+1],p[k*2+1],p[k*2+3],p[P3*2+1]);const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const tt=t*t*(3-2*t),r=lp(rs[k],rs[k+1],tt);
  if(!i||i===N1){const s=i?1:-1;for(let j=0;j<=10;j++){const ux=dx*s,uy=dy*s,nx=-uy,ny=ux,ca=cos((j/10-.5)*Math.PI),sa=sin((j/10-.5)*Math.PI);const X=x+(ux*ca+nx*sa)*r,Y=y+(uy*ca+ny*sa)*r;if(i)out.push([X,Y]);else bk.push([X,Y])}continue}
  out.push(['L',x+dy*r,y-dx*r,x-dy*r,y+dx*r])}
 const A=[],Z=[];for(const v of out)if(v[0]==='L'){A.push(v[1],v[2]);Z.unshift(v[3],v[4])}
 const cap=out.filter(v=>v[0]!=='L').flat(),st=bk.flat();return [...st,...A,...cap,...Z]}
const T=(p,rs,c,o)=>{p=wp(p);const q=tubeP(p,rs);form(()=>{g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.closePath()},bbox(q),c,o)};
// strokes: L straight, C curved through points
function L(c,w,...p){p=wp(p);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function C(c,w,...p){p=wp(p);const n=p.length/2;g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);if(n===3)g.quadraticCurveTo(2*p[2]-(p[0]+p[4])/2,2*p[3]-(p[1]+p[5])/2,p[4],p[5]);
 else for(let i=0;i<n-1;i++){const a=mx(0,i-1)*2,b=i*2,c2=b+2,d=mn(n-1,i+2)*2;g.bezierCurveTo(p[b]+(p[c2]-p[a])/6,p[b+1]+(p[c2+1]-p[a+1])/6,p[c2]-(p[d]-p[b])/6,p[c2+1]-(p[d+1]-p[b+1])/6,p[c2],p[c2+1])}g.stroke()}
// a rope, cable or chain: dark casing then colour
const rope=(c,w,...p)=>{C(ink(c),w+OL*1.6,...p);C(c,w,...p);if(HD)C(rgba(WARM,.35),w*.3,...p.map((v,i)=>i%2?v-w*.2:v-w*.15))};
function chain(c,x1,y1,x2,y2,n,r,sag){for(let i=0;i<=n;i++){const t=i/n,x=lp(x1,x2,t),y=lp(y1,y2,t)+(sag||0)*4*t*(1-t);g.beginPath();g.ellipse(x,y,r,r*.68,Math.atan2(y2-y1,x2-x1)+(i%2?.9:0),0,TAU);g.strokeStyle=ink(c);g.lineWidth=r*.6+OL*1.3;g.stroke();g.strokeStyle=c;g.lineWidth=r*.6;g.stroke()}}
function at(x,y,a,fn,sx,sy){const w=WP;if(w){[x,y]=w(x,y);WP=null}g.save();g.translate(x,y);if(a)g.rotate(a);if(sx!=null)g.scale(sx,sy==null?sx:sy);try{fn()}finally{g.restore();WP=w}}
const alpha=(a,fn)=>{const k=g.globalAlpha;g.globalAlpha=k*a;fn();g.globalAlpha=k};
// light goes on its own layer so it never picks up the outline
let GLX=null;function lit(f){if(!GLX||g===GLX){f();return}const k=g;GLX.setTransform(k.getTransform());g=GLX;try{f()}finally{g=k}}
function glow(x,y,r,c,a){if(r<=0||a<=0)return;lit(()=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgba(li(c,.5),a));q.addColorStop(.35,rgba(c,a*.5));q.addColorStop(1,rgba(c,0));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()})}
const rnd=s=>{const v=sin(s*127.1+3.7)*43758.5453;return v-Math.floor(v)};
const puff=(x,y,r,a,c)=>lit(()=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgba(c||'#cbb893',a));q.addColorStop(.6,rgba(c||'#cbb893',a*.55));q.addColorStop(1,rgba(c||'#cbb893',0));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()});
function dust(x,y,r,e,sd){for(let i=0;i<5;i++){const d=(i-2)/2;puff(x+d*r*(.5+e),y-r*.16-rnd(sd+i)*r*.35*e,r*(.32+.3*e)*(1-ab(d)*.25),.55*(1-e))}}
function impact(x,y,r,e,sd){if(e<0||e>1)return;const a=1-e;lit(()=>{for(let i=0;i<6;i++){const an=-2.7+i*.9+rnd(sd+i)*.5,q=r*(.3+.7*e);L(rgba('#ffe9b8',a),r*.09*a+.5,x+cos(an)*q,y+sin(an)*q,x+cos(an)*(q+r*.4*a),y+sin(an)*(q+r*.4*a))}});dust(x,y+r*.2,r*.8,e,sd)}
function bolt(x1,y1,x2,y2,amp,sd,c,w){lit(()=>{const p=[x1,y1],n=6;for(let i=1;i<n;i++){const q=i/n;p.push(lp(x1,x2,q)+(rnd(sd+i)-.5)*amp,lp(y1,y2,q)+(rnd(sd+i+40)-.5)*amp)}p.push(x2,y2);L(rgba(c,.45),w*3,...p);L('#fbfdf2',w,...p)})}
// two-bone joint; s picks the side it bends to
function ik(ax,ay,bx,by,l1,l2,s){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01;const m=(l1+l2)*.992;if(d>m){bx=ax+dx/d*m;by=ay+dy/d*m;dx=bx-ax;dy=by-ay;d=m}
 const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(mx(0,l1*l1-a*a));return [ax+dx/d*a+s*dy/d*h,ay+dy/d*a-s*dx/d*h,bx,by]}

// ---------- faces ----------
// Head space: crown y -13, chin y 13, facing right; the face's centre line is at about x 4.
// eye: a heavy upper lid does most of the acting. o: lid 0..1 closed, c iris, lx/ly look, bag, brow is separate
function eye(x,y,r,o={}){const lid=o.lid==null?.25:o.lid;if(lid>=.95){C('#2a1626',HD?1:1.5,x-r,y+r*.2,x,y+r*.55,x+r,y+r*.1);return}
 if(HD){E(x,y,r,r*1.05,'#fbf3e4',{hi:.02,lo:.22,ol:.55,ink:'#3a2030',in:()=>{const ix=x+(o.lx==null?r*.22:o.lx*r),iy=y+(o.ly||0)*r+r*.08;g.fillStyle=o.c||'#4a3524';g.beginPath();g.arc(ix,iy,r*.62,0,TAU);g.fill();g.fillStyle='#140d18';g.beginPath();g.arc(ix,iy,r*.36,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ix-r*.22,iy-r*.25,r*.17,0,TAU);g.fill()}});
  g.save();g.beginPath();g.ellipse(x,y,r*1.12,r*1.17,0,0,TAU);g.clip();g.fillStyle=o.sk||'#c98';g.fillRect(x-r*2,y-r*1.3,r*4,r*2.35*lid+r*.12);g.restore();const ly=y-r*1.05+r*2.1*lid;C('#2a1626',.85,x-r*1.12,ly+r*.22,x,ly-r*(lid<.35?.18:.02),x+r*1.12,ly+r*.16);
  if(o.lash){L('#2a1626',.7,x+r*1.05,ly+r*.1,x+r*1.6,ly-r*.35)}
  if(o.bag)C(rgba('#6a3040',.5),.7,x-r*.8,y+r*1.45,x,y+r*1.75,x+r*.85,y+r*1.4)}
 else{const R0=r*1.12;g.fillStyle='#fff6e6';g.beginPath();g.ellipse(x,y,R0,R0*(1-lid*.55),0,0,TAU);g.fill();g.fillStyle='#1b1226';g.beginPath();g.ellipse(x+(o.lx==null?.3:o.lx)*r,y+r*.1*lid,r*.68,r*(.8-lid*.4),0,0,TAU);g.fill()}}
const brow=(x,y,w,th,a,c)=>at(x,y,a,()=>S([-w,th*.35,-w*.4,-th*.55,w*.5,-th*.5,w,th*.1,w*.3,th*.5,-w*.5,th*.55],c,{ol:HD?.3:0,hi:.12,lo:.2}));
const nose=(x,y,w,h,c)=>{S([x-w*.35,y-h*.55,x+w*.2,y-h*.5,x+w*.62,y+h*.1,x+w*.45,y+h*.48,x-w*.1,y+h*.55,x-w*.6,y+h*.4,x-w*.55,y+h*.05],c,{ol:HD?.5:.42,ink:dk(c,.55),hi:.28,lo:.3});if(HD){g.fillStyle=rgba('#fff4dc',.5);g.beginPath();g.ellipse(x+w*.12,y+h*.08,w*.13,h*.1,-.4,0,TAU);g.fill()}};
const cheek=(x,y,r,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,rgba('#c8483c',a));q.addColorStop(1,rgba('#c8483c',0));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const ear=(x,y,r,c)=>{E(x,y,r*.78,r,c,{ol:.7,lo:.3},-.15);if(HD)C(rgba('#5a2430',.55),.7,x-r*.2,y-r*.5,x+r*.3,y-r*.1,x-r*.1,y+r*.45)};
// mouth kinds: flat, frown, smile, grit, open, wry
function mouth(x,y,w,k){const c='#4a1f28',t=HD?1:1.5;if(k==='grit'){R([x-w,y-1.3,x+w,y-1.7,x+w*.9,y+1.8,x-w*.9,y+1.7],1.1,'#f4ead8',{ol:.6,ink:c,f:1});L(rgba(c,.7),.5,x-w,y+.1,x+w,y);if(HD)for(let i=-1;i<2;i++)L(rgba(c,.5),.4,x+i*w*.5,y-1.4,x+i*w*.5,y+1.5);return}
 if(k==='open'){S([x-w*.8,y-1.6,x,y-2.1,x+w*.85,y-1.7,x+w*.6,y+2.6,x,y+3.4,x-w*.6,y+2.6],c,{ol:.4,f:1,in:()=>{g.fillStyle='#c2605c';g.beginPath();g.ellipse(x,y+3,w*.6,1.7,0,0,TAU);g.fill();g.fillStyle='#f4ead8';g.fillRect(x-w,y-2.4,w*2,1.5)}});return}
 const m=k==='smile'?1.5:k==='frown'?-1.4:k==='wry'?.2:0;C(c,t,x-w,y-m*.6,x,y+m*.7,x+w,y-m*.6-(k==='wry'?1.5:0));if(HD&&k!=='flat')C(rgba(c,.4),.6,x-w*.45,y+2.6,x,y+3,x+w*.45,y+2.5)}

// ---------- body parts ----------
function hand(x,y,a,r,c,o={}){at(x,y,a,()=>{ // a = direction of the forearm; fist by default
 if(o.open){for(let i=0;i<4;i++){const an=-.5+i*.33;T([r*.5*cos(an),r*.75*sin(an)*1.1,r*1.95*cos(an),r*1.6*sin(an)],[r*.36,r*.3],c,{ol:.8})}T([0,-r*.4,r*.5,-r*1.5],[r*.4,r*.32],c,{ol:.8});E(r*.35,0,r*.95,r*.88,c,{ol:.75});return}
 if(o.point){T([r*.5,-r*.35,r*2.2,-r*.4],[r*.36,r*.3],c)}
 S([-r*.75,-r*.72,r*.3,-r*.98,r*1.2,-r*.62,r*1.3,r*.35,r*.75,r*.95,-r*.3,r*.88,-r*.8,r*.4],c,{lo:.32});
 if(HD){for(let i=-1;i<2;i++)C(rgba('#4a1f28',.42),.7,r*1.15,i*r*.42,r*.62,i*r*.42+r*.05)}T([-r*.25,-r*.62,r*.55,-r*.3],[r*.34,r*.3],li(c,.14),{ol:.4,ink:dk(c,.55),lo:.2})})}
// feet: style 0 work boot, 1 sneaker, 2 gumboot, 3 dress shoe, 4 steel plate boot. x,y = middle of the sole at the ankle
function boot(x,y,a,z,c,st,sole){at(x,y,a||0,()=>{const s=sole||'#e2cfa4';
 if(st===2)R([-5.4,-17,5.2,-17,5.4,-7,12.6,-5.4,12.6,0,-5.6,0],3.2,c,{in:()=>L(rgba('#fff',.22),1.6,-2.4,-14,-2,-6)});
 else if(st===1){S([-5.8,-8,-1,-9.8,4,-8.6,8,-6,13,-4.6,13.6,-1.6,4,-1,-6.6,-1.4],c);L(rgba('#fff',.85),1.6,2.4,-6.6,5.6,-3.8)}
 else if(st===3)S([-5,-8.4,3,-8.6,6.6,-5.2,12.8,-3.6,13,-.8,-5.2,-.8],c,{hi:.35});
 else{S([-6,-10.4,3.6,-10.8,5.4,-7.4,11.6,-6.2,13.4,-2.6,12.6,-1,-6,-1],c,{hi:.24});if(HD){for(let i=0;i<3;i++)L(rgba('#f0ddb0',.75),.9,1.6+i*1.7,-9+i*1.2,4.6+i*1.8,-8.2+i*1.5)}if(st===4)S([5,-6.8,11.6,-6.2,13.4,-2.6,12.6,-1,6,-1],'#a8b0bc',{ol:.6,hi:.4})}
 if(st!==2)R([-6.4,-2.2,13.9,-2.2,13.9,.7,-6.4,.7],1.2,s,{ol:.8,lo:.5});else R([-6,-1.6,13.2,-1.6,13.2,.7,-6,.7],1,dk(c,.35),{ol:.6})},z,z)}
// legs: c trousers; o.short bare shin with sock colour; per cast member
function leg(X,near){const {M,p,D}=X,f=near?p.fN:p.fF,o=D.leg(X),d=c=>near?c:dk(c,.34),bz=(o.bz||1)*M.bz,ah=(o.st===2?13:8)*bz,r=f[2]||0,hx=X.hip[0]+(near!==X.back?-1:1)*M.hw,hy=X.hip[1]-1,ax=f[0]+sin(r)*ah,ay=f[1]-cos(r)*ah,q=ik(hx,hy,ax,ay,M.tl,M.sl,1);
 const c=d(o.c);boot(f[0],f[1],r,bz,d(o.b),o.st,o.sole&&d(o.sole));
 if(o.short){T([lp(hx,q[0],.8),lp(hy,q[1],.8),q[0],q[1],q[2],q[3]],[M.rK*.72,M.rK*.76,M.rA*.78],d(o.skin));const sx=lp(q[0],q[2],.3),sy=lp(q[1],q[3],.3);T([sx,sy,q[2],q[3]],[M.rA*.96,M.rA*.86],d(o.sock));L(ink(o.sock),1,sx-M.rA*.8,sy+1.4,sx+M.rA*.8,sy+1.8);T([hx,hy,lp(hx,q[0],.86),lp(hy,q[1],.86)],[M.rT,M.rK*1.22],c)}
 else T([hx,hy,q[0],q[1],q[2],q[3]],[M.rT,M.rK,M.rA],c,{in:()=>{if(HD)C(rgba(NAVY,.35),1,q[0]-M.rK,q[1]-1,q[0],q[1]+1,q[0]+M.rK*.6,q[1]-1)}});
 if(o.x)o.x(q,near,d,hx,hy,f)}
// arm: sleeve colour, bare forearm if o.bare, then the hand. s 'N' near, 'F' far
function armQ(X,near){const {M,p}=X,s=near?X.sN:X.sF,h=X.tp(...(near?p.hN:p.hF)),e=(near?p.eN:p.eF)||-1;return [s,ik(s[0],s[1],h[0],h[1],M.ul,M.fl,e)]}
function arm(X,near){return HERO.limb(X,near,armQ(X,near))}
function armOld(X,near){const {M,D,p}=X,[s,q]=armQ(X,near),o=D.arm(X,near),d=c=>near||X.back&&0?c:dk(c,.26),a=(near?p.aN:p.aF)!=null?(near?p.aN:p.aF):Math.atan2(q[3]-q[1],q[2]-q[0]);const H=near?X.hN:X.hF;H[0]=q[2];H[1]=q[3];H[2]=a;
 if(o.bare){T([lp(s[0],q[0],.6),lp(s[1],q[1],.6),q[0],q[1],q[2],q[3]],[M.rE*.95,M.rE,M.rW],d(o.skin));if(o.fore)o.fore(s,q,d,near)}
 const hh=()=>hand(q[2]+cos(a)*M.rH*.35,q[3]+sin(a)*M.rH*.35,a,M.rH,d(o.glove||o.skin),near?{open:p.oN,point:p.ptN}:{open:p.oF,point:p.ptF});
 if(!o.cuffOver)hh();
 if(o.bare)T([s[0],s[1],lp(s[0],q[0],.82),lp(s[1],q[1],.82)],[M.rU,M.rE*1.18],d(o.c));
 else{T([s[0],s[1],q[0],q[1],lp(q[0],q[2],.93),lp(q[1],q[3],.93)],[M.rU,M.rE,M.rW],d(o.c),{in:()=>{if(o.band){const x=lp(s[0],q[0],.55),y=lp(s[1],q[1],.55),b=Math.atan2(q[1]-s[1],q[0]-s[0]),w=o.bw||4;at(x,y,b,()=>{g.fillStyle=o.band;g.fillRect(-w/2,-20,w,40)})}if(HD)C(rgba(NAVY,.32),1,q[0]-M.rE*.6,q[1]+M.rE*.5,q[0],q[1],q[0]+M.rE*.8,q[1]-M.rE*.4)}});
  if(o.cuff){const x=lp(q[0],q[2],.86),y=lp(q[1],q[3],.86),b=Math.atan2(q[3]-q[1],q[2]-q[0]);at(x,y,b,()=>R([-2.4,-M.rW*1.12,2,-M.rW*1.12,2,M.rW*1.12,-2.4,M.rW*1.12],1.2,d(o.cuff),{ol:.8}))}}
 if(o.x)o.x(s,q,d,near);
 if(o.cuffOver)hh()}
// legs of a run or walk: planted, rolls to the toe, swings through. t 0..1
function stepF(t,st,lf,du){t-=Math.floor(t);if(t<du){const q=t/du;return [lp(st,-st,q),0,q<.2?lp(-.32,0,q/.2):q>.62?lp(0,.62,(q-.62)/.38):0]}const q=(t-du)/(1-du),e=q*q*(3-2*q);return [lp(-st,st*1.06,e),-sin(q*Math.PI)*lf-(1-q)*1.5,lp(.85,-.36,e)]}
const RUN=(t,o={})=>{const st=o.st||15,lf=o.lf||9,du=o.du||.46,p=t*TAU,s=sin(p),aw=o.aw==null?11:o.aw,b=o.bob==null?3:o.bob,ay=o.ay==null?-15:o.ay,ax=o.ax||2,k=o.cx||0;
 return {x:0,y:-ab(cos(p-.35))*b+b*.55,l:(o.l==null?.12:o.l)+.025*sin(2*p),t,run:1,tw:s,fN:stepF(t,st,lf,du),fF:stepF(t+.5,st,lf,du),hN:[ax-cos(p)*aw-6,ay+ab(cos(p))*-2.5+(cos(p)>0?2:-3)],hF:[ax+cos(p)*aw+6,ay+ab(cos(p))*-2.5+(cos(p)<0?2:-3)],hl:-(o.l==null?.12:o.l)*.55+.03*sin(2*p+1),hy:-.8*sin(2*p-.9),sw:sin(2*p-1.1),...(o.p||{})}};
const STAND=(t,o={})=>{const s=sin(t*TAU);return {x:0,y:0,l:0,b:s,t,fN:[-8,0,0],fF:[9,-1.5,0],hN:[-13,-6+s*.4],hF:[14,-7+s*.4],eF:1,hl:0,hy:-s*.45,sw:s*.25,...o}};
// blend two poses (numbers and points) by w; flags come from b once w passes a half
function mixP(a,b,w){const o={...(w>.5?b:a)};for(const k of ['x','y','l','b','hl','hx','hy','sw','tw'])o[k]=lp(a[k]||0,b[k]||0,w);for(const k of ['fN','fF','hN','hF'])o[k]=a[k].map((v,i)=>lp(v||0,(b[k][i]||0),w));return o}
// knocked out: legs go, sits down with a thump, waves it off
const KO=(q,o={})=>{const d=o.d||8,sit=K(q,0,0,.12,-.12,.36,1.08,.45,1),h=o.hip;return {x:-K(q,0,0,.36,9,1,9),y:lp(0,-h-d,sit),l:K(q,0,-.12,.3,-.42,.5,.02,1,.05),t:0,ko:mx(q,.01),fN:[K(q,0,-8,.36,15,1,15),0,K(q,0,0,.36,-1,1,-.95)],fF:[K(q,0,9,.36,22,1,22),-1.5,K(q,0,0,.36,-.9,1,-.8)],
 hN:q<.45?[K(q,0,-13,.3,-20,.45,-15),K(q,0,-8,.3,-34,.45,-1)]:[-15,-1],hF:[K(q,.4,18,.55,20,1,20)+sin(q*30)*K(q,.5,0,.58,5,.92,5,1,1),K(q,0,-14,.4,-10,.56,-31,.9,-31,1,-16)],oF:q>.5,aF:q>.5?-1.35+sin(q*30)*.35:null,hl:K(q,0,-.25,.4,.3,.55,.05,1,.12)+(q>.55?sin(q*26)*.06:0),hy:K(q,.3,0,.42,3,.55,0),sw:sin(q*20)*(1-q),e:q<.5?'ouch':'ko'}};

// slipped on oil: feet shoot forward, flat on the back, kicks at the air, then sits up. Built from the same joints
const SLIP=(q,o)=>{const h=o.hip,d=(o.d||21),f=K(q,0,0,.2,1),up=K(q,.82,0,1,1),k=f*(1-up),w=sin(q*31)*k;return {x:lp(-6,4,f)+up*2,y:lp(0,-h-d,f)-sin(mn(1,q/.2)*Math.PI)*12,l:-1.38*k-.15*up,t:0,ko:.01,sl:1,fN:[lp(-4,15,f)+w*4,lp(0,-25,f)*(1-up),-1.1*f*(1-.4*up)],fF:[lp(9,23,f)-w*4,lp(-1.5,-19,f)*(1-up)-w*2,-1*f*(1-.3*up)],hN:[lp(-16,21,k),lp(-8,-38,k)+w*6],hF:[lp(17,27,k),lp(-10,-22,k)-w*6],oN:1,oF:1,hl:.35*k+w*.1,hy:0,sw:w,e:up>.5?'atk':'ouch'}};

// ---------- one figure ----------
const M0={hip:-34,sh:-64,hy:-80,hs:1,hw:6.5,sw:14,tl:16.5,sl:15,rT:7.6,rK:6.2,rA:5.2,ul:15,fl:14.5,rU:6,rE:5,rW:4.5,rH:5.4,bz:1,H:98,hx:2};
// ---------- the glow-up: what training does to a body, level 1 to 5 ----------
// z size on the map, leg/tor lengths, sh shoulders, wa waist and hp hips (half widths as a share of the frame), bf belly forward,
// up/bi/fo/wr arm thickness at shoulder, biceps, forearm and wrist, ha hands, th thighs, mus muscle 0..1, fat 0..1, face 0 soft .. 1 cut
const FIT=[null,
 {z:.80,leg:.68,tor:.88,sh:.86,wa:1.30,hp:1.10,bf:6,up:.92,bi:.92,fo:.74,wr:.60,ha:.92,th:1.05,mus:0,fat:1,face:0,pale:1,spots:7,wob:1,gut:1},
 {z:.89,leg:.80,tor:.94,sh:.96,wa:1.06,hp:1.00,bf:3,up:.96,bi:.96,fo:.86,wr:.66,ha:1,th:1.05,mus:.12,fat:.5,face:.28,pale:.55,spots:4,wob:.6},
 {z:.98,leg:.92,tor:1,sh:1.14,wa:.86,hp:.88,bf:0,up:1.16,bi:1.16,fo:1.08,wr:.74,ha:1.08,th:1.1,mus:.5,fat:0,face:.6,pale:.15,spots:1,wob:.2},
 {z:1.08,leg:1,tor:1.04,sh:1.34,wa:.80,hp:.86,bf:0,up:1.46,bi:1.44,fo:1.32,wr:.82,ha:1.18,th:1.36,mus:.8,fat:0,face:.84,pale:-.4,spots:0,wob:0},
 {z:1.20,leg:1.04,tor:1.1,sh:1.56,wa:.78,hp:.86,bf:0,up:1.72,bi:1.66,fo:1.5,wr:.92,ha:1.26,th:1.62,mus:1,fat:0,face:1,pale:-1,spots:0,wob:0}];
const fitM=(D,lv)=>{const c=D.ML||(D.ML=[]);if(c[lv])return c[lv];const m={...D.M},F=FIT[lv],h0=lp(m.hip,-34,.45),sh=m.sh-m.hip,big=D.M.sw>30;m.fr=lp(D.M.sw,16.5,.55);m.hip=h0*F.leg;m.sh=m.hip+lp(sh,-34,.35)*F.tor;m.hs=big?1.62:D.M.sw>22?1.36:1.4;
 m.hy=m.sh-m.hs*15.2+[0,6,4.5,2,-.5,-2.5][lv];m.sw=m.fr*F.sh;m.hw=mx(6.2,m.fr*.42)*lp(1,F.th,.5);m.aa=lp(D.M.rU,7.4,.6);m.rU=m.aa*F.up;m.rE=m.aa*.86*lp(1,F.up,.4);m.rW=m.aa*F.wr;m.rH=lp(D.M.rH,6.6,.5)*F.ha*1.06;
 m.rT=lp(m.rT,9,.5)*F.th;m.rK=lp(m.rK,7,.5)*lp(1,F.th,.6);m.rA=lp(m.rA,6,.4)*lp(1,F.th,.3);m.bz=mn(1.75,m.bz*1.12);m.rN=lp(6.2,big?16:12.5,F.mus);m.hx=lp(m.hx||2,2.5,.6);const ln=(-m.hip-1-8*m.bz)*1.035;m.tl=ln*.52;m.sl=ln*.48;m.ul=lp(m.ul,15,.3)*F.tor;m.fl=lp(m.fl,14.5,.3)*F.tor;return c[lv]=m};
// spots, oily shine and bags under the eyes. Head space; the first spots are the ones that show on the map
const SPOTS=[[-3.6,5.6,1.35],[11,6.2,1.05],[4.4,-8,1.1],[0,9.4,1],[-6,1.6,.9],[9.4,-7.4,.8],[8.6,12,.85]];
function badSkin(X){const F=X.F,D=X.D;if(X.back||!F.spots)return;const all=D.look&&D.look.spots||SPOTS,n=HD?F.spots:Math.ceil(F.spots*.4),red=mix(SK1,'#c4302c',.62),halo=mix(SK1,'#d0403a',.5);
 for(const [x,y,r] of all.slice(0,n)){const q=g.createRadialGradient(x,y,r*.4,x,y,r*2.1);q.addColorStop(0,rgba(halo,.75));q.addColorStop(1,rgba(halo,0));g.fillStyle=q;g.beginPath();g.arc(x,y,r*2.1,0,TAU);g.fill();g.fillStyle=red;g.beginPath();g.ellipse(x,y,r*(HD?.95:1.25),r*(HD?.88:1.15),.3,0,TAU);g.fill();if(HD&&r>.85){g.fillStyle='#ecd294';g.beginPath();g.arc(x-r*.08,y-r*.14,r*.36,0,TAU);g.fill()}}}
const drip=(x,y,r,a)=>{if(a<=0)return;lit(()=>alpha(a,()=>{g.beginPath();g.moveTo(x,y-r*1.9);g.quadraticCurveTo(x+r*1.25,y,x,y+r);g.quadraticCurveTo(x-r*1.25,y,x,y-r*1.9);g.fillStyle='#bfe9ff';g.fill();g.strokeStyle='#3f86b4';g.lineWidth=HD?.5:.8;g.stroke()}))};
function sweat(X){const F=X.F;if(X.back||F.wob<.5||X.p.ko)return;const q=X.q||0;for(let i=0;i<(F.wob>.8?3:1);i++){const t=(q*2+i*.37)%1;drip(-9-i*3.5-t*5,-10+i*5-sin(t*3.1)*5+t*9,1.5+.3*(i%2),1-t*.8)}}
// the gear is winning: the whole body (feet pinned) tips back under the weight, overshoots and shakes
function wobble(X,pose,q){const w=X.F.wob;if(!w||X.p.ko||pose==='por')return 0;if(pose==='run'||pose==='grun'||pose==='runk')return w*.12*sin(q*TAU);
 if(pose==='atk')return w*(K(q,0,0,.36,-.26,.44,-.24,.62,.2,.8,.1,1,0)+(q<.46?.022*sin(q*88):.02*sin(q*50)*(1-q)));return w*(.03*sin(q*TAU)+.012*sin(q*TAU*8))}
const DEF={};
function add(k,D){const M=D.M={...M0,...D.M},ln=(-M.hip-1-8*M.bz)*1.035;M.tl=ln*.52;M.sl=ln*.48;D.k=k;DEF[k]=D}
const ARC={speed:'blur',titan:'titan',fly:'glider',shade:'shade',spark:'spark',medic:'mender',hero:'warden',generic:'brawler'};
const kindOf=k=>DEF[k]?k:ARC[fxArch(k)]||'brawler';
function poseOf(D,pose,q,L){const M=fitM(D,L);if(pose==='ko')return D.ko?D.ko(q,L):KO(q,{hip:M.hip});if(pose==='slip')return SLIP(q,{hip:M.hip,d:D.sd});if(pose==='win')return D.win?D.win(q,L):STAND(q,{hN:[-15,-8],hF:[17,-40+sin(q*TAU)*3],hl:.06*sin(q*TAU),e:'win'});return D[pose]?D[pose](q,L):D.idle(q,L)}
// seen from behind, hands that hang at one side in front view belong on the other side; hands reaching forward stay put
function turn(p){const o={...p,hN:p.hN.slice(),hF:p.hF.slice()};if(p.run){if(!p.keep){o.hN[0]+=12;o.hF[0]-=12}}else if(!p.fo&&!p.ko){if(o.hN[0]<0){o.hN[0]*=-1;o.eN=1}if(o.hF[0]>0&&o.hF[1]>-12){o.hF[0]*=-1;o.eF=-1}}return p.bk?{...o,...p.bk}:o}
function figure(D,lv,back,pose,q,por){const k0=[SK0,SK1],F=FIT[lv];SK0='';SK1=F.pale>0?mix(mix(D.skin||'#dd9b76','#b9b58c',.34*F.pale),'#d8867c',.12*F.pale):mix(D.skin||'#dd9b76','#cf7a3a',-.2*F.pale);SK0=D.skin||'';try{return figure1(D,lv,back,pose,q,F,por)}finally{SK0=k0[0];SK1=k0[1]}}
function figure1(D,lv,back,pose,q,F,por){const M=fitM(D,lv),p0=poseOf(D,pose,q,lv),p1=back?turn(p0):p0,wd=mx(0,M.sw-D.M.sw)*.9,p=wd&&!p1.ko&&!p1.fo?{...p1,hN:p1.hN[1]>-13&&ab(p1.hN[0])>5?[p1.hN[0]+Math.sign(p1.hN[0])*wd,p1.hN[1]-wd*.35,p1.hN[2]]:p1.hN,hF:p1.hF[1]>-13&&ab(p1.hF[0])>5?[p1.hF[0]+Math.sign(p1.hF[0])*wd*.7,p1.hF[1]-wd*.3,p1.hF[2]]:p1.hF}:p1,X={D,M,F,L:lv,back,p,pose,q,hd:HD,hip:[p.x||0,M.hip+(p.y||0)],hN:[0,0,0],hF:[0,0,0]},cs=cos(p.l||0),sn=sin(p.l||0);
 X.tp=(x,y)=>[X.hip[0]+x*cs-y*sn,X.hip[1]+x*sn+y*cs];X.in=f=>at(X.hip[0],X.hip[1],p.l||0,f);
 if(F.wob>.5&&p.e!=='win'&&!p.ko&&(pose==='atk'||pose==='run'))p.e='ouch';if(por&&lv===5&&!p.e)p.e='win';const wb=wobble(X,pose,q);if(wb){g.save();g.rotate(wb)}const sy=M.sh-M.hip-(p.b||0)*.5,tw2=(p.tw||0)*1.6;X.sy=sy;X.sN=X.tp((back?1:-1)*(M.sw-1)+(back?-tw2:tw2),sy+2);X.sF=X.tp((back?-1:1)*(M.sw-2.5)-(back?-tw2:tw2),sy+1);
 const n=X.tp(M.hx*(back?.7:1)+(p.hx||0),M.hy-M.hip-(p.b||0)*.7+(p.hy||0));X.head=n;
 const aN=armQ(X,true)[1],aF=armQ(X,false)[1];X.hN=[aN[2],aN[3],0];X.hF=[aF[2],aF[3],0]; // where the hands will be
 const head=()=>at(n[0],n[1],(p.l||0)*.6+(p.hl||0),()=>{if(back)at(0,0,0,()=>D.head(X),1,1);else HERO.face(X);badSkin(X);sweat(X)},M.hs,M.hs),body=()=>X.in(()=>HERO.trunk(X)),neck=()=>X.in(()=>HERO.neck(X)),warp=f=>f();
 const h=f=>{if(D[f]&&f!=='skirt')D[f](X)};
 const hid=back&&(p.fo||p.hN[0]<M.sw-6);if(back){h('front0');h('hold');arm(X,false);if(hid)arm(X,true);h('pre');leg(X,false);leg(X,true);h('skirt');neck();body();if(!hid)arm(X,true);head();h('pack');h('over')}
 else{h('pack');if(!p.fo)arm(X,false);h('pre');leg(X,false);leg(X,true);h('skirt');neck();body();if(p.fo)arm(X,false);head();h('hold');arm(X,true);h('front0');h('over')}
 if(wb)g.restore();return X}

// ---------- finishing one frame ----------
const BOX0=[46,50,122,12],mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const boxOf=(D,pose)=>{const b0=(D.box&&(D.box[pose]||D.box.all))||BOX0,b=[b0[0]+10,b0[1]+8,b0[2]+14,b0[3]];return pose==='ko'||pose==='slip'?[Math.max(b[0],96),b[1],pose==='slip'?Math.min(b[2],124):b[2],Math.max(b[3],24)]:b};
let W1=null,W2=null,W3=null;
function work(w,h){if(!W1){W1=mk(w,h);W2=mk(w,h);W3=mk(w,h)}for(const c of [W1,W2,W3]){if(c.width<w||c.height<h){c.width=mx(c.width,w);c.height=mx(c.height,h)}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,w+2,h+2)}}
// paints with fn into `o` at x0,y0 (w x h px; feet at ax,ay inside it), then rim light and outline. u = device px per unit
function finish(o,x0,y0,w,h,ax,ay,u,hd,fn){const keep=[g,OL,HD,UU];work(w,h);
 try{const a=W1.getContext('2d'),r=W2.getContext('2d');g=a;HD=!!hd||u>1.5;UU=u;OL=hd?1.05:cl(1.35/u,1.05,2.3);a.setTransform(u,0,0,u,ax,ay);GLX=W3.getContext('2d');fn();GLX=null;
  a.setTransform(1,0,0,1,0,0);const cp=(c,sx,sy)=>c.drawImage(W1,0,0,w,h,sx,sy,w,h),fill=c=>{r.globalCompositeOperation='source-in';r.fillStyle=c;r.fillRect(0,0,w,h)},clr=()=>{r.setTransform(1,0,0,1,0,0);r.globalCompositeOperation='source-over';r.clearRect(0,0,w,h);cp(r,0,0)};
  a.globalCompositeOperation='source-atop';
  const rim=(dx,dy,c,al)=>{clr();fill(c);r.globalCompositeOperation='destination-out';cp(r,dx,dy);a.globalAlpha=al;a.drawImage(W2,0,0,w,h,0,0,w,h);a.globalAlpha=1};
  const d=mx(1,u*(hd?.9:1.5));rim(d,d*.8,'#fff0c8',hd?.55:.6);rim(-d*.9,d*.15,'#8fb4ff',hd?.5:.36);
  clr();fill('#1c1230');o.setTransform(1,0,0,1,0,0);const t=hd?u*.55:cl(u*.8,.8,1.9);for(let i=0;i<8;i++)o.drawImage(W2,0,0,w,h,x0+cos(i*TAU/8)*t,y0+sin(i*TAU/8)*t,w,h);
  o.drawImage(W1,0,0,w,h,x0,y0,w,h);o.drawImage(W3,0,0,w,h,x0,y0,w,h)}
 finally{[g,OL,HD,UU]=keep;GLX=null}}
function render(k,lv,back,pose,q,u,hd,bx){const D=DEF[kindOf(k)],b=bx||boxOf(D,pose),w=Math.ceil((b[0]+b[1])*u)+4,h=Math.ceil((b[2]+b[3])*u)+4,ax=b[0]*u+2,ay=b[2]*u+2,out=mk(w,h);
 finish(out.getContext('2d'),0,0,w,h,ax,ay,u,hd,()=>{const X=figure(D,cl(lv|0||1,1,5),back,pose,q);if(D.fx)D.fx(X,q)});return {c:out,ax,ay,u,w,h}}

// ---------- sprite sheets ----------
// One sheet per person, level, view and pose; frames are painted the first time they are needed, within a small time budget per
// screen frame (the last good frame shows meanwhile). warm() fills sheets ahead of a raid.
const NF={idle:8,fid:22,run:12,atk:12,ko:12,win:12,slip:12,wait:8,runk:12,gidle:8,gfid:22,grun:12},SH=new Map(),BUD={t:-1,ms:0},LAST=new Map();let px=0;const MAXPX=18e6;
const now=()=>performance.now();
const bucket=v=>{v=cl(v,24,150);return 24*Math.pow(1.15,Math.ceil(Math.log(v/24)/Math.log(1.15)-.02))};
let bkA=0,bkB=0;const bkt=()=>{const v=tw*DPR;if(v!==bkA&&!(bkB&&typeof CAM!=='undefined'&&CAM.busy)){bkA=v;bkB=bucket(v)}return bkB};
function sheet(set,n,b,u){let s=SH.get(set);if(s){s.use=TIME;return s}const w=Math.ceil((b[0]+b[1])*u)+4,h=Math.ceil((b[2]+b[3])*u)+4,cols=mn(n,Math.max(1,Math.floor(2040/w))),c=mk(w*cols,h*Math.ceil(n/cols));
 s={c,x:c.getContext('2d'),ok:new Uint8Array(n),n,w,h,cols,ax:b[0]*u+2,ay:b[2]*u+2,u,last:-1,use:TIME,px:c.width*c.height};SH.set(set,s);px+=s.px;const base=set.replace(/\d+$/,'');s.old=LAST.get(base);if(s.old)s.old.old=null;LAST.set(base,s);
 if(px>MAXPX){const old=[...SH.entries()].filter(e=>e[1]!==s&&ab(TIME-e[1].use)>1.5).sort((a,b)=>a[1].use-b[1].use);for(const [k2,v]of old){if(LAST.get(k2.replace(/\d+$/,''))===v)LAST.delete(k2.replace(/\d+$/,''));if(px<MAXPX*.8)break;px-=v.px;v.c.width=v.c.height=0;SH.delete(k2)}}
 return s}
// paint(i) draws frame i. returns the frame index to show, or -1
function ready(s,i,paint,force){if(s.ok[i])return s.last=i;if(BUD.t!==TIME){BUD.t=TIME;BUD.ms=0}if(BUD.ms>2.2&&!force&&s.last>=0)return s.last;const t0=now();finish(s.x,(i%s.cols)*s.w,Math.floor(i/s.cols)*s.h,s.w,s.h,s.ax,s.ay,s.u,false,()=>paint(i));s.ok[i]=1;BUD.ms+=now()-t0;return s.last=i}
// what to show now: this sheet's frame, else the same frame from the previous zoom level while this one fills up
// (or any painted frame of the same person; with none at all they appear a frame or two later rather than stall the game)
const ANY=new Map(),live=t=>t&&t.c.width&&t.last>=0;
function show(s,i,paint,X,Y,zz,fxs,tilt,sx,sy,who){let t=s,f=-1;const o=s.old,full=BUD.t===TIME&&BUD.ms>2.2;
 if(!s.ok[i]&&full){if(live(o)&&o.ok[i]){t=o;f=i}else if(s.last>=0)f=s.last;else{t=live(o)?o:ANY.get(who);if(!live(t))return;f=t.last}t.use=TIME}else f=ready(s,i,paint);if(who)ANY.set(who,t);blit(t,f,X,Y,zz/t.u,fxs,tilt,sx,sy)}
const qOf=(pose,i,n)=>pose==='atk'||pose==='ko'||pose==='slip'?i/(n-1):i/n;
const setOf=(k,lv,back,pose)=>k+lv+(back?'b':'f')+pose+bkt().toFixed(0);
function blit(s,i,X,Y,z,fxs,tilt,sx,sy){const x=(i%s.cols)*s.w,y=Math.floor(i/s.cols)*s.h,w=s.w*z,h=s.h*z;
 if(!tilt&&fxs>0&&!sx){cx.drawImage(s.c,x,y,s.w,s.h,X-s.ax*z,Y-s.ay*z,w,h);return}
 cx.save();cx.translate(X,Y);if(tilt)cx.rotate(tilt);cx.scale(fxs<0?-(sx||1):(sx||1),sy||1);cx.drawImage(s.c,x,y,s.w,s.h,-s.ax*z,-s.ay*z,w,h);cx.restore()}
const offs=(X,Y)=>cx.canvas&&cx.canvas.id==='cv'&&(X<-tw*2.5||X>W+tw*2.5||Y<-tw||Y>H+tw*3);
// h = height in tile widths as given by HERO.h(k); a different value scales the figure
function draw(k,lv,X,Y,h,fxs,back,pose,q,tilt,sx,sy){if(offs(X,Y))return;const kk=kindOf(k),D=DEF[kk];lv=cl(lv|0||1,1,5);const n=NF[pose]||8,i=cl(pose==='atk'||pose==='ko'||pose==='slip'?Math.round(q*(n-1)):Math.floor(q*n),0,n-1),s=sheet(setOf(kk,lv,back,pose),n,boxOf(D,pose),bkt()/100);
 show(s,i,j=>{const X=figure(D,lv,back,pose,qOf(pose,j,n));if(D.fx)D.fx(X,qOf(pose,j,n))},X,Y,tw*(h/(D.M.H/100))/100,fxs,tilt,sx,sy,kk+lv+(back?'b':''))}
// other actors (dogs, the ibis) share the same sheets: paint(q,view) in units
function actor(key,n,b,i,back,X,Y,z,fxs,paint,tilt){if(offs(X,Y))return;const s=sheet(key+(back?'b':'f')+bkt().toFixed(0),n,b,bkt()/100);show(s,i,j=>paint(j/n),X,Y,tw*z/100,fxs,tilt,0,0,key)}
let WQ=[];
function warm(list,ms){ // list of [k,lv]; call once a frame while there is time to spare. Returns true when all is painted
 if(list)WQ=[[0,'run'],[1,'run'],[0,'atk'],[1,'atk'],[0,'idle']].flatMap(([b,p])=>list.map(([k,lv])=>[k,lv,b,p]));const t0=now();
 while(WQ.length&&now()-t0<(ms||3)){const [k,lv,back,pose]=WQ[0],D=DEF[kindOf(k)],n=NF[pose],s=sheet(setOf(kindOf(k),cl(lv|0||1,1,5),!!back,pose),n,boxOf(D,pose),bkt()/100);let i=0;while(i<n&&s.ok[i])i++;if(i>=n){WQ.shift();continue}
  finish(s.x,(i%s.cols)*s.w,Math.floor(i/s.cols)*s.h,s.w,s.h,s.ax,s.ay,s.u,false,()=>{const X=figure(D,cl(lv|0||1,1,5),!!back,pose,qOf(pose,i,n));if(D.fx)D.fx(X,qOf(pose,i,n))});s.ok[i]=1;s.last=i;if(!ANY.has(k+lv+(back?'b':'')))ANY.set(k+lv+(back?'b':''),s)}
 return !WQ.length}

// ---------- portraits ----------
// Same framing for everyone: eyes on one line, cut at the chest, their best expression and their gear, on a dark warm backdrop.
const PC={};
function portrait(k,lv,S0){const Z=Math.round(S0||256),L1=cl(lv|0||1,1,5),key=k+'|'+L1+'|'+Z;if(PC[key]!=null)return PC[key];let url='';const keep=[g,OL,HD,UU];
 try{const D=DEF[kindOf(k)],M=fitM(D,L1),F=D.pf||{},span=(D.M.sw>30?70:62)*M.hs*(L1>=4?1.14:1),u=Z/span,c=mk(Z,Z),x=c.getContext('2d'),X=Z/2-(k==='thief'?-4:4)*u,Y=Z*.44-(M.hy)*u;
  const base=D.bg||D.c,b=x.createRadialGradient(Z*.42,Z*.34,Z*.04,Z*.5,Z*.5,Z*.78);const bp=pop(base);b.addColorStop(0,mix(bp,'#ffe9b8',.42));b.addColorStop(.55,mix(bp,'#ffb35a',.1));b.addColorStop(1,mix(bp,'#1d1238',.55));x.fillStyle=b;x.fillRect(0,0,Z,Z);
  const m=F.b||[100,110,185,20];x.save();finish(x,X-m[0]*u,Y-m[2]*u,Math.ceil((m[0]+m[1])*u),Math.ceil((m[2]+m[3])*u),m[0]*u,m[2]*u,u,true,()=>figure(D,L1,false,D.por?'por':'idle',.12,1));x.restore();x.setTransform(1,0,0,1,0,0);
  const v=x.createLinearGradient(0,Z*.72,0,Z);v.addColorStop(0,'rgba(18,16,30,0)');v.addColorStop(1,'rgba(18,16,30,.34)');x.fillStyle=v;x.fillRect(0,0,Z,Z);url=c.toDataURL('image/png')}catch(e){url='';if(window.siegeCrewDebug)console.error(k,e)}
 finally{[g,OL,HD,UU]=keep}
 return PC[key]=url}
const kit={TAU,sin,cos,mx,mn,ab,lp,cl,mix,dk,li,ink,rgba,K,S,R,E,B2,T,L,C,rope,chain,at,alpha,lit,glow,puff,dust,impact,bolt,rnd,ik,eye,brow,nose,cheek,ear,mouth,hand,boot,leg,arm,pop,deep,form,RUN,STAND,KO,mixP,stepF,ctx:()=>g,hd:()=>HD,NAVY,WARM};
return {kit,add,draw,actor,portrait,render,warm,finish,mk,DEF,h:k=>DEF[kindOf(k)].M.H/100,sz:lv=>FIT[cl(lv|0||1,1,5)].z,col:k=>DEF[kindOf(k)].c,D:k=>DEF[kindOf(k)],get keys(){return Object.keys(DEF)},NF,stats:()=>({px,sets:SH.size,clear:()=>{SH.clear();LAST.clear();ANY.clear();px=0;for(const q in PC)delete PC[q]}})}})();
// A polished portrait as a data URL ('' if it could not be drawn). k troop key, lv 1 to 5, S size in image px (256 is crisp at 128 px on a retina screen).
function heroPortrait(k,lv,S){try{return HERO.portrait(k,lv||1,S||256)}catch(e){return ''}}
