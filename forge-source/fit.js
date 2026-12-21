// ---------- finder rules ----------
// Goals each program honestly serves. The rest are only ever offered as "closest".
const GOALS2={pwrb:['muscle','strength'],quick:['muscle','strength','start'],found:['start','strength','muscle'],two:['muscle','strength','start'],home:['muscle','start'],db:['muscle','start'],'nk-musc':['muscle'],'nk-start':['start']};
const goalsOf=p=>GOALS2[seqOf(p)]||[p.goal];
const CLOSE={strength:['db','home','nk-musc','cali'],muscle:['nk-musc'],physique:['hyp','pwrb','db','home','nk-musc'],lean:['nk-lean','hyb-beg'],hybrid:['nk-lean','5k','lean'],run:['nk-lean','hyb-beg','hybrid'],athletic:['nk-lean','hyb-beg','hybrid'],calisthenics:['home','nk-musc'],start:['nk-start','home']};
const GN={strength:'get strong',muscle:'build muscle',physique:'look aesthetic',lean:'lose fat and keep muscle',hybrid:'get strong and fit',run:'run a first 5K',athletic:'jump higher and sprint faster',calisthenics:'learn bodyweight skills',start:'start training'};
const LV=['New to training','6 months to 2 years of training','2 years or more of training'];
const lvOK=(p,l)=>l===0?!/Intermediate|Advanced/.test(p.level):l===1?p.level!=='Advanced':p.level!=='Beginner';
// Pure: same inputs, same answer. Every program in best/also/close/other is doable with the kit, within the days, at the level.
function finder(g,dy,K,l){const hid={kit:0,days:0,level:0},ok=[];
 P.filter(p=>!p.custom&&(p.block||1)===1).forEach(b=>{const B=blocks(b.id),p=l===2&&b.id==='cali'&&B[1]?B[1]:b,run=B.slice(B.indexOf(p));
  if(run.some(x=>doable(x,K).miss)){hid.kit++;return}
  if(p.days>dy){hid.days++;return}
  if(!lvOK(p,l)){hid.level++;return}
  ok.push(p)});
 const nsw=p=>Object.keys(doable(p,K).swaps||{}).length,id=p=>seqOf(p),m=ok.filter(p=>goalsOf(p).includes(g)).sort((a,b)=>(goalsOf(b)[0]===g)-(goalsOf(a)[0]===g)||(b.kit===K.k)-(a.kit===K.k)||b.days-a.days||nsw(a)-nsw(b)||(l===0)*((b.level==='Beginner')-(a.level==='Beginner')));
 const best=m.find(p=>dy-p.days<=1)||null,also=m.filter(p=>p!==best),c=CLOSE[g]||[];
 const rest=ok.filter(p=>!m.includes(p)),close=rest.filter(p=>c.includes(id(p))).sort((a,b)=>c.indexOf(id(a))-c.indexOf(id(b)));
 return {best,also,close,other:rest.filter(p=>!close.includes(p)),hid}}
const K_=()=>S.kit||{k:'gym',have:[]};
const FI=()=>({g:$('f-goal').value,dy:+$('f-days').value,l:+$('f-lvl').value});
// Examples read on sellers' pages on 19 Dec 2026 (research/kit-costs.md). Not averages.
const COST={gym:'Cheapest way in: budget gyms we checked were about A$10-21 a week, plus joining fees at some (Dec 2026).',
 rack:'Powerlifting gyms we checked started around A$30 a week; a budget gym with a rack and bench also works (Dec 2026).',
 bar:'Park bars are free in many areas, or a doorway bar we checked was A$35 (Dec 2026).',
 fx:'Hyrox classes we checked were about A$24 casual (Dec 2026). Ask your gym what stations it has.',
 pool:'Council pools we checked were A$6-9.45 a swim (Dec 2026).',
 bike:'New entry-level road bikes can top A$1,700, so look second hand first.',
 ow:'Many areas have free ocean swim groups. Check whether yours has water safety.'};
