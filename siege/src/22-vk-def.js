// ---------- live parts of the eight defences (pictures: siege/render/m_def.py) ----------
// Heights in tiles by level, the same numbers as the models: DFZ top of the turning base, DFT the archer tower's platform.
const DFZ=[0,.2,.25,.3,.35,.39,.43],DFT=[0,1.15,1.32,1.5,1.68,1.86,2.02],DFM=[0,.2,.23,.26,.29,.31,.33];
const dfL=l=>Math.max(1,Math.min(6,l|0||1)),dfCl=(v,a,b)=>v<a?a:v>b?b:v;
const dfK=o=>dfCl((o.flash||0)*8,0,1); // 1 just fired .. 0
// warm light adds; cold light is laid on top, or it would turn green on the grass
function dfGlow(p,r,c,a,flat){if(!(a>0))return;const ga=cx.globalAlpha,k=cx.globalCompositeOperation;if(!flat)cx.globalCompositeOperation='lighter';fxGlow(p[0],p[1],tw*r,c,a*ga);cx.globalAlpha=ga;cx.globalCompositeOperation=k}
function dfDot(x,y,r,c,a){const ga=cx.globalAlpha;cx.globalAlpha=ga*a;cx.fillStyle=c;cx.beginPath();cx.arc(x,y,Math.max(.6,tw*r),0,7);cx.fill();cx.globalAlpha=ga}
// where a head points: at its target, else it looks about: hold, turn, hold. Menu cards get a three-quarter view
function dfAim(o,span){if(o.pic)return 2.36;if(o.ang!=null)return o.ang;const sd=o.x*3.1+o.y*1.7,T=RM?0:TIME*.17+sd,i=Math.floor(T),f=dfCl((T-i)*5,0,1),r=k=>{const v=Math.sin((k+sd)*12.9898)*43758.5;return (v-Math.floor(v)-.5)*(span||2.2)};return 1.75+r(i-1)+(r(i)-r(i-1))*f*f*(3-2*f)}
// draws the head (kicked back by rec tiles when fired) and gives back a function: forward, side, height -> screen
function dfHead(o,t,l,rec,span,fx){const an=dfAim(o,span),A=vkDir(an)/16*Math.PI*2,c=Math.cos(A),s=Math.sin(A),k=RM?0:dfK(o)*(rec||0),q=Object.create(o);q.x=o.x-c*k;q.y=o.y-s*k;q.ang=an;
 const at=(f,sd,z)=>vkP(q.x+.75+f*c-sd*s,q.y+.75+f*s+sd*c,z),back=c+s<-.2;if(back&&fx)fx(at,A);vkHead(q,t+'.head',l);
 if(o.hit>0){const ga=cx.globalAlpha,m=cx.globalCompositeOperation;cx.globalCompositeOperation='lighter';cx.globalAlpha=ga*Math.min(1,o.hit/.15)*.22;vkHead(q,t+'.head',l);cx.globalAlpha=ga;cx.globalCompositeOperation=m}
 if(!back&&fx)fx(at,A)}
const DFG={cannon:[0,.98,1.08,1.18,1.25,1.32,1.38],flak:[0,1.05,1.15,1.25,1.32,1.4,1.48],hose:[0,.84,.92,1,1.05,1.1,1.15],gat:[0,.84,.92,1,1.05,1.1,1.16],mortar:[0,.84,.92,1,1.05,1.1,1.15]}; // how big each head is
VKLIVE.cannon=(o,l)=>{const L=dfL(l),k=DFG.cannon[L],z=DFZ[L]+.6;dfHead(o,'cannon',l,.09,2.2,at=>{const f=dfK(o);if(!f)return;const a=at(.5*k,0,z),b=at(.98*k,0,z);
 dfGlow(a,.42,'#ffd28a',.75*f);const ga=cx.globalAlpha;cx.globalAlpha=ga*f*.8;cx.lineCap='round';arLn([a,b],'#fff3d0',tw*.05);cx.lineCap='butt';cx.globalAlpha=ga})};
VKLIVE.mortar=(o,l)=>{const L=dfL(l),k=DFG.mortar[L],z=DFZ[L];dfHead(o,'mortar',l,.07,1.4,at=>{const f=dfK(o);if(!f)return;dfGlow(at(-.4*k,0,z+.8*k),.5,L===5?'#9fe4ff':L===6?'#4fe3ff':'#ffc070',.7*f,L>4);
 for(let i=0;i<4;i++){const p=at(-.5*k+i*.32,i%2?.4:-.4,z+.05);dfGlow([p[0],p[1]-(1-f)*tw*.12],.16+.14*(1-f),'#f0e4c8',.9*f,1)}})};
