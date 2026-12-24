// ---------- raiders as pictures ----------
// siege/crew/<key>.webp holds 15 pictures per raider: standing, running, hitting, for levels 1 to 5 (see CREW3D). They replace the
// drawn figures wherever a raider appears. If a picture can't load, the drawn figure from 46 and 47 shows instead.
{const TALL=[236,264,296,326,360],KEYS=['brawler','archer','breaker','heavy','blur','warden','glider','mender','shade','spark','titan','thief'],FACE=224;
const IMG={},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lvl=l=>cl(l|0||1,1,5),sin=Math.sin,PI=Math.PI;
const old={draw:HERO.draw,render:HERO.render,portrait:HERO.portrait,warm:HERO.warm};
const load=(n,then)=>{if(IMG[n])return IMG[n];const i=new Image();i.decoding='async';i.onload=()=>{i.ok=1;if(then)then()};i.onerror=()=>{i.bad=1};i.src='crew/'+n+'.webp';return IMG[n]=i};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
// one picture at one size, shrunk in halves so it stays crisp when small, with a thin dark edge so it reads on a busy street
const SPR=new Map();let area=0;
function sprite(k,f,z){const step=Math.round(Math.log(z)/Math.log(1.12)),key=k+f+'|'+step;let s=SPR.get(key);if(s){s.t=TIME;return s}
 z=Math.min(1,Math.pow(1.12,step));const m=CREW3D[k][f],[x,y,w,h]=m;let src=IMG[k],sx=x,sy=y,sw=w,sh=h;
 while(sw*.5>w*z){const c=mk(sw/2,sh/2),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,sx,sy,sw,sh,0,0,sw/2,sh/2);src=c;sx=sy=0;sw/=2;sh/=2}
 const p=3,W1=w*z,H1=h*z,a=mk(W1+p*2,H1+p*2),g=a.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,sx,sy,sw,sh,p,p,W1,H1);
 const b=mk(a.width,a.height),e=b.getContext('2d'),c=mk(a.width,a.height),o=c.getContext('2d');e.drawImage(a,0,0);e.globalCompositeOperation='source-in';e.fillStyle='#140d1e';e.fillRect(0,0,b.width,b.height);
 const d=cl(z*3,.7,1.6);o.globalAlpha=.7;for(let i=0;i<8;i++)o.drawImage(b,Math.cos(i*PI/4)*d,sin(i*PI/4)*d);o.globalAlpha=1;o.drawImage(a,0,0);
 s={c,ax:m[4]*z+p,ay:m[5]*z+p,z,t:TIME,px:c.width*c.height};SPR.set(key,s);area+=s.px;
 if(area>14e6)for(const [k2,v]of [...SPR].sort((a,b)=>a[1].t-b[1].t)){if(area<9e6||v===s)break;SPR.delete(k2);area-=v.px;v.c.width=v.c.height=0}
 return s}
// which picture, and how it leans, hops and stretches. Weak raiders wobble and overbalance; strong ones snap and hold.
function move(k,l,pose,q){const weak=[0,1,.6,.22,0,0][l],up=l>=4?1:0,fly=k==='glider';let f=0,r=0,x=0,y=0,sx=1,sy=1;
 const g=pose[0]==='g'&&pose!=='g'?pose.slice(1):pose,br=sin(q*PI*2);
 if(g==='run'||g==='runk'){f=g==='runk'?2:1;const a=q*PI*4;r=.05+.05*br+weak*.07*sin(a);y=fly?.02*br:-.07*Math.abs(sin(a/2));sy=1-.035*Math.cos(a);sx=2-sy}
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
 if(fly&&g!=='ko'&&g!=='slip')y+=.02*br;return {f:f*5+l-1,r,x,y,sx,sy}}
const ready=k=>{const i=load(k);return i.ok&&CREW3D[k]};
HERO.draw=function(k,lv,X,Y,h,fxs,back,pose,q,tilt,sx,sy){const l=lvl(lv);if(!ready(k))return old.draw.apply(this,arguments);
 if(cx.canvas&&cx.canvas.id==='cv'&&(X<-tw*2.5||X>W+tw*2.5||Y<-tw||Y>H+tw*3))return;
 const px=tw*h*1.08,m=RM&&pose!=='ko'&&pose!=='slip'&&pose!=='atk'?{f:(pose==='run'?5:0)+l-1,r:0,x:0,y:0,sx:1,sy:1}:move(k,l,pose,q),z=px/TALL[l-1],s=sprite(k,m.f,z*DPR),n=z/s.z,d=fxs<0?-1:1;
 cx.save();cx.imageSmoothingQuality='high';cx.translate(X+m.x*px*d,Y+m.y*px);cx.rotate((tilt||0)+m.r*d);cx.scale(d*(sx||1)*m.sx*n,(sy||1)*m.sy*n);cx.drawImage(s.c,-s.ax,-s.ay);cx.restore()};
HERO.render=function(k,lv,back,pose,q,u,hd,bx){const l=lvl(lv);if(!ready(k))return old.render.apply(this,arguments);
 const m=move(k,l,pose,q),s=sprite(k,m.f,HERO.D(k).M.H*1.08*u/TALL[l-1]),p=Math.ceil(s.c.height*.12);if(!m.r&&!m.x&&!m.y&&m.sy===1)return {c:s.c,ax:s.ax,ay:s.ay,u,w:s.c.width,h:s.c.height};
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