function gymNote(g,K){if(K.k==='gym')return '';const H=kitSet(K),none=K.k==='none';
 const T={strength:['Getting really strong needs a barbell','Maximum strength comes from lifting heavy loads, and your bodyweight runs out fast, mostly for legs and back.'],
 muscle:none?['You can build muscle with no kit, up to a point','Chest, shoulders, arms and legs respond well to hard push-ups and one-leg work. Your back and biceps need something to pull on.']:null,
 physique:['A V-taper needs loaded back and shoulder work','Wide lats and side delts are very hard to load without a pull-up bar, cables or dumbbells.'],
 hybrid:['The hybrid plans need a gym','You can run anywhere, but their lifting half uses barbells and machines.'],
 athletic:['Power training works best with a gym','You can sprint and jump for free, but heavy lower-body strength is half of it.'],
 calisthenics:H.has('bar')?null:['Calisthenics needs a bar','Pull-ups, levers and muscle-ups all hang from one. Plenty of parks have free bars.']}[g];
 if(!T)return '';const cost=g==='calisthenics'||(none&&g==='muscle')?COST.bar:COST.gym;
 return `<details class="box note"><summary><b>${esc(T[0])}</b></summary><p class="small">${esc(T[1])}${cost?' '+esc(cost):''}</p></details>`}
function pCard(p,tag,best){const B=blocks(seqOf(p)),n=B.reduce((t,x)=>t+x.weeks,0),sw=Object.keys(doable(p,K_()).swaps||{}).length,mx=Math.max(...B.map(x=>x.days)),cur=p.id===S.active.pid;
 return `<article class="box card ${best?'rec':''}" data-pid="${esc(p.id)}">${tag?`<span class="tag ${best?'g':''}" style="align-self:start">${esc(tag)}</span>`:''}
 <h3>${esc(p.name)}</h3><div class="meta"><span class="tag">${p.days} days/wk</span><span class="tag">${B.length>1?`${B.length} blocks · ${n} weeks`:p.weeks+' weeks'}</span><span class="tag">${esc(p.level)}</span><span class="tag">${p.kit==='gym'?'Gym':p.kit==='home'?'Home kit':'No kit'}</span></div>
 <p class="muted">${esc(p.sum)}</p>
 ${sw?`<p class="small">${sw} exercise${sw>1?'s':''} swapped to suit the kit you have.</p>`:''}${mx>p.days?`<p class="small dim">Later blocks move up to ${mx} days a week.</p>`:''}
 <div class="acts"><button class="btn ghost" data-act="goplan" data-id="${esc(p.id)}">See full plan</button>${cur?'<button class="btn ghost" data-act="view" data-v="today">Current</button>':`<button class="btn" data-act="start" data-id="${esc(p.id)}">Start</button>`}</div></article>`}
const pRow=p=>`<div class="row" data-pid="${esc(p.id)}"><span><b>${esc(p.name)}</b><br><span class="small muted">${p.days} days/wk · ${esc(p.level)}</span></span><button class="link" data-act="goplan" data-id="${esc(p.id)}">See plan</button></div>`;
const claudeBox=(t,d,ev)=>`<div class="box imp-cta" style="margin:0"><div><h3>${esc(t)}</h3><p class="muted small">${esc(d)}</p></div><button class="btn" data-act="buildc" ${ev?'data-ev="1"':''}>Build it with Claude</button></div>`;
function kitChips(){const K=K_(),el=$('f-have');el.hidden=K.k!=='home';$('f-kit').value=K.k;
 el.innerHTML=`<p class="small muted">Tap what you have at home. A chair, a step and a backpack are assumed.</p><div class="seg" style="margin:8px 0 0">${HOMEK.map(([c,n])=>`<button data-act="have" data-k="${c}" aria-pressed="${(K.have||[]).includes(c)}">${n}</button>`).join('')}</div>`}
