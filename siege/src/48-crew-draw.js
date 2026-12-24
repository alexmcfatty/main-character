// ---------- raiders as pictures ----------
// siege/crew/<key>.webp holds 15 pictures per raider: standing, running, hitting, for levels 1 to 5 (see CREW3D). They replace the
// drawn figures wherever a raider appears. If a picture can't load, the drawn figure from 46 and 47 shows instead.
{const TALL=[236,264,296,326,360],KEYS=['brawler','archer','breaker','heavy','blur','warden','glider','mender','shade','spark','titan','thief'],FACE=224;
const IMG={},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lvl=l=>cl(l|0||1,1,5),sin=Math.sin,PI=Math.PI;
const old={draw:HERO.draw,render:HERO.render,portrait:HERO.portrait,warm:HERO.warm};
const load=(n,then)=>{if(IMG[n])return IMG[n];const i=new Image();i.decoding='async';i.onload=()=>{i.ok=1;if(then)then()};i.onerror=()=>{i.bad=1};i.src='crew/'+n+'.webp';return IMG[n]=i};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
// ---- the run. Each running picture is cut into body, two thighs and two shins, and the legs are swung through a full stride (8 steps).
const STEPS=8,WALK={heavy:1,mender:1,titan:1},wv=v=>Math.cos(v*PI*2);
// angles from straight down, forwards positive; u = 0 as the front heel lands, .5 as the same foot leaves the ground behind
const gait=(k,l,u)=>{const w=WALK[k],s=(w?27:38)*(l===1?.8:1),d=(u-.72+1.5)%1-.5,th=(w?3:6)+s*wv(u),kn=(w?14:20)+(w?48:78)*Math.exp(-d*d/.022);return [th*PI/180,(th-kn)*PI/180]};
const RIG=new Map();
function rig(k,l,z,a,p){const key=k+l+'|'+a.width+'|'+a.height;let r=RIG.get(key);if(r)return r;const j=CREWRUN[k][l-1],q=j.slice(0,14).map(v=>v*z+p),W1=a.width,H1=a.height,src=a.getContext('2d').getImageData(0,0,W1,H1),R1=j[14]*z,R2=j[15]*z,kps=j.slice(18).map(a=>a.map(v=>v*z+p));
 const pt=i=>[q[i*2],q[i*2+1]],H=pt(0),seg=(x,y,A,B)=>{const dx=B[0]-A[0],dy=B[1]-A[1],t=cl(((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-A[0]-dx*t,y-A[1]-dy*t)};
 const inK=(x,y)=>kps.some(kp=>{let c=false;for(let i=0,n=kp.length,m=n-2;i<n;m=i,i+=2)if((kp[i+1]>y)!==(kp[m+1]>y)&&x<(kp[m]-kp[i])*(y-kp[i+1])/(kp[m+1]-kp[i+1])+kp[i])c=!c;return c});
 const L=[0,1,2,3,4].map(()=>new ImageData(W1,H1)),put=(n,i,al)=>{const d=L[n].data;d[i]=src.data[i];d[i+1]=src.data[i+1];d[i+2]=src.data[i+2];d[i+3]=src.data[i+3]*al},hw=60/1.35*z;
 // layers: 0 body, 1-2 front thigh and shin, 3-4 back thigh and shin
 for(let y=0;y<H1;y++)for(let x=0;x<W1;x++){const i=(y*W1+x)*4;if(!src.data[i+3])continue;const e=(j[16]+(j[17]-j[16])*cl((x-H[0])/hw/2+.5,0,1))*z+p;if(y<e||inK(x,y)){put(0,i,1);continue}
  const f1=seg(x,y,H,pt(1))/R1,f2=Math.min(seg(x,y,pt(1),pt(2))/R2,seg(x,y,pt(2),pt(3))/(R2*1.25)),b1=seg(x,y,H,pt(4))/R1,b2=Math.min(seg(x,y,pt(4),pt(5))/R2,seg(x,y,pt(5),pt(6))/(R2*1.25)),f=Math.min(f1,f2),b=Math.min(b1,b2);
  if(Math.min(f,b)>(y>H[1]+R1*1.1?3.2:1.7)){put(0,i,1);continue}if(Math.hypot(x-H[0],y-H[1])<R1*.75)put(0,i,1);
  const F=f<=b||f<=1&&f1<=f2||f<.8;if(F){if(f1<=f2||f1<=1)put(1,i,1);if(f2<f1||f2<=1&&seg(x,y,pt(1),pt(1))<R2*1.1)put(2,i,1)}
  if(!F||b1<=.95){if(b1<=b2||b1<=1)put(3,i,1);if(!F&&(b2<b1||b2<=1))put(4,i,1)}}
 const cs=L.map(d=>{const c=mk(W1,H1);c.getContext('2d').putImageData(d,0,0);return c}),ang=(A,B)=>Math.atan2(B[0]-A[0],B[1]-A[1]);
 r={cs,H,R2,ft:Math.max(q[5],q[7])+R2*1.1,F:[pt(1),pt(2),pt(3),ang(H,pt(1)),ang(pt(1),pt(2))],B:[pt(4),pt(5),pt(6),ang(H,pt(4)),ang(pt(4),pt(5))]};if(RIG.size>40)RIG.clear();RIG.set(key,r);return r}
function runPic(k,l,z,a,p,n){const r=rig(k,l,z,a,p),H=r.H,m=Math.ceil(a.height*.16),c=mk(a.width+m*2,a.height+m*2),g=c.getContext('2d'),u=n/STEPS;g.imageSmoothingQuality='high';
 const leg=(P1,u)=>{const [t,s]=gait(k,l,u),dt=t-P1[3],ds=s-P1[4],kx=P1[0][0]-H[0],ky=P1[0][1]-H[1],K=[H[0]+kx*Math.cos(dt)+ky*Math.sin(dt),H[1]-kx*Math.sin(dt)+ky*Math.cos(dt)];
  const low=[1,2].reduce((v,i)=>{const x=P1[i][0]-P1[0][0],y=P1[i][1]-P1[0][1];return Math.max(v,K[1]-x*Math.sin(ds)+y*Math.cos(ds))},0)+r.R2*1.1;return {dt,ds,K,O:P1[0],low}};
 const F=leg(r.F,u),B=leg(r.B,(u+.5)%1),dy=(r.ft-Math.max(F.low,B.low))*.85-(WALK[k]?0:a.height*.035*Math.abs(sin(u*PI*2)));
 const put=(i,o,A,T)=>{g.setTransform(1,0,0,1,m+T[0],m+dy+T[1]);g.rotate(-o);g.drawImage(r.cs[i],-A[0],-A[1])};
 put(3,B.dt,H,H);put(4,B.ds,B.O,B.K);put(1,F.dt,H,H);put(2,F.ds,F.O,F.K);
 put(0,-(WALK[k]?.025:.045)*wv(u*2),H,H);return {c,m}}
// one picture at one size, shrunk in halves so it stays crisp when small, with a thin dark edge so it reads on a busy street
const SPR=new Map();let area=0;
function sprite(k,f,z,n){const step=Math.round(Math.log(z)/Math.log(1.12)),key=k+f+'|'+step+(n==null?'':'r'+n);let s=SPR.get(key);if(s){s.t=TIME;return s}
 z=Math.min(1,Math.pow(1.12,step));const m=CREW3D[k][f],[x,y,w,h]=m;let src=IMG[k],sx=x,sy=y,sw=w,sh=h;
 while(sw*.5>w*z){const c=mk(sw/2,sh/2),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,sx,sy,sw,sh,0,0,sw/2,sh/2);src=c;sx=sy=0;sw/=2;sh/=2}
 const p=3,W1=w*z,H1=h*z;let a=mk(W1+p*2,H1+p*2),ex=0;const g=a.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,sx,sy,sw,sh,p,p,W1,H1);
 if(n!=null){const q=runPic(k,f-4,z,a,p,n);a=q.c;ex=q.m}
 const b=mk(a.width,a.height),e=b.getContext('2d'),c=mk(a.width,a.height),o=c.getContext('2d');e.drawImage(a,0,0);e.globalCompositeOperation='source-in';e.fillStyle='#140d1e';e.fillRect(0,0,b.width,b.height);
 const d=cl(z*3,.7,1.6);o.globalAlpha=.7;for(let i=0;i<8;i++)o.drawImage(b,Math.cos(i*PI/4)*d,sin(i*PI/4)*d);o.globalAlpha=1;o.drawImage(a,0,0);
 s={c,ax:m[4]*z+p+ex,ay:m[5]*z+p+ex,z,t:TIME,px:c.width*c.height};SPR.set(key,s);area+=s.px;
 if(area>14e6)for(const [k2,v]of [...SPR].sort((a,b)=>a[1].t-b[1].t)){if(area<9e6||v===s)break;SPR.delete(k2);area-=v.px;v.c.width=v.c.height=0}
 return s}
// which picture, and how it leans, hops and stretches. Weak raiders wobble and overbalance; strong ones snap and hold.
function move(k,l,pose,q){const weak=[0,1,.6,.22,0,0][l],up=l>=4?1:0,fly=k==='glider';let f=0,r=0,x=0,y=0,sx=1,sy=1,n;
 const g=pose[0]==='g'&&pose!=='g'?pose.slice(1):pose,br=sin(q*PI*2);
 if(g==='run'&&CREWRUN[k]){f=1;n=Math.floor((q%1+1)%1*STEPS)%STEPS;r=.03+weak*.05*sin(q*PI*2)}
 else if(g==='run'||g==='runk'){f=g==='runk'?2:1;const a=q*PI*4;r=.05+.05*br+weak*.07*sin(a);y=fly?.02*br:-.07*Math.abs(sin(a/2));sy=1-.035*Math.cos(a);sx=2-sy}
 else if(g==='atk'){if(k==='mender'||k==='thief'){f=2;const t=sin(q*PI);sy=1+.03*t;x=.03*t}
  else if(k==='archer'||k==='spark'){f=2;const t=q>.3?Math.max(0,1-(q-.3)/.45):0;x=-.07*t;r=-(.07+.13*weak)*t}
  else if(k==='breaker'){f=2;x=.03*sin(q*70);y=-.015*Math.abs(sin(q*95));r=.05+weak*.06*sin(q*40)}
  else if(q<.36){const t=q/.36;f=t<.5?0:2;r=-(.2+.12*weak)*sin(t*PI/2);x=-.06*t;sy=1+.04*t}
  else{const t=(q-.36)/.64,s=Math.max(0,1-t);f=2;r=(.3+.25*weak)*s*s+weak*.08*sin(t*14)*s;x=.16*s;sy=1-.07*s;sx=1+.05*s}}
 else if(g==='win'){f=l>=3&&q>.5?2:0;const a=Math.abs(sin(q*PI*2));y=-a*(.08+.12*up);sy=1+.05*a;r=weak*.1*br}
 else if(g==='fid'){f=q>.3&&q<.72&&k!=='breaker'?2:0;const t=sin(cl((q-.24)/.54,0,1)*PI);if(weak>.5){r=.12*sin(q*PI*8)*t;sy=1-.06*t}else{sy=1+.05*t;sx=1+.03*t;y=-.02*t}}
 else if(g==='ko'){const t=cl(q/.32,0,1),b=q>.32&&q<.5?sin((q-.32)/.18*PI)*.06:0;r=-1.42*t*t;y=-.12*sin(t*PI)-b}
 else if(g==='slip'){const t=q<.2?q/.2:q>.82?1-(q-.82)/.18:1;r=-1.42*t;y=-.1*sin(cl(q/.2,0,1)*PI);x=.02*sin(q*50)*t}
 else if(g==='wait')f=2;
 if(!f||g==='wait'){sy*=1+.013*br;if(weak&&g!=='ko'&&g!=='slip'){r+=.035*weak*br;sy-=.02*weak*Math.abs(br)}}
 if(fly&&g!=='ko'&&g!=='slip')y+=.02*br;return {f:f*5+l-1,r,x,y,sx,sy,n}}
const ready=k=>{const i=load(k);return i.ok&&CREW3D[k]};
HERO.draw=function(k,lv,X,Y,h,fxs,back,pose,q,tilt,sx,sy){const l=lvl(lv);if(!ready(k))return old.draw.apply(this,arguments);
 if(cx.canvas&&cx.canvas.id==='cv'&&(X<-tw*2.5||X>W+tw*2.5||Y<-tw||Y>H+tw*3))return;
 const px=tw*h*1.08,m=RM&&pose!=='ko'&&pose!=='slip'&&pose!=='atk'?{f:(pose==='run'?5:0)+l-1,r:0,x:0,y:0,sx:1,sy:1}:move(k,l,pose,q),z=px/TALL[l-1],s=sprite(k,m.f,z*DPR,m.n),n=z/s.z,d=fxs<0?-1:1;
 cx.save();cx.imageSmoothingQuality='high';cx.translate(X+m.x*px*d,Y+m.y*px);cx.rotate((tilt||0)+m.r*d);cx.scale(d*(sx||1)*m.sx*n,(sy||1)*m.sy*n);cx.drawImage(s.c,-s.ax,-s.ay);cx.restore()};
HERO.render=function(k,lv,back,pose,q,u,hd,bx){const l=lvl(lv);if(!ready(k))return old.render.apply(this,arguments);
 const m=move(k,l,pose,q),s=sprite(k,m.f,HERO.D(k).M.H*1.08*u/TALL[l-1],m.n),p=Math.ceil(s.c.height*.12);if(!m.r&&!m.x&&!m.y&&m.sy===1)return {c:s.c,ax:s.ax,ay:s.ay,u,w:s.c.width,h:s.c.height};
 const R=Math.ceil(Math.hypot(s.c.width,s.c.height))+p,c=mk(R*2,R+p*2),g=c.getContext('2d'),b=s.c.height;g.translate(R+m.x*b,R+p+m.y*b);g.rotate(m.r);g.scale(m.sx,m.sy);g.drawImage(s.c,-s.ax,-s.ay);return {c,ax:R,ay:R+p,u,w:c.width,h:c.height}};
const PC={};
HERO.portrait=function(k,lv,S0){const i=IMG.faces;if(!i||!i.ok)return old.portrait.apply(this,arguments);const Z=Math.round(S0||256),l=lvl(lv),key=k+l+'|'+Z;if(PC[key])return PC[key];
 const c=mk(Z,Z),g=c.getContext('2d'),D=HERO.D(k),{mix,pop}=HERO.kit,b=pop(D.bg||D.c),r=g.createRadialGradient(Z*.42,Z*.34,Z*.04,Z*.5,Z*.5,Z*.78);r.addColorStop(0,mix(b,'#ffe9b8',.42));r.addColorStop(.55,mix(b,'#ffb35a',.1));r.addColorStop(1,mix(b,'#1d1238',.55));
 g.fillStyle=r;g.fillRect(0,0,Z,Z);g.imageSmoothingQuality='high';g.shadowColor='rgba(18,10,30,.55)';g.shadowBlur=Z*.05;g.drawImage(i,(l-1)*FACE,KEYS.indexOf(k)*FACE,FACE,FACE,0,0,Z,Z);return PC[key]=c.toDataURL('image/png')};
HERO.warm=function(list,ms){if(list)list.forEach(([k])=>load(k));return KEYS.every(k=>!IMG[k]||IMG[k].ok||IMG[k].bad)||old.warm.call(this,null,1)};
// menu cards are kept once drawn, so swap them when the close-ups arrive; then fetch the raiders this player can use
load('faces',()=>{for(const k in PICU)if(k.startsWith('t|'))delete PICU[k];document.querySelectorAll('[data-pic^="t|"]').forEach(e=>{picUrl(e.dataset.pic);picSet(e)})});
// Nev also stands in the Sniper nests: redraw their menu pictures once he's here
load('archer',()=>{for(const k in PICU)if(k.startsWith('b|tower'))delete PICU[k];for(const k in BPICS)if(k.startsWith('tower|'))delete BPICS[k];document.querySelectorAll('[data-pic^="b|tower"]').forEach(e=>{picUrl(e.dataset.pic);picSet(e)})});
setTimeout(()=>{try{KEYS.filter(k=>tOpen(k)).forEach(k=>load(k))}catch(e){}},400)}
