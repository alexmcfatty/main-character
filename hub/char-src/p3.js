/* ---------- the figure ---------- */
function solve(a,t,l1,l2,pole){ // two-bone reach; returns middle joint and end
 var d=sub(t,a),L=len(d),m=l1+l2-.5;if(L>m){d=mul(d,m/L);L=m}var u=mul(d,1/L),x=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-x*x)),p=sub(pole,mul(u,dot(pole,u)));
 return{m:add(a,add(mul(u,x),mul(nrm(p),h))),e:add(a,d)}}
/* stances: pelvis, twist, targets for wrists (relative to shoulders), feet, hand curl */
var POSE=[
 {p:[0,0,0],py:-.10,cy:-.16,cz:.015,cx:0,hy:-.05,L:{w:[25,164,16],pole:[.5,.1,-1],D:[-.05,1,.12],N:[.74,.05,.68],curl:.25},R:{w:[-26,164,12],pole:[-.6,.1,-1],D:[.06,1,.14],N:[-.70,.05,.72],curl:.25},fl:[40,20,6],fr:[-32,20,-6],kl:[.22,0,1],kr:[-.35,0,1]},
 {p:[0,0,0],py:-.10,cy:-.18,cz:.015,cx:0,hy:-.02,L:{w:[31,158,18],pole:[.8,.1,-1],D:[-.05,1,.14],N:[.74,.05,.68],curl:.95},R:{w:[-33,158,14],pole:[-.9,.1,-1],D:[.06,1,.16],N:[-.70,.05,.72],curl:.95},fl:[46,20,8],fr:[-42,20,-8],kl:[.25,0,1],kr:[-.4,0,1]},
 {p:[0,8,0],py:-.34,cy:-.42,cz:.02,cx:.05,hy:-.12,L:{w:[20,4,84],pole:[.7,1,-.2],D:[-.16,-1,.22],N:[.62,.05,-.72],curl:.92},R:{w:[12,12,76],pole:[-.7,1,-.1],D:[.20,-1,.2],N:[-.62,-.05,-.72],curl:.92},fl:[58,20,24],fr:[-54,20,-28],kl:[.35,0,1],kr:[-.6,0,.9]},
 {p:[-2,20,0],py:-.50,cy:-.62,cz:.03,cx:.07,hy:-.20,L:{w:[54,0,72],pole:[.5,1,-.1],D:[-.02,-1,.34],N:[.62,.1,-.72],curl:1},R:{w:[-22,100,34],pole:[-1,.1,-.7],D:[.35,-.05,1],N:[-.25,-1,.1],curl:1},fl:[86,20,46],fr:[-84,20,-46],kl:[.6,0,1],kr:[-.9,0,.8]}
];
POSE[4]=POSE[3];POSE[5]=POSE[3];
function build(o,bust){
 var S=new Scene(),F=o.body==='f',m=o.forge/5*1.17,lb=o.lab/5,en=o.engine/5,mm=F?m*.5:m,df=cl(.12+.62*lb+.26*m,0,1),ks=mix(9,3.2,df),i;
 var A=POSE[min(o.dojo,POSE.length-1)];if(bust)A=POSE[0];
 var slump=(1-en)*(o.dojo>2?.45:1.1),out={S:S,m:m};
 var dy=bust?0:11*m+[0,0,0,0,3,0,15][o.hair]+(o.dojo===5?5:0);
 var sk={name:'skin',wrap:{},top:{}},J={};
 var pel=turn({c:[200+A.p[0],334+A.p[1]+dy,A.p[2]],X:[1,0,0],Y:[0,1,0],Z:[0,0,1]},0,A.py,0);
 var hipW=F?23:21+2*m,shW=F?37.5+4*m:43.5+20.5*m;
 var sp=turn(pel,.02+A.cx-.05*slump,(A.cy-A.py)*.5,A.cz*.5);
 var ch=turn({c:at(sp,0,-126+slump*2.5,-1),X:sp.X,Y:sp.Y,Z:sp.Z},-.03+.15*slump+A.cx,(A.cy-A.py)*.5,A.cz);
 var shY=-37+slump*6.5-2*m;
 // --- torso
 var tor=S.grp(sk),wx=(F?29:35.5)+2*mm;
 S.ell(ch,0,0,-1,(F?35:40.5)+7*mm,54,(F?25:27)+5*mm,0);
 S.ell(sp,0,-50,0,wx,50,(F?20:22.5)+1.5*mm,18);
 S.ell(pel,0,-4,-1,F?41:36+3*m,30,F?26:25,16);
 for(i=-1;i<2;i+=2){
  S.cone(at(ch,i*8,-42,-5),at(ch,i*(shW-9),shY+1,-4),13+4*mm,11+4*mm,14);
  S.cone(at(ch,i*(33+15*mm),-2,-9),at(ch,i*(wx-10),72,-6),12+9*mm,8+2*mm,16);                      // lats sweep to the waist
  S.cone(at(ch,i*(36+15*mm),-14,-8),at(ch,i*(34+9*mm),30,-7),11+7*mm,7+4*mm,10);
  if(!F){
   S.ell(ch,i*(20+4*m),-24,12+4*m,23+6*m,17+3*m,10+5*m,9,[-.25,i*.3,i*.15]);                      // upper chest
   S.ell(ch,i*(22.5+5.5*m),-10+2.5*m,17.5+4.5*m,24.5+7.5*m,17+4.5*m,9+5.5*m,mix(8,4,cl(df*.6+m*.5,0,1)),[.12,i*.34,i*-.16])}
 }
 if(!F)S.cone(at(ch,0,-40,24+7*m),at(ch,0,8,31+8*m),1.6,1.6+1.2*m,mix(3,7,m),1);                          // sternum line
 out.torso=[tor];
 // neck and traps
 var nb=at(ch,0,-46,-7),hc=at(ch,0,-101-3.5*m+slump*4,4+slump*9);
 var nk=at(ch,0,-78,-2);
 S.cone(nb,nk,(F?11.3:15.5)+(F?3:6.5)*mm,(F?10.2:14.5)+(F?3:5.5)*mm,8);
 for(i=-1;i<2;i+=2){
  S.cone(at(ch,i*(F?6:7),-74+(F?5:2*m),-11),at(ch,i*(shW*.74),shY-3-5*mm,-9),(F?6.4:8)+7*mm,(F?5.4:6)+8*mm,10);
  S.cone(at(ch,i*15,-78,-3),at(ch,i*4,-49,11+3*mm),3.2+1.6*mm,2.6+.8*mm,4.5);          // sternomastoid
  S.cone(at(ch,i*7,-46.5,15+3*mm),at(ch,i*(shW-6),shY-7,3),2,2.4,mix(8,5,df));                // collarbone
 }
 S.ell(ch,0,-54,14+3*mm,4.5,4,4,6,null,1);
 // abdominals: one muscle sheet, then the grooves cut into it
 var ab=F?.1:cl(.10+.90*lb,0,1),az=(F?19.5:22)+1.5*mm,gr=Math.pow(ab,1.3),r,yy;
 S.box(turn(moved(sp,0,-46,az-7),-.04,0,0),0,0,0,F?16:19.5+1.5*m,43,6+4.2*ab,6,mix(16,5,ab));
 for(i=-1;i<2;i+=2){
  S.ell(sp,i*(wx-7),-34,6,9+2*m,27,13,mix(9,4.5,ab),[0,i*.5,i*-.12]);                    // obliques
  S.cone(at(sp,i*(F?17:21),-82,az+3),at(sp,i*(F?15:17.5),-14,az+2),1.6*ab,1.8*ab,2+5*ab,1);
 }
 if(ab>.25&&!F){
  S.cone(at(sp,0,-94,az+5),at(sp,0,-20,az+4.2),1.5*gr,1.4*gr,3+3*ab,1);
  [[-72,-3],[-55,-1],[-38,0]].forEach(function(q){for(i=-1;i<2;i+=2)S.cone(at(sp,i*2,q[0],az+5.2),at(sp,i*18,q[0]+q[1]+1,az+1.4),1.6*gr-.4,1.4*gr-.4,3+2.4*ab,1)});
  if(!F&&lb>.35&&m>.3)for(i=-1;i<2;i+=2)for(r=0;r<3;r++)S.cone(at(ch,i*(41+7*m-r*2.5),13+r*10,8),at(ch,i*(30+3*m-r*2),20+r*10,20+2*m),1.6+2.4*m,1.6,7);   // serratus
 }
 S.ell(sp,0,-31,az+4.5,1.8,2.6,3,2.5,null,1);
 // --- her singlet: part of the base body. One opaque garment from shoulder to waistband; the torso under it is painted as cloth too
 if(F){
  tor.paint=function(x,y,z){var d=sub([x,y,z],ch.c),b=dot(d,ch.Y),ax=abs(dot(d,ch.X));return b>-30||b>-50&&ax>13&&ax<29?sk.top:null};
  var tp=S.grp(sk.top);out.torso.push(tp);
  S.ell(ch,0,2,-1,38.5+4*mm,50,27.5+3*mm,0);S.ell(sp,0,-50,0,wx+2.4,52,22.6+1.2*mm,18);S.ell(pel,0,-6,-1,42.5,32,27.4,16);
  S.cone(at(ch,-13,-7,13),at(ch,13,-7,13),17.5,17.5,16);                                                       // one smooth panel across the chest
  for(i=-1;i<2;i+=2){S.cone(at(ch,i*(33+12*mm),2,-8),at(ch,i*(wx-10),72,-6),13.5+7*mm,9.8+2*mm,16);
   S.cone(at(ch,i*20,-22,13),at(ch,i*21,-46,1),8.5,8.5,9);S.cone(at(ch,i*21,-46,1),at(ch,i*19,-26,-18),8.5,9,5)}
  S.ell(ch,0,-55,20,13.5,21,24,5,null,1);
  tp.wr=function(x,y,z){var t=ss(215,300,y);return .55*t*sin((y*.8+abs(x-200)*.45)*.33)+.3*sin(x*.21-y*.12)*t}}
 // --- arms
 function arm(sd,P){
  var sj=at(ch,sd*shW,shY,-4),U=(F?94:98),V=(F?76:80),w=add(sj,[P.w[0]+(o.dojo<2?sd*9*m:0),P.w[1],P.w[2]]),k=solve(sj,w,U,V,P.pole),el=k.m,wr=k.e;
  var fr=nrm(sub(wr,el)),ud=nrm(sub(el,sj)),front=sub(fr,mul(ud,dot(fr,ud)));if(len(front)<.12)front=add(front,[0,0,.3]);
  var u=limb(sj,el,front),f=limb(el,wr,sub([P.N[0]*0+ch.Z[0],ch.Z[1],ch.Z[2]],[0,0,0])),os=dot(u.X,ch.X)*sd>0?1:-1,g=S.grp(sk,9);g.J=sj;g.JR=62;
  var a=mm,b=F?.82:1;
  S.cone(sj,el,(12.5+4.5*a)*b,(9.3+2.6*a)*b,0);
  S.ell(u,os*(4+3.5*a),13,0,(12+11*a)*b,(27+6*a),(14.5+8.5*a)*b,mix(8,4,df),[0,0,os*.13]);                     // delt
  S.ell(u,os*(-1+.5*a),10,(8+4.5*a),(9.5+5*a)*b,25+3*a,(7.5+4.5*a)*b,mix(7,3.6,df),[0,0,os*.05]);                // front delt
  S.ell(u,-os*(1.5),56,(4.5+4.5*a)*b,(9.2+5*a)*b,27,(8.6+6.5*a)*b,mix(6,2.8,df));                             // biceps
  S.ell(u,os*(4+2*a),50,(-5-3*a),(8.5+6*a)*b,31,(9.5+5.5*a)*b,mix(6,2.8,df));                                  // triceps
  S.ell(u,-os*(5+2*a),60,(-5-2*a),(6.5+4.5*a)*b,27,(8+4.5*a)*b,5);
  g=S.grp(sk,7);g.J=el;g.JR=400;
  S.cone(at(f,0,-2,0),at(f,0,f.L,0),(10.4+1.8*a)*b,(6.9+.7*a)*b,0);
  S.ell(f,os*(3.5+1.5*a),17,2,(8.8+3.2*a)*b,26+1*a,(8.6+3.4*a)*b,5,[0,0,os*.12]);
  S.ell(f,-os*(3+1*a),21,0,(8.8+2.8*a)*b,27,(8.6+3*a)*b,5,[0,0,-os*.10]);
  if(o.dojo>0)g.paint=function(x,y,z){var t=f.L-((x-el[0])*f.Y[0]+(y-el[1])*f.Y[1]+(z-el[2])*f.Y[2]);return t<27+1.2*sin(x*.9)?sk.wrap:null};
  if(!F&&lb>.55&&m>.3){var vn=(lb-.55)/.45*m;S.cone(at(f,os*3,8,8.6+4*a),at(f,os*-1,30,8.4+3*a),.7*vn,.8*vn,1.6);S.cone(at(f,os*-1,30,8.4+3*a),at(f,os*1.5,54,7+1.6*a),.8*vn,.6*vn,1.6);S.cone(at(u,-os*4,44,12.4+10.6*a),at(u,-os*2.6,82,10+6*a),.8*vn,.6*vn,1.8)}
  J[sd>0?'L':'R']={sj:sj,el:el,wr:wr,u:u,f:f};
  hand(wr,P,sd,f)}
 function hand(w,P,sd,f){
  var D=nrm(P.D),N=nrm(sub(P.N,mul(D,dot(P.N,D)))),T=mul(crs(D,N),1),q,hs=(F?.86:1)+.09*m+(o.dojo>1?.10:0),c=P.curl;
  if((sd>0)!==(P.flip||false))T=mul(T,-1);
  var h={c:w,X:T,Y:D,Z:N},g=S.grp(sk,5);if(o.dojo>0)g.paint=function(x,y,z,t){return t===1||t===2&&(x-w[0])*D[0]+(y-w[1])*D[1]+(z-w[2])*D[2]<26*hs&&c<.8?sk.wrap:null};g.J=w;g.JR=22;h.s=hs;
  S.box(h,0,13.5*hs,0,9.4*hs,12.5*hs,4.9*hs,4.2*hs,0,0,1);
  S.cone(at(h,0,-3,0),at(h,0,7*hs,0),6*hs,6*hs,5,0,1);
  S.ell(h,6.2*hs,10*hs,-2.5*hs,4.8*hs,9*hs,4.6*hs,3,[0,0,-.3],0,1);
  var fl=[[11.2,7,5.6],[12.6,8,5.9],[11.6,7.6,5.7],[9,5.8,5]],a1=c*1.45,a2=c*1.75,a3=c*1.25;
  for(q=0;q<4;q++){var bx=(6.9-4.6*q)*hs,by=(24.2-abs(q-1.2)*1.1)*hs,p=at(h,bx,by,0),an=a1+(3-q)*-.02*(1-c)+q*.05*(1-c),sp2=(1.5-q)*.045*(1-c),r=(q===3?2.35:2.75)*hs,z;
   for(z=0;z<3;z++){var dr=add(add(mul(D,cos(an)),mul(N,-sin(an))),mul(T,sp2)),n=add(p,mul(dr,fl[q][z]*hs*.98));if(q===2&&z===0&&sd<0)J.ring=[mixv(p,n,.42),mixv(p,n,.75),r+.7*hs];S.cone(p,n,r,r*.92,z?.8:2.2,0,z?3:2);p=n;r*=.92;an+=z===0?a2:a3}}
  // thumb: opposes the palm, folds across the fingers in a fist
  var t0=at(h,7*hs,5*hs,-2*hs),t1=at(h,mix(10.8,10.5,c)*hs,mix(16,17,c)*hs,mix(-4,-8.5,c)*hs),t2=at(h,mix(11.6,5.5,c)*hs,mix(25.5,22.5,c)*hs,mix(-6,-13,c)*hs),t3=at(h,mix(10.6,-1,c)*hs,mix(33,23,c)*hs,mix(-8,-14,c)*hs);
  S.cone(t0,t1,4.4*hs,3.5*hs,3,0,1);S.cone(t1,t2,3.4*hs,3*hs,1.2,0,2);S.cone(t2,t3,3*hs,2.4*hs,1,0,3);
  J[sd>0?'hL':'hR']=h}
 arm(1,A.L);arm(-1,A.R);
 // --- legs
 var lm=o.vault>3?(S.st={name:'shorts'}):sk;
 function leg(sd,ft,pole){
  var hj=at(pel,sd*hipW,15,0),an=[200+ft[0]*(F?.86:1),602+dy,ft[2]],k=solve(hj,an,127,126,pole),kn=k.m;an=k.e;
  var a=mm,u=limb(hj,kn,add(pole,[0,0,.4])),f=limb(kn,an,add(pole,[0,0,.4])),g=S.grp(lm,10);g.J=hj;g.JR=60;
  S.cone(hj,kn,21+5*a,13+2.2*a,0);
  S.ell(u,sd*(10+6*a),56,1,13.5+10*a,54,14+5*a,mix(8,3.5,df),[0,0,sd*.07]);
  S.ell(u,sd*-1,52,(8+3*a),10.5+4.5*a,46,11+4.5*a,mix(8,3.5,df));
  S.ell(u,-sd*(8+4*a),90,(5+1.5*a),8.5+5.5*a,23,8.5+3.5*a,mix(7,3.2,df),[0,0,-sd*.22]);
  S.ell(u,sd*(8+2*a),90,(4.5+1*a),6.5+2.5*a,22,8+2.5*a,mix(7,3.4,df),[0,0,sd*.15]);
  S.ell(u,-sd*10,34,-4,13+4*a,42,16+4*a,8);
  S.ell(f,0,-1,9.2,7.6,9.5,5.5,3.5);
  g=S.grp(lm,8);g.J=kn;g.JR=400;
  S.cone(kn,an,11.5+1.8*a,7.6+.5*a,0);
  S.ell(f,-sd*(5.5+3*a),35,-5,8.8+5*a,29,10+4*a,mix(7,3.5,df),[0,0,-sd*.05]);
  S.ell(f,sd*(5.5+2.5*a),32,-4.5,8.6+4.8*a,29,9.5+4*a,mix(7,3.5,df),[0,0,sd*.05]);
  S.ell(f,sd*2,42,5,5+1.6*a,38,5.5+1.5*a,mix(6,3,df));
  J[sd>0?'kL':'kR']={hj:hj,kn:kn,an:an,u:u,f:f}}
 leg(1,A.fl,A.kl);leg(-1,A.fr,A.kr);
 // --- training shorts
 var st=S.st||{name:'shorts'},g=S.grp(st);
 S.ell(pel,0,6,-.5,(F?46:44.5+7*m),50,(F?30:29.5)+2*m,0);
 S.plane(at(pel,0,-18.5,0),mul(pel.Y,-1),1);
  ['L','R'].forEach(function(s){var j=J['k'+s],sd=s==='L'?1:-1,q=S.grp(st,16);q.J=j.hj;q.JR=300;
  S.tube(moved(turn(j.u,0,0,sd*-.02),sd*(1+1*m),-4,1),o.vault>3?124:F?52:76,(F?22:22)+7*mm,o.vault>3?17+5*mm:(F?25:27.5)+8.5*mm,.98,0,0,2,1.2);if(o.vault>3){q=S.grp(st,14);q.J=j.kn;q.JR=300;S.cone(j.kn,j.an,16+4*mm,13+2*mm,0)}
  q.wr=function(x,y,z){var t=ss(338,408,y);return o.vault>3?.5*sin(y*.22+x*.16*sd)*ss(415,455,y):.8*t*sin(x*.30+y*.05+sd*1.3)}});
 st.band={};S.grp(st.band);S.tube(moved(pel,0,-22,F?1:1.5),8.5,(F?39.5:39+3.2*m),(F?42:41+4*m),F?1.42:1.36,0,0,0,1.5);
 rich(o,S,out,{ch:ch,pel:pel,J:J,shW:shW,shY:shY,m:mm,F:F,sk:sk});
 out.tor=tor;out.pel=pel;out.ch=ch;out.sp=sp;out.J=J;out.A=A;out.shW=shW;
 out.head=turn({c:hc,X:ch.X,Y:ch.Y,Z:ch.Z},.01+.05*slump+(A.hx||0),A.hy-A.cy,-A.cz+(A.hz||0));
 out.sk=sk;out.st=st;out.df=df;
 return out}

