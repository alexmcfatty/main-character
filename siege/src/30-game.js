// ---------- state ----------
let RTAB='story',EDIT=null,TAB='base',SEL=null,PLACE=null,BATTLE=null,RESULT=null,MODAL='',CAT='def',RND=Math.random;
// what is picked inside a screen: chapter, story level, rival, raider (null = let the screen choose the sensible one)
let CHSEL=null,LSEL=null,RSEL=0,TSEL=null;
// ---------- shared icons (inline SVG, one line weight). Screens and HUD markup live in 33-menus.js ----------
const IC={back:'<path d="M15 5l-7 7 7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6h.01"/>',
 build:'<path d="M13.5 6.5l4 4M4 20l8.5-8.5M11 5l3-2 7 7-2 3-3-1-4-4z"/>',crew:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.6-6 6-6s6 2.4 6 6M15.5 5.2a3 3 0 0 1 0 5.6M17.5 14.6c2.2.8 3.5 2.8 3.5 5.4"/>',
 raid:'<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',goals:'<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',power:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
 star:'<path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/>',cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 3 1 5 3.4 5M17 5h3c0 3-1 5-3.4 5M12 14v4M8 21h8M9.5 18h5"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',tick:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',grid:'<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
 heart:'<path d="M12 20S4 15 4 9.3C4 6.500 6 5 8 5c1.700 0 3.200 1 4 2.500C12.800 6 14.300 5 16 5c2 0 4 1.500 4 4.300C20 15 12 20 12 20z"/>',hit:'<path d="M4 20l5-5M7 13l4 4M10 14L20 4M20 4h-4M20 4v4"/>',kit:'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M12 11v6M9 14h6"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.500 7.700-8 9-4.500-1.300-8-4-8-9V6z"/>',moon:'<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>',flame:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5 .5 1.500 1.500 2 1.500 2 .5-3 0-5 2-8z"/>',list:'<path d="M9 6h12M9 12h12M9 18h12M3.500 6l1 1 2-2M3.500 12l1 1 2-2M3.500 18l1 1 2-2"/>',
 forge:'<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',lab:'<path d="M4 11h16a8 8 0 0 1-16 0zM9 7c0-1.500 1.500-1.500 1.500-3M14 7c0-1.500 1.500-1.500 1.500-3"/>',dojo:'<path d="M12 3l8 3v6c0 5-3.500 7.700-8 9-4.500-1.300-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5"/>',vault:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3.500"/><path d="M12 8.500v-1M12 16.500v-1M6 9v6"/>',sanctum:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>'};
const ic=(n,c)=>`<svg class="ic${c?' '+c:''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
// symbols, only shown if a picture can't be drawn
const BI={th:'⌂',cannon:'◉',tower:'▲',mortar:'◎',wall:'▬',vault:'◫',barracks:'⛨',mine:'✶',spikes:'⋀',lamp:'ǀ',bench:'⊓',flag:'⚑',gargoyle:'♜',statue:'♟',garage:'▣',helipad:'Ⓗ'};
const TI={brawler:'●',archer:'➶',breaker:'✹',heavy:'⬢',blur:'ϟ',warden:'♛',glider:'⋎',mender:'✚',shade:'◐',spark:'✦',titan:'■'};
const CR='<i class="ec-cr" aria-hidden="true"></i>',IN='<svg class="ec-in" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 10-8 10-8-10z"/><path d="M12 2l3.500 10L12 22" opacity=".45"/></svg>';
const fmt=n=>Math.round(n).toLocaleString('en-AU');
const hFac=o=>{const h=B[o.t].h;return Array.isArray(h)?h[Math.min(h.length,o.l)-1]:h};
const powPct=p=>Math.round(Math.sqrt((1+p.hp/100)*(1+p.dmg/100))*p.ready*100);

// ---------- base editing ----------
// touch/mouse -> canvas CSS px (the canvas is full screen, but allow for any offset or CSS scaling, e.g. inside the hub's frame)
function scr(e){const c=$('cv'),r=c&&c.getBoundingClientRect();if(!r||!r.width)return {x:e.clientX,y:e.clientY};return {x:(e.clientX-r.left)*(W||r.width)/r.width,y:(e.clientY-r.top)*(H||r.height)/r.height}}
function cellAt(e){const q=scr(e),g=inv(q.x,q.y);return {x:Math.floor(g.x*2)/2,y:Math.floor(g.y*2)/2}}
// top-left cell for a building of type t centred under a finger
function cellFor(t,e){const q=scr(e),g=inv(q.x,q.y),s=B[t].sz||1,p=myPlot(),c=v=>Math.max(p.a,Math.min(p.b-s,Math.round((v-s/2)*2)/2));return {x:c(g.x),y:c(g.y)}}
// Tap picking, front-most first (reverse of the draw order in scene()):
// 1) a painted pixel of the building's sprite (so tall Halls, lamps, banners and statues work where they're drawn, and you can tap
//    the visible part of something standing behind), 2) its footprint or its body outline, 3) the nearest item within a finger's
//    reach (44 px target), so small things like mines and benches are easy to hit. Empty ground returns null.
const pickH=o=>hOut(o)+tw*.08; // B[t].h is the true height of the art
function pickShape(o){const s=B[o.t].sz||1,[a,b,c,d]=foot(o.x,o.y,s,0),h=pickH(o);return [[a[0],a[1]-h],[b[0],b[1]-h],b,c,d,[d[0],d[1]-h]]}
function inPoly(pts,x,y){let k=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)k=!k}return k}
function polyDist(pts,x,y){if(inPoly(pts,x,y))return 0;let m=1e9;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [ax,ay]=pts[j],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/L));m=Math.min(m,Math.hypot(x-ax-t*dx,y-ay-t*dy))}return m}
function pickList(){return G.b.map((o,i)=>({o,i,d:o.x+o.y+(B[o.t].sz||1)})).sort((a,b)=>b.d-a.d||b.i-a.i).map(q=>q.o)}
// A thin barricade is easily hidden by whatever stands in front, so the one whose own ground is under the finger wins over
// decor, over the outer edge of a building's picture (its middle always picks the building), and on a second tap in the same place.
let PTAP=null;
function wallAt(x,y){const g=inv(x,y);return G.b.find(o=>o.t==='wall'&&g.x>=o.x&&g.x<o.x+.5&&g.y>=o.y&&g.y<o.y+.5)||null}
function pickAtXY(x,y){const o=pickTop(x,y),w=wallAt(x,y);if(!w||o===w||!o||!SEL)PTAP=null;if(!w||!o||o===w)return o;
 if(o.t==='wall')return w;const again=PTAP&&PTAP.o===o&&SEL===o&&Math.hypot(PTAP.x-x,PTAP.y-y)<14;PTAP={o,x,y};if(again)return w;
 const s=B[o.t].sz||1,c=P(o.x+s/2,o.y+s/2);if(B[o.t].cat==='deco'&&s<1||B[o.t].cat==='trap')return w; // small decor
 if(inPoly(foot(o.x,o.y,s,0),x,y))return o;
 return Math.abs(x-c[0])>tw*s*.22?w:o}
function pickTop(x,y){const list=pickList();
 for(const o of list){const hit=typeof arSpriteHit==='function'?arSpriteHit(o,x,y):null;
  if(hit===true||hit===null&&inPoly(pickShape(o),x,y))return o}
 for(const o of list)if(inPoly(foot(o.x,o.y,B[o.t].sz||1,0),x,y))return o
 // nothing painted under the finger (or only a live part like a turret head): the closest outline, then centre, within reach wins
 let best=null,bd=1e9;for(const o of list){const s=B[o.t].sz||1,c=P(o.x+s/2,o.y+s/2),h=pickH(o),cy=c[1]-h*.45,dc=Math.hypot(x-c[0],y-cy),dp=polyDist(pickShape(o),x,y);
  const d=dp+dc*.3;if(d<bd&&(dp<=14||dc<=22)){bd=d;best=o}}
 return best}
function pickAt(e){const q=scr(e);return pickAtXY(q.x,q.y)}
// '' if a building of type t can stand at x,y, else why not. skip = a building (or an array/Set of them) to ignore
function fitWhy(t,x,y,skip){const s=B[t].sz||1,p=myPlot();if(!inPlot(x,y,s,p))return 'That\'s outside your land. Upgrade the Hall to claim more.';
 const sk=!skip?null:skip instanceof Set?skip:new Set(Array.isArray(skip)?skip:[skip]),x1=x+s,y1=y+s;
 for(const o of G.b){if(sk&&sk.has(o))continue;const q=B[o.t].sz||1;if(o.x<x1&&o.x+q>x&&o.y<y1&&o.y+q>y)return `${theB(o.t)} is in the way.`}return ''}
// "The Ballista", but not "The The Forge" or "The Thor's Stone"
const theB=t=>/^The |'s /.test(B[t].n)?B[t].n:'The '+B[t].n;
const fits=(t,x,y,skip)=>!fitWhy(t,x,y,skip);
const canBuy=t=>B[t].cat!=='life'&&credits()>=buyCost(t)&&count(t)<limOf(t);
function buyWhy(t){const lim=limOf(t);if(B[t].cat==='life')return 'Landmarks are built by your real life, not bought.';if(!lim)return `${B[t].n} unlocks at Hall ${unlockAt(t)}.`;
 if(count(t)>=lim)return B[t].lim.some(x=>x>lim)?`${lim} is the most you can own at Hall ${thL()}.`:`You own all ${lim}.`;const c=buyCost(t);return credits()<c?`Need ${fmt(c)} gold. You have ${fmt(credits())}.`:''}
// ---- undo: each step remembers where everything stood, its level and what had been spent, so undoing gives back exactly that
let UNDO=[];const UNDO_MAX=30;
function pushUndo(label){UNDO.push({n:label||'Change',s:G.spent,b:G.b.map(o=>[o,o.x,o.y,o.l])});if(UNDO.length>UNDO_MAX)UNDO.shift()}
const undoLabel=()=>UNDO.length?UNDO[UNDO.length-1].n:'';
function undo(){const u=UNDO.pop();if(!u)return {ok:false,label:'',why:'Nothing to undo.'};const had=new Set(u.b.map(q=>q[0])),keep=G.b.filter(o=>!had.has(o)&&o.life);
 G.b=u.b.map(([o,x,y,l])=>{o.x=x;o.y=y;o.l=l;delete o.moving;return o}).concat(keep);G.spent=u.s;if(keep.length)settle(G.b,thL());if(SEL&&!G.b.includes(SEL))SEL=null;PAINT=null;save();return {ok:true,label:u.n,why:''}}
// ---- placing and moving
const pop1=(o,c,n)=>{const s=B[o.t].sz||1,[q1,q2]=P(o.x+s/2,o.y+s/2);burst(q1,q2-(n>12?tw*.5:0),c,n)};
function placeAt(t,x,y){let why=buyWhy(t)||fitWhy(t,x,y);if(why)return {ok:false,why};const cost=buyCost(t),o={t,x,y,l:1};if(!PAINT)pushUndo(`Place ${B[t].n}`);G.spent+=cost;G.b.push(o);if(!PAINT)save();return {ok:true,why:'',o,cost}}
function moveTo(o,x,y){const why=fitWhy(o.t,x,y,o);if(why)return {ok:false,why};if(o.x!==x||o.y!==y){pushUndo(`Move ${B[o.t].n}`);o.x=x;o.y=y;save()}return {ok:true,why:''}}
// drag to lay a row: paintStart(t), paintWalls(cells,t) on every move, paintEnd(). The whole stroke is one undo step
let PAINT=null;
function paintStart(t){pushUndo(`Lay ${plur(B[t||'wall'].n)}`);PAINT={t:t||'wall',n:0,cost:0,mark:UNDO.length}}
function paintEnd(){const p=PAINT;PAINT=null;if(p){if(!p.n)UNDO.length===p.mark&&UNDO.pop();else save()}return p?{n:p.n,cost:p.cost}:{n:0,cost:0}}
function paintWalls(cells,t){const solo=!PAINT;t=t||(PAINT&&PAINT.t)||'wall';if(solo)paintStart(t);const pp=PAINT;let n=0,cost=0,why='',stop=0,last='';
 for(const [x,y] of cells){const w=buyWhy(t);if(w){why=w;stop=1;break}const f=fitWhy(t,x,y);if(f){last=f;continue}const q=placeAt(t,x,y);if(q.ok){n++;cost+=q.cost;pp.n++;pp.cost+=q.cost}}
 if(solo)paintEnd();return {n,cost,why:why||(n?'':last),stop}}
// straight run of cells between two points (cell corners), along whichever way is longer
function lineCells(x1,y1,x2,y2){const a=[],h=Math.abs(x2-x1)>=Math.abs(y2-y1),n=Math.round(Math.abs(h?x2-x1:y2-y1)*2),d=(h?x2>=x1:y2>=y1)?.5:-.5;for(let i=0;i<=n;i++)a.push(h?[x1+i*d,y1]:[x1,y1+i*d]);return a}
function wallRow(o){if(!o||o.t!=='wall')return o?[o]:[];const m=new Map();G.b.forEach(w=>{if(w.t==='wall')m.set(w.x*2+','+w.y*2,w)});
 const run=(dx,dy)=>{const a=[o];for(const s of [-1,1])for(let i=1;;i++){const w=m.get((o.x*2+dx*i*s)+','+(o.y*2+dy*i*s));if(!w)break;s<0?a.unshift(w):a.push(w)}return a};const h=run(1,0),v=run(0,1);return v.length>h.length?v:h}
const wallAll=()=>G.b.filter(o=>o.t==='wall');
function rowCost(list){let up=0,cost=0,can=0,capped=0,maxed=0,lv=99,left=credits();[...list].sort((a,b)=>a.l-b.l).forEach(o=>{lv=Math.min(lv,o.l);const c=upCost(o);if(c==null){maxed++;return}if(o.l>=capL(o.t)){capped++;return}up++;cost+=c;if(left>=c){left-=c;can++}});return {n:list.length,up,cost,can,capped,maxed,lv:lv===99?0:lv}}
function upgradeMany(list){const q=rowCost(list);if(!q.can)return {ok:false,n:0,cost:0,left:q.up,why:q.up?`Need ${fmt(Math.min(...list.map(o=>o.l<capL(o.t)&&upCost(o)||1e9)))} gold for the next piece. You have ${fmt(credits())}.`:q.capped?`Upgrade your Hall to ${LVCAP.findIndex(x=>x>q.lv)+1} first.`:'All at max level.'};
 pushUndo(`Upgrade ${q.can} ${q.can===1?'piece':'pieces'}`);let n=0,cost=0;[...list].sort((a,b)=>a.l-b.l).forEach(o=>{const c=upCost(o);if(c==null||o.l>=capL(o.t)||credits()<c||n>=q.can)return;G.spent+=c;cost+=c;o.l++;n++;if(n<=8)pop1(o,'#f1d999',6)});save();buzz([15,30,15]);return {ok:true,n,cost,left:q.up-n,why:''}}
function shiftWhy(list,to){const S=new Set(list),occu=new Map();G.b.forEach(o=>{if(!S.has(o))cellsOf(o).forEach(k=>occu.set(k,o))});const p=myPlot();
 for(const [o,x,y] of to){const s=B[o.t].sz||1;if(!inPlot(x,y,s,p))return 'That\'s outside your land.';for(const k of cellsAt(x,y,s)){const w=occu.get(k);if(w)return `${theB(w.t)} is in the way.`;occu.set(k,o)}}return ''}
const shiftAll=(list,to,label)=>{const why=shiftWhy(list,to);if(why)return {ok:false,why};pushUndo(label);to.forEach(([o,x,y])=>{o.x=x;o.y=y});save();return {ok:true,why:''}};
const canMoveMany=(list,dx,dy)=>{const why=shiftWhy(list,list.map(o=>[o,o.x+dx,o.y+dy]));return {ok:!why,why}};
const moveMany=(list,dx,dy)=>shiftAll(list,list.map(o=>[o,o.x+dx,o.y+dy]),`Move ${list.length} pieces`);
function rotateMany(list){if(!list.length)return {ok:false,why:'Nothing selected.'};const c=list[list.length>>1];return shiftAll(list,list.map(o=>{const s=(B[o.t].sz||1)-(B[c.t].sz||1);return [o,c.x-(o.y-c.y)-s,c.y+(o.x-c.x)]}),'Turn a row')}
// ---- layouts: 3 saved slots and 3 ready-made styles. Everything you own is always kept
const STYLES=[['ring','Ring'],['boxes','Compartments'],['fort','Fortress']];
const layGone=()=>{G.b.forEach(o=>delete o.moving);SEL=null;PLACE=null;save()};
function saveLayout(i,name){if(!(i>=0&&i<3))return {ok:false,why:'There are 3 slots.'};const old=G.lay[i];G.lay[i]={n:String(name||old&&old.n||`Layout ${i+1}`).slice(0,24),b:[...G.b].sort((a,b)=>b.l-a.l).map(o=>[o.t,o.x,o.y])};save();return {ok:true,why:''}}
function clearLayout(i){G.lay[i]=null;save();return {ok:true,why:''}}
function loadLayout(i){const s=G.lay[i];if(!s||!s.b.length)return {ok:false,why:'That slot is empty.',placed:0,extra:0};pushUndo(`Load ${s.n}`);const by={};[...G.b].sort((a,b)=>b.l-a.l).forEach(o=>(by[o.t]=by[o.t]||[]).push(o));let placed=0;
 const set=new Set();s.b.forEach(([t,x,y])=>{const o=(by[t]||[]).shift();if(o){o.x=x;o.y=y;set.add(o);placed++}});const rest=G.b.filter(o=>!set.has(o));rest.forEach(o=>{o.x=o.y=NaN});settle(G.b,thL());layGone();return {ok:true,why:'',placed,extra:rest.length}}
function applyStyle(style,seed){if(!STYLES.some(q=>q[0]===style))return {ok:false,why:'Unknown layout.'};const q=safeArrange(G.b,thL(),style,seed==null?7:seed);pushUndo((STYLES.find(x=>x[0]===style)||[])[1]+' layout');G.b.forEach((o,i)=>{o.x=q[i].x;o.y=q[i].y});layGone();return {ok:true,why:''}}

const PLACE_MANY=['wall','lamp','mine','spikes','oil','bench','tree','flag','gargoyle','flats']; // stay in placing mode after one of these
function baseTap(e){const tt=SEL&&SEL.moving?SEL.t:PLACE,{x,y}=tt?cellFor(tt,e):cellAt(e);
 if(SEL&&SEL.moving){const q=moveTo(SEL,x,y);if(q.ok){delete SEL.moving;buzz()}else toast(q.why);refresh();return}
 if(PLACE){const t=PLACE,q=placeAt(t,x,y);if(q.ok){buzz();pop1(q.o,'#d6b56d',10);if(!canBuy(t)||!PLACE_MANY.includes(t))PLACE=null}else toast(q.why);refresh();return}
 SEL=pickAt(e);TAB='base';refresh()}
function upgrade(o){const nx=upCost(o);if(nx==null||credits()<nx||o.l>=capL(o.t))return false;pushUndo(`Upgrade ${B[o.t].n}`);G.spent+=nx;o.l++;save();buzz([15,30,15]);pop1(o,'#f1d999',22);if(o.t==='th'&&typeof camRefit==='function')camRefit();return true}
function train(k){const lv=tLv(k);if(!tOpen(k)||lv>=TMAX||lv>=tCap())return false;const c=T[k].up[lv-1];if(intel()<c)return false;UNDO=[];G.intel-=c;G.tl[k]=lv+1;save();buzz([15,30,15]);return true}
function claim(id){const m=MS.find(x=>x[0]===id);if(!m||G.ms[id]||!m[2]())return false;UNDO=[];G.ms[id]=m[3];/* what it paid */G.intel+=m[3];G.iearn+=m[3];save();buzz([10,30,10]);return true}
function debrief(){const v=debriefVal();if(G.deb===today()||!v)return false;G.deb=today();payDay({e:v});G.intel+=v;G.iearn+=v;save();buzz([10,30,10]);return true}
function mindClaim(){const due=mindDue();if(!due.length)return false;let v=0;
 due.forEach(x=>{G.mind[x.d+':'+x.t]=1;v+=x.v});
 const cut=addDays(today(),-21);Object.keys(G.mind).forEach(k=>{if(k.slice(0,10)<cut)delete G.mind[k]}); // prune past the 14-day window
 G.intel+=v;G.iearn+=v;save();buzz([10,30,10]);
 toast('Mind challenge: '+[...new Set(due.map(x=>MIND_LBL[x.t]))].join(', ')+': +'+uiN(v,'rune'));return true}
function buyProject(){if(!projOpen())return false;const c=projCost();if(credits()<c)return false;UNDO=[];G.spent+=c;G.proj++;G.intel+=PROJ_INTEL;G.iearn+=PROJ_INTEL;save();buzz([15,30,15]);
 if(typeof CAM!=='undefined')CAM.dirty=true;if(typeof paintBg==='function')try{paintBg()}catch(e){}toast(`Beacon ${G.proj} lit: +${uiN(PROJ_INTEL,'rune')}`);return true}

// ---------- battle ----------
const solid=list=>list.filter(o=>!B[o.t].walk);
// one battle, live or simulated. pw = power() numbers, lv(k) = raider level
function makeBattle(e,pw,lv,space,sim){const st=e.id>=0&&e.id<STORY_N&&!e.rival,tx=Math.pow(BAL.tier,e.tl-1)*BAL.tt[e.tl-1]*(st?STORY_K[e.id]:1),mk=o=>{const hp=o.t==='wall'?Math.round(B.wall.hp[o.l-1]*BAL.wall):Math.round(B[o.t].hp[o.l-1]*BAL.hp*tx),q={...o,hp,max:hp,mul:BAL.dmg*tx,cd:RND()*.5,stun:0};if(B[o.t].hid)q.up=false;return q};
 const T0=(st?storyTime:raidTime)(e.tl)+Math.min(8,pw.time||0);
 const b={e,b:e.b.filter(o=>!B[o.t].trap).map(mk),traps:e.b.filter(o=>B[o.t].trap).map(o=>({...o,arm:0})),land:[],tr:[],dogs:[],fx:[],t:T0,T:T0,tx,plot:plotOf(e.tl),stats:{},stolen:0,stealMax:Math.ceil(LOOT[e.tl-1]*RIVALF*.3),quiet:0,space,pick:'brawler',bo:pw,lv,started:false,over:false,sim:!!sim,hero:null,slamT:pw.slam?0:pw.slamCd,slamUsed:false};
 b.total=b.b.filter(o=>B[o.t].tgt).length;navNew(b);return b}
function startRaid(id){if(!raidsLeft())return;if(id<200&&!storyOpen(id))return;const e=hideout(id);if(!e)return;
 G.used=G.used.d===today()?{d:today(),n:G.used.n+1}:{d:today(),n:1};G.raids++;UNDO=[];PAINT=null;save();
 const pw=power();if(KIT_ON&&intel()>=KIT){G.intel-=KIT;pw.hp=Math.min(45,pw.hp+10);pw.dmg=Math.min(45,pw.dmg+10);pw.kit=1;save()}KIT_ON=false;
 BATTLE=makeBattle(e,pw,tLv,armySize(),false);MODAL='';SEL=null;PLACE=null;refresh()}
function canDeploy(b,fx,fy){const p=b.plot||plotOf(MAXM);if(!(fx>=p.a-DEPLOY_OUT&&fy>=p.a-DEPLOY_OUT&&fx<=p.b+DEPLOY_OUT&&fy<=p.b+DEPLOY_OUT))return false;
 const X=Math.floor(fx*2),Y=Math.floor(fy*2),M=N*2;return X<0||Y<0||X>=M||Y>=M||!deployMask(b)[Y*M+X]}
const statOf=(b,k)=>b.stats[k]||(b.stats[k]={n:0,lost:0,dmg:0,kills:0});
function spawn(b,k,x,y){const t=T[k],lv=b.lv(k),s=tStat(k,lv),pw=b.bo,hp=Math.round(s.hp*(1+pw.hp/100)*pw.ready);
 const u={k,lv,x,y,hp,max:hp,dmg:s.dmg*(1+pw.dmg/100)*pw.ready,heal:s.heal*(1+pw.heal/100)*pw.ready,spd:t.spd*(1+pw.spd/100),cd:0,atk:0,tg:null,dx:0,dy:1,air:t.air?1:0,cloak:t.cloak||0,crit:t.crit?1:0,hero:t.hero?1:0,slip:0,slow:0,kb:0,foe:null,rch:t.rng>1?t.rng:MELEE};
 // face the block, so nobody arrives looking the wrong way
 const d=Math.hypot(N/2-x,N/2-y)||1;u.dx=(N/2-x)/d;u.dy=(N/2-y)/d;statOf(b,k).n++;b.tr.push(u);b.started=true;if(t.hero)b.hero=u;return u}
function deployAt(fx,fy){const b=BATTLE;if(!b||b.over)return false;const k=b.pick,t=T[k];if(!t||!tOpen(k)&&!b.sim)return false;
 if(t.hero?b.hero:b.space<t.sp)return false;
 if(!canDeploy(b,fx,fy)){if(!b.sim)b.fx.push({k:'no',x:fx,y:fy,t:.5});return false}
 if(!t.hero)b.space-=t.sp;spawn(b,k,fx,fy);if(b.sim)return true;buzz(8);
 const sp=$('sp');if(sp)sp.textContent=b.space;Object.keys(T).forEach(q=>{const el=$('n-'+q);if(!el)return;const left=T[q].hero?(b.hero?0:1):Math.floor(b.space/T[q].sp);el.textContent=left;const c=el.closest('[data-tr]');if(c)c.disabled=!left});
 if(t.hero||b.space<t.sp){const nx=Object.keys(T).find(q=>tOpen(q)&&!T[q].hero&&b.space>=T[q].sp);if(nx)b.pick=nx;$('dock').innerHTML=battleDock()}return true}
function deploy(e){const q=scr(e),g=inv(q.x,q.y);deployAt(g.x,g.y)}
const ctr=o=>{const s=B[o.t].sz||1;return {x:o.x+s/2,y:o.y+s/2}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const nearest=(u,pool)=>pool.length?pool.reduce((a,o)=>dist(u,ctr(o))<dist(u,ctr(a))?o:a):null;
const MELEE=.38,WALLREACH=.7; // reach from a building's edge: hand-to-hand can't hit over a barricade, but a second row can help break one
const d2=(a,x,y)=>(a.x-x)*(a.x-x)+(a.y-y)*(a.y-y);
const hiddenB=o=>o.up===false; // a Thor's Stone that hasn't risen yet
const LOOTT=['vault','flats',...LIFET];
// what each raider goes for: closest of its favourite kind, with buildings that are walled in counted as a little further away
function pickTarget(u,b){const all=b.b.filter(o=>!o.dead&&B[o.t].tgt),seen=all.filter(o=>!hiddenB(o)),alive=seen.length?seen:all,tg=T[u.k].tg;if(!alive.length)return null;
 const near=pool=>{let r=null,bd=1e9;for(const o of pool){const d=rectD(o,u.x,u.y)+(u.air||T[u.k].jump||!navShut(b,o)?0:1.5);if(d<bd){bd=d;r=o}}return r};let q;
 if(tg==='wall'&&(q=alive.filter(o=>navShut(b,o))).length)return near(q);
 if(tg==='loot'&&(q=alive.filter(o=>LOOTT.includes(o.t))).length)return near(q);
 if(tg==='back'&&(q=alive.filter(o=>o.t==='tower'||o.t==='mortar')).length)return near(q);
 if((tg==='def'||tg==='back')&&(q=alive.filter(o=>DEFS.includes(o.t))).length)return near(q);
 return near(alive)}
function popUp(b,o){if(o.up!==false)return;o.up=true;o.cd=Math.max(o.cd,.3);const c=ctr(o);if(!b.sim){b.fx.push({k:'pop',x:c.x,y:c.y,t:.4,T:.4});sparks(c.x,c.y,T.spark.c,5)}}
function damage(b,o,d,k){if(o.dead)return;if(o.up===false)popUp(b,o);b.quiet=0;const s=k&&b.stats[k];if(s)s.dmg+=Math.min(d,o.hp);o.hp-=d;o.hit=.15;
 if(o.hp<=0){o.hp=0;o.dead=true;b.kills=(b.kills||0)+1;o.dk=b.kills;if(B[o.t].tgt){b.down=(b.down||0)+1;if(s)s.kills++}navFall(b,o);const c=ctr(o);boom(c.x,c.y,o.t==='th'?2:o.t==='wall'?.6:1)}}
// every hit on a raider goes through here. src: the defence or trap it came from (T[k].res: how much of that kind of damage gets through)
function hurt(b,u,d,src){if(u.hp<=0)return;const rs=src&&T[u.k].res;if(rs&&rs[src]!=null)d*=rs[src];u.hp-=d;if(u.hp<=0){u.hp=0;statOf(b,u.k).lost++;sparks(u.x,u.y,'#888',6)}}
function hurtTroops(x,y,r,d,air,src){const b=BATTLE;b.tr.forEach(u=>{if(u.hp>0&&!!u.air===!!air&&d2(u,x,y)<=r*r)hurt(b,u,d,src)});}
// The Jarl's special (Thunder Call; the code still calls it slam)
function slam(){const b=BATTLE,h=b&&b.hero;if(!h||h.hp<=0||b.slamUsed||b.slamT>0)return false;b.slamUsed=true;const g=Math.pow(GROW,h.lv-1),d=260*g*(1+b.bo.dmg/100)*b.bo.ready;
 b.b.forEach(o=>{if(o.dead||B[o.t].walk)return;const r=dist(h,ctr(o));if(r<=3.2&&B[o.t].rng)o.stun=3;if(r<=2.4)damage(b,o,d*(o.t==='wall'?2:1),h.k)});b.dogs.forEach(q=>{if(q.hp>0&&dist(h,q)<=2.4)q.hp=0});
 h.atk=.3;b.fx.push({k:'ring',x:h.x,y:h.y,t:.55,big:2});if(!b.sim){shake=Math.min(1,shake+.8);buzz([40,30,60])}sparks(h.x,h.y,'#f1d999',16);return true}
function strike(u,b,o){const t=T[u.k],c=ctr(o);let d=u.dmg;if(u.crit){d*=t.crit;u.crit=0}
 if(u.k==='breaker'){b.b.forEach(w=>{if(!w.dead&&w.t==='wall'&&w!==o&&dist(ctr(w),c)<=.8)damage(b,w,d*t.wallx*.5,u.k)});damage(b,o,o.t==='wall'?d*t.wallx:d*3,u.k);u.hp=0;statOf(b,u.k).lost++;boom(c.x,c.y,.7);return}
 if(t.steal&&LOOTT.includes(o.t)&&b.stolen<b.stealMax)b.stolen++;
 if(t.steal&&!b.sim)b.fx.push({k:'bird',x:u.x,y:u.y,x2:c.x,y2:c.y,t:1.5,T:1.5,got:LOOTT.includes(o.t)?1:0});
 if(t.wallx&&o.t==='wall')d*=t.wallx;if(t.song&&B[o.t].rng){o.song=2;if(!b.sim)b.fx.push({k:'song',x:c.x,y:c.y,z:hOut(o)*.6,t:.9,T:.9})}damage(b,o,d,u.k);
 if(t.splash)b.b.forEach(x=>{if(x!==o&&!x.dead&&!B[x.t].walk&&rectD(x,c.x,c.y)<=t.splash)damage(b,x,u.dmg*.4*(x.t==='wall'?t.wallx||1:1),u.k)});
 if(t.chain){let from=o,dd=d;const hit=new Set([o]);for(let n=0;n<t.chain;n++){dd*=.7;const f=ctr(from),nx=b.b.filter(x=>!x.dead&&B[x.t].tgt&&!hit.has(x)&&!hiddenB(x)&&dist(ctr(x),f)<=2.8);if(!nx.length)break;const q=nearest(f,nx),qc=ctr(q);
   if(!b.sim)b.fx.push({k:'shot',x:f.x,y:f.y,z:tw*.4,x2:qc.x,y2:qc.y,z2:tw*.4,t:.18,c:t.c,zap:1});damage(b,q,dd,u.k);hit.add(q);from=q}}
 if(b.sim||t.steal)return;
 if(t.rng>1)b.fx.push({k:'shot',x:u.x,y:u.y,z:u.air?tw*.9:tw*.25,x2:c.x,y2:c.y,z2:Math.min(tw*1.2,hOut(o)*.5),t:.12,c:t.c,src:u.k});else sparks(c.x,c.y,t.c,u.k==='heavy'||u.k==='titan'?6:3);
 if(u.k==='heavy'||u.k==='titan')shake=Math.min(1,shake+.06)}
// turn smoothly, so nobody flickers between two ways
function face(u,x,y,dt){const L=Math.sqrt(x*x+y*y);if(L<1e-6)return;const k=Math.min(1,dt*10);u.dx+=(x/L-u.dx)*k;u.dy+=(y/L-u.dy)*k}
// one straight step that never enters a wall (for shoves)
function shove(b,u,x,y){if(u.air){u.x+=x;u.y+=y;return}const o=b.nav.obs,E=DEPLOY_OUT+.4,c=v=>Math.max(-E,Math.min(N+E,v));if(!o[navI(u.x+x,u.y)])u.x=c(u.x+x);if(!o[navI(u.x,u.y+y)])u.y=c(u.y+y)}
// Follow a field for this frame. Returns the thing that has to be broken now, or null while walking
function follow(u,b,fld,dt,sp){const n=b.nav;u.nt=(u.nt||0)-dt;let dx=u.wx-u.x,dy=u.wy-u.y,d=Math.sqrt(dx*dx+dy*dy);
 if(!(u.nt>0)||u.nv!==n.ver||u.nf!==fld||d<.08){navAim(u,b,fld);u.nt=.1+(b.tr.indexOf(u)%5)*.02;u.nv=n.ver;u.nf=fld;dx=u.wx-u.x;dy=u.wy-u.y;d=Math.sqrt(dx*dx+dy*dy)}
 if(u.brk&&!u.brk.dead&&rectD(u.brk,u.x,u.y)<=(u.rch>1?Math.min(1.6,u.rch):WALLREACH))return u.brk;
 if(d>.004){const s=Math.min(d,sp*dt)/d;u.x+=dx*s;u.y+=dy*s;face(u,dx,dy,dt)}return null}
function fight(u,b,o){const c=ctr(o);u.fight=1;u.at=o;u.hitW=o.t==='wall'?1:0;const dx=c.x-u.x,dy=c.y-u.y;if(dx*dx+dy*dy>.01)face(u,dx,dy,.05);if(u.cd<=0){u.cd=T[u.k].rate*(T[u.k].rage?1-T[u.k].rage*(1-u.hp/u.max):1);u.atk=.15;strike(u,b,o)}}
function menderStep(u,b,dt,sp){const t=T[u.k];let g=null,gd=1e9,gh=null,ghd=1e9;
 for(const x of b.tr){if(x===u||x.hp<=0||x.air||T[x.k].tg==='heal')continue;const d=d2(u,x.x,x.y);if(d<gd){g=x;gd=d}if(x.hp<x.max&&d<ghd){gh=x;ghd=d}}
 const goal=gh||g;if(goal&&d2(u,goal.x,goal.y)>1.4){const dx=goal.x-u.x,dy=goal.y-u.y,d=Math.sqrt(dx*dx+dy*dy);
   if(d<6&&navSee(b.nav,u.x,u.y,goal.x,goal.y)){u.x+=dx/d*sp*dt;u.y+=dy/d*sp*dt;face(u,dx,dy,dt)}else if(goal.fld){u.tg=goal.tg;follow(u,b,goal.fld,dt,sp)}}
 if(u.cd<=0){u.cd=t.rate;let any=false;b.tr.forEach(x=>{if(x.hp>0&&x.hp<x.max&&dist(x,u)<=t.rng){x.hp=Math.min(x.max,x.hp+u.heal);any=true}});
  if(any){u.atk=.15;if(!b.sim){b.fx.push({k:'heal',x:u.x,y:u.y,t:.5,r:t.rng});if(!RM)for(let i=0;i<5;i++){const a=RND()*Math.PI*2;b.fx.push({k:'p',x:u.x+Math.cos(a)*.6,y:u.y+Math.sin(a)*.6,z:tw*.2,vx:0,vy:0,vz:tw*.9,g:0,t:.5,c:'#6be3a0',r:.03})}}}}}
function stepRaider(u,b,dt){if(u.atk>0)u.atk-=dt;if(u.hp<=0)return;const t=T[u.k],n=b.nav;let sp=u.spd;u.fight=0;u.hitW=0;if(u.cloak>0)u.cloak-=dt;
 if(u.kb>0){u.kb-=dt;shove(b,u,u.kx*dt,u.ky*dt);u.nt=0;return}
 if(u.slip>0){u.slip-=dt;return}
 if(u.cd>0)u.cd-=dt;if(u.slow>0){u.slow-=dt;sp*=B.hose.slow}
 if(!u.air&&!t.stilts&&n.spk[navI(u.x,u.y)]){sp*=B.spikes.slow;hurt(b,u,B.spikes.dps*BAL.dmg*b.tx*dt);if(!b.sim&&RND()<dt*6)sparks(u.x,u.y,'#c9ced6',1);if(u.hp<=0)return}
 if(t.tg==='heal'){menderStep(u,b,dt,sp);return}
 // a dog has hold of them: deal with it first
 const f=u.foe;if(f){if(f.hp<=0||d2(u,f.x,f.y)>(u.rch>1?9:1.7))u.foe=null;else{u.fight=1;u.at=null;face(u,f.x-u.x,f.y-u.y,dt);if(u.cd<=0){u.cd=t.rate;u.atk=.15;f.hp-=u.dmg;if(f.hp<=0)sparks(f.x,f.y,'#888',4)}return}}
 if(!u.tg||u.tg.dead||t.tg==='wall'&&u.tV!==n.ver){u.tg=pickTarget(u,b);u.tV=n.ver}if(!u.tg)return;
 if(rectD(u.tg,u.x,u.y)<=u.rch){if(t.jump)u.jump=n.obs[navI(u.x,u.y)]?1:0;fight(u,b,u.tg);return}
 if(u.air||t.jump){const c=ctr(u.tg),dx=c.x-u.x,dy=c.y-u.y,d=Math.sqrt(dx*dx+dy*dy)||1;u.x+=dx/d*sp*dt;u.y+=dy/d*sp*dt;if(t.jump)u.jump=n.obs[navI(u.x,u.y)]||n.obs[navI(u.x+dx/d*.45,u.y+dy/d*.45)]?1:0;face(u,dx,dy,dt);return}
 const fld=navField(u,b);if(!fld)return;const w=follow(u,b,fld,dt,sp);if(w)fight(u,b,w)}
// guard dogs: out of the kennel when someone on foot comes near, over their own barricades, straight at the ankles
function stepDogs(b,dt){for(const q of b.dogs){if(q.hp<=0){q.dt=(q.dt||0)+dt;continue}if(q.atk>0)q.atk-=dt;if(q.cd>0)q.cd-=dt;
  if(!q.tg||q.tg.hp<=0||q.tg.cloak>0||d2(q.home,q.tg.x,q.tg.y)>56){q.tg=null;let bd=49;for(const u of b.tr){if(u.hp<=0||u.air||u.cloak>0||d2(q.home,u.x,u.y)>49)continue;const d=d2(q,u.x,u.y)*(u.foe&&u.foe!==q?1.6:1);if(d<bd){bd=d;q.tg=u}}}
  const g=q.tg||q.home,dx=g.x-q.x,dy=g.y-q.y,d=Math.sqrt(dx*dx+dy*dy);
  if(q.tg&&d<=.5){if(q.cd<=0){q.cd=B.kennel.rate;q.atk=.15;const u=q.tg;hurt(b,u,q.dmg);if(!b.sim)b.fx.push({k:'bite',x:u.x,y:u.y,t:.25,T:.25});const tg=T[u.k].tg;if(!u.foe&&u.hp>0&&u.dmg&&tg!=='def'&&tg!=='wall'&&u.k!=='titan')u.foe=q}}
  else if(d>.4){const s=Math.min(d,2.6*dt)/d;q.x+=dx*s;q.y+=dy*s;face(q,dx,dy,dt)}
  q.jump=b.nav.obs[navI(q.x,q.y)]?1:0}}
function stepDefence(o,b,dt){if(o.flash>0)o.flash-=dt;if(o.hit>0)o.hit-=dt;const D=B[o.t];if(o.dead||!D.rng)return;if(o.stun>0){o.stun-=dt;o.ang=null;return}if(o.song>0)o.song-=dt;if(o.cd>0)o.cd-=dt*(o.song>0?.65:1);
 const cx0=o.x+D.sz/2,cy0=o.y+D.sz/2,mn=(D.min||0)**2,R=D.rng*D.rng,can=u=>u.hp>0&&!(u.cloak>0)&&(u.air?!!D.air:D.air!==2),inR=u=>{const d=d2(u,cx0,cy0);return d<=R&&d>=mn};
 if(o.t==='kennel'){if(!o.out&&b.tr.some(u=>can(u)&&d2(u,cx0,cy0)<=R)){o.out=true;const hp=Math.round(70*Math.pow(GROW,o.l-1)*BAL.hp*b.tx);for(let i=0;i<D.dogs;i++)b.dogs.push({v:i%3,x:cx0+(i-1)*.35,y:cy0+D.sz/2+.2,dx:0,dy:1,hp,max:hp,dmg:D.dmg[o.l-1]*o.mul,atk:0,cd:i*.15,lv:o.l,home:{x:cx0+(i-1)*.4,y:cy0+D.sz/2+.35},tg:null});if(!b.sim)b.fx.push({k:'bark',x:cx0,y:cy0,t:.6,T:.6})}return}
 // stay on the same raider while they are in reach, so barrels don't twitch
 let u=o.tg;if(!u||!can(u)||!inR(u)){u=null;let bd=1e9;for(const x of b.tr){if(!can(x))continue;const d=d2(x,cx0,cy0);if(d<=R&&d>=mn&&d<bd){bd=d;u=x}}o.tg=u}
 if(!u){o.ang=null;return}if(o.up===false){popUp(b,o);return}
 if(!b.sim){const[p1,p2]=P(cx0,cy0),[q1,q2]=P(u.x,u.y);o.ang=Math.atan2((q2-p2)*2,q1-p1)}if(o.cd>0)return;o.cd+=D.rate;if(o.cd<0)o.cd=0;o.flash=.12;const dmg=D.dmg[o.l-1]*o.mul,z=b.sim?0:hOut(o)*.78; // where the muzzle is, near the top of the art
 if(o.t==='mortar'){const T2=D.flight;if(!b.sim)b.fx.push({k:'shell',x:cx0,y:cy0,x2:u.x,y2:u.y,t:T2,T:T2,c:D.c});b.land.push({x:u.x,y:u.y,t:T2,dmg,r:D.splash});return}
 if(o.t==='hose'){const fx=u.x-cx0,fy=u.y-cy0,L=Math.sqrt(fx*fx+fy*fy)||1;if(!b.sim)b.fx.push({k:'spray',x:cx0,y:cy0,z,x2:u.x,y2:u.y,t:.45,T:.45,c:D.c});
  for(const x of b.tr){if(x.hp<=0||x.air||d2(x,u.x,u.y)>.81)continue;hurt(b,x,dmg,'hose');if(x.hp<=0)continue;const k=(x.k==='titan'?.1:x.k==='heavy'||x.hero?.3:1)*D.push/.25;x.slow=1.3;if(!(x.kb>0)){x.kb=.25;x.kx=fx/L*k;x.ky=fy/L*k}}return}
 if(o.t==='flak'){hurtTroops(u.x,u.y,D.splash,dmg,true,o.t);if(!b.sim){b.fx.push({k:'shot',x:cx0,y:cy0,z,x2:u.x,y2:u.y,z2:tw*.9,t:.12,c:D.c,src:o.t});b.fx.push({k:'burst',x:u.x,y:u.y,z:tw*.9,r:D.splash,t:.4,T:.4,c:D.c})}return}
 hurt(b,u,dmg,o.t);if(!b.sim)b.fx.push({k:'shot',x:cx0,y:cy0,z,x2:u.x,y2:u.y,z2:u.air?tw*.9:tw*.2,t:o.t==='coil'?.18:.12,c:o.t==='coil'?T.spark.c:D.c,src:o.t,zap:o.t==='coil'?1:0})}
function stepTraps(b,dt){for(const o of b.traps){if(o.gone)continue;const D=B[o.t],x=o.x+D.sz/2,y=o.y+D.sz/2;
  if(!o.arm){const r=o.t==='oil'?.3:.55;for(const u of b.tr)if(u.hp>0&&!u.air&&!(T[u.k].stilts&&o.t==='oil')&&d2(u,x,y)<r){o.arm=o.t==='oil'?.05:.5;break}continue}
  o.arm-=dt;if(o.arm>0)continue;o.gone=true;
  if(o.t==='oil'){for(const u of b.tr)if(u.hp>0&&!u.air&&!T[u.k].stilts&&d2(u,x,y)<=D.splash*D.splash)u.slip=D.slip;if(!b.sim)b.fx.push({k:'slip',x,y,r:D.splash,t:.8,T:.8,c:'#3b3f4a'});continue}
  hurtTroops(x,y,D.splash,D.dmg[0]*BAL.dmg*b.tx,false,o.t);boom(x,y,.8)}}
function stepFx(b,dt){b.fx.forEach(f=>{f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vz-=f.g*dt;if(f.z<0){f.z=0;f.vz*=-.3;f.vx*=.6;f.vy*=.6}}});b.fx=b.fx.filter(f=>f.t>0)}
function step(dt){const b=BATTLE;if(!b.started&&!b.sim){navWarm(b);return stepFx(b,dt)}if(b.started){b.t-=dt;b.quiet+=dt}if(b.hero&&b.slamT>0)b.slamT-=dt;b.nav.made=0;
 for(const u of b.tr)stepRaider(u,b,dt);navSpread(b,dt);if(b.dogs.length)stepDogs(b,dt);stepTraps(b,dt);for(const o of b.b)stepDefence(o,b,dt);
 b.land.forEach(s=>{s.t-=dt;if(s.t<=0){hurtTroops(s.x,s.y,s.r,s.dmg);if(b.sim)return;b.fx.push({k:'ring',x:s.x,y:s.y,t:.55,big:.8});sparks(s.x,s.y,'#ffb060',8);if(!RM)for(let i=0;i<4;i++){const a=RND()*Math.PI*2;b.fx.push({k:'p',x:s.x,y:s.y,z:tw*.2,vx:Math.cos(a)*.3,vy:Math.sin(a)*.3,vz:tw*.6,g:-tw*.3,t:.9+RND()*.6,c:'smoke',r:.16+RND()*.1})}shake=Math.min(1,shake+.12)}});if(b.land.length)b.land=b.land.filter(s=>s.t>0);
 if(!b.sim)stepFx(b,dt);
 // when it's over: everything down, out of time, or nobody left who can do any damage (or nothing has been hit for 15 s and there's nobody to send)
 if(!b.started)return;const pct=pctOf(b);if(pct>=100)return finish('all');if(b.t<=0)return finish('time');
 const can=b.tr.some(u=>u.hp>0&&u.dmg);if(can&&b.quiet<15)return;
 if(!(b.sim?b.plan&&b.plan.some(p=>!p.done):Object.keys(T).some(k=>tOpen(k)&&T[k].dmg&&(T[k].hero?!b.hero:b.space>=T[k].sp))))finish('out')}
const pctOf=b=>Math.floor((b.down||0)/b.total*100+1e-9); // whole per cent, never rounded up to 100
const starsOf=b=>{const pct=pctOf(b),h=b.b.find(o=>o.t==='th');return (pct>=50?1:0)+(h&&h.dead?1:0)+(pct>=100?1:0)};
function sparks(x,y,c,n){const b=BATTLE;if(!b||b.sim||RM)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=.6+Math.random()*1.4;b.fx.push({k:'p',x,y,z:tw*.3,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:tw*(1+Math.random()*1.5),g:tw*7,t:.35+Math.random()*.3,c,r:.035})}}
function boom(x,y,big){const b=BATTLE;if(!b||b.sim)return;shake=Math.min(1,shake+.45*big);buzz(big>1?[30,40,30]:18);b.fx.push({k:'ring',x,y,t:.55,big});if(RM)return;
 for(let i=0;i<18*big;i++){const a=Math.random()*Math.PI*2,s=.8+Math.random()*2*big;b.fx.push({k:'p',x,y,z:tw*.3,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:tw*(1.5+Math.random()*3*big),g:tw*7,t:.6+Math.random()*.6,c:i%3?'#ff9b45':'#ffd27a',r:.05+Math.random()*.05})}
 for(let i=0;i<9*big;i++){const a=Math.random()*Math.PI*2;b.fx.push({k:'p',x,y,z:tw*.4,vx:Math.cos(a)*.35,vy:Math.sin(a)*.35,vz:tw*.8,g:-tw*.3,t:1+Math.random()*.9,c:'smoke',r:.2+Math.random()*.18})}}
const BURST=[];function burst(px,py,c,n){if(RM)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*80;BURST.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,t:.6,c})}}
// loot rules (ECONOMY.md): new stars pay their share of the tier's loot, replays a quarter; x hideout-vs-Hall multiplier x vaults, streak and Vault zone
function payout(e,stars,was){const rm=relMult(e.tl),k=lootMult(),L0=LOOT[e.tl-1],I0=INTEL[e.tl-1];
 if(e.rival)return {cr:Math.round(L0*RIVALF*stars/3*rm*k),iv:Math.round((2*stars+(stars?1:0))*rm),rm,gain:0};
 const gain=Math.max(0,stars-was);return {cr:Math.round(L0*STORYF*gain/3*rm*k),iv:gain?Math.round((I0*gain+2*stars)*rm):0,rm,gain}} // story pays once: replays pay nothing
// the hub brought in news from another device during a raid, its result or a layout edit: read it before saving anything over it
let LATE=false;function freshG(){if(!LATE)return false;LATE=false;G=migrate(get('sg.v1'));UNDO=[];SEL=null;return true}
function finish(why){const b=BATTLE;if(!b||b.over)return;b.over=true;b.end=typeof why==='string'?why:'quit';const stars=starsOf(b),pct=pctOf(b);
 if(b.sim){const df=b.b.filter(o=>DEFS.includes(o.t));b.res={stars,pct,end:b.end,time:b.T-b.t,manor:!b.b.some(o=>o.t==='th'&&!o.dead),stats:b.stats,left:Math.max(0,Math.round(b.t)),fell:df.filter(o=>o.dead).sort((x,y)=>x.dk-y.dk).map(o=>o.t),stood:df.filter(o=>!o.dead).map(o=>o.t)};return}
 freshG();const e=b.e,was=e.rival?0:(G.best[e.id]||0),p=payout(e,stars,was),paid=stars>0&&(!!e.rival||p.gain>0),fw=paid&&G.fw!==today(),hoard=fw?hoardDay():0;let dtr=0;const stolen=Math.round(b.stolen*p.rm);p.cr+=stolen;
 const crew=Object.keys(b.stats).map(k=>({k,n:T[k].n,used:b.stats[k].n,lost:b.stats[k].lost,dmg:Math.round(b.stats[k].dmg),kills:b.stats[k].kills})).sort((x,y)=>y.dmg-x.dmg||y.kills-x.kills),best=crew.length&&crew[0].dmg>0?crew[0]:null;
 if(e.rival){dtr=trophyDelta(stars,G.tr,e.rival.tr);G.tr=Math.max(0,G.tr+dtr);G.trBest=Math.max(G.trBest,G.tr);if(stars)G.rv++;RIV=null}
 p.cr+=hoard;const iv=p.iv+(paid?perk('intel'):0)+(fw?FIRST_WIN:0);
 if(p.gain)G.best[e.id]=stars;if(paid)G.wins++;if(fw){G.fw=today();payDay({f:FIRST_WIN,h:hoard})}G.loot+=p.cr;G.intel+=iv;G.iearn+=iv;save();
 setTimeout(()=>{RESULT={e,stars,pct,loot:p.cr,intel:iv,fw,hoard,rm:p.rm,better:p.gain>0,dtr,time:Math.max(0,Math.round(b.T-b.t)),T:Math.round(b.T),end:b.end,manor:!b.b.some(o=>o.t==='th'&&!o.dead),best,crew,stolen};BATTLE=null;refresh();if(stars)buzz([20,40,20])},stars?1400:1100)}

// ---------- turn your phone ----------
const coarse=matchMedia('(pointer: coarse)');
function checkTurn(){$('turn').classList.toggle('on',coarse.matches&&innerHeight>innerWidth)}

// ---------- layout editor: drag buildings (snap to grid), drag empty ground to pan; Save or Cancel ----------
function editLayer(){let c=$('ec-edit');if(!c){c=document.createElement('canvas');c.id='ec-edit';document.body.appendChild(c);editWire(c)}return c}
function editStart(){if(BATTLE)return;EDIT={orig:G.b.map(o=>[o,o.x,o.y]),drag:null,pan:null};SEL=null;PLACE=null;MODAL='';const c=editLayer();c.hidden=false;editDraw();refresh()}
function editEnd(keep){if(!EDIT)return;if(!keep)EDIT.orig.forEach(([o,x,y])=>{o.x=x;o.y=y});else{const now=G.b.map(o=>[o.x,o.y]);EDIT.orig.forEach(([o,x,y])=>{o.x=x;o.y=y});pushUndo('Edit layout');G.b.forEach((o,i)=>{o.x=now[i][0];o.y=now[i][1]});save()}if(SEL)delete SEL.moving;SEL=null;EDIT=null;const c=$('ec-edit');if(c)c.hidden=true;refresh()}
function editDraw(){const c=$('ec-edit');if(!c)return;const d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(innerWidth*d)){c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d)}
 const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,innerWidth,innerHeight);if(!EDIT||!EDIT.drag)return;const o=EDIT.drag.o,s=B[o.t].sz||1,f=foot(o.x,o.y,s,0);
 g.beginPath();f.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=EDIT.bad?'rgba(224,86,91,.38)':'rgba(63,181,132,.30)';g.fill();g.lineWidth=2;g.strokeStyle=EDIT.bad?'#ff6b6b':'#6fe0a8';g.stroke()}
function editWire(c){
 c.addEventListener('pointerdown',e=>{if(!EDIT)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(x){}const o=pickAt(e);
  if(o){const q=cellAt(e);EDIT.drag={o,id:e.pointerId,dx:q.x-o.x,dy:q.y-o.y,vx:o.x,vy:o.y};EDIT.bad=false;SEL=o;o.moving=true;buzz(6)}else EDIT.pan={id:e.pointerId,lx:e.clientX,ly:e.clientY};editDraw()});
 c.addEventListener('pointermove',e=>{if(!EDIT)return;const D=EDIT.drag;
  if(D&&D.id===e.pointerId){const q=cellAt(e),s=B[D.o.t].sz||1,pl=myPlot(),nx=Math.max(pl.a,Math.min(pl.b-s,q.x-D.dx)),ny=Math.max(pl.a,Math.min(pl.b-s,q.y-D.dy));if(nx!==D.o.x||ny!==D.o.y){D.o.x=nx;D.o.y=ny;EDIT.bad=!fits(D.o.t,nx,ny,D.o);if(!EDIT.bad){D.vx=nx;D.vy=ny}editDraw()}return}
  const P2=EDIT.pan;if(P2&&P2.id===e.pointerId){if(typeof camPan==='function')camPan(e.clientX-P2.lx,e.clientY-P2.ly);P2.lx=e.clientX;P2.ly=e.clientY;editDraw()}});
 const up=e=>{if(!EDIT)return;const D=EDIT.drag;if(D&&D.id===e.pointerId){if(EDIT.bad){D.o.x=D.vx;D.o.y=D.vy}delete D.o.moving;SEL=null;EDIT.drag=null;EDIT.bad=false;buzz(8)}if(EDIT.pan&&EDIT.pan.id===e.pointerId)EDIT.pan=null;editDraw()};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('wheel',e=>{if(!EDIT)return;e.preventDefault();if(typeof camZoom==='function'&&typeof CAM!=='undefined')camZoom(CAM.z*Math.exp(-e.deltaY*.0016),e.clientX,e.clientY);editDraw()},{passive:false})}
