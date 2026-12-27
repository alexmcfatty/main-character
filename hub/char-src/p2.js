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
