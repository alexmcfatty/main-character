// ---------- layouts: turns a list of buildings into a real, planned base ----------
// arrange(list, manorLevel, style, seed, opts) returns every item again with new x,y (half-unit steps, never overlapping, same answer
// for the same seed). Used for save upgrades, the player's one-tap layouts and every enemy base.
// styles: 'boxes' (compartments that share walls), 'ring', 'fort' for players; also 'street', 'funnel', 'islands', 'spread' for enemies.
// opts (all optional): turn 0..7 (turn/mirror the wall plan), gap {side,n} (an opening), clear (types kept out of the walls),
//   inside (types let in first), want {t:0..1} (how far out), side {t:'n|s|e|w'} (keep a type on that half; on screen s is bottom left,
//   e bottom right, n top right, w top left), shut (no gaps left in a ring), ward (tiny bases: wall this building in, not the Manor), shape 'line'|'corner', trials, noAve. The result also carries .info {plot, used, spur, spill, lost}.
// How it works: 1) draw a wall plan with a pen on its own sheet, many tries, keep the best; 2) flood-fill to find the rooms; 3) put the
// Manor, vaults and defences in rooms by role; 4) lay the neighbourhood round it on lanes; 5) traps, trees and lamps last.
// Everything here is a plain function (no top-level consts): old saves are laid out while 10-economy.js is still loading.
function laStyleFor(seed){return ['boxes','ring','fort','street','funnel','islands','spread'][Math.floor(rng((seed|0)*31+17)()*7)]}
function laD(x,y){return Math.sqrt(x*x+y*y)}
function laSz(t){return Math.max(1,Math.round(((B[t]||{}).sz||1)*2))}
// the land you may build on, in cells: [a,b)
function laPlot(M){const G=Math.round(N*2);let p=null;try{p=typeof plotOf==='function'?plotOf(M):null}catch(e){}
 if(p)return {a:Math.round(p.a*2),b:Math.round(p.b*2)};const n=Math.min(G,24+2*Math.max(1,Math.min(10,M|0||1)));return {a:(G-n)/2,b:(G+n)/2}}

// ---- the pen: a private 96x96 sheet. 0 empty, 1 wall, 2 gap (counts as wall when finding rooms), 3 inside a room
function laPen(lim){const S=96,g=new Uint8Array(S*S),H=S/2,p={S,H,g,n:0,lim,rooms:[],gaps:[],th:null,spur:0,x0:H,x1:H,y0:H,y1:H};
 const ok=(x,y)=>x>=H-lim&&y>=H-lim&&x<H+lim&&y<H+lim;
 p.set=(x,y)=>{const i=y*S+x;if(g[i]!==1){g[i]=1;p.n++;if(x<p.x0)p.x0=x;if(x>p.x1)p.x1=x;if(y<p.y0)p.y0=y;if(y>p.y1)p.y1=y}};
 // price of a room with walls on x0..x1, y0..y1; -1 when it can't go there. thick: allow a line right beside another
 p.cost=(x0,y0,x1,y1,thick)=>{if(!ok(x0,y0)||!ok(x1,y1))return -1;for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++)if(g[y*S+x])return -1;
  let c=0;const e=(x,y)=>{const v=g[y*S+x];if(v===3||v===2)return false;if(!v)c++;return true};
  for(let x=x0;x<=x1;x++)if(!e(x,y0)||!e(x,y1))return -1;for(let y=y0+1;y<y1;y++)if(!e(x0,y)||!e(x1,y))return -1;
  if(!thick&&c){ // no doubled lines: a new piece may not complete a solid 2x2, nor run alongside an old wall
   const out=(x,y,dx,dy)=>!g[y*S+x]&&g[(y+dy)*S+x+dx]===1;
   let run=0;for(let x=x0;x<=x1;x++){if(out(x,y0,0,-1)){if(++run>1)return -1}else run=0}run=0;for(let x=x0;x<=x1;x++){if(out(x,y1,0,1)){if(++run>1)return -1}else run=0}
   run=0;for(let y=y0;y<=y1;y++){if(out(x0,y,-1,0)){if(++run>1)return -1}else run=0}run=0;for(let y=y0;y<=y1;y++){if(out(x1,y,1,0)){if(++run>1)return -1}else run=0}}
  return c};
 p.room=(x0,y0,x1,y1)=>{for(let x=x0;x<=x1;x++){p.set(x,y0);p.set(x,y1)}for(let y=y0;y<=y1;y++){p.set(x0,y);p.set(x1,y)}for(let y=y0+1;y<y1;y++)for(let x=x0+1;x<x1;x++)g[y*S+x]=3;p.rooms.push([x0,y0,x1,y1])};
 p.line=(x0,y0,x1,y1)=>{const dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);for(let x=x0,y=y0;;x+=dx,y+=dy){p.set(x,y);if(x===x1&&y===y1)break}};
 return p}

// rows of rooms that share walls. o.lane: rows stand apart with a street of that width instead. Rooms grow outward from the Manor's
function laRows(p,W,S,r,o){const H=p.H,lane=o.lane||0,up=[],dn=[],mid={y0:H-Math.ceil(S/2)-1,h:S,v:[]},wx=o.wx||1,wy=o.wy||1;const hs=o.hs||[3,3,4,4],ws=o.ws||[3,4,4,7,7,8];
 const th0=H-Math.ceil(S/2)-1;mid.y1=mid.y0+S+1;if(p.cost(th0,mid.y0,th0+S+1,mid.y1)>W)return false;p.room(th0,mid.y0,th0+S+1,mid.y1);p.th=[th0+1,mid.y0+1];mid.v=[th0,th0+S+1];
 let y=mid.y0,z=mid.y1;for(let k=0;k<7;k++){let h=hs[Math.floor(r()*hs.length)];y-=lane?lane+1:0;up.push({y1:y,y0:y-h-1,h,v:[]});y=y-h-1;h=hs[Math.floor(r()*hs.length)];z+=lane?lane+1:0;dn.push({y0:z,y1:z+h+1,h,v:[]});z=z+h+1}
 const rows=[...up.slice().reverse(),mid,...dn];const near=(k,x)=>{if(lane)return 0;let s=0;for(const q of [rows[k-1],rows[k+1]])if(q)for(const v of q.v){const d=Math.abs(v-x);if(d===1)return 9;if(d===0)s+=1.2}return s};
 for(let guard=0;guard<70;guard++){let best=null;for(let k=0;k<rows.length;k++){const q=rows[k],c=[];
   if(q.v.length){for(let i=0;i<3;i++){const w=ws[Math.floor(r()*ws.length)],a=q.v[0],b=q.v[q.v.length-1];c.push([a-w-1,a],[b,b+w+1])}}
   else if(rows[k-1]&&rows[k-1].v.length||rows[k+1]&&rows[k+1].v.length)for(let i=0;i<5;i++){const w=ws[Math.floor(r()*ws.length)],a=H-Math.round(w/2)-1+Math.round((r()-.5)*(4+Math.sqrt(W)*.4));c.push([a,a+w+1])}
   for(const [a,b] of c){const n=p.cost(a,q.y0,b,q.y1);if(n<0||n>W-p.n)continue;const bad=near(k,a)*(q.v.includes(a)?0:1)+near(k,b)*(q.v.includes(b)?0:1);if(bad>=9)continue;
    const dx=((a+b)/2-H)*wx,dy=((q.y0+q.y1)/2-H)*wy,s=laD(dx,dy)*.55+Math.max(Math.abs(dx),Math.abs(dy))*.45+n/((b-a-1)*q.h)*4+bad+r()*2.5;if(!best||s<best.s)best={s,q,a,b}}}
  if(!best)break;const {q,a,b}=best;p.room(a,q.y0,b,q.y1);if(!q.v.includes(a))q.v.push(a);if(!q.v.includes(b))q.v.push(b);q.v.sort((m,n)=>m-n)}
 p.rowsUsed=rows.filter(q=>q.v.length);return true}
