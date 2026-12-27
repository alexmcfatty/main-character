/* ---------- head ---------- */
function rnd(n){n=sin(n*127.1+11.7)*43758.5453;return n-Math.floor(n)}
function head(B,o){var S0=B.S,F=o.body==='f',h=B.head,i,n,HS=(F?1.04:1.08)+.095*B.m,g=S0.grp(B.sk,7),lift=o.dojo===5?1:0;
 g.J=add(h.c,[0,30,-6]);g.JR=34;
 function A(x,y,z){return at(h,x*HS,y*HS,z*HS)}
 function E_(x,y,z,a,b,c,k,r,op,t){return S0.ell(h,x*HS,y*HS,z*HS,a*HS,b*HS,c*HS,k,r,op,t)}
 function C_(a,b,r1,r2,k,op,t){return S0.cone(A(a[0],a[1],a[2]),A(b[0],b[1],b[2]),r1*HS,r2*HS,k,op,t)}
 // the whole head is one lofted form: half width, front and back drawn as profiles from crown to chin
 var pw=F?[[-37,2],[-34,11],[-27,18.4],[-17,22.2],[-6,22.8],[3,21.9],[10,20.7],[17,18.7],[24,15],[30,10.6],[34.5,6.2],[36,3]]:[[-37,2],[-34,11.5],[-27,19],[-17,22.8],[-6,23.4],[3,22.8],[10,22],[17,21.3],[23,19.6],[29,15.8],[34.5,11.4],[38,6.5]],
  pf=F?[[-37,-4],[-32,9],[-24,18],[-14,22.6],[-5,23],[3,20],[10,20.4],[17,21.5],[24,21.5],[30,19.5],[36,13]]:[[-37,-4],[-32,9],[-24,17.5],[-14,21.8],[-5,23],[3,20],[10,20],[17,21],[24,21.6],[31,21.3],[38,15.5]],
  pb=[[-37,-8],[-32,-24],[-22,-34],[-10,-37],[0,-34],[10,-22],[18,-10],[26,-3],[37.5,4]];
 S0.put({t:L_,c:h.c,X:h.X,Y:h.Y,Z:h.Z,s:1/HS,lo:-37,hi:F?36:38,w:prof(pw,-37,38),f:prof(pf,-37,38),bk:prof(pb,-37,38),R:44*HS,k:0});
 if(!F)E_(0,33.5,17,6.5,4,5,6);
 for(i=-1;i<2;i+=2){
  if(F)E_(i*13.5,8.5,13.8,5.5,4,5,10,[0,i*.5,i*.3]);else E_(i*15.5,8,13.5,6.5,4.2,6.5,9,[0,i*.5,i*.35]);
  C_([i*4.5,-4.2,23],[i*17.5,-5.6,15],F?1.2:3.2,F?1:2.6,F?7:5);
  E_(i*10.8,2,F?30:29.6,7.2,F?5:4.6,8,F?5:5,[0,i*.25,0],1);
  E_(i*10.6,2.4,14.4,6.6,6.4,6.4,1);
  E_(i*(F?3:3.7),14.4,F?24:24.6,F?2:2.7,F?1.9:2.5,3.2,2.8)}
 C_([0,-3,F?22.8:23.6],[0,F?12:12.3,F?28.2:29.4],F?1.7:2.5,F?2.3:3.2,3);
 E_(0,22.5,18.5,F?9:10,7,F?6.5:5.9,6);
 for(i=-1;i<2;i+=2)E_(i*2.1,21.9,24.1,4.2,F?1.8:1.35,2.2,1.6,[0,i*.45,i*.2]);
 E_(0,25.6,23.5,4.6,F?2.3:1.8,2.8,1.8);
 E_(0,29.3,26,6,1.5,2.2,3,null,1);
 var faceG=[g];
 for(i=-1;i<2;i+=2){n=S0.grp(B.sk,2);n.J=h.c;n.JR=900;E_(i*23.6,4,-5,2.8,8.4,5.6,0,[-.15,i*.5,i*.10]);E_(i*25.8,2.5,-2.3,1.8,5,3,1.5,[-.15,i*.5,i*.1],1)}
 // beard
 var hc=B.hairCols,bd=o.beard;
 function loc(x,y,z){var d=sub([x,y,z],h.c);return[dot(d,h.X)/HS,dot(d,h.Y)/HS,dot(d,h.Z)/HS]}
 if(bd&&!F){
  if(bd===3){n=S0.grp(B.bd,3);n.J=h.c;n.JR=900;E_(0,33,15,10.5,8.5,8,0);for(i=-1;i<2;i+=2){C_([i*18.6,15,1],[i*8.5,31.5,14],4.6,6,6)}E_(0,24.5,26,6.6,3.6,6,1.5,null,1);
   n.wr=function(x,y,z){var p=loc(x,y,z),a=Math.atan2(p[0],p[2]+6)*9+p[1]*.05;a-=Math.floor(a)+.5;return abs(a)*1.5-.4}}
  g.paint=function(x,y,z){var p=loc(x,y,z),ax=abs(p[0]),yy=p[1],e;if(yy<4||yy>(bd===3?48:39)||p[2]<-7)return null;
   var t=Math.atan2(p[0],p[2]+4)*13,ti=Math.floor(t),jg=(rnd(ti+40)*1.6+abs(t-ti-.5)*2.2)*(bd===1?.8:1),
   ck=ax>14.5?mix(18.5,4,ss(14.5,19.5,ax)):mix(20,18.5,ss(9,14.5,ax));
   if(ax<9.5){var li=sqrt(ax*ax/52+(yy-24.3)*(yy-24.3)/11);e=min(yy-17.6-ax*.12-jg*.5,(li-1)*5-jg*.2)}else e=yy-ck-jg;
   return e<0?null:e<(bd===1?3:1)?B.b2:B.bd}}
 // hair: a painted hairline, then a sculpted mass cut into locks
 var st=o.hair,H,hr=B.hr,old=g.paint;
 if(st!==5){
  g.paint=function(x,y,z){var p=loc(x,y,z),ax=abs(p[0]);
   if(p[2]<17&&p[1]<(ax>15?mix(10,-20,ss(10.5,15,p[2])):-18.5)||p[1]<-23.5+ss(8,17,ax)*4-ss(0,6,ax)*-1)return p[1]>13?null:B.hs;
   return old?old(x,y,z):null};
  H=S0.grp(hr,st===0?0:2);H.J=h.c;H.JR=999;H.soft=.5;
  var W=function(f){H.wr=function(x,y,z){var p=loc(x,y,z);return f(p[0],p[1]+10,p[2]+7)}},U=lift;
  // tufts: overlapping shards along a flow. a = across, b = along (0 root .. n tips)
  var tuft=function(a,b,am){var c=Math.floor(a),f=a-c-.5,t=b+rnd(c+3)*.9,r=t-Math.floor(t),q=rnd(c*7+Math.floor(t)*3);return am*(abs(f)*1.5*(1-r*.3)-(r*(.7+.6*q))+.35)};
  if(st===0)S0.g.pop();
  if(st===1){E_(0,-22,-4,24,15.5,27,0);E_(-3,-30,8,18,9.5,15,7,[.2,0,-.10]);E_(5,-32-U*5,2,17,10+U*4,17,6,[0,0,.12]);
   for(var j=0;j<11;j++){var u=(j-5)/5,w=rnd(j+20);C_([u*17,-30+u*u*8,15-abs(u)*8],[u*20+5+w*3-U*4*u,-39+u*u*12-w*4-U*(12-8*u*u),18-abs(u)*9-U*12],4.4,.5,3)}
   W(function(x,y,z){var a=Math.atan2(x+z*.25,-y+8);return tuft(a*6.2,z*-.055+y*.045,2.6)})}
  if(st===2){E_(0,-22,-8,24,16.5,28,0);E_(0,-31-U*4,1,21,11.5+U*4,18,7,[.35,0,0]);E_(0,-14,-24,23,24,16,8);
   W(function(x,y,z){var a=Math.atan2(x,-y+4),k=a*7.5+.5*sin(z*.13);return tuft(k,z*-.028,2.1)})}
  if(st===3){E_(0,-20,-5,26,18.5,29,0);
   for(i=-1;i<2;i+=2){E_(i*21.5,-5,-3,6.8,22,17,9,[0,0,i*.06]);C_([i*23,6,-5],[i*(24.5+U*4),30-U*3,-4],7,7.6,10);C_([i*(24.5+U*4),30-U*3,-4],[i*(20+U*14),56-U*12,1],7.6,3.2,8)}
   E_(0,18,-22,24,38,10,6);E_(0,-6,29,F?15.5:16.5,29,20,3,null,1);C_([-3,-50,20],[-2,-30,-16],1,1,3,1);
   W(function(x,y,z){var a=Math.atan2(z,abs(x)*mix(1,.5,ss(-25,15,y))+6)*4.5+(x<0?20:0);a+=.5*sin(y*.06+(x<0?1:0));return .75*sin(a*4.2)+.45*sin(a*9.7+1)})}
  if(st===4){E_(0,-22,-8,28,23,31,0);E_(0,-32,3,23,12,18,8);E_(0,-5,-20,27,25,18,6);
   H.wr=function(x,y,z){var p=loc(x,y,z),q=.43,X=p[0]*q,Y=p[1]*q,Z=p[2]*q,m=1.2,i,j,k,ix=Math.floor(X-.5),iy=Math.floor(Y-.5),iz=Math.floor(Z-.5);
    for(i=0;i<2;i++)for(j=0;j<2;j++)for(k=0;k<2;k++){var n=(ix+i)*7+(iy+j)*31+(iz+k)*113,a=ix+i+rnd(n)-X,b=iy+j+rnd(n+.3)-Y,c=iz+k+rnd(n+.7)-Z;m=min(m,a*a+b*b+c*c)}return sqrt(m)*4-2.4}}
  if(st===6){E_(0,-22,-8,24.2,16.5,28,0);E_(0,-14,-24,23,24,16,8);
   W(function(x,y,z){var a=Math.atan2(x,z+34);return tuft(a*11,y*.03,1.3)});
   H=S0.grp(hr,2);H.J=h.c;H.JR=999;H.soft=.5;E_(0,-41-U*3,-10,9.5,8.5,9.5,0);C_([0,-37,-10],[0,-33,-9],6.5,8,2);for(var j=0;j<7;j++){var an=j*.9;C_([sin(an)*5,-45,-10+cos(an)*4],[sin(an)*12,-50-rnd(j)*5-U*6,-10+cos(an)*7],2.6,.4,1.5)}
   W(function(x,y,z){return tuft(Math.atan2(x,-y-29)*3+z*.08,(x*x+(y+31)*(y+31))*.004,1.6)})}
 }
 B.faceG=faceG;B.HS=HS;B.A=A;
}
function mixh(a,b,t){return hex(mixv(rgb(a),rgb(b),t))}
/* ---------- drawn features, laid on the sculpted face ---------- */
function face(B,o){var FX=0,h=B.head,HS=B.HS,Zc=h.Z,F=o.body==='f',en=o.engine/5,lb=o.lab/5,s='',i;
 function P(x,y){var p=at(h,x*HS,y*HS,46),t,d;for(t=0;t<50;t++){d=field(B.faceG,p[0],p[1],p[2]);if(d<.05)break;p=sub(p,mul(Zc,d*.8))}return[p[0]*QQ,p[1]*QQ]}
 function path(L,sx){var q=L.map(function(p){return P(p[0]*sx,p[1])}),n=q.length,r='',i,a,b;for(i=0;i<n;i++){a=q[i];b=q[(i+1)%n];r+=(i?'Q'+a[0].toFixed(FX)+' '+a[1].toFixed(FX)+' ':'M')+((a[0]+b[0])/2).toFixed(FX)+' '+((a[1]+b[1])/2).toFixed(FX)}a=q[0];b=q[1];return r+'Q'+a[0].toFixed(FX)+' '+a[1].toFixed(FX)+' '+((a[0]+b[0])/2).toFixed(FX)+' '+((a[1]+b[1])/2).toFixed(FX)+'z'}
 function wide(L){return F?L:L.map(function(p){return[p[0]*1.17,p[1]]})}
 function fill(L,sx,c,op){return'<path d="'+path(L,sx)+'" fill="'+c+'"'+(op?' opacity="'+op+'"':'')+'/>'}
 var lid=mix(.55,0,en)-lb*.1,ink=B.ink,glow=o.dojo===5;
 for(i=-1;i<2;i+=2){
  var up=(F?-.35:.35)+lid*.8,eye=[[5.6,3.4],[7.2,1.9+lid*.4],[10,up+.2],[13,up+.35],[15.6,2],[13.8,3.7],[11,4.25],[7.8,4]],cid=B.id+'e'+(i+1);
  if(en<.7)s+=fill([[5.8,5],[9,6],[13,5.8],[16,4.2],[15,6.4],[11,7.9],[7,6.9]],i,ink,(.34*(1-en/.7)).toFixed(2));
  s+='<clipPath id="'+cid+'"><path d="'+path(eye,i)+'"/></clipPath>'+fill(eye,i,glow?'#cfeaff':mixh('#8d817b','#c2b8b0',lb))+'<g clip-path="url(#'+cid+')">';
  var c=P(i*10.7,2),r=2.3*QQ*HS,ci=function(dx,dy,q,f,op){return'<circle cx="'+(c[0]+dx).toFixed(FX)+'" cy="'+(c[1]+dy).toFixed(FX)+'" r="'+(r*q).toFixed(FX)+'" fill="'+f+'"'+(op?' opacity="'+op+'"':'')+'/>'};
  s+=glow?ci(0,0,1.1,'#7cc4ff')+ci(0,.2*QQ,.6,'#fff'):ci(0,0,1,mixh(B.iris[0],'#0a0a10',.45))+ci(0,.4*QQ,.72,mixh(B.iris[0],B.iris[1],.25+.5*lb))+ci(0,0,.42,'#050508');
  s+=fill([[4,-2],[10,-2],[17,-1],[16.5,2.4],[13,1.4+up*.8],[10,1.1+up*.8],[5.5,3.4]],i,'#120910','.6');
  if(!glow)s+=ci(-.7*QQ,-.5*QQ,.22+.10*lb,'#fff',mix(.6,1,lb).toFixed(2));s+='</g>';
  s+=fill([[4.9,4],[7,1.5+lid*.4],[10,up-.55],[13.2,up-.45],[17,F?.9:1.9],[15.6,2.6],[13,up+.95],[10,up+.8],[7.4,2.3+lid*.4]],i,ink);
  s+=fill([[8,4.1],[11,4.5],[13.8,3.9],[15.4,2.5],[14,3.5],[11,4]],i,ink,'.5');
  s+=F?fill([[4.8,-4.7],[8,-6.3],[13.5,-7.9],[19,-4.6],[14,-6.7],[8.5,-5],[5,-3.6]],i,B.brow):fill([[3.1,-1],[3.7,-4.4],[9,-5.9],[14.2,-7.7],[19,-4.4],[14.6,-4.8],[9.5,-2.4],[4.6,.3]],i,B.brow,B.bust?0:".86");
  s+=fill([[1.8,17.2],[3.2,16.3],[5,16.9],[4,17.9]],i,ink,'.85')}
 s+=fill(wide([[-6.1,24],[-2.6,F?20.5:21.1],[0,F?21.3:21.8],[2.6,F?20.5:21.1],[6.1,24],[2.8,23.9],[0,24.3],[-2.8,23.9]]),1,F?'#7a2630':ink,F?'.62':'.34');   // upper lip in shade
 s+=fill(wide(F?[[-5.8,24.2],[0,24.4],[5.8,24.2],[3,28.3],[-3,28.3]]:[[-5.4,24.2],[0,24.4],[5.4,24.2],[2.8,27.2],[-2.8,27.2]]),1,F?'#a83c44':'#8a3d36',F?'.42':'.22');
 s+=fill(wide([[-3.6,25.4],[-.4,25.1],[1.2,25.4],[-.6,26.2]]),1,B.sk.cols[B.sk.cols.length-2],F?'.6':'.35');
 s+=fill(wide([[-6.6,24.5],[-2.6,23.6],[0,24.05],[2.6,23.6],[6.6,24.5],[2.8,24.4],[0,24.7],[-2.8,24.4]]),1,ink,'.95');
 s+=fill(wide([[-3.4,28.6],[0,28.2],[3.4,28.6],[0,30]]),1,ink,'.28');
 if(o.beard===1&&!F&&B.bust)for(i=0;i<150;i++){var bx=(rnd(i)*2-1)*18,by=mix(18,36,rnd(i+400));if(abs(bx)<7.5&&by<28.5&&by>20.3||abs(bx)>21-(by-18)*.62||by<20.5&&abs(bx)>8&&abs(bx)<13)continue;var d0=P(bx,by);s+='<path d="M'+d0[0].toFixed(0)+' '+d0[1].toFixed(0)+'l'+(bx>0?2:-2)+' 7" stroke="'+B.ink+'" stroke-width="3" opacity=".5"/>'}
 return s}
