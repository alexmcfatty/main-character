// ---------- state ----------
let RTAB='story',EDIT=null,TAB='base',SEL=null,PLACE=null,BATTLE=null,RESULT=null,MODAL='',CAT='def',RND=Math.random;
// ---------- HUD ----------
const ICO={back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg>'};
const BI={th:'⌂',cannon:'◉',tower:'▲',mortar:'◎',wall:'▬',vault:'◫',barracks:'⛨',mine:'✶',spikes:'⋀',lamp:'ǀ',bench:'⊓',flag:'⚑',gargoyle:'♜',statue:'♟',garage:'▣',helipad:'Ⓗ'};
const TI={brawler:'●',archer:'➶',breaker:'✹',heavy:'⬢',blur:'ϟ',warden:'♛',glider:'⋎',mender:'✚',shade:'◐',spark:'✦',titan:'■'};
const CR='<i class="ec-cr" aria-hidden="true"></i>',IN='<i class="ec-in" aria-hidden="true">◆</i>';
const fmt=n=>Math.round(n).toLocaleString('en-AU');
const hFac=o=>{const h=B[o.t].h;return Array.isArray(h)?h[Math.min(h.length,o.l)-1]:h};
const powPct=p=>Math.round(Math.sqrt((1+p.hp/100)*(1+p.dmg/100))*p.ready*100);
function goalHtml(){const g=recommend();if(!g){const c=projCost(),ok=credits()>=c;return `<button class="stat ec-goal${ok?' ok':''}" data-tab="goals" aria-label="City restoration"><b>Restore the city · ${G.proj+1}</b><span class="ec-gbar"><i style="width:${Math.min(100,credits()/c*100).toFixed(1)}%"></i></span><span>${ok?'Ready · tap':`Save · ${fmt(Math.max(0,credits()))}/${fmt(c)}`}</span></button>`}
 const f=Math.max(0,Math.min(1,g.have/g.cost)),ok=g.have>=g.cost;
 return `<button class="stat ec-goal${ok?' ok':''}" data-act="goal" aria-label="Recommended next: ${esc(g.n)}"><b>${esc(g.n)}</b><span class="ec-gbar"><i style="width:${(f*100).toFixed(1)}%"></i></span><span>${ok?'Ready · tap to build':`Save · ${fmt(Math.max(0,g.have))}/${fmt(g.cost)}`}</span></button>`}
function battleDock(){const b=BATTLE;return Object.keys(T).filter(tOpen).map(k=>{const t=T[k],left=t.hero?(b.hero?0:1):Math.floor(b.space/t.sp);
  return `<button class="card" data-tr="${k}" aria-pressed="${b.pick===k}" ${left?'':'disabled'}>${picTag(k)}<span><b>${t.n} <em class="ec-lv">${tLv(k)}</em></b><small><span id="n-${k}">${left}</span> left · ${t.hero?'hero':t.sp+' space'}</small></span></button>`}).join('')+
  (tOpen('warden')?`<button class="btn" data-act="slam" id="slam" disabled>Slam</button>`:'')+`<div class="note"><b id="sp">${b.space} space left</b><span>Pick a raider, tap the streets.</span></div><button class="btn g" data-act="end">End raid</button>`}
function hud(){
 if(BATTLE){$('top').innerHTML=`<button class="ib glass" data-act="end" aria-label="End raid">${ICO.back}</button><div class="glass stats"><div class="stat"><b>${esc(BATTLE.e.name)}</b><span>${BATTLE.e.rival?'Rival · '+leagueOf(BATTLE.e.rival.tr).n:'Level '+(BATTLE.e.id+1)} · Manor ${BATTLE.e.tl}</span></div><div class="stat"><b>${powPct(BATTLE.bo)}%</b><span>Crew power</span></div></div>`;
  $('bar').hidden=false;$('dock').innerHTML=battleDock();barUpd();return}
 $('bar').hidden=true;const ready=msReady(),p=power(),deb=(G.deb!==today()&&debriefVal()>0)||mindVal()>0||(G.def&&G.def.d===today()&&!G.def.seen);
 $('top').innerHTML=`<button class="ib glass" data-act="exit" aria-label="Back to the app">${ICO.back}</button>
 <div class="glass stats"><div class="stat"><b>${CR}${fmt(credits())}</b><span>Credits</span></div><div class="stat"><b>${IN}${fmt(intel())}</b><span>Intel</span></div><button class="stat" data-tab="raid"><b>${raidsLeft()}/${raidsMax()}</b><span>Crews</span></button><button class="stat ec-pow${p.ready<1?' low':''}" data-tab="power"><b>${powPct(p)}%</b><span>Power${deb?'<i class="ec-dot">!</i>':''}</span></button>${goalHtml()}</div>
 <div class="glass tabs"><button data-tab="base" aria-pressed="${!MODAL}">Base</button><button data-tab="raid" aria-pressed="${MODAL==='raid'}">Raid</button><button data-tab="army" aria-pressed="${MODAL==='army'}">Army</button><button data-tab="goals" aria-pressed="${MODAL==='goals'}">Goals${ready?`<span class="ec-dot">${ready}</span>`:''}</button></div><button class="ib glass" data-act="how" aria-label="How it works">${ICO.help}</button>`;
 const c=credits();
 if(EDIT){$('dock').innerHTML=`<div class="note"><b>Edit layout</b><span>Drag a building to move it (red = can't go there). Drag empty ground to look around.</span></div><button class="btn" data-act="esave">Save layout</button><button class="btn g" data-act="ecancel">Cancel</button>`;return}
 if(SEL){const o=SEL,t=B[o.t],nx=upCost(o),cap=capL(o.t),blk=nx!=null&&o.l>=cap,lv=o.l;
  const short=SEL.moving?'Tap a new spot':blk?(o.t==='barracks'||o.t==='th'?'Upgrade your Manor first':`Needs Manor ${LVCAP.findIndex(x=>x>lv)+1}`):o.t==='th'&&nx!=null?`Next: ${manorUnlocks(lv).length} new unlocks`:t.hp&&t.cat!=='deco'&&!t.walk?`Health ${Math.round(t.hp[lv-1])}${nx!=null?` → ${Math.round(t.hp[lv])}`:''}`:t.cat==='deco'?'Decoration':t.cat==='trap'?'Trap · hidden from raiders until it goes off':'';
  $('dock').innerHTML=`<div class="note ec-sel"><b>${esc(t.n)}${(t.max||5)>1?` · Lv ${lv}`:''}${IBTN('b:'+o.t)}</b><span>${esc(short)}</span></div>`+
   (nx!=null?`<button class="btn" data-act="up" ${c<nx||blk?'disabled':''}>${blk?'Locked':'Upgrade'} ${CR}${fmt(nx)}</button>`:((t.max||5)>1?'<button class="btn" disabled>Max</button>':''))+
   (o.t==='barracks'?'<button class="btn g" data-tab="army">Raiders</button>':'')+(o.t!=='th'&&!o.moving?'<button class="btn g" data-act="move">Move</button>':'')+`<button class="btn g" data-act="cancel">${o.moving?'Cancel':'Done'}</button>`;return}
 const list=Object.keys(B).filter(t=>t!=='th'&&B[t].cat===CAT);
 $('dock').innerHTML=`<div class="ec-cats" role="tablist">${CATS.map(([k,n])=>`<button data-cat="${k}" aria-pressed="${CAT===k}">${n}</button>`).join('')}</div>`+list.map(t=>{const n=count(t),lim=limOf(t),cost=buyCost(t),un=unlockAt(t),locked=lim===0,full=!locked&&n>=lim,poor=c<cost;
  return `<button class="card${locked?' ec-lock':''}" data-buy="${t}" aria-pressed="${PLACE===t}" ${locked||full||poor?'disabled':''}><i style="background:${B[t].c}22;color:${B[t].c}">${BI[t]||'■'}</i><span><b>${B[t].n}</b><small>${locked?`Manor ${un}`:`${n}/${lim} · <span class="${poor&&!full?'ec-lack':''}">${fmt(cost)} cr</span>`}</small></span></button>`}).join('')+
  `<button class="btn g ec-edit" data-act="edit">Edit layout</button><div class="note"><b>${PLACE?'Tap an empty square':'Today'}</b><span>${PLACE?`Place your ${esc(B[PLACE].n)}.`:esc(lifePrompt())}</span></div>`}
function barUpd(){const b=BATTLE;if(!b)return;$('bar').innerHTML=`<span><b>${Math.max(0,Math.ceil(b.t))}</b>s</span><span><b>${pctOf(b)}</b>% destroyed</span>`;
 const s=$('slam');if(s){const ok=b.hero&&b.hero.hp>0&&!b.slamUsed&&b.slamT<=0;s.disabled=!ok;s.textContent=b.slamUsed?'Slam used':!b.hero?'Slam':b.slamT>0?`Slam ${Math.ceil(b.slamT)}s`:'Slam!'}}
const starRow=s=>`<span class="st">${'★'.repeat(s)}<i>${'★'.repeat(3-s)}</i></span>`;
function targetCard(e,lock,left,nx,why){const lp=lootPreview(e),low=lp.rm<=.5,s=e.rival?0:(G.best[e.id]||0);
 const head=e.rival?`<b>${esc(e.name)}</b><small>${e.rival.bot?'Bot rival':'Lv '+e.rival.lv+' player'} · ${leagueOf(e.rival.tr).n} ${e.rival.tr}🏆</small>`:`<b>${e.id+1}</b><small>${esc(e.name)}</small>`;
 const pay=e.rival?`${fmt(lp.cr)} cr · ${fmt(lp.iv)} ◆ · +${trophyDelta(3,G.tr,e.rival.tr)}/${trophyDelta(0,G.tr,e.rival.tr)}🏆`:s>=3?'Cleared':`${low?'Low value · ':''}${fmt(lp.cr)} cr · ${fmt(lp.iv)} ◆`;
 return `<button data-raid="${e.id}" class="${nx?'nx':''}${low?' ec-low':''}${e.rival?' ec-bty':''}" ${lock||!left?'disabled':''} ${why?`title="${esc(why)}"`:''}>${head}<small class="ec-tl">Manor ${e.tl}${lp.rm>1?` · +${Math.round(lp.rm*100-100)}%`:''}</small><small class="ec-lt">${pay}</small>${e.rival?'':starRow(s)}</button>`}
function crewCard(p){const L=p.L,nn=nextCrew(),nx=!nn?'All 4 crews trained today':!L.cd?(L.next?`Next crew: finish '${esc(L.next)}'`:'Next crew: finish a directive'):`Next crew: ${nn} more directive${nn===1?'':'s'} (crews at 25%, 50% and 80% of today's list)`;
 const kitOk=intel()>=KIT,kit=KIT_ON&&kitOk;
 return `<div class="ec-crew"><b>Crew ${raidsLeft()}/${raidsMax()} ready</b><span>+${p.hp}% health · +${p.dmg}% damage${p.ready<1?` · readiness ${Math.round(p.ready*100)}%`:''}${kit?' · field kit +10%':''}</span><small>${nx}</small>
 <button class="btn${kit?'':' g'} ec-kit" data-act="kit" aria-pressed="${kit}" ${kitOk||KIT_ON?'':'disabled'}>${kit?'Field kit on':'Field kit'} · ${KIT} ◆</button></div>`}
function storyHtml(left){const nxt=[...Array(STORY_N)].findIndex((_,i)=>!G.best[i]);let h='';
 for(let c=0;c<CHAPTERS.length;c++){const open=chapterOpen(c),st=chStars(c);
  h+=`<div class="ec-ch${open?'':' ec-shut'}"><div class="k ec-h">Chapter ${c+1} · ${esc(CHAPTERS[c])} · ${st}/30★${open?'':` · needs ${CH_GATE}★ in chapter ${c}`}</div>`;
  if(open)h+=`<div class="map">${[...Array(CH)].map((_,j)=>{const i=c*CH+j;return targetCard(enemy(i),!storyOpen(i),left,i===nxt,'1 star on the level before opens this one')}).join('')}</div>`;
  else{h+=`<p class="ec-sub">Earn ${CH_GATE-chStars(c-1)} more star${CH_GATE-chStars(c-1)===1?'':'s'} in chapter ${c} to open it.</p></div>`;break}
  h+='</div>'}return h}
function rivalHtml(left){if(!RIV)RIV=rivals();const lg=leagueOf(G.tr);
 return `<div class="k ec-h">League · ${esc(lg.n)} · ${G.tr}🏆${lg.next?` · ${lg.next[1]} at ${lg.next[0]}`:''}</div><p class="ec-sub">${RIV.real?'Real players near your Manor level. They lose nothing when you raid them.':'Rivals appear once your mates join. Until then, bot rivals stand in.'} Rival raids pay every time, but less than new story stars.</p><div class="map ec-bmap">${RIV.map(e=>targetCard(e,false,left,false)).join('')}</div>`}
function modal(){const m=$('modal');
 if(RESULT){const r=RESULT;m.innerHTML=`<div class="modal"><div class="glass res"><div class="k">${esc(r.e.name)}</div><h2>${r.stars===3?'Total victory':r.stars?'Victory':'Defeat'}</h2><div class="big">${[0,1,2].map(i=>i<r.stars?'<span>★</span>':'<span><i>★</i></span>').join('')}</div>
  <p class="muted">${r.pct}% destroyed${r.better?' · new best':''}</p><div class="ec-loot"><span>${CR}<b>+${fmt(r.loot)}</b> credits</span><span>${IN}<b>+${fmt(r.intel)}</b> Intel</span></div>${r.e.rival?`<p class="ec-sub">${r.dtr>=0?'+':''}${r.dtr} trophies · ${G.tr}🏆 · ${esc(leagueOf(G.tr).n)} league</p>`:''}${r.fw?'<p class="ec-sub">Includes the first-win-of-the-day bonus: +8 Intel.</p>':''}${r.rm<1?`<p class="ec-sub">This hideout is below your Manor, so it paid ${Math.round(r.rm*100)}%. Rivals at your level and harder story levels pay more.</p>`:''}${!r.stars?`<p class="ec-sub">Breachers on the barricades first, Bruisers to soak the turrets. ${esc(lifePrompt())}</p>`:''}
  <div class="row"><button class="btn" data-act="back">${raidsLeft()?'Next target':'Targets'}</button><button class="btn g" data-act="home">My block</button></div></div></div>`;return}
 if(MODAL==='info'){m.innerHTML=`<div class="modal" data-act="close"><div class="glass sm ec-info">${BACK}${infoHtml(INFOK)}</div></div>`;return}
 if(MODAL==='raid'){const left=raidsLeft(),p=power(),fw=G.fw!==today();
  m.innerHTML=`<div class="modal" data-act="close"><div class="glass">${BACK}<div class="k">Story ${starsTot()}/${STORY_N*3}★ · ${G.tr}🏆 · crew power ${powPct(p)}%</div><h2>${left?`${left} crew${left===1?'':'s'} ready`:'No crews ready'}</h2>${crewCard(p)}<p class="ec-sub">${left?'Story stars pay once; rivals pay a little every time. Every raid uses one crew.':esc(lifePrompt())}${fw&&left?' First win today: +8 Intel.':''}</p>
  <div class="ec-rtabs" role="tablist"><button data-rtab="story" aria-pressed="${RTAB==='story'}">Story</button><button data-rtab="rival" aria-pressed="${RTAB==='rival'}">Rivals</button></div>
  ${RTAB==='rival'?rivalHtml(left):storyHtml(left)}</div></div>`;return}
 if(MODAL==='army'){const al=armL(),iv=intel();
  m.innerHTML=`<div class="modal" data-act="close"><div class="glass">${BACK}<div class="k">Armoury · level ${al} · crew ${armySize()} space</div><h2>Your raiders ${IBTN('army')}</h2><p class="ec-sub">Train with Intel: you have ${IN}<b>${fmt(iv)}</b></p>
  <div class="ec-troops">${Object.keys(T).map(k=>{const t=T[k],lv=tLv(k),open=tOpen(k),s=tStat(k,lv),cost=lv<TMAX?t.up[lv-1]:null,capd=lv>=tCap();
   return `<div class="ec-tr${open?'':' ec-lock'}">${picTag(k)}<div><b>${t.n} <em class="ec-lv">${open?'Lv '+lv:'Armoury '+t.unlock}</em></b><small>${t.heal?`Heals ${s.heal}/s`:`Health ${s.hp} · damage ${s.dmg}`}</small></div>${IBTN('t:'+k)}${!open?'':cost==null?'<button class="btn" disabled>Max</button>':`<button class="btn" data-tup="${k}" ${capd||iv<cost?'disabled':''}>${capd?`Armoury ${lv+1}`:'Train'} ${IN}${cost}</button>`}</div>`}).join('')}</div>
  </div></div>`;return}
 if(MODAL==='power'){const p=power(),L=p.L,deb=debriefVal(),dd=G.deb===today();
  const row=(z,what,val)=>`<div><span><b>${esc(zoneSrc(z))}</b> · ${esc(what)}</span><em>${val}</em><small>${p.td[z]?'Directive done ✓':'No directive yet today'} · power level ${p.z[z]}/20</small></div>`,mv=mindVal(),lb=lootBonus();
  m.innerHTML=`<div class="modal" data-act="close"><div class="glass">${BACK}<div class="k">Crew power ${powPct(p)}% · readiness ${Math.round(p.ready*100)}%</div><h2>Real life is your army</h2>
  <p class="ec-sub">${esc(lifePrompt())}</p>
  <div class="ec-pw">${row('forge','raider health and damage',`+${Math.min(15,p.z.forge)}% / +${Math.min(15,p.z.forge)}%${p.td.forge?' · +10% damage today':''}`)}${row('lab','healing and recovery',`+${p.heal}% healing${p.td.lab?' · +5% health today':''}`)}${row('dojo','cheaper building',`${p.disc}% off`)}${row('vault','raid loot',`+${Math.min(15,p.z.vault)+(p.td.vault?10:0)}% loot`)}<div><span><b>Loot bonus</b> · vaults, Vault zone and streak</span><em>+${lb}%${lb>=LOOT_CAP?' (max)':''}</em><small>All loot bonuses add up, to +${LOOT_CAP}% at most</small></div>${row('sanctum','raid time and the Warden\'s Slam',`+${Math.min(10,Math.floor(p.z.sanctum/2))}s · Slam ${p.slam?'starts charged':`in ${p.slamCd}s`}`)}
  <div><span><b>Streak</b> · ${L.streak} day${L.streak===1?'':'s'}</span><em>+${p.stk}% health · +${p.stk}% loot</em><small>${p.sk<1?'Light mode: streak powers at half strength':'2% a day, up to 10 days'}</small></div>
  <div><span><b>Level</b> · ${L.lv}</span><em>+${Math.min(15,Math.floor(L.lv/2))}% damage</em><small>1% every 2 levels, up to 15%</small></div>
  <div><span><b>Readiness</b> · ${p.act}/7 days active</span><em>${Math.round(p.ready*100)}%</em><small>${newbie()?'Full for your first week.':'Show up 5 days in 7 for full strength. Miss days and your crew softens (never below 70%).'}</small></div>
  <div><span><b>Crews</b> · ${L.cd}/${L.ct||'?'} directives today</span><em>${raidsLeft()}/${raidsMax()} ready</em><small>1 for your first directive, +1 at 25%, 50% and 80% of today's list. Custom and bonus directives don't count${newbie()?'. Your first week: 1 free crew':''}</small></div></div>
  <div class="row"><button class="btn" data-act="debrief" ${dd||!deb?'disabled':''}>${dd?'Debrief claimed today':deb?`Yesterday's debrief · +${deb} ◆`:'Debrief: no directives done yesterday'}</button><button class="btn" data-act="mind" ${mv?'':'disabled'}>${mv?`Mind challenge · +${mv} ◆`:'Mind challenge: nothing new'}</button><button class="btn g" data-act="close">Close</button></div></div></div>`;return}
 if(MODAL==='night'&&G.def){const d=G.def,held=d.stars===0?'Held':d.stars===1?'Held, barely':'Broke through';
  m.innerHTML=`<div class="modal" data-act="close"><div class="glass sm">${BACK}<div class="k">Night raid · ${d.pct}% destroyed</div><h2>${held}</h2><div class="big">${[0,1,2].map(i=>i<d.stars?'<span>★</span>':'<span><i>★</i></span>').join('')}</div>
  <p class="ec-sub">A crew hit your block overnight.${d.stars<2?' Your defences held, so you earned a reward. Nothing was taken.':' Nothing was taken: defenders never lose anything. Stronger defences earn a reward next time.'}</p>
  ${d.cr||d.iv?`<div class="ec-loot"><span>${CR}<b>+${fmt(d.cr)}</b> credits</span><span>${IN}<b>+${fmt(d.iv)}</b> Intel</span></div>`:''}
  ${d.fell&&d.fell.length?`<p class="ec-sub">Fell first: ${esc(d.fell.join(', '))}.</p>`:''}${d.stood&&d.stood.length?`<p class="ec-sub">Still standing: ${esc(d.stood.join(', '))}.</p>`:''}
  <div class="row"><button class="btn" data-act="close">Got it</button></div></div></div>`;return}
 if(MODAL==='goals'){const rk=rankOf(G.spent),m0=thL();
  const rows=MS.map(([id,n,f,v])=>{const done=!!G.ms[id],ok=!done&&f();return {id,n,v,done,ok}}).sort((a,b)=>(b.ok-a.ok)||(a.done-b.done));
  m.innerHTML=`<div class="modal" data-act="close"><div class="glass">${BACK}<div class="k">Rank · ${esc(rk.n)}</div><h2>Goals</h2>
  ${projOpen()?(c=>`<div class="ec-rec"><div><div class="k">City restoration · project ${G.proj+1}</div><b>Light up another district</b><small>Every upgrade is done. Restore the city around your block: +${PROJ_INTEL} Intel and it counts toward your rank. Looks only, no power.</small><span class="ec-gbar"><i style="width:${Math.min(100,credits()/c*100).toFixed(1)}%"></i></span><small>${CR}${fmt(Math.max(0,Math.min(credits(),c)))}/${fmt(c)}</small></div><button class="btn" data-act="proj" ${credits()>=c?'':'disabled'}>Restore ${CR}${fmt(c)}</button></div>`)(projCost()):''}
  ${(r=>r?`<div class="ec-rec"><div><div class="k">Save for next</div><b>${esc(r.n)}</b><small>${esc(r.why)}</small><span class="ec-gbar"><i style="width:${Math.min(100,r.have/r.cost*100).toFixed(1)}%"></i></span><small>${CR}${fmt(Math.min(r.have,r.cost))}/${fmt(r.cost)}</small></div><button class="btn" data-act="goal">${r.have>=r.cost?'Build it':'Show me'}</button></div>`:'')(recommend())}
  <p class="ec-sub">${rk.next?`${fmt(rk.next[0]-G.spent)} more credits invested to reach <b>${esc(rk.next[1])}</b>.`:'Top rank.'}${m0<MAXM?` Manor ${m0+1}: ${CR}${fmt(price(B.th.cost[m0]))} ${IBTN('manor')}`:''}</p>
  <div class="ec-ms">${rows.map(r=>`<div class="${r.done?'done':r.ok?'ok':''}"><span>${esc(r.n)}</span><b>${IN}${r.v}</b>${r.ok?`<button class="btn" data-claim="${r.id}">Claim</button>`:r.done?'<em>Done</em>':'<em>—</em>'}</div>`).join('')}</div>
  </div></div>`;return}
 if(MODAL==='how'){const on=life().on;m.innerHTML=`<div class="modal" data-act="close"><div class="glass how">${BACK}<div class="k">How Siege works</div><h2>The city runs on effort</h2><ul>
  <li><b>Credits</b>: 1 for every ${XPC} XP you earn in real life, plus a little raid loot. A normal day (400 to 700 XP) buys something new every day or two. Skip real life and your block stops growing.</li>
  <li><b>Crews</b>: every raid uses a trained crew. Your first directive trains one, then another at 25%, 50% and 80% of today's list, up to 4 (custom and bonus directives don't count). In your first week you get 1 free crew. There are no timers: real life is the only speed-up. Crews don't carry over, so Siege never takes more than a few minutes a day.</li>
  <li><b>Intel</b> ◆: raid stars, your first win each day, the daily debrief (for how much of yesterday's list you finished, plus your streak), goals, a night raid your defences hold, and the Sanctum Mind challenge (all three games +2 ◆, personal best +4, 7-day streak +6). Spend it in the Armoury to train raiders, or on a field kit (+10% for one raid).</li>
  <li><b>Your zones power your crew</b>: ${on.map(z=>`${ZONES[z].n} powers ${ZONES[z].p}`).join('; ')}. ${on.length<5?'Zones you\'ve switched off are powered by the ones you use, so nothing is out of reach.':''} Finishing a zone's directive today adds a bonus for today.</li>
  <li><b>Night raid</b>: once a day, after your first directive, a crew tests your defences. Hold it and you earn credits and Intel. You never lose anything.</li>
  <li><b>Streak</b>: up to +20% health and +20% loot (half in Light mode). All loot bonuses together cap at +40%. <b>Level</b>: up to +15% damage. <b>Readiness</b>: be active 5 days in 7 for full strength.</li>
  <li><b>Your Manor</b> sets how many of each building you can own and how far they upgrade. The bar up top shows your next goal. Each <b>Armoury</b> level unlocks new raiders.</li>
  <li><b>Stars</b>: wreck half a hideout for 1, its manor for another, all of it for 3. Story: 5 chapters of 10 levels; 1 star opens the next level, 18 stars in a chapter opens the next chapter, and story stars pay once. Rivals: raid other players' bases (they lose nothing) for a smaller reward every time, plus trophies and a league. Targets below your Manor pay less.</li>
  <li><b>Short on purpose</b>: a raid is at most a minute and a day is 4 raids at most. Siege shows how locked in you are; the real work happens outside it.</li>
  <li>No money, ever. Everything here comes from what you do in real life.</li></ul><div class="row"><button class="btn" data-act="close">Got it</button></div></div></div>`;return}
 m.innerHTML=''}
function refresh(){hud();modal()}

// ---------- base editing ----------
// touch/mouse -> canvas CSS px (the canvas is full screen, but allow for any offset or CSS scaling, e.g. inside the hub's frame)
function scr(e){const c=$('cv'),r=c&&c.getBoundingClientRect();if(!r||!r.width)return {x:e.clientX,y:e.clientY};return {x:(e.clientX-r.left)*(W||r.width)/r.width,y:(e.clientY-r.top)*(H||r.height)/r.height}}
function cellAt(e){const q=scr(e),g=inv(q.x,q.y);return {x:Math.floor(g.x),y:Math.floor(g.y)}}
// Tap picking, front-most first (reverse of the draw order in scene()):
// 1) a painted pixel of the building's sprite (so tall Manors, lamps, banners and statues work where they're drawn, and you can tap
//    the visible part of something standing behind), 2) its footprint or its body outline, 3) the nearest item within a finger's
//    reach (44 px target), so small things like mines and benches are easy to hit. Empty ground returns null.
const pickH=o=>(typeof hOf==='function'?hOf(o):HU(hFac(o)))+(o.t==='th'?tw*.9:0)+tw*.12;
function pickShape(o){const s=B[o.t].sz||1,[a,b,c,d]=foot(o.x,o.y,s,0),h=pickH(o);return [[a[0],a[1]-h],[b[0],b[1]-h],b,c,d,[d[0],d[1]-h]]}
function inPoly(pts,x,y){let k=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)k=!k}return k}
function polyDist(pts,x,y){if(inPoly(pts,x,y))return 0;let m=1e9;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [ax,ay]=pts[j],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/L));m=Math.min(m,Math.hypot(x-ax-t*dx,y-ay-t*dy))}return m}
function pickList(){return G.b.map((o,i)=>({o,i,d:o.x+o.y+2*(B[o.t].sz||1)-1})).sort((a,b)=>b.d-a.d||b.i-a.i).map(q=>q.o)}
function pickAtXY(x,y){const list=pickList();
 for(const o of list){const hit=typeof arSpriteHit==='function'?arSpriteHit(o,x,y):null;
  if(hit===true||hit===null&&inPoly(pickShape(o),x,y))return o}
 for(const o of list)if(inPoly(foot(o.x,o.y,B[o.t].sz||1,0),x,y))return o
 // nothing painted under the finger (or only a live part like a turret head): the closest outline, then centre, within reach wins
 let best=null,bd=1e9;for(const o of list){const s=B[o.t].sz||1,c=P(o.x+s/2,o.y+s/2),h=pickH(o),cy=c[1]-h*.45,dc=Math.hypot(x-c[0],y-cy),dp=polyDist(pickShape(o),x,y);
  const d=dp+dc*.3;if(d<bd&&(dp<=14||dc<=22)){bd=d;best=o}}
 return best}
