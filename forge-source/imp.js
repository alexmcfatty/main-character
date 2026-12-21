// ---------- import from Claude ----------
const PROMPT=`You are helping me load a training program into a workout tracker app called "Training blocks" (the Forge). The app shows the plan week by week and lets me log every session. It handles any discipline: weights (sets, reps, load or RPE) and endurance work (swim, bike, run, brick, row) given as duration, distance, zones or pace.

Turn the plan I give you at the end into ONE JSON object in exactly this format:

{
  "app": "forge",
  "v": 1,
  "program": {
    "name": "Ironman build",
    "goal": "endurance",
    "kit": "gym",
    "level": "Intermediate",
    "summary": "One or two sentences on what the plan is and who it suits.",
    "rules": ["Keep easy sessions in zone 2: you should be able to talk."],
    "phases": [
      {
        "name": "Base 1",
        "weeks": [1, 3],
        "focus": "One line on the aim of this block",
        "days": [
          {
            "name": "Mon - Swim + strength",
            "items": [
              {"name": "Swim: technique", "type": "endurance", "target": "2000 m", "intensity": "Zone 2", "note": "4 x 400 m, 30 s rest"},
              {"name": "Back squat", "type": "lift", "sets": 3, "reps": "8", "load": "RPE 7", "rest": 120}
            ]
          },
          {
            "name": "Sat - Brick",
            "items": [
              {"name": "Long ride", "type": "endurance", "target": "2 h 30 min", "intensity": "Zone 2"},
              {"name": "Brick run", "type": "endurance", "target": "20 min", "intensity": "Race pace", "note": "Straight off the bike"}
            ]
          }
        ]
      },
      {"name": "Recovery", "weeks": [4, 4], "focus": "Half volume, everything easy"}
    ]
  }
}

Rules for the JSON:
- "app" is always "forge" and "v" is always 1.
- "goal" is one of: strength, muscle, physique, lean, run, hybrid, athletic, calisthenics, endurance, start.
- "kit" is one of: gym, home, none. "level" is one of: Beginner, Intermediate, Advanced, All levels.
- "phases" are in order and cover every week with no gaps. "weeks" is [first week, last week], and the first phase starts at week 1.
- Start a new phase whenever the sessions change. A phase with no "days" repeats the previous phase's sessions; if its name contains "deload", "recovery" or "taper", the app halves the sets automatically. Halving sets does not shorten a 90-minute ride, so for endurance work write out the sessions of recovery and taper weeks in full.
- "days" lists the sessions in one week of that phase, in order. One entry per session: two sessions on one day are two entries (for example "Tue AM - Bike" and "Tue PM - Run"). Leave rest days out.
- Every item has a "name" and a "type":
  - "lift" for strength work: "sets" (a number), "reps" (text such as "5", "8-10", "AMRAP", "30s", "10/side"), optional "load" (such as "RPE 8", "75%", "60 kg") and optional "rest" in seconds.
  - "endurance" for swim, bike, run, brick, row and walk: "target" (text: a duration, a distance or both, such as "90 min", "40 km", "4 x 8 min"), optional "intensity" (zone, pace, heart rate, power or RPE, such as "Zone 2", "5:10/km", "88% FTP"), and optional "sets" for repeats (for example sets 6 with target "400 m").
  - "other" for mobility, stretching and drills, with a "target" such as "10 min".
- Optional on any item: "note" (short) and "cue" (a one-sentence how-to).
- Use metric units (km, m, kg). Keep item names short and identical across weeks so progress can be tracked (always "Long ride", never "Sunday long ride week 3").
- Write out every week. If the sessions change every week, use one phase per week.

Before you answer: if something essential is missing (how many weeks, what each session contains, or how hard it should be), ask me first. Otherwise reply with the JSON object only, with no commentary and no code fences.

Here is my plan:
`;
const GOALS=['strength','muscle','physique','lean','run','hybrid','athletic','calisthenics','endurance','start'];
let IMP=null,UNDO=null;
function addCustom(p){Object.entries(p.lib||{}).forEach(([n,[m,c]])=>{if(!EX[n])EX[n]={m,c,alt:[]}});const i=P.findIndex(x=>x.id===p.id);if(i>=0)P[i]=p;else P.push(p)}
function syncCustom(){for(let i=P.length-1;i>=0;i--)if(P[i].custom)P.splice(i,1);(S.custom||[]).forEach(addCustom)}
function parseReply(txt){
 const s=String(txt||'').replace(/```[a-z]*/gi,'').replace(/[“”]/g,'"').replace(/[‘’]/g,"'"),a=s.indexOf('{'),b=s.lastIndexOf('}');
 if(a<0||b<a)throw ['No JSON found. Paste Claude\'s whole reply: it should start with { and end with }.'];
 const j=s.slice(a,b+1);try{return JSON.parse(j)}catch(e){try{return JSON.parse(j.replace(/,\s*([}\]])/g,'$1'))}catch(e2){throw ['Claude\'s reply is not valid JSON ('+e.message+'). Ask Claude: "Resend that as one valid JSON object only."']}}
}
const txt=(v,n=200)=>v==null?'':String(v).trim().slice(0,n);
const int=v=>{const n=parseInt(v);return Number.isFinite(n)?n:NaN};
function toProgram(o){
 const E=[],W=[];
 if(o.app&&String(o.app).toLowerCase()!=='forge')throw [`This reply is for the "${txt(o.app,20)}" tool, not the Forge (training). Paste it into that tool instead.`];
 const p=o.program&&typeof o.program==='object'?o.program:o;
 const name=txt(p.name,60);if(!name)E.push('program.name is missing: give the program a name.');
 const ph=p.phases||p.blocks;if(!Array.isArray(ph)||!ph.length)throw [...E,'program.phases is missing or empty: there must be at least one phase with its sessions.'];
 if(ph.length>60)E.push('program.phases: more than 60 phases. Merge weeks that repeat.');
 const lib={},out=[];let wk=0,maxD=0,nl=0,ne=0;
 ph.forEach((f,i)=>{const at=`Phase ${i+1}${f&&f.name?' ("'+txt(f.name,40)+'")':''}`;if(!f||typeof f!=='object'){E.push(at+' is not an object.');return}
  let a,b;const w=f.weeks??f.week;
  if(Array.isArray(w)){a=int(w[0]);b=int(w.length>1?w[1]:w[0])}else if(typeof w==='string'&&/^\s*\d+\s*([-–to]+\s*\d+)?\s*$/.test(w)){const m=w.match(/\d+/g);a=+m[0];b=+(m[1]||m[0])}else if(Number.isFinite(+w)&&w!==''&&w!=null){a=b=+w}else if(f.from!=null){a=int(f.from);b=int(f.to??f.from)}else if(f.length||f.duration_weeks){a=wk+1;b=wk+int(f.length||f.duration_weeks)}else{a=b=wk+1;W.push(at+' had no weeks, so it was set to week '+a+'.')}
  if(!(a>=1&&b>=a)){E.push(`${at}: "weeks" must be [first, last] with first ≤ last.`);return}
  if(a!==wk+1)E.push(wk?`${at}: starts at week ${a}, but the previous phase ended at week ${wk}. Phases must follow on with no gaps or overlaps.`:`${at}: the first phase must start at week 1 (it starts at week ${a}).`);
  wk=b;if(b>104)E.push(`${at}: runs past week 104. Keep a program to two years at most.`);
  const ds=f.days||f.sessions;let days;
  if(ds!=null){if(!Array.isArray(ds)||!ds.length){E.push(`${at}: "days" must be a list of sessions.`);return}
   days=ds.map((d,di)=>{const dn=txt(d&&(d.name||d.day||d.title),50)||'Session '+(di+1);const it=d&&(d.items||d.exercises||d.workout||d.blocks);
    if(!Array.isArray(it)||!it.length){E.push(`${at}, ${dn}: needs an "items" list with at least one exercise or session.`);return [dn,[]]}
    return [dn,it.map((x,xi)=>{const n=txt(x&&(x.name||x.exercise),60);if(!n){E.push(`${at}, ${dn}, item ${xi+1}: missing "name".`);return ['?',1,'',0,'']}
     const ty=/end|cardio|swim|bike|run|cycl|row/i.test(x.type||'')?'e':/other|mob|drill|stretch/i.test(x.type||'')?'o':/lift|strength|weight/i.test(x.type||'')?'l':(x.target!=null&&x.reps==null?'e':'l');
     let sets=x.sets==null?1:int(x.sets);if(!(sets>=1&&sets<=50)){W.push(`${dn}, ${n}: sets "${txt(x.sets,10)}" was not a number from 1 to 50, so 1 was used.`);sets=1}
     const reps=txt(ty==='l'?(x.reps??x.target):(x.target??x.reps??x.duration??x.distance),40)||(ty==='l'?'':'Done');
     if(ty==='l'&&!reps)E.push(`${at}, ${dn}, ${n}: a lift needs "reps".`);
     const rest=x.rest!=null&&Number.isFinite(+x.rest)?Math.max(0,Math.min(600,+x.rest)):ty==='l'?90:0;
     const note=[txt(x.load,40),txt(x.intensity??x.zone??x.pace,50),txt(x.note,120)].filter(Boolean).join(' · ');
     if(ty==='l')nl++;else ne++;
     if(!lib[n])lib[n]=[ty==='l'?guessM(n):ty==='o'?'Mobility':'Cardio',txt(x.cue,200)];
     return [n,sets,reps,rest,note]})]});
   maxD=Math.max(maxD,days.length)}
  else if(!out.length)E.push(`${at}: the first phase must list its "days".`);
  out.push([txt(f.name,40)||'Block '+(i+1),a,b,txt(f.focus??f.rule??f.description,160)||'Follow the sessions as written.',days])});
 if(E.length)throw E;
 const id='c-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30);
 const goal=GOALS.includes(String(p.goal).toLowerCase())?String(p.goal).toLowerCase():'endurance';
 const kit=['gym','home','none'].includes(String(p.kit).toLowerCase())?String(p.kit).toLowerCase():'gym';
 return {W,nl,ne,p:{id,custom:1,name,goal,kit,level:txt(p.level,20)||'All levels',days:maxD,weeks:wk,sum:txt(p.summary??p.sum??p.description,300)||'Your own program, imported from Claude.',why:(Array.isArray(p.why)?p.why:[]).slice(0,8).map(x=>txt(x,300)),rules:(Array.isArray(p.rules)?p.rules:[]).slice(0,10).map(x=>txt(x,200)),phases:out,lib}};
}
function impPanel(ctx){const el=$('imp');el.hidden=false;el.innerHTML=`<div class="dh"><h3>${ctx?'Build it with Claude':'Import a program from Claude'}</h3><button class="link" data-act="impclose">Close</button></div>
 <p class="muted">${ctx?'Claude writes a plan for you and this app runs it. Your goal, days and equipment are already in the prompt.':'Built your own plan with Claude, a coach or a spreadsheet? Lifting and endurance both work: swim, bike, run, brick, sets and reps, many weeks.'}</p>
 <ol class="steps"><li>${ctx?'Copy the prompt, paste it into Claude and answer its questions.':'Copy the prompt and paste it into Claude, followed by your plan, notes or spreadsheet.'}</li><li>Copy Claude's reply and paste it in box 2.</li><li>Check the preview, then add it. It shows under Your programs.</li></ol>
 <label for="imp-prompt">1. The prompt</label><textarea id="imp-prompt" class="mono" readonly style="height:170px"></textarea>
 <div class="acts" style="margin-top:8px"><button class="btn ghost" data-act="impcopy">Copy prompt</button></div>
 <label for="imp-reply" style="margin-top:16px">2. Claude's reply</label><textarea id="imp-reply" placeholder='{"app": "forge", "v": 1, "program": { ... }}' style="min-height:120px"></textarea>
 <div class="acts" style="margin-top:8px"><button class="btn" data-act="impcheck">Check and preview</button></div><div id="imp-out"></div>`;
 $('imp-prompt').value=ctx?PROMPT.replace(/Here is my plan:\s*$/,'About me and the plan I want:\n')+ctx:PROMPT}
function impPreview(){const o=$('imp-out');IMP=null;let r;
 try{r=toProgram(parseReply($('imp-reply').value))}catch(e){const L=Array.isArray(e)?e:['Something went wrong reading that reply.'];o.innerHTML=`<div class="err"><b>Fix ${L.length>1?'these':'this'} first</b><ul>${L.slice(0,12).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${L.length>12?`<p>…and ${L.length-12} more.</p>`:''}<p class="small">Tip: paste the list into Claude and ask it to fix the JSON.</p></div>`;return}
 IMP=r;const p=r.p,ex=byId(p.id),f0=p.phases[0][4];
 const sess=p.phases.reduce((t,f)=>{let d=f[4];if(!d){const k=p.phases.indexOf(f);for(let j=k;j>=0&&!d;j--)d=p.phases[j][4]}return t+(f[2]-f[1]+1)*d.length},0);
 o.innerHTML=`<div class="box" style="margin-top:14px;border-color:var(--gold)"><div class="kick">${ex?'This replaces your program with the same name':'Ready to add'}</div><h3 style="font-size:28px;margin-top:4px">${esc(p.name)}</h3>
 <div class="meta" style="margin-top:8px"><span class="tag">${p.weeks} weeks</span><span class="tag">up to ${p.days} sessions/wk</span><span class="tag">${p.phases.length} phase${p.phases.length>1?'s':''}</span><span class="tag">${sess} sessions in total</span><span class="tag">${r.nl} lifting · ${r.ne} endurance or other items</span></div>
 <p class="muted" style="margin-top:8px">${esc(p.sum)}</p>
 <div style="margin-top:12px">${timeline(p,0)}</div>
 <h3 style="margin-top:14px;font-size:19px">Week 1</h3>${f0.map(d=>`<div class="li"><span>${esc(d[0])}<small>${d[1].map(e=>esc(e[0])).join(' · ')}</small></span><b>${d[1].length} item${d[1].length>1?'s':''}</b></div>`).join('')}
 ${r.W.length?`<p class="small dim" style="margin-top:10px">${r.W.slice(0,5).map(esc).join('<br>')}</p>`:''}
 ${impKit(p)}
 <label style="display:flex;gap:10px;align-items:center;margin-top:14px;color:var(--ink);font-size:16px"><input type="checkbox" id="imp-start" checked style="width:22px;height:22px"> Start it now (week 1, day 1)</label>
 <div class="acts" style="margin-top:12px"><button class="btn" data-act="impapply">${ex?'Replace program':'Add program'}</button><button class="btn ghost" data-act="impclose">Cancel</button></div></div>`;
 o.scrollIntoView({block:'nearest'})}
function impApply(){if(!IMP)return;const p=IMP.p,st=$('imp-start')?.checked;UNDO={custom:JSON.parse(JSON.stringify(S.custom||[])),active:{...S.active},name:p.name};
 S.custom=(S.custom||[]).filter(x=>x.id!==p.id);S.custom.push(p);syncCustom();if(st){S.active={pid:p.id,week:1,day:0};OPEN={}}save();IMP=null;programs();
 $('imp').hidden=false;$('imp').innerHTML=`<div class="dh"><h3>Added: ${esc(p.name)}</h3><button class="link" data-act="impclose">Close</button></div><p class="muted">${st?'It is now your current program.':'Find it under Your programs.'} Changed your mind? Undo works until you reload the page.</p><div class="acts" style="margin-top:10px"><button class="btn ghost" data-act="impundo">Undo</button>${st?'<button class="btn" data-act="view" data-v="today">Go to today\'s session</button>':''}<button class="btn ghost" data-act="goplan" data-id="${esc(p.id)}">See the full plan</button></div>`;toast('Program added')}
function impUndo(){if(!UNDO)return;S.custom=UNDO.custom;S.active=UNDO.active;syncCustom();if(!byId(S.active.pid))S.active={pid:P[0].id,week:1,day:0};save();toast('Undone: '+UNDO.name+' removed');UNDO=null;$('imp').hidden=true;programs()}
window.openImport=()=>{show('programs');impPanel();$('imp').scrollIntoView({block:'start'})};
