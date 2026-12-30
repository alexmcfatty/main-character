// ---------- Viking icons: small coloured pictures with one dark outline. Same keys as IC in 30-game.js; 33-menus.js puts them in place.
// Marks that are only a line (tick, cross, arrows) keep taking the colour of the text around them. --sf and --ss colour the stars.
const VKIC=(()=>{const D='#2b1407',WD='#a8662f',ST='#d5dde4',GD='#ffc928',RD='#e2472f',PA='#fff0c8',BL='#3f8fe0',GR='#7ecb35',
 p=(f,d,w)=>`<path fill="${f}" stroke="${D}" stroke-width="${w||1.5}" d="${d}"/>`,c=(f,x,y,r,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${D}" stroke-width="${w||1.5}"/>`,l=(s,d,w)=>`<path fill="none" stroke="${s}" stroke-width="${w||1.6}" d="${d}"/>`,
 axe=p(WD,'M10.900 3h2.200v19h-2.200z',1.3)+p(ST,'M13 3.500c2.500.4 4.500-.5 6-2 2 3 2 7.500 0 10.500-1.500-1.500-3.500-2.400-6-2z',1.3)+l('#fff','M18.600 4.500c.7 1.800.7 3.600 0 5.200',1),
 sword=p(ST,'M10.300 14V4L12 1.200 13.700 4v10z',1.3)+p(GD,'M7 14h10v2.400H7z',1.3)+p(WD,'M11 16.400h2V20h-2z',1.2)+c(GD,12,21,1.500,1.2),
 X=g=>`<g transform="rotate(40 12 12)">${g}</g><g transform="matrix(-1 0 0 1 24 0) rotate(40 12 12)">${g}</g>`,
 helm=(x,y,k,b)=>`<g transform="translate(${x} ${y}) scale(${k})">${p(b,'M6 14h12c.3 4.500-2.500 8.500-6 8.500S5.700 18.500 6 14z')}${p(PA,'M6 12C1.500 11.500.500 6 2.500 2.200 3.200 5.800 5.500 7.500 8 8z')}${p(PA,'M18 12c4.500-.5 5.500-6 3.500-9.800C20.800 5.800 18.500 7.500 16 8z')}${p(ST,'M5 14.500V12a7 7 0 0 1 14 0v2.500h-5V18h-4v-3.500z')}${p(GD,'M10.900 5h2.200v9h-2.200z',1)}</g>`,
 round=(a,b)=>c(a,12,12,9.500)+`<path fill="${b}" d="M12 3.200A8.800 8.800 0 0 1 20.800 12H12zM12 20.800A8.800 8.800 0 0 1 3.200 12H12z"/>`+l(D,'M12 3v18M3 12h18',1)+c(ST,12,12,3.200);
 return {
 back:'<path stroke-width="3.400" d="M15 5l-7 7 7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',tick:'<path stroke-width="3.800" d="M5 12.500l4.500 4.500L19 7.500"/>',plus:'<path stroke-width="3.800" d="M12 5v14M5 12h14"/>',
 help:c(BL,12,12,9.800)+l('#fff','M9.300 9.600a2.700 2.700 0 1 1 3.900 2.400c-.8.4-1.200 1-1.200 1.900M12 17.300h.01',2.6),info:c(BL,12,12,9.800)+l('#fff','M12 11.300V17M12 7h.01',2.900),
 build:`<g transform="rotate(42 12 12)">${p(WD,'M10.500 8h3v14.500h-3z')}${p(ST,'M4 2.500h12.500L20 5v4H4z')}${l('#fff','M6 4.600h10',1.2)}${p(GD,'M9.800 9h4.400v2.300H9.800z',1.2)}</g>`,
 raid:X(axe),hit:`<g transform="rotate(42 12 12)">${sword}</g>`,dojo:X(sword),
 crew:helm(0,0,1,'#e0812f'),people:helm(7.500,.5,.66,'#f2c35a')+helm(-.5,5.500,.76,'#e0812f'),
 goals:p(WD,'M4 1.800h2.400v20.700H4z',1.3)+p(RD,'M6.400 3.500H21l-3.200 4.700L21 13H6.400z')+l(GD,'M9.500 6v4.500M9.500 7.500l3 1.500M12.800 6.200v4',1.4),
 power:p(GD,'M14 1.500L4.500 13.500h6L9 22.500l10.500-13h-6.300z'),star:'<path style="fill:var(--sf,#ffc928);stroke:var(--ss,#2b1407)" stroke-width="1.700" d="M12 1.900l3 6.300 6.900.9-5 4.800 1.200 6.900L12 17.500l-6.100 3.300 1.200-6.900-5-4.800 6.900-.9z"/>',
 cup:l(D,'M7 5H3.500c0 3.500 1.200 5.500 4 5.800M17 5h3.500c0 3.500-1.200 5.500-4 5.800',3.4)+l(GD,'M7 5H3.500c0 3.500 1.200 5.500 4 5.800M17 5h3.500c0 3.500-1.200 5.500-4 5.800',1.2)+p(GD,'M6.500 2.500h11V9a5.500 5.500 0 0 1-4.200 5.300V18H16v3.500H8V18h2.700v-3.700A5.500 5.500 0 0 1 6.500 9z')+l('#fff3b8','M9 5v4',1.6),
 lock:l(D,'M8 11V8a4 4 0 0 1 8 0v3',4.6)+l(ST,'M8 11V8a4 4 0 0 1 8 0v3',1.900)+p('#e0a32e','M4.500 10.500h15v11h-15z')+l(D,'M12 14.500v3',2.6),
 move:p(PA,'M12 1l4 4.500h-2.500v5h5V8L23 12l-4.500 4v-2.500h-5v5H16L12 23l-4-4.500h2.500v-5h-5V16L1 12l4.500-4v2.500h5v-5H8z',1.4),
 grid:p(PA,'M2 5l6.500-2.500 7 2.500L22 2.500v16.500l-6.500 2.500-7-2.500L2 21.500z')+l('#c99a50','M8.500 3v15.500M15.500 5.500V21',1.2)+l('#1d6412','M4.500 16.500c1.500-4 4-1.500 5.500-4.500',1.700)+l('#c91f14','M13 8.500l4 4M17 8.500l-4 4',2.200),
 heart:p(RD,'M12 21.500S2.500 16 2.500 8.800C2.500 5 5 3 7.500 3c2 0 3.700 1.200 4.500 3 .8-1.800 2.500-3 4.500-3 2.500 0 5 2 5 5.800C21.500 16 12 21.500 12 21.500z')+l('#ffb3a4','M6 8.200c0-1.400.8-2.200 1.800-2.200',1.6),
 kit:p(WD,'M4 11c0-3 3-4.500 5-5h6c2 .5 5 2 5 5l1 7c.3 2.500-1.500 4-4 4H7c-2.500 0-4.300-1.500-4-4z')+p('#c98a4a','M8 2.500h8L14.800 6H9.200z')+l(D,'M12 10.500v8M8 14.500h8',4.800)+l('#fff','M12 10.500v8M8 14.500h8',2.6),
 shield:round(RD,PA),moon:p('#ffe27a','M20.500 14.800A9.300 9.300 0 1 1 9.300 3a7.500 7.500 0 0 0 11.200 11.800z'),flame:p('#ff7a1f','M12.500 1.500c.5 4.500 6.800 7 6.800 13.200A7.200 7.200 0 0 1 12 22a7.200 7.200 0 0 1-7.300-7.300c0-3 1.700-4.900 3-6.200.4 1.500 1.300 2.300 1.900 2.400C9.900 8 9.800 4.500 12.500 1.500z')+'<path fill="#ffe27a" d="M12.200 11.500c.3 2.300 3 3.200 3 5.700a3.200 3.200 0 0 1-6.400 0c0-2 2.400-3 3.400-5.700z"/>',
 list:p(PA,'M4.500 2.500h15v19h-15z')+l('#8a5a2b','M12.500 7.500h4M12.500 12h4M12.500 16.500h4',1.7)+l('#2f7a12','M7 7.300l1.300 1.300 2-2.400M7 11.800l1.300 1.300 2-2.400M7 16.300l1.300 1.300 2-2.400',1.8),
 forge:p('#8d99a6','M7.500 6H21v3c-3 .3-4.500 1.700-5 4 .3 2 1.500 3 3 3.500V20H7v-3.500c1.700-.6 2.800-1.500 3-3.300C6 13 3 11 2 7.500h5.500z')+l('#e8eef3','M9 7.800h10',1.3),
 lab:p('#5a6470','M3.500 10h17v3c0 5-3.500 8.500-8.500 8.500S3.500 18 3.500 13z')+p('#8d99a6','M2.500 8h19v3h-19z')+l('#fff','M9 5.500c-1.500-1.500 1-2.200 0-4M14.500 5.500c-1.500-1.500 1-2.200 0-4',1.900),
 vault:p(WD,'M2.500 12.500h19v8.500h-19z')+p('#c07a3a','M2.500 12.500V9.500C2.500 6 5 4 8 4h8c3 0 5.500 2 5.500 5.500v3z')+p(GD,'M9.500 10h5v5.500h-5z',1.3)+l(D,'M12 12.200v1.300',1.8)+l(GD,'M5.700 5.800v5.800M18.300 5.800v5.800',1.6),
 sanctum:p('#98a2ad','M6 22L4.500 8.500 9 2l7 .8 4 6.700L18.500 22z')+l('#1c4fa8','M10 18V6.500l5 2.900-5 3.200 5 5',3.6)+l('#a8f0ff','M10 18V6.500l5 2.900-5 3.200 5 5',1.700),
 out:p(WD,'M3 22V8a6 6 0 0 1 12 0v14z')+l('#64380f','M7 4.500V21M11 4.500V21',1.200)+p(GR,'M22.500 13.500L16.500 8v3.200H10v4.600h6.500V19z',1.4),up:p(GR,'M12 1.500l9.500 9.500h-5.300v10.500H7.800V11H2.500z')+l('#e2ffb8','M12 4.500L6.800 9.700',1.4),
 row:p(WD,'M2 22V8l3.300-5L8.600 8v14zM8.700 22V8L12 3l3.300 5v14zM15.400 22V8l3.300-5L22 8v14z',1.4)+l(ST,'M2.500 13.500h19',2.4),
 undo:'<path stroke-width="3" d="M9 8H4V3M4.500 8A8.300 8.300 0 1 1 4 14.500"/>',redo:'<path stroke-width="3" d="M15 8h5V3M19.500 8A8.300 8.300 0 1 0 20 14.500"/>',turn:'<path stroke-width="3" d="M20 3.500V9h-5.500M19.500 9A8 8 0 1 0 20 14"/>',
 tray:p(WD,'M3 10h18v11.500H3z')+l('#64380f','M3.800 15.700h16.400',1.4)+p('#c98a4a','M2 7.500h20v4H2z')+l(PA,'M12 1.500v4M9.800 4l2.200 2.200L14.200 4',1.800),
 box:'<path stroke-width="3" d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><path stroke-width="3" d="M9.500 12.200l1.800 1.800 3.400-3.800"/>',
 home:p('#c98a4a','M5 12h14v9.500H5z')+l(D,'M3 2l3.500 3.500M21 2l-3.500 3.500',3.200)+p(RD,'M12 3.500L23 13.500h-4.500L12 8l-6.500 5.500H1z')+p('#5a3213','M9.700 21.500v-5a2.300 2.300 0 0 1 4.600 0v5z',1.3),
 swap:'<path stroke-width="3" d="M4 8h15l-4-4M20 16H5l4 4"/>',eye:p('#fff','M1.500 12S5.500 5 12 5s10.500 7 10.500 7-4 7-10.500 7S1.500 12 1.500 12z')+c(BL,12,12,3.900)+'<circle cx="12" cy="12" r="1.700" fill="#2b1407" stroke="none"/>',
 clock:p(PA,'M6 3.500h12c0 5-4 6-4 8.500s4 3.500 4 8.500H6c0-5 4-6 4-8.500s-4-3.500-4-8.500z')+p(GD,'M8 20.500c.5-2.500 2.500-3 4-4.500 1.500 1.500 3.500 2 4 4.500z',1)+p(WD,'M4.500 1.500h15v2.800h-15zM4.500 19.700h15v2.800h-15z',1.3),
 range:c(PA,12,12,10)+c(RD,12,12,6.800,1.2)+c(PA,12,12,3.600,1.2)+'<circle cx="12" cy="12" r="1.500" fill="#2b1407" stroke="none"/>',
 save:p(PA,'M5 2h14v20l-7-4.500L5 22z')+l('#c91f14','M9.500 13V6l4 2.300-4 2.500',1.900)}})();

// ---------- UI helpers: info pop-ups, troop portraits, back buttons (the suggested upgrade is picked in 37-advice.js) ----------
let INFOK='',INFOBACK='';
const IBTN=k=>`<button class="ec-i" data-info="${k}" aria-label="More info">${ic('info')}</button>`;

// Troop portraits: draw the in-game raider onto a small canvas once per type and level, then reuse it as an image.
const PICS={};
function troopPic(k,lv){const key=k+'|'+(lv||1);if(PICS[key])return PICS[key];
 const S=96,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
 const keep={cx,ox,oy,tw,th,TIME};let url='';
 try{cx=g;tw=150;th=75;ox=S/2;oy=S*.9;TIME=.3;
  const bgr=g.createRadialGradient(S/2,S*.62,4,S/2,S*.62,S*.55);bgr.addColorStop(0,'rgba(214,181,109,.22)');bgr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=bgr;g.fillRect(0,0,S,S);
  drawTroop({k,x:0,y:0,dx:.7,dy:.7,hp:1,max:1,lv:lv||1,cd:1,atk:0,_t0:-9,_sd:1,air:T[k]&&T[k].air?1:0,cloak:0});url=c.toDataURL()}catch(e){url=''}
 finally{cx=keep.cx;ox=keep.ox;oy=keep.oy;tw=keep.tw;th=keep.th;TIME=keep.TIME}
 return PICS[key]=url}
// Pictures of raiders and buildings. Markup only carries a data-pic key; pictures are drawn a few at a time after the panel
// is on screen, then kept, so menus open at once. If no picture can be drawn the old symbol shows instead.
const PICU={},PICQ=[];let PICT=0;
const tPic=(k,cls)=>`<span class="pic ${cls||''}" data-pic="t|${k}|${tOpen(k)?tLv(k):1}"><i style="color:${T[k].c}">${TI[k]||'●'}</i></span>`;
const bPic=(t,l,cls)=>`<span class="pic ${cls||''}" data-pic="b|${t}|${l||1}"><i style="color:${B[t].c}">${BI[t]||'■'}</i></span>`;
function picUrl(key){if(PICU[key]!=null)return PICU[key];const [w,k,l]=key.split('|'),miss=VKMISS;let u='';
 try{u=w==='s'?(USCOUTS[k]?scoutPaint(USCOUTS[k]):''):w==='t'?(typeof heroPortrait==='function'?heroPortrait(k,+l,256):troopPic(k,+l)):(typeof buildPic==='function'?buildPic(k,+l,192):'')}catch(e){u=''}
 if(w==='s'&&VKMISS!==miss)picRetry(key);
 return PICU[key]=u||''}
// a little village picture was drawn before all its buildings had loaded: draw it again shortly
const PICR={};function picRetry(key){if((PICR[key]=(PICR[key]||0)+1)>25)return;setTimeout(()=>{delete PICU[key];const e=[...document.querySelectorAll('[data-pic]')].filter(x=>x.dataset.pic===key);if(e.length){picUrl(key);e.forEach(picSet)}},350)}
function picSet(el){const u=PICU[el.dataset.pic];if(!u){el.classList.add('no');return}
 let im=el.querySelector('img');if(!im){im=document.createElement('img');im.alt='';im.draggable=false;el.appendChild(im)}im.src=u;el.classList.add('has')}
function fillPics(root){root.querySelectorAll('[data-pic]').forEach(el=>{if(PICU[el.dataset.pic]!=null)picSet(el);else PICQ.push(el)});if(PICQ.length&&!PICT)PICT=setTimeout(picStep,16)}
function picStep(){PICT=0;const t0=performance.now();while(PICQ.length&&performance.now()-t0<10){const el=PICQ.shift();if(!el.isConnected)continue;picUrl(el.dataset.pic);picSet(el)}if(PICQ.length)PICT=setTimeout(picStep,16)}

function lookAt(o){if(!o||typeof camCenter!=='function')return;const s=B[o.t].sz||1;camCenter(o.x+s/2,o.y+s/2);if(typeof camMoved==='function')camMoved()}
function goRecommend(){const r=recommend();MODAL='';uiDrop();uiSelClear();TAB='base';if(!r)return;
 if(r.act.k==='buy'){CAT=B[r.act.t].cat;uiPlace(r.act.t);return}
 SEL=r.act.k==='up'?r.act.o:G.b.find(o=>o.t==='th')||null;WPICK=r.act.all?'all':'one';if(SEL){lookAt(SEL);MODAL='up'}}

// Re-rendering a panel with the same markup used to replace every button under the finger, so a tap that landed during a
// background refresh (the hub syncing or writing its own data) never became a click. Only touch the DOM when the markup changes.
// Scroll positions inside a panel (data-scroll="name") survive a re-render, and pictures are filled in afterwards.
let SCR={};
// fade the edge of a card strip while there is more to scroll to
const stripSet=s=>{s.classList.toggle('more-r',s.scrollLeft+s.clientWidth<s.scrollWidth-4);s.classList.toggle('more-l',s.scrollLeft>4)};
function stripEdge(root){root.querySelectorAll('.strip').forEach(stripSet)}
document.addEventListener('scroll',e=>{if(e.target.classList&&e.target.classList.contains('strip'))stripSet(e.target)},{capture:true,passive:true});
addEventListener('resize',()=>stripEdge(document));
{let q=null;document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;const s=e.target.closest&&e.target.closest('.strip,.path');if(s)q={s,x:e.clientX,l:s.scrollLeft,m:0}},true);
 document.addEventListener('pointermove',e=>{if(!q)return;const d=e.clientX-q.x;if(!q.m&&Math.abs(d)>6){q.m=1;q.s.style.scrollSnapType='none'}if(q.m)q.s.scrollLeft=q.l-d},true);
 const up=()=>{if(!q)return;const d=q;q=null;d.s.style.scrollSnapType='';if(d.m){const kill=e=>{e.stopPropagation();e.preventDefault()};document.addEventListener('click',kill,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',kill,true),50)}};document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 document.addEventListener('wheel',e=>{const s=e.target.closest&&e.target.closest('.strip,.path');if(s&&Math.abs(e.deltaY)>Math.abs(e.deltaX)&&s.scrollWidth>s.clientWidth)s.scrollLeft+=e.deltaY},{passive:true})}
{const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 ['top','bar','dock','modal'].forEach(id=>{const el=$(id);if(!el||!d)return;
  Object.defineProperty(el,'innerHTML',{configurable:true,get(){return d.get.call(el)},set(v){v=String(v);if(el.__h===v&&(v===''?!el.firstChild:!!el.firstChild))return;el.__h=v;
   el.querySelectorAll('[data-scroll]').forEach(q=>SCR[q.dataset.scroll]=[q.scrollLeft,q.scrollTop]);d.set.call(el,v);
   el.querySelectorAll('[data-scroll]').forEach(q=>{const p=SCR[q.dataset.scroll];if(p){q.scrollLeft=p[0];q.scrollTop=p[1]}});stripEdge(el);fillPics(el)}})})}
// Hold background refreshes while a finger or the mouse is down, so the button being pressed stays put until its click lands.
let PDOWN=0,PEND=false; // PDOWN = time of the press still held (0 = none); a press older than 2 s never blocks refreshes
const pressing=()=>PDOWN&&Date.now()-PDOWN<2000;
function softRefresh(){if(pressing()){PEND=true;clearTimeout(softRefresh.t);softRefresh.t=setTimeout(()=>{if(PEND){PEND=false;refresh()}},2100);return}refresh()}
document.addEventListener('pointerdown',()=>{PDOWN=Date.now()},true);
{const up=()=>{PDOWN=0;if(PEND)setTimeout(()=>{if(!pressing()&&PEND){PEND=false;refresh()}},0)};document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true)}

// Safe areas: inside the hub's full-screen frame iOS reports env(safe-area-inset-*) as 0, so in landscape the back button sat under
// the notch and the dock's Done/Upgrade sat on the home-indicator strip, where iOS eats the first tap. Read the insets from the hub
// page (same origin) and hand them to the CSS as --sat/--sar/--sab/--sal; the CSS falls back to env() when this can't run.
function safeAreas(){const R=document.documentElement.style;let ins=null;
 try{if(parent&&parent!==window&&parent.document&&parent.document.body){const d=parent.document,p=d.createElement('div');
  p.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  d.body.appendChild(p);const c=parent.getComputedStyle(p);ins=[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].map(v=>parseFloat(v)||0);p.remove()}}catch(e){ins=null}
 const own=(()=>{const p=document.createElement('div');p.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(p);const c=getComputedStyle(p),r=[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].map(v=>parseFloat(v)||0);p.remove();return r})();
 const v=own.map((x,i)=>Math.max(x,ins?ins[i]:0));['--sat','--sar','--sab','--sal'].forEach((k,i)=>R.setProperty(k,v[i]+'px'));SAFE=v;return v}
var SAFE=[0,0,0,0];safeAreas();
addEventListener('resize',safeAreas);

// A greyed-out button used to do nothing at all when tapped, which reads as "broken". Now a tap on one says why it's locked.
function whyOff(b){const D=b.dataset,c=credits();
 if(b.title)return b.title;
 if(D.act==='up'&&SEL){const nx=SEL.t==='wall'&&WPICK!=='one'?rowCost(wallSet(SEL)).cost:upCost(SEL);if(nx==null)return 'Already at max level.';if(SEL.l>=capL(SEL.t))return SEL.t==='th'?'Max level.':`Upgrade your Hall to ${LVCAP.findIndex(x=>x>SEL.l)+1} first.`;if(c<nx)return `Need ${fmt(nx)} gold. You have ${fmt(c)}. Earn more with real-life XP and raids.`}
 if(D.buy){const t=D.buy,lim=limOf(t);if(!lim)return `${B[t].n} unlocks at Hall ${unlockAt(t)}.`;if(count(t)>=lim)return B[t].lim.some(x=>x>lim)?`${lim} is the most you can own at Hall ${thL()}. Upgrade your Hall for more.`:`You own all ${lim}.`;if(c<buyCost(t))return `Need ${fmt(buyCost(t))} gold. You have ${fmt(c)}.`}
 if(D.tup){const k=D.tup,lv=tLv(k);if(!tOpen(k))return `${T[k].n} unlocks at War Lodge ${T[k].unlock}.`;if(lv>=TMAX)return 'Max level.';if(lv>=tCap())return `Upgrade the War Lodge to ${lv+1} to train further.`;return `Need ${uiN(T[k].up[lv-1],'rune')}. You have ${intel()}.`}
 if(D.raid!=null)return raidsLeft()?'Get 1 star on the level before it first.':'No crews left today. Finish more of today\'s directives in the app to train another crew.';
 if(D.act==='debrief')return G.deb===today()?'Already collected today. Back tomorrow.':'Nothing to debrief: yesterday had no directives done.';
 if(D.act==='mind')return 'Nothing new to collect. Play the Mind challenge in the app to earn runes.';
 if(D.act==='kit')return `War paint costs ${uiN(KIT,'rune')}. You have ${intel()}.`;
 if(D.act==='proj')return `Need ${fmt(projCost())} gold. You have ${fmt(credits())}.`;
 if(D.act==='slam')return !BATTLE||!BATTLE.hero?`Send in ${T.warden.n} first.`:BATTLE.slamUsed?'Already used this raid.':BATTLE.hero.hp<=0?`${T.warden.n} is down.`:'Still getting ready.';
 if(D.tr)return 'None left to send this raid.';
 return 'Not available yet.'}
function toast(msg,act){let t=$('ec-toast');if(!t){t=document.createElement('div');t.id='ec-toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t)}
 t.innerHTML=`<span>${esc(msg)}</span>${act==='undo'?`<button data-act="undo">${ic('undo')}Undo</button>`:''}`;t.classList.toggle('has',!!act);t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),act?5200:2600)}
{let lastT=0;const off=(x,y)=>{const now=Date.now();if(now-lastT<400)return;const el=document.elementFromPoint(x,y),b=el&&el.closest&&el.closest('button:disabled');if(!b)return;lastT=now;try{toast(whyOff(b));buzz(8)}catch(e){}};
 document.addEventListener('pointerup',e=>off(e.clientX,e.clientY),true);
 document.addEventListener('touchend',e=>{const t=e.changedTouches&&e.changedTouches[0];if(t)off(t.clientX,t.clientY)},{capture:true,passive:true})}