function pickAt(e){const q=scr(e);return pickAtXY(q.x,q.y)}
function fits(t,x,y,skip){const s=B[t].sz||1,m=occ(G.b,skip);for(let i=0;i<s;i++)for(let j=0;j<s;j++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=N||Y>=N||m.has(X+','+Y))return false}return true}
const canBuy=t=>credits()>=buyCost(t)&&count(t)<limOf(t);
function baseTap(e){const{x,y}=cellAt(e);
 if(SEL&&SEL.moving){if(fits(SEL.t,x,y,SEL)){SEL.x=x;SEL.y=y;delete SEL.moving;save();buzz()}refresh();return}
 if(PLACE){const t=PLACE;if(fits(t,x,y)&&canBuy(t)){G.spent+=buyCost(t);G.b.push({t,x,y,l:1});save();buzz();{const s=B[t].sz||1,[q1,q2]=P(x+s/2,y+s/2);burst(q1,q2,'#d6b56d',10)};if(!canBuy(t)||!['wall','lamp','mine','spikes','bench'].includes(t))PLACE=null}refresh();return}
 SEL=pickAt(e);refresh()}
function upgrade(o){const nx=upCost(o);if(nx==null||credits()<nx||o.l>=capL(o.t))return false;G.spent+=nx;o.l++;save();buzz([15,30,15]);const s=B[o.t].sz||1,[q1,q2]=P(o.x+s/2,o.y+s/2);burst(q1,q2-tw*.5,'#f1d999',22);return true}
function train(k){const lv=tLv(k);if(!tOpen(k)||lv>=TMAX||lv>=tCap())return false;const c=T[k].up[lv-1];if(intel()<c)return false;G.intel-=c;G.tl[k]=lv+1;save();buzz([15,30,15]);return true}
function claim(id){const m=MS.find(x=>x[0]===id);if(!m||G.ms[id]||!m[2]())return false;G.ms[id]=1;G.intel+=m[3];G.iearn+=m[3];save();buzz([10,30,10]);return true}
function debrief(){const v=debriefVal();if(G.deb===today()||!v)return false;G.deb=today();G.intel+=v;G.iearn+=v;save();buzz([10,30,10]);return true}
function mindClaim(){const due=mindDue();if(!due.length)return false;let v=0;
 due.forEach(x=>{G.mind[x.d+':'+x.t]=1;v+=x.v});
 const cut=addDays(today(),-21);Object.keys(G.mind).forEach(k=>{if(k.slice(0,10)<cut)delete G.mind[k]}); // prune past the 14-day window
 G.intel+=v;G.iearn+=v;save();buzz([10,30,10]);
 toast('Mind challenge: '+[...new Set(due.map(x=>MIND_LBL[x.t]))].join(', ')+' +'+v+' ◆');return true}
