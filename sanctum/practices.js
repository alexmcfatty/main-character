// The mind practices in sn.v1: loading, saving, and what counts as done. Built into both the Standards page and the Games and Chess page.
// sn.v1: { sample?, p:[{id,n,s,w?,auto?}], done:{date:[ids]}, g:{date:[3]}, j:{date:text}, mind? } · w = weekdays it applies to, 0 = Sunday
// mind = { d:{date:{type,score,best,lvl,r}}, lv:{type:1-10}, bonus:{date:'pb'|'streak'|'trio', joined by +}, c:{date:[puzzle,slips,secs]}, cr, w:{date:[guesses,hard]}, wh? } · see plans/mind-challenge-siege.md
let S;try{S=JSON.parse(localStorage.getItem('sn.v1'))}catch(e){}
// a new player starts empty and picks Mind only or Faith and mind; old sample data is cleared, real lists are never marked sample
if(S&&S.sample){S=null;try{localStorage.removeItem('sn.v1')}catch(e){}}
if(!S||!Array.isArray(S.p))S={p:[],done:{},g:{},j:{}};
S.done=S.done||{};S.g=S.g||{};S.j=S.j||{};
const save=()=>{try{syncPV()}catch(e){}try{localStorage.setItem('sn.v1',JSON.stringify(S))}catch(e){}};
// The hub ticks practices too (Today list and the + sheet), so always start a change from the saved copy, never a stale one in memory
let WDAY='';const fresh=()=>{try{const o=JSON.parse(localStorage.getItem('sn.v1'));if(o&&Array.isArray(o.p))S=o}catch(e){}};
addEventListener('storage',e=>{if(e.key==='sn.v1'||e.key==null){fresh();render()}});
const clearSample=()=>{if(S.sample){delete S.sample;S.done={};S.g={};S.j={}}};
const due=d=>S.p.filter(p=>!Array.isArray(p.w)||!p.w.length||p.w.includes(dow(d)));
const isOn=(id,d)=>(S.done[d]||[]).includes(id);
const streak=id=>{let n=0,i=isOn(id,td())?0:1,guard=0;while(guard++<400){const d=td(i),p=S.p.find(x=>x.id===id);if(p&&Array.isArray(p.w)&&p.w.length&&!p.w.includes(dow(d))){i++;continue}if(!isOn(id,d))break;n++;i++}return n};
// which practices the Reflect box ticks, whatever they're called: 'g' = three gratitudes (Reflect: journaling is recommended, never forced),
// 'j' = journal only, 'both' = a practice whose own name asks for gratitudes and a journal
const rKind=p=>{const n=String(p&&p.n||''),g=/gratitud|grateful|thankful/i.test(n),j=/journal|diary/i.test(n);return g&&j?'both':j&&!/^reflect/i.test(n)?'j':g||/^reflect/i.test(n)?'g':''};
const reflectId=()=>(S.p.find(p=>rKind(p))||{}).id;
// g: three gratitudes, all different, none the same as the day before's. j: a journal entry of 20+ words
const gNorm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const dayBefore=d=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
function reflectState(d){const g=(S.g[d]||[]).map(gNorm),y=new Set(((S.g||{})[dayBefore(d)]||[]).map(gNorm).filter(Boolean)),filled=g.filter(Boolean);
 const dup=filled.length!==new Set(filled).size,rep=filled.filter(x=>y.has(x)),jw=String(S.j[d]||'').trim().split(/\s+/).filter(w=>/[a-z0-9]/i.test(w)).length;
 return {filled:filled.length,dup,rep,jw,g:filled.length===3&&!dup&&!rep.length,j:jw>=20,ok:filled.length===3&&!dup&&!rep.length&&jw>=20}}