/* watch, ring, coat */
function rich(o,S,B,q){var v=o.vault,J=q.J,g,i,f,h,w,ch=q.ch,m=q.m,F=q.F;if(!v)return;
 var gold=B.gold={name:'gold'},dial=B.dial={name:'dial'};
 f=J.L.f;h=J.hL;w=f.L-(o.dojo>0?31:8);var wr=(F?6.6:8.2)+1.5*m+(o.dojo>0?1.2:0);
 var N=nrm(sub(h.Z,mul(f.Y,dot(h.Z,f.Y)))),fw={c:at(f,0,w,0),X:crs(f.Y,N),Y:f.Y,Z:N};
 if(dot(N,[0,0,1])<.35){N=nrm(add(N,mul(sub([0,0,1],mul(f.Y,f.Y[2])),.75)));fw.X=crs(f.Y,N);fw.Z=N}
 g=S.grp(gold);S.tube(moved(fw,0,-3.1,0),6.2,wr,wr,.97,0,0,0,1.2);S.ell(fw,0,0,wr-.6,5.9,5.9,2.6,1);
 g.wr=function(x,y,z){var d=sub([x,y,z],fw.c);return dot(d,fw.Z)>wr*.6?0:.35*sin(Math.atan2(dot(d,fw.X),dot(d,fw.Z))*17)};
 g.paint=function(x,y,z){var d=sub([x,y,z],fw.c),a=dot(d,fw.X),b=dot(d,fw.Y);return dot(d,fw.Z)>wr+.4&&a*a+b*b<16?dial:null};
 if(v>1&&J.ring){g=S.grp(gold);S.cone(J.ring[0],J.ring[1],J.ring[2],J.ring[2],0);S.ell({c:J.ring[1],X:J.hR.X,Y:J.hR.Y,Z:J.hR.Z},0,0,1.6,2.6,2.6,2.4,1)}
 if(v<4)return;
 // long coat, worn over the shoulders
 B.trim={};var coat=B.coat={name:'coat'},lin=B.lin={name:'lining'},sw=q.shW,tr=(F?15:17)+9*m,fl=o.dojo>2?1:0,fg=S.grp(coat);
 var hw=70+18*m+fl*40,sx=sw+4+3*m,j,t,sh,mid,hem;
 for(j=0;j<7;j++){t=(j-3)/3;sh=at(ch,t*sx,q.shY+3-(1-abs(t))*12,-15-(1-abs(t))*10);hem=[200+t*hw-fl*6,575,-46-fl*10-(1-abs(t))*8];mid=[mix(sh[0],hem[0],.42)+t*5,mix(sh[1],hem[1],.42),-40-fl*14];
  S.cone(sh,mid,tr-abs(t),tr+1,12);S.cone(mid,hem,tr+1,tr+5,12)}
 fg.wr=function(x,y,z){return ss(245,435,y)*(1.4*sin(x*.15+2)+.6*sin(x*.33+y*.012))};
 fg.paint=function(x,y,z,t,nx,ny,nz){var d=sub([x,y,z],ch.c),a=dot(d,ch.X),b=dot(d,ch.Y),lim=sw+tr*.42-fl*9+(b>30?(b-30)*(hw-sx)/330:0);if(b<-28)return null;
  var e=lim-abs(a);return e>0&&z<8?(e<3*max(.3,nz)&&v>4?B.trim:lin):null};
 for(i=-1;i<2;i+=2){var so=at(ch,i*sw,q.shY,-6);fg=S.grp(coat,0);
S.cone(add(so,[i*(11+9*m),6,-16]),add(so,[i*(17+12*m+fl*8),92,-26-fl*12]),13+6*m,12+3*m,9);S.cone(add(so,[i*(17+12*m+fl*8),92,-26-fl*12]),add(so,[i*(19+12*m+fl*16),176,-24]),12+3*m,10.5+2*m,5);
  (function(i,so){var bx=so[0]+i*(19+12*m+fl*16),by=so[1]+176;fg.wr=function(x,y,z){return .5*sin(y*.21+x*.13)*ss(so[1]+30,so[1]+90,y)};
   if(v>4)fg.paint=function(x,y,z){return y>by-16&&y<by-13.4?B.trim:null}})(i,so)}
 var lp=S.grp(coat);
 for(i=-1;i<2;i+=2){
  S.ell(ch,i*(sw+1+3*m),q.shY-1-1*m,-1,(F?15:16.5)+12*m,17+9*m,19+10*m,8,[0,0,i*.36]);
  var k0=at(ch,i*(16+4*m),-76-2*m,-13),k1=at(ch,i*(21+7*m),-58-3*m,2),k2=at(ch,i*(sw-3),-32-2*m,15+7*m);
  S.cone(at(ch,0,-74-2*m,-21-3*m),k0,6,6.5,4);S.cone(k0,k1,6.5,6,4);S.cone(k1,k2,6,7.5+m,4);S.cone(k2,at(ch,i*(sw+6+7*m),0,8+3*m),7+m,4,6)}
 if(v>4)lp.paint=function(x,y,z){var d=sub([x,y,z],ch.c),a=abs(dot(d,ch.X)),b=dot(d,ch.Y),ux=sw-24-7*m,uy=26+m,l=sqrt(ux*ux+uy*uy),s=((a-21-7*m)*-uy+(b+58+3*m)*ux)/l;return b<2&&z>ch.c[2]-12&&s>3.4&&s<6.4?B.trim:null};
}
