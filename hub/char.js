/* Stay Delusional: the levelling character.
   A small sculpting engine: muscles, clothes and hair are 3D forms on a posed skeleton, lit like a graphic novel,
   then traced into flat vector planes of tone. charSVG(o) = full figure, charBust(o) = head and shoulders. */
(function(root){
'use strict';
var PI=Math.PI,sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt,abs=Math.abs,min=Math.min,max=Math.max;
function add(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]}
function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function mul(a,s){return[a[0]*s,a[1]*s,a[2]*s]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function crs(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function len(a){return sqrt(dot(a,a))}
function nrm(a){return mul(a,1/(len(a)||1))}
function mix(a,b,t){return a+(b-a)*t}
function mixv(a,b,t){return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
function cl(x,a,b){return x<a?a:x>b?b:x}
function ss(a,b,x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)}
/* frame = {c:origin, X,Y,Z: axes} ; +x viewer right, +y down, +z towards viewer */
function rotV(v,k,a){var c=cos(a),s=sin(a);return add(add(mul(v,c),mul(crs(k,v),s)),mul(k,dot(k,v)*(1-c)))}
function turn(f,rx,ry,rz){var X=f.X,Y=f.Y,Z=f.Z,k;
 if(ry){k=Y;X=rotV(X,k,ry);Z=rotV(Z,k,ry)}
 if(rx){k=X;Y=rotV(Y,k,rx);Z=rotV(Z,k,rx)}
 if(rz){k=Z;X=rotV(X,k,rz);Y=rotV(Y,k,rz)}
 return{c:f.c,X:X,Y:Y,Z:Z}}
function at(f,x,y,z){return[f.c[0]+f.X[0]*x+f.Y[0]*y+f.Z[0]*z,f.c[1]+f.X[1]*x+f.Y[1]*y+f.Z[1]*z,f.c[2]+f.X[2]*x+f.Y[2]*y+f.Z[2]*z]}
var atW=at;
function moved(f,x,y,z){return{c:at(f,x,y,z),X:f.X,Y:f.Y,Z:f.Z}}
var ID={c:[0,0,0],X:[1,0,0],Y:[0,1,0],Z:[0,0,1]};
function limb(a,b,front){var Y=nrm(sub(b,a)),Z=nrm(sub(front,mul(Y,dot(front,Y)))),X=crs(Y,Z);return{c:a,X:X,Y:Y,Z:Z,L:len(sub(b,a))}}

/* ---------- forms ---------- */
var E=0,C=1,B=2,P=3,T=4,L_=5;
// smooth curve through [t,v] pairs, sampled to a table
function prof(a,lo,hi){var n=Math.round((hi-lo)*2)+2,t=new Float64Array(n),i,j=0,m=a.length,x,h,u,s0,s1;function sl(k){return k<=0||k>=m-1?(k<=0?(a[1][1]-a[0][1])/(a[1][0]-a[0][0]):(a[m-1][1]-a[m-2][1])/(a[m-1][0]-a[m-2][0])):(a[k+1][1]-a[k-1][1])/(a[k+1][0]-a[k-1][0])}
 for(i=0;i<n;i++){x=cl(lo+i/2,a[0][0],a[m-1][0]);while(j<m-2&&x>a[j+1][0])j++;h=a[j+1][0]-a[j][0];u=(x-a[j][0])/h;s0=sl(j)*h;s1=sl(j+1)*h;t[i]=(2*u*u*u-3*u*u+1)*a[j][1]+(u*u*u-2*u*u+u)*s0+(3*u*u-2*u*u*u)*a[j+1][1]+(u*u*u-u*u)*s1}return t}
function Scene(){this.g=[];this.cur=null}
Scene.prototype={
 grp:function(mat,join){this.cur={mat:mat,p:[],join:join||0};this.g.push(this.cur);return this.cur},
 put:function(o){o.op=o.op||0;this.cur.p.push(o);return o},
 // ellipsoid in frame f at x,y,z with radii and optional extra euler
 ell:function(f,x,y,z,rx,ry,rz,k,r,op,tag){var g=moved(f,x,y,z);if(r)g=turn(g,r[0],r[1],r[2]);
  return this.put({t:E,c:g.c,X:g.X,Y:g.Y,Z:g.Z,a:1/rx,b:1/ry,d:1/rz,R:max(rx,ry,rz),k:k,op:op,tag:tag})},
 cone:function(a,b,r1,r2,k,op,tag){var d=sub(b,a);return this.put({t:C,c:a,d:d,i:1/(dot(d,d)||1e-6),r1:r1,r2:r2-r1,k:k,op:op,tag:tag,b:b,mc:mul(add(a,b),.5),R:len(d)/2+max(r1,r2)})},
 box:function(f,x,y,z,hx,hy,hz,r,k,op,tag){return this.put({t:B,c:at(f,x,y,z),X:f.X,Y:f.Y,Z:f.Z,hx:hx-r,hy:hy-r,hz:hz-r,r:r,k:k,op:op,tag:tag,R:sqrt(hx*hx+hy*hy+hz*hz)})},
 // capped tapered tube from a to b, elliptical by squash along Z of frame
 tube:function(f,L,r1,r2,sq,k,op,tag,rd){return this.put({t:T,c:f.c,X:f.X,Y:f.Y,Z:f.Z,L:L,r1:r1,r2:r2,sq:sq,rd:rd||1,k:k,op:op,tag:tag,b:at(f,0,L,0)})},
 plane:function(c,n,k,op){return this.put({t:P,c:c,n:nrm(n),k:k,op:op==null?2:op})}
};
function flat(o){var k,i,m={X:'X',Y:'Y',Z:'Z',c:'c',d:'d',n:'n',mc:'m'};for(k in m)if(o[k]&&o[k].length)for(i=0;i<3;i++)o[m[k]+i]=o[k][i];if(!o.mc)for(i=0;i<3;i++)o['m'+i]=o.c[i];if(o.t===P||o.t===T)o.R=0}
function dist(o,x,y,z){var px=x-o.c0,py=y-o.c1,pz=z-o.c2,a,b,d,q,t,e,f,g,h,k;
 switch(o.t){
 case E:a=(px*o.X0+py*o.X1+pz*o.X2)*o.a;b=(px*o.Y0+py*o.Y1+pz*o.Y2)*o.b;d=(px*o.Z0+py*o.Z1+pz*o.Z2)*o.d;
  q=sqrt(a*a+b*b+d*d);a*=o.a;b*=o.b;d*=o.d;t=sqrt(a*a+b*b+d*d);return t<1e-9?-1/max(o.a,o.b,o.d):q*(q-1)/t;
 case C:t=(px*o.d0+py*o.d1+pz*o.d2)*o.i;t=t<0?0:t>1?1:t;px-=o.d0*t;py-=o.d1*t;pz-=o.d2*t;return sqrt(px*px+py*py+pz*pz)-o.r1-o.r2*t;
 case B:a=abs(px*o.X0+py*o.X1+pz*o.X2)-o.hx;b=abs(px*o.Y0+py*o.Y1+pz*o.Y2)-o.hy;d=abs(px*o.Z0+py*o.Z1+pz*o.Z2)-o.hz;
  q=min(max(a,b,d),0);a=a>0?a:0;b=b>0?b:0;d=d>0?d:0;return q+sqrt(a*a+b*b+d*d)-o.r;
 case L_:t=o.s;a=abs(px*o.X0+py*o.X1+pz*o.X2)*t;b=(px*o.Y0+py*o.Y1+pz*o.Y2)*t;d=(px*o.Z0+py*o.Z1+pz*o.Z2)*t;
  q=cl((b-o.lo)*2,0,o.w.length-1.001);k=q|0;q-=k;e=o.w[k]+(o.w[k+1]-o.w[k])*q;f=o.f[k]+(o.f[k+1]-o.f[k])*q;g=o.bk[k]+(o.bk[k+1]-o.bk[k])*q;e=max(e,.8);h=max((f-g)/2,.8);d=abs(d-(f+g)/2)/h;a/=e;f=b<o.lo?o.lo-b:b>o.hi?b-o.hi:0;
  q=Math.pow(Math.pow(a,2.35)+Math.pow(d,2.35),1/2.35);q=(q-1)*min(e,h);return(q>0&&f?sqrt(q*q+f*f):max(q,f?f:-9))/t;
 case P:return px*o.n0+py*o.n1+pz*o.n2;
 case T:a=px*o.X0+py*o.X1+pz*o.X2;b=px*o.Y0+py*o.Y1+pz*o.Y2;d=(px*o.Z0+py*o.Z1+pz*o.Z2)*o.sq;t=b/o.L;t=t<0?0:t>1?1:t;
  a=sqrt(a*a+d*d)-(o.r1+(o.r2-o.r1)*t)+o.rd;b=max(-b,b-o.L)+o.rd;return min(max(a,b),0)+sqrt((a>0?a*a:0)+(b>0?b*b:0))-o.rd;
 }}
/* evaluate a (culled) group list. returns distance, sets HM (group), HT (tag) */
var HG=null,HT=0;
function field(gs,x,y,z){var D=1e3,i,j,g,o,d,e,k,h,n,tg,bt,a,b,c;HG=null;
 for(i=0;i<gs.length;i++){g=gs[i];if(g.zx!=null&&z-g.zx>D+(g.join||0))continue;d=1e3;tg=0;bt=1e3;n=g.p.length;
  for(j=0;j<n;j++){o=g.p[j];k=o.k;if(o.R&&o.op===0&&j){a=x-o.m0;b=y-o.m1;c=z-o.m2;h=o.R+d+k;if(h<=0||a*a+b*b+c*c>h*h)continue}
   e=dist(o,x,y,z);
   if(o.op===0){if(e<bt){bt=e;tg=o.tag||0}
    if(k>0&&d<900){h=k-abs(d-e);d=min(d,e);if(h>0)d-=h*h/(4*k)}else if(e<d)d=e}
   else{if(o.op===1)e=-e;if(k>0){h=k-abs(d-e);d=max(d,e);if(h>0)d+=h*h/(4*k)}else if(e>d)d=e}}
  if(g.wr&&d<6)d+=g.wr(x,y,z);
  if(g.join&&D<900){o=g.J;k=g.join;if(o){e=sqrt((x-o[0])*(x-o[0])+(y-o[1])*(y-o[1])+(z-o[2])*(z-o[2]));k*=1-ss(g.JR*.6,g.JR,e)}
   if(d<D){HG=g;HT=tg}
   if(k>.05){h=k-abs(d-D);D=min(d,D);if(h>0)D-=h*h/(4*k)}else D=min(d,D)}
  else if(d<D){D=d;HG=g;HT=tg}}
 return D}
function bounds(o){if(o.t===P)return null;if(o.t===E||o.t===B||o.t===L_)return[o.c[0]-o.R,o.c[1]-o.R,o.c[0]+o.R,o.c[1]+o.R];
 var r=o.t===T?max(o.r1,o.r2):max(o.r1,o.r1+o.r2);return[min(o.c[0],o.b[0])-r,min(o.c[1],o.b[1])-r,max(o.c[0],o.b[0])+r,max(o.c[1],o.b[1])+r]}
/* ---------- camera: orthographic rays, uneven grid (finer over the face) ---------- */
var K1=nrm([-.60,-.66,.42]),KF=nrm([.75,.1,.65]),RR=nrm([.86,-.32,-.42]),RL=nrm([-.9,-.25,-.4]);
function axis(a,b,s,fa,fb,fs){var r=[],x=a;while(x<b){r.push(x);x+=(x>=fa&&x<fb)?fs:s}r.push(b);return r}
function lookup(xs,a,b){var n=Math.ceil((b-a)*2)+2,t=new Int16Array(n),i,j=0;for(i=0;i<n;i++){while(j<xs.length-1&&xs[j+1]<=a+i/2)j++;t[i]=j}return t}
function near(o,x,y){var a=x-o.c[0],b=y-o.c[1],p=o.d[0],q=o.d[1],t=(a*p+b*q)/(p*p+q*q||1);t=cl(t,0,1);a-=p*t;b-=q*t;return sqrt(a*a+b*b)-o.r1-max(0,o.r2)}
function render(S,xs,ys){
 var W=xs.length,H=ys.length,N=W*H,R={W:W,H:H,xs:xs,ys:ys,z:new Float32Array(N).fill(-999),n:new Float32Array(N*3),g:new Array(N),m:new Array(N),t:new Uint8Array(N),s:new Float32Array(N).fill(-9),v:new Float32Array(N),rim:new Float32Array(N)};
 var gs=S.g,all=[],i,j,k,b,TT=8,m=8;
 gs.forEach(function(g){g.p.forEach(function(o){o.bb=bounds(o);flat(o)})});
 for(var ty=0;ty<H;ty+=TT)for(var tx=0;tx<W;tx+=TT){
  var x0=xs[tx]-m,x1=xs[min(W-1,tx+TT)]+m,y0=ys[ty]-m,y1=ys[min(H-1,ty+TT)]+m,L=[],zt=-200,zb=200,hx=(x0+x1)/2,hy=(y0+y1)/2,hr=sqrt((x1-x0)*(x1-x0)+(y1-y0)*(y1-y0))/2;
  for(i=0;i<gs.length;i++){var g=gs[i],pp=[],solid=0,zg=-200;for(j=0;j<g.p.length;j++){var o=g.p[j];b=o.bb;if(!b||(b[0]<x1&&b[2]>x0&&b[1]<y1&&b[3]>y0&&(o.t!==C||near(o,hx,hy)<hr))){if(b&&o.op===0)zb=min(zb,o.t===C||o.t===T?min(o.c[2],o.b[2])-max(o.r1,o.r1+o.r2,o.r2):o.c[2]-o.R);pp.push(o);if(o.op===0){solid=1;
     zg=max(zg,(o.t===E||o.t===B||o.t===L_?o.c[2]+o.R:max(o.c[2],o.b[2])+max(o.r1,o.r1+o.r2,o.r2)))}}}
   zt=max(zt,zg);if(solid)L.push({p:pp,zx:zg+(g.wr?2.5:0)+6,join:g.join,J:g.J,JR:g.JR,wr:g.wr,soft:g.soft,src:g,mat:g.mat})}
  if(!L.length)continue;zt+=4;
  for(j=ty;j<min(H,ty+TT);j++)for(i=tx;i<min(W,tx+TT);i++){
   var x=xs[i],y=ys[j],z=zt+4,d,md=1e3,q=j*W+i,st;
   for(st=0;st<70&&z>zb;st++){d=field(L,x,y,z);if(d<md)md=d;if(d<.06)break;z-=max(d*(HG.soft||.82),.05)}
   if(d<.06){var e=.35,hg=HG.src,ht=HT;R.z[q]=z;R.g[q]=hg;R.t[q]=ht;
    var a=field(L,x+e,y-e,z-e),c=field(L,x-e,y-e,z+e),f=field(L,x-e,y+e,z-e),h=field(L,x+e,y+e,z+e),nx=a-c-f+h,ny=-a-c+f+h,nz=-a+c-f+h,l=sqrt(nx*nx+ny*ny+nz*nz)||1;
    R.n[q*3]=nx/=l;R.n[q*3+1]=ny/=l;R.n[q*3+2]=nz/=l;R.s[q]=max(.05,8*nz*nz)}
   else R.s[q]=-md}}
 return R}
/* light: raking key, screen-space cast shadow and occlusion, soft bounce */
function light(R,opt){var W=R.W,H=R.H,xs=R.xs,ys=R.ys,lx=lookup(xs,xs[0],xs[W-1]),ly=lookup(ys,ys[0],ys[H-1]),x0=xs[0],y0=ys[0],i,j,q,k;
 function zat(x,y){x=(x-x0)*2|0;y=(y-y0)*2|0;if(x<0||y<0||x>=lx.length||y>=ly.length)return-999;return R.z[ly[y]*W+lx[x]]}
 var RW=opt.rw;
 var AO=[[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7],[0,-1],[.7,-.7]];
 for(j=0;j<H;j++)for(i=0;i<W;i++){q=j*W+i;var g=R.g[q];if(!g)continue;
  var nx=R.n[q*3],ny=R.n[q*3+1],nz=R.n[q*3+2],x=xs[i],y=ys[j],z=R.z[q],sh=1,t,d,oc;
  var nl=nx*K1[0]+ny*K1[1]+nz*K1[2];
  if(nl>0){var px=x+nx*1.5,py=y+ny*1.5,pz=z+nz*1.5;for(t=2;t<46;t+=t<12?1.6:4){d=zat(px+K1[0]*t,py+K1[1]*t)-(pz+K1[2]*t);if(d>.6&&d<34){sh=min(sh,1-ss(.6,2.6,d)*(1-ss(20,46,t)*.6))}}}
  oc=0;for(k=0;k<8;k++){for(t=3;t<=9;t+=6){d=zat(x+AO[k][0]*t,y+AO[k][1]*t)-z;d-=-(nx*AO[k][0]+ny*AO[k][1])*t/max(nz,.25);if(d>.5)oc+=min(1,d/t)*(1-ss(14,34,d))}}
  oc=1-min(.75,oc/16*1.7);
  var df=max(0,(nl+.12)/1.12),v=(.05+.80*df*sh+.12*max(0,nx*KF[0]+ny*KF[1]+nz*KF[2])+.06*max(0,nz))*oc;
  R.v[q]=v;R.sh=0;
  var ed=1-nz,rr=max(0,nx*RR[0]+ny*RR[1]+nz*RR[2]+.1),rl=max(0,nx*RL[0]+ny*RL[1]+nz*RL[2]+.05);
  if(rr>0){rr*=ss(4,12,z-zat(x+RW,y-RW*.35))}if(rl>0)rl*=ss(4,12,z-zat(x-RW*.8,y-RW*.25));
  R.rim[q]=(rr*1.2+rl*.8)*ss(.34,.8,ed);
  var M=g.paint?g.paint(x,y,z,R.t[q],nx,ny,nz)||g.mat:g.mat;R.m[q]=M;
  if(M.shade)R.v[q]=M.shade(v,nx,ny,nz,x,y,z,R.t[q],df*sh,oc)}
}
/* ---------- tracing: tone field to smooth closed outlines ---------- */
function trace(F,W,H,xs,ys,lv,o){
 var nx=new Int32Array(W*H*2).fill(-1),i,j,q,out='',seen,starts=[];o=o||{};
 for(i=0;i<W;i++)F[i]=F[(H-1)*W+i]=lv-1;for(j=0;j<H;j++)F[j*W]=F[j*W+W-1]=lv-1;
 function seg(a,b){nx[a]=b;starts.push(a)}
 for(j=0;j<H-1;j++)for(i=0;i<W-1;i++){q=j*W+i;var c=(F[q]>lv?1:0)|(F[q+1]>lv?2:0)|(F[q+W+1]>lv?4:0)|(F[q+W]>lv?8:0);if(!c||c===15)continue;
  var t=q*2,l=q*2+1,r=(q+1)*2+1,b=(q+W)*2;
  switch(c){case 1:seg(l,t);break;case 2:seg(t,r);break;case 4:seg(r,b);break;case 8:seg(b,l);break;case 3:seg(l,r);break;case 6:seg(t,b);break;case 12:seg(r,l);break;case 9:seg(b,t);break;
   case 7:seg(l,b);break;case 14:seg(t,l);break;case 13:seg(r,t);break;case 11:seg(b,r);break;case 5:seg(l,t);seg(r,b);break;case 10:seg(t,r);seg(b,l)}}
 function pt(e){var q=e>>1,i=q%W,j=(q-i)/W,a=F[q],b,t;if(e&1){b=F[q+W];t=(lv-a)/(b-a);return[xs[i],ys[j]+(ys[j+1]-ys[j])*t]}b=F[q+1];t=(lv-a)/(b-a);return[xs[i]+(xs[i+1]-xs[i])*t,ys[j]]}
 for(var s=0;s<starts.length;s++){var e=starts[s];if(nx[e]<0)continue;var P=[],n;while(e>=0&&nx[e]>=0){P.push(pt(e));n=nx[e];nx[e]=-1;e=n}
  if(P.length<4)continue;var A=0;for(i=0;i<P.length;i++){n=P[(i+1)%P.length];A+=P[i][0]*n[1]-n[0]*P[i][1]}
  if(abs(A)/2<(o.min||2))continue;out+=emit(P,o)}
 return out}
var QQ=5,TOL=1;
function emit(P,o){var n=P.length,i,k,Q;for(k=0;k<(o.sm==null?3:o.sm);k++){Q=[];for(i=0;i<n;i++){var a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];Q.push([(a[0]+2*b[0]+c[0])/4,(a[1]+2*b[1]+c[1])/4])}P=Q}
 var keep=new Uint8Array(n),h=n>>1,tol=(o.tol||.22)*TOL;keep[0]=keep[h]=1;
 function rdp(a,b){var st=[[a,b]];while(st.length){var s=st.pop(),A=P[s[0]],Bp=P[s[1]%n],dx=Bp[0]-A[0],dy=Bp[1]-A[1],l=sqrt(dx*dx+dy*dy),m=0,mi=-1;
  for(i=s[0]+1;i<s[1];i++){var p=P[i],d=l>1e-6?abs((p[0]-A[0])*dy-(p[1]-A[1])*dx)/l:sqrt((p[0]-A[0])*(p[0]-A[0])+(p[1]-A[1])*(p[1]-A[1]));if(d>m){m=d;mi=i}}
  if(m>tol){keep[mi]=1;st.push([s[0],mi],[mi,s[1]])}}}
 rdp(0,h);rdp(h,n);
 var x=0,y=0,r='',f=1,u,v,c;for(i=0;i<n;i++)if(keep[i]){u=Math.round(P[i][0]*QQ);v=Math.round(P[i][1]*QQ);if(f){r+='M'+u+' '+v+'l';f=0}else{if(u===x&&v===y)continue;c=u-x;r+=(r.slice(-1)==='l'||c<0?'':' ')+c;c=v-y;r+=(c<0?'':' ')+c}x=u;y=v}
 return r.slice(-1)==='l'?'':r+'z'}
/* spread a field a few cells past its own edge, so every tone runs under the neighbour */
function spread(F,M,W,H,n){var cur=[],i,q,k,nb=[1,-1,W,-W];for(k=0;k<n;k++){cur=[];for(q=W;q<W*H-W;q++)if(!M[q]){var s=0,c=0;for(i=0;i<4;i++)if(M[q+nb[i]]){s+=F[q+nb[i]];c++}if(c)cur.push(q,s/c)}for(i=0;i<cur.length;i+=2){F[cur[i]]=cur[i+1];M[cur[i]]=1}}}
function hex(c){return'#'+c.map(function(v){v=Math.round(cl(v,0,255));return(v<16?'0':'')+v.toString(16)}).join('')}
function rgb(h){return[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]}
function ramp(cs,n){var r=[],i,t,k;for(i=0;i<n;i++){t=i/(n-1)*(cs.length-1);k=min(cs.length-2,t|0);r.push(hex(mixv(rgb(cs[k]),rgb(cs[k+1]),t-k)))}return r}
/* paint: materials to stacked planes of tone */
function paint(R,mats,id,opt){var W=R.W,H=R.H,N=W*H,s='',q,k,sil=trace(R.s,W,H,R.xs,R.ys,0,{sm:2,min:6});
 s+='<clipPath id="'+id+'s"><path id="'+id+'S" d="'+sil+'"/></clipPath><g clip-path="url(#'+id+'s)"><use href="#'+id+'S" fill="#0a0807"/>';
 mats.forEach(function(m,mi){var F=new Float32Array(N).fill(-1),M=new Uint8Array(N),Q=new Float32Array(N),any=0;
  for(q=0;q<N;q++){var g=R.g[q];if(g&&R.m[q]===m){any=1;F[q]=R.v[q];M[q]=1;Q[q]=.5}else Q[q]=g?-.5:max(-3,R.s[q])}
  if(!any)return;
  var mp=trace(Q,W,H,R.xs,R.ys,0,{sm:3,min:3});spread(F,M,W,H,3);
  s+='<clipPath id="'+id+'m'+mi+'"><path id="'+id+'M'+mi+'" d="'+mp+'"/></clipPath><g clip-path="url(#'+id+'m'+mi+')"><use href="#'+id+'M'+mi+'" fill="'+m.cols[0]+'"/>';
  for(k=1;k<m.cols.length;k++){var d=trace(F,W,H,R.xs,R.ys,m.lv?m.lv[k-1]:.03+.92*k/m.cols.length,{sm:m.sm==null?3:m.sm,min:m.min||(QQ===5?4.2:2.2),tol:m.tol});if(d)s+='<path fill="'+m.cols[k]+'" d="'+d+'"/>'}
  s+=(m.over||'')+'</g>'});
 if(opt.rim){[[.28,.4],[.5,1]].forEach(function(l){var F=new Float32Array(N).fill(-1),M=new Uint8Array(N);for(q=0;q<N;q++)if(R.g[q]){F[q]=R.rim[q]*opt.rimk;M[q]=1}spread(F,M,W,H,2);
  var d=trace(F,W,H,R.xs,R.ys,l[0],{sm:3,min:QQ===5?9:2.5,tol:QQ===5?.38:.24});if(d)s+='<path fill="'+opt.rim+'" opacity="'+l[1]+'" d="'+d+'"/>'})}
 return s}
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
/* ---------- colour ---------- */
var SKIN=[['#2a1218','#6a3730','#b87a5e','#e6b592','#ffe3cb'],['#281118','#62332a','#a96b4d','#dba37e','#fcd7b8'],['#220f17','#542b23','#955b3d','#c78b63','#f2c198'],['#1d0c14','#43231d','#784729','#a87046','#dfab7a'],['#1a0a0c','#3d1c17','#6c3b23','#a06338','#e2a66c'],['#110609','#28110f','#4b281a','#794729','#c58a58']];
var HAIR=[['#050507','#101116','#1f222b','#3b404d','#6d7484'],['#080506','#1d120e','#3a2418','#634029','#9a6c47'],['#120a06','#3a2413','#6e4a28','#a67a48','#dcb47c'],['#140705','#3c150c','#712c17','#a84c28','#dc8550'],['#0e0f12','#2b2d33','#585c65','#8f949d','#d0d4da']];
var IRIS=[['#3f7fae','#8cc4e6'],['#3d6f97','#86b8d6'],['#4a6b4b','#93ad7c'],['#5b3a1e','#9a6a38'],['#4a2c18','#80522d'],['#3a2114','#6d4426']];
function draw(o,bust){QQ=bust?10:5;var heavy=!bust&&o.dojo>3&&o.vault>3;TOL=bust?1:heavy?2.5:2.15;
 var B=build(o,bust),lb=o.lab/5,sc=SKIN[o.skin].map(function(c,i){c=rgb(c);var g=c[0]*.42+c[1]*.38+c[2]*.2,k=.24*(1-lb);return hex(c.map(function(v,j){return mix(v,g*(j===0?1.02:j===1?.99:.96),k)*(i>2?mix(.93,1.02,lb):1)}))}),hc=HAIR[o.hairc],k=[0,.34,.88,1][o.beard],r5=function(a){return ramp(a,bust?9:heavy?7:8)};
 B.id=o.id;B.bust=bust;B.sk.cols=r5(sc);B.st.cols=ramp(['#07080b','#12151c','#232935','#475063'],5);
 function mx(t){return sc.map(function(c,i){return hex(mixv(rgb(c),rgb(hc[max(0,i-(t<.5?0:0))]),t))})}
 B.hr={name:'hair',cols:ramp(hc,bust?9:o.hair===4?5:7),sm:2,tol:.18,min:bust?0:o.hair===4?4:0};B.hs={name:'scalp',cols:r5(mx(o.hair===0?.66:o.hair===1?.9:.97).map(function(c){return o.hair===0?mixh(c,'#0a0608',.22):c})),sm:2};B.b2={cols:r5(mx(k*(o.beard===1?.5:.8))),sm:3};B.bd={name:'beard',cols:r5(mx(k)),sm:3};
 B.ink=hex(mixv(rgb(sc[0]),[8,4,8],.6));B.brow=o.hairc===4?'#3a3a40':hc[1];B.iris=IRIS[o.skin];
 B.sk.shade=function(v,nx,ny,nz,x,y,z,t,d){var h=max(0,-nx*.42-ny*.46+nz*.78);return v*(.97+.03*lb)+Math.pow(h,14)*.20*lb*d};
 B.sk.wrap.cols=ramp(['#1b1a20','#4b4850','#8f8a88','#cfc8bd','#f4ede0'],6);B.sk.wrap.shade=function(v,nx,ny,nz,x,y,z){return v*.92-.10*ss(.55,.95,sin((y*.95+x*.42)*1.25))};
 B.sk.top.cols=ramp(['#07080b','#131823','#252d3d','#435068','#74839c'],7);
 B.st.band.cols=ramp(['#08090c','#1a1e27','#343b49','#5d677c'],5);
 if(o.vault>3)B.st.cols=ramp(['#050608','#0e1117','#1c212b','#39414f'],5);if(o.vault>3){B.st.tol=.3;B.st.min=7};
 var GL=['#1f1206','#6b4517','#b8862f','#e9c06a','#fff3cf'];
 if(B.gold){B.gold.cols=ramp(GL,5);B.gold.min=1.4;B.gold.sm=1;B.gold.shade=function(v,nx,ny,nz){return cl(v*.75+.45*Math.pow(max(0,-nx*.45-ny*.55+nz*.70),6)+.25*max(0,nx*.8-ny*.3),0,1)};B.dial.cols=['#0a0d14','#161d2b','#2a3550'];B.dial.sm=1;B.dial.min=.5}
 if(B.coat){B.trim.cols=['#6b4517','#b8862f','#ebc673'];B.trim.sm=5;B.trim.tol=.34;B.trim.min=5;B.coat.cols=ramp(['#050508','#0d0e13','#191c25','#2d323f','#4b5365'],5);B.coat.tol=B.lin.tol=.32;B.coat.min=B.lin.min=12;B.lin.cols=ramp(o.vault>4?['#0b0706','#21140e','#46301a']:['#06060a','#141720','#2a303e'],4)}
 head(B,o);
 var hx=B.head.c[0],hy=B.head.c[1],win=bust?[hx-68,hy-78,hx+68,hy+70]:[4,4,396,566],step=bust?.7:1.65,fs=bust?.56:.8;
 var xs=axis(win[0],win[2],step,hx-36,hx+36,fs),ys=axis(win[1],win[3],step,hy-52,hy+46,fs);
 var R=render(B.S,xs,ys);light(R,{rw:bust?1.7:2.5});
 return{s:paint(R,[B.lin,B.coat,B.sk,B.sk.top,B.b2,B.bd,B.hs,B.st,B.st.band,B.sk.wrap,B.hr,B.trim,B.gold,B.dial].filter(Boolean),o.id,{rim:o.dojo>3?'#bfe4ff':'#ffd9a0',rimk:.24+.175*o.engine+(o.dojo>3?.15:0)})+chain(B,o,R)+face(B,o)+'</g>',R:R,hx:hx,hy:hy}}
function norm(o){o=o||{};var d={id:'c',forge:0,lab:0,vault:0,dojo:0,engine:0,skin:1,hair:1,hairc:1,beard:0,body:'m',still:false},r={},k;for(k in d)r[k]=o[k]==null?d[k]:o[k];['forge','lab','vault','dojo','engine','skin'].forEach(function(k){r[k]=cl(+r[k]||0,0,5)});r.dojo=Math.round(r.dojo);r.vault=Math.round(r.vault);r.skin=Math.round(r.skin);return r}
/* necklace: a hanging curve laid on the chest, hidden wherever a hand or collar passes in front */
function chain(B,o,R){if(o.vault<2)return'';var ch=B.ch,lx=lookup(R.xs,R.xs[0],R.xs[R.W-1]),ly=lookup(R.ys,R.ys[0],R.ys[R.H-1]),out='',gs=B.torso,h=o.vault>2;
 function run(drop,wd,w,dash,F){var seg=[],all=[],k,n=30;for(k=0;k<=n;k++){var t=k/n*2-1,x=t*wd,y=-60+drop*(1-Math.pow(abs(t),2.3)),p=at(ch,x,y,60),i,d;for(i=0;i<60;i++){d=field(gs,p[0],p[1],p[2]);if(d<.08||d>200)break;p=sub(p,mul(ch.Z,d*.8))}
   var c=lx[cl((p[0]-R.xs[0])*2|0,0,lx.length-1)],r=ly[cl((p[1]-R.ys[0])*2|0,0,ly.length-1)],zz=R.z[r*R.W+c];if(zz>p[2]+4||zz<-900||p[2]<ch.c[2]-6){if(seg.length>1)all.push(seg);seg=[]}else seg.push([p[0]*QQ|0,p[1]*QQ|0])}
  if(seg.length>1)all.push(seg);
  var d='',cid=B.id+'n'+drop;all.forEach(function(s){d+='M'+s.map(function(q){return q[0]+' '+q[1]}).join('L')});if(!d)return;out+='<defs><path id="'+cid+'" d="'+d+'"/></defs>';
  function st(c,w,op,da,off){out+='<use href="#'+cid+'" fill="none" stroke="'+c+'" stroke-width="'+(w*QQ).toFixed(1)+'" stroke-linejoin="round"'+(da?' stroke-dasharray="'+(da[0]*QQ)+' '+(da[1]*QQ)+'"':' stroke-linecap="round"')+(op?' opacity="'+op+'"':'')+(off?' transform="translate('+off[0]*QQ+' '+off[1]*QQ+')"':'')+'/>'}
  st('#14080a',w*1.25,.55,0,[.5,1]);st('#7a4f1a',w);st('#d9a94f',w*.72,0,[dash,dash*.42]);st('#fff0c4',w*.26,.95,[dash*.55,dash*.87],[-.25,-.35*w*.5])}
 if(h)run(o.vault>4?47:43,21.5+5*B.m,o.vault>4?3.5:2.9,2.1);else run(40,20.5+5*B.m,1.5,1.3);
 if(o.vault>4)run(66,20+5*B.m,1.5,1.3);
 return out}
/* ---------- aura: tongues of cold flame grown from the outline of the body ---------- */
function flame(o,R){if(o.dojo<4)return{b:'',f:''};var big=o.dojo>4,id=o.id,i,j,b='',f='',lx=R.xs,B=[],y,l,r,c,top=1e3,LF=[],RT=[];
 // outline of the figure, row by row
 for(j=0;j<R.H;j+=2){l=1e3;r=-1;for(i=0;i<R.W;i++)if(R.g[j*R.W+i]){if(l>999)l=lx[i];r=lx[i]}if(r>0){top=min(top,R.ys[j]);LF.push([l,R.ys[j]]);RT.push([r,R.ys[j]])}}
 function edge(side,y){var a=side<0?LF:RT,k,v=side<0?0:400;for(k=0;k<a.length;k++)if(a[k][1]>y-8&&a[k][1]<y+20)v=side<0?max(v,a[k][0]):min(v,a[k][0]);return cl(v,20,380)}
 function tongue(x,y,w,l,s,bend){ // S-curved lick with a fine tip
  function n(v){return Math.round(v)}var tx=x+bend+s*l*.10,ty=max(5,y-l);l=y-ty;
  return'M'+n(x-w)+' '+n(y)+'C'+n(x-w*1.15+s*w*.5)+' '+n(y-l*.34)+' '+n(x-w*.1+s*w*1.1+bend*.2)+' '+n(y-l*.50)+' '+n(tx)+' '+n(ty)+'C'+n(tx+s*w*.25+w*.25)+' '+n(y-l*.66)+' '+n(x+w*1.35+s*w*.2)+' '+n(y-l*.42)+' '+n(x+w)+' '+n(y)+'Q'+n(x)+' '+n(y+w*1.3)+' '+n(x-w)+' '+n(y)+'z'}
 var K=big?1:.62,Lr=[['#1a2f96',1.75,1.6,.6],['#2456d6',1.3,1.2,.66],['#58a8ff',.92,.82,.7],['#d2eeff',.6,.50,.85]];if(!big)Lr=Lr.slice(0,3);
 Lr.forEach(function(q,k){var G=['',''],n=0,side,t,x,w,l,s;
  for(side=-1;side<2;side+=2)for(j=0;j<9;j++){t=j/8;y=mix(548,top+62,t)+(rnd(j+k*11+side*3)-.5)*30;x=edge(side,y);x-=side*(k<2?5:9)*(1-t*.3);
   w=(15-5*t)*q[1]*(.8+.45*rnd(j*3+k+side));l=(62+72*t)*K*q[2]*(.65+.7*rnd(j*7+k*5+side*2));s=(rnd(j+k*4+side)>.5?1:-1);
   G[n++%2]+=tongue(x,y,w,l,s,side*(16-30*t)*q[2]*K*.8)}
  for(j=0;j<5;j++){t=(j-2)/2;x=mix((edge(-1,top+20)+edge(1,top+20))/2,200,.2)+t*19;y=top+34+abs(t)*20;w=13*q[1]*(.8+.4*rnd(j+k*9));l=(84-abs(t)*18)*K*q[2]*(.75+.5*rnd(j*5+k));G[n++%2]+=tongue(x,y,w,l,j%2?1:-1,-t*13)}
  G.forEach(function(d,z){b+='<g class="'+id+'f'+((k+z*2)%4)+'" opacity="'+q[3]+'"><path fill="'+q[0]+'" d="'+d+'"/></g>'})});
 var n=big?20:6;for(i=0;i<n;i++){var sd=i%2?1:-1;y=80+rnd(i+31)*400;var px=cl(edge(sd,y)+sd*(12+rnd(i+3)*46),12,388),e=1+rnd(i+77)*1.7,h=e*(2.2+rnd(i)*2.4);
  f+='<path class="'+id+'k" style="animation-delay:-'+(rnd(i+9)*3).toFixed(2)+'s" fill="'+(i%3?'#a9dcff':'#fff')+'" opacity=".85" d="M'+px.toFixed(1)+' '+(y-h).toFixed(1)+'l'+e.toFixed(1)+' '+h.toFixed(1)+' '+(-e).toFixed(1)+' '+(h*.7).toFixed(1)+' '+(-e).toFixed(1)+' '+(-h*.7).toFixed(1)+'z"/>'}
 return{b:b,f:f}}
function motion(o){if(o.still||o.dojo<4)return'';var c='.'+o.id,k,s='';for(k=0;k<4;k++)s+=c+'f'+k+'{transform-origin:200px 560px;animation:'+o.id+'a'+k%2+' '+[2.9,2.1,1.6,1.15][k]+'s ease-in-out infinite alternate}';
 return'<style>'+s+c+'k{animation:'+o.id+'u 3s linear infinite}@keyframes '+o.id+'a0{from{transform:scale(1,.97) skewX(-.6deg);opacity:.5}to{transform:scale(1.015,1.035) skewX(.7deg);opacity:.75}}@keyframes '+o.id+'a1{from{transform:scale(1.012,1.03) skewX(.8deg);opacity:.75}to{transform:scale(.99,.965) skewX(-.6deg);opacity:.5}}@keyframes '+o.id+'u{0%{transform:translateY(40px);opacity:0}25%{opacity:1}100%{transform:translateY(-90px);opacity:0}}@media(prefers-reduced-motion:reduce){'+[0,1,2,3].map(function(k){return c+'f'+k}).join()+','+c+'k{animation:none}}</style>'}
root.charSVG=function(o){o=norm(o);var d=draw(o),fl=flame(o,d.R),id=o.id,g='';
 function rg(n,c,op){return'<radialGradient id="'+id+n+'"><stop offset="0" stop-color="'+c+'" stop-opacity="'+op+'"/><stop offset=".55" stop-color="'+c+'" stop-opacity="'+op*.35+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>'}
 if(o.vault>4)g+=rg('v','#d08a26',.8);if(o.dojo>3)g+=rg('w','#2f6be0',o.dojo>4?.42:.28);
 return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">'+motion(o)+'<defs>'+g+'<linearGradient id="'+id+'d" x2="0" y2="1"><stop offset=".84" stop-color="#fff"/><stop offset=".965" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="'+id+'q" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="560"><rect width="400" height="560" fill="url(#'+id+'d)"/></mask></defs><g mask="url(#'+id+'q)">'
  +(o.vault>4?'<ellipse cx="200" cy="250" rx="215" ry="290" fill="url(#'+id+'v)"/>':'')+(o.dojo>3?'<ellipse cx="200" cy="300" rx="200" ry="290" fill="url(#'+id+'w)"/>':'')
  +fl.b+'<g transform="scale(.2)">'+d.s+'</g>'+fl.f+'</g></svg>'};
root.charBust=function(o){o=norm(o);var d=draw(o,1),z=200/(o.hair===6?132:118);
 return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g transform="translate(100 100) scale('+(z/10).toFixed(4)+') translate('+(-d.hx*10).toFixed(0)+' '+(-(d.hy+(o.hair===6?-7:3))*10).toFixed(0)+')">'+d.s+'</g></svg>'};
})(typeof window!=='undefined'?window:this);
