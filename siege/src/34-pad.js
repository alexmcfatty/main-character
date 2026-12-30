// ---------- the map layer of the menus: ghosts you drag into place, barricade painting, the layout editor, the name tag over a
// selected building, scouting ranges, scout pictures of whole bases, and the first-time guide ----------
// PAD: what is being placed or moved right now. {mode:'place',t,gh} | {mode:'move',list,gh} | {mode:'paint',t,n,cost}
// gh (ghost): {items:[{t,l,o,dx,dy}], x,y, ok, occ}. EDIT: the layout editor (see edStart). ROW: a selected line of barricades.
let PAD=null,ROW=null,USCOUT=null,PSTROKE=null;
const uiPlot=()=>typeof myPlot==='function'?myPlot():{n:N,a:0,b:N};
const uiS=t=>B[t].sz||1;
const uiMulti=t=>limOf(t)>1&&!['yard','vault'].includes(t);
function uiOcc(skip){const m=new Set();G.b.forEach(o=>{if(!skip||!skip.has(o))cellsOf(o).forEach(k=>m.add(k))});return m}
function uiFree(t,x,y,m){const s=uiS(t),p=uiPlot();return x>=p.a&&y>=p.a&&x+s<=p.b&&y+s<=p.b&&cellsAt(x,y,s).every(k=>!m.has(k))}
// a sensible free spot: close to where you're looking, with a lane around it if there's room
function uiSpot(t,m,near){if(!near&&!EDIT&&typeof spotFor==='function'){const q=spotFor(t);if(q){const x=q.x!=null?q.x:q[0],y=q.y!=null?q.y:q[1];if(uiFree(t,x,y,m))return {x,y}}}
 const s=uiS(t),v=CAM.view,g=near||inv((v.l+v.r)/2,(v.t+v.b)/2),p=uiPlot();let best=null,bd=1e9;
 for(let x=p.a;x+s<=p.b;x+=.5)for(let y=p.a;y+s<=p.b;y+=.5){const d=Math.hypot(x+s/2-g.x,y+s/2-g.y);if(d>=bd||!uiFree(t,x,y,m))continue;
  const tight=!near&&s>=1&&cellsAt(x-.5,y-.5,s+1).some(k=>m.has(k))?2.5:0;if(d+tight<bd){bd=d+tight;best={x,y}}}
 return best}

// ---- ghosts ----
function ghMake(items,x,y){const gh={items,x,y,ok:true};gh.occ=uiOcc(new Set(items.map(i=>i.o).filter(Boolean)));ghCheck(gh);return gh}
function ghFrom(list){const x=Math.min(...list.map(o=>o.x)),y=Math.min(...list.map(o=>o.y));return ghMake(list.map(o=>({t:o.t,l:o.l,o,dx:o.x-x,dy:o.y-y})),x,y)}
function ghCheck(gh){gh.ok=true;gh.items.forEach(i=>{i.ok=uiFree(i.t,gh.x+i.dx,gh.y+i.dy,gh.occ);if(!i.ok)gh.ok=false})}
function ghBox(gh){let w=0,h=0;gh.items.forEach(i=>{const s=uiS(i.t);w=Math.max(w,i.dx+s);h=Math.max(h,i.dy+s)});return {w,h}}
function ghMove(gh,x,y){const b=ghBox(gh),p=uiPlot(),c=(v,s)=>Math.max(p.a,Math.min(p.b-s,Math.round(v*2)/2));x=c(x,b.w);y=c(y,b.h);if(x===gh.x&&y===gh.y)return false;gh.x=x;gh.y=y;ghCheck(gh);buzz(4);return true}
function ghNear(gh,q){return gh.items.some(i=>{const s=uiS(i.t),c=P(gh.x+i.dx+s/2,gh.y+i.dy+s/2),r=Math.max(34,tw*s*.6);return Math.hypot(q.x-c[0],(q.y-c[1]+tw*s*.25))<r})}
function ghTurn(gh){const b=ghBox(gh),cx0=gh.x+b.w/2,cy0=gh.y+b.h/2;gh.items.forEach(i=>{const s=uiS(i.t);[i.dx,i.dy]=[i.dy,b.w-i.dx-s]});const n=ghBox(gh);gh.x=1e9;ghMove(gh,cx0-n.w/2,cy0-n.h/2)}

// ---- starting and finishing ----
function uiDrop(){if(SEL)delete SEL.moving;PAD=null;PLACE=null;PSTROKE=null}
function uiPlace(t){uiDrop();SEL=null;ROW=null;MODAL='';TAB='base';uiSeen(t);
 if(uiS(t)===.5&&limOf(t)>3){PLACE=t;PAD={mode:'paint',t,n:0,cost:0};refresh();return true}
 const m=uiOcc(),s=uiSpot(t,m);if(!s){toast('No room left. Move something first, or upgrade your Hall for more land.');refresh();return false}
 PLACE=t;PAD={mode:'place',t,n:0,gh:ghMake([{t,l:1,dx:0,dy:0}],s.x,s.y)};padShow(PAD.gh);refresh();return true}