// street ends: a piece or two at the mouth of each lane, leaving a gate
function laGates(p,W,lane){const R=p.rowsUsed||[];for(let k=0;k+1<R.length;k++){const a=R[k],b=R[k+1],y0=a.y1+1,y1=b.y0-1;for(const side of [0,1]){const n=y1-y0;if(n<1||p.n+n>W)return;const xa=side?a.v[a.v.length-1]:a.v[0],xb=side?b.v[b.v.length-1]:b.v[0];
  const low=(k+side)%2,x=low?xb:xa;let ok=1;for(let y=y0;y<=y1;y++)if(p.g[y*p.S+x])ok=0;if(!ok)continue;for(let y=y0;y<=y1;y++){const gap=low?y===y0:y===y1;if(gap){p.g[y*p.S+x]=2;p.gaps.push([x,y])}else p.set(x,y)}}}}

// a middle block with the Manor (and vaults beside it), then loops round it with cross walls
function laCore(p,W,S,r,fat){const H=p.H,o=[[[S],[S]],[[S,3],[S]],[[3,S,3],[S]],[[S,3],[S,3]],[[3,S,3],[S,3]],[[3,S,3],[3,S,3]]],size=([c,q])=>{const w=c.reduce((a,b)=>a+b+1,1),h=q.reduce((a,b)=>a+b+1,1);return w*(q.length+1)+h*(c.length+1)-(q.length+1)*(c.length+1)};
 const fit=o.filter(q=>size(q)<=W*fat);let c=fit.length?fit[Math.max(0,fit.length-1-Math.floor(r()*Math.min(3,fit.length)))]:o[0];if(size(c)>W)return null;
 let [cw,rh]=c;if(r()<.5)cw=cw.slice().reverse();if(r()<.5)rh=rh.slice().reverse();const tw_=cw.reduce((a,b)=>a+b+1,0),tl_=rh.reduce((a,b)=>a+b+1,0),X=H-Math.ceil(tw_/2),Y=H-Math.ceil(tl_/2);
 let y=Y;for(const h of rh){let x=X;for(const w of cw){p.room(x,y,x+w+1,y+h+1);if(w===S&&h===S&&!p.th)p.th=[x+1,y+1];x+=w+1}y+=h+1}
 return [X,Y,X+tw_,Y+tl_]}
function laLoops(p,W,S,r,o){const H=p.H,lo=H-p.lim,hi=H+p.lim-1;let b;if(o.thick&&W<68){const e=Math.min(p.lim-4,(W-8*S-16)>>2),x=H-Math.ceil((S+e)/2)-1,y=H-Math.ceil(S/2)-1;b=[x,y,x+S+e+1,y+S+1];p.room(...b);p.th=[x+1,y+1]}else b=laCore(p,W,S,r,o.core||.45);if(!b)return false;const per=q=>2*(q[2]-q[0]+q[3]-q[1]);
 if(o.thick){const q=[b[0]-1,b[1]-1,b[2]+1,b[3]+1];if(per(q)<=W-p.n&&q[0]>=lo&&q[1]>=lo&&q[2]<=hi&&q[3]<=hi){p.line(q[0],q[1],q[2],q[1]);p.line(q[0],q[3],q[2],q[3]);p.line(q[0],q[1],q[0],q[3]);p.line(q[2],q[1],q[2],q[3]);b=q;p.thick=1}}
 const bands=[];for(let k=0;k<3;k++){const d=()=>r()<.55?3:4,wide=(o.wide||0)>r()&&k>0?3:0,q=[b[0]-d()-1-wide,b[1]-d()-1-wide,b[2]+d()+1+wide,b[3]+d()+1+wide];let c=per(q),gap=0;if(q[0]<lo||q[1]<lo||q[2]>hi||q[3]>hi)break;
  if(c>W-p.n){gap=c-(W-p.n);if(!(o.gaps&&gap<=Math.min(6,o.gaps)))break}
  const S_=p.S;p.line(q[0],q[1],q[2],q[1]);p.line(q[0],q[3],q[2],q[3]);p.line(q[0],q[1],q[0],q[3]);p.line(q[2],q[1],q[2],q[3]);
  // short of pieces: leave the front gate open (up to three cells), then a side door
  const cx=Math.floor((q[0]+q[2])/2),cy=Math.floor((q[1]+q[3])/2),holes=[[cx,q[3]],[cx+1,q[3]],[cx-1,q[3]],[q[0],cy],[q[2],cy],[q[0],cy+1]];for(let i=0;i<gap;i++){const [x,y]=holes[i];if(p.g[y*S_+x]===1){p.g[y*S_+x]=2;p.n--;p.gaps.push([x,y])}}
  for(let y=q[1]+1;y<q[3];y++)for(let x=q[0]+1;x<q[2];x++)if(!p.g[y*S_+x])p.g[y*S_+x]=3;
  bands.push([b,q]);b=q;if(gap)break}
 // cross walls, a few per loop first, never lined up with the loop inside
 const used=[];for(const want of [9,6,4]){const all=[];bands.forEach(([i,q],k)=>{for(let x=i[0];x<=i[2];x++){all.push([k,0,x,q[1]+1,x,i[1]-1]);all.push([k,1,x,i[3]+1,x,q[3]-1])}for(let y=i[1];y<=i[3];y++){all.push([k,2,q[0]+1,y,i[0]-1,y]);all.push([k,3,i[2]+1,y,q[2]-1,y])}});
  for(let i=all.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
  for(const c of all){const [k,s,x0,y0,x1,y1]=c,v=s<2,at=v?x0:y0,n=v?y1-y0+1:x1-x0+1,[i,q]=bands[k];if(n>W-p.n||n<1)continue;const e0=v?q[0]:q[1],e1=v?q[2]:q[3];if(at-e0<4&&at!==(v?i[0]:i[1])||e1-at<4&&at!==(v?i[2]:i[3]))continue;
   if(used.some(u=>u[1]===s&&(u[0]===k?Math.abs(u[2]-at)<want:Math.abs(u[2]-at)<2)))continue;if(p.gaps.some(([a,b])=>Math.abs(a-x0)<2&&Math.abs(b-y0)<6||Math.abs(b-y0)<2&&Math.abs(a-x0)<6))continue;
   p.line(x0,y0,x1,y1);used.push([k,s,at])}}
 return true}
// separate walled lots standing in open streets
function laLots(p,W,S,r,o){const H=p.H,L=p.lim,done=[];let gap=o.gap||3;const tpl=o.tpl;const off=o.off?Math.round(L*.35):0,ox_=Math.round((r()-.5)*2*off),oy_=Math.round((r()-.5)*2*off);
 const build=(x,y,c,q,isTh)=>{let yy=y;for(const h of q){let xx=x;for(const w of c){p.room(xx,yy,xx+w+1,yy+h+1);if(isTh&&w===S&&h===S&&!p.th)p.th=[xx+1,yy+1];xx+=w+1}yy+=h+1}};
 const dims=(c,q)=>[c.reduce((a,b)=>a+b+1,0),q.reduce((a,b)=>a+b+1,0)],price=(c,q)=>{const [w,h]=dims(c,q);return (w+1)*(q.length+1)+(h+1)*(c.length+1)-(q.length+1)*(c.length+1)};
 const first=[[[S,3],[S]],[[3,S,3],[S]],[[S],[S]]].filter(([c,q])=>price(c,q)<=Math.max(4*S+4,W*(W<60?1:.4))),f=first.length?first[o.solo?first.length-1:Math.floor(r()*first.length)]:[[S],[S]];if(price(...f)>W)return false;
 {const [w,h]=dims(...f),x=H-(w>>1)+ox_,y=H-(h>>1)+oy_;build(x,y,f[0],f[1],1);done.push([x,y,x+w,y+h])}
 for(let guard=0;guard<30;guard++){const left=W-p.n;let best=null;for(let i=0;i<60;i++){let [c,q]=tpl[Math.floor(r()*tpl.length)];if(r()<.5)[c,q]=[q,c];if(price(c,q)>left)continue;const [w,h]=dims(c,q),x=Math.round(H-L+r()*(2*L-1-w)),y=Math.round(H-L+r()*(2*L-1-h));
   let near=99,al=0;for(const d of done){const gx=Math.max(d[0]-x-w,x-d[2]),gy=Math.max(d[1]-y-h,y-d[3]),g=Math.max(gx,gy);near=Math.min(near,g);if(d[0]===x||d[1]===y)al=1}if(near<=gap)continue;
   const dc=Math.max(Math.abs(x+w/2-H),Math.abs(y+h/2-H)),s=(o.far?-near*1.1+Math.abs(dc-L*.62)*.5:dc+near*.5)-al*3+(near===gap+1?-2:0)+r()*1.5;if(!best||s<best.s)best={s,x,y,c,q,w,h}}
  if(!best){if(gap>2){gap--;continue}break}build(best.x,best.y,best.c,best.q);done.push([best.x,best.y,best.x+best.w,best.y+best.h])}
 return true}
// two stepped arms that open towards the front and steer raiders into the middle
function laArms(p,W){const R=(p.rowsUsed||[]);if(!R.length)return;const q=R[R.length-1],arm=[[q.v[0],q.y1,-1],[q.v[q.v.length-1],q.y1,1]],hi=p.H+p.lim-1,lo=p.H-p.lim;const xs=arm.map(a=>a[0]);
 let step=0;while(W-p.n>=2&&step<40){let ok=1;const nx=arm.map(([x,y,d])=>step%3===2?[x+d,y,d]:[x,y+1,d]);for(const [x,y] of nx)if(x<lo||x>hi||y>hi||p.g[y*p.S+x])ok=0;if(!ok)break;nx.forEach((a,i)=>{p.set(a[0],a[1]);arm[i]=a});step++}
 const c=Math.round((xs[0]+xs[1])/2);if(step>3)for(let y=q.y1+2;y<=arm[0][1];y+=2)p.gaps.push([c+(y%4?1:-1),y]);p.arms=step}

// spend what is left: small rooms on the outside, then cross walls, then a short wing wall in line with a corner
function laFinish(p,W,r,annex){const S=p.S,H=p.H,g=p.g;let left=W-p.n;
 if(annex)for(let guard=0;guard<14&&left>=5;guard++){let best=null;const sizes=left>=18?[[3,3],[7,3],[3,7],[4,4],[7,4],[4,7]]:left>=7?[[3,3],[4,3],[3,4],[4,4],[7,3],[3,7]]:[[2,2]];
  for(const [w,h] of sizes)for(let y=p.y0-h-1;y<=p.y1;y++)for(let x=p.x0-w-1;x<=p.x1;x++){const c=g[y*S+x]===3||g[(y+1)*S+x+1]?-1:p.cost(x,y,x+w+1,y+h+1);if(c<1||c>left||c>2*(w+h)+4-Math.min(w,h)-1)continue;
   const rest=left-c,dx=x+(w+1)/2-(p.x0+p.x1)/2,dy=y+(h+1)/2-(p.y0+p.y1)/2,s=c/(w*h)*6+Math.max(Math.abs(dx),Math.abs(dy))*.35+(rest===0?-4:rest<3?2:0)+r()*1.2;if(!best||s<best.s)best={s,x,y,w,h}}
  if(!best)break;p.room(best.x,best.y,best.x+best.w+1,best.y+best.h+1);p.annex=(p.annex||0)+1;left=W-p.n}
 for(const R of p.rooms.slice().sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1]))){if(left<3)break;const w=R[2]-R[0]-1,h=R[3]-R[1]-1;if(p.th&&p.th[0]>R[0]&&p.th[0]<R[2]&&p.th[1]>R[1]&&p.th[1]<R[3])continue;
  if(w>=7&&h<=left){const x=R[0]+4;if(!g[(R[1]+1)*S+x]||g[(R[1]+1)*S+x]===3){p.line(x,R[1]+1,x,R[3]-1);left=W-p.n}}else if(h>=7&&w<=left){const y=R[1]+4;p.line(R[0]+1,y,R[2]-1,y);left=W-p.n}}
 const w4=(x,y)=>(g[y*S+x-1]===1)+(g[y*S+x+1]===1)+(g[(y-1)*S+x]===1)+(g[(y+1)*S+x]===1);
 while(left>0){let best=null;for(let y=p.y0-1;y<=p.y1+1;y++)for(let x=p.x0-1;x<=p.x1+1;x++){if(g[y*S+x]||x<H-p.lim||y<H-p.lim||x>=H+p.lim||y>=H+p.lim||w4(x,y)!==1)continue;
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){if(g[(y+dy)*S+x+dx]!==1)continue;const inl=g[(y+2*dy)*S+x+2*dx]===1,sd=(g[(y+dx)*S+x+dy]?1:0)+(g[(y-dx)*S+x-dy]?1:0)+(g[(y+dy+dx)*S+x+dx+dy]===1?.5:0)+(g[(y+dy-dx)*S+x+dx-dy]===1?.5:0);const s=(inl?0:3)+sd*2-(p.lastSpur===(y+dy)*S+x+dx?.6:0)+r()*.3;if(!best||s<best.s)best={s,x,y}}}
  if(!best)break;p.set(best.x,best.y);p.lastSpur=best.y*S+best.x;p.spur++;left--}
 return left}

