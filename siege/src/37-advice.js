// ---------- the suggested upgrade ----------
// Rates everything you could buy by real strength gained per credit, so the pick is the best next move even when that means saving up.
// Strength is counted in "level 1 Ballistas". A defence is worth sqrt(damage a second x health), more with longer reach.
// Walls are judged as a whole set (one stronger piece changes nothing), the next Hall by what it lets you build.
// Checked in the raid simulator against the old picker: see "Suggested upgrade" in ECONOMY.md.
const ADV={fx:{kennel:.5,mortar:3,flak:.6,hose:5},      // damage that isn't a plain single hit: wolves die, boulders splash, harpoons only hit flyers, the horn stalls
 day:55,raid:[7,16,22,28,36,44,47,50,53,57],            // credits a day at each Hall: real life + raids (ECONOMY.md section 4)
 eff:.011,                                              // strength a typical credit buys, to value future credits
 wall:.15};                                             // a full set of closed barricades, as a share of all your defences
const advRaw=t=>{const d=B[t];return Math.sqrt(d.dmg[0]/d.rate*(d.dogs||1)*(ADV.fx[t]||1)*d.hp[0])*Math.sqrt(d.rng/B.cannon.rng)*(d.air===1?1.1:1)};
const advV=t=>advRaw(t)/advRaw('cannon');
const advFull=m=>DEFS.reduce((a,t)=>a+limOf(t,m)*advV(t),0)*Math.pow(GROW,LVCAP[m-1]-1);   // every defence built and topped up at Hall m
// strength gained by taking a t from level l to l+1 (l = 0: a new one) at Hall m
function advGain(t,l,m){const D=advFull(m),A=D*.8,d=B[t],c=d.cost[Math.min(l,d.cost.length-1)];
 if(d.cat==='def')return advV(t)*(l?Math.pow(GROW,l)-Math.pow(GROW,l-1):1);
 if(t==='yard')return A*.7*(d.space[l]-(l?d.space[l-1]:0))/armySize();
 if(t==='barracks')return A*((l<TMAX?.125:0)+.1*Object.keys(T).filter(k=>T[k].unlock===l+1).length+(l===9?.7*LODGE10/armySize():0));
 if(t==='vault')return (d.loot[l]-(l?d.loot[l-1]:0))*ADV.raid[m-1]*21*ADV.eff+21*ADV.eff;       // three weeks of extra loot and daily gold
 if(d.cat==='trap')return .008*c;
 const p=d.perk||{};if(d.perk)return Math.max(.0002*c,p.intel?.002*c:A*(.001*((p.dmg||0)+(p.hp||0))+.001*(p.spd||0)+.004*(p.time||0)));
 return (t==='flats'?.0015:.0002)*c}
const advWallHp=l=>B.wall.hp[l]/B.wall.hp[l-1]-1;
// everything on offer at Hall m. next = only what Hall m+1 adds
function advOpts(m,next){const out=[],M=next?m+1:m,add=(t,l,n,o)=>out.push({t,l,n,o,c:B[t].cost[l]*n,g:advGain(t,l,M)*n}),W=ADV.wall*advFull(M),wl=limOf('wall',M);
 Object.keys(B).forEach(t=>{if(t==='th'||t==='wall'||B[t].cat==='life')return;const from=next?Math.max(count(t),limOf(t,m)):count(t),n=limOf(t,M)-from;if(n>0)for(let i=0;i<(next?n:1);i++)add(t,0,1)});
 const low={};G.b.forEach(o=>{const t=o.t;if(t==='th'||t==='wall'||B[t].cat==='life'||o.l>=(B[t].max||6)||o.l>=capL(t,M)||next&&o.l<capL(t,m))return;if(next)add(t,o.l,1,o);else if(!low[t]||o.l<low[t].l)low[t]=o});
 Object.keys(low).forEach(t=>add(t,low[t].l,1,low[t]));
 // the first walls close the rooms, the last few hardly matter: hence the square
 const have=count('wall'),miss=wl-Math.max(have,next?limOf('wall',m):0),top=LVCAP[M-1];if(miss>0)out.push({t:'wall',l:0,n:miss,c:miss,g:W*(miss/wl)**2/Math.pow(GROW,top-1)});
 const by={};G.b.forEach(o=>{if(o.t==='wall'&&o.l<capL('wall',M)&&!(next&&o.l<capL('wall',m)))(by[o.l]=by[o.l]||[]).push(o)});
 const l=Math.min(...Object.keys(by).map(Number));if(isFinite(l)){const q=by[l];out.push({t:'wall',l,n:q.length,o:q[0],c:B.wall.cost[l]*q.length,g:W*q.length/wl*Math.pow(GROW,l-top)*advWallHp(l)})}
 return out}