const rOK=(p,st)=>{const k=rKind(p);return k==='g'?st.g:k==='j'?st.j:st.ok};
function syncReflect(d=td()){const st=reflectState(d),a=S.done[d]=S.done[d]||[];S.p.filter(p=>rKind(p)).forEach(p=>{const ok=p.fw===d||rOK(p,st),i=a.indexOf(p.id);if(ok&&i<0)a.push(p.id);if(!ok&&i>-1)a.splice(i,1)})}
// ---------- proof: XP only for what you can show ----------
// pv[date] = practice ids proven that day. Reflect: three gratitudes. Reading: a logged reading with a real summary.
// The Mind challenge: a scored game. Anything else: ticked plus a short written note (nt[date][id], 3+ words).
// Ticks alone still keep the streak. Nothing written here is ever shown to anyone else; only the counts are.
const words=t=>String(t||'').trim().split(/\s+/).filter(w=>/[a-z0-9]/i.test(w)).length;
const isReadP=p=>!!p&&!rKind(p)&&/read|scripture|bible|wisdom|devotion/i.test(p.n);
const readId=()=>(S.p.find(isReadP)||{}).id;
function proven(id,d){const p=S.p.find(x=>x.id===id);if(!p)return false;if(p.fw===d||id===mindId())return isOn(id,d);if(rKind(p))return isOn(id,d);
 if(isReadP(p))return !!(S.rd&&S.rd.log&&S.rd.log[d]&&S.rd.log[d].ok);return isOn(id,d)&&words(((S.nt||{})[d]||{})[id])>=3}
function syncPV(){if(!S||!Array.isArray(S.p))return;const d=td();S.pv=S.pv||{};
 const rid=readId();if(rid&&proven(rid,d)){const a=S.done[d]=S.done[d]||[];if(!a.includes(rid))a.push(rid)}
 S.pv[d]=S.p.filter(p=>proven(p.id,d)).map(p=>p.id);
 const cut=td(60);Object.keys(S.pv).forEach(k=>{if(k<cut)delete S.pv[k]})}

const mindId=()=>(S.p.find(p=>p&&(p.auto==='mind'||/^mind challenge/i.test(p.n||'')))||{}).id;
const mindPractice=()=>({id:'pm'+Date.now().toString(36),n:'Mind challenge',s:'Brain game, chess puzzle or word; ticks itself',auto:'mind'});
// the phone itself is fine (people start work on it); it's the scrolling that costs the morning
if(!S.sample&&S.p.some(p=>p.n==='Phone-free first hour')){S.p.forEach(p=>{if(p.n==='Phone-free first hour'){p.n='No socials first hour';if(!p.s||/^No scrolling until/.test(p.s))p.s='No scrolling. Straight into work or your side hustle is fine'}});save()}
// 24 Dec 2026: Reflect used to need a 20-word journal too. Refresh its note, and give back the last three days where the gratitudes were written.
if(!S.sample&&!S.rf3){S.rf3=1;S.p.forEach(p=>{if(/^(Three gratitudes and one line|Gratitudes and a few lines), written below$/.test(p.s||''))p.s='Three things you\'re grateful for, written below'});
 [1,2,3].forEach(i=>{const d=td(i),st=reflectState(d);S.p.filter(p=>rKind(p)==='g').forEach(p=>{if(!st.g)return;const a=S.done[d]=S.done[d]||[];if(a.includes(p.id))return;a.push(p.id);S.pv=S.pv||{};const v=S.pv[d]=S.pv[d]||[];if(!v.includes(p.id))v.push(p.id)})});save()}
// 26 Dec 2026: an app left open overnight could save the day before's words again under the new day. Take those copies out once (the original
// day keeps them): whole-entry copies from the last week, and any box today that is word for word yesterday's.
if(!S.sample&&!S.rf4){S.rf4=1;S.g=S.g||{};S.j=S.j||{};for(let i=0;i<7;i++){const d=td(i),y=td(i+1),g=S.g[d]||[],yg=S.g[y]||[],same=k=>!!g[k]&&g[k]===yg[k],jj=!!S.j[d]&&S.j[d]===S.j[y];
 if(!i){if(g.length)S.g[d]=g.map((x,k)=>same(k)?'':x);if(jj)S.j[d]=''}
 else if(g.some(Boolean)&&JSON.stringify(g)===JSON.stringify(yg)&&(S.j[d]||'')===(S.j[y]||'')){delete S.g[d];delete S.j[d]}}save()}
if(!S.sample){const b=JSON.stringify(S.done[td()]||[]);syncReflect();if(JSON.stringify(S.done[td()]||[])!==b)save()}
