// ---------- battle effects: sprites, explosions, collapses, shots, ground markers, end screens ----------
// Loaded after 40-fx.js, which owns the draw order. Bright, chunky and flat, with firm edges, so it all reads on sunny grass.
// Pictures (boulder, bolt, arrow, planks, coins...) come from render/m_fx.py; the rest is painted once into small sprites.
function fzCanvas(key,w,h,paint){let s=FX_SPR.get(key);if(s)return s;s=document.createElement('canvas');s.width=w;s.height=h;paint(s.getContext('2d'));FX_SPR.set(key,s);return s}
const fzRad=(g,x,y,r,st)=>{const q=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
// a rendered picture centred on a screen point. k: size against a tile, rot: angle, fx/fy: mirror. false = not loaded yet
function fzSpr(n,x,y,k,rot,fy,fx){const q=tw*k/VKT,c=vkGet(n,q);if(!c)return false;const m=vkMeta(n),w=m[2]*q,h=m[3]*q;if(!rot&&!fy&&!fx){cx.drawImage(c.c,x-w/2,y-h/2,w,h);return true}
 cx.save();cx.translate(x,y);if(rot)cx.rotate(rot);if(fy||fx)cx.scale(fx?-1:1,fy?-1:1);cx.drawImage(c.c,-w/2,-h/2,w,h);cx.restore();return true}
const FZ_PICS=['fx.bolt_1','fx.arrow_1','fx.harpoon_1','fx.keg_1','fx.plank_1_0','fx.plank_1_1','fx.stone_1_0','fx.stone_1_1'];for(let i=0;i<8;i++)FZ_PICS.push('fx.boulder_1_'+i);for(let i=0;i<4;i++)FZ_PICS.push('fx.coin_1_'+i);
const fzWarm=()=>FZ_PICS.forEach(vkImg); // fetched as a raid opens, so the first shot already has its picture
// a soft coloured glow with no hot core
function fxSoftSpr(c){return fzCanvas('~soft'+c,64,64,g=>{const h=fxHex(c);fzRad(g,32,32,32,[[0,`rgba(${h},1)`],[.35,`rgba(${h},.5)`],[.7,`rgba(${h},.13)`],[1,`rgba(${h},0)`]])})}
function fxDiscSpr(){return fzCanvas('~disc',64,64,g=>fzRad(g,32,32,32,[[0,'rgba(20,34,60,1)'],[.6,'rgba(20,34,60,.7)'],[1,'rgba(20,34,60,0)']]))}
// fat cartoon puffs in three flat tones, lit from the upper left. v: 0 smoke, 1 white steam, 2 tan dust, 3 smoke lit by fire, 4 frost
const FZ_PUFF=[['#b3a99c','#e4ddd2','#ffffff'],['#c6d6e4','#f1f7fc','#ffffff'],['#bb925d','#e0bf8d','#f7e4bf'],['#cf5a1d','#f7a24a','#ffdf92'],['#86c6ee','#d2efff','#ffffff']];
function fxSmokeSpr(v){v=v||0;return fzCanvas('~puff'+v,96,96,g=>{const r=rng(71+v*13),C=FZ_PUFF[v],b=[[48,48,24]];for(let i=0;i<8;i++){const a=i/8*6.283+r()*.4;b.push([48+Math.cos(a)*21,48+Math.sin(a)*19,12+r()*7])}
 const L=(c,dx,dy,k)=>b.forEach(([x,y,q])=>fzRad(g,x+dx,y+dy,q*k,[[0,c],[.86,c],[1,c+'00']]));L(C[0],2,4,1.04);L(C[1],0,0,.98);L(C[2],-4,-5,.6)})}
// the fireball: 8 frames, a white-hot heart in fat bands of yellow, orange and red that breaks up into tan smoke
function fzFireSpr(){return fzCanvas('~fire',8*128,128,g=>{for(let f=0;f<8;f++){const u=f/7,r=rng(31),R=16+26*Math.sqrt(u),b=[[0,0,1]];for(let i=0;i<11;i++){const a=i/11*6.283+r()*.4;b.push([Math.cos(a),Math.sin(a)*.94,.5+r()*.3])}
 g.save();g.beginPath();g.rect(f*128,0,128,128);g.clip();const L=(c,k,dx,dy)=>{if(k<=.04)return;g.fillStyle=c;for(const [x,y,q] of b){g.beginPath();g.arc(f*128+64+x*R*k*.95+(dx||0),66+y*R*k*.95-u*5+(dy||0),Math.max(.5,q*R*k*(.9-u*.12)),0,7);g.fill()}};
 if(u>.55){L('#b58e66',1,2,4);for(const [x,y,q] of [...b].sort((p,q)=>p[1]-q[1]))for(const [c,k,o] of [['#c9a273',1,2],['#ead0a8',.92,0],['#fff3da',.5,-4]]){g.fillStyle=c;g.beginPath();g.arc(f*128+64+x*R*.8+o,66+y*R*.8-u*5+o,q*R*k*.62,0,7);g.fill()}if(u<.7)for(let i=1;i<6;i++){const q=b[i*2];g.fillStyle='#ff9a2e';g.beginPath();g.arc(f*128+64+q[0]*R*.4,62+q[1]*R*.4,R*.17,0,7);g.fill()}}else{L('#c9300f',1);L('#ff6a14',.9-u*.1);L('#ffb21f',.76-u*.4);L('#ffe95e',.58-u*.6);L('#ffffff',.38-u*.8)}g.restore()}})}
// the first instant of any bang: a fat spiky star
function fzPowSpr(){return fzCanvas('~pow',128,128,g=>{const S=(r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<20;i++){const a=i/20*6.283,q=i%2?r*.56:r*(i%4?.8:1);g.lineTo(64+Math.cos(a)*q,64+Math.sin(a)*q)}g.closePath();g.fill()};S(62,'#ff8a1a');S(52,'#ffd92e');S(36,'#ffffff')})}
// bare burnt earth
function fxScorchSpr(v){v=(v||0)%3;return fzCanvas('~scorch'+v,96,96,g=>{const r=rng(400+v*17),L=(R,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<13;i++){const a=i/13*6.283,q=R*(.78+r()*.3);g.arc(48+Math.cos(a)*q*.6,48+Math.sin(a)*q*.6,q*.42,0,7);g.closePath()}g.fill()};L(44,'rgba(140,100,52,.6)');L(33,'rgba(92,60,32,.85)');L(18,'rgba(58,36,22,.9)')})}
// small flat shapes: a four-point sparkle, a leaf, a healing cross and a snowflake
function fzBitSpr(k){return fzCanvas('~bit'+k,48,48,g=>{g.translate(24,24);g.lineJoin=g.lineCap='round';
 if(k==='star'||k==='starw'){const S=(r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i*.7854,q=i%2?r*.4:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fill()};S(24,k==='star'?'#e07b00':'#2f86d8');S(19,k==='star'?'#ffdb2e':'#bdeaff');S(11,'#fff')}
 else if(k==='leaf'){g.beginPath();g.moveTo(-19,8);g.quadraticCurveTo(-8,-20,20,-10);g.quadraticCurveTo(12,18,-19,8);g.fillStyle='#46d14a';g.strokeStyle='#167a2c';g.lineWidth=4;g.stroke();g.fill();g.strokeStyle='#d6ff9a';g.lineWidth=2.6;g.beginPath();g.moveTo(-13,5);g.quadraticCurveTo(0,-4,12,-6);g.stroke()}
 else if(k==='plus'){for(const [w,c] of [[17,'#167a2c'],[10,'#7dff6e']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-13,0);g.lineTo(13,0);g.moveTo(0,-13);g.lineTo(0,13);g.stroke()}}
 else for(const [w,c] of [[9,'#3f9fe0'],[4.5,'#ffffff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<6;i++){const a=i*1.0472,C=Math.cos(a),S=Math.sin(a);g.moveTo(0,0);g.lineTo(C*18,S*18);g.moveTo(C*10+S*5,S*10-C*5);g.lineTo(C*14,S*14);g.lineTo(C*10-S*5,S*10+C*5)}g.stroke()}})}
function fzBit(k,x,y,r,rot){const s=fzBitSpr(k);if(!rot){cx.drawImage(s,x-r,y-r,r*2,r*2);return}cx.save();cx.translate(x,y);cx.rotate(rot);cx.drawImage(s,-r,-r,r*2,r*2);cx.restore()}

// ---------- shapes on the ground ----------
// a circle of R cells round (x,y), as the ellipse it makes on the ground
function fzCircle(x,y,R){const p=P(x,y);cx.beginPath();cx.ellipse(p[0],p[1],Math.max(0,R*tw*.7071),Math.max(0,R*th*.7071),0,0,FX_TAU);return p}
// run fn with the canvas in grid units, so cached Path2D shapes lie flat on the ground at any zoom
function fzGrid(fn){cx.save();cx.transform(tw/2,th/2,-tw/2,th/2,ox,oy);fn();cx.restore()}
// a fat ring that runs outwards and thins as it goes: e 0..1
function fzRing(x,y,R,e,w,c,a){if(e<=0||e>=1)return;fzCircle(x,y,R*fxEaseOut(e));cx.globalAlpha=a*Math.min(1,(1-e)*2);cx.strokeStyle=c;cx.lineWidth=Math.max(1,tw*w*(1-e*.8));cx.stroke();cx.globalAlpha=1}

// ---------- spawners ----------
const fzR=(a,b)=>a+Math.random()*(b-a);
// bits thrown outwards. what: a picture ('fx.plank_1_0') or a colour; list = several to pick from
function fzThrow(x,y,z,n,list,sp,up2,r,t){if(RM)return;for(let i=0;i<n;i++){const a=Math.random()*FX_TAU,v=sp*fzR(.5,1.2);fxP('deb',x,y,z,Math.cos(a)*v,Math.sin(a)*v,up2*fzR(.6,1.2),t*fzR(.8,1.2),list[i%list.length],r*fzR(.75,1.3))}}
function fzStars(x,y,z,n,sp,r,k){if(RM)return;for(let i=0;i<n;i++){const a=i/n*FX_TAU+Math.random(),v=sp*fzR(.6,1.2);fxP(k||'star',x,y,z,Math.cos(a)*v,Math.sin(a)*v,fzR(.4,1.8)*sp,fzR(.35,.6),'',r*fzR(.7,1.2))}}
const FZ_WOOD=['fx.plank_1_0','fx.plank_1_1'],FZ_ROCK=['fx.stone_1_0','fx.stone_1_1'],FZ_MIX=[...FZ_WOOD,...FZ_ROCK],FZ_DIRT=['#7a4e28','#9b6a38','#5fa532'];
// what: 'keg' (Olaf), 'pot' (fire pot), 'wall', or a building going up
function fzBoom(x,y,big,z,what){const h=z||0,b=Math.sqrt(big),hot=what==='keg'||what==='pot';fxP('pow',x,y,.3*b+h,0,0,0,.13,'',(hot?.95:.7)*b);fxP('wave',x,y,0,0,0,0,.35,'#ffffff',1.35*b);if(!h)fxDecal(x,y,.5*b);
 for(let i=0;i<(RM?1:hot?3:2);i++){const o=fxP('fire',x+(i?fzR(-.25,.25)*b:0),y+(i?fzR(-.25,.25)*b:0),(.25+(i?fzR(0,.25):0))*b+h,0,0,.45,fzR(.36,.46),'',(i?.42:.62)*b*(hot?1:.85));if(o)o.t+=i*.06}
 if(RM)return;
 for(let i=0;i<Math.round(3+2*big);i++){const a=Math.random()*FX_TAU,v=fzR(.25,.6),o=fxP(i%3?'smk':'smkf',x+Math.cos(a)*.2*b,y+Math.sin(a)*.2*b,.25*b+h,Math.cos(a)*v,Math.sin(a)*v,fzR(.5,1),fzR(.7,1.2),'',fzR(.17,.27)*b);if(o)o.t+=fzR(.08,.18)}
 if(what==='keg'){fzThrow(x,y,.2+h,5,FZ_WOOD,2.2,4.2,.14,.9);fzThrow(x,y,.2+h,4,['#c42a24','#565d6b'],2.2,3.8,.07,.9)}else if(what==='pot'){fzThrow(x,y,.2,5,['#c4632e','#8a4423'],1.6,3,.07,.9);for(let i=0;i<4;i++)FZ_FIRE.push({x:x+fzR(-.5,.5),y:y+fzR(-.5,.5),t:fzR(.8,1.5),s:fzR(.26,.42)});if(FZ_FIRE.length>16)FZ_FIRE.splice(0,FZ_FIRE.length-16)}
 if(hot)fzStars(x,y,.3+h,5,1.7,.12);fzDust(x,y,big*.8,Math.round(4*b))}
function fzDust(x,y,big,n){if(RM)return;for(let i=0;i<n;i++){const a=i/n*FX_TAU+Math.random()*.4,v=fzR(.9,1.4)*Math.sqrt(big);fxP('dust',x+Math.cos(a)*.2*big,y+Math.sin(a)*.2*big,.05,Math.cos(a)*v,Math.sin(a)*v,fzR(.12,.3),fzR(.6,.95),'',fzR(.15,.24)*Math.sqrt(big))}}
// a boulder lands: earth and turf fly, rocks bounce off, and a brown dent is left in the grass
const FZ_HIT=[];
function fzSplash(x,y){FZ_HIT.push([x,y,TIME]);if(FZ_HIT.length>8)FZ_HIT.shift();fxDecal(x,y,.6);fxP('wave',x,y,0,0,0,0,.35,'#fff4d8',1.2);fzDust(x,y,1.1,7);fzThrow(x,y,.1,9,FZ_DIRT,1.3,4.2,.075,.9);fzThrow(x,y,.1,4,FZ_ROCK,1.2,2.8,.17,1);
 if(!RM)for(let i=0;i<4;i++){const a=Math.random()*FX_TAU;fxP('dust',x,y,.1,Math.cos(a)*.35,Math.sin(a)*.35,fzR(1,1.9),fzR(.5,.8),'',fzR(.2,.28))}}
const fzWasRock=(x,y)=>FZ_HIT.some(h=>h[0]===x&&h[1]===y&&TIME-h[2]<.4);
// blasts that go off a moment later (a building coming apart)
const FZ_LATER=[],FZ_FALL=[],FZ_FIRE=[];
function fzLater(d,x,y,big,z){if(FZ_LATER.length<24)FZ_LATER.push({t:d,x,y,big,z})}
function fzStep(dt){for(let i=FZ_LATER.length-1;i>=0;i--){const q=FZ_LATER[i];q.t-=dt;if(q.t<=0){FZ_LATER.splice(i,1);fzBoom(q.x,q.y,q.big,q.z);shake=Math.min(1,shake+.12*q.big)}}
 for(let i=FZ_FALL.length-1;i>=0;i--){FZ_FALL[i].t-=dt;if(FZ_FALL[i].t<=0)FZ_FALL.splice(i,1)}
 for(let i=FZ_FIRE.length-1;i>=0;i--){FZ_FIRE[i].t-=dt;if(FZ_FIRE[i].t<=0)FZ_FIRE.splice(i,1)}
 for(let i=FZ_PR.length-1;i>=0;i--){const q=FZ_PR[i];q.a+=dt;if(!q.hit&&q.a>=q.d){q.hit=1;if(q.end)q.end(q)}if(q.a>=q.d+q.s){FZ_PR[i]=FZ_PR[FZ_PR.length-1];FZ_PR.pop()}}}
function fzReset(){FZ_LATER.length=0;FZ_FALL.length=0;FZ_FIRE.length=0;FZ_PR.length=0;FZ_HIT.length=0;FX_LP.length=0;FX_DEC.length=0;FX_CORPSE.length=0;FX_SHELLS.length=0;FX_FLASH=0;FX_SLOW=0;FZ_WET.length=0}
function fzCoins(x,y,z,n,sp){if(RM)return;for(let i=0;i<n;i++){const a=Math.random()*FX_TAU,v=fzR(.4,1.6)*(sp||1);fxP('coin',x,y,z,Math.cos(a)*v,Math.sin(a)*v,fzR(2.4,5)*(sp||1),fzR(1.1,1.7),'',Math.random())}}
// a building goes down: it sinks into its own dust while planks, stones and (from a hoard) gold fly out
function fzCollapse(o){const s=B[o.t].sz||1,c=ctr(o),wall=o.t==='wall',hq=o.t==='th',h=fxBH(o)/tw,l=o.l|0||1;fxDecal(c.x,c.y,s*(wall?.4:.8));if(RM)return;
 if(vkOf(o)&&FZ_FALL.length<10)FZ_FALL.push({o,key:1,t:wall?.3:hq?.95:.6,T:wall?.3:hq?.95:.6});
 fzDust(c.x,c.y,wall?.7:s*1.25,wall?5:Math.round(8*s));if(wall){fzThrow(c.x,c.y,.2,4,l<3?FZ_WOOD:l===5?['#bfeaff','#7fcdf5']:FZ_ROCK,1.1,2.6,l===5?.07:.13,.9);return}
 fzCoins(c.x,c.y,h*.4+.2,o.t==='vault'?26:hq?12:B[o.t].cat==='life'?8:o.t==='flats'?5:0);
 fzLater(.16,c.x+.2*s,c.y-.1,.35*s,h*.4);if(hq)fzLater(.45,c.x,c.y+.3,.8,h*.2);
 fzThrow(c.x,c.y,h*.45,Math.round(6*s),l<3?FZ_WOOD:FZ_MIX,1.5,3,.2,1.3);for(let i=0;i<4*s;i++){const a=Math.random()*FX_TAU;fxP('dust',c.x+Math.cos(a)*.3*s,c.y+Math.sin(a)*.3*s,h*fzR(.1,.6),Math.cos(a)*.6,Math.sin(a)*.6,fzR(.2,.9),fzR(.7,1.1),'',fzR(.24,.36)*Math.sqrt(s))}}
function fzDrawFall(q){const vn=vkOf(q.o),sp=vn&&vkSp(vn);if(!sp)return;const e=1-q.t/q.T,p=P(q.o.x,q.o.y),s=(B[q.o.t]||{}).sz||1,base=Math.min(sp.h,sp.ay+s*sp.tw/2),sink=e*e*base*.92,keep=base-sink;if(keep<2)return;const sr=sp.c.width/sp.w;
 cx.save();cx.globalAlpha=Math.min(1,(1-e)*3);const x=p[0]-sp.ax+Math.sin(TIME*70)*tw*.03*(1-e),y=p[1]-sp.ay+sink;cx.drawImage(sp.c,0,0,sp.c.width,keep*sr,x,y,sp.w,keep);cx.restore()}

// ---------- ground layer: under every building and raider ----------
function fzGround(b){fzWet();cx.save();for(const o of FX_LP)if(o.k==='wave')fzRing(o.x,o.y,o.r,fxClamp(1-o.t/o.T,0,1),.13,o.c,.85);
 for(const f of b.fx){
  // the Stone Thrower: a red ring where the boulder will land, closing in, and the boulder's own shadow
  if(f.k==='shell'){const p=fxClamp(1-f.t/(f.T||1),0,1),R=B.mortar.splash||1.2;fzCircle(f.x2,f.y2,R);cx.fillStyle='rgba(255,255,255,.2)';cx.fill();cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=Math.max(1.4,tw*.04);cx.stroke();fzCircle(f.x2,f.y2,R*(1-p));cx.strokeStyle='rgba(255,64,36,.8)';cx.stroke();
   const g=P(fxLerp(f.x,f.x2,p),fxLerp(f.y,f.y2,p)),k=.26-.1*Math.sin(p*Math.PI);fxEll(g[0],g[1],tw*k,tw*k*.5,`rgba(20,50,10,${.45-.2*Math.sin(p*Math.PI)})`)}
  else if(f.k==='song'){const e=fxClamp(1-f.t/f.T,0,1),p=P(f.x,f.y);cx.fillStyle='#fff';cx.strokeStyle='#5a2f7a';cx.lineWidth=Math.max(1.5,tw*.03);for(let i=0;i<3;i++){const q=fxClamp(e*1.3-i*.15,0,1);if(q<=0||q>=1)continue;const x=p[0]+tw*((i-1)*.26+.08*Math.sin(q*7+i)),y=p[1]-f.z-tw*(.1+.65*q),z=tw*.075;cx.globalAlpha=Math.min(1,(1-q)*3);cx.beginPath();cx.ellipse(x,y,z,z*.75,-.4,0,7);cx.moveTo(x+z*.7,y);cx.lineTo(x+z*.7,y-z*3.2);cx.lineTo(x+z*2.1,y-z*2.3);cx.lineTo(x+z*1.15,y-z*2.5);cx.lineTo(x+z*1.15,y);cx.closePath();cx.stroke();cx.fill()}cx.globalAlpha=1}
  else if(f.k==='heal'){const e=fxClamp(1-f.t/(f.T||.5),0,1),R=f.r||2;fzCircle(f.x,f.y,R*fxEaseOut(e));cx.globalAlpha=(1-e)*.3;cx.fillStyle='#8dff6a';cx.fill();fzRing(f.x,f.y,R,e,.13,'#2fae3c',.9);fzRing(f.x,f.y,R*.96,e,.06,'#e2ffb8',1);
   if(!f._s){f._s=1;if(!RM)for(let i=0;i<9;i++){const a=i/9*FX_TAU,d=fzR(.3,1)*R*.75;fxP(i%3?'leaf':'plus',f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,.05,Math.cos(a)*.2,Math.sin(a)*.2,fzR(.9,1.5),fzR(.6,.95),'',fzR(.09,.13))}}}
  else if(f.k==='slam'){const e=fxClamp(1-f.t/(f.T||.8),0,1),R=f.r||3.2;
   // the ground splits, then three rings of thunder run out
   if(!f._sd)f._sd=1+Math.random()*1e5|0;const r=rng(f._sd);cx.lineCap=cx.lineJoin='round';cx.beginPath();for(let i=0;i<9;i++){let a=i/9*FX_TAU+r()*.4,p=P(f.x+Math.cos(a)*.25,f.y+Math.sin(a)*.25);cx.moveTo(p[0],p[1]);const L=R*(.45+r()*.35)*Math.min(1,e*5);for(let k=1;k<5;k++){a+=(r()-.5)*.6;const d=.25+L*k/4;p=P(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d);cx.lineTo(p[0],p[1])}}
   cx.globalAlpha=Math.min(1,(1-e)*1.6);cx.strokeStyle='#5d3517';cx.lineWidth=Math.max(2,tw*.09);cx.stroke();cx.strokeStyle='#ffd83a';cx.lineWidth=Math.max(1,tw*.035);cx.stroke();
   fzCircle(f.x,f.y,R*fxEaseOut(e));cx.globalAlpha=(1-e)*.28;cx.fillStyle='#fff3a0';cx.fill();
   for(let i=0;i<3;i++){const q=e*1.35-i*.15;fzRing(f.x,f.y,R,q,.3-i*.06,'#2f7dff',.75);fzRing(f.x,f.y,R*.97,q,.16-i*.03,i?'#ffffff':'#ffe23a',1)}}}
 cx.restore();cx.globalAlpha=1}
function fzSlam(x,y){fxDecal(x,y,1.1);shake=Math.min(1,shake+.3);fxP('pow',x,y,.3,0,0,0,.18,'',1.5);if(RM)return;for(let i=0;i<14;i++){const a=i/14*FX_TAU,v=fzR(2.2,3.1);fxP('dust',x+Math.cos(a)*.4,y+Math.sin(a)*.4,.06,Math.cos(a)*v,Math.sin(a)*v,fzR(.2,.5),fzR(.6,.9),'',fzR(.2,.3))}
 fzThrow(x,y,.1,8,FZ_DIRT,2.2,3.6,.075,1);fzThrow(x,y,.1,4,FZ_ROCK,2,3.6,.15,1);for(let i=0;i<6;i++){const a=i/6*FX_TAU+Math.random()*.5,d=fzR(1,2.6);FZ_PR.push({k:'zap',x:x+Math.cos(a)*d+.5,y:y+Math.sin(a)*d+.5,z:3.6,x2:x+Math.cos(a)*d,y2:y+Math.sin(a)*d,z2:0,a:-i*.06,d:.01,s:.24,w:1.1,end:q=>fzStars(q.x2,q.y2,.1,3,1.3,.11)})}}

// ---------- shots: the hit has already counted, so these are only for show and run on their own clock ----------
// {k, x,y,z -> x2,y2,z2 (grid, heights in tile widths), a age, d flight time, s time it stays afterwards, arc, end()}
const FZ_PR=[];
const FZ_SHOT={ // pic, speed (tiles a second), size, arc, how long it stays stuck
 cannon:{k:'bolt',n:'fx.bolt_1',v:15,sz:.78,arc:.03,s:.55},tower:{k:'arrow',n:'fx.arrow_1',v:16,sz:.66,arc:.09,s:.5},archer:{k:'arrow',n:'fx.arrow_1',v:14,sz:.6,arc:.12,s:.4},flak:{k:'harp',n:'fx.harpoon_1',v:17,sz:.72,arc:.02,s:.3},gat:{k:'fire',v:13,sz:.12,arc:.02,s:0},glider:{k:'lance',v:14,sz:1,arc:0,s:.1}};
function fzShot(f){if(f._s)return;f._s=1;if(FZ_PR.length>70)return;const q={x:f.x,y:f.y,z:(f.z||0)/tw,x2:f.x2,y2:f.y2,z2:(f.z2||0)/tw,a:0};
 if(f.zap||FX_ZAPC.has(f.c)){Object.assign(q,{k:'zap',d:.01,s:.24,w:1,end:e=>fzStars(e.x2,e.y2,e.z2,4,1.5,.12,'starw')});FZ_PR.push(q);return}
 const S=FZ_SHOT[f.src]||FZ_SHOT.archer,D=Math.hypot(q.x2-q.x,q.y2-q.y),far=Math.max(.01,D);
 // start clear of the bow, not inside it
 const m=Math.min(.45,.5/far);q.x+=(q.x2-q.x)*m;q.y+=(q.y2-q.y)*m;q.k=S.k;q.S=S;q.d=RM?.02:Math.max(.05,far*(1-m)/S.v);q.s=S.s;q.arc=S.arc*far;
 if(S.k==='bolt'){q.x2+=fzR(-.12,.12);q.y2+=fzR(-.12,.12);if(q.z2<.4)q.z2=.12;q.end=e=>{fzThrow(e.x2,e.y2,e.z2,2,['#b5713a','#e0b06c'],.9,2,.045,.45);fxP('dust',e.x2,e.y2,.05,0,0,.3,.4,'',.14)};if(!RM)fxP('dust',q.x,q.y,q.z,0,0,.2,.3,'',.09)}
 else if(S.k==='arrow'){if(q.z2<.4)q.z2=.1;q.x2+=fzR(-.1,.1);q.y2+=fzR(-.1,.1)}
 else if(S.k==='harp'){q.end=e=>fzSkyPuff(e.x2,e.y2,e.z2)}
 else if(S.k==='fire'){q.x2+=fzR(-.15,.15);q.y2+=fzR(-.15,.15);q.end=e=>{fxP('fire',e.x2,e.y2,e.z2,0,0,.3,.24,'',.2);if(!RM&&Math.random()<.4)fxP('emb',e.x2,e.y2,e.z2,fzR(-.6,.6),fzR(-.6,.6),1.2,.4,'',.09)}}
 else q.end=e=>{fxP('pow',e.x2,e.y2,e.z2,0,0,0,.12,'',.3)};
 FZ_PR.push(q)}
const fzAt=(q,u)=>{const p=P(q.x+(q.x2-q.x)*u,q.y+(q.y2-q.y)*u);return [p[0],p[1]-(q.z+(q.z2-q.z)*u+Math.sin(u*Math.PI)*q.arc)*tw]};
// a streak that tapers to nothing behind something flying: u0..u1 along its path
function fzStreak(q,u0,u1,w,c,a){const n=4,A=[],Z=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,p=fzAt(q,u),e=fzAt(q,u+.01),d=Math.hypot(e[0]-p[0],e[1]-p[1])||1,k=w*i/n/d;A.push(p[0]-(e[1]-p[1])*k,p[1]+(e[0]-p[0])*k);Z.unshift(p[0]+(e[1]-p[1])*k,p[1]-(e[0]-p[0])*k)}
 const pts=A;for(let i=0;i<Z.length;i+=2)pts.push(Z[i],Z[i+1]);cx.globalAlpha=a;fxShape(pts,c)}
function fzShots(){for(const q of FZ_PR){if(q.a<0)continue;const u=Math.min(1,q.a/q.d),after=Math.max(0,q.a-q.d),l=q.s?fxClamp((q.s-after)/(q.s*.5),0,1):1;
  if(q.k==='zap'){const A=P(q.x,q.y),Z=P(q.x2,q.y2),e=fxClamp(1-after/q.s,0,1),y2=Z[1]-q.z2*tw;fzBolt(A[0],A[1]-q.z*tw,Z[0],y2,Math.min(1,e*1.6),q.w);const r=tw*.42*e;cx.globalAlpha=1;cx.drawImage(fzPowSpr(),Z[0]-r,y2-r,r*2,r*2);continue}
  if(q.k==='gale'){fzGale(q,u);continue}
  const p=fzAt(q,u),e=fzAt(q,u>.98?.97:u+.02),s=u>.98?-1:1;let an=Math.atan2((e[1]-p[1])*s,(e[0]-p[0])*s);const S=q.S;
  if(q.k==='fire'){const w=tw*S.sz,u0=Math.max(0,u-.34);fzStreak(q,u0,u,w*1.1,'#ff5a12',.9);fzStreak(q,Math.max(0,u-.2),u,w*.7,'#ffc52b',1);cx.globalAlpha=1;fxEll(p[0],p[1],w*1.12,w*1.12,'#e23c0c');fxEll(p[0],p[1],w*.88,w*.88,'#ff9d1c');fxEll(p[0],p[1],w*.5,w*.5,'#fff3a6');continue}
  if(q.k==='lance'){fzStreak(q,Math.max(0,u-.6),u,tw*.09,'#ffb400',l);fzStreak(q,Math.max(0,u-.5),u,tw*.045,'#fffbe0',l);continue}
  if(q.k==='harp'){// two harpoons side by side, each trailing its rope back to the launcher
   const A=fzAt(q,0),nx=-Math.sin(an)*tw*.11,ny=Math.cos(an)*tw*.11;for(const d of [-1,1]){const x=p[0]+nx*d,y=p[1]+ny*d,sag=tw*(.08+.4*(1-l))*(1+u);cx.globalAlpha=l;for(const [w,c] of [[.05,'#7a5226'],[.026,'#f0d39a']]){cx.strokeStyle=c;cx.lineWidth=Math.max(1,tw*w);cx.beginPath();cx.moveTo(A[0]+nx*d,A[1]+ny*d);cx.quadraticCurveTo((A[0]+x)/2,(A[1]+y)/2+sag,x-Math.cos(an)*tw*.25,y-Math.sin(an)*tw*.25);cx.stroke()}if(!after||l>.3)fzSpr(S.n,x,y,S.sz,an,Math.abs(an)>1.571)}continue}
  if(!after)fzStreak(q,Math.max(0,u-(q.k==='arrow'?.5:.3)),u,tw*(q.k==='arrow'?.05:.07),'#ffffff',.8);
  // stuck: tipped into the ground and quivering
  const L=Math.abs(an)>1.571,st=after&&q.z2<.4;if(st)an=L?Math.PI-.75:.75;if(after)an+=Math.sin(after*70)*.14*Math.max(0,1-after*6);cx.globalAlpha=l;const o=st?tw*S.sz*.32:0;
  if(!fzSpr(S.n,p[0]-Math.cos(an)*o,p[1]-Math.sin(an)*o,S.sz,an,L)){cx.strokeStyle='#8a4f2a';cx.lineWidth=Math.max(1.5,tw*.05);cx.beginPath();cx.moveTo(p[0]-Math.cos(an)*tw*.35,p[1]-Math.sin(an)*tw*.35);cx.lineTo(p[0],p[1]);cx.stroke()}}
 cx.globalAlpha=1}
// a harpoon goes off among the flyers: a fat white puff, a star and a few feathers
function fzSkyPuff(x,y,z){fxP('pow',x,y,z,0,0,0,.14,'',.62);if(RM){fxP('smk',x,y,z,0,0,0,.4,'',.3);return}for(let i=0;i<7;i++){const a=i/7*FX_TAU;fxP('smk',x+Math.cos(a)*.18,y+Math.sin(a)*.18,z+Math.sin(a*2)*.08,Math.cos(a)*.75,Math.sin(a)*.75,fzR(-.1,.35),fzR(.5,.75),'',fzR(.15,.2))}fzStars(x,y,z,4,1.3,.1)}
// the Stone Thrower's boulder, tumbling end over end
function fzShell(f){const p=fxClamp(1-f.t/(f.T||1),0,1),d=Math.hypot(f.x2-f.x,f.y2-f.y),h=Math.sin(p*Math.PI),z=.5*(1-p)+h*(1+d*.32);
 if(!f._m){f._m=1;fzDust(f.x,f.y,.6,4)}const g=P(fxLerp(f.x,f.x2,p),fxLerp(f.y,f.y2,p)),lf=(f.x2-f.x)-(f.y2-f.y)<0;cx.globalAlpha=1;const k=.8+.25*h;if(!fzSpr('fx.boulder_1_'+(RM?0:(p*22|0)%8),g[0],g[1]-z*tw,k,0,0,lf))fxEll(g[0],g[1]-z*tw,tw*.2*k,tw*.2*k,'#8f969f');
 if(!RM&&Math.random()<.4)fxP('dust',fxLerp(f.x,f.x2,p),fxLerp(f.y,f.y2,p),z,0,0,.05,.4,'',.08)}
// lightning: fat and jagged, blue outside, yellow, then white. w: thickness
function fzBolt(x0,y0,x1,y1,l,w){w=typeof w==='number'?w:1;const r=rng((RM?1:TIME*22|0)*7+(Math.abs(x0+y1)|0)+1),d=Math.hypot(x1-x0,y1-y0)||1,n=Math.max(3,Math.min(8,d/(tw*.42)|0)),nx=-(y1-y0)/d,ny=(x1-x0)/d,pt=[[x0,y0]];for(let i=1;i<n;i++){const u=i/n,o=(i%2?1:-1)*(.12+r()*.2)*tw;pt.push([x0+(x1-x0)*u+nx*o,y0+(y1-y0)*u+ny*o])}pt.push([x1,y1]);
 cx.lineCap='round';cx.lineJoin='miter';cx.miterLimit=6;cx.beginPath();pt.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));for(let i=1;i<pt.length-1;i+=2){const p=pt[i],s=i%4===1?1:-1;cx.moveTo(p[0],p[1]);cx.lineTo(p[0]+nx*tw*.22*s+(x1-x0)/d*tw*.12,p[1]+ny*tw*.22*s+(y1-y0)/d*tw*.12)}
 cx.globalAlpha=Math.min(1,l*4);for(const [q,c] of [[.2,'#2468f2'],[.135,'#ffd21c'],[.04,'#ffffff']]){cx.strokeStyle=c;cx.lineWidth=Math.max(1,tw*q*w*(.25+.75*l));cx.stroke()}cx.globalAlpha=1}
// the Frost Horn: a cone of icy wind with snowflakes riding it
function fzGale(q,u){const A=fzAt(q,0),Z=P(q.x2,q.y2),zy=Z[1]-tw*.2,dx=Z[0]-A[0],dy=zy-A[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,R=tw*.62,h=Math.min(1,u*2.6),t=Math.max(0,(u-.55)/.45),a=Math.min(1,(1-u)*3),at=(k,s)=>[A[0]+dx*k+nx*s*R*(.12+.88*k),A[1]+dy*k+ny*s*R*(.12+.88*k)];
 const cone=(w,c,al)=>{const p=[at(t,-w),at(h,-w),at(h+.12*h,0),at(h,w),at(t,w)];cx.globalAlpha=al*a;cx.fillStyle=c;cx.beginPath();cx.moveTo(p[0][0],p[0][1]);cx.lineTo(p[1][0],p[1][1]);cx.quadraticCurveTo(p[2][0],p[2][1],p[3][0],p[3][1]);cx.lineTo(p[4][0],p[4][1]);cx.closePath();cx.fill()};cone(1,'#a9e2ff',.78);cone(.62,'#ecfaff',.8);
 if(RM)return;cx.lineCap='round';cx.strokeStyle='#ffffff';cx.lineWidth=Math.max(1.4,tw*.045);cx.globalAlpha=.95*a;cx.beginPath();for(let i=0;i<6;i++){const s=(i-2.5)/2.7,k=(u*2.4+i*.37)%1,k2=Math.min(h,k+.24);if(k<t||k>h)continue;const p=at(k,s),m=at((k+k2)/2,s+.16),e=at(k2,s);cx.moveTo(p[0],p[1]);cx.quadraticCurveTo(m[0],m[1],e[0],e[1])}cx.stroke();
 for(let i=0;i<11;i++){const k=(u*1.7+i*.171)%1;if(k<t||k>h)continue;const p=at(k,Math.sin(i*2.4+u*7)*.85);cx.globalAlpha=a;fzBit('flake',p[0],p[1],tw*(.05+.07*k+(i%3)*.012),u*5+i)}}

// ---------- placement, selection and deploy overlays (flat on the grass, under the buildings) ----------
// a white checker over the land you own; taken cells turn red. Rebuilt only when the base changes.
const FZ_PL={k:0,free:null,bad:null};
function fzPlace(list,skip){const S=new Set(skip||(SEL&&SEL.moving?[SEL]:[])),p=typeof curPlot==='function'?curPlot():strPlot(thL()),A=Math.round(p.a*2),Z=Math.round(p.b*2);let k=(S.size*7919+A)|0;for(const o of list)if(!S.has(o))k=(Math.imul(k,31)+o.x*2+o.y*176+o.t.length)|0;
 if(k!==FZ_PL.k||!FZ_PL.free){const m=new Uint8Array(N*N*4),M=N*2;for(const o of list){if(S.has(o)||o.dead)continue;const n=Math.round((B[o.t].sz||1)*2),X=Math.round(o.x*2),Y=Math.round(o.y*2);for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(X+i<M&&Y+j<M)m[(Y+j)*M+X+i]=1}
  const free=new Path2D(),bad=new Path2D(),ln=new Path2D();for(let y=A;y<Z;y++)for(let x=A;x<Z;x++){if(m[y*M+x])bad.rect(x/2,y/2,.5,.5);else if((x+y)&1)free.rect(x/2,y/2,.5,.5)}for(let i=A;i<=Z;i++){ln.moveTo(i/2,A/2);ln.lineTo(i/2,Z/2);ln.moveTo(A/2,i/2);ln.lineTo(Z/2,i/2)}Object.assign(FZ_PL,{k,free,bad,ln,r:[p.a,p.a,p.n,p.n]})}
 fzGrid(()=>{cx.fillStyle='rgba(255,255,255,.17)';cx.fill(FZ_PL.free);cx.strokeStyle='rgba(255,255,255,.2)';cx.lineWidth=.025;cx.stroke(FZ_PL.ln);cx.fillStyle='rgba(235,60,40,.3)';cx.fill(FZ_PL.bad);cx.strokeStyle='rgba(40,80,20,.35)';cx.lineWidth=.15;cx.strokeRect(...FZ_PL.r);cx.strokeStyle='#ffffff';cx.lineWidth=.08;cx.strokeRect(...FZ_PL.r)})}
// solid tiles right under a thing being placed: green where it fits, red cell by cell where it doesn't, in a white frame
function fzFootTiles(t,x,y,skip){const s=B[t].sz||1,n=Math.round(s*2),m=occ(G.b,skip),p=strPlot(thL()),X=Math.round(x*2),Y=Math.round(y*2);let no=0;fzGrid(()=>{for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(X+i)/2,v=(Y+j)/2,bad=m.has((X+i)+','+(Y+j))||u<p.a||v<p.a||u>=p.b||v>=p.b;if(bad)no=1;cx.fillStyle=bad?'rgba(240,52,36,.85)':'rgba(140,255,90,.92)';cx.fillRect(u+.02,v+.02,.46,.46)}
 fzFrame(x,y,s,.05,no?'#8f1408':'#1f7a1c')})}
// a rounded white frame with a darker edge, in grid units
function fzFrame(x,y,s,e,dk){cx.beginPath();if(cx.roundRect)cx.roundRect(x-e,y-e,s+2*e,s+2*e,.16);else cx.rect(x-e,y-e,s+2*e,s+2*e);cx.strokeStyle=dk;cx.lineWidth=.16;cx.stroke();cx.strokeStyle='#ffffff';cx.lineWidth=.085;cx.stroke()}
// the selected building stands a little proud of a bright white square
const fzLift=o=>{if(o!==FZ_LF.o){FZ_LF.o=o;FZ_LF.t=TIME}const e=RM?1:fxClamp((TIME-FZ_LF.t)/.22,0,1);return tw*.13*fxEaseBack(e)*(B[o.t].sz>1?1:.7)},FZ_LF={o:null,t:0};
function fzSelect(o){const s=B[o.t].sz||1,e=.07+(RM?0:.035*Math.sin(TIME*4));fzGrid(()=>{cx.fillStyle='rgba(30,70,10,.35)';cx.fillRect(o.x,o.y,s,s);cx.fillStyle='rgba(255,255,255,.42)';cx.fillRect(o.x-e,o.y-e,s+2*e,s+2*e);fzFrame(o.x,o.y,s,e,'rgba(40,90,16,.6)')})}
const fzEditGrid=()=>fzPlace(G.b);
// how far a selected defence reaches: a white circle with a trace of fill; what it can't reach close in is a dashed red one
function fzRange(o,top){const D=B[o.t];if(!D||!D.rng)return;const s=D.sz||1,x=o.x+s/2,y=o.y+s/2,line=(R,c)=>{fzCircle(x,y,R);cx.strokeStyle='rgba(30,70,14,.4)';cx.lineWidth=Math.max(3,tw*.09);cx.stroke();cx.strokeStyle=c;cx.lineWidth=Math.max(1.6,tw*.05);cx.stroke()};cx.save();fzCircle(x,y,D.rng);if(D.min){const p=P(x,y);cx.moveTo(p[0]+D.min*tw*.7071,p[1]);cx.ellipse(p[0],p[1],D.min*tw*.7071,D.min*th*.7071,0,0,FX_TAU)}cx.fillStyle='rgba(255,255,255,.13)';if(!top)cx.fill('evenodd');else cx.globalAlpha=.55;
 line(D.rng,'#ffffff');if(D.min){cx.setLineDash([tw*.16,tw*.12]);line(D.min,'#ff6a4a')}cx.restore()}

// ---------- level up: a gold ring, rising light and sparkles round the building, and its new number ----------
const FZ_LV=new WeakMap(),FZ_UP=[];
function fzUpWatch(){for(const o of G.b){const w=FZ_LV.get(o);if(w!==o.l){if(w!=null&&o.l>w&&FZ_UP.length<14)FZ_UP.push({o,l:o.l,t:0});FZ_LV.set(o,o.l)}}}
function fzUps(){for(let i=FZ_UP.length-1;i>=0;i--){const q=FZ_UP[i],o=q.o,T0=1.5;q.t+=FX_RDT;if(q.t>=T0){FZ_UP.splice(i,1);continue}const s=B[o.t].sz||1,e=q.t/T0,c=P(o.x+s/2,o.y+s/2),w=s*tw*.55,H=fxBH(o)+tw*.7;
  if(!RM){fzRing(o.x+s/2,o.y+s/2,s*1.3,e*1.6,.16,'#ff9d00',1);fzRing(o.x+s/2,o.y+s/2,s*1.25,e*1.6,.08,'#fff6b0',1);
   const g=cx.createLinearGradient(0,c[1],0,c[1]-H*1.2);g.addColorStop(0,'rgba(255,236,120,.6)');g.addColorStop(1,'rgba(255,246,190,0)');cx.globalAlpha=Math.min(1,e*8,(1-e)*2);cx.fillStyle=g;cx.beginPath();cx.moveTo(c[0]-w,c[1]-H*1.2);cx.lineTo(c[0]-w,c[1]);cx.ellipse(c[0],c[1],w,w/2,0,Math.PI,0,true);cx.lineTo(c[0]+w,c[1]-H*1.2);cx.fill();
   for(let j=0;j<Math.round(7+5*s);j++){const a=j*2.4,k=(e*1.5+j*.137)%1,x=c[0]+Math.cos(a+e*2)*w*(.7+.4*(j%3)/2),y=c[1]+Math.sin(a+e*2)*w*.45-k*H*1.1,r=tw*.13*Math.sin(k*Math.PI)*Math.min(1,(1-e)*3)*(j%4?1:1.5);if(r>.6){cx.globalAlpha=1;fzBit('star',x,y,r,0)}}}
  if(s>.5||FZ_UP.length<3){const k=RM?1:fxEaseBack(fxClamp(e*5,0,1));fxText('Level '+q.l,c[0],Math.max(CAM.view.t+12,c[1]-H-tw*.1-e*tw*.25),Math.max(13,tw*.3)*k,Math.min(1,(1-e)*4),'gold')}}cx.globalAlpha=1}

// ---------- end screens ----------
// gold when the raid was won. The finished raid stays up, softly dimmed, behind the result card
function fzMood(win,a){cx.fillStyle=win?`rgba(38,58,96,${.42*a})`:`rgba(34,44,66,${.5*a})`;cx.fillRect(0,0,W,H)}
// slow turning rays behind something won
function fzRays(x,y,r,a){cx.save();cx.translate(x,y);cx.rotate(RM?0:TIME*.35);const g=cx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(255,232,120,${.85*a})`);g.addColorStop(1,'rgba(255,214,70,0)');cx.fillStyle=g;cx.beginPath();for(let i=0;i<12;i++){const q=i*.5236;cx.moveTo(0,0);cx.lineTo(Math.cos(q-.13)*r,Math.sin(q-.13)*r);cx.lineTo(Math.cos(q+.13)*r,Math.sin(q+.13)*r)}cx.fill();cx.restore()}
// a fat gold star (or an empty socket) with a shine
function fzGoldStar(x,y,r,on){cx.lineJoin='round';if(!on){fxStar(x,y,r,'rgba(28,38,58,.75)','rgba(255,255,255,.5)',r*.09);return}fxStar(x,y+r*.07,r*1.02,'#8a4300','#8a4300',r*.3);fxStar(x,y,r,'#ffb400','#ffb400',r*.12);fxStar(x,y-r*.03,r*.84,'#ffd42a');fxStar(x-r*.05,y-r*.1,r*.5,'#fff0a0')}
// a star is earned mid-raid: it bounces in under the timer with its reason
function fzStarPop(p,a,y,fz){const T0=1.5,k=RM?1:a<.3?fxEaseBack(a/.3):a>T0-.2?(T0-a)/.2:1,r=H<500?22:30;if(k<=0)return;if(!RM)fzRays(W/2,y+r,r*2.9*k,Math.min(1,(T0-a)*2)*.9);fzGoldStar(W/2,y+r,r*k,true);
 if(!RM)for(let i=0;i<8;i++){const q=i*.785+.3,d=r*(1+2.1*fxEaseOut(Math.min(1,a*1.6))),z=r*.36*Math.max(0,1-a*1.1);if(z>.5)fzBit('star',W/2+Math.cos(q)*d,y+r+Math.sin(q)*d,z,0)}
 fxText(p.label,W/2,y+r*2.5,fz+4,Math.min(1,a*6,(T0-a)*5),'gold')}
function fzEnd(b,a){const st=fxStars(b).filter(Boolean).length,win=st>0,fa=Math.min(1,a*5),v=CAM.view,cy=v.t+(v.b-v.t)*.42,s=H<500?32:44,r=s*.86;fzMood(win,fa);if(win&&!RM)fzRays(W/2,cy-r*.9,r*6,fa*.8);
 for(let i=0;i<3;i++){const on=i<st,q=RM?1:fxClamp((a-.12-i*.16)/.26,0,1),x=W/2+(i-1)*r*2.05,y=cy-r*(i===1?1.35:.95),R=r*(i===1?1.08:.9);cx.globalAlpha=fa;fzGoldStar(x,y,R,false);if(on&&q>0){cx.globalAlpha=1;fzGoldStar(x,y,R*fxEaseBack(q)*(1+(1-q)*.8),true);
   if(!RM&&q>=1){const z=a-.38-i*.16;if(z<.6)for(let j=0;j<7;j++){const g=j*.9+i,d=R*(1+1.3*fxEaseOut(z/.6));fzBit('star',x+Math.cos(g)*d,y+Math.sin(g)*d,R*.26*(1-z/.6),0)}}}}cx.globalAlpha=1;
 fxText(FX_ENDB.full?'Total destruction!':win?'Victory!':b.t<=0?'Time\'s up':'Driven back',W/2,cy+s*.62,s*(RM?1:.7+.3*fxEaseBack(fxClamp(a*4,0,1))),fa,win?'gold':'#ffffff');fxText(pctOf(b)+'% destroyed',W/2,cy+s*1.5,Math.round(s*.5),fa,'#ffffff')}

// ---------- the other effect kinds ----------
// a fat cartoon flame, 6 frames
function fzFlameSpr(){return fzCanvas('~flame',6*48,64,g=>{for(let f=0;f<6;f++){const r=rng(90+f*7),X=f*48+24,t=(q,c,h)=>{const b=(r()-.5)*8;g.fillStyle=c;g.beginPath();g.moveTo(X-q,52);g.bezierCurveTo(X-q*1.5,52-h*.45,X-q*.25+b,52-h*.55,X+b,52-h);g.bezierCurveTo(X+q*.45+b,52-h*.6,X+q*1.5,52-h*.4,X+q,52);g.quadraticCurveTo(X,63,X-q,52);g.fill()};t(14,'#e23a0e',44+r()*6);t(10.5,'#ff8c17',33+r()*6);t(6.5,'#ffe04a',21+r()*5);t(3,'#fffbd8',10)}})}
function fzFlame(x,y,k,i){cx.drawImage(fzFlameSpr(),(RM?i%6:((TIME*11+i*2.3)|0)%6)*48,0,48,64,x-k/2,y-k*1.15,k,k*1.33)}
function fzBurn(o,s){const c=ctr(o),h=fxBH(o),q=[[-.24,.12,.5],[.2,.2,.28],[.02,-.12,.92]];for(let i=0;i<q.length;i++){const [dx,dy,z]=q[i],p=P(c.x+dx*s,c.y+dy*s);fzFlame(p[0],p[1]-h*z,tw*s*(.30+(RM?0:.05*Math.sin(TIME*9+i*2))),i+(o.x|0))}}
// flames left on the grass by a fire pot
function fzFires(){for(let i=0;i<FZ_FIRE.length;i++){const q=FZ_FIRE[i],p=P(q.x,q.y);fzFlame(p[0],p[1]+tw*.04,tw*q.s*Math.min(1,q.t*2.5),i)}}
function fzDog(){} // the wolves: 47-dogs.js takes this over
const FZ_OWN={
 // the Frost Horn blows: a cone of icy wind, and frost on the grass where it lands
 spray(f){if(f._s)return;f._s=1;FZ_PR.push({k:'gale',x:f.x,y:f.y,z:(f.z||tw*.5)/tw,x2:f.x2,y2:f.y2,z2:.2,arc:0,a:0,d:.62,s:0,end:q=>{if(FZ_WET.length>14)FZ_WET.shift();FZ_WET.push({x:q.x2,y:q.y2,t:2.4,T:2.4,r:fzR(.5,.7)})}});if(!RM)for(let i=0;i<4;i++){const a=Math.random()*FX_TAU,o=fxP('frost',f.x2,f.y2,.1,Math.cos(a)*.8,Math.sin(a)*.8,.4,.5,'',.17);if(o)o.t+=.2+i*.03}},
 burst(){},// the puff in the sky comes with the harpoons (fzSkyPuff)
 // black ice: somebody finds it, and it shines for as long as they're down
 slip(f){if(f._s)return;f._s=1;FZ_WET.push({x:f.x,y:f.y,t:2.6,T:2.6,r:f.r||1,ice:1});fzStars(f.x,f.y,.1,6,1.4,.12,'flake')},
 // Thor's Stone rises: earth, a flash and crackling light
 pop(f){const T0=f.T||.4,e=1-f.t/T0,p=P(f.x,f.y);if(!f._s){f._s=1;fxP('pow',f.x,f.y,.4,0,0,0,.16,'',.8);fzThrow(f.x,f.y,.1,8,FZ_DIRT,1.3,3.2,.07,.8);fzDust(f.x,f.y,.7,6);fzStars(f.x,f.y,.4,5,1.6,.13,'starw')}if(RM)return;for(let i=0;i<3;i++){const a=i*2.1+e*2,r=tw*(.4+.5*e);fzBolt(p[0],p[1]-tw*.4,p[0]+Math.cos(a)*r,p[1]-tw*.4+Math.sin(a)*r*.6,1-e,.6)}},
 bird(){},// Muninn: 47-dogs.js takes this over
 bite(f){const e=1-f.t/(f.T||.25),p=P(f.x,f.y);cx.globalAlpha=1-e;cx.lineCap='round';for(const [w,c] of [[.1,'#8a2a10'],[.05,'#ffffff']]){cx.strokeStyle=c;cx.lineWidth=Math.max(1.4,tw*w);cx.beginPath();for(const a of [-.6,0,.6]){const c2=Math.cos(a-1.57),s=Math.sin(a-1.57);cx.moveTo(p[0]+c2*tw*.14,p[1]-tw*.25+s*tw*.14);cx.lineTo(p[0]+c2*tw*(.24+.12*e),p[1]-tw*.25+s*tw*(.24+.12*e))}cx.stroke()}},
 bark(f){const T0=f.T||.5,e=1-f.t/T0,p=P(f.x,f.y),y=p[1]-tw*.55;cx.globalAlpha=Math.min(1,f.t/T0*2);cx.lineCap='round';for(const [w,c] of [[.11,'#4a5a78'],[.055,'#ffffff']]){cx.strokeStyle=c;cx.lineWidth=Math.max(1.5,tw*w);for(let i=0;i<3;i++){const r=tw*(.16+.14*i+.2*e);cx.beginPath();cx.arc(p[0],y,r,-1.1,-.35);cx.stroke();cx.beginPath();cx.arc(p[0],y,r,-2.8,-2.05);cx.stroke()}}}};
// frost left by the horn, and black ice under anyone who has slipped on it
const FZ_WET=[];
function fzIceSpr(k){return fzCanvas('~ice'+k,128,128,g=>{const r=rng(k?8:3),b=[];for(let i=0;i<10;i++){const a=i/10*6.283;b.push([64+Math.cos(a)*30,64+Math.sin(a)*30,20+r()*12])}const L=(c,d)=>{g.fillStyle=c;g.beginPath();g.arc(64,64,38,0,7);g.fill();for(const [x,y,q] of b){g.beginPath();g.arc(x,y,Math.max(1,q-d),0,7);g.fill()}};
 if(k){L('#d9f5ff',0);L('#2d5b86',5);L('#17324f',11);g.strokeStyle='rgba(190,236,255,.9)';g.lineCap='round';g.lineWidth=6;g.beginPath();g.moveTo(34,62);g.lineTo(62,34);g.moveTo(52,68);g.lineTo(74,46);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(72,88);g.lineTo(92,68);g.stroke()}else{L('rgba(255,255,255,.55)',0);L('rgba(170,226,255,.5)',9)}})}
function fzWet(){for(let i=FZ_WET.length-1;i>=0;i--){const w=FZ_WET[i];w.t-=FX_RDT;if(w.t<=0){FZ_WET.splice(i,1);continue}const p=P(w.x,w.y),r=tw*w.r*.95*(RM?1:fxEaseOut(Math.min(1,(w.T-w.t)*5)));cx.globalAlpha=Math.min(1,w.t*2)*.95;cx.drawImage(fzIceSpr(w.ice?1:0),p[0]-r,p[1]-r/2,r*2,r)}cx.globalAlpha=1}
