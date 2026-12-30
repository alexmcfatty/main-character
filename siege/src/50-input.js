// ---------- input ----------
const uiClose=()=>{if(MODAL==='info'){MODAL=INFOBACK||'';INFOK='';INFOBACK=''}else{if(MODAL==='hello'&&G.tut==null){G.tut=0;save()}MODAL=''}refresh()};
document.addEventListener('click',e=>{const t=e.target.closest('button,[data-act]');if(!t)return;const D=t.dataset,A=D.act;if(VIS){if(A==='exit')try{parent.siegeVisitEnd()}catch(x){}return}
 if(A==='close'&&t.classList.contains('modal')&&e.target!==t)return;
 // layout editor
 if(EDIT){const E=EDIT;
  if(A==='esave'){edSave();return}if(A==='ecancel'){edCancel();return}if(A==='eundo'){edStep(-1);return}if(A==='eredo'){edStep(1);return}
  if(A==='emulti'){E.multi=!E.multi;if(!E.multi)E.sel=new Set();refresh();return}
  if(A==='eclear'){edToTray(G.b.slice());toast('Everything is in the tray. Undo brings it back.');return}
  if(A==='eauto'){edAuto();return}if(D.arm){E.arm=E.arm===D.arm?'':D.arm;E.sel=new Set();if(E.arm)toast(uiS(E.arm)===.5?'Drag on the ground to lay them':'Tap or drag on the ground to place it');refresh();return}
  if(A==='erow'){const o=[...E.sel][0];if(o)E.sel=new Set(wallRow(o));refresh();return}
  if(A==='etray'){edToTray([...E.sel]);return}if(A==='enone'){E.sel=new Set();refresh();return}
  if(A==='eturn'){const g=ghFrom([...E.sel]);ghTurn(g);if(!g.ok){toast('No room to turn them there.');return}g.items.forEach(i=>{i.o.x=g.x+i.dx;i.o.y=g.y+i.dy});edMark();refresh();return}
  if(A!=='undo'&&A!=='tutskip')return}
 // guide and tips
 if(A==='tutskip'){MODAL=MODAL==='hello'?'':MODAL;tutStop();return}
 if(A==='tutagain'){G.tut=0;save();MODAL='hello';refresh();return}
 if(A==='shut'){UIM.shut=D.k;uiKeep();refresh();return}
 // placing and moving
 if(A==='padok'){padOk();return}if(A==='padno'){padNo();return}if(A==='padturn'&&PAD){ghTurn(PAD.gh);refresh();return}
 if(A==='undo'){doUndo();return}
 if(D.buy){uiPlace(D.buy);return}
 if(A==='move'&&SEL){uiMove(ROW||[SEL]);return}
 if(A==='row'&&SEL){ROW=wallRow(SEL);if(ROW.length<2){ROW=null;toast('This one isn\'t part of a row.')}refresh();return}
 if(A==='unrow'){ROW=null;refresh();return}
 if(A==='rowup'&&SEL){WPICK='row';MODAL='up';refresh();return}
 if(A==='edit'){edStart();return}
 // screens
 if(D.rtab){RTAB=D.rtab;refresh();return}
 if(D.ch){const c=+D.ch,nl=nextLevel();LSEL=nl>=0&&chOf(nl)===c?nl:c*CH;refresh();return}
 if(D.lv){LSEL=+D.lv;refresh();return}
 if(D.rv){RSEL=+D.rv;refresh();return}
 if(A==='reriv'){uiFindRivals();RSEL=0;refresh();return}
 if(D.near!=null){const o=NEAR[+D.near];if(o&&G.b.includes(o)){SEL=o;ROW=null;buzz(6);refresh()}return}
 if(D.sel){TSEL=D.sel;TLOOK=0;refresh();return}
 if(D.look){TLOOK=+D.look;refresh();return}
 if(D.lay){LAYK=D.lay;refresh();return}
 if(A==='shuffle'){LSEED=LSEED%97+5;refresh();return}
 if(A==='laysave'){const i=+LAYK[1];saveLayout(i,`Layout ${i+1}`);toast('Saved');refresh();return}
 if(A==='laygo'){const st=UI_STYLES.find(q=>q[0]===LAYK),r=st?applyStyle(LAYK,LSEED):loadLayout(+LAYK[1]);if(r&&r.ok===false){toast(r.why||'That layout wouldn\'t fit.');return}LAYK='now';MODAL='';uiSelClear();camReset();undoToast(`${st?st[1]+' layout':'Layout'} in place`);refresh();return}
 if(D.lm){MODAL='';TAB='base';uiSelClear();SEL=G.b.find(o=>o.t===D.lm)||null;if(SEL){lookAt(SEL);MODAL='life'}refresh();return}
 // ask the app to switch: changing its address does nothing when the address already names that page (iPhone Home Screen app)
 if(D.zone){try{parent.postMessage({mc:'go',v:D.zone},location.origin)}catch(x){}return}
 if(D.tab){SCR={};LSEL=TSEL=null;TLOOK=0;RSEL=0;WPICK='one';uiDrop();if(D.go)RTAB=D.go;if(D.tab==='build'||D.tab==='base'){TAB=D.tab;MODAL='';if(D.tab==='build'){const can=c=>Object.keys(B).some(t=>B[t].cat===c&&canBuy(t));if(!can(CAT))CAT=(CATS.find(c=>can(c[0]))||[CAT])[0]}}else{MODAL=D.tab;TAB='base'}uiSelClear();refresh();return}
 if(A==='goto'){MODAL='';uiDrop();TAB='base';ROW=null;SEL=G.b.find(o=>o.t===D.b)||null;lookAt(SEL);refresh();return}
 if(A==='gotoup'){const o=G.b.find(q=>q.t===D.b);if(!o)return;const back=MODAL==='army'&&D.b==='barracks';uiDrop();TAB='base';ROW=null;SEL=o;lookAt(o);WPICK='one';MODAL='up';UPBACK=back?o:null;refresh();return}
 if(A==='claimall'){claimAll();refresh();return}
 if(D.cat){CAT=D.cat;uiDrop();uiSelClear();TAB='build';MODAL='';refresh();return}
 if(A==='how'){MODAL='how';refresh();return}
 if(D.info){INFOBACK=MODAL==='info'?INFOBACK:MODAL;INFOK=D.info;MODAL='info';refresh();return}
 if(A==='close'){UPBACK=null;uiClose();return}
 if(A==='exit'){try{parent.postMessage({mc:'go',v:'hq'},location.origin)}catch(x){}return}
 if(A==='goal'){UPBACK=null;goRecommend();refresh();return}
 if(A==='cancel'){uiDrop();uiSelClear();refresh();return}
 if(A==='openlife'&&SEL){MODAL='life';refresh();return}
 if(A==='upsheet'&&SEL){UPBACK=null;WPICK=ROW?'row':'one';MODAL='up';if(SEL.t==='th')tutDid('up');refresh();return}
 if(D.wp){WPICK=D.wp;refresh();return}
 if(A==='up'&&SEL){uiUpgrade();return}
 if(D.tup){TSEL=D.tup;TLOOK=0;if(train(D.tup))toast(`${T[D.tup].n} is now level ${tLv(D.tup)}`);refresh();return}
 if(D.claim){const m=MS.find(x=>x[0]===D.claim);if(claim(D.claim))toast(`+${uiN(m[3],'rune')}`);refresh();return}
 if(A==='debrief'){const v=debriefVal();if(debrief())toast(`+${uiN(v,'rune')}`);refresh();return}
 if(A==='mind'){mindClaim();refresh();return}
 if(A==='kit'){KIT_ON=!KIT_ON&&intel()>=KIT;refresh();return}
 if(A==='proj'){buyProject();refresh();return}
 // raids
 if(D.raid!=null){USCOUT=null;TAB='base';uiSelClear();startRaid(+D.raid);if(BATTLE)tutDid('raid');refresh();if(BATTLE)uiLay();return}
 if(D.tr&&BATTLE){BATTLE.pick=D.tr;document.querySelectorAll('[data-tr]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tr===D.tr));return}
 if(A==='slam'&&BATTLE){slam();barUpd();return}
 if(A==='endq'&&BATTLE&&!BATTLE.over){MODAL='end';refresh();return}
 if(A==='end'&&BATTLE){MODAL='';refresh();finish('quit');return}
 if(A==='back'){RTAB=RESULT&&RESULT.e.rival?'rival':'story';const LAST=RESULT&&!RESULT.stars&&!RESULT.e.rival?RESULT.e.id:null;RESULT=null;freshG();MODAL='raid';RIV=null;LSEL=LAST;RSEL=0;SCR={};uiLay(1);refresh();return}
 if(A==='home'){RESULT=null;freshG();MODAL='';TAB='base';uiLay(1);refresh();return}});
let UPBACK=null; // the War Lodge, when its upgrade was opened from Raiders: go back there after
function uiUpgrade(){const o=SEL;if(o.t==='wall'&&WPICK!=='one'){const r=upgradeMany(wallSet(o));if(r.ok)undoToast(`${uiN(r.n,'wall')} upgraded`);else toast(r.why||'Not enough gold.');buzz([15,30,15]);MODAL='';refresh();return}
 if(!upgrade(o)){refresh();return}if(o.t==='th'){MODAL='grew';camReset()}else{MODAL=UPBACK===o?'army':'';UPBACK=null;undoToast(`${B[o.t].n} is now level ${o.l}`)}refresh()}
// ---- the city: tap to select, double-tap to zoom, tap empty ground to put the menus away ----
let TAPT=0,TAPX=0,TAPY=0;
// a thumb is bigger than most things in a packed city: remember what else was under it (one barricade is enough, they share rows)
function nearTap(e,sel){const q=scr(e),R=10,L=[];let w=null,wd=R;
 for(const o of G.b){if(o===sel)continue;const s=B[o.t].sz||1,wall=o.t==='wall',d=polyDist(wall?foot(o.x,o.y,s,0):pickShape(o),q.x,q.y);if(d>R)continue;
  if(wall){if(d<wd){wd=d;w=o}}else{const c=P(o.x+s/2,o.y+s/2);L.push({o,d:d+Math.hypot(q.x-c[0],q.y-c[1]+pickH(o)*.4)*.35})}}
 L.sort((a,b)=>a.d-b.d);const out=L.map(k=>k.o).slice(0,w&&sel.t!=='wall'?1:2);if(w&&sel.t!=='wall')out.push(w);return [sel,...out]}
function uiTap(e){const now=Date.now(),dbl=now-TAPT<320&&Math.hypot(e.clientX-TAPX,e.clientY-TAPY)<28;TAPT=dbl?0:now;TAPX=e.clientX;TAPY=e.clientY;
 if(dbl){let q=scr(e);const z0=CAM.z;if(SEL){const s=uiS(SEL.t),c=P(SEL.x+s/2,SEL.y+s/2);q={x:c[0],y:c[1]}} // the first tap has already slid the view: zoom on the building, not the finger
  if(CAM.z>camDefZ()*1.35)camReset();else{camZoom(CAM.z*1.7,q.x,q.y);if(CAM.z<=z0*1.02)camReset();else if(SEL)camGlide(SEL)}tagSync();return}
 const o=pickAt(e),had=SEL||TAB==='build';ROW=null;TAB='base';SEL=o||null;NEAR=o?nearTap(e,o):[];if(SEL)buzz(6);if(SEL||had)refresh();if(SEL)camGlide(SEL)}
// before the first raider lands: tap a building to see what it is and how far it reaches
function uiScout(e){const q=scr(e),g=inv(q.x,q.y),L=BATTLE.b.filter(o=>!o.dead&&o.t!=='wall').sort((a,b)=>b.x+b.y+uiS(b.t)-a.x-a.y-uiS(a.t));
 const hit=L.find(o=>inPoly(pickShape(o),q.x,q.y));if(!hit)return false;USCOUT=USCOUT===hit?null:hit;buzz(6);barUpd();padSync();return true}
$('cv').addEventListener('pointerdown',e=>{if(MODAL||RESULT||EDIT||PAD)return;if(!BATTLE){uiTap(e);return}
 if(!BATTLE.uiTip){BATTLE.uiTip=1;barUpd()}if(!BATTLE.started&&uiScout(e))return;const n=BATTLE.tr.length;deploy(e);if(BATTLE&&BATTLE.tr.length>n){if(USCOUT)USCOUT=null;if(!n)barUpd();tutDid('drop');padSync()}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(VIS){try{parent.siegeVisitEnd()}catch(x){}return}if(MODAL)uiClose();else if(PAD)padNo();else if(EDIT)return;else if(SEL||TAB==='build'){uiSelClear();TAB='base';refresh()}});
addEventListener('resize',()=>{uiLay();padSync()});
// iOS can report the old size for a moment after turning: lay out again once it settles
addEventListener('orientationchange',()=>{[200,600].forEach(t=>setTimeout(()=>{safeAreas();uiLay();padSync()},t))});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(Math.abs(innerWidth-W)>1||Math.abs(innerHeight-H)>1){safeAreas();uiLay()}});
// another tab or the hub changed saved data: reload only what Siege reads, keep the current selection, and never yank a panel mid-tap
addEventListener('storage',e=>{const k=e&&e.key;if(k&&!['sg.v1','hub.today.v1','hub.game.v1','mc.opp','sn.v1'].includes(k))return;if(!k||k==='hub.game.v1')applyTheme();if(BATTLE||RESULT||EDIT){if((!k||k==='sg.v1')&&localStorage.getItem('sg.v1')!==JSON.stringify(G))LATE=true;return}
 if(!k||k==='sg.v1'){const raw=localStorage.getItem('sg.v1');let mine='';try{mine=JSON.stringify(G)}catch(x){}
  if(raw!==mine){const s=SEL&&{t:SEL.t,x:SEL.x,y:SEL.y},mv=SEL&&SEL.moving;G=migrate(get('sg.v1'));UNDO=[];ROW=null;if(PAD&&PAD.mode==='move')uiDrop();SEL=s?G.b.find(o=>o.t===s.t&&o.x===s.x&&o.y===s.y)||null:null;if(SEL&&mv&&PAD)SEL.moving=true}}
 logDay();softRefresh();if(k==='hub.today.v1')setTimeout(nightCheck,600)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf)}else{last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);if(!BATTLE&&!RESULT&&!EDIT){logDay();refresh();setTimeout(nightCheck,600)}}});
