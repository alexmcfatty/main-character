// ---------- Guard dogs and Kevin in the air ----------
// Three dogs who take the job as seriously as anyone: Sergeant (barrel chest, underbite), Noodle (all leg, mostly asleep)
// and Biscuit (knee high, believes she is the biggest of the three).
const CREW_DOGS=['Sergeant','Noodle','Biscuit'];
const DOG=(()=>{const {sin,cos,mx,mn,lp,mix,dk,li,ink,rgba,K,S,R,E,B2,T,L,C,at,puff,ik,stepF,hd,TAU}=HERO.kit;
// len body length, sh shoulder height, dep chest depth, w waist depth, hs head size, lr leg thickness
const V=[{len:33,sh:27,dep:11.5,w:8.5,hs:1.22,lr:4.1,c:'#8a5636',b:'#f0dfc2',collar:'#b8433f',nk:5},
 {len:38,sh:40,dep:9.5,w:5,hs:.92,lr:2.9,c:'#7f8aa6',b:'#dfe4ee',collar:'#3f84a3',nk:15},
 {len:21,sh:17,dep:7.6,w:6.6,hs:1.04,lr:2.7,c:'#d3a05c',b:'#f3dfb6',collar:'#38845f',nk:4}];
function leg(x,y,fx,fy,l,r,c,s,rot){const q=ik(x,y,fx,fy-2,l*.54,l*.54,s);T([x,y,q[0],q[1],q[2],q[3]],[r*1.5,r,r*.82],c,{});at(fx,fy,rot||0,()=>S([-r*1.1,-r*1.3,r*.6,-r*1.4,r*2,-r*.6,r*2.1,.4,-r*1.1,.4],c,{ol:.9}))}
function head(v,o){const D=V[v],c=D.c,e=o.e;const jaw=o.jaw||0;
 if(v===0){ // Sergeant: a brick with an underbite
  at(4,3,.25*jaw,()=>{S([-5,0,6,1,11,1.5,11,6,3,8,-5,5],D.b,{});if(jaw)S([-2,-1,9,0,9,3,-2,3],'#7a2f38',{ol:0,f:1});for(const x of [6.5,9.5])R([x-1,2,x+1,2,x,-2],.2,'#fffaf0',{ol:.5});if(o.pant)S([1,1,7,2,7+o.pant,8,3+o.pant,9],'#e07a80',{ol:.6})});
  S([-10,-3,-7,-10,0,-11.5,6,-9,9,-4,14,-3,15,2,9,4,0,5,-8,4],c,{});S([5,-5,13.5,-3.5,14.5,2,8,3.8,3,2],D.b,{ol:0});S([12,-4.5,16.5,-4,16,-.5,12.5,-.5],'#231c2e',{ol:.6});
  S([-8,-9,-9.5,-15,-3.5,-13,-2,-8,-6,-5],dk(c,.25),{ol:.9});if(e==='zz')C('#231c2e',1.5,2,-4.5,4,-3.6,6,-4.5);else{E(4,-5,1.9,2,'#231c2e',{ol:0,f:1});E(3.5,-5.7,.7,.7,'#fff',{ol:0,f:1})}L(ink(c),2,1,-8.7,6.5,-7)}
 else if(v===1){ // Noodle: long nose, sad eyes, ears folded
  at(4,2,.22*jaw,()=>{S([-4,0,14,1.5,15,4,2,5,-5,4],D.b,{});if(o.pant)S([7,2,11,3,10+o.pant,9,7+o.pant,8],'#e07a80',{ol:.6})});
  S([-9,-2,-6,-9,0,-10,6,-6,17,-3,19,0,16,3,4,3.5,-7,4],c,{});E(19,-1.5,2.3,2,'#231c2e',{ol:.6});S([-6,-8,-13,-8+(o.sw||0)*1.5,-17,-3+(o.sw||0)*3,-11,-1,-5,-3],dk(c,.22),{ol:.9});
  if(e==='zz')C('#231c2e',1.5,.5,-3.5,2.5,-2.7,4.5,-3.5);else{E(3,-4,1.9,1.7,'#231c2e',{ol:0,f:1});E(2.6,-4.6,.6,.6,'#fff',{ol:0,f:1});L(ink(c),1.6,0,-6.2,5,-5.7)}}
 else{ // Biscuit: eyebrows, whiskers and opinions
  at(3,2,.3*jaw,()=>{S([-4,0,7,1,8,4,1,6,-4,4],D.b,{});if(jaw)S([-2,-1,6,0,6,2,-2,2],'#7a2f38',{ol:0,f:1})});
  const f=(o.sw||0);R([-9,-1,-11,-6,-8,-7,-9,-12,-4,-10,-2,-14,1,-10,5,-11,5.5,-7,8,-5,8,3,4,4,-4,7,-6,4,-10,5],1.5,c,{});S([-5,-9,-7,-17-f,-2,-14,0,-9],dk(c,.2),{ol:.9});S([1,-9,3,-17-f,5,-13,4,-8],dk(c,.12),{ol:.9});
  S([4,-3.5,11.5,-3,12.5,1,9,2.5,7,6,4,3.5],D.b,{ol:.6});E(12.3,-2.5,2.1,1.9,'#231c2e',{ol:.6});E(3.8,-4,1.9,2.1,'#231c2e',{ol:0,f:1});E(3.2,-4.8,.7,.7,'#fff',{ol:0,f:1});S([0,-7.5,4,-9.5,8,-7,6,-5.8,2,-5.5],D.b,{ol:.5})}
 }
function collar(v,x,y,a){const D=V[v],h=v===0?9.5:v===1?6:6.2;at(x,y,a,()=>{B2(-2,-h,4,h*2,1.5,D.collar,{ol:.9});if(v===0)for(let i=-1;i<2;i++)E(0,i*5,1.2,1.2,'#e0b75f',{ol:.4});E(1,h+1.5,2.2,2.2,'#e0b75f',{ol:.7})})}
function paint(v,pose,q){const D=V[v],c=D.c,f=dk(c,.32),s=sin(q*TAU),HL=D.len/2,run=pose==='run',up=D.sh,zz=pose==='lie'||pose==='down';
 let by=-up,px=0,pit=0,F=[],hx=HL+D.nk*.75+6,hy=-up-D.nk-7,ha=0,o={sw:0},tail=[-HL-2,-up-2,-HL-11,-up-8,-HL-15,-up-14-s*2];
 if(run){const b=cos(q*TAU);by-=ab(s)*4+1;pit=b*.13;for(let i=0;i<4;i++){const fr=i<2,g=stepF(q+(fr?.0:.5)+(i%2?.12:0),v===1?19:v===0?13:9,v===1?13:8,.42);F.push([(fr?HL-3:-HL+3)+g[0],g[1],g[2]*.7])}hx+=2+b*1.5;hy+=-ab(s)*4+pit*20;o={jaw:.4,sw:s*2,pant:v<2?s:0};tail=[-HL-2,by-2,-HL-13,by-5+s*3,-HL-(v===1?25:19),by-3-s*5]}
 else if(pose==='bite'){const r=K(q,0,0,.3,-1,.55,1,.8,.8,1,0);px=r*8;by+=mx(0,-r)*4-mx(0,r)*3;pit=-r*.14;for(let i=0;i<4;i++)F.push([(i<2?HL-3+mx(0,r)*7:-HL+3-mx(0,r)*3)+(i%2)*3,i<2?-mx(0,r)*5*(1-q):0,0]);hx+=r*4;hy+=mx(0,-r)*-4+mx(0,r)*5;ha=r*.15;o={jaw:q>.25&&q<.55?1.5:q<.8?.2:.5,sw:-r*2}}
 else if(pose==='sit'){by=-up*.96;pit=-.62;F=[[HL-4,0,0],[HL-1,0,0]];hy=-up-D.nk-10+s*.7;hx=HL*.62+D.nk*.3+5;o={pant:v<2?1+s:0,jaw:v<2?.8:0,sw:s*.5};ha=v===2?-.12+.04*s:0;tail=[-HL+2,-4,-HL-9,-2-ab(s)*2,-HL-15,-6-s*4]}
 else if(zz){by=-D.dep-1;hx=HL+D.nk*.3+6;hy=-8+s*.3;o={e:'zz',sw:0};ha=.08;tail=[-HL,-5,-HL-9,-2,-HL-15,-3]}
 else{for(let i=0;i<4;i++)F.push([(i<2?HL-4:-HL+4)+(i%2)*4,-(i%2)*1.2,0]);by+=s*.6;hy+=s*.9;o={pant:v<2?1+s*1.2:0,jaw:v<2?.8:0,sw:s*.6};tail=[-HL-2,by-3,-HL-10,by-9,-HL-13+sin(q*TAU*2)*4,by-16]}
 at(px,0,0,()=>{const J=(x,y)=>[x*cos(pit)-y*sin(pit),by+x*sin(pit)+y*cos(pit)],fs=J(HL-5,5),rs=J(-HL+5,3),LL=up*1.02;
  T(tail,v===2?[3,3.5,1.8]:[2.8,2,1.2],v===2?D.b:c,{});
  if(zz){S([-HL-3,-2,-HL,-D.dep*1.3-s*.5,-HL*.2,-D.dep*1.9-s*.9,HL*.7,-D.dep*1.7-s*.5,HL+4,-D.dep,HL+6,-1,0,0],c,{s:4});T([HL-2,-3,HL+13,-2],[D.lr*1.2,D.lr],c);T([-HL+4,-3,-HL+17,-1.8],[D.lr*1.7,D.lr],c);collar(v,HL+1,-D.dep*.9,.5)}
  else if(pose==='sit'){leg(fs[0]+2,fs[1],F[1][0]+3,-1,LL,D.lr,f,-1);S([-HL-1,-1,-HL-2,-up*.45,-HL*.3,-up*.85,HL*.5,-up*1.12,HL,-up*.95,HL*.95,-up*.55,HL*.3,-up*.28,2,-1],c,{s:4,in:()=>S([HL*.2,-up*.9,HL+2,-up*.95,HL+2,-up*.4,HL*.4,-up*.35],D.b,{ol:0})});S([-HL,-1,-HL-1,-up*.4,-HL*.2,-up*.48,2,-up*.2,6,-3,7,0],c,{});T([HL*.45,-up*.92,hx-6,hy+5],[D.dep*.8,D.dep*.55],c,{});leg(HL*.55,-up*.62,F[0][0],0,up*.72,D.lr,c,-1);collar(v,lp(HL*.45,hx-6,.6),lp(-up*.92,hy+5,.6),-1)}
  else{leg(fs[0]+3,fs[1],F[1][0],F[1][1],LL,D.lr,f,-1,F[1][2]);leg(rs[0]+3,rs[1],F[3][0],F[3][1],LL,D.lr*1.1,f,1,F[3][2]);
   at(0,by,pit,()=>{S([-HL-3,0,-HL,-D.w*.8,0,-D.w-.5,HL*.7,-D.dep*.8,HL+3.5,-3,HL+2,D.dep*.7,HL*.5,D.dep,0,D.w*.72,-HL*.6,D.w*.8,-HL-2,D.w*.6],c,{s:4,in:()=>{S([HL*.4,D.dep*.2,HL+4,-2,HL+4,D.dep+2,0,D.dep+1],D.b,{ol:0});if(v===0)S([-HL*.7,-D.w-3,-HL*.05,-D.w-3,-HL*.2,1,-HL*.8,0],D.b,{ol:0})}});if(v===2)for(let i=0;i<5;i++)C(ink(c),1.1,-HL+i*5,-3,-HL+2+i*5,-6,-HL+4.5+i*5,-3)});
   leg(fs[0],fs[1],F[0][0],F[0][1],LL,D.lr,c,-1,F[0][2]);leg(rs[0],rs[1],F[2][0],F[2][1],LL,D.lr*1.2,c,1,F[2][2]);
   const n=J(HL-1,-4);T([n[0]-3,n[1]+3,hx-6,hy+4],[D.dep*.72,D.dep*.52],c,{});collar(v,lp(n[0],hx-5,.62),lp(n[1],hy+4,.62),-.75)}
  at(hx,hy,ha,()=>head(v,o),D.hs)})}
const ab=Math.abs,N={run:8,bite:8,idle:8,sit:8,lie:8,down:8},BX=[46,70,80,10];
return {paint,N,BX}})();
// d: {x,y,dx,dy,hp,max,atk}. d.idle: 'sit', 'lie', or 1 (standing, sits or naps now and then). d.v 0..2 picks the dog, else they take turns.
let dogN=0;
function drawDog(d){const [X,Y]=P(d.x,d.y);if(d._v==null){d._v=d.v!=null?d.v%3:dogN++%3;d._sd=Math.random()*9}const v=d._v,z=d.idle?.74:.96;if(d._fx==null||Math.abs(d.dx-d.dy)>.12)d._fx=d.dx-d.dy>=0?1:-1;
 const m=d._x==null?0:Math.hypot(d.x-d._x,d.y-d._y);d._x=d.x;d._y=d.y;if(m>1e-4&&m<1){d._mt=TIME;d._ph=(d._ph||d._sd)+Math.min(.11,m/[.8,1.25,.5][v])}
 let pose='idle',q=RM?.1:(TIME*[1.1,.7,1.7][v]+d._sd)%1,al=1;const mv=d._mt!=null&&TIME-d._mt<.09;
 if(d.atk>0&&!(d._pa>0))d._at=TIME;d._pa=d.atk||0;
 if(d.hp<=0){pose='down';al=Math.max(0,1-Math.max(0,(d.dt||0)-.5)/.7)}
 else if(d.idle){const t=RM?0:(TIME*.05+d._sd*.4)%1;pose=typeof d.idle==='string'?d.idle:t<.45?'sit':t<(v===1?.95:.7)?'lie':'idle';if(pose==='lie')q=RM?.1:(TIME*.32+d._sd)%1}
 else if(d._at!=null&&TIME-d._at<.34){pose='bite';q=.25+.75*(TIME-d._at)/.34}else if(mv){pose='run';q=d._ph%1}
 const h=d.jump&&!RM?tw*.36:0;d._h=d._h==null?h:d._h+(h-d._h)*Math.min(1,FX_RDT*16);cx.globalAlpha=al;fxEll(X,Y,tw*[.26,.27,.17][v],tw*.09,'rgba(10,12,28,.42)');
 const n=DOG.N[pose];HERO.actor('dog'+v+pose,n,DOG.BX,Math.min(n-1,Math.floor(q*n)),0,X,Y-d._h,z,d._fx,p=>DOG.paint(v,pose,p));cx.globalAlpha=1;
 if(pose==='lie'&&v===1&&!RM){const t=(TIME*.4+d._sd)%1;cx.globalAlpha=Math.sin(t*Math.PI)*.8;cx.fillStyle=LT()?'#3a4260':'#e8dcc0';cx.font=`800 ${Math.max(7,tw*.16)|0}px ${FX_FONT}`;cx.textAlign='center';cx.fillText('z',X+d._fx*tw*(.3+t*.1),Y-tw*(.25+t*.3));cx.globalAlpha=1}
 if(d.hp>0&&d.hp<d.max)fxBar(X,Y-tw*[.58,.76,.44][v]-d._h-3,d.hp/d.max,tw*.3,'#b8433f')}
