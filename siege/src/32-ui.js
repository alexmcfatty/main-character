// ---------- UI helpers: info pop-ups, troop portraits, back buttons, the recommended next upgrade ----------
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
function picUrl(key){if(PICU[key]!=null)return PICU[key];const [w,k,l]=key.split('|');let u='';
 try{u=w==='s'?(USCOUTS[k]?scoutPaint(USCOUTS[k]):''):w==='t'?(typeof heroPortrait==='function'?heroPortrait(k,+l,256):troopPic(k,+l)):(typeof buildPic==='function'?buildPic(k,+l,192):'')}catch(e){u=''}
 return PICU[key]=u||''}
function picSet(el){const u=PICU[el.dataset.pic];if(!u){el.classList.add('no');return}
 let im=el.querySelector('img');if(!im){im=document.createElement('img');im.alt='';im.draggable=false;el.appendChild(im)}im.src=u;el.classList.add('has')}
function fillPics(root){root.querySelectorAll('[data-pic]').forEach(el=>{if(PICU[el.dataset.pic]!=null)picSet(el);else PICQ.push(el)});if(PICQ.length&&!PICT)PICT=setTimeout(picStep,16)}
function picStep(){PICT=0;const t0=performance.now();while(PICQ.length&&performance.now()-t0<10){const el=PICQ.shift();if(!el.isConnected)continue;picUrl(el.dataset.pic);picSet(el)}if(PICQ.length)PICT=setTimeout(picStep,16)}

// The single best thing to save for next, like a coach would pick: not just the next Manor.
// Scores value per credit: new and upgraded defences and the Armoury first, the Manor once this level is mostly built, decor last.
function recommend(){const m=thL(),cr=credits(),cands=[];
 const W={cannon:4,tower:4,mortar:4.2,barracks:5,vault:3,wall:1.3,mine:2.2,spikes:2,garage:1.4,helipad:1.4};
 const w=t=>W[t]!=null?W[t]:B[t].cat==='def'?4:B[t].cat==='trap'?2:B[t].cat==='core'?2.5:.6;
 G.b.forEach(o=>{if(o.t==='th')return;const c=upCost(o);if(c==null||o.l>=capL(o.t))return;cands.push({n:`Upgrade ${B[o.t].n} to level ${o.l+1}`,cost:c,s:w(o.t)*(1+.15*(capL(o.t)-o.l)),act:{k:'up',o},
  why:o.t==='wall'?'Holds raiders up for longer.':o.t==='barracks'?'Bigger crews and stronger raiders.':B[o.t].cat==='def'?'Makes your base harder to wreck.':o.t==='vault'?'More loot from every raid.':'Steady progress on your base.'})});
 Object.keys(B).forEach(t=>{if(t==='th')return;const lim=limOf(t);if(!lim||count(t)>=lim)return;const c=buyCost(t);cands.push({n:t==='flats'?'Build more flats':t==='spikes'?'Lay a Spike strip':t==='wall'?'Lay more barricades':`Build ${/^[AEIOU]/.test(B[t].n)?'an':'a'} ${B[t].n}`,cost:c,s:w(t)*1.25,act:{k:'buy',t},
  why:t==='wall'?'Slows raiders and shields your defences.':B[t].cat==='def'?'The biggest boost to your base right now.':B[t].cat==='trap'?'Catches raiders off guard.':B[t].cat==='deco'?'A small perk and some style.':'Adds to your base.'})});
 if(m<MAXM){const core=G.b.filter(o=>B[o.t].cat!=='deco'&&o.t!=='th'),built=core.length?core.filter(o=>o.l>=capL(o.t)).length/core.length:1,slots=Object.keys(B).filter(t=>t!=='th'&&B[t].cat!=='deco').reduce((a,t)=>a+Math.max(0,limOf(t)-count(t)),0);
  cands.push({n:`Upgrade your Manor to level ${m+1}`,cost:price(B.th.cost[m]),s:(built>=.6&&slots<=2?7:built>=.4?3.5:1.6),act:{k:'th'},why:'Unlocks more buildings and higher levels.'})}
 if(!cands.length)return null;
 // barricades, traps and decor are so cheap that they always won on value: rate them as if they cost more, so the pick is never trivial
 const small=c=>{const t=c.act.t||(c.act.o&&c.act.o.t);return t&&(t==='wall'||B[t].cat==='trap'||B[t].cat==='deco')};
 cands.forEach(c=>{c.v=c.s/Math.sqrt(Math.max(small(c)?160:6,c.cost));if(c.cost<=cr)c.v*=1.15;if(c.cost>cr+700)c.v*=.4});
 cands.sort((a,b)=>b.v-a.v);const r=cands[0];r.have=cr;return r}