// pick a wall plan: many tries, score, keep the best. Returns cells on the real grid
function laPlan(style,W,S,plot,need,r,o){const half=(plot.b-plot.a)/2,keep=style==='spread'||style==='islands'?1:W>330?0:half>17?3:2,lim=Math.max(S/2+2,half-keep);let best=null;
 const ringMin=4*S+4,tries=o.trials||(W>120?style==='funnel'?6:style==='islands'||style==='spread'?8:12:W<60?70:26);
 if(!o.ward&&!o.shape)for(let k=0;k<tries;k++){const p=laPen(Math.ceil(lim));let ok=true;const small=W<ringMin;
  if(small)ok=false;
  else if(W<46&&k%2){ // very few pieces: one roomy yard round the Manor, then whatever small room still fits
   const e=(W-ringMin)>>1,a=Math.min(e,[0,4,4,5,3][Math.floor(r()*5)]),b=Math.min(e-a,W<32?1:4*(r()<.3)),x=p.H-Math.ceil((S+a)/2)-1,y=p.H-Math.ceil((S+b)/2)-1;p.room(x,y,x+S+a+1,y+S+b+1);p.th=r()<.5?[x+1,y+1]:[x+1+a,y+1]}
  else if(style==='ring')ok=laLoops(p,W,S,r,{core:W<60?1:.4,wide:W>180?.75:.2,gaps:W<150?need.traps:0});
  else if(style==='fort')ok=laLoops(p,W,S,r,{core:W<60?1:W<120?.6:.4,thick:W>=48,wide:.3,gaps:0});
  else if(style==='street'){ok=laRows(p,W-(W>70?8:0),S,r,{lane:3,wx:.62,wy:1.1,ws:[3,4,7,7]});laGates(p,W,3)}
  else if(style==='funnel'){ok=laRows(p,Math.max(ringMin,Math.round(W*(.5+r()*.14))),S,r,{wx:.8});laArms(p,W)}
  else if(style==='islands')ok=laLots(p,W,S,r,{gap:3,tpl:[[[7],[3]],[[3,3],[3]],[[4,3],[4]],[[3,3],[3,3]],[[7],[4]],[[3,3,3],[3]]]});
  else if(style==='spread')ok=laLots(p,W,S,r,{gap:2,far:1,off:1,solo:1,tpl:[[[3],[3]],[[3],[3]],[[4],[3]],[[3,3],[3]]]});
  else ok=laRows(p,W,S,r,{});
  if(!ok||!p.th)continue;const before=p.n;laFinish(p,W,r,style!=='funnel'&&(k%3===0||style==='ring'||style==='fort')||p.n<W-9);
  let area=0,slots=0;for(let i=0;i<p.g.length;i++)if(p.g[i]===3)area++;for(const R of p.rooms)slots+=Math.floor((R[2]-R[0]-1)/3)*Math.floor((R[3]-R[1]-1)/3);if(style==='ring'||style==='fort')slots=area/13;
  const bw=p.x1-p.x0,bh=p.y1-p.y0,s=(W-p.n)*2+p.spur*(W<60?12:2.2)+(p.annex||0)*(style==='ring'||style==='fort'?2.2:W>60&&(style==='islands'||style==='spread')?3:0)-Math.min(area/need.area,1.2)*14+Math.max(0,area/need.area-1.45)*22-Math.min(slots/need.slots,1.2)*12+Math.abs(bw-bh)*(style==='street'?.15:.5)+(style==='fort'&&!p.thick?10:0)+(p.gaps.length&&style==='ring'&&p.rooms.length<2?9:0)+(style==='spread'?-p.rooms.length*.7:0)+(style==='funnel'?(p.arms>4?0:8):0)+r();
  if(!best||s<best.s)best={s,p}}
 const cells=[],gaps=[];let th=null,spur=0;const T=o.turn|0,C=(plot.a+plot.b)/2;
 if(!best){ // too few pieces to close even the Manor in: a wall round its back and sides, open at the front
  return laSmall(W,S,C,T,o)}
 const p=best.p,w=p.x1-p.x0+1,h=p.y1-p.y0+1,flip=T%2,W2=flip?h:w,H2=flip?w:h;let X=Math.round(C-W2/2),Y=Math.round(C-H2/2);
 for(let y=p.y0;y<=p.y1;y++)for(let x=p.x0;x<=p.x1;x++){const v=p.g[y*p.S+x];if(v===1){const q=laTurn(x-p.x0,y-p.y0,1,w,h,T);cells.push([q[0]+X,q[1]+Y])}}
 p.gaps.forEach(([x,y])=>{const q=laTurn(x-p.x0,y-p.y0,1,w,h,T);gaps.push([q[0]+X,q[1]+Y])});const q=laTurn(p.th[0]-p.x0,p.th[1]-p.y0,S,w,h,T);th=[q[0]+X,q[1]+Y];
 return {cells,gaps,th,spur:p.spur}}
