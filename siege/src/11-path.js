// ---------- path-finding on the half-unit cell grid (Economy) ----------
// One shared "flow field" per target, raider kind and crew size: a Dijkstra from the target outwards that says, for every cell,
// which neighbour to step to next. Raiders with the same goal share it, so 90 raiders cost a handful of fields, not 90 searches.
// A barricade (or a building in the way) can be walked "through" at a price: how far this raider could have walked in the time it
// takes to break it. So they go round when that's quicker and smash in when it isn't.
// Things only ever fall during a raid, so an older field is still safe to walk while its replacement waits its turn (NAV_MAX a step).
const NPAD=4,GW=N*2+NPAD*2,GC=GW*GW,NAV_MAX=2;      // the grid has 2 units of street round the block, for raiders dropped outside it
const NAV_DX=[1,-1,0,0,1,1,-1,-1],NAV_DY=[0,0,1,-1,1,-1,1,-1],NAV_DI=NAV_DX.map((x,i)=>x+NAV_DY[i]*GW);
const navC=v=>{const c=Math.floor(v*2+1e-6)+NPAD;return c<0?0:c>=GW?GW-1:c};
const navI=(x,y)=>navC(y)*GW+navC(x);
const navX=i=>(i%GW-NPAD)/2+.25,navY=i=>((i/GW|0)-NPAD)/2+.25;
// distance from a point to a building's footprint (0 = inside it)
const rectD=(o,x,y)=>{const s=B[o.t].sz||1,dx=x<o.x?o.x-x:x>o.x+s?x-o.x-s:0,dy=y<o.y?o.y-y:y>o.y+s?y-o.y-s:0;return dx&&dy?Math.sqrt(dx*dx+dy*dy):dx+dy};
const NAV_D=new Int32Array(GC),NAV_HEAD=new Int32Array(4096),NAV_V=new Int16Array(GC*9),NAV_L=new Int32Array(GC*9),NAV_COST=new Int32Array(GC);
function navNew(b){const n={obs:new Int16Array(GC),near:new Uint8Array(GC),spk:new Uint8Array(GC),ver:1,f:new Map(),made:0,built:0,encV:0,reach:null,maskV:0,mask:null,head:new Int16Array(GC),max:b.sim?40:NAV_MAX};
 b.nav=n;b.ver=1;b.b.forEach((o,i)=>{o.i=i;const w=B[o.t].walk;if(w&&o.t!=='spikes')return;navCells(o,k=>{if(w)n.spk[k]=1;else n.obs[k]=i+1})});navNear(n);return n}
function navCells(o,fn){const s=Math.round((B[o.t].sz||1)*2),X=Math.round(o.x*2)+NPAD,Y=Math.round(o.y*2)+NPAD;for(let j=0;j<s;j++)for(let i=0;i<s;i++)fn((Y+j)*GW+X+i)}
// cells touching something solid cost a touch more, so lines run down the middle of a lane instead of scraping the wall
function navNear(n){n.near.fill(0);for(let y=1;y<GW-1;y++)for(let x=1;x<GW-1;x++){const k=y*GW+x;if(n.obs[k])continue;if(n.obs[k-1]||n.obs[k+1]||n.obs[k-GW]||n.obs[k+GW])n.near[k]=1}}
function navFall(b,o){const n=b.nav;if(!n||B[o.t].walk)return;for(const [k] of n.f)if(k.endsWith('|'+o.i))n.f.delete(k); // nobody walks to rubble
 navCells(o,k=>{if(n.obs[k]===o.i+1)n.obs[k]=0});navNear(n);n.ver++;b.ver=n.ver}
