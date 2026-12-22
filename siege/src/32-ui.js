// ---------- UI helpers: info pop-ups, troop portraits, back buttons, the recommended next upgrade ----------
let INFOK='',INFOBACK='';
const BACK=`<button class="ec-back" data-act="close" aria-label="Back">${ICO.back}<span>Back</span></button>`;
const IBTN=k=>`<button class="ec-i" data-info="${k}" aria-label="More info">i</button>`;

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
const picTag=(k,cls)=>{const u=troopPic(k,tOpen(k)?tLv(k):1);return u?`<img class="${cls||'ec-pic'}" src="${u}" alt="">`:`<i class="${cls||'ec-pic'}" style="color:${T[k].c}">${TI[k]||'●'}</i>`};

// The full write-up for a building, a troop or the next Manor, shown only when someone taps the info button.
function infoHtml(key){const [kind,id]=key.split(':');
 if(kind==='t'&&T[id]){const t=T[id],lv=tLv(id),s=tStat(id,lv),n2=lv<TMAX?tStat(id,lv+1):null;
  return `<div class="ec-ihead">${picTag(id,'ec-pic lg')}<div><div class="k">${tOpen(id)?'Level '+lv:'Unlocks at Armoury '+t.unlock}</div><h2>${esc(t.n)}</h2></div></div>
  <p>${esc(t.role)}</p><ul class="ec-facts"><li><b>Health</b> ${s.hp}${n2?` → ${n2.hp}`:''}</li>${t.heal?`<li><b>Heals</b> ${s.heal}/s${n2?` → ${n2.heal}`:''}</li>`:`<li><b>Damage</b> ${s.dmg}${n2?` → ${n2.dmg}`:''}</li>`}<li><b>Space</b> ${t.hero?'Hero (one per raid)':t.sp}</li><li><b>Beaten by</b> ${esc(t.counter)}</li>${lv<TMAX&&tOpen(id)?`<li><b>Next level</b> ${IN}${t.up[lv-1]} Intel${lv>=tCap()?` · needs Armoury ${lv+1}`:''}</li>`:''}</ul>`}
 if(kind==='b'&&B[id]){const t=B[id],o=SEL&&SEL.t===id?SEL:G.b.find(x=>x.t===id),lv=o?o.l:1,nx=o?upCost(o):null,f=[];
  if(t.cat!=='deco'&&!t.walk&&t.hp)f.push(`<li><b>Health</b> ${Math.round(t.hp[lv-1])}${nx!=null?` → ${Math.round(t.hp[lv])}`:''}</li>`);
  if(t.dmg&&!t.walk)f.push(`<li><b>Damage</b> ${t.dmg[lv-1]}${nx!=null?` → ${t.dmg[lv]}`:''}</li>`);
  if(id==='vault')f.push(`<li><b>Loot bonus</b> +${Math.round(t.loot[lv-1]*100)}%${nx!=null?` → ${Math.round(t.loot[lv]*100)}%`:''}</li>`);
  if(id==='barracks'){const nu=Object.keys(T).filter(k=>T[k].unlock===lv+1).map(k=>T[k].n);f.push(`<li><b>Crew space</b> ${ARMY[lv-1]}${nx!=null?` → ${ARMY[lv]}`:''}</li><li><b>Raider levels</b> up to ${Math.min(TMAX,lv)}</li>${nu.length&&nx!=null?`<li><b>Next unlocks</b> ${esc(nu.join(' and '))}</li>`:''}`)}
  if(id==='th'&&lv<MAXM)f.push(`<li><b>Manor ${lv+1} unlocks</b> ${esc(manorUnlocks(lv).join(', '))}</li>`);
  if(nx!=null)f.push(`<li><b>Next upgrade</b> ${CR}${fmt(nx)}${o&&o.l>=capL(o.t)&&id!=='th'?` · needs Manor ${LVCAP.findIndex(x=>x>o.l)+1}`:''}</li>`);
  return `<div class="k">${t.max>1||t.max==null?'Level '+lv:''}</div><h2>${esc(t.n)}</h2><p>${esc(t.d)}</p><ul class="ec-facts">${f.join('')}</ul>`}
 if(kind==='manor'){const m=thL();return `<div class="k">Manor ${m+1}</div><h2>What the next Manor unlocks</h2><ul class="ec-facts">${manorUnlocks(m).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`}
 if(kind==='army')return `<div class="k">Armoury</div><h2>Training raiders</h2><p>Each Armoury level unlocks new raiders and lets them train one level higher (up to ${TMAX}). Training costs Intel ${IN}, earned from raid stars, the daily debrief and goals.</p>`;
 if(kind==='rec'){const r=recommend();return r?`<div class="k">Recommended</div><h2>${esc(r.n)}</h2><p>${esc(r.why)}</p><ul class="ec-facts"><li><b>Cost</b> ${CR}${fmt(r.cost)}</li><li><b>You have</b> ${CR}${fmt(credits())}</li></ul>`:'<h2>All done</h2>'}
 return '<h2>Info</h2>'}

