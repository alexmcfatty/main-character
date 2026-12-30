// ---------- live touches: War Camp, Treasure Hoard, Huts and decor (positions match siege/render/m_town.py and m_decor.py) ----------
// A flickering flame drawn over the still one in the picture. (x,y,z) is where the flame sits, s its size in tiles, blue for frost fire.
function vcFlame(o,x,y,z,s,blue,sd){const p=vkP(o.x+x,o.y+y,z),t=TIME+(sd||0)+o.x*1.7+o.y,f=RM?.5:.5+.3*Math.sin(t*9.1)+.2*Math.sin(t*14.3),w=tw*s*.4,h=tw*s*(.85+.3*f),sw=RM?0:w*.5*Math.sin(t*6.3);
 const fl=(k,c)=>{cx.fillStyle=c;cx.beginPath();cx.moveTo(p[0]-w*k,p[1]-h*.18*k);cx.quadraticCurveTo(p[0]-w*k*.95,p[1]-h*.55*k,p[0]+sw*k,p[1]-h*k);cx.quadraticCurveTo(p[0]+w*k*.95,p[1]-h*.55*k,p[0]+w*k,p[1]-h*.18*k);cx.quadraticCurveTo(p[0],p[1]+h*.16*k,p[0]-w*k,p[1]-h*.18*k);cx.fill()};
 bzGlow(p[0],p[1]-h*.35,tw*s*2,blue?'#6fe0ff':'#ff9030',.26+.22*f);fl(1,blue?'#35c4f5':'#ff8420');fl(.58,blue?'#c9f6ff':'#ffd95e')}
// A four-point glint that comes and goes. ph 0..1 is where it is in its life.
function vcGlint(p,r,ph){const k=Math.sin(Math.PI*ph);if(k<=0)return;const a=r*k,ga=cx.globalAlpha;cx.globalAlpha=ga*Math.min(1,k*1.4);cx.fillStyle='#fffdf0';cx.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,rr=i%2?a*.2:a;cx[i?'lineTo':'moveTo'](p[0]+Math.cos(q)*rr,p[1]+Math.sin(q)*rr)}cx.fill();cx.globalAlpha=ga}
const vcL=l=>Math.max(1,Math.min(6,l|0));

// fire: x, y, z, size, blue
const VCYARD=[[1,1,.07,.27],[1.02,1.02,.07,.32],[1.05,1.05,.07,.36],[1.1,1.1,.33,.3],[1.12,1.12,.36,.33,1],[1.1,1.1,.39,.36]];
VKLIVE.yard=(o,l)=>{const f=VCYARD[vcL(l)-1];vcFlame(o,...f);bzSmoke(vkP(o.x+f[0],o.y+f[1],f[2]+f[3]*1.5),.075,o.x+o.y,3,.2,.5)};

// clear ground in front of the tents where the crew can stand (every level)
function yardSpots(o){return [[1.72,1.14],[1.14,1.72],[1.66,1.66],[1.4,1.4],[1.36,.96]].map(([x,y])=>({x:o.x+x,y:o.y+y}))}

// glints wander over the gold: heap radius and height by level
const VCGOLD=[[.18,.26,.06],[.4,.36,0],[.44,.5,0],[.48,.68,0],[.5,.82,0],[.54,.98,0]];
VKLIVE.vault=(o,l)=>{const L=vcL(l),[r,h,lo]=VCGOLD[L-1],n=L<3?2:3;
 if(!RM)for(let i=0;i<n;i++){const T=TIME*.55+i/n+o.x*.31+o.y*.17,k=Math.floor(T),q=((k*37+i*53)%17)/17,a=Math.PI/4+(((k*29+i*41)%13)/12-.5)*1.9,d=L===1?0:.2+q*.7,c=L===1?[.74+(q-.5)*.34,.9]:[.75+r*d*Math.cos(a),.75+r*d*Math.sin(a)];vcGlint(vkP(o.x+c[0],o.y+c[1],L===1?h:h*(1-Math.pow(d,1.25))+.06),tw*.1,Math.min(1,(T-k)*2.2))}
 if(L>=4){const z=L===4?.18:L===5?.2:.21,s=.12+.01*L;for(const [x,y] of L===6?[[.18,1.34],[1.34,.18]]:[[.2,1.32],[1.32,.2]])vcFlame(o,x,y,z,s,L===5,x*5)}
 else if(L===3)for(const [x,y] of [[.22,1.3],[1.3,.22]])vcFlame(o,x,y,.5,.13,0,x*5)};

