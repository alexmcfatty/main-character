// ---------- the Hall and the War Lodge: smoke, firelight, a breathing dragon, falling gold leaves ----------
// Fires per level: [x, y, height, glow size, colour (o orange, b blue)] in tiles from the building's back corner. Matches siege/render/m_hall.py and m_lodge.py.
const VKLC={o:'#ff9a3c',b:'#5fe6ff'},
VKLF={th:[[],[[.82,1.7,.22,.42,'o']],[[1.94,1.36,.56,.2,'o'],[1.94,.5,.56,.2,'o']],[[.62,1.86,.56,.2,'o'],[1.26,1.86,.56,.2,'o']],[[1.89,.54,.75,.22,'o'],[1.89,1.26,.75,.22,'o']],
 [[.2,1.84,.32,.27,'o'],[1.72,1.84,.32,.27,'o'],[.95,1.1,1.86,.26,'o']],[[1.7,.45,.72,.18,'o'],[1.7,1.02,.72,.18,'o'],[1,1.5,1.55,.18,'o']],[[.14,1.9,.65,.2,'o'],[1.88,1.9,.65,.2,'o'],[1.9,.14,.65,.2,'o']],
 [[.62,1.93,.26,.25,'b'],[1.34,1.93,.26,.25,'b']],[[.36,1.88,.32,.28,'o'],[1.54,1.88,.32,.28,'o']],[[.42,1.86,.28,.24,'b'],[1.5,1.86,.28,.24,'b'],[1.86,1,.28,.24,'b']]],
barracks:[[],[],[[.98,1.1,.52,.19,'o']],[[.34,1.06,.52,.19,'o']],[[.24,1.1,.58,.19,'o']],[[.24,1.18,.25,.24,'o']],[[.22,1.16,.58,.2,'o'],[.9,.88,1.32,.24,'o']],[[1.36,.3,.62,.2,'o'],[.9,.88,1.52,.24,'o']],
 [[.2,1.18,.25,.24,'b'],[.93,.91,1.64,.26,'b']],[[.2,1.16,.26,.24,'o'],[.92,.9,1.64,.26,'o'],[.58,.56,2.5,.42,'o']],[[.2,1.2,.26,.24,'b'],[.94,.92,1.78,.26,'b']]]},
// smoke: [x, y, height, size]
VKLS={th:[0,[.82,1.7,.45,.07],[.58,.93,1.32,.09],[.92,.6,1.75,.08],[.92,.9,2.12,.085],0,[1,.45,2.25,.09],0,0,[.95,2.42,1.62,.06],0],barracks:[0,0,0,0,0,0,0,0,0,[.58,.56,2.75,.07],0]};
function vkFires(o,l,t){const F=VKLF[t][Math.min(l,10)]||[],S=VKLS[t][Math.min(l,10)];
 for(let i=0;i<F.length;i++){const f=F[i],p=vkP(o.x+f[0],o.y+f[1],f[2]),k=RM?.75:.72+.18*Math.sin(TIME*9+i*2.3+o.x)+.1*Math.sin(TIME*15.7+i*4);bzGlow(p[0],p[1],tw*f[3]*(1+.12*k),VKLC[f[4]],.5*k)}
 if(S)bzSmoke(vkP(o.x+S[0],o.y+S[1],S[2]),S[3],o.x+o.y*.3,3,.2,.45)}
VKLIVE.barracks=(o,l)=>vkFires(o,l,'barracks');
VKLIVE.th=(o,l)=>{vkFires(o,l,'th');
 if(l===8){const p=vkP(o.x+1.02,o.y+1.98,1.12);bzGlow(p[0],p[1],tw*.34,VKLC.b,RM?.3:.3+.18*Math.sin(TIME*1.8))} // the skull is not entirely asleep
 else if(l===9){const b=RM?.4:Math.pow(.5+.5*Math.sin(TIME*1.1),3),p=vkP(o.x+.95,o.y+2.2,1.6);bzGlow(p[0],p[1],tw*(.2+.22*b),'#ff7a24',.35+.55*b)}
 else if(l>=10){const c=vkP(o.x+.4,o.y+.4,4),g=RM?.2:.18+.07*Math.sin(TIME*1.3);bzGlow(c[0],c[1],tw*1.15,'#ffd45a',g);if(RM)return;const ga=cx.globalAlpha,w=Math.max(1.4,tw*.05);
  for(let i=0;i<6;i++){const t=(TIME*.11+i/6)%1,x=c[0]+tw*(((i*.37)%1-.5)*2+.12*Math.sin(TIME*1.7+i*2)),y=c[1]+tw*(.2+t*1.75);cx.globalAlpha=ga*Math.min(1,t*8,(1-t)*5);cx.fillStyle=i%2?'#ffc62e':'#ffe27a';cx.beginPath();cx.ellipse(x,y,w,w*(.35+.4*Math.abs(Math.sin(TIME*3+i))),TIME+i,0,7);cx.fill()}cx.globalAlpha=ga}};