// The single best thing to save for next, like a coach would pick: not just the next Manor.
// Scores value per credit: new and upgraded defences and the Armoury first, the Manor once this level is mostly built, decor last.
function recommend(){const m=thL(),cr=credits(),cands=[];
 const W={cannon:4,tower:4,mortar:4.2,barracks:5,vault:3,wall:1.3,mine:2.2,spikes:2,garage:1.4,helipad:1.4};
 const w=t=>W[t]!=null?W[t]:B[t].cat==='def'?4:B[t].cat==='trap'?2:B[t].cat==='core'?2.5:.6;
 G.b.forEach(o=>{if(o.t==='th')return;const c=upCost(o);if(c==null||o.l>=capL(o.t))return;cands.push({n:`${B[o.t].n} → level ${o.l+1}`,cost:c,s:w(o.t)*(1+.15*(capL(o.t)-o.l)),act:{k:'up',o},
  why:o.t==='wall'?'Tougher barricades hold raiders up for longer.':o.t==='barracks'?'A bigger crew and stronger raiders: the fastest way to more stars.':B[o.t].cat==='def'?'Stronger defences make your block much harder for rivals to wreck.':o.t==='vault'?'More loot from every raid from now on.':'Cheap, steady progress on your block.'})});
 Object.keys(B).forEach(t=>{if(t==='th')return;const lim=limOf(t);if(!lim||count(t)>=lim)return;const c=buyCost(t);cands.push({n:`New ${B[t].n}`,cost:c,s:w(t)*1.25,act:{k:'buy',t},
  why:t==='wall'?'Cheap barricades slow raiders down and protect your defences.':B[t].cat==='def'?'A new defence is the biggest boost to your block at this level.':B[t].cat==='trap'?'Traps catch raiders off guard and are cheap.':B[t].cat==='deco'?'A small perk and some style for your block.':'Adds to your block.'})});
 if(m<MAXM){const core=G.b.filter(o=>B[o.t].cat!=='deco'&&o.t!=='th'),built=core.length?core.filter(o=>o.l>=capL(o.t)).length/core.length:1,slots=Object.keys(B).filter(t=>t!=='th'&&B[t].cat!=='deco').reduce((a,t)=>a+Math.max(0,limOf(t)-count(t)),0);
  cands.push({n:`Manor ${m+1}`,cost:price(B.th.cost[m]),s:(built>=.6&&slots<=2?7:built>=.4?3.5:1.6),act:{k:'th'},why:`Unlocks ${manorUnlocks(m).slice(0,3).join(', ')} and more.`})}
 if(!cands.length)return null;
 cands.forEach(c=>{c.v=c.s/Math.sqrt(Math.max(6,c.cost));if(c.cost<=cr)c.v*=1.15;if(c.cost>cr+700)c.v*=.4});
 cands.sort((a,b)=>b.v-a.v);const r=cands[0];r.have=cr;return r}