// how strong a raider is against what stands in the way: hp broken per cell walked. crew = how many are doing it together
function navPower(u,crew){const t=T[u.k],d=(u.dmg||8)/t.rate*crew/(u.spd*2);return {w:d*(t.wallx||1),b:d}}
// Dijkstra with a ring of buckets (whole-number costs, 10 = one cell), which needs no sorting. The rim cells are never entered.
function navBuild(b,ti,k,pw,rng){const n=b.nav,obs=n.obs,D=NAV_D,C=NAV_COST,nx=new Int16Array(GC).fill(-1),o=b.b[ti],H=NAV_HEAD,V=NAV_V,L=NAV_L,boom=k==='breaker';let used=0,live=0;n.built++;H.fill(-1);
 D.fill(1e9);for(let i=0;i<GC;i++){const q=obs[i];if(!q){C[i]=n.near[i]*2;continue}const w=b.b[q-1];C[i]=q===ti+1?0:Math.min(4000,10*(w.t==='wall'?(boom?5:.5+w.hp/pw.w):(boom?90:3+1.15*w.hp/pw.b/((B[w.t].sz||1)*2))))|0}
 for(let i=0;i<GW;i++)D[i]=D[GC-1-i]=D[i*GW]=D[i*GW+GW-1]=-1;
 const seed=i=>{if(D[i]<0)return;D[i]=0;V[used]=i;L[used]=H[0];H[0]=used++;live++};
 // where the walk ends: touching the target, or (ranged) any open cell it can be hit from
 if(rng>1){const r=rng-.3,s=B[o.t].sz||1,x0=navC(o.x-r),x1=navC(o.x+s+r),y0=navC(o.y-r),y1=navC(o.y+s+r);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*GW+x;if(!obs[i]&&rectD(o,navX(i),navY(i))<=r)seed(i)}}
 if(!live)navCells(o,seed);
 for(let d=0;live;d++){const hb=d&4095;while(H[hb]>=0){const q=H[hb],v=V[q];H[hb]=L[q];live--;if(D[v]!==d)continue;const ov=obs[v],e=d+C[v];
  for(let z=0;z<8;z++){const u=v+NAV_DI[z],w=e+(z<4?10:14);if(D[u]<=w)continue;
   if(z>3&&(ov||obs[u]||obs[v+NAV_DX[z]]||obs[v+NAV_DY[z]*GW]))continue; // no cutting corners
   D[u]=w;nx[u]=v;V[used]=u;L[used]=H[w&4095];H[w&4095]=used++;live++}}}
 return nx}
// the field a raider should follow to its target. Kept until its target changes or something falls.
function navField(u,b){const n=b.nav,ti=u.tg.i;if(u.fT===ti&&u.fV===n.ver&&u.fld)return u.fld;
 if(u.fT!==ti||!u.fK){let c=0;for(const x of b.tr)if(x.hp>0&&!x.air&&x.dmg&&(x.x-u.x)*(x.x-u.x)+(x.y-u.y)*(x.y-u.y)<6.3)c++;u.crew=c<3?1:c<7?2.5:5;u.fK=u.k+u.crew+'|'+ti} // about half of those close by end up on the same piece
 let f=n.f.get(u.fK);
 if((!f||f.v!==n.ver&&b.t<f.at-.4)&&n.made<n.max){n.made++;f={v:n.ver,at:b.t,nx:navBuild(b,ti,u.k,navPower(u,u.crew),T[u.k].rng)};n.f.set(u.fK,f)}
 if(!f)return u.fT===ti?u.fld:null;u.fld=f.nx;u.fT=ti;u.fV=f.v;return u.fld}
// While the player is still looking the base over, work out the routes the first raiders are likely to need, one a frame,
// so the first drop costs nothing. Tries each raider from eight sides, alone and in a small crowd.
function navWarm(b){const n=b.nav;if(!n.warm){n.warm=[];const p=b.plot,m=(p.a+p.b)/2,e=p.n/2+.5;for(const crew of [1,2.5])for(const k of Object.keys(T))if(tOpen(k)&&!T[k].air&&T[k].dmg)for(let i=0;i<8;i++){const a=i*Math.PI/4;n.warm.push([k,crew,m+Math.cos(a)*e*1.2,m+Math.sin(a)*e*1.2])}
  navReach(b);deployMask(b);return}
 for(let g=0;g<12&&n.warm.length;g++){const [k,crew,x,y]=n.warm.shift(),u={k,x,y,air:0,dmg:tStat(k,b.lv(k)).dmg*(1+b.bo.dmg/100)*b.bo.ready,spd:T[k].spd*(1+b.bo.spd/100)},tg=pickTarget(u,b);if(!tg)continue;const key=k+crew+'|'+tg.i;if(n.f.has(key))continue;
  n.f.set(key,{v:n.ver,at:b.t,nx:navBuild(b,tg.i,k,navPower(u,crew),T[k].rng)});return}}
// clear straight walk between two points, with room for shoulders
function navSee(n,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,L=Math.sqrt(dx*dx+dy*dy);if(L<.01)return true;const m=Math.ceil(L/.18),px=-dy/L*.13,py=dx/L*.13,o=n.obs;
 for(let i=1;i<=m;i++){const x=x0+dx*i/m,y=y0+dy*i/m;if(o[navI(x+px,y+py)]||o[navI(x-px,y-py)])return false}return true}
