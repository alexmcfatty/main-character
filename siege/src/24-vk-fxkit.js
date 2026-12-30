// ---------- small helpers shared by the live parts, the menus and the effects ----------
// What was still wanted from the old hand-painted buildings, kept under the same names. Everything here is cheap and bright.
const bzP=(x,y,z)=>vkP(x,y,z); // grid point and height (tiles) -> screen
const kLv=l=>Math.max(1,Math.min(6,l|0||1));
// a soft light. On sunny grass an additive glow only bleaches, so this is a plain coloured halo with a bright heart
function bzGlow(x,y,r,c,a){if(!(a>0)||!(r>0))return;const ga=cx.globalAlpha;cx.globalAlpha=Math.min(1,ga*a*.8);cx.drawImage(fxSoftSpr(c),x-r,y-r,r*2,r*2);cx.globalAlpha=ga}
const kGl=(x,y,r,c,a)=>bzGlow(x,y,r,c,a);
// one fat white puff, and a lazy column of n of them. p: screen point, sz: size in tiles, sd: any number, sp: speed, al: strength
const bzPuffS=()=>fxSmokeSpr(1);
function bzSmoke(p,sz,sd,n,sp,al){if(RM)return;const s=bzPuffS(),ga=cx.globalAlpha;n=n||3;for(let i=0;i<n;i++){const t=((TIME*(sp||.22)+i/n+sd*.37)%1+1)%1,r=tw*sz*(.5+t*1.15)*(t>.75?(1-t)*4:1);cx.globalAlpha=ga*Math.min(.9,(al||.5)*1.5)*Math.min(1,t*6);cx.drawImage(s,p[0]-r+t*tw*sz*1.3+Math.sin(t*5+sd)*tw*.02,p[1]-r-t*tw*sz*5.2,r*2,r*2)}cx.globalAlpha=ga}
// where warriors stand round the fire in a War Camp (grid points)
function yardSpots(o){return [[1,1.02],[.72,1.2],[1.28,.86],[1.02,1.42],[1.42,1.2],[.7,.86],[1.2,1.5],[1.52,.92]].map(([x,y])=>({x:o.x+x,y:o.y+y}))}
// ---------- pictures for menu cards ----------
const BPICS={};
// building t at level l on a clear background, S px (drawn at 2x or better). '' while it loads, or if there is no picture
function buildPic(t,l,S){S=S||192;l=l||1;const k=t+'|'+l+'|'+S;if(BPICS[k])return BPICS[k];const v=B[t]?vkPic(t,l,S):'';if(v)BPICS[k]=v;return v||''}
// ---------- stand-ins, only ever seen if a picture is missing altogether: a plain crate, a low rail, a patch of rubble ----------
const ARP={},ARV={},ARLIVE={},FK_WD={t:'#e3b36c',l:'#c98545',r:'#96592c',pat:0},FK_ST={t:'#c3c7cd',l:'#a3a7ad',r:'#7d838d',pat:0};
function arGeneric(l,o,s){arBox(.12,.12,s-.24,s-.24,0,tw*.35,l>2?FK_ST:FK_WD)}
function arWall(l,m){arBox(.2,.2,.6,.6,0,tw*.3,l>2?FK_ST:FK_WD);if(m&4)arBox(.8,.35,.2,.3,0,tw*.24,l>2?FK_ST:FK_WD);if(m&8)arBox(.35,.8,.3,.2,0,tw*.24,l>2?FK_ST:FK_WD)}
function arRuin(s,l,wall,t){const p=P(s/2,s/2);cx.fillStyle='rgba(92,60,32,.75)';cx.beginPath();cx.ellipse(p[0],p[1],tw*s*.46,tw*s*.23,0,0,7);cx.fill();const r=rng(s*7+l);for(let i=0;i<6*s;i++)arBox(s*(.15+r()*.55),s*(.15+r()*.55),.16,.14,0,tw*(.05+r()*.12),i%2?FK_WD:FK_ST)}
