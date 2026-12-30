// ---------- small live touches on the five life landmarks. Places match siege/render/m_life.py (same grid units, z up) ----------
const VKFIRE=['','#ff8a2a','#ff8a2a','#ff8a2a','#ff8a2a','#5fd8ff','#ffa63a'];
const vkFl=(o,k)=>RM?.7:.7+.16*Math.sin(TIME*7.3+o.x*3+k)+.14*Math.sin(TIME*12.1+o.y*2+k*2);   // firelight flicker .4 to 1
function vkLit(o,x,y,z,r,c,a){const p=vkP(o.x+x,o.y+y,z);bzGlow(p[0],p[1],tw*r,c,a)}
// little dots of light that rise and fade: n of them from (x,y,z), h tiles high, spread w
function vkMotes(o,x,y,z,n,w,h,sp,c,r){if(RM)return;const p=vkP(o.x+x,o.y+y,z),ga=cx.globalAlpha;
 for(let i=0;i<n;i++){const t=(TIME*sp+i/n+o.x*.37+o.y*.21)%1,a=i*2.4+o.x,q=Math.max(.8,tw*r),X=p[0]+Math.sin(a+t*3)*tw*w,Y=p[1]-t*tw*h+Math.cos(a)*tw*w*.3;bzGlow(X,Y,q*3.4,c,.5*Math.sin(t*3.14));cx.globalAlpha=ga*Math.sin(t*3.14);cx.fillStyle='#fff';cx.beginPath();cx.arc(X,Y,q*.55,0,7);cx.fill();cx.globalAlpha=ga}}
// this file loads before 21-vk-live.js (name order), so the entries are added once every file has run
queueMicrotask(()=>{
// The Forge: furnace breathes, chimney smokes, sparks jump off the anvil every few seconds
VKLIVE.gym=(o,l)=>{const L=kLv(l),c=VKFIRE[L],H=[.82,1.2,1.55,1.85,2.1,2.35][L-1],m=[.86,1.03,1.05,1.07,1.08,1.1][L-1],f=vkFl(o,0);
 vkLit(o,.45,m,.2,.42,c,.5*f);vkLit(o,.5,.52,.08+H,.24,c,.4*f);bzSmoke(vkP(o.x+.5,o.y+.52,.14+H),.085,o.x+o.y,3,.2,.5);if(L>3)bzSmoke(vkP(o.x+.15,o.y+.82,[1.1,1.25,1.4][L-4]),.05,o.x*2+o.y,2,.24,.4);
 if(RM)return;const t=(TIME+o.x*1.7+o.y)%3.4;if(t<.5){const p=vkP(o.x+1.06,o.y+1.24,.45),ga=cx.globalAlpha,k=t/.5;bzGlow(p[0],p[1],tw*.2,c,.7*(1-k));cx.fillStyle=L===5?'#d8f8ff':'#ffe08a';cx.globalAlpha=ga*(1-k);const q=Math.max(1,tw*.022);
  for(let i=0;i<7;i++){const a=-.35-i*.4,v=tw*(.22+.09*(i%3));cx.fillRect(p[0]+Math.cos(a)*v*k-q/2,p[1]+Math.sin(a)*v*k+tw*.28*k*k-q/2,q,q)}cx.globalAlpha=ga}};
// The Feast Hall: smoke from the roof vent, the roasting fire in the yard
VKLIVE.diner=(o,l)=>{const L=kLv(l),c=VKFIRE[L],z=[.95,1.28,1.43,1.6,1.86,2.0][L-1];
 if(L>1)bzSmoke(vkP(o.x+(L>4?.74:.62),o.y+.45,z),.075,o.x+o.y,3,.17,.5);vkLit(o,1.27,1.2,.12,.34,c,.5*vkFl(o,1));bzSmoke(vkP(o.x+1.27,o.y+1.2,.38),.045,o.x*3+o.y,2,.3,.4);if(L>1)vkLit(o,.7,.8,.25,.34,c,.22*vkFl(o,3))};
// The Shield Ring: firelight on the braziers, a slow shine on the gong
const vkRing=(a,q)=>[.75+q*Math.cos(a*Math.PI/180),.75+q*Math.sin(a*Math.PI/180)];
VKLIVE.dojo=(o,l)=>{const L=kLv(l),c=VKFIRE[L];if(L>2)[72,18].forEach((a,i)=>{const p=vkRing(a,L>3?.69:.66);vkLit(o,p[0],p[1],[.5,.42,.46,.52][L-3],.22,c,.5*vkFl(o,i*2))});
 if(L>1&&!RM){const t=(TIME*.16+o.x*.31+o.y*.17)%1;if(t<.14)vkLit(o,.42,.42,[0,.4,.46,.51,.55,.6][L-1],.24,'#ffe9a8',.55*Math.sin(t/.14*3.14))}};
// The Trading Post: coins and gold trim catch the sun
VKLIVE.office=(o,l)=>{const L=kLv(l);if(RM)return;const S=L>3?[[1.18,1.385,.16],[.4,.52,[0,0,0,2.03,2.43,2.78][L-1]],[1.02,1.35,.62]]:[[1.05,1.32,[.38,.45,.53][L-1]],[.4,.52,[1.15,1.48,1.73][L-1]]],n=S.length,t=TIME*.45+o.x*.3+o.y*.7,i=(t|0)%n,k=Math.sin(Math.min(1,t%1*2.4)*3.14);if(k<=.02)return;
 const p=vkP(o.x+S[i][0],o.y+S[i][1],S[i][2]),r=tw*.085*k;bzGlow(p[0],p[1],tw*.13,'#ffe9a0',.6*k);cx.fillStyle='#fffbe6';cx.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,q=j%2?r*.24:r;cx.lineTo(p[0]+Math.cos(a)*q,p[1]+Math.sin(a)*q)}cx.fill()};
// The Seer's Hut: violet window breathing, runes pulsing, motes drifting up
VKLIVE.study=(o,l)=>{const L=kLv(l),b=RM?.7:.65+.35*Math.sin(TIME*1.3+o.x+o.y),v='#b45cff',z=[.2,.41,.53,.65,.76,.84][L-1];
 if(L<2)vkLit(o,.72,1.15,.18,.34,v,.5*b);else vkLit(o,.95,.96,z,.26,v,.55*b);vkLit(o,L<2?1.18:1.2,L<2?1.2:1.22,.2+.02*L,.24,'#4fe3ff',.42*(1.35-b));if(L>2)vkLit(o,.22,1.28,.2+.015*L,.19,'#4fe3ff',.38*b);
 vkMotes(o,.8,1.05,.15,2+(L>>1),.42,.55+.1*L,.11,L>4?'#7fe6ff':'#c98bff',.022)};
});