// the next Hall is worth its best run of new things, with the price of the Hall shared across them
function advManor(m){let g=advFull(m)*.0125,c=B.th.cost[m],best=g/c;advOpts(m,true).sort((a,b)=>b.g/b.c-a.g/a.c).forEach(x=>{g+=x.g;c+=x.c;best=Math.max(best,g/c)});return best}
function recommend(){const m=thL(),cr=credits(),off=1-power().disc/100,inc=ADV.day+ADV.raid[m-1],P1=c=>Math.max(1,Math.round(c*off));
 const all=advOpts(m).map(x=>({...x,cost:x.t==='wall'?P1(x.c/x.n)*x.n:P1(x.c),e:x.g/x.c}));if(m<MAXM)all.push({t:'th',cost:price(B.th.cost[m]),e:advManor(m)});
 if(!all.length)return null;
 // a small nudge towards what you can have sooner: 2% a day of saving
 all.forEach(x=>{x.v=x.e/(1+.02*Math.max(0,x.cost-cr)/inc)});const x=all.sort((a,b)=>b.v-a.v)[0],d=B[x.t],an=/^[AEIOU]/.test(d.n)?'an':'a',mk={mine:'Set a Fire Pot',spikes:'Dig a Spike Pit',oil:'Lay some Black Ice',tree:'Plant a Pine'}[x.t],up=x.l>0;let n,why,act;
 if(x.t==='th'){const nu=manorUnlocks(m).slice(0,3);n=`Upgrade your Hall to level ${m+1}`;act={k:'th'};why=`Opens up ${nu.slice(0,-1).join(', ')} and ${nu[nu.length-1]}. Worth more than anything left at this level.`}
 else if(x.t==='wall'){act=up?{k:'up',o:x.o,all:1}:{k:'buy',t:'wall'};n=up?`Upgrade ${uiN(x.n,'wall')} to level ${x.l+1}`:`Lay ${x.n} more ${x.n>1?'walls':'wall'}`;why=up?'Your defences are ahead of your walls now. This buys them more time to shoot.':'Closed rooms around your defences are cheap and slow every raid down.'}
 else{act=up?{k:'up',o:x.o}:{k:'buy',t:x.t};n=up?`Upgrade ${d.n} to level ${x.l+1}`:x.t==='flats'?'Build more huts':mk||`Build ${an} ${d.n}`;
  why=d.cat==='def'?(up?'25% more damage and health. The most strength for your gold right now.':'A whole extra defence beats any upgrade at this price.'):x.t==='barracks'?(()=>{const k=Object.keys(T).find(q=>T[q].unlock===x.l+1);return k?`Unlocks ${T[k].n}${x.l<TMAX?` and level ${x.l+1} warriors`:''}.`:x.l===9?`Room for ${LODGE10} more crew on every raid.`:'Lets your warriors train further.'})():x.t==='yard'?`Room for ${d.space[x.l]-(up?d.space[x.l-1]:0)} more crew on every raid.`:x.t==='vault'?'More gold from every raid, so everything after it comes sooner.':d.cat==='trap'?'A cheap surprise for anyone who gets in.':d.perk?'A small boost to every raid.':'Finishes off this level.'}
 return {n,why,act,cost:x.cost,have:cr,num:x.n||1,e:x.e}}
