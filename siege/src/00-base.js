// Siege: a night-city base and raid game fuelled by real life (no API; everything pre-built and local, synced as sg.v1).
// Credits = 1 per 10 XP + raid loot. Raids = 1 free + 1 per directive done today, max 4. Streak = troop health, level = damage.
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
// Visit mode: the hub opens this page with window.SIEGE_VISIT = {tag, sb} so someone can look around another player's block.
// Every read and write goes through get and put, so a visit can't see or touch your own save. Traps stay secret, like in a raid.
const VIS=window.SIEGE_VISIT||null;
const VSAVE=VIS&&(()=>{const s=VIS.sb||{},b=(Array.isArray(s.b)?s.b:[]).slice(0,700).map(o=>Array.isArray(o)?{t:o[0],x:o[1],y:o[2],l:o[3]}:o).filter(o=>o&&!['mine','spikes','oil'].includes(o.t));
 return JSON.stringify({v:(s.v|0)>=4||b.some(o=>o.t==='yard')?4:3,b,tr:s.tr|0,tl:s.tl||{},raids:1})})();
const get=k=>{if(VIS)return k==='sg.v1'?JSON.parse(VSAVE):null;try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const put=(k,v)=>{if(VIS)return;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz=p=>{try{navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive&&navigator.vibrate(p||12)}catch(e){}};

