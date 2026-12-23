// ---------- The crew, part 4: one shared body and face for everyone, driven by level ----------
// Level 1 is short, soft and spotty; 3 is fit; 5 is lean, wide and square-jawed. X.F (46-heroes.js FIT) holds the numbers.
// Trunk space: hips at 0,0, shoulders at X.sy, facing right, so the middle of the chest sits a little right of 0.
{const {sin,cos,mx,mn,ab,lp,cl,mix,dk,li,ink,rgba,S,R,E,B2,T,L,C,at,alpha,glow,eye,brow,nose,cheek,ear,mouth,hand,hd,TAU,deep}=HERO.kit,ctx=HERO.kit.ctx;
const GOLD='#f2b83a',NVY='#2b3350';
const shade=(X,a)=>rgba(mix(X.D.skin,'#6a1f2c',.55),a),shine=(X,a)=>rgba(mix(X.D.skin,'#fff0cc',.62),a);
// ===== neck and traps =====
HERO.neck=X=>{const {M,F,p}=X,s=X.D.skin,sy=X.sy,r=M.rN,W=M.sw,n=X.back?-1:1,x=2*n+(p.hx||0)*.5;
 if(F.mus>.3)S([x-r*.8,sy-13,x+r*.8,sy-13,x+r,sy-6,W*(.2+.5*F.mus),sy-1,W*.7,sy+8,-W*.7,sy+8,-W*(.2+.5*F.mus),sy-1,x-r,sy-6],dk(s,.14),{hi:.12});
 else R([x-r,sy-12,x+r,sy-12,x+r+1,sy+5,x-r-1,sy+5],3,dk(s,.16),{ol:.7})};
// ===== the trunk =====
const shape=(X,o={})=>{const {M,F}=X,sy=X.sy,W=M.sw,b=M.fr*F.wa,h=M.fr*F.hp,n=X.back?-1:1,f=F.bf*n,e=o.e||0,d=F.fat;
 return [-W*.34,sy-3-e,W*.34,sy-3-e,W*lp(.80,.70,d)+e,sy+lp(.5,3,d),W*lp(.99,.92,d)+e,sy*lp(.80,.76,d),W*lp(.90,.98,d)+e+f*.4,sy*.58,b+e+f,sy*lp(.30,.34,d),lp(h,b*.98,d)+e+f*.9,o.bot==null?lp(-3,-5,d):o.bot-7,h*.86+e*.5,o.bot==null?6:o.bot,-h*.86-e*.5,o.bot==null?6:o.bot-(o.up||0),-lp(h,b*.94,d)-e+f*.1,o.bot==null?lp(-3,-5,d):o.bot-7,-b-e+f*.15,sy*lp(.30,.34,d),-W*lp(.90,.98,d)-e,sy*.58,-W*lp(.99,.92,d)-e,sy*lp(.80,.76,d),-W*lp(.80,.70,d)-e,sy+lp(.5,3,d)]};
function muscles(X,cloth){const {M,F}=X,sy=X.sy,W=M.sw,b=M.fr*F.wa,m=F.mus,c=W*.13,H=-sy,s=X.D.skin,k=cloth?.45:1,w=hd()?1.1:1.7;
 if(X.back){if(m<.3)return;C(shade(X,.6*m*k),w*1.3,0,sy*.96,-.5,sy*.5,0,-2);for(const q of [-1,1]){C(shade(X,.6*m*k),w*1.3,q*W*.2,sy*.86,q*W*.58,sy*.7,q*W*.5,sy*.52,q*W*.18,sy*.58);C(shade(X,.5*m*k),w,q*W*.86,sy*.52,q*W*.42,sy*.34,q*3,sy*.14);C(shine(X,.35*m*k),w*1.2,q*W*.3,sy*.8,q*W*.52,sy*.74)}return}
 if(F.fat>.3){// soft chest, belly crease and button
  C(shade(X,.42),w*1.1,c-W*.62,sy*.66,c-W*.3,sy*.57,c-2,sy*.64);C(shade(X,.42),w*1.1,c+3,sy*.64,c+W*.34,sy*.57,c+W*.66,sy*.66);return}
 const g=ctx(),pec=(x,rx,q)=>{const y0=sy*.93,y1=sy*lp(.66,.60,m);S([x-rx*.9,y0+H*.05,x-rx*.2,y0,x+rx*.85,y0+H*.04,x+rx,y0+H*.17,x+rx*.72,y1-H*.03,x-rx*.05,y1+H*.015,x-rx*.86,y1-H*.05,x-rx*1.02,y0+H*.16],li(s,.07),{ol:.42,ink:mix(s,'#7a2a30',.62),hi:.26,lo:.34})};
 if(!cloth){// ribs under the arms, then abs, then the chest on top
  for(const q of [-1,1])for(let i=0;i<3;i++)C(shade(X,.5*m),w,c+q*(b*.98+W*.14-i*1.4),sy*(.56-i*.075),c+q*(b*.72),sy*(.515-i*.075));
  const aw=b*.33,rows=m>.7?[.515,.375,.235]:[.49,.33];for(let i=0;i<rows.length;i++){const y=sy*rows[i],ah=H*(m>.7?.122:.13);for(const q of [-1,1]){const x=c+q*(aw+.5);R([x-aw*(1-i*.05),y-ah/2,x+aw*(1-i*.05),y-ah/2,x+aw*(.94-i*.07),y+ah/2,x-aw*(.94-i*.07),y+ah/2],mn(3.4,ah*.42),li(s,.05),{ol:.36,ink:mix(s,'#7a2a30',lp(.3,.6,m)),hi:.22,lo:.3})}}
  for(const q of [-1,1]){C(shade(X,.7*m),w*1.2,c+q*b*.94,sy*.2,c+q*b*.72,sy*.06,c+q*b*.32,3);C(shade(X,.4*m),w,c+q*b*.76,sy*.46,c+q*b*.7,sy*.22)}
  E(c,sy*.135,.9,1.3,mix(s,'#5a1f28',.6),{f:1,ol:0});pec(c-W*.43,W*.42,-1);pec(c+W*.37,W*.38,1);if(m>.7)L(shade(X,.7),w,c-.6,sy*.86,c-.4,sy*.62)}
 else{C(rgba('#1a0c22',.36*m),w*1.3,c-W*.74,sy*.68,c-W*.4,sy*.585,c-1,sy*.66);C(rgba('#1a0c22',.36*m),w*1.3,c+1,sy*.66,c+W*.4,sy*.585,c+W*.7,sy*.68);if(cloth<2)for(let i=0;i<2;i++)C(rgba('#1a0c22',.24*m),w,c-b*.5,sy*(.42-i*.15),c,sy*(.4-i*.15),c+b*.5,sy*(.42-i*.15));void g}}
HERO.trunk=X=>{const {M,F,D,L:v}=X,K=D.look,sy=X.sy,W=M.sw,b=M.fr*F.wa,h=M.fr*F.hp,c=X.back?0:W*.13,H=-sy,s=D.skin,col=K.c[v-1],tr=K.tr,back=X.back;
 // skin first, then whatever they are wearing
 S(shape(X),s,{s:mn(9,W*.36),hi:.2,in:()=>{if(v>=3)muscles(X)}});
 if(v<=2&&!back){const g=E(c+F.bf*.7,-3.5,b*.94,8,s,{ol:0,hi:.34});void g;C(mix(s,'#5a1f28',.62),1.5,c+F.bf+.5,-3.2,c+F.bf+2,-2,c+F.bf+3.6,-3.2)}
 if(v<=2){// a tee that gave up: at level 1 it stops short of the belly
  S(shape(X,{e:.8,bot:v===1?-6.5:1,up:v===1?-2:0}),col,{s:8,in:()=>{muscles(X,1);if(!back)E(c+1,sy-3,W*.3,5,dk(col,.3),{ol:.5,f:1});if(v===1){const g=ctx();g.fillStyle=rgba('#4a3a1c',.26);g.beginPath();g.ellipse(c+2,sy*.72,W*.34,H*.16,0,0,TAU);g.fill();g.beginPath();g.ellipse(-W*.86,sy*.66,W*.22,H*.17,0,0,TAU);g.fill();E(c+W*.3,sy*.42,2,1.5,'#c8483c',{f:1,ol:0});E(c+W*.42,sy*.34,1.1,.9,'#c8483c',{f:1,ol:0})}if(K.stripe)stripes(X,0)}});
  if(K.logo&&!back)K.logo(X,c,sy*.62)}
 else if(v<=4&&!(K.fem&&v===4)){// singlet: tidy at 3, cut low at 4
  const lo=v===3?.80:.60,z=v===3?.62:.5;S([c-W*z,sy-2.5,c-W*(z-.2),sy-3.5,c-W*.2,sy*.9,c,sy*lo,c+W*.18,sy*.9,c+W*(z-.24),sy-3.5,c+W*(z-.06),sy-2.5,W*.62,sy*.8,W*.90,sy*.56,b*1.06,sy*.30,h*1.03,-2,h*.9,4,-h*.9,4,-h*1.03,-2,-b*1.06,sy*.30,-W*.92,sy*.56,-W*.66,sy*.8],col,{s:7,in:()=>{muscles(X,1);if(K.stripe)stripes(X,1)}});if(K.logo&&!back&&v===3)K.logo(X,c,sy*.5)}
 else{if(K.fem&&!back)S([c-W*.52,sy-2,c-W*.34,sy-3,c-W*.2,sy*.84,c+W*.16,sy*.84,c+W*.3,sy-3,c+W*.46,sy-2,W*.72,sy*.78,W*.86,sy*.56,c,sy*.525,-W*.86,sy*.56,-W*.74,sy*.78],K.top||col,{s:6,in:()=>{muscles(X,2);L(rgba(tr,.95),3,-W,sy*.565,W*1.1,sy*.565)}});
  if(v===5){// an open vest over the lot
   if(back)S(shape(X,{e:.6,bot:0}),col,{s:8,in:()=>{muscles(X,1);if(K.stripe)stripes(X,2);L(tr,2.4,-W,-2,W,-2)}});
   else{const l=[-W*.66,sy-2,c-W*.52,sy-3.5,c-W*.5,sy*.72,c-b*.78,sy*.3,c-b*.7,3,-h*1.02,2,-b*1.12,sy*.30,-W*.97,sy*.60,-W*.86,sy*.80],r=[W*.66,sy-2,c+W*.38,sy-3.5,c+W*.52,sy*.72,c+b*.74,sy*.3,c+b*.68,3,h*1.04,2,b*1.14,sy*.30,W*.97,sy*.60,W*.87,sy*.80];
    for(const q of [l,r])S(q,col,{s:4,in:()=>{if(K.stripe)stripes(X,2)}});C(tr,2.4,c-W*.52,sy-2.5,c-W*.5,sy*.72,c-b*.78,sy*.3,c-b*.7,2.6);C(tr,2.4,c+W*.38,sy-2.5,c+W*.52,sy*.72,c+b*.74,sy*.3,c+b*.68,2.6)}}
  else if(back)S(shape(X,{e:.4,bot:sy*.5}),K.top||col,{s:7,in:()=>muscles(X,1)})}
 if(K.over)K.over(X,c);
 // belt: rope, leather, then a champion's buckle
 const bc=v===1?'#8a7148':v<4?'#6a4028':'#4a2a22',by=v===1?1.5:-1.5,bw=(v<=2?h:h*.97)+1;R([-bw,by,bw,by,bw-.6,by+6.4,-bw+.6,by+6.4],2,bc,{ol:.9});if(!back){const u=[0,3,3.6,4.2,5.4,6.8][v];R([c-u,by-(v>3?1.6:.4),c+u,by-(v>3?1.6:.4),c+u,by+6.4+(v>3?1.6:.2),c-u,by+6.4+(v>3?1.6:.2)],1.8,v===1?'#a08a5a':v<4?'#b9c3d3':GOLD,{ol:.8,hi:.6});if(v===5)E(c,by+3.2,2.6,2.6,K.gem||tr,{ol:.6,hi:.7})}};
function stripes(X,k){const W=X.M.sw+4,sy=X.sy,c=X.back?0:X.M.sw*.13;const g=ctx();g.fillStyle='#fff2b8';g.fillRect(-W,sy*.42,W*2,4.6);if(k<2)for(const x of [c-W*.46,c+W*.3])g.fillRect(x,sy-6,3.8,-sy*.6+6);g.fillStyle='rgba(120,130,150,.4)';g.fillRect(-W,sy*.42+3,W*2,1.6)}
// ===== arms: soft tube to boulder shoulders, split biceps and bowling-pin forearms =====
HERO.limb=(X,near,[s,q])=>{const {M,F,D,p,L:v}=X,K=D.look,m=F.mus,A=M.aa,d=c=>near?c:dk(c,.2),sk=d(D.skin),a=(near?p.aN:p.aF)!=null?(near?p.aN:p.aF):Math.atan2(q[3]-q[1],q[2]-q[0]),Hh=near?X.hN:X.hF;Hh[0]=q[2];Hh[1]=q[3];Hh[2]=a;
 const u=Math.atan2(q[1]-s[1],q[0]-s[0]),f=Math.atan2(q[3]-q[1],q[2]-q[0]),mid=(t)=>[lp(s[0],q[0],t),lp(s[1],q[1],t)],fm=t=>[lp(q[0],q[2],t),lp(q[1],q[3],t)],o=D.arm(X,near),gl=K.glove===undefined?o.glove:K.glove;
 T([q[0],q[1],...fm(.32),...fm(.95)],[M.rE*.98,A*F.fo,M.rW],sk,{hi:.24,in:()=>{if(m>.6){C(shade(X,.5*m),hd()?1:1.4,...fm(.1),fm(.4)[0]+sin(f)*A*.2,fm(.4)[1]-cos(f)*A*.2,...fm(.8))}}});
 hand(q[2]+cos(a)*M.rH*.3,q[3]+sin(a)*M.rH*.3,a,M.rH,d(gl||D.skin),near?{open:p.oN,point:p.ptN}:{open:p.oF,point:p.ptF});
 T([s[0],s[1],...mid(.56),q[0],q[1]],[M.rU*.86,A*F.bi,M.rE],sk,{hi:.24,in:()=>{if(m>.4){const b=mid(.55),r=A*F.bi;C(shade(X,.62*m),hd()?1.1:1.7,...mid(.22),b[0]-sin(u)*r*.18,b[1]+cos(u)*r*.18,...mid(.9))}}});
 if(m>.4){const b=mid(.52),r=A*F.bi*.62;at(b[0]+sin(u)*r*.62,b[1]-cos(u)*r*.62,u,()=>E(0,0,r*1.35,r*.86,li(sk,.05),{ol:.3,ink:mix(D.skin,'#7a2a30',.55),hi:.34,lo:.3}))}
 if(v<=2){T([s[0],s[1],...mid(v===1?.62:.5)],[M.rU*1.12,A*F.bi*1.16],d(K.c[v-1]),{ol:.9})}
 else{const r=M.rU*.9;at(s[0]+cos(u)*r*.2,s[1]+sin(u)*r*.2,u,()=>S([-r*.95,-r*.35,-r*.5,-r*.92,r*.35,-r*.9,r*1.15,-r*.42,r*1.5,r*.12,r*1.05,r*.55,r*.3,r*.92,-r*.55,r*.88,-r*.98,r*.3],li(sk,.05),{ol:.7,hi:.3,in:()=>{if(m>.6)C(shade(X,.38),hd()?1:1.4,-r*.35,r*.12,r*.45,r*.18,r*1.2,r*.14)}}))}
 // wrist: nothing, sweatband, leather, then gold
 if(v>=2){const w=fm(.8),r=M.rW*1.22,l=v>=4?4.2:2.6;at(w[0],w[1],f,()=>{R([-l,-r*1.08,l,-r,l,r,-l,r*1.08],1.6,d(v===2?'#f1ead8':v===3?'#6a4028':v===4?'#8d9ab0':GOLD),{ol:.8,hi:v>3?.55:.2});if(v===5)L(d(K.tr===GOLD?'#fff0b8':K.c[4]),1.6,0,-r*.8,0,r*.8)})}
 if(v===5){const w=mid(.86),r=M.rE*1.12;void w;void r}};
// ===== the face =====
// 0 round, chinless and tired -> 1 cheekbones, square jaw, low brows and a smirk
const J0=[-9,-6,-6,-12.6,2,-14.2,8.6,-11.8,11,-4.6,12.8,3.4,12.8,9.4,8.6,12.8,1,14,-6.6,13,-11.2,8,-10.4,.6],J1=[-9.4,-6,-6.6,-13,2,-14.8,9,-12.4,11.6,-5.4,11.4,2.6,11.2,9.4,10.4,15.4,5.8,17.2,.4,16.4,-6.6,11.4,-8.6,4];
HERO.face=X=>{const {F,D,L:v,p}=X,K=D.look,t=F.face,jt=K.fem?t*.62:t,s=D.skin,e=p.e,sw=p.sw||0,h=Array.isArray(K.h)?K.h[v-1]:K.h,H=hd(),o={t,v,h,sw,X,s,e},ln=(a,b)=>lp(a,b,t);
 if(K.hb)K.hb(o);
 if(F.fat>.3)E(1.5,14.5,F.fat>.8?11:9,F.fat>.8?5.6:4,s,{ol:.7});
 const pts=J0.map((a,i)=>lp(a,J1[i],jt));(jt>.7?((q,c,oo)=>R(q,5.4,c,oo)):S)(pts,s,{s:5,hi:.24,in:()=>{
  if(t<.7){cheek(-3.5,6,5,.34);cheek(11,6,4,.34)}
  if(t>.5){const g=ctx(),a=(t-.4)*.75;g.fillStyle=shade(X,.42*a);g.beginPath();g.moveTo(-9,2.6);g.quadraticCurveTo(-3,6,1.6,11.6);g.quadraticCurveTo(-3,13.4,-8.5,10);g.closePath();g.fill();g.beginPath();g.moveTo(12.6,3.4);g.quadraticCurveTo(9.8,6.4,9.8,11);g.lineTo(13,11);g.closePath();g.fill();C(shine(X,.32*a),1.5,-6.4,2.8,-3,4.4,0,5.4)}
  if(K.stub&&v>=4){const g=ctx();g.fillStyle=rgba(mix(h,'#3a2a34',.4),.24);g.beginPath();g.moveTo(-9,6);g.quadraticCurveTo(-2,10,1.4,8);g.lineTo(9.6,7.6);g.lineTo(13,10);g.lineTo(12,20);g.lineTo(-9,18);g.closePath();g.fill()}
 }});
 if(t>.7){C(shade(X,.6),H?.9:1.2,5.7,14.2,5.9,16.4);C(shade(X,.5),H?.8:1,3.4,12.9,6,13.5,8.6,12.9)}
 if(!K.noear)ear(-8,2.5,ln(4.2,3.6),s);
 // eyes: puffy and mismatched, then level and narrow with a low heavy brow
 const lid=e==='ko'?1:e==='ouch'?.9:e==='zap'?0:e==='chew'?1:p.lid!=null&&t<.9?p.lid:p.sq?.72:null,ey=ln(0,-.6),r0=ln(2.5,2.75),up=t>.5;
 if(up)for(const [x,w] of [[1.8,4.4],[8.9,3.6]]){const g=ctx();g.fillStyle=shade(X,.34*t);g.beginPath();g.ellipse(x,ey-1.6,w,2.7,0,0,TAU);g.fill()}
 if(!K.eyesHid||!K.eyesHid(o)){eye(1.8,ey,r0,{lid:lid==null?ln(.5,.36):lid,c:K.eye||'#4a6a86',sk:mix(s,'#a8606a',ln(.24,.12)),bag:t<.5,lash:K.fem,lx:p.lx,ly:p.lo?.3:0});eye(9,ey+ln(.6,0),r0*ln(.84,.88),{lid:lid==null?ln(.36,.36):lid,c:K.eye||'#4a6a86',sk:mix(s,'#a8606a',ln(.24,.12)),bag:t<.5,lash:K.fem,lx:p.lx,ly:p.lo?.3:0});
  const bh=K.brow||dk(h,.25),an=e==='atk'?.3:e==='win'&&t>.5?.02:ln(-.2,K.fem?.12:.18),by=ln(-5.4,-4.1)-(p.brU?1.5:0);brow(1.4,by,ln(3.2,4.7),ln(1.5,K.fem?1.6:2.8),an,bh);brow(9.6,by+ln(.2,0),ln(2.6,3.7),ln(1.5,K.fem?1.6:2.7),-an,bh)}
 if(t<.5)nose(7,3.6,6.4,5.6,mix(s,'#d2483c',.26*(1-t)));
 else{const nz=K.fem?.82:1;S([5.6,-2.6,7,-2.8,8.2,.6,7+3*nz,3.6,7+2.5*nz,5.4,6.6,5.9,7-2.7*nz,5.2,7-2.5*nz,3.4,5.5,.8],li(s,.1),{ol:.45,ink:mix(s,'#7a2a30',.6),hi:.34,lo:.26});if(H)E(8.2,3.2,.8,1.1,'rgba(255,248,230,.6)',{f:1,ol:0})}
 // mouth
 if(!K.beard||K.mouth){if(e==='atk'||e==='ouch')mouth(5.6,ln(9.6,10.4),ln(3,3.6),t<.5&&e==='ouch'?'open':'grit');else if(e==='win'&&t>.5){S([1.6,9.7,5.6,10.3,10.8,7.7,10,11,6.4,13,3,12],'#fffaf0',{ol:.6,ink:'#5a1f2a',f:1});C('#4a1520',H?1:1.4,1,9.4,5.6,10.3,11.2,7.3);if(H)C(shade(X,.7),.8,11.4,5.8,12.2,7.4,11.4,9)}
  else if(t<.5){mouth(5.4,9.6,3,e==='win'?'smile':'frown');if(v===1&&H)B2(4.6,9.3,1.8,2,.5,'#f3e6c0',{ol:.4,ink:'#5a1f2a'})}
  else{C('#4a1520',H?1.25:1.6,2.6,10.8,5.6,11.1,8.4,10.2,10,9);if(H){C(shade(X,.6),.7,10.4,8,10.9,9,10.3,10);C(rgba(mix(s,'#c8504c',.5),K.fem?.9:.5),K.fem?1.5:1.1,4,12,6,12.2,8,11.4)}}}
 if(K.beard)K.beard(o);if(K.hair)K.hair(o);if(K.hat)K.hat(o)};
// loose hair for people who have not found a comb yet
const messy=(o,c)=>{if(o.v>2)return;for(const [a,b,x,y] of [[-6,-15,-12,-20],[0,-17,-2,-23],[6,-15,9,-21]])C(c,o.v===1?1.8:1.3,a,b,(a+x)/2-1,(b+y)/2-1,x,y+o.sw)};
const streak=(c,n,f)=>{if(hd())for(let i=0;i<n;i++)C(rgba(c,.4),1,...f(i))};
const quiff=(o,k)=>{const u=o.v>=4?1:0;messy(o,o.h);if(u){S([-10.8,4,-11.8,-7,-7,-13,-3,-11.4,-6,-5,-7.2,3],dk(o.h,.42),{ol:.6});S([-12.2,-7,-11.6,-15,-5,-20.6,3,-20,8,-24.4,14.6,-23,17.4,-17,14.4,-11.4,9,-10.4,3,-12.2,-4,-9.6],o.h,{hi:.42,in:()=>{for(let i=0;i<5;i++)C(rgba(dk(o.h,.45),.6),hd()?1:1.4,-10+i*4.4,-9,-6+i*4.2,-15,1+i*3.6,-20,9+i*2.6,-22.6)}});return}S([-10.6,3,-12,-6,-10,-15,-3,-19-u*3,5,-20-u*4,12,-17-u*3,13.6,-10.5-u,9,-10.5,3,-10-u,-4,-9.5,-6.6,-4,-7.6,3],o.h,{hi:.36,in:()=>streak('#fff0d0',5,i=>[-8+i*3.6,-9,-6+i*4,-15-u*2,-1+i*3.4,-20-u*3])});void k};
// the pay-off: strong raiders stop and hit a double biceps
const flex=(a,q)=>{const K=HERO.kit.K,w=K(q,.05,0,.2,1,.82,1,.96,0),z=w*(1+.05*sin(q*TAU*5)),m=(p,g)=>[lp(p[0],g[0],w),lp(p[1],g[1],w)];return {...a,hN:m(a.hN,[-32,-62*z]),hF:m(a.hF,[33,-62*z]),eN:w>.4?1:a.eN,eF:w>.4?-1:a.eF,aN:w>.4?-1.1:null,aF:w>.4?-2:null,l:0,hl:.05*sin(q*TAU*2)*w,e:w>.5?'win':'',fo:0}};
const add=(k,q)=>{HERO.DEF[k].look=q;delete HERO.DEF[k].ML};
const txt=(t,x,y,z,c)=>{const g=ctx();g.fillStyle=c;g.font=`900 ${z}px "Arial Black",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
// colours by level: faded, faded, clean, clean, best
HERO.DEF.brawler.box.idle=[72,72,132,12];{const D=HERO.DEF.brawler,i0=D.idle,f0=D.fid;D.idle=(t,l)=>{const p=i0(t,l);return l>=4?{...p,fo:0,eF:-1,hN:[-19,-5],hF:[21,-6],aF:1.9,po:[-46,-44,Math.PI/2]}:p};D.fid=(q,l)=>l>=4?flex(D.idle(q,l),q):f0(q,l)}
add('brawler',{c:['#b8666a','#c04a52','#d23a44','#b52a38','#8e1f30'],tr:GOLD,gem:'#d8323c',h:'#d2622a',brow:'#8a3c1c',eye:'#3f86b8',stub:1,
 hb:o=>S([-7,-12,-1,-10,-2,6,-4,14,-9,20,-15,20+o.sw,-18,14,-14,7,-13.5,-2],dk(o.h,.16)),mouth:1,
 beard:o=>{const w=o.v>=4?3.6:2.8;C(ink(o.h),w+1.4,1.2,13,1.4,8.6,6,7.2,10.6,8.4,10.6,12.6);C(o.h,w,1.2,12.8,1.4,8.7,6,7.3,10.6,8.5,10.6,12.4)},
 hair:o=>{const u=o.v>=4?2:0;messy(o,o.h);S(u?[-10.8,3,-12.6,-9,-9.6,-17.4,-2,-21,5,-20.4,10,-23.6,16.4,-20.4,15.6,-13,10.6,-9.8,4,-11.6,-3,-9.6,-6,-2,-8,3]:[-11,2,-12.4,-10,-9.4,-17,0,-19,10,-18,13.4,-12,12,-8.5,5,-10.5,-3,-9.5,-5.8,-2,-8,3],o.h,{hi:.36,in:()=>{for(let i=0;i<5;i++)C(rgba(dk(o.h,.4),.55),hd()?1:1.4,-10+i*4.4,-8,-6+i*4,-14,1+i*3.4,-18.6,9+i*2.4,-21.6)}});E(-7.6,3.4,1.4,1.4,NVY,{f:1,ol:.3});C('#f6f0e2',1.1,-7.4,4.4,-9.4,7.6,-8,10,-10,13)}});
add('archer',{c:['#7f9cc4','#5b8fd0','#3f82dc','#2f6fd0','#2456a8'],tr:'#f0d088',gem:'#4aa0f0',h:['#b9b2ae','#c4bebc','#d2cece','#dfdedf','#eceaea'],brow:'#8e8a90',eye:'#3a2418',glove:null,mouth:1,
 beard:o=>S([1.4,7.8,5.8,6.6,10.6,7.6,11,9.6,6,9.2,1.8,10.2],o.h,{ol:.6}),hair:o=>{quiff(o);T([-12.5,-2,-3,-5.6],[1.1,1.1],'#eab03a',{ol:.6});if(o.v<=3){const g=ctx();for(const [x,r] of [[1.8,4.6],[9,4]]){g.fillStyle='rgba(214,240,246,.32)';g.strokeStyle='#241d2c';g.lineWidth=o.v===1?1.9:1.3;g.beginPath();g.ellipse(x,-.2,r,r*.95,0,0,TAU);g.fill();g.stroke()}if(o.v===1)B2(4,-1.8,3,3,.5,'#f4ead0',{ol:.4});L('#241d2c',1.2,-2.6,-1,-8,-.4)}},
 logo:(X,c,y)=>{for(let i=0;i<3;i++)L(['#d9545f','#f0e6c8','#2b3044'][i],1.5,c-9+i*2.4,y-4,c-9+i*2.4,y+1)}});
add('breaker',{fem:1,c:['#c99058','#dc8a34','#f08a1e','#f08a1e','#e06c10'],top:'#2f3a5c',tr:'#ffe08a',gem:'#ff9a2a',stripe:1,h:'#5a3428',eye:'#7a5230',
 hb:o=>{S([-5,-14,-10,-20+o.sw*.5,-7,-27+o.sw,0,-28+o.sw,5,-21,1,-13],o.h,{hi:.3});if(o.v<=2){C(o.h,2,-7,-23,-12,-27+o.sw);C(o.h,2,1,-25,5,-30+o.sw)}},
 hair:o=>{const m=o.v>=4?'#eab03a':'#e0632a';messy(o,o.h);S([-11.4,4,-12.4,-6,-8.6,-15,2,-18,10.6,-14.6,12.6,-6.5,9,-9.4,3,-11.4,-3,-9.4,-6.6,-3,-8,4],o.h,{hi:.3});C(ink(m),5,-9.4,1,-9.6,-12,-2,-19,6,-18.4);C('#4a5268',3.2,-9.4,1,-9.6,-12,-2,-19,6,-18.4);E(-9,3,4.6,6.2,m,{hi:.4});E(-8.4,3,2.4,3.6,NVY,{ol:.5});if(o.v>=3)R([-1,-14.6,12.6,-13.6,12.6,-8.6,7,-9,5.5,-10.2,4,-9.2,-1,-9.6],2,'#9adbe8',{ol:.8,hi:.7})}});
add('heavy',{c:['#9a86c4','#8468c8','#7a54d6','#6a42c8','#4e2fa0'],tr:'#f0b64a',gem:'#9a6af0',h:['#c9beb0','#d2c8ba','#dcd4c8','#e8e2d8','#f2eee6'],eye:'#3f8a80',mouth:0,glove:null,
 beard:o=>{const f=o.e==='ouch'||o.e==='atk';if(f)mouth(6,12.4,3,'grit');S([-3,6.4,1,5.4,6,6.4,11,5.2,15.4,6.4,17,10.6,13.4,13,9.6,10.8,6,10.4,2,11.4,-3,13.4,-6.4,11],o.h,{hi:.36,in:()=>streak('#6a5a58',7,i=>[-4+i*3.2,5,-4+i*3.4,9,-6+i*3.8,13])});if(!f&&o.t>.5)C('#4a1520',1.2,3.4,13.2,6,13.6,8.8,12.8)},
 hair:o=>{if(o.v<=2){S([-11,-3,-7,-4,-6.4,3,-9.6,5],o.h,{ol:.6});for(let i=0;i<3;i++)C(o.h,1.2,-4+i*3,-14,-3+i*4,-17.5,2+i*4,-15)}else{S([-10,1.4,-10.8,-5,-8.6,-10.4,-6,-6,-6.6,1],dk(o.h,.2),{ol:.5});C('rgba(255,250,230,.6)',2,-2,-12.4,2,-13.6,6,-12.6)}},
 over:(X,c)=>{if(X.back)return;const W=X.M.sw,sy=X.sy;for(const [a,b] of [[c-W*.64,c-W*.5],[c+W*.5,c+W*.44]])R([a-3.2,sy-3,a+3.2,sy-3,b+3.2,0,b-3.2,0],1.4,'#e0a03a',{ol:.8})}});
add('blur',{fem:1,c:['#d8b45a','#eab030','#ffa41c','#ffa41c','#2a4aa0'],top:'#ffa41c',tr:'#fff0b0',gem:'#ffb01e',h:'#4a2430',eye:'#3f8a4a',
 hb:o=>{const a=o.sw*.18-(o.X.p.run?.55:0);at(-8,-8,a,()=>S([1,-5,-5,-11,-13,-10,-19,-4,-20,4,-17,12,-12,13,-9,6,-3,4],o.h,{hi:.34}));E(-8.5,-7.5,2.8,3.6,'#f0552a',{ol:.7})},
 hair:o=>{const c=o.v>=5?'#243a7a':o.v>=3?'#f0552a':'#e8b820';S([-10.6,-6,-6,-9,-4.6,-2,-6.4,4,-8,7,-10.6,2],o.h);S([-10.6,-5,-9.6,-13,-1,-18,7.4,-16,11.8,-8.4,3,-7.6,-4,-5.6],c,{hi:.4,in:()=>L('#fff3d0',2.2,-1,-19,2,-6)});S([1,-9,10,-10,17.6,-7.4,17,-5.2,9,-6.4,2,-6],dk(c,.14),{ol:.8});E(-7.6,6.4,1.4,1.4,GOLD,{ol:.4});if(o.v<=2)for(let i=0;i<3;i++)C(o.h,1.4,-4+i*2,-5,-3+i*2.4,-2,-4.5+i*2.6,0)}});
HERO.DEF.warden.box.atk=[84,104,178,14];HERO.DEF.titan.box.atk=[114,134,200,18];
add('warden',{c:['#b8a07c','#c9a268','#e0a84e','#dc9a3a','#c9852a'],tr:'#fff0c0',gem:'#e0463a',h:['#a9a8b2','#b6b6c0','#c8c8d4','#dcdce6','#eeeef6'],brow:'#83839a',eye:'#3f7ab0',glove:'#3a2c46',mouth:1,
 beard:o=>{const g=o.v<=2?3:0;S(o.v>=4?[-9,3,-6.4,3.4,-4.6,8.6,0,10.6,2.4,8.6,6,7.6,10,8.4,11.8,8.4,11,16,5.8,18,0,17.2,-7,12]:[-9,2.4,-5.4,4.4,-3,8.4,2,9,6,7.8,10.8,8,11.4,12.6,10,17.4+g,4.6,19+g*1.6,-2,17+g,-8.4,10.6],o.h,{ol:.7,hi:.3,in:()=>streak('#5a5a74',5,i=>[-6+i*4,8,-5+i*3.6,13,-2+i*3,19])});if(o.e==='atk'||o.e==='ouch')mouth(6,11.6,3,'grit');else C('#7a2a30',hd()?1.4:1.6,3.4,11.6,6.2,11.8,9.6,10.6)},
 hb:o=>{if(o.v<=3)S([-9,1,-13,-8,-15,-2,-15.5,7,-11,12,-7,8],o.h)},hair:o=>quiff(o),
 over:(X,c)=>{if(X.back||X.L<3)return;const sy=X.sy;S([c-3,sy-5,c+4,sy-5,c+5,sy*.86,c+3.6,sy*.78,c+6,sy*.46,c+1,sy*.36,c-3.4,sy*.46,c-1.6,sy*.78,c-3.4,sy*.86],'#c8303c',{ol:.7,hi:.35})}});
add('glider',{c:['#7fa3b0','#5f9cb8','#2f9cc4','#2388b8','#16608e'],tr:'#ffd24a',gem:'#4ad0f0',h:['#e0bd80','#e6b45e','#f08a3a','#e06c26','#24407c'],brow:'#241820',eye:'#5a3418',glove:'#f2b02e',stub:1,
 eyesHid:o=>o.v<=3&&!o.X.p.rag&&!o.X.p.ko,
 hair:o=>{const h=o.h;S([-11.2,-1,-12,-10,-6,-18.4,2,-20,9.6,-16,12.4,-7.6,6,-7.6,-2,-7,-7.6,0],h,{hi:.34,in:()=>{for(let i=0;i<5;i++)L(rgba(ink(h),.3),1.2,-10+i*5,-21,-9+i*4.6,-4)}});C(ink(h),6,-10,-3,-2,-8,11.4,-9);C(dk(h,.16),4.2,-10,-3,-2,-8,11.4,-9);E(-1,-21.5,4,3.8,li(h,.25),{ol:.8});
  const y=o.v>=4?-11.5:-.2,low=o.v<=3&&!o.X.p.rag&&!o.X.p.ko;if(low||o.v>=4){C('#33293a',3.4,-10,y,-4,y,0,y);for(const [x,r] of [[1.8,5.2],[9.4,4.5]]){E(x,y,r,r*(low?.98:.8),'#33293a',{ol:.8});E(x,y,r*.76,r*(low?.76:.58),o.v>=4?'#ffc23a':'#8fe0ea',{ol:.3,hi:.6});if(low){E(x+.7,y+.4,r*.34,r*.4,'#1b1226',{f:1,ol:0});E(x+.3,y-.4,r*.12,r*.14,'#fff',{f:1,ol:0})}L('rgba(255,255,255,.9)',1.2,x-r*.45,y-1.4,x-r*.1,y-2.5)}}}});
add('mender',{fem:1,c:['#7fae94','#5fae86','#2fa866','#1f9a58','#12744a'],top:'#f4ead0',tr:'#ffe08a',gem:'#3ae08a',h:['#6a5a62','#5e4a56','#523c4a','#46303e','#3a2432'],eye:'#4a2a18',
 hb:o=>S([-10,9,-16.4,6,-19.4,-3+o.sw*.6,-17.4,-12,-11,-20,-2,-24,7.6,-22,14.4,-15,15,-7,8,-9,2,-9,-5,-6,-7,3],o.h,{hi:.34,s:5}),
 hair:o=>{S([-12.4,-3,-9.4,-13,0,-16.6,8.4,-15.6,13,-9.4,9,-10.4,3,-11.4,-3,-9,-6.4,-1,-8,7,-13,7],o.h,{ol:0,hi:.2});if(hd())for(let i=0;i<22;i++){const a=i*2.4;C(rgba('#c9a8b8',.28),1,-4+cos(a)*(6+i*.4),-14+sin(a)*(3+i*.2),-3+cos(a)*(6+i*.4),-15.6+sin(a)*(3+i*.2),-1.4+cos(a)*(6+i*.4),-14+sin(a)*(3+i*.2))}for(const [x,r] of [[1,4.2],[8.8,3.6]])E(x,-13,r,r*.82,'#bfeef0',{ol:.7,ink:'#8a5a1c',hi:.7});E(-8,7.4,1.7,1.7,GOLD,{ol:.5})},
 logo:(X,c,y)=>{C('#fff6e0',2.4,c-3.4,y+4,c-4.6,y-1,c,y-5,c+4.6,y-1,c+3.4,y+4)}});
add('shade',{fem:1,c:['#8f86b4','#7a68b8','#6a4cc4','#5a3cb4','#33246e'],top:'#f4ecdd',tr:'#cdb8ff',gem:'#a88aff',h:'#3a2566',eye:'#7a4ac0',noear:1,
 hb:o=>S([-12.6,-5,-8.4,-14.4,1,-18,9.6,-14.4,13,-5,13.4,5,8,7,-3,9,-14.4+o.sw*.5,10],o.h,{hi:.2}),
 hair:o=>{const l=o.sw*.5;S([-15.4+l,10,-13.8,1,-13,-7.6,-8,-15.4,1,-18.6,9.6,-15.4,13.6,-7.6,13,-5.6,8,-6.2,3,-6.4,-3,-5.6,-5.4,1,-5+l,9,-8+l,12.4,-12+l,12.2],o.h,{hi:.3,in:()=>C('rgba(190,170,255,.7)',2.6,-10.4,-6,-7.4,-10.6,-1,-13,5,-12.6,11,-9.6)});if(o.v<=3){const g=ctx();for(const [x,w] of [[2,7.4],[9.4,6]]){g.fillStyle=o.e==='atk'?'rgba(240,250,255,.95)':'rgba(220,235,245,.2)';g.strokeStyle='#3a2a4a';g.lineWidth=o.v===1?1.8:1.2;g.beginPath();g.rect(x-w/2,-3.2,w,5.8);g.fill();g.stroke()}}},
 over:(X,c)=>{if(X.back||X.L>3)return;const sy=X.sy;S([c-2,sy-2,c+3,sy-2,c+3.8,sy*.6,c+.6,sy*.48,c-2.6,sy*.6],X.L===3?'#e0c060':'#8a4a5a',{ol:.7})}});
add('spark',{c:['#9ab4bc','#86b8c8','#3fb0d0','#2a9cc4','#14688c'],tr:'#ffb54a',gem:'#5ae0ff',h:'#3a2440',brow:'#2b1a30',eye:'#2a86b0',stub:1,mouth:1,
 hb:o=>{const z=o.X.p.fz||0,A=[-3.5,-2.98,-2.5,-2.02,-1.62,-1.15,-.72,-.22],Q=o.v<=2?[14,18,15,21,16,19,15,14]:[17,22,20,27,22,26,20,18],P2=[],tip=[];A.forEach((a0,i)=>{const a=a0+o.sw*.06,k=Q[i]*(1+z*.2),b=a+(i%2?.12:-.08);P2.push(1+cos(a-.26)*11,-4+sin(a-.26)*11,1+cos(b)*k,-4+sin(b)*k);tip.push([b,k])});P2.push(12,-2,-4,0);R(P2,.5,o.h,{hi:.24,in:()=>{if(o.v>=3)for(const [b,k] of tip)E(1+cos(b)*k,-4+sin(b)*k,4.2,4.2,'#ff9a3a',{ol:0,f:1})}})},
 hair:o=>{S([-11,-1,-9.6,-11,-3,-14.6,5,-14.8,10.8,-10.6,6,-10.6,3,-9.4,0,-11,-3,-8.6,-6.6,-7,-7.6,2],o.h,{ol:.6,hi:.22});if(o.v<=2)S([8,4.5,11,4,10,8,7.5,7.5],'#5a4850',{ol:0,f:1})},
 logo:(X,c,y)=>S([c-1,y-6,c+4,y-6,c+1.4,y-1.6,c+4.6,y-1.6,c-2.4,y+6,c-.4,y,c-3.6,y],'#ffd83a',{ol:.6})});
add('titan',{fem:1,c:['#c88458','#dc7434','#f47a22','#f47a22','#d8560e'],top:'#2c3a66',tr:'#ffe08a',gem:'#ff8a2a',stripe:1,h:'#6e3a24',eye:'#3f7a4a',
 hb:o=>plait(o,12.6,6.6,1),
 hair:o=>{S([-11.6,3,-12.8,-7.6,-7.4,-16,1,-18.8,9,-16.4,13.2,-8.8,10.6,-7.6,6,-10.6,2,-11.4,-3,-9,-7.4,-1],o.h,{hi:.32});C(ink('#ff8a34'),5.6,-12,-3.4,-5,-10.4,3,-13.4,12.6,-9.6);C('#ff8a34',3.8,-12,-3.4,-5,-10.4,3,-13.4,12.6,-9.6);plait(o,-10.6,8,-1);if(o.v<=2)S([3,1.6,6,.2,9.6,.8,11.2,2.8,8,3.8,4.4,3.8],'#f7f4ec',{ol:.3});else for(const x of [-3,10.8])C('#1c1630',1.8,x-1.8,4,x+1.4,4.4)}});
function plait(o,x,y,d){const a=d*.12+o.sw*.12;for(let i=0;i<4;i++){const X0=x+d*i*1.1+sin(a)*i*5,Y0=y+i*5.2;S([X0-4.4+i*.4,Y0-3,X0,Y0-4,X0+4.4-i*.4,Y0-3,X0+3.6-i*.3,Y0+3,X0,Y0+4.2,X0-3.6+i*.3,Y0+3],o.h,{hi:.32,ol:.8})}const xe=x+d*4.4+sin(a)*20,ye=y+20;B2(xe-2.6,ye-2.4,5.2,3.4,1,'#ff8a34',{ol:.7});S([xe-2.4,ye+1,xe+2.4,ye+1,xe+1.6,ye+6,xe,ye+8,xe-1.6,ye+6],o.h,{ol:.8})}
add('thief',{c:['#a8a06a','#a39a48','#8fa03a','#6f9030','#4a6e28'],tr:'#ffd878',gem:'#a0d04a',h:['#d2c8ba','#dcd4c8','#e4ded2','#ece8de','#f6f3ec'],eye:'#3f8ac0',mouth:1,
 beard:o=>{const n=[0,24,22,19.4,18.8,18.6][o.v];S(o.v>=4?[-9,3,-6.4,3.4,-4.6,8.6,0,10.8,2.4,8.8,6,7.8,10,8.6,11.8,8.6,11,16,5.8,18,0,17.2,-7,12]:[-9,2,-5,4.6,0,7,5,6.4,10.8,7,12.6,9.6,11.4,n*.84+o.sw*.4,5,n+o.sw*.4,0,n*.94,-6,n*.72,-10,8],o.h,{hi:.34,in:()=>streak('#8a7a70',5,i=>[-4+i*3.4,8,-3+i*3,14,1+i*1.5,21])});if(o.e==='atk'||o.e==='ouch')mouth(6,10.6,2.8,'grit');else C('#6a2a30',1.3,4,10.4,6.6,10.8,9.6,9.6)},
 hair:o=>{const h=o.v>=5?'#6a4a26':o.v>=3?'#6f8a3c':'#c2ac74';S([-10.8,-6,-5.6,-6,-5.8,5,-9.8,6],o.h,{ol:.6});S([-11,-6.4,-10,-16,-3,-19.6,5,-19,11,-14.4,12,-7.6,0,-5.6],h,{hi:.32});L(o.v>=5?GOLD:ink(h),2,-11,-8.4,1,-7,12,-9);S([-16.4,-5.4,-9,-9,2,-8,12,-9,18.4,-6,12,-3.6,1,-4.2,-10,-2],dk(h,.08))}});
}