function buyProject(){if(!projOpen())return false;const c=projCost();if(credits()<c)return false;G.spent+=c;G.proj++;G.intel+=PROJ_INTEL;G.iearn+=PROJ_INTEL;save();buzz([15,30,15]);
 if(typeof CAM!=='undefined')CAM.dirty=true;if(typeof paintBg==='function')try{paintBg()}catch(e){}toast(`District ${G.proj} restored · +${PROJ_INTEL} ◆`);return true}

// ---------- battle ----------
const solid=list=>list.filter(o=>!B[o.t].walk);
// one battle, live or simulated. pw = power() numbers, lv(k) = raider level
function makeBattle(e,pw,lv,space,sim){const tx=Math.pow(BAL.tier,e.tl-1)*BAL.tt[e.tl-1],mk=o=>{const hp=Math.round(B[o.t].hp[o.l-1]*BAL.hp*tx);return {...o,hp,max:hp,mul:BAL.dmg*tx,cd:RND()*.5,stun:0}};
 const b={e,b:e.b.filter(o=>o.t!=='mine').map(mk),traps:e.b.filter(o=>o.t==='mine').map(o=>({...o,arm:0})),land:[],tr:[],fx:[],t:52+Math.min(8,pw.time),space,pick:'brawler',bo:pw,lv,started:false,over:false,sim:!!sim,hero:null,slamT:pw.slam?0:pw.slamCd,slamUsed:false};
 b.total=b.b.filter(o=>B[o.t].tgt).length;return b}