function uiMove(list){uiDrop();MODAL='';SEL=list.includes(SEL)?SEL:list[0];SEL.moving=true;PAD={mode:'move',list,gh:ghFrom(list)};refresh()}
// bring a ghost on screen if it's hidden behind the edge
function padShow(gh){const b=ghBox(gh),p=P(gh.x+b.w/2,gh.y+b.h/2),l=SAFE[3]+90,r=innerWidth-SAFE[1]-90,t=SAFE[0]+90,m=innerHeight-SAFE[2]-120,dx=p[0]<l?l-p[0]:p[0]>r?r-p[0]:0,dy=p[1]<t?t-p[1]:p[1]>m?m-p[1]:0;if(dx||dy)camPan(dx,dy)}
function padOk(){const p=PAD;if(!p||!p.gh)return;const g=p.gh;if(!g.ok){toast('No room there. Drag it to a clear spot.');buzz([20,40,20]);return}
 if(p.mode==='move'){tutDid('move');const list=p.list,o0=g.items[0],same=g.items.every(i=>i.o.x===g.x+i.dx&&i.o.y===g.y+i.dy);
  if(!same){if(list.length===1){const r=moveTo(list[0],g.x,g.y);if(!r.ok){toast(r.why);return}}
   else{const dx=g.x+o0.dx-o0.o.x,dy=g.y+o0.dy-o0.o.y;if(g.items.every(i=>i.o.x+dx===g.x+i.dx&&i.o.y+dy===g.y+i.dy)){const r=moveMany(list,dx,dy);if(!r.ok){toast(r.why);return}}
    else{pushUndo('turning a row');g.items.forEach(i=>{i.o.x=g.x+i.dx;i.o.y=g.y+i.dy});save()}}
   undoToast('Moved')}
  const s=SEL;uiDrop();SEL=s;refresh();return}
 const t=p.t,r=placeAt(t,g.x,g.y);if(!r.ok){toast(r.why||'Not there.');return}
 const s=uiS(t),q=P(g.x+s/2,g.y+s/2);burst(q[0],q[1],'#d6b56d',12);buzz([10,20,10]);p.n++;tutDid('place',t);
 if(uiMulti(t)&&canBuy(t)){const m=uiOcc(),n=uiSpot(t,m,{x:g.x+s/2,y:g.y+s/2});if(n){p.gh=ghMake([{t,l:1,dx:0,dy:0}],n.x,n.y);padShow(p.gh);refresh();return}}
 uiDrop();SEL=r.o||null;undoToast(`${B[t].n} built`);refresh()}
function padNo(){const n=PAD&&PAD.n,t=PAD&&PAD.t,mv=PAD&&PAD.mode==='move';const s=SEL;uiDrop();SEL=mv?s:null;if(n&&t)undoToast(t==='wall'?`${uiN(n,'wall')} laid`:`${n} built`);refresh()}
function undoToast(msg){toast(msg,typeof undo==='function'&&undoLabel()?'undo':'')}
function doUndo(){if(EDIT){edStep(-1);return}const r=undo();uiSelClear();if(PAD&&PAD.mode==='paint'){PAD.n=0;PAD.cost=0}else uiDrop();toast(r.ok?'Undone':'Nothing to undo');refresh()}
let NEAR=[]; // what was under the last tap: [picked, others...]
function uiSelClear(){SEL=null;ROW=null;NEAR=[]}

// ---- painting a row: the finger draws a straight line on the grid; go three cells sideways and it turns the corner ----
function strokeStart(c,t){return {t,a:c,base:[],axis:'',run:[],cells:[],occ:uiOcc()}}
function strokeTo(s,c){const dx=c[0]-s.a[0],dy=c[1]-s.a[1],ax=Math.abs(dx),ay=Math.abs(dy);if(!s.axis&&(ax||ay))s.axis=ax>=ay?'x':'y';
 const on=s.axis==='x'?dx:dy,off=s.axis==='x'?dy:dx,line=(a,n,axis)=>{const r=[],d=Math.sign(n);for(let i=0;i<=Math.abs(n);i++)r.push(axis==='x'?[a[0]+i*d,a[1]]:[a[0],a[1]+i*d]);return r};
 if(s.axis&&Math.abs(off)>=3&&Math.abs(on)>=1){s.base=s.base.concat(line(s.a,on,s.axis));s.a=s.axis==='x'?[c[0],s.a[1]]:[s.a[0],c[1]];s.axis=s.axis==='x'?'y':'x';s.run=line(s.a,s.axis==='x'?c[0]-s.a[0]:c[1]-s.a[1],s.axis)}
 else s.run=s.axis?line(s.a,on,s.axis):[c];
 const seen=new Set(),out=[],room=EDIT?edTrayN(s.t):limOf(s.t)-count(s.t),each=EDIT?0:buyCost(s.t);let cr=EDIT?1:credits();s.stop='';
 for(const q of s.base.concat(s.run)){const k=q[0]+','+q[1];if(seen.has(k))continue;seen.add(k);if(!uiFree(s.t,q[0]/2,q[1]/2,s.occ))continue;
  if(out.length>=room){s.stop=EDIT?'':`That's all ${limOf(s.t)} for Hall ${thL()}.`;break}if(cr<each){s.stop='Out of gold.';break}cr-=each;out.push([q[0]/2,q[1]/2])}
 s.cells=out;s.cost=out.length*each}