// Kevin's flight: f {x,y,x2,y2,t,T,got}: out for the first half, home with the takings for the second
function crewBird(f){const T0=f.T||1.5,e=fxClamp(1-f.t/T0,0,1),bk=e>.5,u=bk?2-e*2:e*2,q=u*u*(3-2*u),x=fxLerp(f.x,f.x2,q),y=fxLerp(f.y,f.y2,q),[X,Y]=P(x,y),z=.5+Math.sin(Math.min(1,u*1.05)*Math.PI*.5)*.45+Math.sin(u*Math.PI)*.35,sx=(f.x2-f.x)-(f.y2-f.y),fx=(bk?-sx:sx)>=0?1:-1,cash=bk&&f.got?1:0;
 cx.globalAlpha=.32;fxEll(X,Y,tw*.17,tw*.07,'#0a0c1c');cx.globalAlpha=1;const i=RM?1:(TIME*17|0)%8;
 HERO.actor('kev'+cash,8,[46,56,72,22],i,0,X,Y-z*tw,1.25,fx,p=>HERO.kevin(0,0,1,{fly:p,cash}));
 if(cash&&!f._c){f._c=1;if(!RM)for(let j=0;j<5;j++){const a=Math.random()*FX_TAU;fxP(j%2?'coin':'note',f.x2,f.y2,.6,Math.cos(a)*.7,Math.sin(a)*.7,2+Math.random(),.9,'',Math.random())}}}
// take over the plain dog and bird the streets and battle files draw until now
try{if(typeof FZ_OWN==='object')FZ_OWN.bird=f=>{cx.save();cx.globalCompositeOperation='source-over';crewBird(f);cx.restore()};
 if(typeof fzDog==='function')fzDog=drawDog;
 if(typeof lfCrewDraw==='function'){const was=lfCrewDraw;lfCrewDraw=c=>{if(!c.dog){was(c);return}const d=c.d||(c.d={x:c.x,y:c.y,dx:c.fl?-1:1,dy:0,hp:1,max:1,idle:1,v:c.dog===4?0:c.dog===5?1:2,_sd:c.n});drawDog(d)}}}catch(e){}
