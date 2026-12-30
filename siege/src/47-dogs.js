// ---------- the Wolf Den's three wolves, and Muninn the raven in the air ----------
// Pictures: beast.wolf.* (coat 1 grey, 2 white, 3 black) and beast.raven.* from siege/render/m_beasts.py.
const CREW_DOGS=['Grey','Frost','Soot'];
// d: {x,y,dx,dy,hp,max,atk}. d.idle: 'sit', 'lie', or 1 (sits, lies down and stands in turn). d.v 0..2 picks the wolf, else they take turns.
let dogN=0;
function drawDog(d){const [X,Y]=P(d.x,d.y);if(d._v==null){d._v=d.v!=null?d.v%3:dogN++%3;d._sd=d._sd==null?Math.random()*9:d._sd}const v=d._v,k=d.idle?.58:.72,[bk,fl]=lfFace(d);
 const m=d._x==null?0:Math.hypot(d.x-d._x,d.y-d._y);d._x=d.x;d._y=d.y;if(m>1e-4&&m<1){d._mt=TIME;d._ph=(d._ph||d._sd)+Math.min(.12,m/.95)}
 if(d.atk>0&&!(d._pa>0))d._at=TIME;d._pa=d.atk||0;let pose='idle',f=RM?0:(TIME*.9+d._sd|0)%2,al=1,b=bk;
 if(d.hp<=0){pose='lie';f=1;b=0;al=Math.max(0,1-Math.max(0,(d.dt||0)-.5)/.7)}
 else if(d.idle){const t=RM?.5:(TIME*.04+d._sd*.37)%1;pose=typeof d.idle==='string'?d.idle:t<.38?'sit':t<.85?'lie':'idle';b=0}
 else if(d._at!=null&&TIME-d._at<.36){pose='bite';f=Math.min(2,(TIME-d._at)/.12|0)}else if(d._mt!=null&&TIME-d._mt<.09){pose='run';f=Math.floor(d._ph*4)%4}
 const h=d.jump&&!RM?tw*.36:0;d._h=d._h==null?h:d._h+(h-d._h)*Math.min(1,FX_RDT*16);const a=cx.globalAlpha;cx.globalAlpha=a*al;fxEll(X+tw*.04,Y,tw*k*.38,tw*k*.18,'rgba(20,50,10,.28)');
 lfPic(d,'beast.wolf.'+pose+(b?'b':'f'),v+1,f,d.x,d.y,fl,k,{px:X,py:Y-d._h});cx.globalAlpha=a;
 if(d.hp>0&&d.hp<d.max)fxBar(X,Y-tw*.42-d._h-3,d.hp/d.max,tw*.3,'#b8433f')}
// Muninn's flight: f {x,y,x2,y2,t,T,got}: out for the first half, home with the takings for the second
function crewBird(f){const T0=f.T||1.5,e=fxClamp(1-f.t/T0,0,1),bk=e>.5,u=bk?2-e*2:e*2,q=u*u*(3-2*u),x=fxLerp(f.x,f.x2,q),y=fxLerp(f.y,f.y2,q),[X,Y]=P(x,y),z=.35+Math.sin(Math.min(1,u*1.05)*Math.PI*.5)*.45+Math.sin(u*Math.PI)*.35,s=bk?-1:1,sx=((f.x2-f.x)-(f.y2-f.y))*s,sy=((f.x2-f.x)+(f.y2-f.y))*s;
 fxEll(X,Y,tw*.15,tw*.07,'rgba(20,50,10,.32)');lfPic(f,'beast.raven.fly'+(sy<-.5?'b':'f'),1,RM?1:(TIME*13|0)%4,x,y,sx<0,.72,{px:X,py:Y-z*tw+tw*.2});
 if(bk&&f.got){fzSpr('fx.coin_1_0',X+(sx<0?-1:1)*tw*.18,Y-z*tw+tw*.12,.42);
  if(!f._c){f._c=1;if(!RM)for(let j=0;j<5;j++){const a=Math.random()*FX_TAU;fxP('coin',f.x2,f.y2,.6,Math.cos(a)*.7,Math.sin(a)*.7,2+Math.random(),.9,'',Math.random())}}}}
fzDog=drawDog;
if(typeof FZ_OWN==='object')FZ_OWN.bird=f=>{cx.save();cx.globalCompositeOperation='source-over';crewBird(f);cx.restore()};