// very small bases, by hand: three sides round one building (the Manor, or o.ward), a straight barricade ('line') or two sides ('corner')
function laSmall(W,S,C,T,o){const s=o.ward?laSz(o.ward):S,e=s+1,n=e+1,use=[],open=[];
 if(o.shape==='line')for(let i=0;i<W;i++)use.push([i-Math.floor((W-n)/2),e+1]);
 else if(o.shape==='corner'){use.push([e+1,e+1]);for(let i=1;use.length<W;i++){use.push([e+1-i,e+1]);if(use.length<W)use.push([e+1,e+1-i])}}
 else{const ring=[[0,e]];for(let i=e-1;i>=0;i--)ring.push([0,i]);for(let i=1;i<=e;i++)ring.push([i,0]);for(let i=1;i<=e;i++)ring.push([e,i]);const rest=[];for(let i=1;i<e;i++)rest.push([i,e]);
  const drop=Math.max(0,ring.length-W),a=Math.ceil(drop/2);ring.forEach((q,i)=>(i>=a&&i<ring.length-(drop-a)?use:open).push(q));const mid=(rest.length-1)/2;rest.sort((p,q)=>Math.abs(q[0]-1-mid)-Math.abs(p[0]-1-mid));let l=W-use.length;rest.forEach(q=>(l-->0?use:open).push(q))}
 const f=(x,y,z)=>laTurn(x,y,z,n,n,T),off=o.ward?S+1:0,[bx,by]=o.ward?f(1,1-off,s):[0,0],X=Math.round(C-n/2-(o.ward?(T&1?(T&4?1:-1):0)*off/2:0)),Y=Math.round(C-n/2-(o.ward?(T&1?0:(T&4?1:-1))*off/2:0));const w=f(1,1,s).map((v,i)=>v+[X,Y][i]),mv=([x,y])=>[x+X,y+Y];
 let th=w;if(o.ward){const d=T&1?[T&4?1:-1,0]:[0,T&4?1:-1];th=[d[0]?(d[0]>0?w[0]+s+1:w[0]-S-1):w[0]+Math.floor((s-S)/2),d[1]?(d[1]>0?w[1]+s+1:w[1]-S-1):w[1]+Math.floor((s-S)/2)]}
 return {cells:use.map(([x,y])=>mv(f(x,y,1))),gaps:open.map(([x,y])=>mv(f(x,y,1))),th,ward:o.ward?w:null,spur:0,open:1}}
// one of the 8 turns and mirrors of a w x h sheet, for a square of size s
function laTurn(x,y,s,w,h,T){if(T&2)x=w-s-x;if(T&4)y=h-s-y;return T&1?[y,x]:[x,y]}

// ---- the ground: what stands where, with quick "how much is in this rectangle" sums
function laGround(plot){const G=Math.round(N*2),Q=G+1,occ=new Uint8Array(G*G),res=new Uint8Array(G*G),A=new Int32Array(Q*Q),D=new Int32Array(Q*Q),E=new Int32Array(Q*Q); // occ: 1 wall 2 building 3 small decor 4 trap; res: 1 decor only, 2 keep open
 const g={G,plot,occ,res,dirty:1};
 const sums=()=>{for(let y=0;y<G;y++){let a=0,d=0,e=0;for(let x=0;x<G;x++){const i=y*G+x,v=occ[i];if(v||res[i])a++;if(v===1||v===2){d++;if(v===1)e++}const j=(y+1)*Q+x+1;A[j]=A[j-Q]+a;D[j]=D[j-Q]+d;E[j]=E[j-Q]+e}}g.dirty=0};
 const sum=(T,x0,y0,x1,y1)=>{x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(G,x1);y1=Math.min(G,y1);return x1<=x0||y1<=y0?0:T[y1*Q+x1]-T[y0*Q+x1]-T[y1*Q+x0]+T[y0*Q+x0]};
 g.taken=(x,y,w,h)=>{if(g.dirty)sums();return sum(A,x,y,x+w,y+h)};g.solid=(x,y,w,h)=>{if(g.dirty)sums();return sum(D,x,y,x+w,y+h)};
 g.ring=(x,y,w,h,k)=>g.solid(x-k,y-k,w+2*k,h+2*k)-g.solid(x-k+1,y-k+1,w+2*k-2,h+2*k-2);
 g.walls=(x,y,w,h)=>{if(g.dirty)sums();return sum(E,x,y,x+w,y+h)};
 g.fill=(x,y,w,h,v)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)occ[j*G+i]=v;g.dirty=1};
 g.open=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i<0||j<0||i>=G||j>=G||occ[j*G+i])return false;return true};
 // would something here cut a lane in two?
 const free=(i,j)=>i>=0&&j>=0&&i<G&&j<G&&!occ[j*G+i];g.cuts=(x,y)=>{const u=free(x,y-1),e=free(x+1,y),d=free(x,y+1),w=free(x-1,y);let c=0;if(u&&!(e&&free(x+1,y-1)))c++;if(e&&!(d&&free(x+1,y+1)))c++;if(d&&!(w&&free(x-1,y+1)))c++;if(w&&!(u&&free(x-1,y-1)))c++;return c>1};
 return g}
// rooms: 0 outside, 1.. inside (gaps count as walls), and how many walls deep each cell is
function laRooms(g,gaps){const {G,occ}=g,wall=new Uint8Array(G*G);for(let i=0;i<G*G;i++)wall[i]=occ[i]===1?1:0;(gaps||[]).forEach(([x,y])=>{if(x>=0&&y>=0&&x<G&&y<G)wall[y*G+x]=1});
 const room=new Int16Array(G*G).fill(-1),deep=new Uint8Array(G*G).fill(99),st=[];let n=0;const flood=s=>{room[s]=n;st.push(s);while(st.length){const c=st.pop(),x=c%G,y=(c-x)/G;for(const [i,j] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){if(i<0||j<0||i>=G||j>=G)continue;const k=j*G+i;if(!wall[k]&&room[k]<0){room[k]=n;st.push(k)}}}};
 for(let i=0;i<G;i++)for(const k of [i,(G-1)*G+i,i*G,i*G+G-1])if(!wall[k]&&room[k]<0)flood(k);n=1;for(let k=0;k<G*G;k++)if(!wall[k]&&room[k]<0){flood(k);n++}
 // two rooms are neighbours when a wall one to three pieces thick stands between them
 const lv=new Array(n).fill(99),ed=[];lv[0]=0;for(let y=0;y<G;y++)for(let x=0;x<G;x++){const k=y*G+x;if(!wall[k])continue;for(const [lim,at,d] of [[x,G-x,1],[y,G-y,G]]){if(lim<1||wall[k-d])continue;let w=1;while(w<4&&w<at&&wall[k+w*d])w++;if(w<4&&w<at&&room[k-d]!==room[k+w*d])ed.push([room[k-d],room[k+w*d],w])}}
 for(let ch=1;ch;){ch=0;for(const [p,q,w] of ed){if(lv[p]+w<lv[q]){lv[q]=lv[p]+w;ch=1}if(lv[q]+w<lv[p]){lv[p]=lv[q]+w;ch=1}}}for(let k=0;k<G*G;k++)if(!wall[k])deep[k]=lv[room[k]];
 return {room,deep,n}}
