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
 if(D.act==='mind'){mindClaim();refresh();return}
 if(D.act==='kit'){KIT_ON=!KIT_ON&&intel()>=KIT;refresh();return}
 if(D.act==='proj'){buyProject();refresh();return}
 if(D.raid!=null){startRaid(+D.raid);return}
 if(D.tr&&BATTLE){BATTLE.pick=D.tr;document.querySelectorAll('[data-tr]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tr===D.tr));return}
 if(D.act==='slam'&&BATTLE){slam();barUpd();return}
 if(D.act==='end'&&BATTLE){finish();return}
 if(D.act==='back'){RESULT=null;MODAL='raid';RIV=null;refresh();return}
 if(D.act==='home'){RESULT=null;MODAL='';refresh();return}});
$('cv').addEventListener('pointerdown',e=>{if(MODAL||RESULT||EDIT)return;if(BATTLE)deploy(e);else baseTap(e)});
addEventListener('resize',()=>{layout();if(EDIT)editDraw()});
// iOS can report the old size for a moment after turning: lay out again once it settles
addEventListener('orientationchange',()=>{[200,600].forEach(t=>setTimeout(()=>{safeAreas();layout();if(EDIT)editDraw()},t))});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(Math.abs(innerWidth-W)>1||Math.abs(innerHeight-H)>1){safeAreas();layout()}});
// another tab or the hub changed saved data: reload only what Siege reads, keep the current selection, and never yank a panel mid-tap
addEventListener('storage',e=>{const k=e&&e.key;if(k&&!['sg.v1','hub.today.v1','hub.game.v1','mc.opp','sn.v1'].includes(k))return;if(!k||k==='hub.game.v1')applyTheme();if(BATTLE||RESULT)return;
 if((!k||k==='sg.v1')&&!EDIT){const raw=localStorage.getItem('sg.v1');let mine='';try{mine=JSON.stringify(G)}catch(x){}
  if(raw!==mine){const s=SEL&&{t:SEL.t,x:SEL.x,y:SEL.y},mv=SEL&&SEL.moving;G=migrate(get('sg.v1'));SEL=s?G.b.find(o=>o.t===s.t&&o.x===s.x&&o.y===s.y)||null:null;if(SEL&&mv)SEL.moving=true}}
 logDay();softRefresh();if(k==='hub.today.v1')setTimeout(nightCheck,600)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf)}else{last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);if(!BATTLE&&!RESULT){logDay();refresh();setTimeout(nightCheck,600)}}});
logDay();layout();refresh();raf=requestAnimationFrame(loop);setTimeout(nightCheck,900);
window.siegeRender=()=>{layout();if(!BATTLE&&!RESULT){logDay();refresh()}};
// test hooks: run a battle forward without waiting for frames; deploy in grid units; read the economy
window.siegeFast=secs=>{let n=Math.round(secs*60);while(BATTLE&&!BATTLE.over&&n-->0)step(1/60);return BATTLE&&BATTLE.over?{over:1}:BATTLE&&{t:BATTLE.t,pct:pctOf(BATTLE)}};
window.siegeState=()=>({RESULT,MODAL,BATTLE:!!BATTLE,EDIT:!!EDIT});
window.siegeDeploy=(k,x,y)=>{if(!BATTLE)return false;if(k)BATTLE.pick=k;return deployAt(x,y)};
window.siegeEcon=()=>{const g=nextGoal(),p=power();return {credits:credits(),intel:intel(),manor:thL(),armoury:armL(),army:armySize(),troops:{...G.tl},raidsLeft:raidsLeft(),stars:starsTot(),trophies:G.tr,league:leagueOf(G.tr).n,spent:G.spent,rank:rankOf(G.spent).n,goal:g&&{n:g.n,cost:g.cost},power:{pct:powPct(p),hp:p.hp,dmg:p.dmg,ready:p.ready,zones:p.z,today:p.td,disc:p.disc,loot:p.loot}}};
// tap-test hooks: every placed item with its on-screen centre, and what is selected
window.siegeItems=()=>(BATTLE?[]:G.b).map((o,i)=>{const s=B[o.t].sz||1,c=P(o.x+s/2,o.y+s/2),h=pickH(o)-tw*.12-(o.t==='th'?tw*.9:0);return {i,t:o.t,x:o.x,y:o.y,sx:c[0],sy:c[1]-h*.5,gx:c[0],gy:c[1]}});
window.siegeSel=()=>SEL?G.b.indexOf(SEL):-1;
