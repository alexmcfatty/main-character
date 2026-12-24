// ---------- balance harness (Economy) ----------
// window.siegeSim({manorLv, troopLvs, army, targetId | tier+frac, deploy:'spread'|'focused', seed, profile}) runs one raid
// with no rendering and returns {stars,pct}. window.siegeSimGrid({profile,seeds}) runs every Manor level against every tier.
// Results are written into ECONOMY.md. Nothing here touches the save.
const SIM_TL=[1,2,2,3,3,4,4,5,5,5];   // a typical player's raider level at each Manor level (Intel pace, ECONOMY.md)
// effort profiles: zero real life, a typical week, everything done (power() caps: 45% hp/dmg, readiness 70-100%)
const SIM_PW={
 none:{hp:0,dmg:0,ready:.7,spd:0,time:0,heal:0,slam:false,slamCd:10},
 typ:{hp:20,dmg:18,ready:1,spd:0,time:2,heal:10,slam:false,slamCd:7},
 new:{hp:0,dmg:0,ready:1,spd:0,time:0,heal:0,slam:false,slamCd:10},
 max:{hp:45,dmg:45,ready:1,spd:8,time:8,heal:40,slam:true,slamCd:3}};
// crew space of a base that keeps up with its Manor: 10 + every yard, at the level cap (one behind just after the cap goes up)
const simSpace=M=>10+B.yard.lim[M-1]*B.yard.space[Math.max(1,LVCAP[M-1]-M%2)-1];
// the army a sensible player brings at each Armoury level (fills the crew space)
function armyFor(M){const sp=simSpace(M),out={},add=(k,n)=>{if(n>0&&T[k].unlock<=M)out[k]=(out[k]||0)+n};let left=sp;
 const take=(k,n)=>{if(T[k].unlock>M)return;n=Math.min(n,Math.floor(left/T[k].sp));add(k,n);left-=n*T[k].sp};
 if(M>=4)add('warden',1);
 take('titan',M>=8?1:0);take('heavy',M>=3?Math.max(1,Math.round(sp*.2/5)):0);take('breaker',M>=2?Math.min(6,Math.floor(M/2)+(M>=4?2:1)):0);
 take('mender',M>=5?1:0);take('glider',M>=5?Math.round(sp*.1/4):0);take('blur',M>=4?Math.round(sp*.06/3):0);take('shade',M>=6?2:0);take('spark',M>=7?2:0);take('thief',M>=9?1:0);
 const half=Math.floor(left/2);take('brawler',half);take('archer',left);return out}
// Where they land. A sensible player looks first: of three sides they take the one with the shortest way in for Davo ('focused'),
// tanks in front, breachers behind them, then the crowd, the fragile ones last. 'spread' = all the way round, no plan.
function simPlan(e,army,mode,r){const b=BATTLE,plan=[],C=N/2,order=[['heavy',0],['titan',0],['warden',.5],['breaker',2.5],['brawler',3],['archer',4],['glider',5],['blur',5],['shade',5],['spark',5],['mender',5],['thief',6]];
 const spot=a=>{let last=null;for(let R=N*.8;R>1;R-=.25){const x=C+Math.cos(a)*R,y=C+Math.sin(a)*R;if(canDeploy(b,x,y))last=[x,y];else if(last)break}return last||[C+Math.cos(a)*(b.plot.n/2+1),C+Math.sin(a)*(b.plot.n/2+1)]};
 let a0=r()*Math.PI*2;if(mode!=='spread'){const th=b.b.find(o=>o.t==='th'),pr=spawnProbe(b),nx=navBuild(b,th.i,'brawler',navPower(pr,2.5),0);let bd=1e9;for(let q=0;q<3;q++){const a=r()*Math.PI*2,[x,y]=spot(a);let v=navI(x,y),c=0;for(let k=0;k<200&&nx[v]>=0;k++){v=nx[v];c+=b.nav.obs[v]?20:1}if(c<bd){bd=c;a0=a}}}
 order.forEach(([k,at])=>{const n=army[k]||0;for(let i=0;i<n;i++){const a=mode==='spread'?a0+(i/n)*Math.PI*2+r()*.3:a0+(r()-.5)*.8;const [x,y]=spot(a);plan.push({k,x,y,at:at+i*.12})}});return plan}