function startRaid(id){if(!raidsLeft())return;if(id<200&&!storyOpen(id))return;const e=hideout(id);if(!e)return;
 G.used=G.used.d===today()?{d:today(),n:G.used.n+1}:{d:today(),n:1};G.raids++;save();
 const pw=power();if(KIT_ON&&intel()>=KIT){G.intel-=KIT;pw.hp=Math.min(45,pw.hp+10);pw.dmg=Math.min(45,pw.dmg+10);pw.kit=1;save()}KIT_ON=false;
 BATTLE=makeBattle(e,pw,tLv,armySize(),false);MODAL='';SEL=null;PLACE=null;refresh()}
function canDeploy(b,fx,fy){if(fx<-.6||fy<-.6||fx>N+.6||fy>N+.6)return false;const m=occ(solid(b.b));
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(m.has((Math.floor(fx)+i)+','+(Math.floor(fy)+j)))return false;return true}
function spawn(b,k,x,y){const t=T[k],lv=b.lv(k),s=tStat(k,lv),pw=b.bo,hp=Math.round(s.hp*(1+pw.hp/100)*pw.ready);
 const u={k,lv,x,y,hp,max:hp,dmg:s.dmg*(1+pw.dmg/100)*pw.ready,heal:s.heal*(1+pw.heal/100)*pw.ready,spd:t.spd*(1+pw.spd/100),cd:0,atk:0,tg:null,dx:0,dy:1,air:t.air?1:0,cloak:t.cloak||0,crit:t.crit?1:0,hero:t.hero?1:0};
 b.tr.push(u);b.started=true;if(t.hero)b.hero=u;return u}
