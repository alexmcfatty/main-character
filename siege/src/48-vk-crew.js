// ---------- the twelve warriors, from rendered pictures (siege/render/m_crew.py) ----------
// Pictures: '<key>.<pose><f|b>_<level>_<frame>', feet at (.5,.5) of a one tile footprint, one picture tile = TP px, facing screen right
// (f = towards the viewer, b = away; mirrored for left). 'face.<key>_<level>' is the portrait. All twelve share one scale, so
// HERO.draw's h (standing height in tiles) over HERO.h(k)*HERO.sz(level) is simply how much to shrink the picture.
const HERO=(()=>{
const HT={brawler:1.06,archer:1.02,breaker:1.24,heavy:1.3,blur:1.16,warden:1.28,glider:1.14,mender:1.02,shade:.98,spark:1.06,titan:1.72,thief:1.12};
const SZ=[1,.86,.93,1,1.08,1.17],NF={run:8,atk:5,idle:2,win:2,fall:1},cl=(v,a,b)=>v<a?a:v>b?b:v,sin=Math.sin,PI=Math.PI;
// the pictures are packed at nine tenths (SHR in m_crew.py)
const TP=VKT*.9;
const kind=k=>HT[k]?k:({speed:'blur',titan:'titan',fly:'glider',shade:'shade',spark:'spark',medic:'mender',hero:'warden'})[fxArch(k)]||'brawler',lvl=l=>cl(l|0||1,1,5);
// which picture for this moment, and how it hops, leans and stretches between frames
function pick(k,pose,q){const o={p:'idle',f:0,x:0,y:0,r:0,sx:1,sy:1},b=sin(q*PI*2),fly=k==='glider';if(pose[0]==='g')pose=pose.slice(1);
 if(pose==='run'||pose==='runk'){o.p='run';o.f=Math.floor(((q%1)+1)%1*8)%8}
 else if(pose==='atk'){o.p='atk';const h=(CR_AT[k]||CR_AT.brawler)[2];if(q<h)o.f=q<h*.45?0:1;else{const t=(q-h)/(1-h);o.f=t<.34?2:t<.64?3:4;if(t<.2){const s=1-t/.2;o.x=.05*s;o.sx=1+.05*s;o.sy=1-.05*s}}}
 else if(pose==='wait'){o.p='atk';o.f=3}
 else if(pose==='win'){o.p='win';const a=Math.abs(b);o.f=a>.5?1:0;o.y=-(k==='titan'?.03:.09)*a;o.sy=1+.03*a}
 else if(pose==='ko'){if(q<.16){o.r=-.5*q/.16;o.y=-.1*q/.16}else{o.p='fall';const t=cl((q-.16)/.2,0,1);o.y=-.1*(1-t*t)-.04*sin(cl((q-.36)/.16,0,1)*PI)}}
 else if(pose==='slip'){if(q>.88)o.r=-.3*(1-q)/.12;else{o.p='fall';o.y=-.14*sin(cl(q/.2,0,1)*PI);o.r=.08*sin(q*44)}}
 else{o.f=fly?(b>0?0:1):b>-.2?0:1;if(!fly){o.sy=1+.012*b;o.sx=1-.008*b}if(pose==='fid'){const t=cl((q-.4)/.2,0,1);if(t>0&&t<1&&k!=='titan'&&k!=='heavy'&&!fly){o.y=-.07*sin(t*PI);o.sy+=.03*sin(t*PI)}}}
 if(fly&&pose!=='ko')o.y+=.02*b;return o}
const LAST={},nameOf=(k,l,o,back)=>k+'.'+o.p+(back&&(o.p==='run'||o.p==='atk')?'b':'f')+'_'+l+'_'+o.f;
// the wanted picture, or while it loads the last one shown of the same warrior, level and side
function get(k,l,o,back,z){const n=nameOf(k,l,o,back),key=k+l+(back?'b':'f');let c=vkGet(n,z);if(c){LAST[key]=n;return [n,c]}const p=LAST[key];if(p&&o.p!=='fall'){c=vkGet(p,z);if(c)return [p,c]}return null}
function draw(k,lv,X,Y,h,fxs,back,pose,q,tilt,sx,sy){k=kind(k);const l=lvl(lv);if(cx.canvas&&cx.canvas.id==='cv'&&(X<-tw*2.5||X>W+tw*2.5||Y<-tw||Y>H+tw*3))return false;
 const o=pick(k,pose,q);if(RM&&pose!=='ko'&&pose!=='slip'){o.x=o.y=o.r=0;o.sx=o.sy=1}
 const z=tw*h/(HT[k]*SZ[l])/TP,g=get(k,l,o,!!back,z);if(!g)return false;const m=vkMeta(g[0]),d=fxs<0?-1:1,u=tw*h;
 cx.save();cx.imageSmoothingQuality='high';cx.translate(X+o.x*u*d,Y+o.y*u);const r=(tilt||0)+o.r*d;if(r)cx.rotate(r);cx.scale(d*(sx||1)*o.sx*z,(sy||1)*o.sy*z);cx.drawImage(g[1].c,-m[4],-m[5]-TP/4,m[2],m[3]);cx.restore();return true}
// one picture on its own canvas; u = px per hundredth of a tile. Feet at ax,ay
function render(k,lv,back,pose,q,u){k=kind(k);const o=pick(k,pose,q),n=nameOf(k,lvl(lv),o,!!back),i=vkImg(n),c=document.createElement('canvas'),z=u*100/TP;if(!i){c.width=c.height=1;return {c,ax:0,ay:0,u,w:1,h:1,miss:1}}
 const m=vkMeta(n);c.width=Math.max(1,Math.ceil(m[2]*z));c.height=Math.max(1,Math.ceil(m[3]*z));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return {c,ax:m[4]*z,ay:(m[5]+TP/4)*z,u,w:c.width,h:c.height}}
// head and shoulders on a warm backdrop in the warrior's own colour. '' while the picture loads
const PC={},mix=(a,b,f)=>{const x=fxHex(a),y=fxHex(b);return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*f)).join()})`};
function portrait(k,lv,S0){const kk=kind(k),l=lvl(lv),Z=Math.round(S0||256),key=k+l+'|'+Z;if(PC[key])return PC[key];const n='face.'+kk+'_'+l,i=vkImg(n);if(!i)return '';
 const m=vkMeta(n),c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d'),b=(T[k]||{}).c||'#c79a4b',r=g.createRadialGradient(Z*.45,Z*.36,Z*.04,Z*.5,Z*.5,Z*.76),s=Z/(1.72*VKT);
 r.addColorStop(0,mix(b,'#fff3cf',.62));r.addColorStop(.6,mix(b,'#ffd890',.18));r.addColorStop(1,mix(b,'#3a1c50',.28));g.fillStyle=r;g.fillRect(0,0,Z,Z);g.imageSmoothingQuality='high';g.shadowColor='rgba(30,14,40,.45)';g.shadowBlur=Z*.045;
 g.drawImage(i,Z/2-m[4]*s,(1.22*VKT-m[5])*s,m[2]*s,m[3]*s);return PC[key]=c.toDataURL('image/png')}
// unpack a raid's pictures before they are needed. list of [key,level]; call again with null while there's time; true when all are in
let WQ=[];
function warm(list,ms){if(list)WQ=[['run','f'],['run','b'],['atk','f'],['atk','b'],['idle','f'],['fall','f'],['win','f']].flatMap(([p,s])=>list.flatMap(([k,l])=>Array.from({length:NF[p]},(_,f)=>kind(k)+'.'+p+s+'_'+lvl(l)+'_'+f)));
 for(let n=ms>4?14:5;n-->0&&WQ.length;)vkImg(WQ.shift());return !WQ.length}
return {draw,render,portrait,warm,NF,h:k=>HT[kind(k)],sz:l=>SZ[lvl(l)],col:k=>(T[k]||{}).c,D:k=>({k:kind(k),c:(T[k]||{}).c}),keys:Object.keys(HT)}})();
// a portrait as a data URL ('' while it loads). k warrior, lv 1 to 5, S size in px
function heroPortrait(k,lv,S){try{return HERO.portrait(k,lv||1,S||256)}catch(e){return ''}}
// portraits just arrived: fill in the cards that were waiting for them
{const was=typeof vkOnArrive==='function'?vkOnArrive:null;let busy=0;const cards=()=>{busy=0;for(const k in PICU)if(k.startsWith('t|')&&!PICU[k])delete PICU[k];for(const k in PICS)if(!PICS[k])delete PICS[k];
  document.querySelectorAll('[data-pic^="t|"]:not(.has)').forEach(e=>{if(picUrl(e.dataset.pic)){e.classList.remove('no');picSet(e)}})};
 vkOnArrive=G2=>{if(was)was(G2);if(G2.has('face')&&!busy)busy=setTimeout(cards,0)};
 // fetch the portraits and the player's own crew soon after opening
 setTimeout(()=>{try{HERO.keys.forEach(k=>vkImg('face.'+k+'_'+(tOpen(k)?tLv(k):1)));HERO.keys.filter(k=>tOpen(k)).forEach(vkPack)}catch(e){}},400)}