// how far from the Manor each defence likes to stand (0 beside it, 1 at the outer wall) and how much it hates its own kind nearby
function laRole(t){return {vault:[.1,2],mortar:[.25,3],gat:[.4,3],coil:[.4,2.5],flak:[.4,3],tower:[.6,2.5],hose:[.75,3],cannon:[.9,2.5],kennel:[.95,3]}[t]||[.8,1.5]}

function arrange(list,M,style,seed,opts){const o=opts||{};style=style||'boxes';M=Math.max(1,M|0||1);const r=rng((seed|0)*7919+M*131+3),G=Math.round(N*2),plot=laPlot(M),by={},out=[],lost=[];
 (list||[]).forEach(q=>{if(q&&B[q.t])(by[q.t]=by[q.t]||[]).push({t:q.t,l:q.l||1,x:0,y:0})});Object.keys(by).forEach(t=>by[t].sort((p,q)=>q.l-p.l));
 const g=laGround(plot),{occ,res}=g,pull=t=>{const a=by[t]||[];by[t]=[];return a},cat=t=>B[t].cat,S=laSz('th'),kind=t=>cat(t)==='deco'?(laSz(t)>1?2:3):cat(t)==='trap'?4:cat(t)==='wall'?1:2;
 const put=(q,x,y)=>{const s=laSz(q.t);q.x=x/2;q.y=y/2;g.fill(x,y,s,s,kind(q.t));out.push(q);return true};
 const all=Object.keys(by),prot=all.filter(t=>cat(t)==='def'||t==='vault');let area=S*S,slots=1;prot.forEach(t=>by[t].forEach(()=>{area+=laSz(t)**2;slots+=laSz(t)>2?1:.5}));
 // 1. walls
 const walls=pull('wall'),W=walls.length,plan=laPlan(style,W,S,plot,{area:area*1.35,slots,traps:o.shut?0:(by.mine||[]).length},r,o);
 if(o.gap&&!plan.open){ // an opening asked for by a story level: take pieces out of the outer wall on one side and lay them elsewhere
  const cs=plan.cells,sd=o.gap.side||'s',ax=sd==='e'||sd==='w'?0:1,sg=sd==='s'||sd==='e'?1:-1,mid=(ax?plan.th[0]:plan.th[1])+S/2,far={};cs.forEach(c=>{const k=c[1-ax];if(far[k]==null||c[ax]*sg>far[k]*sg)far[k]=c[ax]});
  const row=cs.filter(c=>far[c[1-ax]]===c[ax]),main={};row.forEach(c=>main[c[ax]]=(main[c[ax]]||0)+1);const line=+Object.keys(main).sort((a,b)=>main[b]-main[a])[0],pick=row.filter(c=>c[ax]===line).sort((a,b)=>Math.abs(a[1-ax]+.5-mid)-Math.abs(b[1-ax]+.5-mid)).slice(0,o.gap.n||3);
  plan.cells=cs.filter(c=>!pick.includes(c));pick.forEach(c=>plan.gaps.push(c))}
 const tc=[plan.th[0]+S/2,plan.th[1]+S/2];plan.cells.sort((a,b)=>laD(a[0]+.5-tc[0],a[1]+.5-tc[1])-laD(b[0]+.5-tc[0],b[1]+.5-tc[1]));
 let bx=[99,99,-1,-1];plan.cells.forEach(([x,y])=>{const w=walls.shift();if(w){put(w,x,y);bx=[Math.min(bx[0],x),Math.min(bx[1],y),Math.max(bx[2],x),Math.max(bx[3],y)]}});const used=plan.cells.length;
 const RM_=laRooms(g,plan.gaps),{room,deep}=RM_,shut=plan.gaps.length?laRooms(g,[]).room:room,Rw=Math.max(4,(Math.max(bx[2]-bx[0],bx[3]-bx[1])+1)/2),bc=[(bx[0]+bx[2]+1)/2,(bx[1]+bx[3]+1)/2];
 // 2. the Manor, then vaults and defences by role
 const th=pull('th');if(th.length)put(th.shift(),plan.th[0],plan.th[1]);
 const halves=(o.side||{}),wrong=(t,X,Y)=>{const d=halves[t],c=(plot.a+plot.b)/2;return d?d==='s'?Y<=c+1:d==='n'?Y>=c-1:d==='e'?X<=c+1:X>=c-1:false};const pos={};if(plan.ward&&(by[o.ward]||[]).length)put(by[o.ward].shift(),plan.ward[0],plan.ward[1]);const note=(t,x,y)=>(pos[t]=pos[t]||[]).push([x,y]);
 const inside=(q,loose,tight)=>{const t=q.t,s=laSz(t),[w0,hate]=laRole(t),want=o.want&&o.want[t]!=null?o.want[t]:w0;let best=null;for(let y=Math.max(0,bx[1]);y<=bx[3];y++)for(let x=Math.max(0,bx[0]);x<=bx[2];x++){const k=y*G+x;if(room[k]<1||occ[k]||g.taken(x,y,s,s))continue;
   const X=x+s/2,Y=y+s/2;if(o.side&&wrong(t,X,Y))continue;const lane=shut[k]===0;if(lane&&loose)continue;const dn=Math.max(Math.abs(X-tc[0]),Math.abs(Y-tc[1]))/Rw,wl=g.walls(x-1,y-1,s+2,s+2)/(4*s+4),bd=g.solid(x-1,y-1,s+2,s+2)/(4*s+4)-wl;let c=loose?dn*2:Math.abs(dn-want)*4-(t==='vault'||t==='mortar'?deep[k]*1.2:0);c-=wl*4-bd*(tight?-3:4);if(lane)c+=t==='vault'||t==='mortar'?9:2;
   if(s<3&&!loose&&g.ring(x,y,3,3,1)>11&&!g.taken(x,y,3,3))c+=1.2;
   const ps=pos[t];if(ps)for(let i=0;i<ps.length;i++)c+=hate*3.5/Math.max(1.5,laD(ps[i][0]-X,ps[i][1]-Y));c+=r()*.25;if(!best||c<best.c)best={c,x,y,X,Y,bd:bd>.2}}
  if(best&&!tight&&best.bd&&loose)return false;if(!best||cat(t)==='def'&&!(o.inside||[]).includes(t)&&(pos[t]||[]).filter(q=>laD(q[0]-best.X,q[1]-best.Y)<5.5).length>1)return false;note(t,best.X,best.Y);return put(q,best.x,best.y)};
 const no=new Set(o.clear||[]),later=[],mix=ts=>{const a=ts.map(pull);for(let k=0;a.some(q=>q.length>k);k++)a.forEach((q,i)=>{if(q[k]){if(no.has(ts[i])||!inside(q[k]))later.push(q[k])}})};
 (o.inside||[]).forEach(t=>pull(t).forEach(q=>inside(q,1)||later.push(q)));
 mix(['vault']);mix(['mortar','gat','flak','tower']);mix(['coil']);mix(['cannon','hose']);mix(['kennel']);prot.forEach(t=>later.push(...pull(t)));
 // rooms with space left take the Armoury, landmarks and some homes; a fortress leaves those outside as bait
 if(style!=='fort'&&style!=='spread')for(const t of ['barracks','study','office','dojo','diner','gym','yard','flats']){if(no.has(t))continue;const a=pull(t),keep=t==='flats'?Math.ceil(a.length*.5):0;a.forEach((q,i)=>{if(i<a.length-keep&&inside(q,1))return;(by[t]=by[t]||[]).push(q)})}
 // 3. the avenue: from the Manor's front door (the +y side) to the edge of the block, with a small square at the wall
 const ac=Math.round(tc[0]);let ay=plan.th[1]+S-1;for(let y=ay;y<G;y++)for(let x=ac-2;x<ac+2;x++)if(occ[y*G+x]===1)ay=y;ay++;const len=plot.b-ay;
 const pairs=[];if(len>1&&!o.noAve){for(let y=ay;y<plot.b;y++)for(let x=ac-2;x<ac+2;x++)if(!occ[y*G+x])res[y*G+x]=x===ac-2||x===ac+1?1:2;
  const fo=by.fountain||[],st=by.statue||[];let y0=ay+1;
  if(len>=6&&fo.length&&g.open(ac-1,y0,2,2)){put(fo.shift(),ac-1,y0);if(st.length>1&&g.open(ac-4,y0,2,2)&&g.open(ac+2,y0,2,2)){put(st.shift(),ac-4,y0);put(st.shift(),ac+2,y0)}y0+=3}
  else if(len>=5&&st.length&&g.open(ac-1,y0,2,2)){put(st.shift(),ac-1,y0);y0+=3}
  const line=['gargoyle','flag','lamp','flag','tree','lamp','tree','lamp','tree','lamp'];let k=0;for(let y=ay;y<plot.b-1;y+=2){if(occ[y*G+ac-2]||occ[y*G+ac+1])continue;let t=null;for(let i=0;i<4&&!t;i++){const c=line[(k+i)%line.length];if((by[c]||[]).length>1){t=c;k+=i+1}}if(!t)break;const a=by[t];put(a.shift(),ac-2,y);put(a.shift(),ac+1,y)}}
 g.dirty=1;
 // 4. the neighbourhood: every building keeps a lane to the next one, lines up with it, and stays close in
 const ax=new Uint8Array(G+9),az=new Uint8Array(G+9),C=(plot.a+plot.b)/2,hp=(plot.b-plot.a)/2,rest=['barracks','yard','gym','diner','dojo','office','study','flats','truck','board','fountain','statue','court','garage','helipad'];
 let foot=0,room0=0;later.forEach(q=>foot+=(laSz(q.t)+2)**2);rest.forEach(t=>(by[t]||[]).forEach(()=>foot+=(laSz(t)+(t==='flats'?1:2))**2));for(let y=plot.a;y<plot.b;y++)for(let x=plot.a;x<plot.b;x++)if(!occ[y*G+x]&&!res[y*G+x]&&room[y*G+x]<1)room0++;
 const wideLane=foot<room0*.5?3:foot<room0*.8?2:1;
 const site=(w,h,p,gap,lo,hi)=>{let best=null;for(let y=lo;y<=hi-h;y++)for(let x=lo;x<=hi-w;x++){if(g.taken(x,y,w,h)||gap&&g.solid(x-gap,y-gap,w+2*gap,h+2*gap))continue;const X=x+w/2,Y=y+h/2,dx=Math.abs(X-C),dy=Math.abs(Y-C),d=Math.max(dx,dy)*.6+laD(dx,dy)*.4;
   let c=p.edge?Math.abs(d-hp*.86)*.7:d;c-=g.ring(x,y,w,h,gap+1)/(2*(w+h)+8*gap+4)*(p.pack==null?6:p.pack);if(ax[x])c-=.9;if(az[y])c-=.9;if(ax[x+w+1]>1)c-=.3;
   if(x<=lo||y<=lo||x+w>=hi||y+h>=hi)c+=p.edge?.2:1.2;c+=(p.tall||0)*(X+Y-2*C)*.05;if(o.side&&p.t&&wrong(p.t,X,Y))c+=60;if(p.to)c+=p.pull*Math.min(12,laD(X-p.to[0],Y-p.to[1]));if(p.not)for(let i=0;i<p.not.length;i++)c+=p.hate/Math.max(2,laD(p.not[i][0]-X,p.not[i][1]-Y));c+=r()*.35;if(!best||c<best.c)best={c,x,y}}return best};
 const settle=(w,h,p)=>{for(let gap=wideLane;gap>0;gap--){const s=site(w,h,p,gap,plot.a,plot.b);if(s)return s}return null};
 const stand=(q,p)=>{const s=laSz(q.t);p=p||{};p.t=q.t;const at=settle(s,s,p)||site(s,s,p,0,plot.a,plot.b);if(!at){lost.push(q);return null}ax[at.x]++;az[at.y]++;ax[at.x+s+1]++;note(q.t,at.x+s/2,at.y+s/2);put(q,at.x,at.y);return at};
 const tall=t=>{const h=B[t].h;return ((Array.isArray(h)?h[0]:h)||.5)-.5};
 later.sort((a,b)=>laRole(a.t)[0]-laRole(b.t)[0]);const gm=plan.gaps.length?[0,1].map(i=>plan.gaps.reduce((a,q)=>a+q[i],0)/plan.gaps.length+.5):null;later.forEach(q=>stand(q,{to:o.side&&o.side[q.t]&&no.has(q.t)?gm:null,pull:1.1,tall:tall(q.t),not:pos[q.t],hate:laRole(q.t)[1]*4}));
 const front=[ac,Math.min(plot.b-3,ay+4)];pull('barracks').forEach(q=>stand(q,{to:[ac-5,front[1]],pull:.35}));
 const yards=pull('yard');yards.slice(0,Math.ceil(yards.length/2)).forEach(q=>stand(q,{not:pos.yard,hate:14}));
 ['gym','diner','dojo','office','study'].forEach(t=>pull(t).forEach(q=>stand(q,{tall:tall(t),to:front,pull:.22,not:pos.life,hate:5})&&note('life',out[out.length-1].x*2+1.5,out[out.length-1].y*2+1.5)));
 yards.slice(Math.ceil(yards.length/2)).forEach(q=>stand(q,{not:pos.yard,hate:14}));
 // the edge of the block: court with its food truck, garage, helipad (big ones before the homes, so they always find room)
 let court=null;pull('court').forEach(q=>{court=stand(q,{edge:1,not:pos.yard,hate:4})||court});const cto=court?[court.x+2,court.y+2]:front;
 pull('garage').forEach(q=>stand(q,{edge:1,not:[cto],hate:12}));pull('helipad').forEach(q=>stand(q,{edge:1,not:[cto,...(pos.garage||[])],hate:16}));
 // flats stand in terraces of two to four, not one by one
 const fl=pull('flats'),fs=laSz('flats');while(fl.length){let k=Math.min(fl.length,fl.length>9?4:fl.length>4?3:2);if(fl.length-k===1&&k>2)k--;let at=null,v=0;for(;k>1&&!at;k--){const a=settle(fs*k,fs,{tall:.3,not:pos.terr,hate:5}),b=settle(fs,fs*k,{tall:.3,not:pos.terr,hate:5});at=a&&(!b||a.c<=b.c)?a:b;v=at===b?1:0;if(at)break}
  if(!at){stand(fl.shift(),{tall:.3});continue}ax[at.x]++;az[at.y]++;note('terr',at.x+(v?fs:fs*k)/2,at.y+(v?fs*k:fs)/2);for(let i=0;i<k;i++)put(fl.shift(),at.x+(v?0:i*fs),at.y+(v?i*fs:0))}
 pull('truck').forEach((q,i)=>stand(q,i?{to:front,pull:.3,not:pos.truck,hate:8}:{to:cto,pull:1.2}));
 pull('fountain').forEach(q=>stand(q,{not:pos.fountain||[front],hate:10}));pull('statue').forEach(q=>stand(q,{not:pos.statue||[front],hate:10}));pull('board').forEach(q=>stand(q,{edge:1,pack:2,tall:.8,not:pos.board,hate:16}));
 Object.keys(by).forEach(t=>{if(laSz(t)>1)pull(t).forEach(q=>stand(q))});
 // 5. traps in the gaps and on the ways in, then lamps, benches and trees along the lanes
 const lay=laLay(g,room,plan.gaps,r,ac,ay,court);
 const trapN=['mine','spikes','oil'].map(pull);for(let k=0;trapN.some(a=>a.length>k);k++)trapN.forEach(a=>{if(a[k]){const at=lay.trap(a[k].t);at?put(a[k],at[0],at[1]):lost.push(a[k])}});
 ['gargoyle','flag','lamp','bench','tree'].forEach(t=>pull(t).forEach(q=>{const at=lay.small(t);at?put(q,at[0],at[1]):lost.push(q)}));
 walls.forEach(q=>{const at=lay.wall();at?put(q,at[0],at[1]):lost.push(q)});Object.keys(by).forEach(t=>lost.push(...pull(t)));th.forEach(q=>lost.push(q));
 // 6. anything still homeless goes on any free ground, the claimed plot first, then the vacant land outside it
 let spill=0;const gone=[];lost.sort((a,b)=>laSz(b.t)-laSz(a.t));for(const q of lost){const s=laSz(q.t);let best=null;for(let y=0;y<=G-s;y++)for(let x=0;x<=G-s;x++){if(!g.open(x,y,s,s))continue;const out_=Math.max(0,plot.a-x,plot.a-y,x+s-plot.b,y+s-plot.b),c=(out_?50+out_*4:0)+laD(x+s/2-C,y+s/2-C);if(!best||c<best.c)best={c,x,y,o:out_}}
  if(best){put(q,best.x,best.y);if(best.o)spill++}else gone.push(q)}
 if(gone.length&&!o.dense&&!o.last){const d=laDense(list,M,G);if(d){d.info={plot,used,W,spur:plan.spur,spill:d.length,lost:[],dense:1};return d}}
 out.info={plot,used,W,spur:plan.spur,gaps:plan.gaps.length,holes:plan.gaps,spill,lost:gone,style};return out}