function deployAt(fx,fy){const b=BATTLE;if(!b||b.over)return false;const k=b.pick,t=T[k];if(!t||!tOpen(k)&&!b.sim)return false;
 if(t.hero?b.hero:b.space<t.sp)return false;
 if(!canDeploy(b,fx,fy)){if(!b.sim)b.fx.push({k:'no',x:fx,y:fy,t:.5});return false}
 if(!t.hero)b.space-=t.sp;spawn(b,k,fx,fy);if(b.sim)return true;buzz(8);
 const sp=$('sp');if(sp)sp.textContent=b.space+' space left';Object.keys(T).forEach(q=>{const el=$('n-'+q);if(el)el.textContent=T[q].hero?(b.hero?0:1):Math.floor(b.space/T[q].sp)});
 if(t.hero||b.space<t.sp)$('dock').innerHTML=battleDock();return true}
function deploy(e){const q=scr(e),g=inv(q.x,q.y);deployAt(g.x,g.y)}
const ctr=o=>{const s=B[o.t].sz||1;return {x:o.x+s/2,y:o.y+s/2}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const nearest=(u,pool)=>pool.length?pool.reduce((a,o)=>dist(u,ctr(o))<dist(u,ctr(a))?o:a):null;
function pickTarget(u,b){const alive=b.b.filter(o=>!o.dead&&!B[o.t].walk),tg=T[u.k].tg;
 if(tg==='wall'){const w=alive.filter(o=>o.t==='wall');if(w.length)return nearest(u,w)}
 if(tg==='any')return nearest(u,alive);
 if(tg==='back'){const d=alive.filter(o=>o.t==='tower'||o.t==='mortar');if(d.length)return nearest(u,d)}
 if(tg==='def'||tg==='back'){const d=alive.filter(o=>DEFS.includes(o.t));if(d.length)return nearest(u,d)}
 const nw=alive.filter(o=>B[o.t].tgt);return nearest(u,nw.length?nw:alive)}
function damage(b,o,d){if(o.dead)return;o.hp-=d;o.hit=.15;if(o.hp<=0){o.dead=true;b.kills=(b.kills||0)+1;o.dk=b.kills;const c=ctr(o);boom(c.x,c.y,o.t==='th'?2:o.t==='wall'?.6:1)}}
function hurtTroops(x,y,r,d){const b=BATTLE;b.tr.forEach(u=>{if(u.hp>0&&!u.air&&Math.hypot(u.x-x,u.y-y)<=r){u.hp-=d;if(u.hp<=0)sparks(u.x,u.y,'#888',6)}})}
function slam(){const b=BATTLE,h=b&&b.hero;if(!h||h.hp<=0||b.slamUsed||b.slamT>0)return false;b.slamUsed=true;const g=Math.pow(GROW,h.lv-1),d=260*g*(1+b.bo.dmg/100)*b.bo.ready;
 b.b.forEach(o=>{if(o.dead||B[o.t].walk)return;const r=dist(h,ctr(o));if(r<=2.4)damage(b,o,d);if(r<=3.2&&B[o.t].rng)o.stun=3});
 h.atk=.3;b.fx.push({k:'ring',x:h.x,y:h.y,t:.55,big:2});if(!b.sim){shake=Math.min(1,shake+.8);buzz([40,30,60])}sparks(h.x,h.y,'#f1d999',16);return true}
function strike(u,b,o){const t=T[u.k],c=ctr(o);let d=u.dmg;if(u.crit){d*=t.crit;u.crit=0}
 if(u.k==='breaker'){b.b.forEach(w=>{if(!w.dead&&w.t==='wall'&&w!==o&&dist(ctr(w),c)<=1.3)damage(b,w,d*t.wallx*.5)});damage(b,o,o.t==='wall'?d*t.wallx:d);u.hp=0;boom(c.x,c.y,.7);return}
 if(t.wallx&&o.t==='wall')d*=t.wallx;damage(b,o,d);
 if(t.splash)b.b.forEach(x=>{if(x!==o&&!x.dead&&!B[x.t].walk&&dist(ctr(x),c)<=t.splash+(B[x.t].sz||1)/2)damage(b,x,d*.4)});
 if(t.chain){let from=o,dd=d;const hit=new Set([o]);for(let n=0;n<t.chain;n++){dd*=.7;const f=ctr(from),nx=b.b.filter(x=>!x.dead&&!B[x.t].walk&&!hit.has(x)&&dist(ctr(x),f)<=2.4);if(!nx.length)break;const q=nearest(f,nx),qc=ctr(q);
   if(!b.sim)b.fx.push({k:'shot',x:f.x,y:f.y,z:tw*.4,x2:qc.x,y2:qc.y,z2:tw*.4,t:.18,c:t.c});damage(b,q,dd);hit.add(q);from=q}}
 if(b.sim)return;
 if(t.rng>1)b.fx.push({k:'shot',x:u.x,y:u.y,z:u.air?tw*.9:tw*.25,x2:c.x,y2:c.y,z2:HU(hFac(o))*.6,t:.12,c:t.c});else sparks(c.x,c.y,t.c,u.k==='heavy'||u.k==='titan'?6:3);
 if(u.k==='heavy'||u.k==='titan')shake=Math.min(1,shake+.06)}
function menderStep(u,b,dt){const t=T[u.k];let g=null,gd=1e9,gh=null,ghd=1e9;
 for(const x of b.tr){if(x===u||x.hp<=0||x.air||T[x.k].tg==='heal')continue;const d=dist(u,x);if(d<gd){g=x;gd=d}if(x.hp<x.max&&d<ghd){gh=x;ghd=d}}
 const goal=gh||g;if(!goal)return;if(dist(u,goal)>1.2){const d=dist(u,goal);u.dx=(goal.x-u.x)/d;u.dy=(goal.y-u.y)/d;u.x+=u.dx*u.spd*dt;u.y+=u.dy*u.spd*dt}
 u.cd-=dt;if(u.cd<=0){u.cd=t.rate;let any=false;b.tr.forEach(x=>{if(x.hp>0&&x.hp<x.max&&dist(x,u)<=t.rng){x.hp=Math.min(x.max,x.hp+u.heal);any=true}});
  if(any){u.atk=.15;if(!b.sim){b.fx.push({k:'heal',x:u.x,y:u.y,t:.5,r:t.rng});if(!RM)for(let i=0;i<5;i++){const a=RND()*Math.PI*2;b.fx.push({k:'p',x:u.x+Math.cos(a)*.6,y:u.y+Math.sin(a)*.6,z:tw*.2,vx:0,vy:0,vz:tw*.9,g:0,t:.5,c:'#6be3a0',r:.03})}}}}}
function step(dt){const b=BATTLE;if(b.started)b.t-=dt;if(b.hero&&b.slamT>0)b.slamT-=dt;
 const m=occ(solid(b.b)),spk=new Set(b.b.filter(o=>o.t==='spikes').map(o=>o.x+','+o.y));
 b.tr.forEach(u=>{if(u.atk>0)u.atk-=dt;if(u.hp<=0)return;const t=T[u.k];let sp=u.spd;if(u.cloak>0)u.cloak-=dt;
  if(!u.air&&spk.has(Math.floor(u.x)+','+Math.floor(u.y))){sp*=B.spikes.slow;u.hp-=B.spikes.dps*BAL.dmg*dt;if(!b.sim&&RND()<dt*6)sparks(u.x,u.y,'#c9ced6',1);if(u.hp<=0){sparks(u.x,u.y,'#888',6);return}}
  if(t.tg==='heal'){menderStep(u,b,dt);return}
  if(!u.tg||u.tg.dead)u.tg=pickTarget(u,b);if(!u.tg)return;
  const c=ctr(u.tg),reach=t.rng+(B[u.tg.t].sz||1)*.5;
  if(dist(u,c)>reach){const d=dist(u,c),vx=(c.x-u.x)/d,vy=(c.y-u.y)/d,nx=u.x+vx*sp*dt,ny=u.y+vy*sp*dt,blk=u.air?null:m.get(Math.floor(nx)+','+Math.floor(ny));u.dx=vx;u.dy=vy;
   if(blk&&blk!==u.tg&&(blk.t==='wall'||t.tg==='any')&&t.rng<1){u.tg=blk}else if(blk&&blk!==u.tg&&t.rng<1){u.x+=vy*sp*dt*.9;u.y+=-vx*sp*dt*.9}else{u.x=nx;u.y=ny}}
  else{u.cd-=dt;if(u.cd<=0){u.cd=t.rate;u.atk=.15;strike(u,b,u.tg)}}});
 // hidden mines: arm when a raider on foot comes close, blow half a second later
 b.traps.forEach(o=>{if(o.gone)return;const c=ctr(o);if(!o.arm){if(b.tr.some(u=>u.hp>0&&!u.air&&dist(u,c)<.8))o.arm=.5;return}o.arm-=dt;if(o.arm<=0){o.gone=true;hurtTroops(c.x,c.y,B.mine.splash,B.mine.dmg[0]*BAL.dmg*Math.pow(BAL.tier,b.e.tl-1)*BAL.tt[b.e.tl-1]);boom(c.x,c.y,.8)}});
 b.b.forEach(o=>{if(o.flash>0)o.flash-=dt;if(o.hit>0)o.hit-=dt;const D=B[o.t];if(o.dead||!D.rng)return;if(o.stun>0){o.stun-=dt;o.ang=null;return}o.cd-=dt;const c=ctr(o),mn=D.min||0;
  let u=null,ud=1e9;for(const x of b.tr){if(x.hp<=0||x.cloak>0||(x.air&&!D.air))continue;const d=dist(x,c);if(d<=D.rng&&d>=mn&&d<ud){u=x;ud=d}}
  if(!u){o.ang=null;return}if(!b.sim){const[p1,p2]=P(c.x,c.y),[q1,q2]=P(u.x,u.y);o.ang=Math.atan2((q2-p2)*2,q1-p1)}if(o.cd>0)return;o.cd=D.rate;o.flash=.12;const dmg=D.dmg[o.l-1]*(o.mul||1);
  if(o.t==='mortar'){const T2=D.flight;if(!b.sim)b.fx.push({k:'shell',x:c.x,y:c.y,x2:u.x,y2:u.y,t:T2,T:T2,c:D.c});b.land.push({x:u.x,y:u.y,t:T2,dmg,r:D.splash});return}
  u.hp-=dmg;if(!b.sim)b.fx.push({k:'shot',x:c.x,y:c.y,z:HU(D.h)+(o.t==='tower'?th*.25:0),x2:u.x,y2:u.y,z2:u.air?tw*.9:tw*.2,t:.12,c:D.c});if(u.hp<=0)sparks(u.x,u.y,'#888',6)});
 b.land.forEach(s=>{s.t-=dt;if(s.t<=0){hurtTroops(s.x,s.y,s.r,s.dmg);if(b.sim)return;b.fx.push({k:'ring',x:s.x,y:s.y,t:.55,big:.8});sparks(s.x,s.y,'#ffb060',8);if(!RM)for(let i=0;i<4;i++){const a=RND()*Math.PI*2;b.fx.push({k:'p',x:s.x,y:s.y,z:tw*.2,vx:Math.cos(a)*.3,vy:Math.sin(a)*.3,vz:tw*.6,g:-tw*.3,t:.9+RND()*.6,c:'smoke',r:.16+RND()*.1})}shake=Math.min(1,shake+.12)}});b.land=b.land.filter(s=>s.t>0);
 if(!b.sim){b.fx.forEach(f=>{f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=f.g*dt;if(f.z<0){f.z=0;f.vz*=-.3;f.vx*=.6;f.vy*=.6}}});b.fx=b.fx.filter(f=>f.t>0)}
 const pct=pctOf(b),aliveT=b.tr.some(u=>u.hp>0),canMore=b.sim?b.plan&&b.plan.some(p=>!p.done):Object.keys(T).some(k=>tOpen(k)&&(T[k].hero?!b.hero:b.space>=T[k].sp));
 if(b.t<=0||pct>=100||(b.started&&!aliveT&&!canMore))finish()}