// chimney tops by look (0 longhouse, 1 tall house, 2 round hut) and level: x, y, z
const VCCHIM=[[0,[.293,.294,.95],[.293,.294,1.04],[.293,.294,1.14],[.293,.294,1.2],[.293,.294,1.26]],[0,0,[.74,.3,1.22],[.74,.3,1.36],[.74,.3,1.45],[.74,.3,1.54]],[[.46,.46,.95],[.41,.22,.89],[.41,.22,.95]]];
const vcLook=o=>(o._v!=null?o._v:Math.abs(Math.round(o.x*2)*7+Math.round(o.y*2)*13))%3; // same sum as vkOf
VKLIVE.flats=(o,l)=>{const L=vcL(l),v=vcLook(o),c=VCCHIM[v][L-1];if(v===2&&L===1)vcFlame(o,.82,.82,.04,.15,0);if(c&&(Math.round(o.x*2)+Math.round(o.y*2))%3!==1)bzSmoke(vkP(o.x+c[0],o.y+c[1],c[2]),.07,o.x*3+o.y,3,.18,.8)};

VKLIVE.lamp=o=>vcFlame(o,.25,.25,.88,.23,0);
VKLIVE.truck=o=>{vcFlame(o,.42,.56,.05,.18,0,1);vcFlame(o,.56,.44,.05,.18,0,2.3);vcFlame(o,.52,.54,.05,.2,0,4);bzSmoke(vkP(o.x+.5,o.y+.5,.72),.08,o.x+o.y,3,.24,.6)};

// ripples spread from where the spring lands, and light runs down the water
VKLIVE.fountain=o=>{const p=vkP(o.x+.57,o.y+.57,.11),T=RM?.4:TIME,ga=cx.globalAlpha;cx.strokeStyle='#ffffff';cx.lineWidth=Math.max(.8,tw*.018);
 for(let i=0;i<2;i++){const k=(T*.55+i/2)%1;cx.globalAlpha=ga*.75*(1-k);cx.beginPath();cx.ellipse(p[0],p[1],tw*(.07+.1*k),tw*(.035+.05*k),0,0,7);cx.stroke()}
 const a=vkP(o.x+.5,o.y+.5,.42),b=vkP(o.x+.58,o.y+.58,.13);cx.lineCap='round';for(let i=0;i<3;i++){const k=(T*1.1+i/3)%1,e=Math.min(1,k+.2),x=(i-1)*tw*.035;cx.globalAlpha=ga*.8*Math.sin(Math.PI*k);cx.beginPath();cx.moveTo(a[0]+x+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);cx.lineTo(a[0]+x+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e);cx.stroke()}
 cx.lineCap='butt';cx.globalAlpha=ga;if(!RM)for(let i=0;i<2;i++){const t=T*.5+i*.5,k=Math.floor(t);vcGlint(vkP(o.x+(i?.36:.72),o.y+(i?.74:.46),.11),tw*.07,(t-k)*1.6>1?0:(t-k)*1.6)}};

// a slow breath through the rune ring, the heart stone and the tall stones
VKLIVE.helipad=o=>{const k=RM?.5:.5-.5*Math.cos(TIME*1.1+o.x),c=vkP(o.x+1,o.y+1,.08),ga=cx.globalAlpha,m=cx.globalCompositeOperation;bzGlow(c[0],c[1],tw*(.35+.12*k),'#5fe6ff',.35+.5*k);
 cx.globalCompositeOperation='lighter';cx.strokeStyle='#4fe3ff';for(const [r,w] of [[.445,.05],[.2,.04]]){cx.globalAlpha=ga*(.1+.5*k);cx.lineWidth=tw*w;cx.beginPath();cx.ellipse(c[0],c[1],tw*r*.7071,tw*r*.3536,0,0,7);cx.stroke()}cx.globalCompositeOperation=m;cx.globalAlpha=ga;
 for(let i=3;i<6;i++){const a=Math.PI/4+.62+(2*Math.PI-1.24)*i/8,p=vkP(o.x+1+.78*Math.cos(a),o.y+1+.78*Math.sin(a),.5);bzGlow(p[0],p[1],tw*.24,'#5fe6ff',.15+.4*k)}
 for(const q of [1,-1]){const a=Math.PI/4+.3*q;vcFlame(o,1+.88*Math.cos(a),1+.88*Math.sin(a),.16,.13,1,q)}};