// the very last resort for a list far too big for its lanes: biggest first, row by row over the whole block, no lanes
function laDense(list,M,G){const q=list.filter(o=>o&&B[o.t]).map(o=>({t:o.t,l:o.l||1,x:0,y:0})).sort((a,b)=>laSz(b.t)-laSz(a.t)),occ=new Uint8Array(G*G),from={};for(const o of q){const s=laSz(o.t);let done=0;for(let k=from[s]||0;k<G*G&&!done;k++){const x=k%G,y=(k-x)/G;if(x+s>G||y+s>G)continue;let ok=1;for(let j=0;j<s&&ok;j++)for(let i=0;i<s;i++)if(occ[(y+j)*G+x+i]){ok=0;break}if(!ok)continue;for(let j=0;j<s;j++)for(let i=0;i<s;i++)occ[(y+j)*G+x+i]=1;o.x=x/2;o.y=y/2;from[s]=k;done=1}if(!done)return null}return q}

// where the one-cell things go: traps, lamps, trees, spare walls. Shared by arrange and spotFor
function laLay(g,room,gaps,r,ac,ay,court){const {G,occ,res,plot}=g,wd=new Uint8Array(G*G).fill(99),at={},all=[];const C=(plot.a+plot.b)/2,hp=(plot.b-plot.a)/2;
 let cur=[];for(let k=0;k<G*G;k++)if(occ[k]===1){wd[k]=0;cur.push(k)}while(cur.length){const nx=[];for(const c of cur){const x=c%G,y=(c-x)/G;for(const [i,j] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(i>=0&&j>=0&&i<G&&j<G&&wd[j*G+i]>wd[c]+1){wd[j*G+i]=wd[c]+1;nx.push(j*G+i)}}cur=nx}
 for(let y=0;y<G;y++)for(let x=0;x<G;x++){const v=occ[y*G+x];if(v===4)all.push([x,y])}
 const near=(a,x,y)=>{let m=99;for(const [i,j] of a||[]){const d=Math.max(Math.abs(i-x),Math.abs(j-y));if(d<m)m=d}return m},each=f=>{let b=null;for(let y=plot.a;y<plot.b;y++)for(let x=plot.a;x<plot.b;x++){const k=y*G+x;if(occ[k])continue;const c=f(x,y,k);if(c!=null&&(!b||c<b.c))b={c,x,y}}return b&&[b.x,b.y]};
 const hole=new Set((gaps||[]).map(([x,y])=>y*G+x)),stat={},F={};
 // how close the nearest one of a kind is (0..7), plus 8 when it stands three cells away in a straight line
 const stamp=(f,x,y)=>{for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){const a=x+i,b=y+j;if(a<0||b<0||a>=G||b>=G)continue;const k=b*G+a,d=Math.max(Math.abs(i),Math.abs(j));f[k]=(f[k]&8)|(i===0&&d===3||j===0&&d===3?8:0)|Math.min(f[k]&7,d)}},dens={},crowd=(t,x,y)=>{const f=dens[t]=dens[t]||new Uint8Array(G*G);for(let j=Math.max(0,y-6);j<Math.min(G,y+7);j++)for(let i=Math.max(0,x-6);i<Math.min(G,x+7);i++)f[j*G+i]++},fld=t=>{if(!F[t]){F[t]=new Uint8Array(G*G).fill(7);dens[t]=new Uint8Array(G*G);(at[t]||[]).forEach(([x,y])=>{stamp(F[t],x,y);crowd(t,x,y)})}return F[t]};
 const L={at,trap:t=>{const p=each((x,y,k)=>{if(res[k]===2&&!hole.has(k)&&y>ay+1)return null;const w=wd[k];let c=hole.has(k)?-9:room[k]>0?5+w:w>=1&&w<=3?w===1?.6:0:w<99?w*.8:laD(x-C,y-C)*.3;
    const n=g.solid(x-1,y-1,3,3);if(!hole.has(k)&&n>=2&&n<=6&&w<=3)c-=1.5;const d=near(all,x,y);c+=hole.has(k)?d<1?9:0:d<2?7:d<3?3.5:d<4?1:0;let e=0;for(let i=0;i<all.length;i++)e+=1/Math.max(2,laD(all[i][0]-x,all[i][1]-y));return c+e*2.2+r()*.4});if(p)all.push(p);return p},
  small:t=>{const own=at[t]=at[t]||[],fo=fld(t),dn=dens[t],fl_=t==='lamp'?null:fld('lamp'),gap=t==='tree'?3:t==='lamp'?4:3,edge=(x,y)=>x===plot.a||y===plot.a||x===plot.b-1||y===plot.b-1;
   if(!stat[t]){const a=stat[t]=[];for(let y=plot.a;y<plot.b;y++)for(let x=plot.a;x<plot.b;x++){const k=y*G+x;if(occ[k]||res[k]===2)continue;const n=g.solid(x-1,y-1,3,3),n2=n?0:g.solid(x-2,y-2,5,5),d=Math.max(Math.abs(x+.5-C),Math.abs(y+.5-C));let c=(t==='tree'?d*.05:d*.16)+(res[k]===1?1:0)+(room[k]>0?t==='tree'?1.6:.8:0);
     if(t==='tree')c+=(n?1:n2?-.4:0)+((x+y)%2?.4:0)-(edge(x,y)?.7:0);else if(t==='lamp')c+=(n?0:2.5)+(g.walls(x-1,y-1,3,3)?1.4:0)-(x%4?0:.7)-(y%4?0:.7);else if(t==='bench'){c+=n||n2?0:2;for(const q of at.tree||[])if(Math.abs(q[0]-x)+Math.abs(q[1]-y)===1)c-=1}else c+=(wd[k]===1&&room[k]===0?-2:1)+Math.min(12,laD(x-ac,y-ay))*.15;a.push([x,y,k,c])}}
   const byCourt=t==='bench'&&court&&own.length<3;let b=null;for(const q of stat[t]){const x=q[0],y=q[1];if(occ[q[2]])continue;let c=q[3]+r()*.5;if(b&&c-1.6>=b.c)continue;c+=dn[q[2]]*(t==='tree'?.45:.6);const o=fo[q[2]]&7;if(o<gap)c+=(gap-o)*2.2;if(fl_&&(fl_[q[2]]&7)<2)c+=1.5;if(byCourt)c+=Math.min(8,laD(x-court.x-2,y-court.y-2))*.6;
    if(fo[q[2]]&8&&t==='tree')c-=1.6;
    if((!b||c<b.c)&&!g.cuts(x,y))b={c,x,y}}
   const p=b?[b.x,b.y]:each((x,y,k)=>res[k]===2?null:r());if(p){own.push(p);stamp(fo,p[0],p[1]);crowd(t,p[0],p[1])}return p},
  // a spare piece carries on the end of a line, or closes a gap
  wall:()=>each((x,y,k0)=>{if(hole.has(k0))return null;const w=(i,j)=>i>=0&&j>=0&&i<G&&j<G&&occ[j*G+i]===1,n=w(x-1,y)+w(x+1,y)+w(x,y-1)+w(x,y+1);if(!n)return null;const inl=w(x-1,y)&&w(x-2,y)||w(x+1,y)&&w(x+2,y)||w(x,y-1)&&w(x,y-2)||w(x,y+1)&&w(x,y+2),thru=w(x-1,y)&&w(x+1,y)||w(x,y-1)&&w(x,y+1);let k=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(w(x+i,y+j))k++;return thru&&k<=6&&n===2?-20+k:(inl?0:4)+k*1.5+laD(x-C,y-C)*.05})};
 return L}