const pctOf=b=>Math.round(b.b.filter(o=>B[o.t].tgt&&o.dead).length/b.total*100);
const starsOf=b=>{const pct=pctOf(b),h=b.b.find(o=>o.t==='th');return (pct>=50?1:0)+(h&&h.dead?1:0)+(pct>=100?1:0)};
function sparks(x,y,c,n){const b=BATTLE;if(!b||b.sim||RM)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=.6+Math.random()*1.4;b.fx.push({k:'p',x,y,z:tw*.3,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:tw*(1+Math.random()*1.5),g:tw*7,t:.35+Math.random()*.3,c,r:.035})}}
function boom(x,y,big){const b=BATTLE;if(!b||b.sim)return;shake=Math.min(1,shake+.45*big);buzz(big>1?[30,40,30]:18);b.fx.push({k:'ring',x,y,t:.55,big});if(RM)return;
 for(let i=0;i<18*big;i++){const a=Math.random()*Math.PI*2,s=.8+Math.random()*2*big;b.fx.push({k:'p',x,y,z:tw*.3,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:tw*(1.5+Math.random()*3*big),g:tw*7,t:.6+Math.random()*.6,c:i%3?'#ff9b45':'#ffd27a',r:.05+Math.random()*.05})}
 for(let i=0;i<9*big;i++){const a=Math.random()*Math.PI*2;b.fx.push({k:'p',x,y,z:tw*.4,vx:Math.cos(a)*.35,vy:Math.sin(a)*.35,vz:tw*.8,g:-tw*.3,t:1+Math.random()*.9,c:'smoke',r:.2+Math.random()*.18})}}