function programs(){kitChips();mine();events();const {g,dy,l}=FI(),K=K_(),r=finder(g,dy,K,l);
 const why=[];if(!r.best){if(r.also.length)why.push(`The programs for this goal run ${[...new Set(r.also.map(p=>p.days))].join(' or ')} days a week, not ${dy}.`);else why.push(`No pre-built program fits "${GN[g]}" with ${kitText(K).toLowerCase()}, ${dy} days a week, at your level.`);if(r.close.length&&!r.also.length)why.push('The closest ones you can do now are below, but they are not that goal.')}
 const H=r.hid,hid=[H.kit&&`${H.kit} need kit you don't have`,H.days&&`${H.days} need more days`,H.level&&`${H.level} ${H.level>1?'are':'is'} for a different experience level`].filter(Boolean);
 const cards=[...(r.best?[pCard(r.best,'Best fit for you',1)]:[]),...r.also.map(p=>pCard(p,'Fits your goal')),...(r.best?[]:r.close.slice(0,3).map(p=>pCard(p,'Closest you can do now')))],rows=[...(r.best?r.close:r.close.slice(3)),...r.other];
 $('plist').innerHTML=`${gymNote(g,K)}${g==='run'?`<p class="small muted">Already run, or want a time goal? Pick 5 km or 10 km under <button class="link" data-act="toev">Train for an event</button>.</p>`:''}
 ${r.best?'':`<div class="box note" id="nofit"><b>Nothing pre-built matches that exactly</b><p class="small">${why.map(esc).join(' ')}</p></div>${claudeBox('Build one that fits','Claude writes a plan for your goal, days and kit. Copy a prompt, paste the reply back here.')}`}
 <div class="grid">${cards.join('')}</div>
 ${rows.length?`<details class="box note"><summary><b>Different goal, but you can do these (${rows.length})</b></summary>${rows.map(pRow).join('')}</details>`:''}
 ${hid.length?`<p class="small dim">Hidden: ${hid.join(', ')}.</p>`:''}
 ${r.best?claudeBox('Not quite right?','Have Claude write a plan around your goal, days and kit, then paste it in.'):''}`}
// Shown on a plan that needs kit the person says they don't have. Never blocks.
function kitWarn(p){if(!S.kit||p.custom)return '';const d=doable(p,S.kit);if(!d.miss)return Object.keys(d.swaps).length&&p.kit!=='none'?`<p class="small muted">Adjusted for your kit (${esc(kitText(S.kit).toLowerCase())}): ${Object.entries(d.swaps).slice(0,4).map(([a,b])=>esc(a)+' → '+esc(b)).join(', ')}${Object.keys(d.swaps).length>4?' and more':''}.</p>`:'';
 return `<div class="err"><b>This one needs ${esc(needText(d.need))}.</b> You said: ${esc(kitText(S.kit).toLowerCase())}. Can't do: ${d.miss.slice(0,5).map(esc).join(', ')}${d.miss.length>5?` and ${d.miss.length-5} more`:''}.<div class="acts" style="margin-top:8px"><button class="link" data-act="chkit">Change my equipment</button><button class="link" data-act="buildc">Build it with Claude</button></div></div>`}
