// ---------- the live land: ships on the water, falls, sparkles, cloud shadows (under the buildings), gulls and snow (over them) ----------
const ldOff=(x,y,m)=>x<-m||x>W+m||y<-m||y>H+m;
let LDC=null;function ldCloud(){if(LDC)return LDC;const c=document.createElement('canvas'),g=c.getContext('2d');c.width=256;c.height=128;const r=rng(12);for(let i=0;i<16;i++){const x=52+r()*152,y=44+r()*40,R=22+r()*24,z=g.createRadialGradient(x,y,0,x,y,R);z.addColorStop(0,'rgba(20,50,70,.5)');z.addColorStop(1,'rgba(20,50,70,0)');g.fillStyle=z;g.fillRect(x-R,y-R,2*R,2*R)}return LDC=c}
// the fleet: one ship for a small Hall, a second and third as it grows. Raided coasts have boats of their own
function ldFleet(){const M=LD.M,k=LD.k,l=Math.max(1,Math.min(5,(M+1)>>1)),j=LDJ.y;if(k==='home'){const a=[[N+8,j+2.9,l]];if(M>=4)a.push([N+8.4,j-3,Math.max(1,l-1)]);if(M>=8)a.push([N+11.5,j+8,l-1]);return a}
 if(k==='coast')return [[N+7.8,j+2.4,Math.max(1,l)],[N+8,j-2.6,1],[N+10,N-2,Math.max(2,l-1)]];if(k==='reach')return [[N+8,j+2.4,Math.max(2,l)]];if(k==='gate')return [[N+9,j+4,5],[3,N+9,4]];return [[N+5.8,12,1]]}
function ldShips(){const T=LD.T,cl=T.kind==='cloud';for(const [i,[x,y,l]] of ldFleet().entries()){const p=P(x,y);if(ldOff(p[0],p[1],tw*4))continue;const b=RM?0:Math.sin(TIME*1.1+i*2)*tw*.022,L=[0,1.7,2.5,3.2,3.8,4.3][l]*.5;
  if(!cl){cx.fillStyle='rgba(12,60,90,.22)';cx.beginPath();for(let s=0;s<=20;s++){const a=s/20*6.283,q=P(x+Math.cos(a)*(L+.12),y+.2+Math.sin(a)*(.42+.1*l*.5));cx.lineTo(q[0],q[1])}cx.fill();cx.strokeStyle='rgba(255,255,255,.4)';cx.lineWidth=Math.max(1,tw*.05);cx.stroke()}
  vkBlit('land.ship_'+l,0,0,{px:p[0],py:p[1]-2.5*th+b-(cl?tw*.25:0)})}}
function ctLive(dt){const T=LD.T,wt=T.kind!=='cloud';cx.save();cx.lineCap='round';
 const U=ldPaths(T);
 if(wt&&!RM){// the wash creeping up the beach and back
  const a=.5+.5*Math.sin(TIME*.9);cx.save();cx.transform(tw/2,th/2,-tw/2,th/2,ox,oy);cx.strokeStyle='#ffffff';cx.globalAlpha=.16+.2*a;cx.lineWidth=.2+.34*a;cx.stroke(U.line);cx.restore();
  cx.fillStyle='#ffffff';for(const [x,y,f,s] of LD.sp){const v=Math.sin(TIME*1.4*s+f);if(v<.55)continue;const p=P(x,y);if(ldOff(p[0],p[1],4))continue;const k=(v-.55)/.45,l=tw*.11*k*s+1,h=Math.max(.8,tw*.022);cx.globalAlpha=k*.95;cx.fillRect(p[0]-l,p[1]-h/2,l*2,h);cx.fillRect(p[0]-h/2,p[1]-l*.8,h,l*1.6)}cx.globalAlpha=1}
 if(LD.falls&&vkHas('land.falls_1')){const F=[-4.75,4.1],k=1.12,at=(u,v,z)=>{const p=P(F[0]+(u-1.5)*k,F[1]+(v-1.5)*k);return [p[0],p[1]-z*k*tw*.6124]},c=at(1.5,1.4,.8);if(!ldOff(c[0],c[1],tw*3)){
   if(!RM){cx.strokeStyle='#ffffff';cx.lineWidth=Math.max(1,tw*.045);for(let i=0;i<9;i++){const u=1.03+i*.115,q=(TIME*.85+i*.377)%1,z=1.6*(1-q*q),a=at(u,1.3+.1*q,z),b=at(u,1.3+.1*q,Math.max(0,z-.34));cx.globalAlpha=.75*Math.min(1,q*5,(1-q)*4+.1);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()}}
   for(let i=0;i<5;i++){const q=RM?.5:(TIME*.3+i*.2)%1,p=at(.9+i*.3,1.6+q*.25,.1+q*.4),R=tw*(.2+.25*q);cx.globalAlpha=.42*(1-q)*Math.min(1,q*5);cx.drawImage(ldPuff(),p[0]-R,p[1]-R,2*R,2*R)}cx.globalAlpha=1}}
 ldShips();ldBeacons();
 if(!RM){const c=ldCloud();for(let i=0;i<3;i++){const u=(TIME*.006+i*.34)%1,p=P(-22+u*78+i*9,34-u*40-i*11),w=tw*(11+i*2);if(p[0]+w<0||p[0]-w>W||p[1]+w/2<0||p[1]-w/2>H)continue;cx.globalAlpha=.30*Math.min(1,u*6,(1-u)*6);cx.drawImage(c,p[0]-w,p[1]-w/2,w*2,w)}}
 cx.restore()}
