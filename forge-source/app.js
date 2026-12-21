// ---------- library ----------
const EX={};
LIB.trim().split('\n').forEach(l=>{const [n,m,c,a]=l.split('|').map(s=>(s||'').trim());const al=(a||'').split(';').map(s=>s.trim()).filter(Boolean);if(n&&!EX[n])EX[n]={m,c,alt:al};else if(n)al.forEach(x=>EX[n].alt.includes(x)||EX[n].alt.push(x))});
// ---------- helpers ----------
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const td=()=>fmt(new Date());
const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return fmt(d)};
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const monday=s=>{const d=pd(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return fmt(d)};
const nice=s=>pd(s).toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'});
const short=s=>pd(s).toLocaleDateString('en-AU',{day:'numeric',month:'short'});
const toast=t=>{const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600)};
const byId=id=>P.find(p=>p.id===id);
const isDl=f=>/deload|taper|recovery|test/i.test(f[0])&&!f[4];
const phaseOf=(p,w)=>p.phases.find(f=>w>=f[1]&&w<=f[2])||p.phases[0];
const wks=f=>(f[2]>f[1]?'Weeks '+f[1]+'–'+f[2]:'Week '+f[1]);
function daysFor(p,w){let d=p.phases[0][4];for(const f of p.phases){if(f[4])d=f[4];if(w>=f[1]&&w<=f[2])break}return d}
const range=r=>{const m=String(r).trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);return m?{lo:+m[1],hi:+(m[2]||m[1])}:null};
const fmtRest=s=>!s?'':s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s+'s';
const unit=()=>S.unit||'kg';
const NOW=/jump|sprint|hop|skip|\brun\b|running|walk|plank|hold|burpee|climber|bike|rower|row erg|bound|stride|interval|tempo|jog|swim|cycle|zone 2|cool-down|warm-up|hang\b|l-sit|support|skill|mobility|stretch|bear crawl|jacks/i;
const BW=/push-up|pull-up|chin-up|\bdip|pistol|muscle-up|inverted row|nordic|bodyweight|australian row|pike|handstand|dragon flag|leg raise|knee raise|sit-up|crunch|dead bug|bird dog|glute bridge|copenhagen|superman|hollow/i;
const noW=n=>EX[n]?.m==='Cardio'||(NOW.test(n)&&!/carry|sled|kettlebell|med ball|throw|weighted/i.test(n));
const isBW=n=>BW.test(n)&&!/weighted|dumbbell|barbell|cable|machine/i.test(n);
const isDB=n=>/dumbbell|\bdb\b|kettlebell|goblet/i.test(n);
const isLower=n=>['Quads','Hamstrings','Glutes','Calves'].includes(EX[n]?.m)||/squat|deadlift|lunge|leg press|hip thrust|rdl|split|calf|step-up|good morning|hack/i.test(n);
const step=n=>isDB(n)?(unit()==='lb'?5:2):(unit()==='lb'?5:2.5);
const inc=n=>isDB(n)?step(n):isLower(n)?step(n)*2:step(n);
const rnd=(n,x)=>Math.round(x/step(n))*step(n);
const e1=(w,r)=>r===1?w:w*(1+r/30);
const muscle=n=>EX[n]?.m||guessM(n);
function guessM(n){const t=[[/bench|chest|fly|push-up|dip/i,'Chest'],[/row|pull|chin|lat|face pull/i,'Back'],[/press|raise|delt/i,'Shoulders'],[/curl|extension|pushdown|tricep|bicep/i,'Arms'],[/squat|lunge|leg press|leg extension|step-up/i,'Quads'],[/deadlift|rdl|leg curl|nordic|good morning|hinge/i,'Hamstrings'],[/hip thrust|glute|bridge/i,'Glutes'],[/calf/i,'Calves'],[/plank|core|ab|crunch|raise|hollow|dead bug|carry/i,'Core'],[/run|walk|bike|row|interval|jog/i,'Cardio'],[/jump|sprint|throw|hop|bound/i,'Power']];for(const [r,m] of t)if(r.test(n))return m;return 'Full body'}
// ---------- state ----------
const K='tb.v2';
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
function exsFor(p,w,di){const ph=phaseOf(p,w),ds=daysFor(p,w),d=ds[di]||ds[0],half=isDl(ph);
 return d[1].map(e=>{const v=viewEx(p,e);return {orig:e[0],n:v[0],sets:half?Math.max(1,Math.ceil(e[1]/2)):e[1],reps:String(v[2]),rest:e[3]??90,note:v[4]||''}})}
// What the person actually does: their own swap first, then a stand-in for kit they don't have.
function viewEx(p,e){const m=(S&&S.swap||{})[p.id+'|'+e[0]];if(!S||!S.kit||p.custom||p.kit==='gym')return m?[m,...e.slice(1)]:e;const H=kitSet(S.kit),au=autoSwap(p)[e[0]];
 if(m&&can(m,H))return [m,...e.slice(1,4),cleanNote(e[4],H)];if(!au)return [e[0],...e.slice(1,4),cleanNote(e[4],H)];const [r,n]=fixSub(e[0],au,e[2],e[4]);return [au,e[1],r,e[3],cleanNote(n,H)]}