const BURST=[];function burst(px,py,c,n){if(RM)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*80;BURST.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,t:.6,c})}}
// loot rules (ECONOMY.md): new stars pay their share of the tier's loot, replays a quarter; x hideout-vs-Manor multiplier x vaults, streak and Vault zone
function payout(e,stars,was){const rm=relMult(e.tl),k=lootMult(),L0=LOOT[e.tl-1],I0=INTEL[e.tl-1];
 if(e.rival)return {cr:Math.round(L0*RIVALF*stars/3*rm*k),iv:Math.round((2*stars+(stars?1:0))*rm),rm,gain:0};
 const gain=Math.max(0,stars-was);return {cr:Math.round(L0*STORYF*gain/3*rm*k),iv:gain?Math.round((I0*gain+2*stars)*rm):0,rm,gain}} // story pays once: replays pay nothing
function finish(){const b=BATTLE;if(b.over)return;b.over=true;const stars=starsOf(b),pct=pctOf(b);
 if(b.sim){const df=b.b.filter(o=>DEFS.includes(o.t));b.res={stars,pct,left:Math.max(0,Math.round(b.t)),fell:df.filter(o=>o.dead).sort((x,y)=>x.dk-y.dk).map(o=>o.t),stood:df.filter(o=>!o.dead).map(o=>o.t)};return}
 const e=b.e,was=e.rival?0:(G.best[e.id]||0),p=payout(e,stars,was),fw=stars>0&&G.fw!==today();let dtr=0;
 if(e.rival){dtr=trophyDelta(stars,G.tr,e.rival.tr);G.tr=Math.max(0,G.tr+dtr);G.trBest=Math.max(G.trBest,G.tr);if(stars)G.rv++;RIV=null}
 const iv=p.iv+(stars?perk('intel'):0)+(fw?8:0);
 if(p.gain)G.best[e.id]=stars;if(stars)G.wins++;if(fw)G.fw=today();G.loot+=p.cr;G.intel+=iv;G.iearn+=iv;save();
 setTimeout(()=>{RESULT={e,stars,pct,loot:p.cr,intel:iv,fw,rm:p.rm,better:p.gain>0,dtr};BATTLE=null;refresh();if(stars)buzz([20,40,20])},stars?700:300)}