function strokeEnd(s){if(!s.cells.length){const q=s.base.concat(s.run).pop();toast(s.stop||(q&&fitWhy(s.t,q[0]/2,q[1]/2))||'No room there.');buzz([15,30,15]);return}
 if(EDIT){edPut(s.t,s.cells);return}
 paintStart(s.t);const r=paintWalls(s.cells,s.t);paintEnd();if(r.n){PAD.n+=r.n;PAD.cost+=r.cost||0;buzz([10,20,10]);tutDid('paint',s.t)}if(s.stop||r.why&&r.stop)toast(s.stop||r.why);if(!canBuy(s.t)){padNo();return}refresh()}

// ---- the layer itself: a see-through canvas over the city. It only takes touches while something is being placed or arranged ----
{const c=document.createElement('canvas');c.id='pad';c.hidden=true;const t=document.createElement('div');t.id='tag';t.hidden=true;document.body.append(c,t);
 const PT=new Map();let D=null;
 const cell=q=>{const g=inv(q.x,q.y);return [Math.floor(g.x*2),Math.floor(g.y*2)]};
 const pair=()=>{const [a,b]=[...PT.values()];return {d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
 const grab=(gh,q)=>{const g=inv(q.x,q.y);return {k:'gh',gh,ox:g.x-gh.x,oy:g.y-gh.y}};
 c.addEventListener('pointerdown',e=>{if(!PAD&&!EDIT)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(x){}const q=scr(e);PT.set(e.pointerId,q);
  if(PT.size===2){if(D&&D.k==='box')D.box=null;if(D&&D.k==='lift'&&EDIT)EDIT.gh=null;PSTROKE=null;const p=pair();D={k:'pinch',d0:p.d,z0:CAM.z,x:p.x,y:p.y};return}
  if(PT.size>2)return;D={k:'pan',x:q.x,y:q.y};
  if(PAD){if(PAD.mode==='paint'){PSTROKE=strokeStart(cell(q),PAD.t);strokeTo(PSTROKE,cell(q));D={k:'paint'};hudSoon()}else if(ghNear(PAD.gh,q))D=grab(PAD.gh,q)}
  else{const E=EDIT;if(E.arm){if(uiS(E.arm)===.5){PSTROKE=strokeStart(cell(q),E.arm);strokeTo(PSTROKE,cell(q));D={k:'paint'}}else{const s=uiS(E.arm),g=inv(q.x,q.y);E.gh=ghMake([{t:E.arm,l:edTrayTop(E.arm).l,dx:0,dy:0}],0,0);ghMove(E.gh,g.x-s/2,g.y-s/2);D={k:'drop',gh:E.gh,ox:s/2,oy:s/2}}}
   else{const o=pickAt(e);if(o)D={k:'lift',o};else if(E.multi)D={k:'box',x0:q.x,y0:q.y,x1:q.x,y1:q.y}}}
  D.sx=q.x;D.sy=q.y;D.id=e.pointerId;D.type=e.pointerType});
 c.addEventListener('pointermove',e=>{const q0=PT.get(e.pointerId);if(!q0||!D)return;const q=scr(e);PT.set(e.pointerId,q);
  if(D.k==='pinch'){if(PT.size<2)return;const p=pair();camPan(p.x-D.x,p.y-D.y);camZoom(D.z0*p.d/D.d0,p.x,p.y);D.x=p.x;D.y=p.y;return}
  if(D.id!==e.pointerId)return;if(!D.mv&&Math.hypot(q.x-D.sx,q.y-D.sy)>(D.type==='mouse'?4:8))D.mv=1;
  if(D.k==='paint'){if(!PSTROKE)return;const n=PSTROKE.cells.length;strokeTo(PSTROKE,cell(q));if(PSTROKE.cells.length!==n){buzz(3);hudSoon()}return}
  if(D.k==='box'){D.x1=q.x;D.y1=q.y;D.box=D.mv?D:null;UIBOX=D.box;return}
  if(!D.mv&&D.k!=='drop')return;
  if(D.k==='lift'){const E=EDIT,list=E.sel.has(D.o)?[...E.sel]:[D.o];if(!E.sel.has(D.o))E.sel=new Set(list);E.gh=ghFrom(list);buzz(8);const s0=inv(D.sx,D.sy);D={...D,k:'gh',gh:E.gh,ox:s0.x-E.gh.x,oy:s0.y-E.gh.y,ed:1};refresh()}
  if(D.k==='gh'||D.k==='drop'){const g=inv(q.x,q.y);D.q=q;ghMove(D.gh,g.x-D.ox,g.y-D.oy);return}
  if(D.k==='pan'){camPan(q.x-D.x,q.y-D.y);D.x=q.x;D.y=q.y}});
 const up=e=>{if(!PT.has(e.pointerId))return;const q=PT.get(e.pointerId);PT.delete(e.pointerId);const d=D;if(PT.size){if(d&&d.k==='pinch'){const r=[...PT.entries()][0];D={k:'pan',x:r[1].x,y:r[1].y,sx:r[1].x,sy:r[1].y,id:r[0],mv:1}}return}D=null;if(!d)return;
  const off=e.type==='pointercancel';
  if(d.k==='paint'){const s=PSTROKE;PSTROKE=null;if(s&&!off)strokeEnd(s);hudSoon();return}
  if(PAD){if(d.k==='pan'&&!d.mv&&!off&&PAD.gh){const g=inv(q.x,q.y),b=ghBox(PAD.gh);ghMove(PAD.gh,g.x-b.w/2,g.y-b.h/2)}return}
  const E=EDIT;if(!E)return;
  if(d.k==='drop'){const g=E.gh;E.gh=null;if(!off&&g.ok)edPut(E.arm,[[g.x,g.y]]);else if(!off)toast('No room there.');refresh();return}
  if(d.k==='gh'&&d.ed){const g=E.gh;E.gh=null;if(g&&g.ok&&!off){g.items.forEach(i=>{i.o.x=g.x+i.dx;i.o.y=g.y+i.dy});edMark();buzz(8)}else if(!off){toast('No room there, so it went back.');buzz([15,30,15])}refresh();return}
  if(d.k==='lift'&&!d.mv){if(E.multi){E.sel.has(d.o)?E.sel.delete(d.o):E.sel.add(d.o)}else E.sel=E.sel.size===1&&E.sel.has(d.o)?new Set():new Set([d.o]);buzz(6);refresh();return}
  if(d.k==='box'&&d.box){const l=Math.min(d.x0,d.x1),r=Math.max(d.x0,d.x1),a=Math.min(d.y0,d.y1),b=Math.max(d.y0,d.y1);G.b.forEach(o=>{const s=uiS(o.t),p=P(o.x+s/2,o.y+s/2);if(p[0]>=l&&p[0]<=r&&p[1]>=a&&p[1]<=b)E.sel.add(o)});UIBOX=null;refresh();return}
  if(!d.mv&&!off&&E.sel.size){E.sel=new Set();refresh()}};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('wheel',e=>{e.preventDefault();camZoom(CAM.z*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.clientX,e.clientY)},{passive:false});
 // dragging near the edge of the screen slides the city along
 window.__padEdge=()=>{if(!D||!D.q||D.k!=='gh'&&D.k!=='drop')return;const q=D.q,m=34,v=CAM.view,dx=q.x<v.l+m?7:q.x>v.r-m?-7:0,dy=q.y<v.t+m*.6?6:q.y>v.b-m*.3?-6:0;if(dx||dy){camPan(dx,dy);const g=inv(q.x,q.y);ghMove(D.gh,g.x-D.ox,g.y-D.oy)}}}
let UIBOX=null,HUDT=0;function hudSoon(){if(HUDT)return;HUDT=setTimeout(()=>{HUDT=0;hud()},60)}

// ---- drawing on that layer ----
let PADON=0;
function padFoot(g,x,y,s,ok,line){const f=foot(x,y,s,0);g.beginPath();f.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=ok?'rgba(98,214,159,.34)':'rgba(224,86,91,.42)';g.fill();if(line){g.lineWidth=1.5;g.strokeStyle=ok?'#7ff0bb':'#ff8a8a';g.stroke()}}
function padOutline(g,o,c){const f=foot(o.x,o.y,uiS(o.t),0);g.beginPath();f.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle='rgba(241,217,153,.26)';g.fill();g.lineWidth=2;g.strokeStyle=c||'#f1d999';g.stroke()}
function padGhost(g,gh){const one=gh.items.length===1,list=gh.items.map(i=>({t:i.t,l:i.l,x:gh.x+i.dx,y:gh.y+i.dy,ok:i.ok,hp:1,max:1,ang:null})).sort((a,b)=>a.x+a.y-b.x-b.y);
 list.forEach(o=>padFoot(g,o.x,o.y,uiS(o.t),o.ok,one||list.length<60));padWalls(list);list.forEach(o=>{try{drawB(o,{alpha:o.ok?.95:.55})}catch(e){}});
 if(one&&B[list[0].t].rng)fzRange(list[0]);
 const b=ghBox(gh),c=P(gh.x+b.w/2,gh.y+b.h/2),r=(b.w+b.h)/2*tw*.5+tw*.32,k=RM?0:Math.sin(TIME*5)*2;g.fillStyle=gh.ok?'#7ff0bb':'#ff8a8a';
 [[1,.5],[-1,.5],[-1,-.5],[1,-.5]].forEach(([x,y])=>{const px=c[0]+x*(r*.72+k),py=c[1]+y*(r*.72+k),a=Math.atan2(y,x);g.save();g.translate(px,py);g.rotate(a);g.beginPath();g.moveTo(8,0);g.lineTo(-3,-6);g.lineTo(-3,6);g.closePath();g.fill();g.restore()})}
// ghost barricades join up with each other and with the ones already standing
function padWalls(list){try{if(list.some(o=>o.t==='wall')&&typeof ARW!=='undefined'){arWallMask(list[0]);list.forEach(o=>{if(o.t==='wall')ARW.s.add(o.x+','+o.y)});ARW.dirty=1}}catch(e){}}
function padDraw(){const c=$('pad'),d=Math.min(2,devicePixelRatio||1),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const g=c.getContext('2d'),keep=cx;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,innerWidth,innerHeight);g.globalAlpha=1;cx=g;
 try{if(PAD||EDIT){const p=uiPlot(),f=[P(p.a,p.a),P(p.b,p.a),P(p.b,p.b),P(p.a,p.b)];g.beginPath();f.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.strokeStyle='rgba(241,217,153,.75)';g.lineWidth=2;g.setLineDash([10,6]);g.stroke();g.setLineDash([])}
  if(EDIT){EDIT.sel.forEach(o=>padOutline(g,o));if(EDIT.gh)padGhost(g,EDIT.gh)}
  if(PSTROKE){const L=PSTROKE.cells.map(([x,y])=>({t:PSTROKE.t,l:EDIT?1:1,x,y,ok:true,hp:1,max:1}));L.forEach(o=>padFoot(g,o.x,o.y,uiS(o.t),true,1));L.sort((a,b)=>a.x+a.y-b.x-b.y);padWalls(L);L.forEach(o=>drawB(o,{alpha:.9}))}
  if(PAD&&PAD.gh)padGhost(g,PAD.gh);
  if(UIBOX){g.fillStyle='rgba(241,217,153,.14)';g.strokeStyle='#f1d999';g.lineWidth=1.5;g.setLineDash([6,4]);const b=UIBOX;g.beginPath();g.rect(Math.min(b.x0,b.x1),Math.min(b.y0,b.y1),Math.abs(b.x1-b.x0),Math.abs(b.y1-b.y0));g.fill();g.stroke();g.setLineDash([])}
  if(USCOUT&&BATTLE&&!BATTLE.started){padOutline(g,USCOUT);if(uiScoutRange(USCOUT))fzRange(USCOUT)}}
 catch(e){if(!padDraw.e){padDraw.e=1;console.error(e)}}finally{cx=keep;if(typeof ARW!=='undefined'&&ARW.dirty){ARW.dirty=0;ARW.t=-1}}}
const uiScoutRange=o=>B[o.t]&&B[o.t].rng&&!(B[o.t].hid&&!o.up);
// name and level float over whatever is selected, and follow the camera
function tagSync(){const t=$('tag'),o=BATTLE?(BATTLE.started?null:USCOUT):SEL;if(!o||MODAL||RESULT||PAD||EDIT){if(!t.hidden)t.hidden=true;return}
 const hid=BATTLE&&B[o.t].hid,multi=(B[o.t].max||6)>1,n=ROW?`${ROW.length} walls`:hid?'Mossy mound':B[o.t].n,sub=ROW?'':hid?'':multi?`Level ${o.l}`:'',key=n+'|'+sub+'|'+(BATTLE?1:0);
 if(t.dataset.k!==key){t.dataset.k=key;t.innerHTML=`<b>${esc(n)}</b>${sub?`<span>${sub}</span>`:''}`}
 const was=t.hidden;t.hidden=false;if(was||tagSync.o!==o){t.classList.remove('in');void t.offsetWidth;t.classList.add('in');tagSync.o=o}
 const s=uiS(o.t),p=P(o.x+s/2,o.y+s/2),y=p[1]-pickH(o)-10,w=t.offsetWidth/2,v=[SAFE[3]+8,SAFE[0]+34,innerWidth-SAFE[1]-8];
 t.style.transform=`translate(${Math.round(Math.max(v[0]+w,Math.min(v[2]-w,p[0]))-w)}px,${Math.round(Math.max(v[1],y)-t.offsetHeight)}px)`}
// runs only while there's something to draw or follow
// the camera's window: in a raid, only the clear area between the top bar and the raider cards, so the whole block shows
function uiLay(reset){layout();if(BATTLE||RESULT){const c=document.querySelector('#dock .troops'),h=c?innerHeight-c.getBoundingClientRect().top:innerHeight<500?104:120;CAM.view={...CAM.view,t:SAFE[0]+60,b:innerHeight-h-8};CAM.mode=true;SPR.clear();camReset();if(CAM.z!==1){camSet(1);camCenter(N/2-.5,N/2-.5);paintBg()}}else if(reset)camReset()}
function padSync(){const c=$('pad'),live=!!(PAD||EDIT),draw=live||!!(USCOUT&&BATTLE&&!BATTLE.started);c.hidden=!draw;c.classList.toggle('on',live);tagSync();coachSync();
 const need=draw||!$('tag').hidden||!!UCOACH;if(need&&!PADON){PADON=1;requestAnimationFrame(padTick)}}
function padTick(){const ok=$('go-ok');if(ok&&PAD&&PAD.gh)ok.classList.toggle('bad',!PAD.gh.ok);const live=!$('pad').hidden;if(window.__padEdge)__padEdge();if(live)padDraw();tagSync();coachSync();if(live||!$('tag').hidden||UCOACH)requestAnimationFrame(padTick);else PADON=0}

// ---------- layout editor ----------
// Works on the real city: positions change as you go, nothing is saved until Save. Trayed buildings leave G.b while editing,
// so nothing else may save() during an edit (the storage and visibility handlers in 50-input.js skip it).
function edStart(){if(BATTLE)return;uiDrop();uiSelClear();MODAL='';TAB='base';EDIT={all:G.b.slice(),sel:new Set(),multi:false,arm:'',gh:null,hist:[],hi:0};EDIT.orig=edSnap();EDIT.hist=[EDIT.orig];refresh()}
const edSnap=()=>{const on=new Set(G.b);return EDIT.all.map(o=>on.has(o)?[o.x,o.y]:null)};
function edLoad(s){const E=EDIT;E.all.forEach((o,i)=>{if(s[i]){o.x=s[i][0];o.y=s[i][1]}});G.b=E.all.filter((o,i)=>s[i]);E.sel=new Set([...E.sel].filter(o=>G.b.includes(o)))}
function edMark(){const E=EDIT;E.hist.length=E.hi+1;E.hist.push(edSnap());if(E.hist.length>60)E.hist.shift();E.hi=E.hist.length-1}
function edStep(d){const E=EDIT,n=E.hi+d;if(n<0||n>=E.hist.length)return;E.hi=n;E.gh=null;edLoad(E.hist[n]);if(E.arm&&!edTrayN(E.arm))E.arm='';refresh()}
const edTray=()=>{const on=new Set(G.b);return EDIT.all.filter(o=>!on.has(o))};
const edTrayN=t=>edTray().filter(o=>o.t===t).length;
const edTrayTop=t=>edTray().filter(o=>o.t===t).sort((a,b)=>b.l-a.l)[0]||{l:1};
function edPut(t,cells){const tr=edTray().filter(o=>o.t===t).sort((a,b)=>b.l-a.l);let n=0;cells.forEach(([x,y])=>{const o=tr[n];if(!o)return;o.x=x;o.y=y;G.b.push(o);n++});if(n){edMark();buzz([8,16,8])}if(n>=tr.length)EDIT.arm='';refresh()}
function edToTray(list){const s=new Set(list);G.b=G.b.filter(o=>!s.has(o));EDIT.sel=new Set();edMark();refresh()}
function edAuto(){const left=edTray().sort((a,b)=>uiS(b.t)-uiS(a.t));let m=uiOcc(),miss=0;const p=uiPlot(),mid={x:(p.a+p.b)/2,y:(p.a+p.b)/2};left.forEach(o=>{const s=uiSpot(o.t,m,mid);if(!s){miss++;return}o.x=s.x;o.y=s.y;G.b.push(o);cellsOf(o).forEach(k=>m.add(k))});EDIT.arm='';edMark();if(miss)toast(`${uiN(miss,'building')} wouldn't fit.`);refresh()}
function edSave(){const n=edTray().length;if(n){toast(`${uiN(n,'building')} still in the tray. Place ${n===1?'it':'them'}, or tap Place the rest.`);return}
 const E=EDIT,end=edSnap();edLoad(E.orig);EDIT=null;
 if(LATE){const b=E.all.map((o,i)=>[o.t,end[i][0],end[i][1],o.l]).sort((p,q)=>q[3]-p[3]);freshG();const lay=G.lay;G.lay=[{n:'your layout changes',b}];loadLayout(0);G.lay=lay;save();toast('Layout saved');refresh();return}
 if(typeof pushUndo==='function')pushUndo('your layout changes');E.all.forEach((o,i)=>{o.x=end[i][0];o.y=end[i][1]});save();undoToast('Layout saved');refresh()}
function edCancel(){if(!EDIT)return;edLoad(EDIT.orig);G.b=EDIT.all.slice();EDIT=null;freshG();toast('Nothing changed');refresh()}

// ---------- scout pictures: a whole base painted small, with the game's own building art ----------
const MSPR=new Map(),USCOUTS={};
// remember a base under a key and return the key for data-pic="s|key"
function scoutKey(k,b,M,opt){USCOUTS[k]={b,M,opt:opt||{}};return 's|'+k}
function scoutPaint(d){const o=d.opt,Wd=o.w||300,Hd0=o.h||168,Hd=Hd0-(o.lift||0),q=2,c=document.createElement('canvas');c.width=Wd*q;c.height=Hd0*q;const g=c.getContext('2d'),M=d.M;
 const pl=typeof plotOf==='function'?plotOf(M):{n:N,a:0,b:N};let fr=o.frame?plotOf(Math.min(MAXM,o.frame)):pl;
 // before the plot existed, bases can spread wider: frame everything that's there
 const zoom=o.enemy&&d.b.length,xs=d.b.map(x=>Math.min(x.x,x.y)),xe=d.b.map(x=>Math.max(x.x,x.y)+uiS(x.t)),lo=zoom?Math.min(...xs)-.3:Math.min(fr.a,...xs),hi=zoom?Math.max(...xe)+.3:Math.max(fr.b,...xe),n=hi-lo,T=Math.min((Wd-6)/(n+.4),2*(Hd-6)/(n+2.2));
 const keep={cx,ox,oy,tw,th,TIME,DPR,b:G.b,arb:ARB,busy:CAM.busy},spr=[...SPR];
 try{SPR.clear();MSPR.forEach((v,k)=>SPR.set(k,v));cx=g;DPR=q;tw=T;th=T/2;ox=Wd/2;oy=Hd/2-(lo+hi)*th/2+T*.55;TIME=.6;ARB=1e9;CAM.busy=false;G.b=d.b;if(typeof ARW!=='undefined')ARW.t=-1;
  g.setTransform(q,0,0,q,0,0);const bg0=g.createLinearGradient(0,0,0,Hd0);bg0.addColorStop(0,'#9bd35a');bg0.addColorStop(1,'#5fa332');g.fillStyle=bg0;g.fillRect(0,0,Wd,Hd0);
  const dia=(a,b,f,s,w)=>{g.beginPath();[P(a,a),P(b,a),P(b,b),P(a,b)].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
  if(o.frame&&o.frame!==M)dia(fr.a,fr.b,'#4f8f2b','#3f7a20',1);
  dia(Math.min(pl.a,lo),Math.max(pl.b,hi),o.land?'#ffd95a':'#86c544',o.land?'#fff3b0':'#4d8a26',o.land?2.4:1.4);
  if(o.land){const p0=plotOf(o.land);g.setLineDash([4,3]);dia(p0.a,p0.b,'#86c544','rgba(255,248,220,.9)',1);g.setLineDash([])}
  const L=d.b.filter(x=>!o.enemy||!(B[x.t].trap||x.t==='mine')).sort((a,b)=>a.x+a.y+2*uiS(a.t)-b.x-b.y-2*uiS(b.t));L.forEach(x=>{try{drawB({...x,hp:1,max:1,ang:null,flash:0,hit:0,dead:0})}catch(e){}})}
 finally{MSPR.clear();SPR.forEach((v,k)=>MSPR.set(k,v));SPR.clear();spr.forEach(([k,v])=>SPR.set(k,v));({cx,ox,oy,tw,th,TIME}=keep);DPR=keep.DPR;G.b=keep.b;ARB=keep.arb;CAM.busy=keep.busy;if(typeof ARW!=='undefined')ARW.t=-1}
 return c.toDataURL('image/jpeg',.86)}
const sPic=(k,b,M,cls,opt)=>`<span class="pic scout ${cls||''}" data-pic="${scoutKey(k+(LT()?'L':''),b,M,opt)}"></span>`;

// ---------- first-time guide: six short steps, each finished by doing it ----------
let UCOACH=null;
const UITUT=[
 {k:'move',t:'This village is yours',s:'Tap your Ballista, then Move. Drag it where you like and press the tick.',n:()=>PAD?'Drag it, then press the tick':SEL&&SEL.t==='cannon'?'Now tap Move':'',at:()=>PAD?'#go-ok':SEL&&SEL.t==='cannon'?'[data-act=move]':()=>G.b.find(o=>o.t==='cannon')},
 {k:'paint',t:'Box it in',s:'Open Build, pick Wall, then drag across the ground to lay a row.',n:()=>PAD&&PAD.mode==='paint'?'Drag across the ground':TAB==='build'?(CAT==='wall'?'Pick the Wall':'Open the Walls tab'):'',at:()=>PAD&&PAD.mode==='paint'?null:TAB==='build'?(CAT==='wall'?'[data-buy=wall]':'[data-cat=wall]'):'#go-build',skip:()=>!(PAD&&PAD.mode==='paint')&&(!canBuy('wall'))},
 {k:'raid',t:'Send a crew out',s:'Tap Raid, then Attack. Have a look around first: the clock waits for you.',n:()=>MODAL==='raid'?'Now press Attack':'',at:()=>MODAL==='raid'?'[data-raid]':'#go-raid',skip:()=>!raidsLeft()&&!BATTLE},
 {k:'drop',t:'Drop them in',s:'Pick a warrior below, then tap just outside the village. They do the rest.',at:()=>'.tcard[aria-pressed=true]',skip:()=>!BATTLE},
 {k:'up',t:'Make it stronger',s:'Tap your Hall, then Upgrade, to see what the next level brings.',n:()=>SEL&&SEL.t==='th'?'Now tap Upgrade':'',at:()=>SEL&&SEL.t==='th'?'[data-act=upsheet]':()=>G.b.find(o=>o.t==='th'),wait:()=>!!BATTLE||!!RESULT},
 {k:'life',t:'Real life powers all of it',s:'Finish today\'s directives in the app to earn gold and crews. See you after.',at:()=>null,end:1}];
const tutOn=()=>G.tut!=null&&G.tut<UITUT.length;
function tutBegin(force){if(VIS)return;if(!force&&(G.tut!=null||G.raids>0||G.spent>0||thL()>1)){return}G.tut=0;save();MODAL='hello';refresh()}
function tutDid(k){if(!tutOn())return;const i=UITUT.findIndex(s=>s.k===(k==='place'?'move':k));if(i<0||i<G.tut)return;G.tut=i+1;save()}
function tutStop(){G.tut=UITUT.length;save();refresh()}
// where the bubble sits: beside a button, over a building, or up top
function coachSync(){let el=$('coach');const s=tutOn()&&!EDIT&&!MODAL.match(/hello|night|info|up$/)&&!RESULT?UITUT[G.tut]:null;
 if(s&&s.skip&&s.skip()){G.tut++;save();return coachSync()}
 if(!s||s.wait&&s.wait()||MODAL&&(MODAL!=='raid'||s.k!=='raid')){UCOACH=null;if(el)el.hidden=true;return}
 UCOACH=s;if(!el){el=document.createElement('div');el.id='coach';document.body.appendChild(el)}el.hidden=false;
 const sh=s.n?s.n():'',key=s.k+(LT()?1:0)+sh;if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML=`<i class="ring" hidden></i><div class="cb${sh?' sh':''}">${sh?`<b>${esc(sh)}</b><button class="lnk" data-act="tutskip">Skip the guide</button></div>`:`<small>${G.tut+1} of ${UITUT.length}</small><b>${esc(s.t)}</b><p>${esc(s.s)}</p><div><button class="lnk" data-act="tutskip">${s.end?'':'Skip the guide'}</button>${s.end?'<button class="btn" data-act="tutskip">Got it</button>':''}</div></div>`}`}
 let a=s.at();if(typeof a==='function')a=a();const ring=el.firstChild,cb=el.lastChild;let r=null;
 if(typeof a==='string'){const q=document.querySelector(a);if(q){const b=q.getBoundingClientRect();r=[b.left,b.top,b.width,b.height]}}else if(a){const z=uiS(a.t),p=P(a.x+z/2,a.y+z/2),h=pickH(a)*.6;r=[p[0]-tw*z*.6,p[1]-h-tw*z*.35,tw*z*1.2,h+tw*z*.7]}
 ring.hidden=!r;if(r){ring.style.cssText=`left:${r[0]-5}px;top:${r[1]-5}px;width:${r[2]+10}px;height:${r[3]+10}px`}
 const W0=innerWidth,H0=innerHeight,w=cb.offsetWidth,h=cb.offsetHeight;let x=W0/2-w/2,y=SAFE[0]+(sh?8:56);
 const low=H0-SAFE[2]-h-12;if(r&&typeof a!=='string'&&r[1]+r[3]+8<low)y=low; // pointing at the map: sit along the bottom, clear of the buildings
 else if(r){const cx0=r[0]+r[2]/2;x=cx0-w/2;y=r[1]-h-16;if(y<SAFE[0]+6){y=r[1]+r[3]+16;if(y+h>H0-SAFE[2]-6){y=Math.max(SAFE[0]+6,Math.min(H0-h-8,r[1]+r[3]/2-h/2));x=cx0<W0/2?r[0]+r[2]+16:r[0]-w-16}}}
 cb.style.transform=`translate(${Math.round(Math.max(SAFE[3]+8,Math.min(W0-SAFE[1]-w-8,x)))}px,${Math.round(y)}px)`}
