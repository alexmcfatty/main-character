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
// the army a sensible player brings at each Armoury level (fills the crew space)
function armyFor(M){const sp=ARMY[M-1],out={},add=(k,n)=>{if(n>0&&T[k].unlock<=M)out[k]=(out[k]||0)+n};let left=sp;
 const take=(k,n)=>{if(T[k].unlock>M)return;n=Math.min(n,Math.floor(left/T[k].sp));add(k,n);left-=n*T[k].sp};
 if(M>=4)add('warden',1);
 take('titan',M>=8?1:0);take('heavy',M>=3?Math.round(sp*.22/5):0);take('breaker',M>=2?Math.min(4,1+Math.floor(M/2)):0);
 take('mender',M>=5?1:0);take('glider',M>=5?Math.round(sp*.12/4):0);take('blur',M>=4?Math.round(sp*.08/3):0);take('shade',M>=6?2:0);take('spark',M>=7?2:0);
 const half=Math.floor(left/2);take('brawler',half);take('archer',left);return out}
function simPlan(e,army,mode,r){const plan=[],C=N/2,a0=r()*Math.PI*2,order=[['titan',0],['heavy',0],['warden',.2],['breaker',.8],['glider',1.5],['blur',1.8],['shade',1.8],['brawler',2.2],['archer',2.6],['spark',2.8],['mender',3.2]];
 const spot=a=>{for(let R=N/2-1.8;R<N/2+2;R+=.3){const x=C+Math.cos(a)*R,y=C+Math.sin(a)*R;if(x<-.5||y<-.5||x>N+.5||y>N+.5)break;if(canDeploy(BATTLE,x,y))return [x,y]}return [C+Math.cos(a)*(N/2+.6),C+Math.sin(a)*(N/2+.6)]};
 order.forEach(([k,at])=>{const n=army[k]||0;for(let i=0;i<n;i++){const a=mode==='spread'?a0+(i/n)*Math.PI*2+r()*.3:a0+(r()-.5)*.9;const [x,y]=spot(a);plan.push({k,x,y,at:at+i*.06})}});return plan}
function simRun(o){const M=o.manorLv||1,pw=SIM_PW[o.profile||'typ'],tl=o.troopLvs||{},army=o.army||armyFor(M),seed=o.seed||1;
 const e=o.base?o.base:o.targetId!=null?(o.targetId>=100?genBase(o.seed*131,o.tier||M,.85,'Bounty',100):enemy(o.targetId)):genBase(seed*977+(o.tier||1)*31,o.tier||1,o.frac||.85,'Sim',999);
 const keep=BATTLE,keepR=RND;RND=rng(seed*7+3);
 const b=makeBattle(e,pw,k=>tl[k]||SIM_TL[M-1],999,true);BATTLE=b;b.plan=simPlan(e,army,o.deploy||'focused',rng(seed*13+5));
 let el=0;const dt=1/20;
 try{while(!b.over&&el<150){for(const p of b.plan)if(!p.done&&p.at<=el){p.done=1;b.pick=p.k;deployAt(p.x,p.y)}
   if(b.hero&&b.hero.hp>0&&!b.slamUsed&&b.slamT<=0&&b.b.some(x=>!x.dead&&B[x.t].rng&&dist(b.hero,ctr(x))<3))slam();
   step(dt);el+=dt}
  if(!b.over)finish()}finally{BATTLE=keep;RND=keepR}
 return b.res}
function simGrid(o){o=o||{};const seeds=o.seeds||6,prof=o.profile||'typ',rows=[];
 for(let M=1;M<=MAXM;M++){const row=[];for(let tier=1;tier<=MAXM;tier++){let s=0;for(let k=0;k<seeds;k++){const r=simRun({manorLv:M,tier,frac:.6+.13*(k%4),seed:k+1,profile:prof,deploy:k%2?'spread':'focused'});s+=r.stars}row.push(Math.round(s/seeds*100)/100)}rows.push(row)}
 return rows}
window.siegeSim=simRun;window.siegeBal=BAL;window.siegeSimGrid=simGrid;window.siegeArmy=armyFor;
