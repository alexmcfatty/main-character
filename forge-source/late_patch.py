# Late-logging rules for the Forge (agreed 22 Dec 2026). Run once against training/index.html.
import sys
F=sys.argv[1];h=open(F).read()
def sub(a,b,c=1):
    global h;assert h.count(a)==c,(a[:70],h.count(a));h=h.replace(a,b)
if 'function creditFor(' in h:sys.exit('already applied')
sub("// ---------- hub hook: today's planned session","""// ---------- when a session happened (late logging rule, agreed 22 Dec 2026) ----------
// The training day ends at 4am. Today and yesterday count in full; at most 2 back-dated logs a week earn credit.
// Anything older, or over the cap, is kept as history (progress, bests) with late:1 so the hub gives no XP or streak.
// Every log records when it was entered (at); nothing can be dated in the future.
const logDay=t=>fmt(new Date((t||Date.now())-4*36e5));
const addDay=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return fmt(d)};
const BACKCAP=2;let WHEN='today',WHENDATE='';
function creditFor(date,atMs,exceptId){const ref=logDay(atMs),y=addDay(ref,-1);if(!date||date>ref)return {bad:1};if(date===ref)return {late:0,back:0};
 if(date===y){const from=addDay(ref,-6),n=S.logs.filter(l=>!l.sample&&l.back&&!l.late&&l.id!==exceptId&&l.at&&logDay(Date.parse(l.at))>=from).length;return n<BACKCAP?{late:0,back:1}:{late:1,back:1,cap:1}}
 return {late:1,back:1}}
function whenDate(w){const T=logDay();return w==='today'||!w?T:w==='yesterday'?addDay(T,-1):w==='earlier'?WHENDATE:w}
function stamp(L){const c=creditFor(L.date,Date.now(),L.id);L.at=new Date().toISOString();if(c.back)L.back=1;if(c.late)L.late=1;return L}
function whenBox(){const d=whenDate(WHEN),c=WHEN==='today'?{}:creditFor(d,Date.now()),T=logDay();
 const note=WHEN==='today'?'':WHEN==='earlier'&&!WHENDATE?'Pick the day you trained.':c.bad?'Pick a day before yesterday.':c.late?(c.cap?'You have already back-dated 2 sessions this week, so this one goes into your history, progress and bests without XP or streak.':'Goes into your history, progress and bests, but older sessions do not earn XP or streak.'):'Counts in full for yesterday.';
 return `<div class="box"><div class="seg" role="group" aria-label="When did you train?" style="margin:0;align-items:center"><span class="small muted" style="margin-right:4px">When?</span>${[['today','Today'],['yesterday','Yesterday'],['earlier','Earlier']].map(([k,l])=>`<button data-act="when" data-w="${k}" aria-pressed="${WHEN===k}">${l}</button>`).join('')}${WHEN==='earlier'?`<input type="date" id="whendate" max="${addDay(T,-2)}" value="${esc(WHENDATE)}" aria-label="Day you trained" style="padding:8px;min-height:42px">`:''}</div>${note?`<p class="small muted" style="margin-top:8px">${esc(note)}</p>`:''}</div>`}
// yesterday's planned session, if nothing was logged: asked once when the app opens
function catchUp(){const p=prog(),a=S.active;if(!p||a.complete||S.logs.some(l=>l.sample))return null;const T=logDay(),Y=addDay(T,-1);if(S.catchDone===Y||a.since&&a.since>Y)return null;
 const d=(daysFor(p,a.week)||[])[a.day];if(!d)return null;const yw=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][pd(Y).getDay()];if(!new RegExp('^'+yw+'\\\\b').test(d[0]))return null;
 if(S.logs.some(l=>!l.sample&&l.date===Y))return null;return {date:Y,name:d[0]}}
let CUNO=false;
function catchCard(){const c=catchUp();if(!c)return '';if(CUNO)return `<div class="box" style="border-color:var(--gold)"><b>No worries. Do ${esc(c.name.replace(/^\\w+ - /,''))} today, or skip it?</b><div class="acts" style="margin-top:10px"><button class="btn" data-act="cu-today">Do it today</button><button class="btn ghost" data-act="cu-skip">Skip it</button></div></div>`;
 return `<div class="box" style="border-color:var(--gold)"><b>You had ${esc(c.name)} planned yesterday. Did you do it?</b><div class="acts" style="margin-top:10px"><button class="btn" data-act="cu-yes">Yes, as planned</button><button class="btn ghost" data-act="cu-diff">Yes, but different</button><button class="btn ghost" data-act="cu-no">No, I missed it</button></div></div>`}
// ---------- hub hook: today's planned session""")
sub("$('v-today').innerHTML=`<div class=\"today\"><div class=\"col\">","$('v-today').innerHTML=`<div class=\"today\"><div class=\"col\">${catchCard()}")
sub('<button class="btn wide" data-act="finish" id="finish">Finish session</button>','${whenBox()}\n <button class="btn wide" data-act="finish" id="finish">Finish session</button>')
sub(" const L={id:Date.now(),date:td(),pid:p.id,week:a.week,day:a.day,name:dayName(p,a.week,a.day),notes:D.notes||''"," const wd=whenDate(WHEN);if(creditFor(wd,Date.now()).bad){toast(WHEN==='earlier'?'Pick the day you trained first':'That date is not allowed');return}\n const L={id:Date.now(),date:wd,pid:p.id,week:a.week,day:a.day,name:dayName(p,a.week,a.day),notes:D.notes||''")
# both finish() and logPlanned() push the log the same way
sub(" S.logs.push(L);delete S.drafts[dkey()];const after=bests();"," stamp(L);if(!QUIET){WHEN='today';WHENDATE=''}S.logs.push(L);S.logs.sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:x.id-y.id);delete S.drafts[dkey()];const after=bests();",2)
sub("function logPlanned(note){const p=prog(),a=S.active;","function logPlanned(note,when){const p=prog(),a=S.active;const wd=whenDate(when||'today');if(creditFor(wd,Date.now()).bad)return {ok:false,reason:'bad-date'};")
sub(" const L={id:Date.now(),date:td(),pid:p.id,week:a.week,day:a.day,name:dayName(p,a.week,a.day),notes:note||'Done as planned',dur:mins,quick:1,"," const L={id:Date.now(),date:wd,pid:p.id,week:a.week,day:a.day,name:dayName(p,a.week,a.day),notes:note||'Done as planned',dur:mins,quick:1,")
sub("advance();return {ok:true,log:L,active:S.active,clearSample:hadSample,name:L.name,","advance();return {ok:true,log:L,late:!!L.late,back:!!L.back,date:L.date,active:S.active,clearSample:hadSample,name:L.name,")
sub("window.forgeQuickLog=(note)=>{const r=logPlanned(note);","window.forgeQuickLog=(note,opt)=>{const r=logPlanned(note,opt&&opt.when);")
sub("const p=prog();if(!p)return;const a=S.active,T=td();","const p=prog();if(!p)return;const a=S.active,T=logDay();")
sub("doneToday:S.logs.some(l=>!l.sample&&l.date===T),","doneToday:S.logs.some(l=>!l.sample&&l.date===T),catchUp:catchUp(),backdate:{yesterday:addDay(T,-1),creditLeft:Math.max(0,BACKCAP-S.logs.filter(l=>!l.sample&&l.back&&!l.late&&l.at&&logDay(Date.parse(l.at))>=addDay(T,-6)).length)},")
sub("function setActive(p,wk=1){delete S.pick;S.active={pid:p.id,week:wk,day:0","function setActive(p,wk=1){delete S.pick;S.active={since:logDay(),pid:p.id,week:wk,day:0")
sub('<input id="ed-date" type="date" value="${esc(L.date)}"','<input id="ed-date" type="date" max="${logDay()}" value="${esc(L.date)}"')
sub("const d=$('ed-date').value;if(/^\\d{4}-\\d\\d-\\d\\d$/.test(d))L.date=d;","const d=$('ed-date').value;if(/^\\d{4}-\\d\\d-\\d\\d$/.test(d)&&d!==L.date){if(d>logDay()){toast('Sessions cannot be dated in the future');break}const at=L.at?Date.parse(L.at):pd(L.date).getTime()+12*36e5,c=creditFor(d,at,L.id);L.date=d;L.at=L.at||new Date(at).toISOString();delete L.late;delete L.back;if(c.back)L.back=1;if(c.late)L.late=1}")
sub("${esc(nice(L.date))} · ${setsDone(L)} sets","${esc(nice(L.date))}${L.late?' · history only (logged late)':L.back&&L.at?' · logged '+esc(short(logDay(Date.parse(L.at)))):''} · ${setsDone(L)} sets")
sub(" case 'openimp':",""" case 'when':WHEN=t.dataset.w;if(WHEN!=='earlier')WHENDATE='';today();$('finish')?.scrollIntoView({block:'center'});break;
 case 'cu-yes':{const r=logPlanned('Done as planned (logged the next day)','yesterday');if(r.ok){OPEN={};save();today();scrollTo(0,0);toast(r.late?'Logged for yesterday, as history (back-date limit reached)':'Logged for yesterday. Nice work.')}break}
 case 'cu-diff':WHEN='yesterday';S.catchDone=(catchUp()||{}).date;save();today();$('finish')?.scrollIntoView({block:'center'});toast('Log what you did below. When is set to Yesterday.');break;
 case 'cu-no':CUNO=true;today();break;
 case 'cu-today':S.catchDone=(catchUp()||{}).date;CUNO=false;save();today();toast('It stays as today\\'s session');break;
 case 'cu-skip':{S.catchDone=(catchUp()||{}).date;CUNO=false;advance();OPEN={};save();today();scrollTo(0,0);toast('Skipped. On to the next session.');break}
 case 'openimp':""")
sub(" if(t.id==='ev-date')"," if(t.id==='whendate'){WHENDATE=t.value;today();$('finish')?.scrollIntoView({block:'center'});return}\n if(t.id==='ev-date')")
open(F,'w').write(h);print('applied')
