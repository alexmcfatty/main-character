// ---------- HUD, action buttons and every screen ----------
// Home: Raid bottom left, Build bottom right, Hall badge top left, purse top right, three round buttons on the left edge.
// Screens: header with the close button top right, browsing on the left, the choice and its one gold button on the right.
// The markup is plain strings; 32-ui.js only touches the DOM when a string changes and keeps scroll positions (data-scroll).
Object.assign(IC,{plus:'<path d="M12 5v14M5 12h14"/>',out:'<path d="M10 4H5v16h5M14 8l-4 4 4 4M10 12h11"/>',up:'<path d="M12 20V5M5.500 11.500L12 5l6.500 6.500"/>',row:'<path d="M3 9h5v6H3zM9.500 9h5v6h-5zM16 9h5v6h-5z"/>',undo:'<path d="M9 7H4V2M4.500 7A8.500 8.500 0 1 1 3.800 14"/>',redo:'<path d="M15 7h5V2M19.500 7A8.500 8.500 0 1 0 20.200 14"/>',turn:'<path d="M20 4v5h-5M19.500 9A8 8 0 1 0 20 13.500"/>',tray:'<path d="M4 13l3-8h10l3 8v6H4zM4 13h5l1.500 2.500h3L15 13h5"/>',box:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>',
 home:'<path d="M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-5h4v5"/>',people:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9.500" r="2.300"/><path d="M2.500 19c0-3.300 2.300-5.500 5.500-5.500s5.500 2.200 5.500 5.500M15.500 14.200c3-.6 6 1.300 6 4.800"/>',swap:'<path d="M4 8h14l-3.500-3.500M20 16H6l3.500 3.500"/>',eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',range:'<circle cx="12" cy="12" r="9" stroke-dasharray="3.500 3"/><circle cx="12" cy="12" r="1.500"/>',save:'<path d="M6 3h12v18l-6-4.500L6 21z"/>'},VKIC);

// ---- small pieces ----
const uiCost=(n,k,lack)=>`<span class="cost${lack?' lack':''}">${k==='iv'?IN:CR}${fmt(n)}</span>`;
const starRow=(s,cls)=>`<span class="stars ${cls||''}" role="img" aria-label="${s} of 3 stars">${[0,1,2].map(i=>ic('star',i<s?'on':'')).join('')}</span>`;
const uiMeter=(f,cls)=>`<span class="meter ${cls||''}"><i style="width:${(Math.max(0,Math.min(1,f||0))*100).toFixed(1)}%"></i></span>`;
const uiN=(n,w)=>`${fmt(n)} ${n===1?w:plur(w)}`; // plur: 36-defence.js
const uiWallet=k=>`<button class="wal" data-info="cur:${k}">${k==='iv'?IN+fmt(intel()):k==='crew'?ic('crew')+`${raidsLeft()}/${raidsMax()}`:CR+fmt(credits())}</button>`;
const uiShort=k=>esc(T[k].n.replace(/^The /,'').replace(' and ',' & '));
const hasMind=()=>life().on.includes('sanctum');
const mindPay=()=>hasMind()?mindVal():0;
// everything waiting to be collected right now
function rewards(){const deb=G.deb===today()?0:debriefVal(),mind=mindPay(),gs=MS.filter(m=>!G.ms[m[0]]&&m[2]());
 return {deb,mind,gs,n:gs.length+(deb?1:0)+(mind?1:0),iv:deb+mind+gs.reduce((a,m)=>a+m[3],0)}}
function claimAll(){const v0=intel();debrief();if(mindPay())mindClaim();MS.forEach(m=>claim(m[0]));const v=intel()-v0;if(v>0)toast(`Collected +${uiN(v,'rune')}`)}
// story: the level to raid next. First one with no star that's open; if a chapter gate is in the way, the weakest open level.
function nextLevel(){let b=-1;for(let i=0;i<STORY_N;i++){if(!storyOpen(i))continue;const s=G.best[i]||0;if(!s)return i;if(s<3&&(b<0||s<(G.best[b]||0)))b=i}return b}
const saveFor=()=>Object.keys(T).filter(k=>tOpen(k)&&tLv(k)<tCap()).sort((a,b)=>T[a].up[tLv(a)-1]-T[b].up[tLv(b)-1])[0]; // the cheapest training still open
const trainable=()=>Object.keys(T).filter(k=>{const l=tLv(k);return tOpen(k)&&l<tCap()&&intel()>=T[k].up[l-1]}).sort((a,b)=>tLv(a)-tLv(b)||T[a].up[tLv(a)-1]-T[b].up[tLv(b)-1]);

// ---- what this device remembers about the menus: shop cards seen, the last tip closed ----
const UIM=get('sg.ui')||{};UIM.seen=UIM.seen||{};
const uiKeep=()=>put('sg.ui',UIM);
function uiSeen(t){if(!UIM.seen[t]){UIM.seen[t]=1;uiKeep()}}
const uiNew=t=>limOf(t)>0&&!count(t)&&!UIM.seen[t];
// how many things you could build right now (barricades count once, decor doesn't count)
function uiAfford(){const c=credits(),k=1-power().disc/100;let n=0;Object.keys(B).forEach(t=>{const d=B[t];if(t==='th'||d.cat==='life'||d.cat==='deco')return;const left=limOf(t)-count(t);if(left>0&&c>=Math.max(1,Math.round(d.cost[0]*k)))n+=t==='wall'?1:left});return n}

// ---- what to do next: collect, build, train, raid, then real life ----
function nextStep(){const w=rewards(),r=recommend(),tr=trainable(),nl=nextLevel(),left=raidsLeft();
 if(w.n)return {k:'claim'+w.n,pic:`<span class="pic icon">${IN}</span>`,t:`Collect ${uiN(w.n,'reward')}`,s:`+${uiN(w.iv,'rune')} for training warriors.`,a:'data-tab="goals"'};
 if(r&&r.have>=r.cost){const o=r.act.o,t=r.act.k==='th'?'th':o?o.t:r.act.t;return {k:r.n,pic:bPic(t,r.act.k==='th'?thL()+1:o?o.l+1:1),t:r.n,s:r.why,a:'data-act="goal"'}}
 if(!r&&credits()>=projCost())return {k:'proj'+G.proj,pic:`<span class="pic icon">${ic('star')}</span>`,t:'Light a beacon',s:'Everything is built. Light another beacon in the hills.',a:'data-tab="goals"'};
 if(tr.length)return {k:'tr'+tr[0]+tLv(tr[0]),pic:tPic(tr[0]),t:`Train ${T[tr[0]].n}`,s:`Level ${tLv(tr[0])+1}: more health and damage.`,a:'data-tab="army"'};
 if(left){const i=nl<0?-1:nl;return {k:'raid'+i,pic:bPic('th',i<0?thL():tierOf(i)),t:i<0?'Raid a rival':`Raid ${NAMES[i]}`,s:`${uiN(left,'crew')} ready. Win gold and runes.`,a:'data-tab="raid"'}}
 // nothing left to spend on or raid today: show what to save for, so gold doesn't trickle away on small things
 if(r){const o=r.act.o,t=r.act.k==='th'?'th':o?o.t:r.act.t;return {k:'save'+r.n,h:`Save up: ${fmt(Math.max(0,r.have))} of ${fmt(r.cost)}`,pic:bPic(t,r.act.k==='th'?thL()+1:o?o.l+1:1),t:r.n,s:r.why,a:'data-act="goal"'}}
 return raidsMax()<4?{k:'crew',pic:`<span class="pic icon">${ic('list')}</span>`,t:'Earn another crew',s:lifePrompt(),a:'data-act="exit"'}
  :{k:'done',pic:`<span class="pic icon">${ic('tick')}</span>`,t:'Raids done for today',s:'New crews tomorrow.',a:'data-act="exit"'}}

// ---- battle ----
let ENDQ=false; // asking "end the raid?"
const heroK=()=>Object.keys(T).find(k=>T[k].hero);
const spName=()=>T.warden.sp1||'Thunder';
function battleDock(){const b=BATTLE,cnt=k=>T[k].hero?(b.hero?0:1):Math.floor(b.space/T[k].sp);
 return `<button class="endb" data-act="endq">${ic('x')}<span>${b.started?'End raid':'Leave'}</span></button>
 <div class="troops glass"><div class="spc"><b id="sp">${b.space}</b><span>space</span></div><div class="strip" data-scroll="btl">${Object.keys(T).filter(tOpen).map(k=>{const t=T[k],left=cnt(k);
  return `<button class="tcard${t.hero?' is-hero':''}" data-tr="${k}" aria-pressed="${b.pick===k}" aria-label="${esc(t.n)}, ${left} left" ${left?'':'disabled'}>${tPic(k)}<em class="cnt" id="n-${k}">${left}</em><i class="lv">${tLv(k)}</i><b>${uiShort(k)}</b></button>`}).join('')}</div>
  ${tOpen('warden')?`<button class="slam" data-act="slam" id="slam" disabled>${esc(spName())}</button>`:''}</div>`}
const uiClock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function barUpd(){const b=BATTLE;if(!b)return;const p=pctOf(b),st=starsOf(b),s=Math.max(0,Math.ceil(b.t)),lp=barUpd.lp&&barUpd.b===b?barUpd.lp:(barUpd.b=b,barUpd.lp=lootPreview(b.e));
 $('bar').innerHTML=`<div class="clock glass${b.started&&s<=10?' hot':''}">${b.started?`<b>${uiClock(s)}</b>`:`${ic('eye')}<b>Scout</b>`}</div><div class="prog glass">${starRow(st)}<b>${p}%</b></div>
 ${b.started||USCOUT||b.uiTip?'':`<div class="tip glass">Tap a building to see its reach. Your ${uiClock(s)} starts at the first drop.</div>`}`;
 const g=$('b-loot');if(g){const h=b.e.rival?uiLootNow(lp,st,3):uiLootNow(lp,Math.max(0,st-(G.best[b.e.id]||0)),Math.max(1,3-(G.best[b.e.id]||0)));if(g.innerHTML!==h)g.innerHTML=h}
 const z=$('slam');if(z){const ok=b.hero&&b.hero.hp>0&&!b.slamUsed&&b.slamT<=0,t=b.slamUsed?'Used':b.hero&&b.hero.hp<=0?'Down':b.hero&&b.slamT>0?`${Math.ceil(b.slamT)}s`:spName();z.disabled=!ok;z.classList.toggle('rdy',!!ok);if(z.textContent!==t)z.textContent=t}
 const e=document.querySelector('.endb span');if(e){const t=b.started?'End raid':'Leave';if(e.textContent!==t)e.textContent=t}}
const uiLootNow=(lp,n,of)=>`${CR}${fmt(lp.cr*n/of)} <i>of ${fmt(lp.cr)}</i> ${IN}${fmt(lp.iv*n/of)} <i>of ${fmt(lp.iv)}</i>`;

// ---- HUD and dock ----
const uiRank=()=>rankOf(G.spent);
const navBtn=(k,icon,n,dot,cls)=>`<button class="rb ${cls||''}" data-tab="${k}" aria-label="${n}${dot?`, ${dot} ready`:''}">${ic(icon)}<span>${n}</span>${dot?`<em class="ec-dot">${dot>99?'99+':dot}</em>`:''}</button>`;
// one round labelled action
const actBtn=(a,icon,n,o={})=>`<button class="act ${o.cls||''}" ${a} ${o.off?`disabled title="${esc(o.off)}"`:''}><span class="disc">${ic(icon)}</span>${o.cost!=null?uiCost(o.cost,o.k||'cr',o.poor):o.tag?`<span class="cost lk">${o.tag}</span>`:''}<b>${n}</b></button>`;
let LASTDK='';
function hud(){const top=$('top'),dock=$('dock'),mode=BATTLE?'battle':EDIT?'edit':PAD?'pad':TAB==='build'?'shop':SEL?'sel':'home';document.documentElement.dataset.mode=mode;
 dock.className='d-'+mode;$('bar').hidden=!BATTLE;
 // entrance motion only when the dock really changes to something else
 const dk=mode+(mode==='sel'?[SEL.t,SEL.x,SEL.y,!!ROW]:mode==='shop'?CAT:'');dock.classList.toggle('still',dk===LASTDK);LASTDK=dk;
 if(VIS){document.documentElement.dataset.mode='visit';const n=String(VIS.tag||'Someone'),st=VIS.sb&&VIS.sb.st|0,wn=VIS.sb&&VIS.sb.rv|0;
  top.innerHTML=`<div class="tgt glass"><b>${esc(n)}'s village</b><span>Hall ${thL()} · ${leagueOf(G.tr).n} league</span></div><button class="vx glass" data-act="exit">${ic('x')}<span>Done</span></button>`;
  dock.innerHTML=`<div class="vf glass">${[[fmt(cityValue()),'Village value'],[fmt(residents()),'Villagers'],[G.b.filter(q=>DEFS.includes(q.t)).length,'Defences'],...(st?[[st,'Raid stars']]:[]),...(wn?[[wn,'Rivals beaten']]:[])].slice(0,4).map(([v,l])=>`<i><b>${v}</b><span>${l}</span></i>`).join('')}</div>`;padSync();return}
 if(RESULT){top.innerHTML=dock.innerHTML='';$('bar').hidden=true;padSync();return}
 if(BATTLE){const e=BATTLE.e;top.innerHTML=`<div class="tgt glass"><b>${esc(e.name)}</b><span>${e.rival?leagueOf(e.rival.tr).n+' league':'Level '+(e.id+1)} · Hall ${e.tl}</span><span class="lt" id="b-loot"></span></div>`;
  dock.innerHTML=battleDock();barUpd();padSync();return}
 if(mode==='edit'){top.innerHTML=edTop();dock.innerHTML=edDock();padSync();return}
 if(mode==='pad'){top.innerHTML=uiPurse();dock.innerHTML=padDock();padSync();return}
 const w=rewards(),rk=uiRank(),r0=RANKS[rk.i][0];
 top.innerHTML=`<button class="who" data-tab="me" aria-label="Hall ${thL()}, ${esc(rk.n)}. Open your profile"><span class="shield">${thL()}</span><span class="who-t"><b>${esc(rk.n)}</b>${uiMeter(rk.next?(G.spent-r0)/(rk.next[0]-r0):1)}</span></button>
 <nav class="rail" aria-label="Menus">${navBtn('goals','goals','Goals',w.n)}${navBtn('army','crew','Warriors',trainable().length)}${navBtn('layouts','grid','Layouts')}</nav>${uiPurse()}
 <div class="tuck"><button class="rb exit" data-act="exit" aria-label="Exit Siege, back to the app">${ic('out')}<span>Exit</span></button><button class="hlp" data-act="how" aria-label="How it works">${ic('help')}</button></div>`;
 const c=credits();
 if(mode==='shop'){dock.innerHTML=shopDock(c);padSync();return}
 const n=raidsLeft(),af=uiAfford(),s=nextStep(),chip=SEL||tutOn()||UIM.shut===s.k?'':`<div class="next glass"><button class="next-b" ${s.a}>${s.pic}<span><small>${s.h||'Next step'}</small><b>${esc(s.t)}</b></span>${ic('back','fwd')}</button><button class="next-x" data-act="shut" data-k="${esc(s.k)}" aria-label="Hide this tip">${ic('x')}</button></div>`;
 dock.innerHTML=`<button class="bigb raid" id="go-raid" data-tab="raid" aria-label="Raid, ${uiN(n,'crew')} ready">${ic('raid')}<b>Raid</b><em class="num${n?'':' off'}">${ic('crew')}${n}</em></button>
 ${SEL?nearDock()+selDock(SEL,c):chip}
 <button class="bigb build" id="go-build" data-tab="build" aria-label="Build${af?`, ${af} things you can afford`:''}">${ic('build')}<b>Build</b>${af?`<em class="num">${af>99?'99+':af}</em>`:''}</button>`;padSync()}
const uiPurse=()=>`<div class="purse"><button class="rsc" data-info="cur:cr" aria-label="${fmt(credits())} gold. How to earn more"><b>${fmt(credits())}</b>${CR}</button><button class="rsc" data-info="cur:iv" aria-label="${uiN(intel(),'rune')}. How to earn more"><b>${fmt(intel())}</b>${IN}</button></div>`;

// the other things under your thumb, one tap to swap
function nearDock(){if(ROW||!NEAR.includes(SEL))return '';const L=NEAR.map((o,i)=>({o,i})).filter(q=>q.o!==SEL&&G.b.includes(q.o));
 return L.length?`<div class="near glass" role="group" aria-label="Also under your thumb"><small>Or this?</small>${L.map(({o,i})=>`<button data-near="${i}" aria-label="${esc(B[o.t].n)}, level ${o.l}">${bPic(o.t,o.l)}</button>`).join('')}</div>`:''}
// a building you tapped: two to five round buttons, bottom centre
function selDock(o,c){const t=B[o.t],a=[];
 if(ROW){const r=rowCost(ROW);a.push(actBtn('data-act="rowup"','up','Upgrade row',r.up?{cost:r.cost,poor:r.can<r.up,cls:'gold'}:{off:r.capped?`Upgrade your Hall to ${uiNeed(r.lv,'wall')} first.`:'This row is at max level.',tag:r.capped?`${ic('lock')}Hall ${uiNeed(r.lv,'wall')}`:'Max'}));
  a.push(actBtn('data-act="move"','move','Move row'),actBtn('data-act="unrow"','x','Just one'));return `<div class="acts">${a.join('')}</div>`}
 const nx=upCost(o),lockd=nx!=null&&o.l>=capL(o.t);
 a.push(actBtn(`data-info="b:${o.t}"`,'info','Info'));
 if(t.cat==='life')a.push(actBtn('data-act="openlife"',t.z,'Open',{cls:'gold'}));
 else if((t.max||6)>1)a.push(nx==null?actBtn('data-act="upsheet"','tick','Max level',{cls:'ok'}):actBtn('data-act="upsheet"','up','Upgrade',lockd?{tag:`${ic('lock')}Hall ${uiNeed(o.l,o.t)}`}:{cost:nx,poor:c<nx,cls:'gold'}));
 if(o.t==='wall')a.push(actBtn('data-act="row"','row','Select row'));
 if(o.t==='barracks'||o.t==='yard')a.push(actBtn('data-tab="army"','crew',o.t==='yard'?'Warriors':'Train'));
 a.push(actBtn('data-act="move"','move','Move'));
 return `<div class="acts">${a.join('')}</div>`}
// the Hall level that lets a level-l building go one higher
const uiNeed=(l,t)=>t==='barracks'?l+1:LVCAP.findIndex(x=>x>l)+1;

function shopDock(c){const list=Object.keys(B).filter(t=>t!=='th'&&B[t].cat===CAT),k=1-power().disc/100,rank=t=>limOf(t)?count(t)>=limOf(t)?1:0:2;list.sort((a,b)=>rank(a)-rank(b)||unlockAt(a)-unlockAt(b));
 const can=q=>Object.keys(B).filter(t=>t!=='th'&&B[t].cat===q&&uiNew(t)).length;
 return `<section class="shop" aria-label="Build"><header><div class="seg tabs" role="tablist">${CATS.map(([q,n])=>`<button data-cat="${q}" role="tab" aria-selected="${CAT===q}">${n}${can(q)?'<i class="pip"></i>':''}</button>`).join('')}</div><button class="x" data-tab="base" aria-label="Close">${ic('x')}</button></header>
 <div class="strip" data-scroll="shop-${CAT}">${list.map(t=>{const n=count(t),lim=limOf(t),cs=Math.max(1,Math.round(B[t].cost[0]*k)),locked=lim===0,full=!locked&&n>=lim,poor=!locked&&!full&&c<cs,more=B[t].lim.findIndex(x=>x>lim)+1;
  return `<button class="bcard${locked?' is-lock':full?' is-full':poor?' is-poor':''}" data-buy="${t}" ${locked||full||poor?'disabled':''}><span class="own">${locked?'':`${n}/${lim}`}</span>${uiNew(t)?'<span class="nw">New</span>':''}${bPic(t,full||locked?1:1)}<b>${esc(B[t].n)}</b><small>${esc(uiWhy(t))}</small><span class="pr">${locked?`${ic('lock')}Hall ${unlockAt(t)}`:full?(more?`More at Hall ${more}`:`${ic('tick')}All built`):uiCost(cs,'cr',poor)}</span></button>`}).join('')}</div></section>`}
// one line on what a building is for (the first sentence of its write-up, or its perk)
function uiWhy(t){const S={cannon:'Heavy, ground only',tower:'Long range, hits flyers',mortar:'Hits whole groups',kennel:'Lets out 3 wolves',flak:'Only hits flyers, hard',hose:'Blows raiders back',coil:'Hidden, zaps up close',gat:'A stream of fire',wall:'Drag to lay a row',mine:'Hidden, bursts',spikes:'Slows and hurts',oil:'Hidden, raiders slip',barracks:'Unlocks warriors',yard:'More crew space',vault:'More raid loot',flats:'More villagers',flag:'+1% warrior damage',gargoyle:'+1% warrior health',statue:'+1 rune each win',garage:'+8% warrior speed',helipad:'+4 seconds a raid',tree:'Green all year',lamp:'Lights the village',bench:'A place to sit',fountain:'Running water',truck:'Best roast around',board:'Your name in stone',court:'Winner stays on'};return S[t]||B[t].d.split('.')[0]}

// placing or moving: what it is, then a big cross and a big tick
function padDock(){const p=PAD,s=PSTROKE;
 if(p.mode==='paint'){const t=B[p.t],n=count(p.t),lim=limOf(p.t),live=s?s.cells.length:0;
  return `<div class="padbar"><button class="rnd" data-act="undo" aria-label="Undo" ${typeof undoLabel==='function'&&p.n?'':'disabled title="Nothing to undo yet."'}>${ic('undo')}</button><div class="pinfo glass"><b>${live?`${uiN(live,t.n.toLowerCase())}`:`Drag to lay ${p.t==='wall'?'a row':plur(t.n.toLowerCase())}`}</b><span>${live?uiCost(s.cost,'cr'):p.n?`${p.n} laid for ${CR}${fmt(p.cost)}`:`${CR}${fmt(buyCost(p.t))} each`} · ${n+live} of ${lim}</span></div><button class="rnd ok wide" data-act="padno">${ic('tick')}<b>Done</b></button></div>`}
 const g=p.gh,one=g.items[0],t=B[one.t],n=p.mode==='move'?p.list.length:1;
 return `<div class="padbar"><button class="rnd no" data-act="padno" aria-label="${p.n?'Done':'Cancel'}">${ic('x')}</button><div class="pinfo glass"><b>${p.mode==='move'?n>1?`Move ${n} walls`:`Move ${esc(t.n)}`:esc(t.n)}</b><span>${p.mode==='move'?'Drag it into place. Moving is free.':`${uiCost(buyCost(p.t),'cr')} · ${count(p.t)} of ${limOf(p.t)} built`}</span></div>${p.mode==='move'&&n>1?`<button class="rnd" data-act="padturn" aria-label="Turn the row">${ic('turn')}</button>`:''}<button class="rnd ok" id="go-ok" data-act="padok" aria-label="${p.mode==='move'?'Put it here':'Build it here'}">${ic('tick')}</button></div>`}

// ---- layout editor ----
function edTop(){const E=EDIT;return `<div class="edbar"><button class="btn g" data-act="ecancel">Cancel</button><div class="grp"><button class="sq" data-act="eundo" aria-label="Undo" ${E.hi>0?'':'disabled title="Nothing to undo."'}>${ic('undo')}</button><button class="sq" data-act="eredo" aria-label="Redo" ${E.hi<E.hist.length-1?'':'disabled title="Nothing to redo."'}>${ic('redo')}</button><button class="sq tx" data-act="emulti" aria-pressed="${E.multi}">${ic('box')}<span>Select many</span></button><button class="sq tx" data-act="eclear" ${G.b.length?'':'disabled title="The village is already clear."'}>${ic('tray')}<span>Clear all</span></button></div><button class="btn" data-act="esave">Save</button></div>`}
function edDock(){const E=EDIT,tr=edTray(),by={};tr.forEach(o=>by[o.t]=(by[o.t]||0)+1);
 if(tr.length)return `<div class="traybar glass"><div class="tray-h"><b>${uiN(tr.length,'building')} to place</b><span>${E.arm?uiS(E.arm)===.5?`Drag on the ground to lay ${esc(plur(B[E.arm].n.toLowerCase()))}`:`Tap or drag on the ground to place ${esc(B[E.arm].n)}`:'Pick one, then tap the ground'}</span><button class="btn g" data-act="eauto">Place the rest</button></div><div class="strip" data-scroll="tray">${Object.keys(by).sort((a,b)=>uiS(b)-uiS(a)).map(t=>`<button class="tcard" data-arm="${t}" aria-pressed="${E.arm===t}">${bPic(t,edTrayTop(t).l)}<em class="cnt">${by[t]}</em><b>${esc(B[t].n)}</b></button>`).join('')}</div></div>`;
 const n=E.sel.size,one=n===1?[...E.sel][0]:null;
 if(n)return `<div class="acts">${one&&one.t==='wall'?actBtn('data-act="erow"','row','Select row'):''}${actBtn('data-act="eturn"','turn','Turn',n>1?{}:{off:'Select more than one to turn them.'})}${actBtn('data-act="etray"','tray',n>1?`Pick up ${n}`:'Pick up')}${actBtn('data-act="enone"','x','Deselect')}</div>`;
 return `<div class="hintbar glass">${E.multi?'Tap buildings, or drag a box around them, then drag them together.':'Drag a building to move it. Drag empty ground to look around.'}</div>`}

// ---- screens ----
const closeBtn=a=>`<button class="x" data-act="${a||'close'}" aria-label="Close">${ic('x')}</button>`;
// full = the big screens; without it, a small pop-up
const uiSheet=o=>`<div class="modal${o.full?' full':''}" ${o.close==='home'?'':'data-act="close"'}><section class="glass panel ${o.cls||''}" role="dialog" aria-label="${esc(o.t)}"><header class="hd">${o.pic||''}<div class="hd-t"><h2>${esc(o.t)}</h2>${o.s?`<p>${o.s}</p>`:''}</div>${o.r||''}${closeBtn(o.close)}</header>${o.b}</section></div>`;
const uiSplit=(k,side,foot,main)=>`<div class="split"><div class="main" data-scroll="${k}-main">${main}</div><aside class="side"><div class="side-s" data-scroll="${k}-side">${side}</div><div class="side-f">${foot}</div></aside></div>`;
const uiFact=(n,v,cls)=>`<li class="${cls||''}"><span>${n}</span><b>${v}</b></li>`;
const uiPays=(cr,iv,tr,l,cu)=>`<div class="pays">${l?`<em>${l}</em>`:''}<span>${CR}<b ${cu?`data-cu="${cr}"`:''}>${fmt(cr)}</b></span><span>${IN}<b ${cu?`data-cu="${iv}"`:''}>${fmt(iv)}</b></span>${tr!=null?`<span>${ic('cup')}<b>${tr>0?'+':''}${tr}</b></span>`:''}</div>`;
const uiHard=tl=>{const d=tl-thL();return d<=-2?['Easy, pays less','']:d===-1?['Below your level','']:d===0?['Your level','']:d===1?['Tough','warn']:['Very tough','bad']};
// a value now, a value next, and how far along the whole ladder it is
const uiStat=(icon,n,a,b,max)=>`<li class="st"><span>${ic(icon)}${n}</span><b>${a}${b!=null?` <i>${b}</i>`:''}</b>${max?`<span class="bar2"><i style="width:${Math.min(100,max[1]/max[2]*100).toFixed(1)}%"></i><u style="width:${Math.min(100,max[0]/max[2]*100).toFixed(1)}%"></u></span>`:''}</li>`;
function uiStats(t,l,next){const d=B[t],R=Math.round,o=[],num=(arr,v)=>[arr[l-1],next?arr[l]:arr[l-1],arr[(d.max||6)-1]],row=(icon,n,arr,f)=>{f=f||(x=>fmt(x));o.push(uiStat(icon,n,f(arr[l-1]),next&&arr[l]!=null?`+${fmt(R(arr[l])-R(arr[l-1]))}`:null,num(arr)))};
 if(d.tgt||t==='wall')row('heart','Health',d.hp);
 if(d.dmg&&!d.walk){row('hit',t==='kennel'?'Damage a bite':'Damage a shot',d.dmg,x=>fmt(R(x)))}
 if(d.rng&&!d.walk)o.push(uiStat('range','Range',`${Math.round(d.rng*2)} tiles`));
 if(d.dogs)o.push(uiStat('crew','Wolves',d.dogs));
 if(t==='vault')o.push(uiStat('star','First win each day',`+${l} gold`,next?'+1':null,[l,next?l+1:l,6]));
 if(t==='vault')o.push(uiStat('vault','Raid loot',`+${R(d.loot[l-1]*100)}%`,next?`+${R((d.loot[l]-d.loot[l-1])*100)}%`:null,[d.loot[l-1],next?d.loot[l]:d.loot[l-1],d.loot[5]]));
 if(t==='yard')o.push(uiStat('crew','Crew space',d.space[l-1],next?`+${d.space[l]-d.space[l-1]}`:null,[d.space[l-1],next?d.space[l]:d.space[l-1],d.space[5]]));
 if(t==='flats')o.push(uiStat('people','Villagers',d.res[l-1],next?`+${d.res[l]-d.res[l-1]}`:null,[d.res[l-1],next?d.res[l]:d.res[l-1],d.res[5]]));
 if(t==='barracks')o.push(uiStat('forge','Warriors train to',`level ${Math.min(TMAX,l)}`,next&&l<TMAX?`+1`:null));
 return o.join('')}

// ---- raid: pick a target on the left, scout it and attack on the right ----
let RIVN=0,RCACHE={};
const uiEnemy=i=>RCACHE[i]||(RCACHE[i]=enemy(i));
const uiTip=e=>e.rival||typeof STORY_TIP==='undefined'?'':STORY_TIP[e.id]||'';
// what's guarding a base, as small pictures (hidden things stay hidden)
function uiGuard(b){const n={};b.forEach(o=>{if(DEFS.includes(o.t)&&!B[o.t].hid)n[o.t]=(n[o.t]||0)+1});return `<div class="guard" aria-label="Defences">${Object.keys(n).sort((a,c)=>n[c]-n[a]).slice(0,7).map(t=>`<span title="${esc(uiN(n[t],B[t].n))}">${bPic(t,3)}<b>${n[t]}</b></span>`).join('')}</div>`}
function raidSide(e){const left=raidsLeft(),p=power(),lp=lootPreview(e),h=uiHard(e.tl),s=e.rival?0:(G.best[e.id]||0),open=e.rival||storyOpen(e.id),done=!e.rival&&s>=3,kitOk=intel()>=KIT,kit=KIT_ON&&kitOk,tip=uiTip(e);
 const why=open?'':!chapterOpen(chOf(e.id))?`Earn ${CH_GATE} stars in chapter ${chOf(e.id)} first.`:`Get 1 star on level ${e.id} first.`;
 const side=`<div class="scv">${sPic(e.rival?'r'+e.rival.uid+e.name+e.tl+e.b.length:'l'+e.id,e.b,e.tl,'',{enemy:1})}<div class="scv-t"><small>${e.rival?(e.rival.bot?'Practice rival':'Rival'):'Level '+(e.id+1)} · Hall ${e.tl}</small><h3>${esc(e.name)}</h3></div><em class="hard ${h[1]}">${h[0]}</em>${e.rival?'':starRow(s)}</div>
  ${uiGuard(e.b)}
  ${done?'<p class="hint">Cleared with 3 stars. Raiding it again pays nothing.</p>':uiPays(lp.cr,lp.iv,e.rival?trophyDelta(3,G.tr,e.rival.tr):null,s?'Still to win':'Win up to')}
  ${e.rival?`<p class="hint">Win and gain ${trophyDelta(1,G.tr,e.rival.tr)} to ${trophyDelta(3,G.tr,e.rival.tr)} trophies. Lose and drop ${-trophyDelta(0,G.tr,e.rival.tr)}.</p>`:tip?`<p class="hint tipl">${ic('eye')}${esc(tip)}</p>`:''}
  ${!e.rival&&open&&!done&&e.tl>thL()?`<p class="hint">Built for Hall ${e.tl}. Yours is ${thL()}, so 3 stars will be hard until you upgrade.</p>`:''}
  <button class="line pw" data-tab="power">${ic('power')}<span>Crew strength</span><b>${powPct(p)}%</b>${ic('back','fwd')}</button>`;
 const foot=!open?`<button class="btn wide" disabled title="${esc(why)}">${ic('lock')}Locked</button><p class="cap">${esc(why)}</p>`
  :left?`<div class="go2">${done?'':`<button class="kitb" data-act="kit" aria-pressed="${kit}" aria-label="War paint: 10% stronger this raid, ${uiN(KIT,'rune')}" ${kitOk||KIT_ON?'':'disabled title="Not enough runes for war paint."'}><b>${ic(kit?'tick':'power')}Paint +10%</b>${uiCost(KIT,'iv',!kitOk)}</button>`}<button class="btn wide red" data-raid="${e.id}">${ic('raid')}Attack<small>uses 1 crew</small></button></div>`
  :raidsMax()<4?`<button class="btn wide" data-act="exit">Earn a crew</button><p class="cap">${esc(lifePrompt())}</p>`:`<button class="btn wide" data-raid="${e.id}" disabled title="All 4 crews are used today. Back tomorrow.">No crews left</button><p class="cap">New crews tomorrow.</p>`;
 return [side,foot]}
// the story as one long road of numbered pins
const PINX=84,PINC=36,pinX=i=>70+i*PINX+chOf(i)*PINC,pinY=i=>50+[14,-10,-17,2,16,8,-13,-15,5,17][i%10];
const CHTAB=['Coast','Pines','Hills','Frozen','Valhalla']; // CHAPTERS, short enough for the tabs
function storyMain(sel){const nl=nextLevel(),W0=pinX(STORY_N-1)+80;let far=0;for(let i=0;i<STORY_N;i++)if(storyOpen(i))far=i;
 const line=n=>{let d=`M${pinX(0)} ${pinY(0)}`;for(let i=1;i<=n;i++){const x0=pinX(i-1),x1=pinX(i),m=(x0+x1)/2;d+=` C${m} ${pinY(i-1)} ${m} ${pinY(i)} ${x1} ${pinY(i)}`}return d};
 const c=chOf(sel);
 return `<div class="seg chs" role="tablist">${CHAPTERS.map((n,i)=>`<button data-ch="${i}" role="tab" aria-selected="${i===c}" aria-label="Chapter ${i+1}, ${esc(n)}">${chapterOpen(i)?'':ic('lock')}<span>${CHTAB[i]}</span></button>`).join('')}</div>
 <div class="path" data-scroll="path"><div class="path-in" style="width:${W0}px">${CHAPTERS.map((n,k)=>{const x=pinX(k*CH)-60,w=CH*PINX+PINC,st=chStars(k),ok=chapterOpen(k);return `<section class="land l${k}${ok?'':' off'}" style="left:${x}px;width:${w}px"><h3>${k+1}. ${esc(n)}</h3><p>${ok?`${ic('star','on')}${st} of ${CH*3}${k<CHAPTERS.length-1&&st<CH_GATE?` · ${CH_GATE-st} more to open ${esc(CHAPTERS[k+1])}`:''}`:`${ic('lock')}Opens with ${CH_GATE} stars in ${esc(CHAPTERS[k-1])}. You have ${chStars(k-1)}.`}</p></section>`}).join('')}
 <svg class="road" width="${W0}" height="100" viewBox="0 0 ${W0} 100" preserveAspectRatio="none" aria-hidden="true"><path class="r0" d="${line(STORY_N-1)}"/><path class="r1" d="${line(far)}"/></svg>
 ${[...Array(STORY_N)].map((_,i)=>{const o=storyOpen(i),s=G.best[i]||0,boss=i%CH===CH-1;return `<button class="pin${i===nl?' nx':''}${o?'':' is-lock'}${s>=3?' done':''}${boss?' boss':''}" style="left:${pinX(i)}px;top:${pinY(i)}%" data-lv="${i}" aria-pressed="${i===sel}" aria-label="Level ${i+1}, ${esc(NAMES[i])}${o?`, ${s} of 3 stars`:', locked'}"><b>${i+1}</b>${o?s?starRow(s,'sm'):'':ic('lock')}${i===nl&&i!==sel?'<em>Next</em>':''}</button>`}).join('')}</div></div>`}
function uiFindRivals(){RIVN++;const real=rivals().real;if(real){const a=rivals();RIV=a;toast('These are the closest rivals to your level right now.');return}
 const m=thL(),used=new Set();RIV=[0,1,2].map(k=>{const tl=Math.max(1,Math.min(MAXM,m-1+k)),sd=(Date.now()%9e5)+RIVN*317+k*1013;let q=(sd+k*3)%BOTS.length;while(used.has(q))q=(q+1)%BOTS.length;used.add(q);const e=genBase(sd,tl,.7,BOTS[q],200+k);return {tl,id:200+k,name:e.name,b:e.b,rival:{uid:'bot'+sd,tr:Math.max(0,G.tr+(k-1)*60+(sd%41)-20),bot:1}}});RIV.real=false}
function rivalMain(sel){const lg=leagueOf(G.tr),a=LEAGUES[lg.i][0];
 return `<div class="lge"><span class="shield cup">${ic('cup')}</span><div><b>${esc(lg.n)} league</b><span>${lg.next?`${fmt(lg.next[0]-G.tr)} more trophies to ${esc(lg.next[1])}`:'The top league'}</span>${uiMeter(lg.next?(G.tr-a)/(lg.next[0]-a):1)}</div><strong>${ic('cup')}${fmt(G.tr)}</strong></div>
 <div class="rvs">${RIV.map((e,i)=>`<button class="rvc" data-rv="${i}" aria-pressed="${i===sel}">${sPic('r'+e.rival.uid+e.name+e.tl+e.b.length,e.b,e.tl,'',{enemy:1})}<b>${esc(e.name)}</b><span>Hall ${e.tl}</span><span class="wl"><i class="up">+${trophyDelta(3,G.tr,e.rival.tr)}</i><i class="dn">${trophyDelta(0,G.tr,e.rival.tr)}</i>${ic('cup')}</span></button>`).join('')}</div>
 <div class="rvf"><p class="hint">${RIV.real?'Real players near your level. They lose nothing when you raid them.':'Practice rivals for now. Your mates show up here once they join.'}</p><button class="btn g" data-act="reriv">${ic('swap')}Find others</button></div>`}
function raidScreen(){const rv=RTAB==='rival';let e,main;
 if(rv){if(!RIV)RIV=rivals();const i=Math.min(RSEL,RIV.length-1);e=RIV[i];main=rivalMain(i)}
 else{const nl=nextLevel(),i=LSEL!=null?LSEL:nl<0?STORY_N-1:nl;e=uiEnemy(i);main=storyMain(i)}
 const [side,foot]=raidSide(e);
 return uiSheet({full:1,t:'Raid',cls:'s-raid '+(rv?'rv':'story'),r:`<div class="seg" role="tablist"><button data-rtab="story" role="tab" aria-selected="${!rv}">Story</button><button data-rtab="rival" role="tab" aria-selected="${rv}">Rivals</button></div>${uiWallet('crew')}`,b:uiSplit('raid-'+RTAB,side,foot,main)})}

// ---- raiders ----
let TLOOK=0; // a level being previewed, 0 = the real one
const tPicL=(k,l,cls)=>`<span class="pic ${cls||''}" data-pic="t|${k}|${l}"></span>`;
// held back by the War Lodge: offer the upgrade that fixes it (the Hall first, if that's what's holding the War Lodge back), not a trip to the building
function armNext(need){const a=armL(),m=a>=capL('barracks'),t=m?'th':'barracks',o=G.b.find(q=>q.t===t);
 return `<button class="btn wide" data-act="gotoup" data-b="${t}">Upgrade ${m?'Hall':'War Lodge'} to ${(o?o.l:a)+1} ${o?uiCost(upCost(o),'cr'):''}</button><p class="cap">${need}${m?` The next one needs Hall ${thL()+1} first.`:''}</p>`}
function armyScreen(){const al=armL(),iv=intel(),can=trainable(),k=TSEL||can[0]||saveFor()||Object.keys(T).find(tOpen),t=T[k],lv=tLv(k),open=tOpen(k),look=TLOOK||lv,s=tStat(k,lv),up=open&&lv<TMAX,n=up?tStat(k,lv+1):null,c=up?t.up[lv-1]:0,capd=up&&lv>=tCap(),poor=up&&!capd&&iv<c;
 const mx=tStat(k,TMAX),row=(icon,nm,q)=>uiStat(icon,nm,fmt(s[q]),n?`+${fmt(Math.round(n[q]*10)/10-Math.round(s[q]*10)/10)}`:null,[s[q],n?n[q]:s[q],mx[q]]);
 const side=`<div class="hero">${tPicL(k,open?look:1,'xl'+(open?'':' dark'))}<div class="hero-t"><h3>${esc(t.n)}</h3>${open?`<em>Level ${lv}</em>`:`<em class="ec-lv">${ic('lock')}War Lodge ${t.unlock}</em>`}${t.q?`<q>${esc(t.q.replace(/^["“]|["”]$/g,''))}</q>`:''}</div></div>${open?`<div class="lvs" role="group" aria-label="See each level">${[1,2,3,4,5].map(l=>`<button data-look="${l}" aria-pressed="${l===look}" class="${l<=lv?'on':''}" aria-label="Level ${l}">${l}</button>`).join('')}</div>`:''}
  <p class="role">${esc(t.role)}</p>
  <ul class="facts">${row('heart','Health','hp')}${t.heal?row('kit','Heals a second','heal'):row('hit','Damage a hit','dmg')}${uiFact(ic('crew')+'Crew space',t.hero?'None, 1 per raid':t.sp)}${uiFact(ic('shield')+(t.hero?'Tip':'Weak to'),esc(t.counter),'txt')}</ul>`;
 const foot=!open?`${armNext(`Unlocks at War Lodge ${t.unlock}. Yours is ${al}.`)}`
  :!up?`<span class="tag ok wide">${ic('tick')}Max level</span>${Object.keys(T).every(q=>tLv(q)>=TMAX)?'<p class="cap">Every warrior is fully trained. Spend spare runes on war paint before a raid.</p>':''}`:capd?`${armNext(`Training to level ${lv+1} needs War Lodge ${lv+1}. Yours is ${al}.`)}`
  :`<button class="btn wide" data-tup="${k}" ${poor?'disabled':''}>Train to level ${lv+1} ${uiCost(c,'iv')}</button>${poor?`<div style="margin-top:8px">${uiMeter(iv/c)}</div><p class="cap">${fmt(iv)} of ${fmt(c)} runes. Raids and goals earn more.</p>`:''}`;
 return uiSheet({full:1,t:'Warriors',s:`<span class="opt">War Lodge ${al} · </span>${armySize()} crew space`,r:`<button class="x flat" data-info="army" aria-label="How training works">${ic('help')}</button>`+uiWallet('iv'),b:uiSplit('army',side,foot,`<div class="roster">${Object.keys(T).map(q=>{const o=tOpen(q),l=tLv(q);return `<button class="hc${o?'':' is-lock'}" data-sel="${q}" aria-pressed="${q===k}">${tPic(q)}<b>${uiShort(q)}</b>${o?`<small>Level ${l}</small>`:`<small>${ic('lock')}War Lodge ${T[q].unlock}</small>`}${can.includes(q)?`<em class="upb" aria-label="Can train">${ic('up')}</em>`:''}</button>`}).join('')}</div>`)})}

// ---- upgrade panel ----
let WPICK='one'; // barricades: this one, its row, or as many as you can afford
function manorGains(m){const out=[];Object.keys(B).forEach(t=>{if(t==='th'||B[t].cat==='life')return;const a=limOf(t,m),b=limOf(t,m+1);if(b>a)out.push({t,n:b-a,nw:!a})});return out.sort((a,b)=>b.nw-a.nw||(B[a.t].cat==='deco')-(B[b.t].cat==='deco'))}
const wallSet=o=>WPICK==='row'?wallRow(o):WPICK==='all'?wallAll():[o];
function upScreen(){const o=SEL;if(!o)return '';const t=B[o.t],l=o.l,nx=upCost(o),cap=nx!=null&&l>=capL(o.t),c=credits(),isM=o.t==='th';if(nx==null&&!t.max&&o.t!=='wall'&&t.cat==='deco')return '';
 let cost=nx,poor=nx!=null&&c<nx,cta=`Upgrade`,extra='',lockN=cap?uiNeed(l,o.t):0,pickd=null;
 if(o.t==='wall'){const row=wallRow(o),all=wallAll();pickd=rowCost(wallSet(o));cost=pickd.cost;poor=pickd.can<1;const S=[['one','This one',1],['row','This row',row.length],['all','All',all.length]];
  extra=`<div class="seg wide" role="group">${S.map(([k,n,q])=>`<button data-wp="${k}" aria-pressed="${WPICK===k}">${n}<small>${q}</small></button>`).join('')}</div>`;
  if(WPICK!=='one'){lockN=pickd.up?0:pickd.capped?uiNeed(pickd.lv,'wall'):0;if(pickd.up&&pickd.can<pickd.up&&pickd.can){cta=`Upgrade ${pickd.can} of ${pickd.up}`;cost=null}else cta=`Upgrade ${pickd.up}`}}
 const done=o.t==='wall'?!pickd.up&&!pickd.capped:nx==null,next=nx!=null;
 const pics=`<div class="ba"><figure>${bPic(o.t,l,'xl')}<figcaption>Level ${l}</figcaption></figure>${next?`${ic('back','fwd big')}<figure class="to">${bPic(o.t,l+1,'xl')}<figcaption>Level ${l+1}</figcaption></figure>`:''}</div>`;
 const stats=`<ul class="facts">${uiStats(o.t,l,next)}</ul>`;let body;
 if(isM&&next){const g=manorGains(l),lo=LVCAP[l]>LVCAP[l-1],p0=plotOf(l),p1=plotOf(l+1),grow=Math.round((p1.n*p1.n/(p0.n*p0.n)-1)*100);
  body=`<div class="cols"><div class="col">${pics}<div class="land-h">${ic('grid')}<b>Opens new land</b><span>+${grow}% room to build</span></div><div class="ba maps">${sPic('mA'+l+G.b.length,G.b,l,'',{w:200,h:112,frame:l+1})}${ic('back','fwd')}${sPic('mB'+l+G.b.length,G.b,l+1,'',{w:200,h:112,frame:l+1,land:l})}</div></div>
   <div class="col"><div class="lbl">Hall ${l+1} unlocks</div><div class="unl">${lo?`<span class="ub"><i>${ic('up')}</i><b>Level ${LVCAP[l]}</b><small>upgrades</small></span>`:''}<span class="ub">${bPic('barracks',Math.min(10,l+1))}<b>War Lodge ${l+1}</b><small>${esc(Object.keys(T).filter(k=>T[k].unlock===l+1).map(k=>T[k].n).join(', ')||'level')}</small></span>${g.map(x=>`<span class="ub${x.nw?' nw':''}">${bPic(x.t,1)}<b>${esc(B[x.t].n)}</b><small>${x.nw?'New':'+'+x.n}</small></span>`).join('')}</div></div></div>`}
 else{const nu=o.t==='barracks'&&next?Object.keys(T).filter(k=>T[k].unlock===l+1):[];
  body=`<div class="cols even"><div class="col">${pics}${extra}</div><div class="col">${stats}${nu.length?`<div class="lbl">Unlocks</div><div class="unl two">${nu.map(k=>`<span class="ub nw">${tPicL(k,1)}<b>${uiShort(k)}</b><small>${esc((T[k].q||'New warrior').replace(/^["“]|["”]$/g,''))}</small></span>`).join('')}</div>`:`<p class="hint">${esc(t.d)}</p>`}</div></div>`}
 const foot=done?`<span class="tag ok wide">${ic('tick')}Max level</span>`:lockN?`<p class="cap">${ic('lock')}Level ${l+1} needs Hall ${lockN}. Yours is ${thL()}.</p><button class="btn" data-act="gotoup" data-b="th">Upgrade Hall</button>`
  :`<p class="cap">${poor?`You have ${fmt(c)} gold. ${cost?`${fmt(cost-c)} more to go: `:''}earn them with real-life XP and raids.`:'Done straight away. No waiting.'}</p><button class="btn" id="go-up" data-act="up" ${poor?'disabled':''}>${cta}${cost!=null?' '+uiCost(cost,'cr'):''}</button>`;
 return uiSheet({t:done?t.n:`Upgrade ${t.n}`,cls:'pop up'+(isM?' wide':''),r:uiWallet('cr'),b:`<div class="solo" data-scroll="up">${body}</div><footer class="ft end">${foot}</footer>`})}
// a new Hall level is the big moment: say what opened
function grewScreen(){const m=thL(),g=manorGains(m-1);return uiSheet({t:`Hall level ${m}`,s:'New land is open and there\'s more to build.',cls:'pop grew',b:`<div class="solo"><div class="ba">${bPic('th',m,'xl')}${sPic('mC'+m+G.b.length,G.b,m,'',{w:260,h:146,land:m-1,frame:m})}</div><div class="unl row">${g.slice(0,6).map(x=>`<span class="ub${x.nw?' nw':''}">${bPic(x.t,1)}<b>${esc(B[x.t].n)}</b><small>${x.nw?'New':'+'+x.n}</small></span>`).join('')}</div></div><footer class="ft"><button class="btn g" data-act="close">Look around</button><button class="btn" data-cat="${g[0]?B[g[0].t].cat==='life'?'def':B[g[0].t].cat:'def'}">Build</button></footer>`})}

// ---- landmarks: built by real life ----
function lifeScreen(){const o=SEL;if(!o||!B[o.t].z)return '';const t=B[o.t],z=t.z,L=life(),on=L.on.includes(z),p=power(),pw=p.z[z]||0,lv=lifeLv(o.t),need=lv>=6?null:lv*4,xp=zoneXP(L)[z]||0,more=need==null?0:Math.max(0,Math.ceil((40*need*need-xp)*(on?5/L.on.length:1)));
 const W={forge:'Log your training.',lab:'Log what you eat.',dojo:'Keep your daily standards.',vault:'Look after your money.',sanctum:'Take time to think, read or reflect.'};
 return uiSheet({t:t.n,s:`Level ${lv} · built by your real life`,pic:bPic(o.t,Math.max(1,o.l)),cls:'pop up',b:`<div class="solo"><p>${esc(t.d)}</p><div class="ba">${bPic(o.t,lv,'xl')}${lv<6?ic('back','fwd big')+bPic(o.t,lv+1,'xl to'):''}</div>
  <div class="zline">${ic(z)}<div><b>${on?`${ZONES[z].n} power ${pw}`:'Powered by the zones you use'}</b>${uiMeter(need?(pw-(lv-1)*4)/4:1)}<span>${need?`About ${fmt(more)} more XP ${on?`from ${ZONES[z].a}`:'in your zones'} takes it to level ${lv+1}.`:'As grand as it gets.'}</span></div></div>
  <ul class="facts">${uiFact(ic('up')+'What raises it',W[z],'txt')}${uiFact(ic('power')+'What it gives you',esc(ZONES[z].p.charAt(0).toUpperCase()+ZONES[z].p.slice(1)),'txt')}</ul></div><footer class="ft"><button class="btn g" data-act="close">Close</button><button class="btn" data-zone="${on?z:'hq'}">${on?`Open ${esc(ZONES[z].n)}`:'Open Today'}</button></footer>`})}

// ---- layouts ----
const UI_STYLES=[['boxes','Compartments','Rooms that share walls. Raiders have to break in more than once.'],['ring','Ring','One strong wall around the things that matter.'],['fort','Fortress','A tight core, with everything else outside.']];
let LAYK='now',LSEED=7;
const layList=(s,by)=>{const out=[];const m={};s.b.forEach(q=>(m[q[0]]=m[q[0]]||[]).push(q));G.b.slice().sort((a,b)=>b.l-a.l).forEach(o=>{const q=(m[o.t]||[]).shift();if(q)out.push({t:o.t,l:o.l,x:q[1],y:q[2]})});return out};
function layoutsScreen(){const M=thL(),slots=G.lay||[null,null,null],sty=UI_STYLES.find(s=>s[0]===LAYK),si=/^s\d$/.test(LAYK)?+LAYK[1]:-1,sl=si>=0?slots[si]:null;
 let list=G.b,nm='Your village now',txt='Move things yourself, or pick a style and see it here first.';
 if(sty){list=(typeof safeArrange==='function'?safeArrange:arrange)(G.b,M,sty[0],LSEED);nm=sty[1];txt=sty[2]}else if(si>=0){nm=sl?sl.n||`Slot ${si+1}`:`Slot ${si+1} is empty`;list=sl?layList(sl):[];txt=sl?'Your saved layout. Anything you\'ve built since goes in a free spot.':'Save how your village looks now, then come back to it any time.'}
 const hash=list.reduce((a,o)=>(a*31+o.x*2+o.y*88+o.l*7+o.t.length)|0,M),card=(k,n,s,icon)=>`<button class="lyc" data-lay="${k}" aria-pressed="${LAYK===k}">${ic(icon)}<span><b>${esc(n)}</b><small>${esc(s)}</small></span></button>`;
 const main=list.length?sPic('y'+LAYK+hash,list,M,'fill',{w:520,h:290,lift:34}):`<div class="empty">${ic('save')}<p>Nothing saved here yet.</p></div>`;
 const side=`${card('now','Your village now','Edit it by hand','home')}<div class="lbl">One-tap styles</div>${UI_STYLES.map(s=>card(s[0],s[1],s[0]==='boxes'?'Rooms and shared walls':s[0]==='ring'?'One strong wall':'A tight core','grid')).join('')}<div class="lbl">Saved</div>${[0,1,2].map(i=>card('s'+i,slots[i]?slots[i].n||`Slot ${i+1}`:`Slot ${i+1}`,slots[i]?'Saved layout':'Empty','save')).join('')}`;
 const foot=sty?`<div class="two"><button class="btn g" data-act="shuffle">${ic('swap')}Shuffle</button><button class="btn" data-act="laygo">Use this</button></div>`:si>=0?`<div class="two"><button class="btn g" data-act="laysave">${sl?'Replace':'Save here'}</button><button class="btn" data-act="laygo" ${sl?'':'disabled title="Nothing saved in this slot yet."'}>Use this</button></div>`:`<button class="btn wide" data-act="edit">${ic('move')}Edit layout</button>`;
 return uiSheet({full:1,t:'Layouts',s:'<span class="opt">Free to change, as often as you like</span>',cls:'s-lay',b:uiSplit('lay',side,foot,`<div class="lay-v">${main}<div class="lay-t"><h3>${esc(nm)}</h3><p>${esc(txt)}</p></div></div>`)})}

// ---- goals: today's rewards on the right with Claim all, every goal on the left ----
// how far along a goal is, where it can be counted
function goalProg(id){const m=id.match(/^(m|w|s|rv|tr|b|a|l|r|k|c|t|o|x)(\d+)$/);if(!m)return null;const n=+m[2],v={m:thL,w:()=>G.wins,s:starsTot,rv:()=>G.rv,tr:()=>G.trBest,b:()=>count('wall'),a:armL,l:()=>count('lamp'),r:()=>Math.max(...Object.keys(T).map(tLv)),k:()=>G.spent,c:()=>count('cannon'),t:()=>count('tower'),o:()=>count('mortar'),x:()=>count('mine')}[m[1]](),
 to=m[1]==='k'?RANKS[n-1][0]:n;return [Math.min(v,to),to]}
function goalsScreen(){const w=rewards(),r=recommend(),dd=G.deb===today(),d=G.def&&G.def.d===today()?G.def:null,done0=MS.filter(m=>G.ms[m[0]]).length;
 const day=(icon,n,s,v,done,a)=>`<${a?`button ${a}`:'div'} class="day${v?' ok':done?' got':''}">${ic(icon)}<div><b>${n}</b><span>${s}</span></div>${v?`<strong>+${v}${IN}</strong>`:done?ic('tick','good'):a?ic('back','fwd'):''}</${a?'button':'div'}>`;
 const deb=debriefVal(),dg=dayGold(),hd=hoardDay(),side=`<div class="lbl">Today</div>${day('power','Today\'s real life',dg?`${fmt(life().dayXP)} XP so far, already in your gold`:`1 gold for every ${XPC} XP you earn`,0,0).replace('</div></div>',`</div>${dg?`<strong>+${fmt(dg)}${CR}</strong>`:''}</div>`)}${day('list','Yesterday\'s effort',dd?'Collected today':deb?'For the directives you finished':'Finish directives today, collect tomorrow',w.deb,dd)}${hasMind()?day('sanctum','Mind challenge',w.mind?'Earned in the app':'Play it in the app to earn runes',w.mind):''}${day('star','First win of the day',G.fw===today()?'Collected today':hd?`Runes, plus ${fmt(hd)} gold from your hoards`:'Win new stars or beat a rival',0,G.fw===today()).replace('</div></div>',`</div>${G.fw===today()?'':`<strong>+${FIRST_WIN}${IN}</strong>`}</div>`)}${day('moon','Night raid',d?(d.stars<2?'You held them off':'They broke through'):'After your first directive each day',0,0,d?'data-tab="night"':'')}`;
 const pj=projOpen(),pc=projCost();
 const foot=w.n?`<button class="btn wide" data-act="claimall">Claim all +${fmt(w.iv)}${IN}</button><p class="cap">${uiN(w.n,'reward')} ready</p>`
  :pj?`<button class="btn wide" data-act="proj" ${credits()>=pc?'':'disabled'}>Light it ${uiCost(pc,'cr')}</button><p class="cap">Beacon ${G.proj+1}</p>`
  :r?`<button class="btn wide" data-act="goal">${r.have>=r.cost?(r.act.k==='buy'?'Build it':'Upgrade it'):'Show me'}</button><p class="cap">${esc(r.n)}</p>`:'<p class="cap">All caught up.</p>';
 const rows=MS.map(([id,n,f,v])=>{const done=!!G.ms[id],ok=!done&&f(),p=done||ok?null:goalProg(id);return {id,n,v,done,ok,p,f:p?p[0]/p[1]:0}}),open=rows.filter(x=>!x.done).sort((a,b)=>b.ok-a.ok||b.f-a.f),done=rows.filter(x=>x.done);
 const main=`${pj?`<div class="save">${ic('star')}<div><b>Light a beacon</b><span>Everything is built. Light another beacon in the hills for +${uiN(PROJ_INTEL,'rune')}. Looks only.</span>${uiMeter(credits()/pc)}</div><strong>${CR}${fmt(Math.min(Math.max(0,credits()),pc))}/${fmt(pc)}</strong></div>`:''}
 ${r?`<div class="save">${bPic(r.act.k==='th'?'th':r.act.o?r.act.o.t:r.act.t,r.act.k==='th'?thL()+1:r.act.o?r.act.o.l+1:1)}<div><small>${r.have>=r.cost?'Best next upgrade':'Best next upgrade: save for it'}</small><b>${esc(r.n)}</b><span>${esc(r.why)}</span>${uiMeter(r.have/r.cost)}</div><strong>${CR}${r.have>=r.cost?fmt(r.cost):`${fmt(Math.max(0,r.have))}/${fmt(r.cost)}`}</strong></div>`:''}
 <div class="gl">${open.map(x=>`<div class="${x.ok?'ok':''}"><div><b>${esc(x.n)}</b>${x.p?`${uiMeter(x.f)}<span>${fmt(x.p[0])} of ${fmt(x.p[1])}</span>`:x.ok?'<span>Done</span>':''}</div>${x.ok?`<button class="btn" data-claim="${x.id}">+${x.v}${IN}</button>`:`<strong>+${x.v}${IN}</strong>`}</div>`).join('')}</div>
 ${done.length?`<details class="fold"><summary>Finished goals (${done.length})${ic('back','dn')}</summary><div class="gl">${done.map(x=>`<div class="done"><div><b>${esc(x.n)}</b></div>${ic('tick','good')}</div>`).join('')}</div></details>`:''}`;
 return uiSheet({full:1,t:'Goals',s:`${done0} of ${MS.length} finished`,r:uiWallet('iv'),b:uiSplit('goals',side,foot,main)})}

// ---- profile: who you are in this village ----
function meScreen(){const rk=uiRank(),lg=leagueOf(G.tr),p=power(),L=p.L,cv=typeof cityValue==='function'?cityValue():G.spent,r0=RANKS[rk.i][0];
 const tile=(icon,n,v,a)=>`<${a?`button ${a}`:'div'} class="tile">${ic(icon)}<b>${v}</b><span>${n}</span></${a?'button':'div'}>`;
 const side=`<div class="me-h"><span class="shield xl">${thL()}</span><div><small>Hall level ${thL()}</small><h3>${esc(rk.n)}</h3></div></div>${uiMeter(rk.next?(G.spent-r0)/(rk.next[0]-r0):1)}<p class="hint">${rk.next?`Spend ${fmt(rk.next[0]-G.spent)} more gold on your village to reach ${esc(rk.next[1])}.`:'The top rank. They sing songs about you.'}</p>
 <ul class="facts">${uiFact(ic('raid')+'Raids won',`${fmt(G.wins)} of ${fmt(G.raids)}`)}${uiFact(ic('star')+'Story stars',`${starsTot()} of ${STORY_N*3}`)}${uiFact(ic('cup')+'Best trophies',fmt(G.trBest))}</ul>`;
 const main=`<div class="tiles">${tile('home','Village value',CR+fmt(cv))}${tile('people','Villagers',fmt(residents()))}${tile('power','Crew strength',powPct(p)+'%','data-tab="power"')}${tile('flame','Day streak',fmt(L.streak))}${tile('cup',esc(lg.n)+' league',fmt(G.tr),'data-tab="raid" data-go="rival"')}${tile('star','Your level',fmt(L.lv))}</div>
 <div class="lbl">Built by your real life</div><div class="lms">${LIFET.filter(t=>L.on.includes(B[t].z)||count(t)).map(t=>`<button class="lm" data-lm="${t}">${bPic(t,lifeLv(t))}<b>${esc(B[t].n.replace(/^The /,''))}</b><small>Level ${lifeLv(t)}</small></button>`).join('')}</div>`;
 return uiSheet({full:1,t:'Your village',s:'<span class="opt">Everything here was earned</span>',b:uiSplit('me',side,`<button class="btn wide" data-tab="power">${ic('power')}Crew strength</button>`,main)})}

function powerScreen(){const p=power(),L=p.L,z=p.z,lb=lootBonus(),nn=nextCrew();
 const Z={forge:[`+${Math.min(15,z.forge)}% warrior health and damage`,'+10% damage'],lab:[`+${Math.min(30,z.lab*2)}% healing`,'+10% healing, +5% health'],dojo:[`${Math.min(10,Math.floor(z.dojo/2))}% off everything you build`,'5% more off'],vault:[`+${Math.min(15,z.vault)}% raid loot`,'+10% loot'],sanctum:[`+${Math.min(4,Math.floor(z.sanctum/4))}s raid time, “${spName()}” after ${p.slamCd}s`,`“${spName()}” is ready straight away`]};
 const off=ZK2.filter(k=>!L.on.includes(k));
 const side=`<div class="pct"><strong>${powPct(p)}%</strong><span>crew strength</span></div><ul class="facts">${uiFact(ic('heart')+'Warrior health',`+${p.hp}%`)}${uiFact(ic('hit')+'Warrior damage',`+${p.dmg}%`)}${uiFact(ic('tick')+'Readiness',`${Math.round(p.ready*100)}%`,p.ready<1?'warn':'')}${uiFact(ic('vault')+'Raid loot',`+${lb}%`)}</ul>`;
 const foot=`<button class="btn wide" data-act="exit">Open Today</button><p class="cap">${esc(lifePrompt())}</p>`;
 const card=(icon,n,v,s,cls,m)=>`<div class="zc ${cls||''}">${ic(icon)}<div><b>${n}</b><span>${v}</span>${m!=null?uiMeter(m):''}<small>${s}</small></div></div>`;
 const main=`<div class="lbl">Your zones</div><div class="zs">${L.on.map(k=>card(k,esc(ZONES[k].n),Z[k][0],p.td[k]?`${ic('tick','good')}Done today: ${Z[k][1]}`:`Do it today: ${Z[k][1]}`,p.td[k]?'ok':'',z[k]/20)).join('')}</div>
 ${off.length?`<p class="hint">Zones you've turned off are covered by the ones you use, so you still get: ${off.map(k=>k==='sanctum'?`raid time and “${spName()}”`:ZONES[k].p).join(', ')}.</p>`:''}
 <div class="lbl">Showing up</div><div class="zs">${card('flame',`${L.streak}-day streak`,`+${p.stk}% health and loot`,p.sk<1?'Half strength in Light mode':'Grows for 10 days','',Math.min(1,L.streak/10))}${card('star',`Level ${L.lv}`,`+${Math.min(15,Math.floor(L.lv/2))}% damage`,'1% more every 2 levels, up to 15%')}${card('tick',`${p.act} of 7 days active`,`${Math.round(p.ready*100)}% readiness`,newbie()?'Full for your first week':'5 active days a week keeps it full','',Math.min(1,p.act/5))}${card('crew',`${raidsMax()} of 4 crews today`,`${L.cd} of ${L.ct||0} directives done`,nn?`${uiN(nn,'more directive')} for the next crew`:'All 4 crews earned','',raidsMax()/4)}</div>
 <p class="hint">All raid loot bonuses together, including your Treasure Hoards, stop at +${LOOT_CAP}%.</p>`;
 return uiSheet({full:1,t:'Crew strength',s:'<span class="opt">Real life makes your warriors stronger</span>',b:uiSplit('power',side,foot,main)})}

function howScreen(){const on=life().on,step=(n,icon,t,s)=>`<li>${ic(icon)}<b>${n}. ${t}</b><span>${s}</span></li>`,fold=(t,s)=>`<details class="fold"><summary>${t}${ic('back','dn')}</summary><p>${s}</p></details>`;
 return uiSheet({full:1,t:'How it works',s:'<span class="opt">Real life powers the village</span>',b:`<div class="solo" data-scroll="how"><ol class="steps">${step(1,'list','Do your directives','They earn gold and raid crews.')}${step(2,'build','Build','Spend gold on your village.')}${step(3,'raid','Raid','Send a crew. Win gold and runes.')}${step(4,'crew','Train','Spend runes on stronger warriors.')}</ol>
 <div class="lbl">More detail</div><div class="folds">
 ${fold('Gold',`You get 1 gold for every ${XPC} XP you earn in the app, plus raid loot. Real life is the steady part, and raids need your directives done. Treasure Hoards pay a little more with your first win each day.`)}
 ${fold('Crews','Each raid uses 1 crew. Your first directive of the day earns one. You get another at 25%, 50% and 80% of today\'s list, up to 4. Custom and bonus directives don\'t count, and crews don\'t carry over. In your first week you get 1 free crew a day.')}
 ${fold('Runes',`They come from raid stars, your first win each day, yesterday\'s effort, goals and holding off a night raid${on.includes('sanctum')?`, plus the Mind challenge (all three games +${MIND_PAY.trio}, personal best +${MIND_PAY.pb}, 7-day streak +${MIND_PAY.streak})`:''}. Spend them on training, or on war paint for +10% in one raid.`)}
 ${fold('Stars and chapters',`Wreck half the village for 1 star, its Hall for another, and all of it for 3. One star opens the next level. ${CH_GATE} stars open the next chapter. Each story star pays once.`)}
 ${fold('Rivals','Raid other players\' villages for trophies and a smaller reward every time. They lose nothing. Villages well below your Hall level pay less.')}
 ${fold('Crew strength',`${on.map(z=>`${ZONES[z].n} powers ${ZONES[z].p}`).join('. ')}. Finishing something in a zone adds a bonus for the day. Your streak, your level and being active 5 days in 7 help too.`)}
 ${fold('Hall and War Lodge','Your Hall level decides how many buildings you can own and how far they upgrade. Each new Hall level also opens more land. Your War Lodge unlocks warriors and how far they train. War Camps add crew space.')}
 ${fold('Night raids','Once a day, after your first directive, a crew tests your defences. Hold them off to earn gold and runes. You never lose anything.')}</div>
 <div class="rvf"><p class="hint">4 raids a day at most. No timers, and nothing here costs real money.</p><button class="btn g" data-act="tutagain">Show me the guide again</button></div></div>`})}

function helloScreen(){return uiSheet({t:'Welcome to your village',cls:'pop hello',b:`<div class="solo"><div class="ba">${bPic('th',1,'xl')}${ic('back','fwd big')}${bPic('th',5,'xl')}${ic('back','fwd big')}${bPic('th',10,'xl')}</div><p>It starts as a shipwreck and a campfire. What you do in real life builds it: every directive you finish earns gold and raid crews.</p></div><footer class="ft"><button class="btn g" data-act="tutskip">Skip the guide</button><button class="btn" data-act="close">Show me around</button></footer>`})}

// ---- night raid report and the raid result ----
function nightScreen(){const d=G.def,held=d.stars<2;
 return uiSheet({t:held?(d.stars?'You just held on':'Your village held'):'They broke through',s:'Night raid report',pic:`<span class="pic icon ${held?'good':'bad'}">${ic(held?'shield':'moon')}</span>`,cls:'pop',b:`<div class="solo"><div class="nr">${starRow(d.stars)}<b>${d.pct}% of your village was hit</b></div>${uiMeter(d.pct/100,held?'':'bad')}
 ${d.cr||d.iv?`${uiPays(d.cr,d.iv,null,'You earned')}`:''}<p>${held?'A crew tested your defences overnight and you kept them out.':'Nothing was taken. Stronger defences earn you a reward next time.'}${d.fell&&d.fell.length?` First to fall: ${esc(d.fell.join(', '))}.`:''}${d.stood&&d.stood.length?` Still standing: ${esc(d.stood.join(', '))}.`:''}</p></div>
 <footer class="ft">${held?'<button class="btn wide" data-act="close">Got it</button>':'<button class="btn g" data-tab="layouts">Change layout</button><button class="btn" data-cat="def">Build defences</button>'}</footer>`})}
function resultScreen(){const r=RESULT,win=r.stars>0,left=raidsLeft(),notes=[],bk=r.best&&T[r.best.k]?r.best:null;
 if(r.fw)notes.push(`Includes +${FIRST_WIN} runes${r.hoard?` and ${fmt(r.hoard)} gold from your hoards`:''} for your first win today.`);
 if(r.stolen)notes.push(`${esc(T.thief.n)} carried off ${fmt(r.stolen)} of that gold.`);
 if(r.rm<1&&win&&(r.loot||r.intel))notes.push(`This village is below your level, so it paid ${Math.round(r.rm*100)}%.`);
 if(win&&!r.e.rival&&!r.better)notes.push('You already had these stars, so there was nothing new to win.');
 if(!win)notes.push(tOpen('heavy')?`Wreck half the village to win. Open the walls with ${uiShort('breaker')}, then let ${uiShort('heavy')} soak up the ballistas.`:'Wreck half the village to win. Drop your warriors close together, away from the ballistas.');
 const st=[['50% wrecked',r.pct>=50],['Hall down',r.manor!=null?r.manor:r.stars>1||r.stars===1&&r.pct<50],['All of it',r.pct>=100]];
 return uiSheet({close:'home',t:r.stars===3?'Total victory':win?'Victory':'Driven back',s:`${esc(r.e.name)} · ${r.pct}% wrecked${r.better?' · new best':''}`,cls:`pop res ${win?'win':'lose'}${bk?' hasb':''}`,b:`<div class="solo">${starRow(r.stars,'big')}<div class="why">${st.map(x=>`<span class="${x[1]?'ok':''}">${ic(x[1]?'tick':'x')}${x[0]}</span>`).join('')}</div>
 ${r.loot||r.intel||r.e.rival?uiPays(r.loot,r.intel,r.e.rival?r.dtr:null,r.stars?'You won':'You got',1):''}
 ${bk?`<div class="mvp">${tPicL(bk.k,tLv(bk.k))}<div><small>Best warrior</small><b>${esc(T[bk.k].n)}</b>${T[bk.k].q?`<q>${esc(T[bk.k].q.replace(/^["“]|["”]$/g,''))}</q>`:''}</div><span>${fmt(bk.dmg)}<small>damage</small></span></div>`:''}${notes.slice(0,bk?1:2).map(n=>`<p>${esc(n)}</p>`).join('')}</div>
 <footer class="ft"><button class="btn g" data-act="home">${ic('home')}Home</button>${left?`<button class="btn" data-act="back">${win?r.e.rival?'Next rival':'Next raid':'Try again'}</button>`:`<button class="btn" data-act="back">See targets</button>`}</footer>`})}
function endScreen(){const b=BATTLE,s=starsOf(b);return uiSheet({t:b.started?'End the raid now?':'Leave without raiding?',cls:'pop endp',b:`<div class="solo"><p>${b.started?s?`You keep the ${uiN(s,'star')} you have.`:'You have no stars yet, so this counts as a loss.':'This crew has already been called out, so it still counts as one of today\'s raids.'}</p></div><footer class="ft"><button class="btn g" data-act="close">Keep going</button><button class="btn red" data-act="end">${b.started?'End raid':'Leave'}</button></footer>`})}
function infoScreen(){const i=infoData(INFOK);return uiSheet({t:i.t,s:i.s,pic:i.pic,cls:'pop',b:`<div class="solo">${i.p?`<p>${i.p}</p>`:''}${i.f?`<ul class="facts">${i.f}</ul>`:''}${i.b||''}</div>${i.ft?`<footer class="ft">${i.ft}</footer>`:''}`})}

let LASTM='';
const SCRNS={info:infoScreen,raid:raidScreen,army:armyScreen,power:powerScreen,night:()=>G.def?nightScreen():'',goals:goalsScreen,how:howScreen,me:meScreen,layouts:layoutsScreen,up:upScreen,grew:grewScreen,life:lifeScreen,hello:helloScreen,end:()=>BATTLE&&!BATTLE.over?endScreen():''};
function modal(){const m=$('modal'),k=RESULT?'result':MODAL,was=LASTM;m.classList.toggle('still',!!k&&k===LASTM);LASTM=k;
 const h=RESULT?resultScreen():SCRNS[MODAL]?SCRNS[MODAL]():'';if(!h&&!RESULT&&MODAL)MODAL='';m.innerHTML=h;
 if(k==='result'&&was!=='result')countUp(m);
 // bring the chosen pin into view when the raid screen opens or the choice changes
 const pa=m.querySelector('.path');if(pa){const pin=pa.querySelector('.pin[aria-pressed=true]'),id=pin&&pin.dataset.lv;if(pin&&pa.dataset&&modal.pin!==id){pa.scrollTo({left:pin.offsetLeft-pa.clientWidth/2,behavior:was==='raid'&&!RM?'smooth':'auto'});modal.pin=id}}else modal.pin=null}
function countUp(m){if(RM)return;m.querySelectorAll('[data-cu]').forEach(el=>{const to=+el.dataset.cu;if(!to)return;const t0=performance.now()+650;el.textContent='0';const f=()=>{if(!el.isConnected)return;const q=Math.max(0,Math.min(1,(performance.now()-t0)/750));el.textContent=fmt(to*(1-(1-q)*(1-q)));if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>{if(el.isConnected)el.textContent=fmt(to)},1600)})}
function refresh(){hud();modal();tagSync();coachSync()}

// ---- the write-up behind each info button ----
function infoData(key){const [kind,id]=key.split(':'),ar=(a,b)=>b!=null?`${a} <i>→ ${b}</i>`:a;
 if(kind==='cur')return id==='iv'?{t:'Runes',s:`You have ${fmt(intel())}`,pic:`<span class="pic icon">${IN}</span>`,p:'Spend them to train warriors in the Warriors screen, or on war paint before a raid.',f:uiFact(ic('star')+'Raid stars','The main source')+uiFact(ic('goals')+'Goals','One-off rewards')+uiFact(ic('list')+'Yesterday\'s effort','Once a day')+(hasMind()?uiFact(ic('sanctum')+'Mind challenge','In the app'):''),ft:'<button class="btn g" data-tab="goals">Goals</button><button class="btn" data-tab="raid">Go raiding</button>'}
  :{t:'Gold',s:`You have ${fmt(credits())}`,pic:`<span class="pic icon">${CR}</span>`,p:`Real life is how you earn them: every ${XPC} XP in the app is 1 gold. ${esc(lifePrompt())}`,f:uiFact(ic('list')+'Real-life XP',`1 per ${XPC} XP`)+uiFact(ic('raid')+'Raids','New stars and rivals')+uiFact(ic('moon')+'Night raids','When your village holds')+uiFact(ic('vault')+'Your loot bonus',`+${lootBonus()}%`),ft:'<button class="btn g" data-tab="raid">Go raiding</button><button class="btn" data-act="exit">Open Today</button>'};
 if(kind==='t'&&T[id]){const t=T[id],lv=tLv(id),s=tStat(id,lv),n=lv<TMAX?tStat(id,lv+1):null;
  return {t:t.n,s:tOpen(id)?'Level '+lv:'Unlocks at War Lodge '+t.unlock,pic:tPic(id),p:esc(t.role),f:uiFact('Health',ar(s.hp,n&&n.hp))+(t.heal?uiFact('Heals each second',ar(s.heal,n&&n.heal)):uiFact('Damage',ar(s.dmg,n&&n.dmg)))+uiFact('Crew space',t.hero?'None, 1 per raid':t.sp)+uiFact('Weak to',esc(t.counter),'txt')}}
 if(kind==='b'&&B[id]){const t=B[id],o=SEL&&SEL.t===id?SEL:G.b.find(x=>x.t===id),lv=o?o.l:1,hits=t.air===2?'Flyers only':t.air?'Ground and flyers':'Ground only';let f=uiStats(id,lv,false);
  if(t.cat==='def'&&id!=='kennel')f+=uiFact(ic('crew')+'Hits',hits);
  if(t.min)f+=uiFact(ic('x')+'Can\'t reach closer than',`${Math.round(t.min*2)} tiles`);
  if(id==='barracks'){const nu=Object.keys(T).filter(k=>T[k].unlock>lv).sort((a,b)=>T[a].unlock-T[b].unlock)[0];if(nu)f+=uiFact(ic('lock')+'Next warrior',`${esc(T[nu].n)}, level ${T[nu].unlock}`)}
  if(id==='th'){const L2=life();f+=uiFact(ic('home')+'Village value',CR+fmt(cityValue()))+uiFact(ic('people')+'Villagers',fmt(residents()))+uiFact(ic('flame')+'Streak',uiN(L2.streak,'day'))}
  if(t.cat!=='life')f+=uiFact(ic('grid')+'You own',`${count(id)} of ${limOf(id)}`);
  return {t:t.n,s:(t.max||6)>1?'Level '+lv:'',pic:bPic(id,lv),p:esc(t.d),f}}
 if(kind==='manor')return {t:`Hall ${thL()+1}`,s:'What it unlocks',f:manorUnlocks(thL()).map(x=>`<li>${esc(x)}</li>`).join('')};
 if(kind==='army')return {t:'Training warriors',p:`Each War Lodge level unlocks new warriors and lets them train one level higher, up to level ${TMAX}. War Camps add room for more of them. Training costs runes, which you earn from raids and goals.`};
 if(kind==='rec'){const r=recommend();return r?{t:r.n,s:'Suggested next',p:esc(r.why),f:uiFact('Cost',uiCost(r.cost,'cr'))+uiFact('You have',uiCost(credits(),'cr'))}:{t:'All done'}}
 return {t:'Info'}}
// Lilita One is Siege's chunky lettering, Archivo the app's heading font behind it; load them without holding up the first paint (falls back to system fonts offline)
if(navigator.onLine!==false&&!document.querySelector('link[data-f]')){const l=document.createElement('link');l.rel='stylesheet';l.dataset.f='1';l.href='https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,300..800&family=Lilita+One&family=Inter:wght@400;500;600&display=swap';document.head.appendChild(l)}
