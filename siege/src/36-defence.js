// ---------- night raid (Economy): gives defences a purpose, offline, no server ----------
// Once a day, on the first open after at least one core directive is done, a typical crew raids YOUR saved village in the
// headless sim (35-sim.js). Defenders never lose anything; holding pays a reward (gold = XP + raids, per the contract).
// 0 stars "Held": +25% of your Hall tier's 3-star loot and +4 runes. 1 star "Held, barely": +15% and +2. 2-3 stars: nothing.
const NIGHT_PAY=[[.25,4],[.15,2]];
const plur=n=>/( ice|'s breath)$/i.test(n)?n:/(x|ch|sh)$/.test(n)?n+'es':n+'s';
function nightRaid(){if(BATTLE||RESULT||EDIT)return false;if(G.def&&G.def.d===today())return false;if(!(life().cd>0))return false;
 const M=thL();let h=7;for(const c of today())h=(h*31+c.charCodeAt(0))|0;
 let r=null;try{r=simRun({manorLv:M,base:{id:300,tl:M,name:'Night raid',b:G.b},profile:'typ',seed:Math.abs(h)%100000+1,deploy:Math.abs(h)%2?'spread':'focused'})}catch(e){console.warn('night raid',e);return false}
 if(!r)return false;const pay=NIGHT_PAY[r.stars]||[0,0],cr=Math.round(LOOT[M-1]*pay[0]),iv=pay[1];
 const nm=a=>{const c={};a.forEach(t=>c[t]=(c[t]||0)+1);return Object.keys(c).map(t=>c[t]>1?`${c[t]} ${plur(B[t].n)}`:B[t].n)};
 G.def={d:today(),stars:r.stars,pct:r.pct,cr,iv,fell:nm((r.fell||[]).slice(0,3)),stood:nm(r.stood||[]),seen:0};
 payDay({n:iv,c:cr});G.loot+=cr;G.intel+=iv;G.iearn+=iv;save();return true}
// show the report once, when nothing else is open
function nightCheck(){if(VIS)return;if(nightRaid()||(G.def&&G.def.d===today()&&!G.def.seen)){if(!MODAL&&!RESULT&&!BATTLE&&!EDIT&&!SEL&&!PLACE){MODAL='night';G.def.seen=1;save();refresh()}}}