// ---------- what an event needs ----------
// [code, label, must have, what to do without it]
const EVN={
 '5k':[],'10k':[],c2s:[],half:[],marathon:[],
 trail50:[['trail','Hilly trails',1,'Stairs or a steep street work midweek, but do some long runs on trails.']],
 'tri-sprint':[['pool','A pool',1,''],['bike','A road-worthy bike and helmet',1,''],['ow','Open water to practise in',1,'You need a few supervised open-water swims before race day.']],
 ocean:[['pool','A pool',1,''],['ow','Patrolled open water',1,'Swim between the flags or with a group, never alone.']],
 fondo:[['bike','A road-worthy bike and helmet',1,'']],
 hyrox:[['gym','A gym with weights',1,''],['fx','Sleds, SkiErg, rower and wall balls',1,'Your running and leg strength still carry over, but practise the stations before race day.']],
 ocr:[['bar','Something to hang from',1,'Park bars or monkey bars are enough.'],['gym','A gym with weights',0,''],['trail','Hilly trails',0,'Stairs or a steep street work.']],
 kokoda:[['trail','Hills, stairs or trails',1,'A long set of stairs works midweek.'],['pack','A hiking pack and worn-in boots',1,'Start loading a pack early.']],
 plmeet:[['gym','A gym with a rack, bench and barbell',1,'You cannot prepare for squat, bench and deadlift without a barbell. Build a base first, then come back.']],
 fight:[['coach','A boxing or BJJ gym with a coach',1,'You cannot spar or learn this safely alone. This plan is the fitness side only.'],['gym','A gym with weights',0,'']],
 adf:[['bar','A pull-up bar',1,'Some roles test pull-ups. Park bars are fine.'],['gym','A gym with weights',0,'']]};