function goRecommend(){const r=recommend();MODAL='';PLACE=null;SEL=null;if(!r)return;
 if(r.act.k==='up')SEL=r.act.o;else if(r.act.k==='th')SEL=G.b.find(o=>o.t==='th')||null;else{CAT=B[r.act.t].cat;PLACE=r.act.t}}

// Re-rendering a panel with the same markup used to replace every button under the finger, so a tap that landed during a
// background refresh (the hub syncing or writing its own data) never became a click. Only touch the DOM when the markup changes.
{const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 ['top','bar','dock','modal'].forEach(id=>{const el=$(id);if(!el||!d)return;
  Object.defineProperty(el,'innerHTML',{configurable:true,get(){return d.get.call(el)},set(v){v=String(v);if(el.__h===v&&(v===''?!el.firstChild:!!el.firstChild))return;el.__h=v;d.set.call(el,v)}})})}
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
 if(D.act==='up'&&SEL){const nx=upCost(SEL);if(nx==null)return 'Already at max level.';if(SEL.l>=capL(SEL.t))return SEL.t==='th'?'Max level.':`Upgrade your Manor to ${LVCAP.findIndex(x=>x>SEL.l)+1} first.`;if(c<nx)return `Need ${fmt(nx)} credits. You have ${fmt(c)}. Earn more with real-life XP and raids.`}
 if(D.buy){const t=D.buy,lim=limOf(t);if(!lim)return `${B[t].n} unlocks at Manor ${unlockAt(t)}.`;if(count(t)>=lim)return `You have the most ${B[t].n} allowed at this Manor level. Upgrade the Manor for more.`;if(c<buyCost(t))return `Need ${fmt(buyCost(t))} credits. You have ${fmt(c)}.`}
 if(D.tup){const k=D.tup,lv=tLv(k);if(!tOpen(k))return `${T[k].n} unlocks at Armoury ${T[k].unlock}.`;if(lv>=TMAX)return 'Max level.';if(lv>=tCap())return `Upgrade the Armoury to ${lv+1} to train further.`;return `Need ${T[k].up[lv-1]} Intel. You have ${intel()}.`}
 if(D.raid!=null)return raidsLeft()?'Beat the level before it first.':'No crews left today. Finish more of today\'s directives in the app to train another crew.';
 if(D.act==='debrief')return G.deb===today()?'Already collected today. Back tomorrow.':'Nothing to debrief: yesterday had no directives done.';
 if(D.act==='mind')return 'Play the Sanctum Mind challenge: all three games, a personal best or a 7-day streak pay Intel.';
 if(D.act==='kit')return `A field kit costs ${KIT} Intel. You have ${intel()}.`;
 if(D.act==='proj')return `Need ${fmt(projCost())} credits. You have ${fmt(credits())}.`;
 if(D.act==='slam')return 'Slam is charging.';
 if(D.tr)return 'None of that raider left this raid.';
 return 'Not available yet.'}
function toast(msg){let t=$('ec-toast');if(!t){t=document.createElement('div');t.id='ec-toast';t.setAttribute('role','status');t.setAttribute('aria-live','polite');document.body.appendChild(t)}
 t.textContent=msg;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)}
{let lastT=0;const off=(x,y)=>{const now=Date.now();if(now-lastT<400)return;const el=document.elementFromPoint(x,y),b=el&&el.closest&&el.closest('button:disabled');if(!b)return;lastT=now;try{toast(whyOff(b));buzz(8)}catch(e){}};
 document.addEventListener('pointerup',e=>off(e.clientX,e.clientY),true);
 document.addEventListener('touchend',e=>{const t=e.changedTouches&&e.changedTouches[0];if(t)off(t.clientX,t.clientY)},{capture:true,passive:true})}