// ---- for the shop, landmarks and streets: read a base that already stands
function laRead(b,M){const plot=laPlot(M),g=laGround(plot),G=g.G;let th=null;b.forEach(o=>{if(!B[o.t]||o.dead)return;const s=laSz(o.t),x=Math.round(o.x*2),y=Math.round(o.y*2);if(o.t==='th')th=[x,y,s];const c=B[o.t].cat,v=c==='wall'?1:c==='trap'?4:c==='deco'&&s===1?3:2;for(let j=y;j<y+s;j++)for(let i=x;i<x+s;i++)if(i>=0&&j>=0&&i<G&&j<G)g.occ[j*G+i]=v});
 if(!th){const c=Math.round((plot.a+plot.b)/2);th=[c-2,c-2,4]}const ac=Math.round(th[0]+th[2]/2);let ay=th[1]+th[2]-1;for(let y=ay;y<plot.b;y++)for(let x=ac-2;x<ac+2;x++)if(g.occ[y*G+x]===1)ay=y;return {g,plot,G,th,ac,ay:ay+1}}
// the next single barricade worth laying: finish a box round the Manor, then round each vault and defence that still stands in the open
function laNextWall(b,g,room){const G=g.G,rank=['th','vault','mortar','gat','tower','flak','coil','cannon','hose','kennel'],q=b.filter(o=>rank.includes(o.t)).sort((p,o)=>rank.indexOf(p.t)-rank.indexOf(o.t));
 for(const o of q){const s=laSz(o.t),x=Math.round(o.x*2)-1,y=Math.round(o.y*2)-1,e=s+1,c=[];if(room[(y+1)*G+x+1]>0)continue;for(let i=0;i<e;i++)c.push([x+i,y+e]);for(let i=0;i<e;i++)c.push([x+e,y+e-i]);for(let i=0;i<e;i++)c.push([x+e-i,y]);for(let i=0;i<e;i++)c.push([x,y+i]);
  const v=c.map(([i,j])=>i<g.plot.a||j<g.plot.a||i>=g.plot.b||j>=g.plot.b?9:g.occ[j*G+i]);if(v.some(k=>k>1))continue;const n=c.length;for(let i=0;i<n;i++)if(!v[i]&&v[(i+n-1)%n]===1)return c[i];return c[0]}
 return null}
