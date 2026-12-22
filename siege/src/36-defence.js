// ---------- night raid (Economy): gives defences a purpose, offline, no server ----------
// Once a day, on the first open after at least one core directive is done, a typical crew raids YOUR saved block in the
// headless sim (35-sim.js). Defenders never lose anything; holding pays a reward (credits = XP + raids, per the contract).
// 0 stars "Held": +25% of your Manor tier's 3-star loot and +4 Intel. 1 star "Held, barely": +15% and +2. 2-3 stars: nothing.
const NIGHT_PAY=[[.25,4],[.15,2]];
const DEFN={cannon:'Turret',tower:'Sniper nest',mortar:'Mortar pit'};
function nightRaid(){if(BATTLE||RESULT||EDIT)return false;if(G.def&&G.def.d===today())return false;if(!(life().cd>0))return false;
 const M=thL();let h=7;for(const c of today())h=(h*31+c.charCodeAt(0))|0;
 let r=null;try{r=simRun({manorLv:M,base:{id:300,tl:M,name:'Night raid',b:G.b},profile:'typ',seed:Math.abs(h)%100000+1,deploy:Math.abs(h)%2?'spread':'focused'})}catch(e){console.warn('night raid',e);return false}
 if(!r)return false;const pay=NIGHT_PAY[r.stars]||[0,0],cr=Math.round(LOOT[M-1]*pay[0]),iv=pay[1];
 const nm=a=>{const c={};a.forEach(t=>c[t]=(c[t]||0)+1);return Object.keys(c).map(t=>c[t]>1?`${c[t]} ${DEFN[t]}s`:DEFN[t])};
 G.def={d:today(),stars:r.stars,pct:r.pct,cr,iv,fell:nm((r.fell||[]).slice(0,3)),stood:nm(r.stood||[]),seen:0};
 G.loot+=cr;G.intel+=iv;G.iearn+=iv;save();return true}
// show the report once, when nothing else is open
function nightCheck(){if(nightRaid()||(G.def&&G.def.d===today()&&!G.def.seen)){if(!MODAL&&!RESULT&&!BATTLE&&!EDIT&&!SEL&&!PLACE){MODAL='night';G.def.seen=1;save();refresh()}}}
