// ---------- pictures: every object is a small 3D render (haven/render), placed on a map where x runs down-right and y runs down-left ----------
const U=22,C30=.8660254,P=(x,y,z=0)=>[(x-y)*U*C30,(x+y)*U*.5-z*U];
let DIRTY=true;const IM={};
const img=k=>{let i=IM[k];if(!i){i=IM[k]=new Image();i.decoding='async';i.onload=()=>{i.ok=true;DIRTY=true};i.src='pics/'+k+'.webp'}return i};
// at night, things with lamps have their own picture and the rest are dimmed to match
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),DIM='#56679a',TN={};
const shade=(src,w,h,c)=>{const e=document.createElement('canvas');e.width=w;e.height=h;const g=e.getContext('2d',{willReadFrequently:true}),m=rgb(c).map(v=>v/255);g.drawImage(src,0,0);const I=g.getImageData(0,0,w,h),D=I.data;for(let p=0;p<D.length;p+=4)if(D[p+3]){D[p]*=m[0];D[p+1]*=m[1];D[p+2]*=m[2]}g.putImageData(I,0,0);return e};
function pic(k){if(NIGHT&&PICS[k+'n']){const i=img(k+'n');return i.ok?i:null}const i=img(k);if(!i.ok)return null;if(!NIGHT)return i;return TN[k]||(TN[k]=shade(i,i.width,i.height,DIM))}
// people come as pale walking sheets with a colour map, so her skin, hair and clothes can be any colour
const SH={};
function tint(n,skin,hair,top,night){const key=[n,skin,hair,top,night].join();if(SH[key])return SH[key];const i=img(n),m=img(n+'-m');if(!i.ok||!m.ok)return null;
 const w=i.width,h=i.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0);const M=g.getImageData(0,0,w,h).data;g.clearRect(0,0,w,h);g.drawImage(i,0,0);const I=g.getImageData(0,0,w,h),D=I.data,T=[rgb(skin),rgb(hair),rgb(top)],G=[236,205,238],N=night?rgb(DIM).map(v=>v/255):[1,1,1];
 for(let p=0;p<D.length;p+=4){if(!D[p+3])continue;const s=[M[p]/255,M[p+1]/255,M[p+2]/255],r=Math.max(0,1-s[0]-s[1]-s[2]);for(let q=0;q<3;q++){let f=r;for(let j=0;j<3;j++)f+=s[j]*T[j][q]/G[j];D[p+q]=Math.min(255,D[p+q]*f*N[q])}}
 g.putImageData(I,0,0);return SH[key]=c}
function person(a,dress,skin,hair,top){const n='walk-'+a+'-'+(a===0?1:a>4?1:dress?1:0),c=tint(n,skin,hair,top,NIGHT);if(!c)return null;const[, ,ox,oy]=PICS[n];return{c,ox,oy,cw:(a===6?3.9:2.7)*40,ch:(a===6?3.4:2.6)*40,l:a===6?64:29,up:86,px:40}}
// one moment of someone walking: d is the way they face (0..7), f the moment (0..5)
function step(g,s,d,f,x,y,k){const sx=s.ox+d*s.cw-s.l,sy=s.oy+f*s.ch-s.up,q=k/s.px;const X=Math.max(0,sx),Y=Math.max(0,sy),W=Math.min(s.c.width,sx+s.cw)-X,H=Math.min(s.c.height,sy+s.ch)-Y;g.drawImage(s.c,X,Y,W,H,x-(s.l-(X-sx))*q,y-(s.up-(Y-sy))*q,W*q,H*q)}
// the close-up version, for the family page and for playing
const UR={},soloKey=(a,dress)=>`solo-${a}-${a&&dress?1:0}`;
const picURL=(a,dress,skin,hair,top)=>{const k=[a,dress,skin,hair,top].join();if(UR[k])return UR[k];const c=tint(soloKey(a,dress),skin,hair,top,false);return c?UR[k]=c.toDataURL():''};
// a picture with its middle where the thing stands, not where its shadow ends
const mid=(k,src,cls='')=>{const p=PICS[k];return`<span class="cu ${cls}" style="aspect-ratio:${p[0]}/${p[1]};transform:translateX(${((.5-p[2]/p[0])*100).toFixed(1)}%)"><img id="st" src="${src}" alt="">`};
// colours to pick from for skin and hair
const SK=['#fde4d0','#f7d3b7','#ecbb94','#d79d74','#b67a52','#8f5b3c','#64402d'],HC={black:'#2a2026',dark:'#4a3028',brown:'#7b4e36',fair:'#d8ae6c',red:'#a94f34',grey:'#a9a4a6'};