// the best free spot for one more building of type t in a base (default: the player's). Returns {x,y} in units, or null when it's full
function spotFor(t,base,M){const b=base||G.b;if(!B[t])return null;const m=M||((b.find(o=>o.t==='th')||{l:1}).l),R=laRead(b,m),{g,plot,ac,ay}=R,K=R.G,s=laSz(t),r=rng(b.length*131+7),cat=B[t].cat;const u=p=>p?{x:p[0]/2,y:p[1]/2}:null;
 const rm=laRooms(g,[]);for(let y=ay;y<plot.b;y++)for(let x=ac-1;x<ac+1;x++)g.res[y*K+x]=2;g.dirty=1;
 if(s===1){const L=laLay(g,rm.room,[],r,ac,ay,null);b.forEach(o=>{if(laSz(o.t)===1&&B[o.t].cat==='deco')(L.at[o.t]=L.at[o.t]||[]).push([Math.round(o.x*2),Math.round(o.y*2)])});const p=cat==='wall'?laNextWall(b,g,rm.room)||L.wall():cat==='trap'?L.trap(t):L.small(t);if(p)return u(p)}
 const same=b.filter(o=>o.t===t).map(o=>[o.x*2+s/2,o.y*2+s/2]),kin=b.filter(o=>o.t!==t&&B[o.t]&&B[o.t].cat===cat&&cat!=='wall').map(o=>[o.x*2+laSz(o.t)/2,o.y*2+laSz(o.t)/2]),ax={},az={};b.forEach(o=>{if(laSz(o.t)>1){ax[Math.round(o.x*2)]=1;az[Math.round(o.y*2)]=1}});
 const [want,hate]=laRole(t),C=(plot.a+plot.b)/2,hp=(plot.b-plot.a)/2,def=cat==='def'||t==='vault',tc=[R.th[0]+R.th[2]/2,R.th[1]+R.th[2]/2],near=(a,X,Y)=>{let d=99;for(const q of a)d=Math.min(d,laD(q[0]-X,q[1]-Y));return d};
 for(const [lo,hi] of [[plot.a,plot.b],[0,K]]){let best=null;for(let y=lo;y<=hi-s;y++)for(let x=lo;x<=hi-s;x++){if(!g.open(x,y,s,s))continue;const X=x+s/2,Y=y+s/2,k=y*K+x,inn=rm.room[k]>0,d=Math.max(Math.abs(X-C),Math.abs(Y-C))*.6+laD(X-C,Y-C)*.4;let c=d*.8;
   if(g.taken(x,y,s,s))c+=6;
   if(inn){c+=def?-7-(want<.35?rm.deep[k]*1.5:0):t==='flats'?0:2;c-=g.ring(x,y,s,s,1)/(4*s+4)*2}else{const tight=t==='flats'&&same.some(q=>(Math.abs(q[0]-X)===s&&q[1]===Y)||(Math.abs(q[1]-Y)===s&&q[0]===X));if(tight&&g.solid(x-1,y-1,s+2,s+2)<=2)c-=3;else c+=g.solid(x-1,y-1,s+2,s+2)?11:0;c-=g.ring(x,y,s,s,2)/(4*s+12)*5;if(ax[x])c-=.8;if(az[y])c-=.8}
   if(def){c+=Math.abs(laD(X-tc[0],Y-tc[1])/hp-want*.7)*4;for(const q of same)c+=hate*2/Math.max(1.5,laD(q[0]-X,q[1]-Y))}else if(kin.length)c+=Math.min(8,near(kin,X,Y))*.25;
   if(['court','helipad','garage','board'].includes(t))c+=Math.abs(d-hp*.85)*1.6-d*.8;c+=r()*.05;if(!best||c<best.c)best={c,x,y}}
  if(best)return u([best.x,best.y])}
 return null}
// lane cells for paths and walkers, as cell keys 'cx,cy' (the same keys cellsAt gives): the main avenue first, then every lane between
// and around buildings. Also .avenue: just the avenue, in order from the Manor's front door to the edge of the plot (cells under a
// barricade are left out). Works on any base, takes about a millisecond; keep the answer until the base changes.
function streets(b,M){const m=M||((b.find(o=>o.t==='th')||{l:1}).l),{g,plot,G:K,th,ac}=laRead(b,m),occ=g.occ,out=[],ave=[],on=new Uint8Array(K*K);
 for(let y=th[1]+th[2];y<plot.b;y++)for(let x=ac-1;x<ac+1;x++){const v=occ[y*K+x];if(v===0){on[y*K+x]=2;ave.push(x+','+y)}}
 for(let y=plot.a;y<plot.b;y++)for(let x=plot.a;x<plot.b;x++){const k=y*K+x;if(occ[k]||on[k])continue;let bld=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<K&&Y<K&&occ[Y*K+X]===2)bld=1}
  if(!bld)for(const [i,j] of [[1,0],[0,1]]){let a=0,c=0;for(let d=1;d<4;d++){const p=[x-i*d,y-j*d],q=[x+i*d,y+j*d];if(p[0]>=0&&p[1]>=0&&(occ[p[1]*K+p[0]]===1||occ[p[1]*K+p[0]]===2))a=a||d;if(q[0]<K&&q[1]<K&&(occ[q[1]*K+q[0]]===1||occ[q[1]*K+q[0]]===2))c=c||d}if(a&&c&&a+c<=4)bld=1}
  if(bld)on[k]=1}
 // drop odd corners nobody can walk along
 const seen=new Uint8Array(K*K);for(let s=0;s<K*K;s++){if(!on[s]||seen[s])continue;const st=[s],grp=[];seen[s]=1;while(st.length){const c=st.pop(),x=c%K;grp.push(c);for(const n of [x+1<K?c+1:-1,x?c-1:-1,c+K,c-K])if(n>=0&&n<K*K&&on[n]&&!seen[n]){seen[n]=1;st.push(n)}}if(grp.length>=5||on[s]===2)grp.forEach(c=>{if(on[c]===1)out.push(c%K+','+(c-c%K)/K)})}
 const all=ave.concat(out);all.avenue=ave;return all}