VKLIVE.flak=(o,l)=>{const L=dfL(l),k=DFG.flak[L],z=DFZ[L]+.42;dfHead(o,'flak',l,.05,2.6,at=>{const f=dfK(o);if(!f)return;for(const s of [-.2,.2]){const a=at(.4*k,s,z+.62*k),b=at(.62*k,s,z+.98*k);dfGlow(b,.34,L>=5?'#c8f2ff':'#ffe0a0',.7*f,L>=5);
 const ga=cx.globalAlpha;cx.globalAlpha=ga*f*.8;cx.lineCap='round';arLn([a,b],L>=5?'#e6fbff':'#fff3d0',tw*.045);cx.lineCap='butt';cx.globalAlpha=ga}})};
// the horn: cold breath spills out while idle, a gale when it blows
VKLIVE.hose=(o,l)=>{const L=dfL(l),k=DFG.hose[L],z=DFZ[L]+.42*k,sd=o.x*1.3+o.y*.7;dfHead(o,'hose',l,.04,2.2,at=>{const f=dfK(o),y=-.14*k;
 if(f){dfGlow(at(.75*k,y,z),.62,'#c8f0ff',.8*f,1);for(let i=0;i<9;i++){const t=.1+i*.1,p=at(.75*k+t*1.15,y+Math.sin(i*2.4+TIME*20)*.24*t,z-t*.18);dfDot(p[0],p[1],.05+.11*t,i%3?'#dff6ff':'#ffffff',f*(1-t*.7)*.75)}}
 else if(!RM&&!o.pic)for(let i=0;i<4;i++){const t=(TIME*.32+i/4+sd)%1,p=at((.76+t*.3)*k,y+Math.sin(i*2.1+t*3)*.09,z-.08-t*t*.42);dfDot(p[0],p[1],.05+.06*t,'#e6f8ff',.5*Math.min(1,t*5)*(1-t))}})};
// the dragon: embers from its throat while idle, a burst of fire when it spits (blue at level 5)
VKLIVE.gat=(o,l)=>{const L=dfL(l),k=DFG.gat[L],z=DFZ[L],ice=L===5,C1=ice?'#4fe3ff':'#ff8a1f',C2=ice?'#e8fbff':'#ffe58a',sd=o.x*1.7+o.y;dfHead(o,'gat',l,.035,2.2,at=>{const f=dfK(o),m=at(.5*k,0,z+.45*k);
 if(f){dfGlow(m,.55,C1,.9*f,ice);for(let i=0;i<11;i++){const t=i/10,j=RM?0:Math.sin(TIME*47+i*2.7)*.09*t,p=at((.52+t*.62)*k,j,z+(.45-.1*t)*k);dfDot(p[0],p[1],(.085+.07*Math.sin(t*3))*(1-t*.45),t<.3?C2:t<.55&&!ice?'#ffb63a':C1,Math.min(1,f*1.3)*(1-t*.3))}}
 else{dfGlow(m,.24,C1,.3+(RM?0:.1*Math.sin(TIME*5+sd)),ice);if(!RM&&!o.pic)for(let i=0;i<3;i++){const t=(TIME*.45+i/3+sd)%1,p=at((.58+.08*Math.sin(t*6+i*2))*k,(i-1)*.05,z+(.5+t*.62)*k);dfDot(p[0],p[1],.022*(1-t*.5),i%2?C2:C1,(1-t)*.9)}}})};
// ---------- the archer on the tower. Her look follows the Hall (two Hall levels a look), not your raider training ----------
const dfArLv=()=>{const b=typeof BATTLE!=='undefined'&&BATTLE&&!BATTLE.sim?BATTLE:typeof fxStage==='function'?fxStage():null;return Math.min(5,Math.max(1,Math.ceil((b&&b.e&&b.e.tl||thL())/2)))};
VKLIVE.tower=(o,l)=>{const L=dfL(l),lv=dfArLv(),A=dfAim(o,2.6)-Math.PI/4,X=Math.cos(A)-Math.sin(A),Y=(Math.cos(A)+Math.sin(A))/2,d=X<0?-1:1,act=o.ang!=null&&!o.pic||o.flash>0,p=vkP(o.x+.78,o.y+.78,DFT[L]),h=.52+.03*lv,ga=cx.globalAlpha;
 cx.globalAlpha=ga*.28;cx.fillStyle='#2a1a10';cx.beginPath();cx.ellipse(p[0]+tw*.03,p[1],tw*.17,tw*.08,0,0,7);cx.fill();cx.globalAlpha=ga;
 HERO.draw('archer',lv,p[0],p[1],h,d,false,act?'atk':'idle',act?.3+.45*(1-dfK(o)):(TIME*.35+o.x*.3)%1,act?d*dfCl(Math.atan2(Y,Math.abs(X)),-.3,.3):0,1,1);
 const n=vkName('tower.rail',L);if(n){vkBlit(n,o.x,o.y);if(o.hit>0){cx.save();cx.globalCompositeOperation='lighter';vkBlit(n,o.x,o.y,{a:Math.min(1,o.hit/.15)*.22});cx.restore()}}};