logDay();layout();refresh();raf=requestAnimationFrame(loop);tutBegin();setTimeout(nightCheck,900);
window.siegeRender=()=>{uiLay();if(!BATTLE&&!RESULT&&!EDIT){logDay();refresh()}};
// test hooks: run a battle forward without waiting for frames; deploy in grid units; read the economy
window.siegeFast=secs=>{let n=Math.round(secs*60);while(BATTLE&&!BATTLE.over&&n-->0)step(1/60);return BATTLE&&BATTLE.over?{over:1}:BATTLE&&{t:BATTLE.t,pct:pctOf(BATTLE)}};
// a picture of the block for a profile card
window.siegeShot=(w,h)=>scoutPaint({b:G.b,M:thL(),opt:{w,h}});
// the same picture once every building in it has loaded (used by the hub's profiles)
window.siegeShotReady=async(w,h)=>{let u='';for(let i=0;i<40;i++){const m=VKMISS;u=siegeShot(w,h);if(VKMISS===m)break;await new Promise(r=>setTimeout(r,300))}return u};
window.siegeState=()=>({RESULT,MODAL,BATTLE:!!BATTLE,EDIT:!!EDIT});
window.siegeDeploy=(k,x,y)=>{if(!BATTLE)return false;if(k)BATTLE.pick=k;return deployAt(x,y)};
window.siegeEcon=()=>{const g=nextGoal(),p=power();return {credits:credits(),intel:intel(),manor:thL(),armoury:armL(),army:armySize(),troops:{...G.tl},raidsLeft:raidsLeft(),stars:starsTot(),trophies:G.tr,league:leagueOf(G.tr).n,spent:G.spent,rank:rankOf(G.spent).n,goal:g&&{n:g.n,cost:g.cost},power:{pct:powPct(p),hp:p.hp,dmg:p.dmg,ready:p.ready,zones:p.z,today:p.td,disc:p.disc,loot:p.loot}}};
// tap-test hooks: every placed item with its on-screen centre, and what is selected
window.siegeItems=()=>(BATTLE?[]:G.b).map((o,i)=>{const s=B[o.t].sz||1,c=P(o.x+s/2,o.y+s/2),h=pickH(o)-tw*.12-(o.t==='th'?tw*.9:0);return {i,t:o.t,x:o.x,y:o.y,sx:c[0],sy:c[1]-h*.5,gx:c[0],gy:c[1]}});
window.siegeArt=(k,w,l,S)=>w==='b'?buildPic(k,l,S):heroPortrait(k,l,S);
window.siegeFull=(k,l,pose,q,S)=>{const z=HERO.sz(l),r=HERO.render(k,l,false,pose,q,S/175*z,S>150),c=document.createElement('canvas');c.width=S*1.1;c.height=S;c.getContext('2d').drawImage(r.c,S*.5-r.ax,S*.93-r.ay);return c.toDataURL()};
window.siegeSel=()=>SEL?G.b.indexOf(SEL):-1;