const dayName=(p,w,i)=>(daysFor(p,w)[i]||daysFor(p,w)[0])[0];
function sample(){S={swap:{},unit:'kg',logs:[],bw:[]};
 const p=byId('str')||P[0],logs=[],per=daysFor(p,1).length,W=5;let k=0;const tot=W*per;
 const base=n=>{const T=[[/front squat/i,80],[/squat/i,100],[/incline.*bench|incline.*press/i,65],[/bench/i,82.5],[/romanian|rdl/i,100],[/deadlift/i,140],[/overhead|military|push press/i,52.5],[/barbell row|pendlay/i,72.5],[/hip thrust/i,110],[/leg press/i,180],[/pulldown|cable row|seated row/i,62.5],[/dumbbell|db|goblet|kettlebell/i,26],[/curl|raise|fly|extension|pushdown/i,15],[/calf/i,70]];for(const [r,v] of T)if(r.test(n))return v;return 40};
 for(let w=1;w<=W;w++)exsFor(p,w,0)&&daysFor(p,w).forEach((d,di)=>{const E=exsFor(p,w,di);const dAgo=Math.round(2+(tot-1-k)*7/per);k++;
  logs.push({id:k,sample:1,date:ago(dAgo),pid:p.id,week:w,day:di,name:d[0],notes:'',dur:55+((k*7)%15),ex:E.map((e,i)=>{const rr=range(e.reps),wt=noW(e.n)||isBW(e.n)?'':rnd(e.n,base(e.n)*(1+.02*(w-1))*(rr?(1+6/30)/(1+Math.min(rr.hi,12)/30):1));return {n:e.n,sets:Array.from({length:e.sets},(_,j)=>[wt,rr?String(rr.hi-(w===W&&i===0&&j===e.sets-1?1:0)):e.reps,1])}})})});
 const bw=[82.6,82.3,82.4,81.9,81.7,81.8,81.3,81.1,80.9,81.0,80.6].map((v,i)=>({date:ago(38-i*3.5|0),kg:v,sample:1}));
 return {v:2,active:{pid:p.id,week:W+1,day:0},logs,bw,drafts:{},swap:{},unit:'kg'};
}
if(!S||!S.logs)S=sample();
S.custom=S.custom||[];syncCustom();
S.swap=S.swap||{};S.drafts=S.drafts||{};S.bw=S.bw||[];
if(S.logs.some(l=>l.sample))Object.keys(S.drafts).forEach(k=>{const D=S.drafts[k];if(!D||!D.ex||!D.ex.some(x=>x.sets.some(s=>s[2])))delete S.drafts[k]});
if(!byId(S.active?.pid))S.active={pid:P[0].id,week:1,day:0};
const prog=()=>byId(S.active.pid);
function lastFor(n,skip=0){for(let i=S.logs.length-1;i>=0;i--){if(S.logs[i].sample)continue;const x=S.logs[i].ex.find(e=>e.n===n);if(x&&x.sets.some(s=>s[0]!==''||s[1]!=='')){if(!skip)return x.sets;skip--}}return null}
function hint(e){
 const l=lastFor(e.n);if(!l)return null;const rr=range(e.reps);
 if(!rr)return {t:'Last time: '+l.map(s=>s[1]||'–').join(' · '),cls:''};
 const w=Math.max(0,...l.map(s=>parseFloat(s[0])||0)),reps=l.map(s=>parseInt(s[1])||0);
 if(!(w>0)){const b=Math.max(...reps);return b?{t:`Beat ${b} reps on your best set`,cls:''}:null}
 if(l.every(s=>s[2]&&(parseInt(s[1])||0)>=rr.hi)){const x=rnd(e.n,w+inc(e.n));return {w:x,t:`↑ Go up to ${x} ${unit()}: you hit ${rr.hi} reps on every set last time`,cls:'up'}}
 const pv=lastFor(e.n,1),miss=s=>s&&s.some(z=>z[1]!==''&&(parseInt(z[1])||0)<rr.lo);
 if(miss(l)&&miss(pv)){const x=rnd(e.n,w*.9);return {w:x,t:`↓ Reset to ${x} ${unit()}: reps missed two sessions running. Build back up.`,cls:'down'}}
 return {w,t:`Stay at ${w} ${unit()} until you hit ${rr.hi} reps on every set`,cls:''};
}
const dkey=()=>{const a=S.active;return a.pid+'|'+a.week+'|'+a.day};
function mkEx(e){const h=hint(e),l=lastFor(e.n),rr=range(e.reps);return {n:e.n,sets:Array.from({length:e.sets},(_,j)=>[noW(e.n)?'':h&&h.w!=null?h.w:(l&&l[j]?l[j][0]:''),rr&&rr.lo===rr.hi?String(rr.hi):'',0])}}
function draft(){const p=prog(),a=S.active,E=exsFor(p,a.week,a.day),k=dkey();let D=S.drafts[k];if(!D)D=S.drafts[k]={ex:[],notes:'',t0:null};E.forEach((e,i)=>{if(!D.ex[i]||D.ex[i].n!==e.n)D.ex[i]=mkEx(e)});D.ex.length=E.length;return D}
function counts(){const D=draft();let n=0,d=0;D.ex.forEach(x=>x.sets.forEach(s=>{n++;if(s[2])d++}));return [d,n]}
const doneIn=(p,w,i)=>S.logs.some(l=>l.pid===p.id&&l.week===w&&l.day===i);
function bests(logs=S.logs){const b={};logs.forEach(L=>L.ex.forEach(x=>x.sets.forEach(s=>{const w=parseFloat(s[0]),r=parseInt(s[1]);if(s[2]&&w>0&&r>0&&r<=12){const v=e1(w,r);if(!b[x.n]||v>b[x.n].v)b[x.n]={v,w,r,date:L.date}}})));return b}
const vol=L=>L.ex.reduce((t,x)=>t+x.sets.reduce((a,s)=>a+(s[2]?(parseFloat(s[0])||0)*(parseInt(s[1])||0):0),0),0);
const setsDone=L=>L.ex.reduce((t,x)=>t+x.sets.filter(s=>s[2]).length,0);
// ---------- rest timer ----------
let RT=null,AC=null;
function beep(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();[0,.25].forEach(t=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=880;g.gain.setValueAtTime(.15,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t+.2);o.connect(g).connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+.2)})}catch(e){}}
function rest(sec){clearInterval(RT?.iv);RT={end:Date.now()+sec*1000};RT.iv=setInterval(tick,250);tick();$('rest').hidden=false}
function tick(){if(!RT)return;const s=Math.max(0,Math.ceil((RT.end-Date.now())/1000));$('rest-t').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s){clearInterval(RT.iv);RT=null;$('rest').hidden=true;beep();try{navigator.vibrate?.([200,100,200])}catch(e){}toast('Rest over. Next set.')}}
// ---------- dialog ----------
function dlg(html){$('dlg-b').innerHTML=html;if(!$('dlg').open)$('dlg').showModal()}
const dclose=()=>$('dlg').close();
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied to clipboard')}catch(e){dlg(`<div class="dh"><h3>Copy this text</h3><button class="link" data-act="close">Close</button></div><p class="small muted">Your browser blocked automatic copying. Select all and copy.</p><textarea class="mono" readonly>${esc(t)}</textarea>`);$('dlg-b').querySelector('textarea').select()}}
// ---------- today ----------
let OPEN={};
function ring(d,n){const C=2*Math.PI*42,f=n?d/n:0;return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#20232a" stroke-width="8"/><circle cx="50" cy="50" r="42" fill="none" style="stroke:${f>=1?'var(--good)':'var(--gold)'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C*f} ${C}"/></svg><div><span><b>${d}/${n}</b><small>sets</small></span></div>`}
function grp(p){const g=[];p.phases.forEach(f=>{const l=g.at(-1),r=String(f[3]).replace(/^Lighter recovery week\. /,'');if(l&&l[0]===f[0]&&l[2]===f[1]-1)l[2]=f[2];else g.push([f[0],f[1],f[2],r])});return g}
function timeline(p,week){return `<div class="tl">${grp(p).map(f=>`<div class="r"><b>${esc(f[0])}<span>${wks(f)}</span></b><div class="track"><i class="${/deload|taper|recovery/i.test(f[0])?'dl':''}" style="left:${(f[1]-1)/p.weeks*100}%;width:${(f[2]-f[1]+1)/p.weeks*100}%"></i>${week&&week>=f[1]&&week<=f[2]?`<em style="left:${(week-.5)/p.weeks*100}%" title="You are here"></em>`:''}</div><p>${esc(f[3])}</p></div>`).join('')}</div>`}
function plates(w){const u=unit(),bar=u==='lb'?45:20,ps=u==='lb'?[45,35,25,10,5,2.5]:[25,20,15,10,5,2.5,1.25];if(!(w>0))return 'Enter a weight in set 1 first.';if(w<=bar)return `Just the bar (${bar} ${u}) or lighter.`;let r=(w-bar)/2;const o=[];ps.forEach(p=>{while(r>=p-1e-9){o.push(p);r-=p}});return `On a ${bar} ${u} bar, load each side with:<div class="wu"><b>${o.join(' + ')}</b><span></span></div>${r>0.01?`<p class="small muted">${(r*2).toFixed(2)} ${u} can't be made with standard plates.</p>`:''}`}
function warm(n,w){if(!(w>0))return 'Enter your working weight in set 1 first.';const bar=unit()==='lb'?45:20,bb=!isDB(n)&&!/machine|cable|press$/i.test(n)?bar:0;const rows=[[.4,8],[.6,5],[.8,3],[.9,1]].map(([f,r])=>[Math.max(bb,rnd(n,w*f)),r]).filter((x,i,a)=>x[0]<w&&(!i||x[0]>a[i-1][0]));return `Do these before your first working set, resting about a minute between them:<div class="wu">${bb?`<b>Bar × 10</b><span class="muted">empty bar, groove the movement</span>`:''}${rows.map(([x,r])=>`<b>${x} ${unit()} × ${r}</b><span class="muted">${Math.round(x/w*100)}% of today's weight</span>`).join('')}</div>`}
function swapOK(n,o){if(!S.kit)return true;const H=kitSet(S.kit);if(prog().custom)kitOf(o).k.forEach(k=>H.add(k));return can(n,H)}
function toolBody(e,i){const t=OPEN[i],D=draft(),w=parseFloat(D.ex[i].sets[0]?.[0]);
 if(t==='cue')return esc(EX[e.n]?.c||'Move with control through a full range. Stop 1–2 reps before your form breaks.');
 if(t==='swap'){const alts=[...new Set([...(e.n!==e.orig?[e.orig]:[]),...(EX[e.orig]?.alt||[]),...(EX[e.n]?.alt||[])])].filter(a=>a!==e.n&&swapOK(a,e.orig));return `Machine busy? Swap for the same movement. It sticks for this program until you swap back.<div class="alts">${alts.length?alts.map(a=>`<button data-act="swap" data-i="${i}" data-to="${esc(a)}">${esc(a)}${a===e.orig?' (original)':''}</button>`).join(''):'<span class="muted">No swaps listed for this one.</span>'}</div>`}
 if(t==='warm')return warm(e.n,w);
 if(t==='plates')return plates(w);return ''}
function exCard(e,i,D){
 const x=D.ex[i],h=hint(e),l=lastFor(e.n),nw=noW(e.n),bw=isBW(e.n),rr=range(e.reps),t=OPEN[i];
 const tb=(k,lab)=>`<button data-act="tool" data-i="${i}" data-t="${k}" aria-expanded="${t===k}">${lab}</button>`;
 return `<article class="box ex" id="ex${i}"><div class="ex-h"><div><h3>${esc(e.n)}</h3><div class="tags"><span class="tag">${esc(muscle(e.n))}</span>${e.n!==e.orig?`<span class="tag g">Swapped</span>`:''}</div></div>
 <div class="tgt"><b>${e.sets} × ${esc(e.reps)}</b><span>${[e.note,e.rest?'rest '+fmtRest(e.rest):''].filter(Boolean).map(esc).join(' · ')}</span></div></div>
 ${h?`<div class="hint ${h.cls}">${esc(h.t)}</div>`:''}
 <div class="tools">${tb('cue','How to')}${tb('swap','Swap')}${nw||bw?'':tb('warm','Warm-up')+tb('plates','Plates')}</div>
 ${t?`<div class="tool">${toolBody(e,i)}</div>`:''}
 <div class="sr head"><span>Set</span><span>Last time</span><span>${nw?'':bw?'+'+unit():unit()}</span><span>${rr?'Reps':'Done'}</span><span></span></div>
 ${x.sets.map((s,j)=>{const pv=l&&l[j]&&(l[j][0]!==''||l[j][1]!=='')?`${l[j][0]!==''?esc(l[j][0])+' × ':''}${esc(l[j][1])}`:'–';return `<div class="sr ${s[2]?'done':''}"><span class="n">${j+1}</span><span class="prev">${pv}</span>${nw?'<span></span>':`<input id="w${i}-${j}" inputmode="decimal" aria-label="${esc(e.n)} set ${j+1} weight" placeholder="${bw?'BW':unit()}" value="${esc(s[0])}" data-i="${i}" data-j="${j}" data-k="0">`}<input id="r${i}-${j}" inputmode="${rr?'numeric':'text'}" aria-label="${esc(e.n)} set ${j+1} ${rr?'reps':'result'}" placeholder="${esc(rr?(rr.lo===rr.hi?rr.hi:e.reps):e.reps)}" value="${esc(s[1])}" data-i="${i}" data-j="${j}" data-k="1"><button class="tick" aria-pressed="${!!s[2]}" aria-label="Mark set ${j+1} done" data-act="tick" data-i="${i}" data-j="${j}">✓</button></div>`}).join('')}
 <button class="link small" data-act="addset" data-i="${i}">+ Add a set</button></article>`;
}
function today(){
 if(S.active.complete&&nextOf(prog())){doneCard();return}
 const p=prog(),a=S.active,ds=daysFor(p,a.week);if(a.day>=ds.length)a.day=0;
 const ph=phaseOf(p,a.week),E=exsFor(p,a.week,a.day),D=draft(),[d,n]=counts();
 const mins=Math.max(15,Math.round(E.reduce((t,e)=>{const r=String(e.reps),h=r.match(/(\d+(?:\.\d+)?)\s*h/),m=r.match(/(\d+)\s*min/),s=r.match(/^(\d+)\s*s\b/),km=r.match(/(\d+(?:\.\d+)?)\s*km/),me=r.match(/^(\d+)\s*m\b/);return t+e.sets*(Math.min(e.rest,240)+(h||m?(h?h[1]*3600:0)+(m?m[1]*60:0):s?+s[1]:km?km[1]*240:me?me[1]*1.5:40))},0)/300)*5);
 const real=S.logs.filter(l=>l.pid===p.id&&!l.sample).length;
 $('v-today').innerHTML=`<div class="today"><div class="col">
 <section class="box hero"><div class="hero-top"><div><div class="kick">${esc(p.name)} · Week ${a.week} of ${p.weeks}${a.raceDate&&a.raceDate>=td()?` · <span style="color:var(--ink)">race in ${Math.round((pd(a.raceDate)-pd(td()))/864e5)} days</span>`:''}</div><h2>${esc(ds[a.day][0])}</h2>
 <div class="stats"><span><b>${E.length}</b>exercises</span><span><b>${E.reduce((t,e)=>t+e.sets,0)}</b>sets</span><span><b>~${mins}</b>min</span></div></div>
 <div class="ring" id="ring">${ring(d,n)}</div></div>
 <div class="rule"><b>${esc(ph[0])} block</b><span>${esc(ph[3])}</span></div>
 <div class="days" role="group" aria-label="Pick a day">${ds.map((x,i)=>{const dn=doneIn(p,a.week,i);return `<button data-act="day" data-day="${i}" class="${dn?'done':''}" aria-current="${i===a.day}">${esc(x[0])}<small>${dn?'✓ Done':i===a.day?'Today':'Day '+(i+1)}</small></button>`}).join('')}</div>
 ${S.logs.some(l=>l.sample)?'<p class="small dim" style="margin-top:12px">You are seeing five weeks of sample history so the app opens mid-use. It clears when you finish your first real session, and you start from week 1.</p>':''}
 </section>
 ${E.map((e,i)=>exCard(e,i,D)).join('')}
 <div class="box"><label for="notes">Session notes</label><textarea id="notes" placeholder="Sleep, energy, anything that felt off">${esc(D.notes||'')}</textarea></div>
 <button class="btn wide" data-act="finish" id="finish">Finish session</button>
 <div class="endrow"><button class="link" data-act="skip">Skip this day</button></div>
 </div>
 <aside class="col side">
 <div class="box"><h3>Your ${p.weeks}-week plan</h3><p class="small muted" style="margin:-4px 0 14px">${real} sessions logged. The white line is this week.</p>${timeline(p,a.week)}
 <div class="endrow"><button class="link" data-act="goplan" data-id="${p.id}">See the full plan and the research</button></div></div>
 <div class="box"><h3>Week ${a.week}</h3>${ds.map((x,i)=>`<div class="li"><span>${esc(x[0])}</span>${doneIn(p,a.week,i)?'<span class="ok">✓ Done</span>':i===a.day?'<b>Today</b>':'<span class="dim">To do</span>'}</div>`).join('')}</div>
 <div class="box"><h3>How to progress</h3><ul class="why small">${(p.rules||[]).slice(0,5).map(r=>`<li>${esc(r)}</li>`).join('')}<li>Your next weight is filled in for you. Tick each set as you finish it: that starts the rest timer and tells the app whether to add weight next time.</li></ul></div>
 </aside></div>`;
}
const seqOf=p=>p.seq||p.id;
const blocks=s=>P.filter(x=>!x.custom&&seqOf(x)===s).sort((x,y)=>(x.block||1)-(y.block||1));
const nextOf=p=>p.custom?null:blocks(seqOf(p)).find(x=>(x.block||1)===(p.block||1)+1)||null;
function advance(){const p=prog(),a=S.active,n=daysFor(p,a.week).length;let i=a.day+1;while(i<n&&doneIn(p,a.week,i))i++;if(i<n){a.day=i;return}a.day=0;a.week++;if(a.week>p.weeks){const nx=nextOf(p);if(nx){a.week=p.weeks;a.complete=1;toast('Block complete. Your next block is ready.')}else{a.week=1;toast('Program complete. Run it again a little heavier, or pick a new one.')}}}
function doneCard(){const p=prog(),nx=nextOf(p),B=blocks(seqOf(p)),real=S.logs.filter(l=>l.pid===p.id&&!l.sample);
 $('v-today').innerHTML=`<div class="box hero"><div class="kick">${esc(p.name)} · complete</div><h2>Block ${p.block||1} done.</h2>
 <div class="stats"><span><b>${real.length}</b>sessions</span><span><b>${real.reduce((t,L)=>t+setsDone(L),0)}</b>sets</span><span><b>${(real.reduce((t,L)=>t+vol(L),0)/1000).toFixed(1)}</b>tonnes</span></div>
 ${p.bench&&p.bench.length?`<p class="muted" style="margin-top:12px">Log your end-of-block tests on the Progress tab: ${p.bench.map(esc).join(' · ')}</p>`:''}</div>
 ${nx?`<div class="box" style="margin-top:14px;border-color:var(--gold)"><div class="kick">Up next · block ${nx.block} of ${B.length}</div><h3 style="font-size:30px;margin-top:4px">${esc(nx.name)}</h3><p style="margin-top:8px">${esc(nx.follows||nx.sum)}</p>
 ${nx.key&&nx.key.length?`<p class="small muted" style="margin-top:8px">Key lifts: ${nx.key.map(esc).join(' · ')}</p>`:''}
 ${nx.days>p.days?`<p class="small muted" style="margin-top:8px">This block is ${nx.days} days a week, up from ${p.days}.</p>`:''}${kitWarn(nx)}<div class="acts" style="margin-top:14px"><button class="btn ${kitMiss(nx)?'ghost':''}" data-act="start" data-id="${esc(nx.id)}">${kitMiss(nx)?'Start it anyway':'Start the next block'}</button><button class="btn ghost" data-act="goplan" data-id="${esc(nx.id)}">See block ${nx.block}</button><button class="btn ghost" data-act="restart">Repeat this block</button></div></div>`:''}`}
function finish(btn){
 const [d]=counts();if(!d){btn.textContent='Tick at least one set to save. Sessions with nothing ticked don\'t count';clearTimeout(finish.t);finish.t=setTimeout(()=>{btn.textContent='Finish session'},3500);toast('Tick the sets you did first');return}
 const p=prog(),a=S.active,D=draft();
 if(S.logs.some(l=>l.sample)){S.logs=S.logs.filter(l=>!l.sample);S.bw=S.bw.filter(b=>!b.sample);if(a.week>1){const k=dkey();a.week=1;S.drafts[dkey()]=D;delete S.drafts[k]}}
 const before=bests();
 const L={id:Date.now(),date:td(),pid:p.id,week:a.week,day:a.day,name:dayName(p,a.week,a.day),notes:D.notes||'',dur:D.t0?Math.max(1,Math.round((Date.now()-D.t0)/60000)):0,ex:D.ex.map(x=>({n:x.n,sets:x.sets.map(s=>[...s])}))};
 S.logs.push(L);delete S.drafts[dkey()];const after=bests();
 const prs=Object.keys(after).filter(k=>after[k].date===L.date&&(!before[k]||after[k].v>before[k].v+.01)&&L.ex.some(x=>x.n===k));
 advance();OPEN={};save();show('today');scrollTo(0,0);
 dlg(`<div class="dh"><h3>Session saved</h3><button class="link" data-act="close">Close</button></div><p class="muted">${esc(L.name)} · ${esc(p.name)} week ${L.week}</p>
 <div class="sum"><div class="kpi"><b>${setsDone(L)}</b><span>sets done</span></div><div class="kpi"><b>${Math.round(vol(L)).toLocaleString()}</b><span>${unit()} lifted</span></div><div class="kpi"><b>${L.dur||'–'}</b><span>minutes</span></div></div>
 ${prs.length?`<h3 style="margin-top:6px">${Object.keys(before).length?'New bests':'Your first benchmarks'}</h3>${prs.map(k=>`<div class="pr"><span>${esc(k)}<br><span class="small muted">${after[k].w} ${unit()} × ${after[k].r}</span></span><b>${Math.round(after[k].v)} ${unit()} <span class="small muted">est. max</span></b></div>`).join('')}`:'<p>Consistency is what builds strength. See you next session.</p>'}
 <button class="btn wide" style="margin-top:16px" data-act="close">Done</button>`);
}
// ---------- plan ----------
let ALLP=0,PV=null,PPH=0;
const GEN=['Warm up: 5 minutes of easy cardio, then 2–4 lighter sets of your first lift (tap Warm-up on any lift).','RPE 8 means you could have done 2 more reps. RPE 7 means 3 more. "RIR" is reps in reserve.','Rest the full time on heavy lifts. Short rests cost strength.','"AMRAP" means as many good reps as possible. "/side" means each side.','Sleep 7–9 hours and eat about 1.6–2.2 g of protein per kg of bodyweight each day.'];
function planText(p){return [`${p.name.toUpperCase()} · ${p.days} days a week · ${p.weeks} weeks · ${p.level}`,p.sum,'','WHY IT WORKS',...(p.why||[]).map(x=>'- '+x),'','HOW TO RUN IT',...(p.rules||[]).map(x=>'- '+x),'','BLOCKS',...p.phases.map(f=>`- ${f[0]} (${wks(f).toLowerCase()}): ${f[3]}`),
 ...p.phases.filter(f=>f[4]).map(f=>`\n== ${f[0]}, ${wks(f).toLowerCase()} ==\n`+f[4].map((d,i)=>`Day ${i+1}: ${d[0]}\n`+d[1].map(e=>viewEx(p,e)).map(e=>`  - ${e[0]}: ${e[1]} × ${e[2]}${e[3]?', rest '+fmtRest(e[3]):''}${e[4]?', '+e[4]:''}`).join('\n')).join('\n'))].join('\n')}
function plan(){
 const p=byId(PV)||prog(),cur=p.id===S.active.pid,pd=p.phases.map((f,i)=>[f,i]).filter(([f])=>f[4]);if(PPH>=pd.length)PPH=0;const [f]=pd[PPH];
 $('v-plan').innerHTML=`<div class="picker" role="group" aria-label="Choose a program">${P.filter(x=>x.custom||(x.block||1)===1&&(ALLP||!S.kit||x.id===seqOf(p)||x.id===seqOf(prog())||!doable(x,S.kit).miss)).map(x=>`<button data-act="pv" data-id="${x.id}" aria-pressed="${x===p||(!p.custom&&!x.custom&&x.id===seqOf(p))}">${esc(x.name)}${x.id===S.active.pid||(!x.custom&&seqOf(prog())===x.id&&!prog().custom)?' ·  current':''}</button>`).join('')}${S.kit&&S.kit.k!=='gym'?`<button data-act="allp" aria-pressed="false">${ALLP?'Only what I can do':'Show all'}</button>`:''}</div>
 ${''}<div class="box hero ph-h"><div class="kick">${p.days} days a week · ${p.weeks} weeks · ${esc(p.level)} · ${p.kit==='gym'?'Full gym':p.kit==='home'?'Home kit':'No equipment'}</div><h2>${esc(p.name)}</h2>
 <p style="max-width:70ch">${esc(p.sum)}</p>
 <div class="acts">${cur?'<button class="btn ghost" data-act="view" data-v="today">Go to today\'s session</button>':`<button class="btn ${kitMiss(p)?'ghost':''}" data-act="start" data-id="${p.id}">${kitMiss(p)?'Start anyway':'Start this program'}</button>`}<button class="btn ghost" data-act="copy" data-id="${p.id}">Copy as text</button><button class="btn ghost" data-act="copy" data-id="all">Copy all ${P.length} programs</button></div></div>
 ${kitWarn(p)}
 ${blockBox(p)}
 ${targetBox(p)}
 ${p.why&&p.why.length?`<div class="sec"><h3>Why it works</h3><div class="box"><ul class="why">${p.why.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`:''}
 <div class="sec"><h3>How the ${p.weeks} weeks run</h3><div class="box">${timeline(p,cur?S.active.week:0)}</div></div>
 <div class="sec"><h3>The sessions</h3>${pd.length>8?`<div style="max-width:340px;margin-bottom:12px"><label for="pph-sel">Show week</label><select id="pph-sel">${pd.map(([g],i)=>`<option value="${i}" ${i===PPH?'selected':''}>${wks(g)} · ${esc(g[0])}</option>`).join('')}</select></div>`:pd.length>1?`<div class="seg" role="group" aria-label="Choose a block">${pd.map(([g],i)=>`<button data-act="pph" data-i="${i}" aria-pressed="${i===PPH}">${esc(g[0])} · ${wks(g).replace('Weeks','wk').replace('Week','wk')}</button>`).join('')}</div>`:''}
 <div class="daygrid">${f[4].map((d,i)=>`<div class="box dayc"><h3><span>Day ${i+1}</span>${esc(d[0])}</h3>${d[1].map(e=>viewEx(p,e)).map(e=>`<div class="li"><span>${esc(e[0])}${e[4]||e[3]?`<small>${[e[4],e[3]?'rest '+fmtRest(e[3]):''].filter(Boolean).map(esc).join(' · ')}</small>`:''}</span><b>${e[1]} × ${esc(e[2])}</b></div>`).join('')}</div>`).join('')}</div></div>
 <div class="sec"><h3>How to run it</h3><div class="box"><ul class="why">${[...(p.rules||[]),...GEN].map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
}
// ---------- programs ----------
function blockBox(p){const B=blocks(seqOf(p));if(p.custom||B.length<2)return '';const cur=prog(),nx=nextOf(p);
 return `<div class="sec"><h3>Block ${p.block||1} of ${B.length}</h3><div class="seg" role="group" aria-label="Blocks in this sequence">${B.map(x=>`<button data-act="pv" data-id="${esc(x.id)}" aria-pressed="${x===p}">Block ${x.block||1}${x.id===cur.id?' · current':''}</button>`).join('')}</div>
 <div class="box">${p.follows?`<p><b>Why this block follows the last:</b> ${esc(p.follows)}</p>`:(p.block||1)===1?`<p class="muted">The first block in this sequence. Run the blocks back to back: each keeps the goal and changes the stimulus.</p>`:''}
 ${p.key&&p.key.length?`<div class="bk"><span>Key lifts</span><p>${p.key.map(esc).join(' · ')}</p></div>`:''}
 ${p.sets?`<div class="bk"><span>Weekly sets per muscle</span><p>${esc(p.sets)}</p></div>`:''}
 ${p.prog?`<div class="bk"><span>Progression</span><p>${esc(p.prog)}</p></div>`:''}
 ${p.deload?`<div class="bk"><span>Deload</span><p>${esc(p.deload)}</p></div>`:''}
 ${p.bench&&p.bench.length?`<div class="bk"><span>End-of-block tests</span><p>${p.bench.map(esc).join(' · ')}</p></div>`:''}
 ${nx&&cur.id===p.id?`${kitMiss(nx)?kitWarn(nx):''}<div class="acts" style="margin-top:12px"><button class="btn ghost" data-act="start" data-id="${esc(nx.id)}">${kitMiss(nx)?`Start block ${nx.block} anyway`:`Start block ${nx.block} now`}</button></div>`:''}</div></div>`}
function mine(){const C=P.filter(p=>p.custom);$('mine').innerHTML=C.length?`<h2 style="font-size:34px;margin-bottom:12px">Your programs</h2><div class="grid">${C.map(p=>`<article class="box card ${p.id===S.active.pid?'rec':''}"><span class="tag g" style="align-self:start">${p.event?'Event plan':'Imported'}${p.id===S.active.pid?' · current':''}</span><h3>${esc(p.name)}</h3><div class="meta"><span class="tag">${p.days} sessions/wk</span><span class="tag">${p.weeks} weeks</span><span class="tag">${esc(p.level)}</span></div><p class="muted">${esc(p.sum)}</p><div class="mini" aria-hidden="true">${grp(p).map(f=>`<i class="${/deload|taper|recovery/i.test(f[0])?'dl':''}" style="flex:${f[2]-f[1]+1}"></i>`).join('')}</div><div class="acts"><button class="btn ghost" data-act="goplan" data-id="${esc(p.id)}">See full plan</button>${p.id===S.active.pid?'<button class="btn ghost" data-act="view" data-v="today">Current</button>':`<button class="btn" data-act="start" data-id="${esc(p.id)}">Start</button>`}<button class="btn ghost" data-act="delc" data-id="${esc(p.id)}">Delete</button></div></article>`).join('')}</div><div class="acts" style="margin:14px 0 22px"><button class="btn ghost" data-act="openimp">Import another program from Claude</button></div>`:`<p class="small muted" style="margin-bottom:12px">Already have a plan? <button class="link" data-act="openimp">Import it from Claude</button></p>`}
// ---------- progress ----------
let TR=null,ALL=false;
function lineChart(el,pts,lab){
 const W=el.clientWidth||600,H=el.clientHeight||220,pl=44,pr=14,pt=14,pb=26;if(pts.length<2){el.innerHTML='<p class="muted" style="padding-top:20px">Log this at least twice to see a trend.</p>';return}
 const xs=pts.map(p=>pd(p[0]).getTime()),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs)||x0+1,y0=Math.min(...ys)*.97,y1=Math.max(...ys)*1.02;
 const X=t=>pl+(t-x0)/((x1-x0)||1)*(W-pl-pr),Y=v=>pt+(1-(v-y0)/((y1-y0)||1))*(H-pt-pb);
 const d=pts.map((p,i)=>(i?'L':'M')+X(xs[i]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
 const ticks=[y0,(y0+y1)/2,y1];
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(lab)}"><defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--gold);stop-opacity:.35"/><stop offset="1" style="stop-color:var(--gold);stop-opacity:0"/></linearGradient></defs>
 ${ticks.map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2a2d35"/><text x="${pl-8}" y="${Y(v)+4}" text-anchor="end" fill="#71757e" font-size="12">${Math.round(v)}</text>`).join('')}
 <path d="${d} L${X(xs.at(-1))} ${H-pb} L${X(xs[0])} ${H-pb}Z" fill="url(#gf)"/><path d="${d}" fill="none" style="stroke:var(--gold)" stroke-width="2.5" stroke-linejoin="round"/>
 ${pts.map((p,i)=>`<circle cx="${X(xs[i])}" cy="${Y(p[1])}" r="${i===pts.length-1?5:3}" style="fill:${i===pts.length-1?'var(--goldl)':'var(--gold)'}"><title>${esc(short(p[0]))}: ${Math.round(p[1]*10)/10}</title></circle>`).join('')}
 <text x="${pl}" y="${H-6}" fill="#71757e" font-size="12">${esc(short(pts[0][0]))}</text><text x="${W-pr}" y="${H-6}" fill="#71757e" font-size="12" text-anchor="end">${esc(short(pts.at(-1)[0]))}</text></svg>`;
}
function trendPts(n){const o=[];S.logs.forEach(L=>{const x=L.ex.find(e=>e.n===n);if(!x)return;let b=0;x.sets.forEach(s=>{const w=parseFloat(s[0]),r=parseInt(s[1]);if(s[2]&&w>0&&r>0&&r<=12)b=Math.max(b,e1(w,r))});if(b)o.push([L.date,b])});return o.sort((a,b)=>a[0]<b[0]?-1:1)}
function drawCharts(){const t=$('trend');if(t)lineChart(t,trendPts(TR),TR+' estimated max');const b=$('bwc');if(b)lineChart(b,[...S.bw].sort((a,c)=>a.date<c.date?-1:1).map(x=>[x.date,x.kg]),'Bodyweight')}
const RO=new ResizeObserver(()=>{if(VIEW==='progress')drawCharts()});
function progress(){
 const p=prog(),B=bests(),tw=monday(td());
 const wkN=s=>S.logs.filter(l=>monday(l.date)===s).length;
 const weeks=[];for(let i=7;i>=0;i--){const d=pd(tw);d.setDate(d.getDate()-7*i);weeks.push(fmt(d))}
 let streak=0;{const d=pd(tw);if(wkN(fmt(d))<2)d.setDate(d.getDate()-7);while(wkN(fmt(d))>=2){streak++;d.setDate(d.getDate()-7)}}
 const total=S.logs.reduce((t,L)=>t+vol(L),0),recent=Object.values(B).filter(b=>b.date>=ago(30)).length;
 const exs=Object.keys(B).sort((a,b)=>trendPts(b).length-trendPts(a).length||B[b].v-B[a].v);if(!TR||!B[TR])TR=['Back squat','Bench press','Deadlift','Overhead press'].find(n=>trendPts(n).length>1)||exs[0];
 const tp=TR?trendPts(TR):[],chg=tp.length>1?(tp.at(-1)[1]/tp[0][1]-1)*100:0;
 // heat
 const start=pd(tw);start.setDate(start.getDate()-7*15);const dates=new Set(S.logs.map(l=>l.date)),T=td();const cells=[];for(let i=0;i<16*7;i++){const d=new Date(start);d.setDate(d.getDate()+i);const s=fmt(d);cells.push(`<i class="${s>T?'fut':dates.has(s)?'on':''}" title="${esc(nice(s))}"></i>`)}
 // muscles last 7 days
 const M={};S.logs.filter(l=>l.date>=ago(6)).forEach(L=>L.ex.forEach(x=>{const m=muscle(x.n);if(m==='Cardio')return;M[m]=(M[m]||0)+x.sets.filter(s=>s[2]).length}));
 const mm=Object.entries(M).sort((a,b)=>b[1]-a[1]);
 const vw=weeks.map(s=>S.logs.filter(l=>monday(l.date)===s).reduce((t,L)=>t+vol(L),0)),vmax=Math.max(1,...vw);
 const bwS=[...S.bw].sort((a,b)=>a.date<b.date?-1:1),bwL=bwS.at(-1);
 const rel=bwL?['Back squat','Bench press','Deadlift','Overhead press'].filter(n=>B[n]).map(n=>[n,B[n].v/(unit()==='lb'?bwL.kg*2.2046:bwL.kg)]):[];
 const logs=S.logs.map((L,k)=>[L,k]).reverse(),shown=ALL?logs:logs.slice(0,10);
 $('v-progress').innerHTML=`<h2>Your progress</h2>${S.logs.some(l=>l.sample)?'<p class="small dim" style="margin-top:6px">Sample data: it clears when you finish your first real session.</p>':''}
 <div class="kpis"><div class="box kpi"><b>${streak}</b><span>week streak (2+ sessions)</span></div><div class="box kpi"><b>${wkN(tw)}/${p.days}</b><span>sessions this week</span></div><div class="box kpi"><b>${(total/1000).toFixed(1)}</b><span>tonnes lifted${unit()==='lb'?' (thousand lb)':''}</span></div><div class="box kpi"><b>${recent}</b><span>new bests in 30 days</span></div></div>
 <div class="cols2"><div class="box"><div class="dh" style="flex-wrap:wrap"><h3>Strength trend</h3>${exs.length?`<select id="trsel" style="width:auto;margin:0" aria-label="Exercise">${exs.map(n=>`<option ${n===TR?'selected':''}>${esc(n)}</option>`).join('')}</select>`:''}</div>
 ${TR?`<p class="muted small">Estimated 1-rep max from your best set each session</p><p style="margin-top:6px"><span class="big">${Math.round(B[TR].v)} ${unit()}</span> ${tp.length>1?`<span class="${chg>=0?'up':''}" style="font-weight:700">${chg>=0?'+':''}${chg.toFixed(1)}%</span> <span class="small muted">since ${esc(short(tp[0][0]))}</span>`:''}</p><div class="chart" id="trend"></div>`:'<p class="muted">Log a weighted set to see your strength trend.</p>'}</div>
 <div class="box"><h3>Consistency</h3><p class="muted small">Last 16 weeks, one square per day. A filled square means you trained.</p><div class="heat">${cells.join('')}</div>
 <h3 style="margin-top:20px">Volume per week</h3><p class="muted small">Weight × reps of every ticked set, in ${unit()}</p><div class="vbars">${vw.map((v,i)=>`<div style="height:${v/vmax*100}%" title="${Math.round(v).toLocaleString()} ${unit()}"><span>${i===7?'Now':esc(short(weeks[i]))}</span></div>`).join('')}</div></div></div>
 <div class="cols2"><div class="box"><h3>Hard sets per muscle</h3><p class="muted small">Last 7 days. Research points to about 10–20 hard sets a week per muscle for growth (marks at 10 and 20).</p>
 ${mm.length?mm.map(([m,v])=>`<div class="hbar"><span>${esc(m)}</span><div class="t"><i style="width:${Math.min(v/24,1)*100}%;${v<10?'opacity:.55':''}"></i><em style="left:${10/24*100}%"></em><em style="left:${20/24*100}%"></em></div><span>${v}</span></div>`).join(''):'<p class="muted" style="margin-top:10px">No sets in the last 7 days.</p>'}</div>
 <div class="box"><h3>Bodyweight</h3>${bwL?`<p style="margin-top:4px"><span class="big">${bwL.kg} kg</span> ${bwS.length>1?`<span class="small muted">${(bwL.kg-bwS[0].kg>0?'+':'')+(bwL.kg-bwS[0].kg).toFixed(1)} kg since ${esc(short(bwS[0].date))}</span>`:''}</p>`:''}
 <div class="inl"><input id="bwi" inputmode="decimal" placeholder="kg" aria-label="Today's bodyweight in kg"><button class="btn ghost" data-act="bw">Log today</button></div>
 <div class="chart" id="bwc" style="height:180px"></div>
 ${rel.length?`<h3 style="margin-top:14px">Strength to bodyweight</h3>${rel.map(([n,r])=>`<div class="li"><span>${esc(n)}</span><b>${r.toFixed(2)}× bodyweight</b></div>`).join('')}`:''}</div></div>
 <div class="cols2"><div class="box"><h3>Best lifts</h3><p class="muted small">Estimated 1-rep max from sets of 12 or fewer</p>${Object.entries(B).sort((a,b)=>b[1].v-a[1].v).slice(0,10).map(([n,x])=>`<div class="pr"><span>${esc(n)}${x.date>=ago(7)?' <span class="tag g">New</span>':''}<br><span class="small muted">${x.w} ${unit()} × ${x.r} · ${esc(short(x.date))}</span></span><b>${Math.round(x.v)} ${unit()}</b></div>`).join('')||'<p class="muted">No weighted sets yet.</p>'}</div>
 <div class="box"><h3>Session log</h3>${shown.map(([L,k])=>`<div class="row"><span><b>${esc(L.name||'Session')}</b><br><span class="small muted">${esc(nice(L.date))} · ${setsDone(L)} sets · ${Math.round(vol(L)).toLocaleString()} ${unit()}${L.dur?' · '+L.dur+' min':''}</span></span><span class="a"><button class="link" data-act="edit" data-k="${k}">Edit</button><button class="link" style="color:var(--soft)" data-act="del" data-k="${k}" aria-label="Delete this session">Delete</button></span></div>`).join('')||'<p class="muted">No sessions yet.</p>'}
 ${logs.length>10?`<button class="link" data-act="all">${ALL?'Show fewer':'Show all '+logs.length}</button>`:''}</div></div>`;
 RO.disconnect();['trend','bwc'].forEach(i=>$(i)&&RO.observe($(i)));drawCharts();
}
function editLog(k){const L=S.logs[k];dlg(`<div class="dh"><h3>Edit session</h3><button class="link" data-act="close">Cancel</button></div><p class="muted small">${esc(L.name)} · ${esc(nice(L.date))}</p>
 <label for="ed-date" style="margin-top:10px">Date</label><input id="ed-date" type="date" value="${esc(L.date)}" style="padding:8px;margin-top:4px">
 ${L.ex.map((x,i)=>`<h3 style="margin-top:16px;font-size:19px">${esc(x.n)}</h3>${x.sets.map((s,j)=>`<div class="es"><span class="small muted">Set ${j+1}</span><input id="e${i}-${j}-0" value="${esc(s[0])}" inputmode="decimal" aria-label="${esc(x.n)} set ${j+1} weight" placeholder="${unit()}"><input id="e${i}-${j}-1" value="${esc(s[1])}" aria-label="${esc(x.n)} set ${j+1} reps" placeholder="reps"></div>`).join('')}`).join('')}
 <label for="ed-notes" style="margin-top:14px">Notes</label><textarea id="ed-notes">${esc(L.notes||'')}</textarea>
 <button class="btn wide" style="margin-top:14px" data-act="saveedit" data-k="${k}">Save changes</button>`)}
function settings(){dlg(`<div class="dh"><h3>Settings and backup</h3><button class="link" data-act="close">Close</button></div>
 <label>Weight unit</label><div class="seg" style="margin-top:6px"><button data-act="unit" data-u="kg" aria-pressed="${unit()==='kg'}">kg</button><button data-act="unit" data-u="lb" aria-pressed="${unit()==='lb'}">lb</button></div>
 <h3 style="margin-top:10px;font-size:20px">Your own program</h3><p class="small muted">Load any plan you built with Claude: lifting, running, triathlon.</p><div class="acts" style="margin-top:8px"><button class="btn ghost" data-act="openimp">Import from Claude</button></div>
 <h3 style="margin-top:18px;font-size:20px">Back up your logs</h3><p class="small muted">Everything lives in this browser. Save a backup file now and then, or copy the backup code into a note.</p>
 <div class="acts" style="margin-top:10px"><button class="btn ghost" data-act="export">Download backup</button><button class="btn ghost" data-act="copyb">Copy backup code</button></div>
 <h3 style="margin-top:18px;font-size:20px">Restore</h3><label for="imp" style="margin-top:6px">Paste a backup code</label><textarea id="imp" placeholder='{"v":2,...}'></textarea>
 <div class="acts" style="margin-top:8px"><button class="btn ghost" data-act="import">Restore from code</button><label class="btn ghost" style="display:inline-grid;place-items:center;color:var(--ink);font-size:16px">Choose backup file<input type="file" id="impf" accept="application/json,.json" hidden></label></div>
 <h3 style="margin-top:18px;font-size:20px">Start fresh</h3><p class="small muted">Deletes every session, bodyweight entry and swap in this browser. Imported programs stay.</p><button class="btn red" style="margin-top:8px" data-act="reset">Clear all my data</button>`)}
async function exportB(){const fn='training-blocks-backup-'+td()+'.json',data=JSON.stringify(S);let dl=null;try{dl=await window.claude?.use?.('downloads')}catch(e){}
 if(dl){try{await dl.save({filename:fn,data});toast('Backup saved')}catch(e){toast('Download was cancelled. Use Copy backup code instead.')}return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=fn;document.body.appendChild(a);a.click();a.remove();toast('Backup downloaded')}catch(e){copy(data)}}
function restore(txt){try{const o=JSON.parse(txt);if(!o||!Array.isArray(o.logs))throw 0;S=o;S.custom=S.custom||[];syncCustom();S.swap=S.swap||{};S.drafts=S.drafts||{};S.bw=S.bw||[];if(!byId(S.active?.pid))S.active={pid:P[0].id,week:1,day:0};save();dclose();show(VIEW);toast('Backup restored: '+S.logs.length+' sessions')}catch(e){toast('That backup could not be read')}}
/*IMP*/
/*EV*/
// ---------- routing & events ----------
const V=['today','plan','programs','progress'];let VIEW='today';
const R={today,plan,programs,progress};
function show(v){VIEW=v;V.forEach(x=>{$('v-'+x).hidden=x!==v;$('t-'+x).setAttribute('aria-selected',x===v)});R[v]();if(location.hash!=='#'+v){try{history.replaceState(null,'','#'+v)}catch(e){}}}
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){show(b.dataset.v);scrollTo(0,0)}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.closest('#v-today')&&t.dataset.k!=null){draft().ex[t.dataset.i].sets[t.dataset.j][t.dataset.k]=t.value;save()}
 if(t.id==='notes'){draft().notes=t.value;save()}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='pph-sel'){PPH=+t.value;plan();return}
 if(t.id==='ev-date'){EVS.date=t.value;EVS.weeks=0;evPanel();return}
 if(t.id==='ev-wk'){EVS.weeks=+t.value;EVS.date='';evPanel();return}
 if(t.id==='f-kit'){S.kit={k:t.value,have:K_().have||[]};save()}
 if(t.closest('.finder'))programs();
 if(t.id==='trsel'){TR=t.value;progress()}
 if(t.id==='impf'&&t.files[0]){const r=new FileReader();r.onload=()=>restore(r.result);r.readAsText(t.files[0])}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;const A=t.dataset.act,p=prog();
 switch(A){
 case 'tick':{const D=draft(),x=D.ex[t.dataset.i],s=x.sets[t.dataset.j],E=exsFor(p,S.active.week,S.active.day)[t.dataset.i];s[2]=s[2]?0:1;
  if(s[2]&&s[1]===''){const rr=range(E.reps);s[1]=rr?String(rr.hi):E.reps;$('r'+t.dataset.i+'-'+t.dataset.j).value=s[1]}
  if(s[2]&&!D.t0)D.t0=Date.now();
  if(s[2]&&+t.dataset.j===0)x.sets.forEach((z,j)=>{if(j&&!z[2]&&z[0]===''&&s[0]!==''){z[0]=s[0];const el=$('w'+t.dataset.i+'-'+j);if(el)el.value=s[0]}});
  t.setAttribute('aria-pressed',!!s[2]);t.closest('.sr').classList.toggle('done',!!s[2]);const [d,n]=counts();$('ring').innerHTML=ring(d,n);save();
  if(s[2]&&E.rest)rest(E.rest);break}
 case 'addset':{const x=draft().ex[t.dataset.i],l=x.sets.at(-1)||['','',0];x.sets.push([l[0],l[1],0]);save();today();break}
 case 'tool':{const i=t.dataset.i;OPEN[i]=OPEN[i]===t.dataset.t?null:t.dataset.t;today();$('ex'+i)?.scrollIntoView({block:'nearest'});break}
 case 'swap':{const E=exsFor(p,S.active.week,S.active.day)[t.dataset.i],k=p.id+'|'+E.orig;if(t.dataset.to===E.orig)delete S.swap[k];else S.swap[k]=t.dataset.to;OPEN[t.dataset.i]=null;save();today();toast('Swapped to '+t.dataset.to);break}
 case 'day':S.active.day=+t.dataset.day;OPEN={};save();today();break;
 case 'finish':finish(t);break;
 case 'skip':advance();OPEN={};save();today();scrollTo(0,0);break;
 case 'goplan':PV=t.dataset.id;PPH=0;show('plan');scrollTo(0,0);break;
 case 'view':show(t.dataset.v);scrollTo(0,0);break;
 case 'pv':PV=t.dataset.id;PPH=0;plan();break;
 case 'pph':PPH=+t.dataset.i;plan();break;
 case 'copy':copy(t.dataset.id==='all'?P.map(planText).join('\n\n\n'):planText(byId(t.dataset.id)));break;
 case 'start':if(t.dataset.id!==S.active.pid){setActive(byId(t.dataset.id));save();show('today');scrollTo(0,0);toast('Program started: week 1, day 1')}break;
 case 'bw':{const v=parseFloat($('bwi').value);if(!(v>25&&v<350)){toast('Enter your weight in kg');break}S.bw=S.bw.filter(b=>b.date!==td()&&!b.sample);S.bw.push({date:td(),kg:v});save();progress();toast('Bodyweight logged');break}
 case 'all':ALL=!ALL;progress();break;
 case 'edit':editLog(+t.dataset.k);break;
 case 'saveedit':{const L=S.logs[+t.dataset.k];L.ex.forEach((x,i)=>x.sets.forEach((s,j)=>{s[0]=$(`e${i}-${j}-0`).value;s[1]=$(`e${i}-${j}-1`).value;if(s[0]!==''||s[1]!=='')s[2]=1}));L.notes=$('ed-notes').value;const d=$('ed-date').value;if(/^\d{4}-\d\d-\d\d$/.test(d))L.date=d;S.logs.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);save();dclose();progress();toast('Session updated');break}
 case 'del':if(t.dataset.sure){S.logs.splice(+t.dataset.k,1);save();progress();toast('Session deleted')}else{t.dataset.sure=1;t.textContent='Sure?';t.style.color='var(--red)'}break;
 case 'settings':settings();break;
 case 'ev':EVS={id:EVS.id===t.dataset.id?null:t.dataset.id,br:null,date:EVS.date,weeks:EVS.weeks};events();if(EVS.id)$('evp').scrollIntoView({block:'nearest'});break;
 case 'evbr':EVS.br=t.dataset.id;if(!EVS.date&&!EVS.weeks){const b=evById(EVS.id).brackets.find(x=>x.id===EVS.br);EVS.weeks=b&&b.prep?b.prep[1]:12}evPanel();break;
 case 'evclose':EVS.id=null;events();break;
 case 'evbuild':evBuild();break;
 case 'restart':S.active.week=1;S.active.day=0;delete S.active.complete;OPEN={};save();today();scrollTo(0,0);break;
 case 'have':{const K=K_(),h=new Set(K.have);h.has(t.dataset.k)?h.delete(t.dataset.k):h.add(t.dataset.k);S.kit={k:'home',have:[...h]};save();programs();break}
 case 'evhave':EVS.have={...(EVS.have||{}),[t.dataset.k]:!evHas(t.dataset.k)};evPanel();break;
 case 'buildc':if($('dlg').open)dclose();show('programs');impPanel(ctxText(!!t.dataset.ev));$('imp').scrollIntoView({block:'start'});break;
 case 'chkit':show('programs');$('fbox').scrollIntoView({block:'start'});break;
 case 'toev':$('evs').scrollIntoView({block:'start'});break;
 case 'allp':ALLP=!ALLP;plan();break;
 case 'openimp':if($('dlg').open)dclose();window.openImport();break;
 case 'impclose':$('imp').hidden=true;IMP=null;break;
 case 'impcopy':{const ta=$('imp-prompt');try{navigator.clipboard.writeText($('imp-prompt').value).then(()=>toast('Prompt copied. Paste it into Claude with your plan.'),()=>{ta.focus();ta.select();toast('Copying was blocked: the prompt is selected, press copy')})}catch(e){ta.focus();ta.select()}break}
 case 'impcheck':impPreview();break;
 case 'impapply':impApply();break;
 case 'impundo':impUndo();break;
 case 'delc':if(t.dataset.sure){S.custom=S.custom.filter(x=>x.id!==t.dataset.id);syncCustom();if(!byId(S.active.pid))S.active={pid:P[0].id,week:1,day:0};save();programs();toast('Program deleted. Your logged sessions are kept.')}else{t.dataset.sure=1;t.textContent='Tap again to delete'}break;
 case 'close':dclose();break;
 case 'unit':S.unit=t.dataset.u;save();settings();show(VIEW);break;
 case 'export':exportB();break;
 case 'copyb':copy(JSON.stringify(S));break;
 case 'import':restore($('imp').value);break;
 case 'reset':if(t.dataset.sure){S={v:2,active:{pid:S.active.pid,week:1,day:0},logs:[],bw:[],drafts:{},swap:{},unit:S.unit,custom:S.custom||[]};save();dclose();show(VIEW);toast('All data cleared')}else{t.dataset.sure=1;t.textContent='Tap again: this cannot be undone'}break;
 }});
$('rest').addEventListener('click',e=>{const a=e.target.dataset.a;if(!a||!RT)return;if(a==='skip')RT.end=Date.now();else RT.end=Math.max(Date.now()+1000,RT.end+(+a)*1000);tick()});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))dclose()});
const go=()=>{const v=location.hash.slice(1);show(V.includes(v)?v:'today')};
go();addEventListener('hashchange',go);
}
</script>
</body>
</html>