function lookAt(o){if(!o||typeof camCenter!=='function')return;const s=B[o.t].sz||1;camCenter(o.x+s/2,o.y+s/2);if(typeof camMoved==='function')camMoved()}
function goRecommend(){const r=recommend();MODAL='';uiDrop();uiSelClear();TAB='base';if(!r)return;
 if(r.act.k==='buy'){CAT=B[r.act.t].cat;uiPlace(r.act.t);return}
 SEL=r.act.k==='up'?r.act.o:G.b.find(o=>o.t==='th')||null;WPICK='one';if(SEL){lookAt(SEL);MODAL='up'}}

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
 if(D.act==='up'&&SEL){const nx=SEL.t==='wall'&&WPICK!=='one'?rowCost(wallSet(SEL)).cost:upCost(SEL);if(nx==null)return 'Already at max level.';if(SEL.l>=capL(SEL.t))return SEL.t==='th'?'Max level.':`Upgrade your Manor to ${LVCAP.findIndex(x=>x>SEL.l)+1} first.`;if(c<nx)return `Need ${fmt(nx)} credits. You have ${fmt(c)}. Earn more with real-life XP and raids.`}
 if(D.buy){const t=D.buy,lim=limOf(t);if(!lim)return `${B[t].n} unlocks at Manor ${unlockAt(t)}.`;if(count(t)>=lim)return B[t].lim.some(x=>x>lim)?`${lim} is the most you can own at Manor ${thL()}. Upgrade your Manor for more.`:`You own all ${lim}.`;if(c<buyCost(t))return `Need ${fmt(buyCost(t))} credits. You have ${fmt(c)}.`}
 if(D.tup){const k=D.tup,lv=tLv(k);if(!tOpen(k))return `${T[k].n} unlocks at Armoury ${T[k].unlock}.`;if(lv>=TMAX)return 'Max level.';if(lv>=tCap())return `Upgrade the Armoury to ${lv+1} to train further.`;return `Need ${T[k].up[lv-1]} Intel. You have ${intel()}.`}
 if(D.raid!=null)return raidsLeft()?'Get 1 star on the level before it first.':'No crews left today. Finish more of today\'s directives in the app to train another crew.';
 if(D.act==='debrief')return G.deb===today()?'Already collected today. Back tomorrow.':'Nothing to debrief: yesterday had no directives done.';
 if(D.act==='mind')return 'Nothing new to collect. Play the Mind challenge in the app to earn Intel.';
 if(D.act==='kit')return `A field kit costs ${KIT} Intel. You have ${intel()}.`;
 if(D.act==='proj')return `Need ${fmt(projCost())} credits. You have ${fmt(credits())}.`;
 if(D.act==='slam')return !BATTLE||!BATTLE.hero?`Send in ${T.warden.n} first.`:BATTLE.slamUsed?'Already used this raid.':BATTLE.hero.hp<=0?`${T.warden.n} is down.`:'Still getting ready.';
 if(D.tr)return 'None of that raider left this raid.';
 return 'Not available yet.'}
function toast(msg,act){let t=$('ec-toast');if(!t){t=document.createElement('div');t.id='ec-toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t)}
 t.innerHTML=`<span>${esc(msg)}</span>${act==='undo'?`<button data-act="undo">${ic('undo')}Undo</button>`:''}`;t.classList.toggle('has',!!act);t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),act?5200:2600)}
{let lastT=0;const off=(x,y)=>{const now=Date.now();if(now-lastT<400)return;const el=document.elementFromPoint(x,y),b=el&&el.closest&&el.closest('button:disabled');if(!b)return;lastT=now;try{toast(whyOff(b));buzz(8)}catch(e){}};
 document.addEventListener('pointerup',e=>off(e.clientX,e.clientY),true);
 document.addEventListener('touchend',e=>{const t=e.changedTouches&&e.changedTouches[0];if(t)off(t.clientX,t.clientY)},{capture:true,passive:true})}