// ---------- Thor's Stone: a harmless mound until someone comes close ----------
// how far the stone is up, 0..1, eased. o.up: false hidden, true up, missing = your own village (hidden unless it fires)
const DFUP=new WeakMap();
const dfUp=o=>{const r=Object.getPrototypeOf(o)===Object.prototype?o:Object.getPrototypeOf(o),w=o.up===true?1:+o.up||(o.flash>0?1:0);let q=DFUP.get(r);if(!q){q={v:w,t:TIME};DFUP.set(r,q)}const d=dfCl(TIME-q.t,0,.1);q.t=TIME;q.v+=dfCl(w-q.v,-d*2,d*5);return RM?w:q.v};
function dfBolt(a,b,w){const n=5,pts=[a];for(let i=1;i<n;i++)pts.push([a[0]+(b[0]-a[0])*i/n+(Math.random()-.5)*tw*.13,a[1]+(b[1]-a[1])*i/n+(Math.random()-.5)*tw*.1]);pts.push(b);cx.lineJoin='round';arLn(pts,'rgba(79,200,255,.75)',Math.max(2,tw*w*2.4));arLn(pts,'#f2fcff',Math.max(1,tw*w))}
VKLIVE.coil=(o,l)=>{const L=dfL(l),f=dfUp(o);if(f<=.02)return;const n=vkName('coil.up',L);if(!n)return;const H=[0,.72,.82,1.06,1.22,1.34,1.48][L],c=vkP(o.x+.5,o.y+.5,DFM[L]),q=P(o.x,o.y),dy=(1-f)*H*tw*.6124,fire=dfK(o);
 cx.save(); // only what is above the ground shows: a box down to the mound's top, rounded at the front
 if(f<1){cx.beginPath();cx.rect(c[0]-tw*1.5,c[1]-tw*3,tw*3,tw*3);cx.ellipse(c[0],c[1],tw*.3,tw*.15,0,0,Math.PI);cx.clip()}
 vkBlit(n,0,0,{px:q[0],py:q[1]+dy});if(o.hit>0){cx.globalCompositeOperation='lighter';vkBlit(n,0,0,{px:q[0],py:q[1]+dy,a:Math.min(1,o.hit/.15)*.22})}cx.restore();
 const t=[c[0],c[1]-H*tw*.6124*f+tw*.1];dfGlow(t,.36+.2*fire+(RM?0:.04*Math.sin(TIME*22)),'#a8ecff',(.4+.4*fire)*f,1);
 if(f<1&&!RM)for(let i=0;i<6;i++){const a=i*1.05,r=.3+.12*(1-f);dfDot(c[0]+Math.cos(a)*tw*r,c[1]+Math.sin(a)*tw*r*.5-Math.sin(f*3.1)*tw*.14,.045,L===5?'#f4faff':'#8a6238',1-f)}
 if(!RM||fire)for(let i=0,j=fire?5:2;i<j;i++){const a=Math.random()*6.28,r=tw*(.26+Math.random()*.24);dfBolt([t[0]+Math.cos(a)*tw*.08,t[1]],[t[0]+Math.cos(a)*r,t[1]+Math.sin(a)*r*.6+tw*.14],fire?.03:.018)}};
// true heights, heads included (health bars, tapping, where shots leave from). The packed heights only know the bases
{const h={cannon:(z,k)=>z+.75,mortar:(z,k)=>z+.95*k,flak:(z,k)=>z+.42+.8*k,hose:(z,k)=>z+.95*k,gat:(z,k)=>z+.8*k};for(const t in h)if(vkHas(t+'.head_3_0'))B[t].h=[1,2,3,4,5,6].map(L=>+h[t](DFZ[L],DFG[t][L]).toFixed(3))}
if(vkHas('coil.up_3'))B.coil.h=[.75,.85,1.05,1.2,1.3,1.42];
