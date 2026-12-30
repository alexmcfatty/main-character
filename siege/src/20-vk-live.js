// ---------- moving parts drawn on top of the rendered buildings ----------
// VKLIVE[type](o,l,s): o is the building (x,y grid; ang aim or null; flash >0 just fired; up for hidden ones), l its level, s its size in tiles.
const VKLIVE={};
const vkP=(x,y,z)=>{const p=P(x,y);return [p[0],p[1]-(z||0)*tw*.6124]}; // grid point and height (tiles) -> screen
// ---------- pictures for menu cards ----------
// null = no rendered picture (use the old painter), '' = still loading (vkArrived redraws the card)
function vkPic(t,l,S){const o={t,l,x:0,y:0,hp:1,max:1,ang:1.6,flash:0,hit:0,stun:0,_v:0,pic:1},n=t==='wall'?vkName('wall',l,5):vkOf(o);if(!n)return null;const R=Math.max(2,Math.min(3,DPR||1)),Q=Math.round(S*R),keep=[cx,ox,oy,tw,th,TIME],miss=VKMISS;let url='';
 try{const go=(T,X,Y)=>{const c=document.createElement('canvas');c.width=c.height=Q;cx=c.getContext('2d',{willReadFrequently:true});tw=T;th=T/2;ox=X;oy=Y;TIME=.6;vkBlit(n,0,0);if(VKLIVE[t]){cx.save();try{VKLIVE[t](o,l,B[t].sz||1)}catch(e){}cx.restore()}return c};
  const s=B[t].sz||1,h=vkMeta(n)[3]/VKT,T0=Q*.8/Math.max(h,s+.6),c0=go(T0,Q/2,Q*.9-s*T0/2),d=cx.getImageData(0,0,Q,Q).data;let x0=Q,x1=0,y0=Q,y1=0;for(let y=0;y<Q;y+=2)for(let x=0;x<Q;x+=2)if(d[(y*Q+x)*4+3]>200){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(VKMISS===miss&&x1>x0){const k=Math.min(Q*.94/(x1-x0+4),Q*.94/(y1-y0+4));url=go(T0*k,Q/2-((x0+x1)/2-Q/2)*k,Q/2+(Q*.9-s*T0/2-(y0+y1)/2)*k).toDataURL()}}
 catch(e){url=''}finally{[cx,ox,oy,tw,th,TIME]=keep}return url}