// Where to walk now: sets u.wx,u.wy (a point in clear sight) and u.brk (what has to be broken next, or null)
function navAim(u,b,fld){const n=b.nav,o=n.obs,ti=u.tg?u.tg.i+1:0;let c=navI(u.x,u.y),v=c,bx=-1,k=0;u.brk=null;
 for(;k<16;k++){const w=fld[v];if(w<0)break;if(o[w]){if(o[w]!==ti)u.brk=b.b[o[w]-1];break}v=w;if(k===0||k%2&&navSee(n,u.x,u.y,navX(v),navY(v)))bx=v;else if(k%2)break}
 if(bx<0){u.wx=u.brk?null:navX(c);u.wy=navY(c);if(u.wx==null){u.wx=navX(c);u.wy=navY(c)}return}
 u.wx=navX(bx);u.wy=navY(bx)}
// open ground that can be reached from the street without breaking anything
function navReach(b){const n=b.nav;if(n.encV===n.ver)return n.reach;const r=n.reach||(n.reach=new Uint8Array(GC)),st=[0];r.fill(0);r[0]=1;
 while(st.length){const v=st.pop(),x=v%GW,y=v/GW|0;for(let q=0;q<4;q++){const X=x+NAV_DX[q],Y=y+NAV_DY[q];if(X<0||Y<0||X>=GW||Y>=GW)continue;const u=Y*GW+X;if(r[u]||n.obs[u])continue;r[u]=1;st.push(u)}}
 n.encV=n.ver;return r}
// is a building closed in (nobody can walk up to it)?
function navShut(b,o){const n=b.nav,r=navReach(b);if(o.eV===n.ver)return o.shut;o.eV=n.ver;let open=false;navCells(o,k=>{if(r[k+1]||r[k-1]||r[k+GW]||r[k-GW])open=true});return o.shut=!open}
// 44 x 44, 1 = can't drop raiders here: within a unit of anything standing, or closed in by walls. Outside the plot is always fine.
function deployMask(b){const n=b.nav||navNew(b);if(n.maskV===n.ver)return n.mask;const M=N*2,m=n.mask||(n.mask=new Uint8Array(M*M)),r=navReach(b),p=b.plot;m.fill(0);
 for(let y=0;y<M;y++)for(let x=0;x<M;x++){const k=(y+NPAD)*GW+x+NPAD;if(!n.obs[k]){if(!r[k])m[y*M+x]=1;continue}for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<M&&Y<M)m[Y*M+X]=1}}
 if(p)for(let y=0;y<M;y++)for(let x=0;x<M;x++)if(x<p.a*2||y<p.a*2||x>=p.b*2||y>=p.b*2)m[y*M+x]=0;
 n.maskV=n.ver;return m}
// Elbow room: raiders ease apart so a crowd reads as a crowd. Never pushes anyone into a wall, and lets fighters keep their spot.
const NAV_NX=new Int16Array(512),NAV_R={heavy:.25,titan:.38,warden:.22,mender:.2};
function navSpread(b,dt){const n=b.nav,h=n.head,tr=b.tr,m=Math.min(512,tr.length),st=dt*1.3;h.fill(-1);
 for(let i=0;i<m;i++){const u=tr[i];if(u.hp<=0)continue;const c=navI(u.x,u.y);u._c=c;NAV_NX[i]=h[c];h[c]=i}
 for(let i=0;i<m;i++){const u=tr[i];if(u.hp<=0||u.slip>0)continue;const ru=NAV_R[u.k]||.17;let px=0,py=0;
  for(let q=0;q<9;q++){const c=u._c+(q%3-1)+((q/3|0)-1)*GW;if(c<0||c>=GC)continue;for(let j=h[c];j>=0;j=NAV_NX[j]){if(j===i)continue;const x=tr[j];if(x.air!==u.air)continue;const R=ru+(NAV_R[x.k]||.17);let dx=u.x-x.x,dy=u.y-x.y,d=Math.sqrt(dx*dx+dy*dy);if(d>=R)continue;
    if(d<.004){const a=i*2.4;dx=Math.cos(a);dy=Math.sin(a);d=1}const f=(R-(d===1?0:d))/R,g=ru>.17?.5:1;px+=dx/d*f*g;py+=dy/d*f*g}}
  const L=Math.sqrt(px*px+py*py);if(L<.12)continue;const busy=u.fight?.45:1,s=Math.min(1,L)*st*busy/L;let x=u.x+px*s,y=u.y+py*s;
  if(u.air){u.x=x;u.y=y;continue}if(n.obs[navI(x,u.y)])x=u.x;if(n.obs[navI(x,y)])y=u.y;
  if(u.fight&&u.at&&rectD(u.at,x,y)>u.rch)continue;u.x=x;u.y=y}}
