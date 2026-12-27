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