// the endless late-game project: every beacon you've lit stands on the grass round your village (the first 24 are drawn)
function ldBeacons(){if(LD.k!=='home'||BATTLE||!G.proj||!vkHas('lamp_1'))return;for(let i=0;i<Math.min(24,G.proj);i++){const e=i%4,t=1.5+((i>>2)*3.7+e*1.3)%19,x=e===0?-1.1:e===1?t:e===2?N+.7:t,y=e===0?t:e===1?-1.1:e===2?t:N+.7,p=P(x,y);if(ldOff(p[0],p[1],tw*3))continue;cx.globalAlpha=1;vkBlit('lamp_1',x,y,{k:1.5});const z=.98*1.5;bzGlow(p[0],p[1]+tw*.19-z*tw*.62,tw*.55,'#ffb040',RM?.4:.36+.1*Math.sin(TIME*7+i))}}
let LDF=null;function ldPuff(){if(LDF)return LDF;const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=64;const z=g.createRadialGradient(32,32,0,32,32,32);z.addColorStop(0,'rgba(255,255,255,1)');z.addColorStop(.5,'rgba(255,255,255,.55)');z.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=z;g.fillRect(0,0,64,64);return LDF=c}

// ---------- over everything ----------
let ARB=4; // how many building sprites may still be painted this frame (20-art.js)
const LDG=[[N+9,9,6,.23,0,2.6],[N+7,1,4.2,-.3,2,3.1],[N+12,14,7,.19,4,2.9]],LDN=[...Array(54)].map(()=>({x:Math.random(),y:Math.random(),s:.4+Math.random()*.8,a:Math.random()*6}));
function ldGulls(){if(RM||!['home','coast','reach'].includes(LD.k))return;cx.save();cx.lineCap='round';cx.lineJoin='round';for(const [gx,gy,R,w,f,z] of LDG){const a=TIME*w+f,x=gx+R*Math.cos(a),y=gy+R*Math.sin(a),p=P(x,y),s=tw*.17;if(ldOff(p[0],p[1]-z*tw*.6,tw))continue;
  const d=P(x-R*Math.sin(a)*w*.1,y+R*Math.cos(a)*w*.1),dir=d[0]>p[0]?1:-1,Y=p[1]-z*tw*.6124,gl=Math.sin(TIME*.7+f)>.1?.25:Math.sin(TIME*9+f);
  cx.fillStyle='rgba(20,50,70,.16)';cx.beginPath();cx.ellipse(p[0],p[1],s*.8,s*.3,0,0,7);cx.fill();cx.save();cx.translate(p[0],Y);cx.scale(dir,1);
  const wing=(o,c)=>{cx.fillStyle=c;cx.beginPath();cx.moveTo(-s*.28,o);cx.quadraticCurveTo(-s*.5,-s*(.5+.5*gl),-s*1.15,-s*(.55+.85*gl)+o);cx.quadraticCurveTo(-s*.35,-s*(.2+.5*gl),s*.24,o);cx.closePath();cx.fill()};
  cx.save();cx.transform(-.8,0,0,1,s*.1,0);wing(0,'#c4d0da');cx.restore();cx.fillStyle='#ffffff';cx.beginPath();cx.ellipse(0,0,s*.52,s*.17,.06,0,7);cx.fill();cx.beginPath();cx.arc(s*.46,-s*.07,s*.15,0,7);cx.fill();cx.fillStyle='#ffb02e';cx.beginPath();cx.moveTo(s*.58,-s*.1);cx.lineTo(s*.8,-s*.02);cx.lineTo(s*.58,s*.02);cx.fill();wing(0,'#f4f9fc');cx.restore()}cx.restore()}
function weather(dt){ARB=4;
 const bm=typeof BATTLE!=='undefined'&&!!BATTLE&&!BATTLE.sim||typeof fxStage==='function'&&!!fxStage();if(CAM.mode!==bm){const first=CAM.mode===null;CAM.mode=bm;if(!first)camReset()}
 ldGulls();if(RM||!LD.T.snow)return;
 cx.save();cx.fillStyle='#ffffff';for(const p of LDN){p.y+=dt*.075*p.s;p.x+=dt*.018*Math.sin(TIME*.8+p.a);if(p.y>1.03){p.y=-.03;p.x=Math.random()}const s=1+2.1*p.s;cx.globalAlpha=.55+.35*p.s;cx.beginPath();cx.arc(p.x*W,p.y*H,s,0,7);cx.fill()}cx.restore()}

// a tuft of weeds; only 26-art-y-shabby.js still asks for it (drop it when that file goes)
function grWeed(x,y,i,k){const p=P(x,y),r=rng(i*13+5),s=tw*(k||1);cx.lineCap='round';cx.lineWidth=Math.max(.8,s*.028);for(let j=0;j<6;j++){const a=-1.57+(r()-.5)*1.7,l=s*(.07+r()*.11);cx.strokeStyle=['#6d8a48','#86a058','#5b7a40'][j%3];cx.beginPath();cx.moveTo(p[0]+(r()-.5)*s*.12,p[1]+(r()-.5)*s*.05);cx.quadraticCurveTo(p[0]+Math.cos(a)*l*.4,p[1]+Math.sin(a)*l*.8,p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l);cx.stroke()}}