const spawnProbe=b=>{const s=tStat('brawler',b.lv('brawler'));return {k:'brawler',dmg:s.dmg,spd:T.brawler.spd}};
function simRun(o){const M=o.manorLv||1,pw=SIM_PW[o.profile||'typ'],tl=o.troopLvs||{},army=o.army||armyFor(M),seed=o.seed||1;
 const e=o.base?o.base:o.targetId!=null?(o.targetId>=100?genBase(o.seed*131,o.tier||M,.85,'Bounty',100):enemy(o.targetId)):genBase(seed*977+(o.tier||1)*31,o.tier||1,o.frac||.85,'Sim',999);
 const keep=BATTLE,keepR=RND;RND=rng(seed*7+3);
 const b=makeBattle(e,pw,k=>tl[k]||SIM_TL[M-1],999,true);BATTLE=b;let el=0;const dt=1/20;
 try{b.plan=simPlan(e,army,o.deploy||'focused',rng(seed*13+5));
  while(!b.over&&el<b.T+15){for(const p of b.plan)if(!p.done&&p.at<=el){p.done=1;b.pick=p.k;if(!deployAt(p.x,p.y)){const d=Math.hypot(p.x-N/2,p.y-N/2)||1;b.pick=p.k;for(let q=1;q<9&&!deployAt(p.x+(p.x-N/2)/d*q*.5,p.y+(p.y-N/2)/d*q*.5);q++);}}
   if(b.hero&&b.hero.hp>0&&!b.slamUsed&&b.slamT<=0){let k=0;for(const x of b.b)if(!x.dead&&B[x.t].rng&&dist(b.hero,ctr(x))<3)k++;if(k>=2||k&&b.hero.hp<b.hero.max*.5)slam()}
   step(dt);el+=dt;if(o.watch)o.watch(b,el)}
  if(!b.over)finish('time')}finally{BATTLE=keep;RND=keepR}
 return b.res}
function simGrid(o){o=o||{};const seeds=o.seeds||6,prof=o.profile||'typ',rows=[];
 for(let M=1;M<=MAXM;M++){const row=[];for(let tier=1;tier<=MAXM;tier++){let s=0;for(let k=0;k<seeds;k++){const r=simRun({manorLv:M,tier,frac:o.frac||.6+.13*(k%4),seed:k+1,profile:prof,deploy:k%2?'spread':'focused'});s+=r.stars}row.push(Math.round(s/seeds*100)/100)}rows.push(row)}
 return rows}
// Re-fit BAL.tt after changing layouts, raiders or defences: siegeFit(seeds) finds the factor per tier that gives a typical player
// about 2 stars at their own level. Prints the row to paste into BAL (about 2 minutes in a browser; faster in jsc, see ECONOMY.md).
function simFit(seeds,only){const S=seeds||24,out=[...BAL.tt];(only||BAL.tt.map((_,i)=>i+1)).forEach(M=>{let lo=.2,hi=3.2;for(let i=0;i<7;i++){const m=Math.sqrt(lo*hi);BAL.tt[M-1]=m;let s=0;for(let k=0;k<S;k++)s+=simRun({manorLv:M,tier:M,seed:k+1,frac:.6+.13*(k%4),deploy:k%4===3?'spread':'focused'}).stars;s/S>2?lo=m:hi=m}out[M-1]=BAL.tt[M-1]=Math.round(Math.sqrt(lo*hi)*100)/100});return out}
window.siegeFit=simFit;window.siegeSim=simRun;window.siegeBal=BAL;window.siegeSimGrid=simGrid;window.siegeArmy=armyFor;
