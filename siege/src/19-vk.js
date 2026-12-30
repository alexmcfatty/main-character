// ---------- Viking pictures: loading and drawing (made by siege/render, see siege/VIKING.md) ----------
// A picture's name is <group><rest>, e.g. 'th_4', 'cannon.head_3_12', 'wall_2_5'. Each group is one file, fetched the first time any of its
// pictures is wanted; single pictures are decoded only when drawn. vkHas(name): does it exist. vkImg(name): the image, or null while it loads.
const VKF={},VKI=new Map(),VKC=new Map();let VKMISS=0,VKQ=0,vkPx=0;
const vkSplit=n=>{const i=n.search(/[._]/);return i<0?[n,'']:[n.slice(0,i),n.slice(i)]};
// a warrior's moves come in one file per level (about 300 KB), so a phone only fetches the level it shows
const vkFile=n=>{const [g,r]=vkSplit(n),m=/^\.(?:run|atk|idle|win|fall)[fb]_(\d)/.exec(r);return m?g+'_'+m[1]:g};
const vkMeta=n=>{const [g,r]=vkSplit(n);return VKD[g]&&VKD[g][r]||null},vkHas=n=>!!vkMeta(n);
function vkPack(g){return VKF[g]||(VKF[g]=fetch('vk/'+g+'.pack').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{setTimeout(()=>{delete VKF[g]},5000);return null}))}
function vkImg(n){const s=VKI.get(n);if(s){s.u=TIME;if(s.ok)return s.i;VKMISS++;return null}const m=vkMeta(n);if(!m)return null;VKMISS++;
 const q={ok:0,i:null,u:TIME};VKI.set(n,q);vkPack(vkFile(n)).then(b=>{if(!b){VKI.delete(n);return}const u=URL.createObjectURL(new Blob([new Uint8Array(b,m[0],m[1])],{type:'image/webp'})),i=new Image();
  i.onload=()=>{q.ok=1;q.i=i;URL.revokeObjectURL(u);vkArrived(n)};i.onerror=()=>{URL.revokeObjectURL(u);VKI.delete(n)};i.src=u});return null}
// a picture arrived: anything already cached without it is drawn again (at most a few times a second)
const VKNEW=new Set();function vkArrived(n){VKNEW.add(vkSplit(n)[0]);if(VKQ)return;VKQ=setTimeout(()=>{VKQ=0;const G2=new Set(VKNEW);VKNEW.clear();
 for(const [k,sp] of [...SPR])if(sp.miss){SPR.delete(k);ARSM.b-=sp.n}
 const own=k=>G2.has(k.split('|')[1])||G2.has(k.split('|')[0]);for(const k in BPICS)if(own(k))delete BPICS[k];
 if(typeof PICU!=='undefined'){for(const k in PICU)if(own(k))delete PICU[k];document.querySelectorAll('[data-pic]').forEach(e=>{if(own(e.dataset.pic))try{picUrl(e.dataset.pic);picSet(e)}catch(x){}})}
 if(typeof vkOnArrive==='function')vkOnArrive(G2)},60)}
// draw at grid (x,y) = the picture's footprint corner, at the current tile size. o: {k: extra scale, flip, a: alpha, px,py: screen point instead of grid}
// The shrunken copy is kept, so a crisp small picture costs one drawImage. false = not loaded yet.
function vkGet(n,k){const im=vkImg(n);if(!im)return null;const m=vkMeta(n),R=cx.canvas.id==='cv'?DPR:(cx.getTransform().a||1),S=m[6]||1,z=Math.min(S,k*R),st=Math.round(Math.log(z)/Math.log(1.06)),key=n+'|'+st;let c=VKC.get(key);
 if(!c){const zz=Math.min(S,Math.pow(1.06,st));let s=im,w=m[2]*S,h=m[3]*S;while(w*.5>m[2]*zz){const q=document.createElement('canvas');q.width=Math.max(1,w*.5);q.height=Math.max(1,h*.5);const g=q.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,q.width,q.height);s=q;w=q.width;h=q.height}
  const e=document.createElement('canvas');e.width=Math.max(1,Math.round(m[2]*zz));e.height=Math.max(1,Math.round(m[3]*zz));const g=e.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,e.width,e.height);c={c:e,u:0};VKC.set(key,c);vkPx+=e.width*e.height;
  if(vkPx>(DPR>2?22e6:12e6))for(const [k2,v] of [...VKC].sort((a,b)=>a[1].u-b[1].u)){if(vkPx<(DPR>2?15e6:8e6)||v===c)break;VKC.delete(k2);vkPx-=v.c.width*v.c.height;v.c.width=v.c.height=0}}
 c.u=TIME;return c}
function vkBlit(n,x,y,o){o=o||{};const k=tw*(o.k||1)/VKT,c=vkGet(n,k);if(!c)return false;const m=vkMeta(n),p=o.px!=null?[o.px,o.py]:P(x,y),a0=cx.globalAlpha;if(o.a!=null)cx.globalAlpha=a0*o.a;
 if(o.flip){cx.save();cx.translate(p[0],0);cx.scale(-1,1);cx.drawImage(c.c,-m[4]*k,p[1]-m[5]*k,m[2]*k,m[3]*k);cx.restore()}else cx.drawImage(c.c,p[0]-m[4]*k,p[1]-m[5]*k,m[2]*k,m[3]*k);cx.globalAlpha=a0;return true}
// the same picture shaped like a cached sprite (for tap picking and buildings sinking into their own dust)
function vkSp(n){const k=tw/VKT,c=vkGet(n,k);if(!c)return null;const m=vkMeta(n);return {c:c.c,w:m[2]*k,h:m[3]*k,ax:m[4]*k,ay:m[5]*k,tw}}
// the picture for a building: exact level, else the nearest one that exists (so the game never shows a hole)
function vkName(t,l,v){for(let d=0;d<10;d++)for(const q of d?[l-d,l+d]:[l]){if(v!=null&&vkHas(t+'_'+q+'_'+v))return t+'_'+q+'_'+v;if(vkHas(t+'_'+q))return t+'_'+q}return ''}
// a turning part (16 pictures, 0 = pointing along +x, going towards +y). ang: the game's screen angle for this building's aim
const vkDir=an=>{const a=an-Math.PI/4;return ((Math.round(a/(Math.PI*2)*16)%16)+16)%16};
function vkHead(o,part,l,z){const n=vkName2(part,l,vkDir(o.ang==null?1.6+(RM?0:.5*Math.sin(TIME*.35+o.x*3+o.y)):o.ang));if(!n)return false;const p=P(o.x,o.y);return vkBlit(n,0,0,{px:p[0],py:p[1]-(z||0)*tw*.6124})}
function vkName2(part,l,i){for(let d=0;d<6;d++)for(const q of d?[l-d,l+d]:[l])if(vkHas(part+'_'+q+'_'+i))return part+'_'+q+'_'+i;return ''}
// which picture a building shows: huts and the like have several looks, walls join their neighbours (mask 1 left, 2 up, 4 right, 8 down)
const VKVAR={flats:3,tree:3};
function vkOf(o){const l=Math.max(1,o.l|0||1);if(o.t==='wall')return vkName('wall',l,arWallMask(o));const n=VKVAR[o.t];return vkName(o.t,l,n?(o._v!=null?o._v:Math.abs(Math.round(o.x*2)*7+Math.round(o.y*2)*13))%n:null)}
for(const t in VKH)if(B[t]){B[t].h=VKH[t].map(z=>Math.max(.06,z));B[t].asz=B[t].sz}
