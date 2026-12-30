// ---------- walls: one rendered picture per cell, joined to its neighbours (render/m_wall.py; mask 1 left, 2 up, 4 right, 8 down) ----------
// l: main colour, for flying chips when a piece breaks. Ruins are drawn by ruin() in 20-art.js.
const WLC=['#b98d5c','#b86e34','#b4b5ba','#5d636f','#86d6ff','#f6f1e6'].map(l=>({l}));
const wlLv=l=>Math.max(1,Math.min(6,l|0||1)),wlC=l=>WLC[l-1];
// height of each level's post and of the link between posts, in tiles
const WLH=[[.46,.33],[.44,.3],[.5,.3],[.6,.31],[.58,.32],[.6,.33]];
// how knocked about: 0 whole, 1 cracked, 2 nearly gone
const wlBad=o=>{const f=o.max?o.hp/o.max:1;return f>.66?0:f>.33?1:2};
// a damaged copy of a picture, made once and kept
const WLD=new Map();
function wlHurtPic(n,l,m,d){const key=n+'|'+d;let c=WLD.get(key);if(c)return c;const im=vkImg(n);if(!im)return null;const q=vkMeta(n),T=VKT,[tall,low]=WLH[l-1],r=rng(l*17+m*5+d*3+1),cy=q[4]+T*.125,z=v=>v*T*.6124;
 c=document.createElement('canvas');const S=q[6]||1;c.width=Math.round(q[2]*S);c.height=Math.round(q[3]*S);const g=c.getContext('2d');g.scale(S,S);g.drawImage(im,0,0,q[2],q[3]);
 const X=q[3],top=cy-z(tall),arm=[];for(const [b,dx,dy] of [[1,-1,-.5],[2,1,-.5],[4,1,.5],[8,-1,.5]])if(m&b)arm.push([dx*T*.09,dy*T*.09]);
 // bits knocked out: the post loses its top corner, then most of its head and a notch from each link
 const bite=(x,y,w,h)=>{g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(x-w,y-h*2);g.lineTo(x-w,y-h*.1);g.lineTo(x-w*.45,y+h*.35);g.lineTo(x-w*.1,y);g.lineTo(x+w*.35,y+h*.6);g.lineTo(x+w,y+h*.1);g.lineTo(x+w,y-h*2);g.closePath();g.fill();
  g.globalCompositeOperation='source-atop';g.strokeStyle='rgba(30,18,14,.6)';g.lineWidth=T*.022;g.beginPath();g.moveTo(x-w,y-h*.1);g.lineTo(x-w*.45,y+h*.35);g.lineTo(x-w*.1,y);g.lineTo(x+w*.35,y+h*.6);g.lineTo(x+w,y+h*.1);g.stroke()};
 if(d>1){bite(q[4],top+z(.17),T*.17,T*.09);arm.forEach(a=>bite(q[4]+a[0]*1.75,cy+a[1]*1.75-z(low)+T*.02,T*.045,T*.05))}else bite(q[4]+T*.12,top+z(.05),T*.09,T*.05);
 // soot low down, then cracks: dark with a light edge so they show on every material
 g.globalCompositeOperation='source-atop';const s=g.createLinearGradient(0,X,0,X*.25);s.addColorStop(0,`rgba(28,16,12,${.22+.2*d})`);s.addColorStop(1,'rgba(28,16,12,0)');g.fillStyle=s;g.fillRect(0,0,q[2],X);
 g.lineJoin='round';const crack=(x,y,h,w)=>{const p=[[x,y]];const f=r()<.5?1:-1;for(let k=0;k<4;k++){x+=f*[1,-.5,.9,-.7][k]*(.015+r()*.025)*T;y+=h*[.3,.2,.32,.18][k];p.push([x,y])}for(const [o,c2] of [[T*.01,'rgba(255,246,226,.4)'],[0,'rgba(44,28,30,.8)']]){g.fillStyle=c2;g.beginPath();p.forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0]+o-w*(1-i/4.5),a[1]));p.slice().reverse().forEach((a,i)=>g.lineTo(a[0]+o+w*(1-(4-i)/4.5),a[1]));g.closePath();g.fill()}};
 const y0=cy-z(tall*.72);crack(q[4]-T*.055,y0,z(tall*.7),T*.017);if(d>1)crack(q[4]+T*.075,y0+T*.03,z(tall*.6),T*.015);arm.forEach((a,i)=>{if(d>1)crack(q[4]+a[0]*1.5,cy+a[1]*1.5-z(low)+T*.05,z(low*.6),T*.011)});
 g.globalCompositeOperation='source-over';WLD.set(key,c);return c}
function wlPut(o,n,d,a){if(!d)return vkBlit(n,o.x,o.y,a==null?0:{a});const c=wlHurtPic(n,wlLv(o.l),arWallMask(o),d);if(!c)return vkBlit(n,o.x,o.y,a==null?0:{a});
 const m=vkMeta(n),k=tw/VKT,p=P(o.x,o.y),a0=cx.globalAlpha;if(a!=null)cx.globalAlpha=a0*a;cx.drawImage(c,p[0]-m[4]*k,p[1]-m[5]*k,m[2]*k,m[3]*k);cx.globalAlpha=a0}
// fast draw used by the scene
function wlDraw(o,alpha){const n=vkOf(o);if(!n)return;const d=wlBad(o),a=alpha==null?1:alpha;wlPut(o,n,d,a);
 if(o.hit>0){cx.globalCompositeOperation='lighter';wlPut(o,n,d,a*Math.min(1,o.hit/.15)*.4);cx.globalCompositeOperation='source-over'}}
// a selected row: the pieces themselves light up, with a fine gold line along the top. Call after the scene's items.
function drawRow(list){if(!list||!list.length)return;const pu=RM?.7:.55+.35*Math.sin(TIME*5),S=new Set(list.map(o=>o.x+','+o.y));cx.save();cx.globalCompositeOperation='lighter';
 for(const o of [...list].sort((a,b)=>a.x+a.y-b.x-b.y)){const n=vkOf(o);if(n)wlPut(o,n,wlBad(o),.18+.3*pu)}cx.globalCompositeOperation='source-over';
 const h=o=>WLH[wlLv(o.l)-1][1]*tw*.6124,ln=(c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.lineCap='round';cx.beginPath();for(const o of list){const c0=P(o.x+.25,o.y+.25);let any=0;for(const [dx,dy] of [[.5,0],[0,.5],[-.5,0],[0,-.5]])if(S.has((o.x+dx)+','+(o.y+dy))){any=1;if(dx+dy>0){const e=P(o.x+dx+.25,o.y+dy+.25);cx.moveTo(c0[0],c0[1]-h(o));cx.lineTo(e[0],e[1]-h(o))}}if(!any){cx.moveTo(c0[0]-.5,c0[1]-h(o));cx.lineTo(c0[0]+.5,c0[1]-h(o))}}cx.stroke()};
 ln('rgba(60,36,4,.4)',Math.max(3,tw*.09));ln(`rgba(255,232,150,${.65+.35*pu})`,Math.max(1.5,tw*.05));cx.restore()}
