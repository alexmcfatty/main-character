// ---------- input ----------
document.addEventListener('click',e=>{const t=e.target.closest('button,[data-act]');if(!t)return;const D=t.dataset;
 if(D.act==='close'&&t.classList.contains('modal')&&e.target!==t)return;
 if(D.act==='edit'){editStart();return}
 if(D.act==='esave'){editEnd(true);return}
 if(D.act==='ecancel'){editEnd(false);return}
 if(D.rtab){RTAB=D.rtab;refresh();return}
 if(D.tab){if(EDIT)editEnd(false);MODAL=D.tab==='base'?'':D.tab;SEL=null;PLACE=null;refresh();return}
 if(D.cat){CAT=D.cat;PLACE=null;refresh();return}
 if(D.act==='how'){MODAL='how';refresh();return}
 if(D.info){INFOBACK=MODAL;INFOK=D.info;MODAL='info';refresh();return}
 if(D.act==='close'){if(MODAL==='info'){MODAL=INFOBACK||'';INFOK='';INFOBACK=''}else MODAL='';refresh();return}
 if(D.act==='exit'){try{parent.location.hash='hq'}catch(x){}return}
 if(D.act==='goal'){goRecommend();refresh();return}
 if(D.buy){PLACE=PLACE===D.buy?null:D.buy;SEL=null;refresh();return}
 if(D.act==='cancel'){if(SEL)delete SEL.moving;SEL=null;PLACE=null;refresh();return}
 if(D.act==='move'&&SEL){SEL.moving=true;refresh();return}
 if(D.act==='up'&&SEL){upgrade(SEL);refresh();return}
 if(D.tup){train(D.tup);refresh();return}
 if(D.claim){claim(D.claim);refresh();return}
 if(D.act==='debrief'){debrief();refresh();return}
 if(D.raid!=null){startRaid(+D.raid);return}
 if(D.tr&&BATTLE){BATTLE.pick=D.tr;document.querySelectorAll('[data-tr]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tr===D.tr));return}
 if(D.act==='slam'&&BATTLE){slam();barUpd();return}
 if(D.act==='end'&&BATTLE){finish();return}
 if(D.act==='back'){RESULT=null;MODAL='raid';RIV=null;refresh();return}
 if(D.act==='home'){RESULT=null;MODAL='';refresh();return}});
$('cv').addEventListener('pointerdown',e=>{if(MODAL||RESULT||EDIT)return;if(BATTLE)deploy(e);else baseTap(e)});
addEventListener('resize',()=>{layout();if(EDIT)editDraw()});
addEventListener('orientationchange',()=>setTimeout(layout,200));
addEventListener('storage',e=>{if(BATTLE||RESULT)return;if(!e||e.key==='sg.v1'){G=migrate(get('sg.v1'));SEL=null;PLACE=null}logDay();refresh()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf)}else{last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);if(!BATTLE&&!RESULT){logDay();refresh()}}});
logDay();layout();refresh();raf=requestAnimationFrame(loop);
window.siegeRender=()=>{layout();if(!BATTLE&&!RESULT){logDay();refresh()}};
// test hooks: run a battle forward without waiting for frames; deploy in grid units; read the economy
window.siegeFast=secs=>{let n=Math.round(secs*60);while(BATTLE&&!BATTLE.over&&n-->0)step(1/60);return BATTLE&&BATTLE.over?{over:1}:BATTLE&&{t:BATTLE.t,pct:pctOf(BATTLE)}};
window.siegeState=()=>({RESULT,MODAL,BATTLE:!!BATTLE,EDIT:!!EDIT});
window.siegeDeploy=(k,x,y)=>{if(!BATTLE)return false;if(k)BATTLE.pick=k;return deployAt(x,y)};
window.siegeEcon=()=>{const g=nextGoal(),p=power();return {credits:credits(),intel:intel(),manor:thL(),armoury:armL(),army:armySize(),troops:{...G.tl},raidsLeft:raidsLeft(),stars:starsTot(),trophies:G.tr,league:leagueOf(G.tr).n,spent:G.spent,rank:rankOf(G.spent).n,goal:g&&{n:g.n,cost:g.cost},power:{pct:powPct(p),hp:p.hp,dmg:p.dmg,ready:p.ready,zones:p.z,today:p.td,disc:p.disc,loot:p.loot}}};