// ---------- turn your phone ----------
const coarse=matchMedia('(pointer: coarse)');
function checkTurn(){$('turn').classList.toggle('on',coarse.matches&&innerHeight>innerWidth)}

// ---------- layout editor: drag buildings (snap to grid), drag empty ground to pan; Save or Cancel ----------
function editLayer(){let c=$('ec-edit');if(!c){c=document.createElement('canvas');c.id='ec-edit';document.body.appendChild(c);editWire(c)}return c}
function editStart(){if(BATTLE)return;EDIT={orig:G.b.map(o=>[o,o.x,o.y]),drag:null,pan:null};SEL=null;PLACE=null;MODAL='';const c=editLayer();c.hidden=false;editDraw();refresh()}
function editEnd(keep){if(!EDIT)return;if(!keep)EDIT.orig.forEach(([o,x,y])=>{o.x=x;o.y=y});else save();if(SEL)delete SEL.moving;SEL=null;EDIT=null;const c=$('ec-edit');if(c)c.hidden=true;refresh()}
function editDraw(){const c=$('ec-edit');if(!c)return;const d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(innerWidth*d)){c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d)}
 const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,innerWidth,innerHeight);if(!EDIT||!EDIT.drag)return;const o=EDIT.drag.o,s=B[o.t].sz||1,f=foot(o.x,o.y,s,0);
 g.beginPath();f.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=EDIT.bad?'rgba(224,86,91,.38)':'rgba(63,181,132,.30)';g.fill();g.lineWidth=2;g.strokeStyle=EDIT.bad?'#ff6b6b':'#6fe0a8';g.stroke()}
function editWire(c){
 c.addEventListener('pointerdown',e=>{if(!EDIT)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(x){}const o=pickAt(e);
  if(o){const q=cellAt(e);EDIT.drag={o,id:e.pointerId,dx:q.x-o.x,dy:q.y-o.y,vx:o.x,vy:o.y};EDIT.bad=false;SEL=o;o.moving=true;buzz(6)}else EDIT.pan={id:e.pointerId,lx:e.clientX,ly:e.clientY};editDraw()});
 c.addEventListener('pointermove',e=>{if(!EDIT)return;const D=EDIT.drag;
  if(D&&D.id===e.pointerId){const q=cellAt(e),s=B[D.o.t].sz||1,nx=Math.max(0,Math.min(N-s,q.x-D.dx)),ny=Math.max(0,Math.min(N-s,q.y-D.dy));if(nx!==D.o.x||ny!==D.o.y){D.o.x=nx;D.o.y=ny;EDIT.bad=!fits(D.o.t,nx,ny,D.o);if(!EDIT.bad){D.vx=nx;D.vy=ny}editDraw()}return}
  const P2=EDIT.pan;if(P2&&P2.id===e.pointerId){if(typeof camPan==='function')camPan(e.clientX-P2.lx,e.clientY-P2.ly);P2.lx=e.clientX;P2.ly=e.clientY;editDraw()}});
 const up=e=>{if(!EDIT)return;const D=EDIT.drag;if(D&&D.id===e.pointerId){if(EDIT.bad){D.o.x=D.vx;D.o.y=D.vy}delete D.o.moving;SEL=null;EDIT.drag=null;EDIT.bad=false;buzz(8)}if(EDIT.pan&&EDIT.pan.id===e.pointerId)EDIT.pan=null;editDraw()};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('wheel',e=>{if(!EDIT)return;e.preventDefault();if(typeof camZoom==='function'&&typeof CAM!=='undefined')camZoom(CAM.z*Math.exp(-e.deltaY*.0016),e.clientX,e.clientY);editDraw()},{passive:false})}