EVN['703']=EVN.ironman=EVN['tri-sprint'];
const evNeeds=id=>EVN[id]||[];
const evHas=c=>{const B=kitSet(K_());return EVS.have&&c in EVS.have?EVS.have[c]:c==='fx'||c==='bike'?false:B.has(c)};
const evKit=()=>{const H=kitSet(K_());['fx','bike','pool','ow'].forEach(c=>H.delete(c));evNeeds(EVS.id).forEach(([c])=>{if(evHas(c)){H.add(c);if(c==='gym')['house','db','bar','band','bench','dips'].forEach(x=>H.add(x))}else if(c==='gym')H.clear();else H.delete(c)});if(!evNeeds(EVS.id).some(n=>n[0]==='bike')&&H.has('gym'))H.add('bike');return H};
// Swaps the strength work to suit the kit. What has no stand-in (a swim, a ride, a barbell meet lift) stays in, and is listed for the person.
function fitEvent(p,ev,H){const left=new Set();let sw=0;p.phases.forEach(f=>f[4].forEach(d=>{d[1]=d[1].map(e=>{if(d[0]==='Race day')return e;if(can(e[0],H))return [e[0],e[1],e[2],e[3],cleanNote(e[4],H)];const a=/Strength/.test(ev.cat)?null:subFor(e[0],H);if(!a){left.add(e[0]);return e}sw++;const [r,n]=fixSub(e[0],a,e[2],e[4]);return [a,e[1],r,e[3],cleanNote(n,H)]})}));p.lib={...p.lib};return {sw,left:[...left]}}
function evNeedBox(ev){const N=evNeeds(ev.id),br=ev.brackets.find(b=>b.id===EVS.br);
 const miss=N.filter(([c,,m])=>m&&!evHas(c)),H=evKit(),t=br?fitEvent(buildEvent(ev,br,versions(ev)[0],''),ev,H):{left:[],sw:0};
 return `<h3 style="margin-top:18px;font-size:22px">2. What you need</h3>${N.length?`<p class="small muted">Tap what you have or can get to.</p><div class="seg" style="margin:8px 0 0">${N.map(([c,n,m])=>`<button data-act="evhave" data-k="${c}" aria-pressed="${evHas(c)}">${evHas(c)?'✓ ':''}${esc(n)}${m?'':' (helps)'}</button>`).join('')}</div>`:'<p class="small muted">Running shoes and somewhere to run. That is all.</p>'}
 ${miss.length?`<div class="err" id="evmiss"><b>You'll need ${esc(miss.map(x=>x[1].charAt(0).toLowerCase()+x[1].slice(1)).join(', '))}.</b> ${miss.map(([c,,,w])=>[w,COST[c==='gym'&&ev.id==='plmeet'?'rack':c]].filter(Boolean).map(esc).join(' ')).filter(Boolean).join(' ')}${t.left.length?` Sessions you can't do yet: ${t.left.slice(0,6).map(esc).join(', ')}.`:''}<div class="acts" style="margin-top:8px"><button class="link" data-act="buildc" data-ev="1">Build it with Claude instead</button></div></div>`:''}
 ${t.sw&&!H.has('gym')?'<p class="small muted" style="margin-top:8px">The strength work is swapped to suit your kit.</p>':''}`}
// ---------- build it with Claude ----------
function ctxText(ev){const K=K_(),{g,dy,l}=FI(),L=['I do not have a plan yet. Write one for me, then give it to me in that JSON format.',''];
 if(ev&&EVS.id){const e=evById(EVS.id),b=e.brackets.find(x=>x.id===EVS.br),W=EVS.date?weeksTo(EVS.date):EVS.weeks;L.push(`- Training for: ${e.name} (${e.dist})`);if(b)L.push(`- Target: ${b.name} (${b.level})`);if(EVS.date)L.push(`- Race date: ${EVS.date}`);if(W)L.push(`- Weeks until race day: ${W}. Finish with a taper.`);const N=evNeeds(e.id);if(N.length)L.push('- Access to: '+(N.filter(([c])=>evHas(c)).map(x=>x[1]).join(', ')||'none of the usual places or gear')+'.',...(N.some(([c])=>!evHas(c))?['- No access to: '+N.filter(([c])=>!evHas(c)).map(x=>x[1]).join(', ')+'.']:[]))}
 else L.push('- Goal: '+GN[g],`- Days a week: ${dy}. Never more than ${dy} sessions in a week.`,'- Length: 12 weeks, with a lighter week and a test week');
 const eh=ev&&EVS.id?evKit():kitSet(K);
 L.push('- Experience: '+LV[l],'- Equipment: '+(eh.has('gym')?'a full gym':K.k==='home'?'at home I have '+[...(K.have||[]).map(h=>KL[h]),'a sturdy chair, a step and a backpack I can load'].join(', '):'none at all: only the floor, a wall and outside (streets, hills, stairs)'));
 if(!eh.has('gym'))L.push('- HARD RULE: use only the equipment listed. No gym machines, barbells or anything else, not even as an option in a note. If my goal really needs more, tell me before you write the JSON.');
 L.push('- "kit" in the JSON must be "'+(eh.has('gym')?'gym':K.k==='home'?'home':'none')+'".','','Ask me about injuries or anything else you need first.');return L.join('\n')}
// Kit an imported plan uses that the person says they don't have.
function impKit(p){if(!S.kit||S.kit.k==='gym')return '';const H=kitSet(S.kit),bad=[],un=[];names(p).forEach(n=>{const r=kitOf(n),m=p.lib&&p.lib[n]?p.lib[n][0]:'';if(!r.known&&/Cardio|Mobility/.test(m))return;if(r.k.every(k=>H.has(k)))return;(r.known||r.k[0]!=='gym'||GEAR.test(n)?bad:un).push(n)});
 const L=a=>a.slice(0,6).map(esc).join(', ')+(a.length>6?` and ${a.length-6} more`:'');
 return bad.length||un.length?`<div class="err" id="impkit">${bad.length?`<b>This plan uses kit you said you don't have.</b> ${L(bad)}. Ask Claude: "Redo it using only ${esc(S.kit.k==='none'?'the floor, a wall and outdoors':kitText(S.kit).toLowerCase())}."`:''}${un.length?`<p class="small" style="margin-top:4px">Check these yourself, the app doesn't know them: ${L(un)}.</p>`:''}</div>`:''}
const GEAR=/barbell|cable|machine|smith|sled|erg\b|press$|rack|landmine|trap bar|pulldown|treadmill/i;

const kitMiss=p=>!!(S.kit&&!p.custom&&doable(p,S.kit).miss);
