// A small path tracer: real light on real shapes, straight to see-through PNG pictures. No outside libraries.
#pragma once
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cstring>
#include <vector>
#include <string>
#include <thread>
#include <atomic>
#include <algorithm>
#include <functional>
#include <zlib.h>
struct V{float x=0,y=0,z=0;V(){}V(float a,float b,float c):x(a),y(b),z(c){}explicit V(float a):x(a),y(a),z(a){}float operator[](int i)const{return(&x)[i];}};
inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}inline V operator*(float s,V a){return a*s;}inline V operator/(V a,float s){return a*(1/s);}inline V operator-(V a){return{-a.x,-a.y,-a.z};}inline V&operator+=(V&a,V b){a=a+b;return a;}
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}inline float len(V a){return sqrtf(dot(a,a));}inline V norm(V a){float l=len(a);return l>0?a/l:a;}
inline V lerp(V a,V b,float t){return a+(b-a)*t;}inline float mixf(float a,float b,float t){return a+(b-a)*t;}inline float clampf(float a,float l,float h){return a<l?l:a>h?h:a;}inline float smooth(float a,float b,float x){float t=clampf((x-a)/(b-a),0,1);return t*t*(3-2*t);}
inline V vmin(V a,V b){return{fminf(a.x,b.x),fminf(a.y,b.y),fminf(a.z,b.z)};}inline V vmax(V a,V b){return{fmaxf(a.x,b.x),fmaxf(a.y,b.y),fmaxf(a.z,b.z)};}
// colours are given as the hex you'd pick on screen
inline float lin(float c){return c<=.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);}
inline V hex(int h){return{lin(((h>>16)&255)/255.f),lin(((h>>8)&255)/255.f),lin((h&255)/255.f)};}
struct Rng{uint32_t s;Rng(uint32_t a=1):s(a*2654435769u^0x9E3779B9u){if(!s)s=1;f();f();}uint32_t u(){s^=s<<13;s^=s>>17;s^=s<<5;return s;}float f(){return(u()>>8)*(1.f/16777216.f);}float r(float a,float b){return a+(b-a)*f();}};
inline float hash3(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777215.f;}
inline float noise(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);auto L=[&](int k){return mixf(mixf(hash3(x,y,z+k),hash3(x+1,y,z+k),a),mixf(hash3(x,y+1,z+k),hash3(x+1,y+1,z+k),a),b);};return mixf(L(0),L(1),c);}
inline float fbm(V p,int o=4){float s=0,a=.5f;for(int i=0;i<o;i++){s+=a*noise(p);p=p*2.03f+V(3.1f,1.7f,5.3f);a*=.5f;}return s;}
// what a surface is like: rough (0 mirror, 1 chalk), f0 how shiny head on, trans how much light passes through a leaf, emit its own light at night, metal
struct Mat{float rough=.8f,f0=.03f,trans=0,emit=0,metal=0;int part=0,paint=-1;};
struct Tri{V a,e1,e2;V col;uint16_t mat;int32_t sn;};
struct Node{V lo,hi;int32_t l,n;};
struct Scene{
 std::vector<Tri>t;std::vector<V>N;std::vector<Mat>M;std::vector<std::function<V(V)>>F;std::vector<Node>nd;std::vector<uint32_t>ix;
 int mat(Mat m){M.push_back(m);return M.size()-1;}
 void tri(V a,V b,V c,int m,V col){t.push_back({a,b-a,c-a,col,(uint16_t)m,-1});}
 void trin(V a,V b,V c,V na,V nb,V nc,int m,V col){t.push_back({a,b-a,c-a,col,(uint16_t)m,(int32_t)N.size()});N.push_back(na);N.push_back(nb);N.push_back(nc);}
 void quad(V a,V b,V c,V d,int m,V col){tri(a,b,c,m,col);tri(a,c,d,m,col);}
 void build(){int n=t.size();ix.resize(n);std::vector<V>c(n),lo(n),hi(n);for(int i=0;i<n;i++){ix[i]=i;V a=t[i].a,b=a+t[i].e1,d=a+t[i].e2;lo[i]=vmin(a,vmin(b,d));hi[i]=vmax(a,vmax(b,d));c[i]=(lo[i]+hi[i])*.5f;}nd.clear();nd.reserve(n*2+2);nd.push_back({});split(0,0,n,c,lo,hi);}
 void split(int id,int s,int e,std::vector<V>&c,std::vector<V>&lo,std::vector<V>&hi){V L(1e9f),H(-1e9f),cl(1e9f),ch(-1e9f);for(int i=s;i<e;i++){int k=ix[i];L=vmin(L,lo[k]);H=vmax(H,hi[k]);cl=vmin(cl,c[k]);ch=vmax(ch,c[k]);}
  nd[id].lo=L;nd[id].hi=H;int n=e-s;if(n<=3){nd[id].l=s;nd[id].n=n;return;}
  V x=ch-cl;int ax=x.x>x.y?(x.x>x.z?0:2):(x.y>x.z?1:2);const int B=16;float best=1e30f;int bb=-1;if(x[ax]>1e-7f){struct Bin{V l=V(1e9f),h=V(-1e9f);int n=0;}b[B];float k1=B*.9999f/x[ax];for(int i=s;i<e;i++){int k=ix[i],q=(c[k][ax]-cl[ax])*k1;b[q].n++;b[q].l=vmin(b[q].l,lo[k]);b[q].h=vmax(b[q].h,hi[k]);}
   auto A=[](V l,V h){V d=h-l;return d.x*d.y+d.y*d.z+d.z*d.x;};float ra[B];int rn[B];V l(1e9f),h(-1e9f);int m=0;for(int i=B-1;i>0;i--){l=vmin(l,b[i].l);h=vmax(h,b[i].h);m+=b[i].n;ra[i]=m?A(l,h):0;rn[i]=m;}l=V(1e9f);h=V(-1e9f);m=0;for(int i=0;i<B-1;i++){l=vmin(l,b[i].l);h=vmax(h,b[i].h);m+=b[i].n;if(!m||!rn[i+1])continue;float C=A(l,h)*m+ra[i+1]*rn[i+1];if(C<best){best=C;bb=i;}}
   if(bb>=0){auto it=std::partition(ix.begin()+s,ix.begin()+e,[&](uint32_t k){return(int)((c[k][ax]-cl[ax])*k1)<=bb;});int md=it-ix.begin();int li=nd.size();nd.push_back({});nd.push_back({});nd[id].l=li;nd[id].n=0;split(li,s,md,c,lo,hi);split(li+1,md,e,c,lo,hi);return;}}
  if(n<=12){nd[id].l=s;nd[id].n=n;return;}int md=(s+e)/2;int li=nd.size();nd.push_back({});nd.push_back({});nd[id].l=li;nd[id].n=0;split(li,s,md,c,lo,hi);split(li+1,md,e,c,lo,hi);}
 struct Hit{float t=1e9f,u=0,v=0;int id=-1;};
 bool trace(V o,V d,Hit&h,bool any)const{if(nd.empty()||t.empty())return false;V iv(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[128],sp=0;st[sp++]=0;bool hit=false;
  auto bx=[&](const Node&n){float a=(n.lo.x-o.x)*iv.x,b=(n.hi.x-o.x)*iv.x,c=(n.lo.y-o.y)*iv.y,e=(n.hi.y-o.y)*iv.y,f=(n.lo.z-o.z)*iv.z,g=(n.hi.z-o.z)*iv.z;float l=fmaxf(fmaxf(fminf(a,b),fminf(c,e)),fmaxf(fminf(f,g),0)),r=fminf(fminf(fmaxf(a,b),fmaxf(c,e)),fminf(fmaxf(f,g),h.t));return l<=r?l:1e30f;};
  if(bx(nd[0])>1e29f)return false;
  while(sp){const Node&n=nd[st[--sp]];if(n.n){for(int i=0;i<n.n;i++){const Tri&q=t[ix[n.l+i]];V p=cross(d,q.e2);float D=dot(q.e1,p);if(fabsf(D)<1e-12f)continue;float I=1/D;V s=o-q.a;float u=dot(s,p)*I;if(u<0||u>1)continue;V w=cross(s,q.e1);float v=dot(d,w)*I;if(v<0||u+v>1)continue;float T=dot(q.e2,w)*I;if(T>1e-4f&&T<h.t){h.t=T;h.u=u;h.v=v;h.id=ix[n.l+i];hit=true;if(any)return true;}}}
   else{float a=bx(nd[n.l]),b=bx(nd[n.l+1]);if(a<b){if(b<1e29f)st[sp++]=n.l+1;if(a<1e29f)st[sp++]=n.l;}else{if(a<1e29f)st[sp++]=n.l;if(b<1e29f)st[sp++]=n.l+1;}}}
  return hit;}
};
struct Light{V sun=norm(V(-.40f,.62f,.98f)),sunC=V(3.5f,3.0f,2.35f),skyT=V(.62f,.80f,1.10f),skyH=V(1.05f,1.02f,.98f),ground=hex(0x9fb77c);float soft=.035f,emit=0,exposure=.50f;
 void night(){sun=norm(V(-.35f,.5f,.95f));sunC=V(.30f,.38f,.62f);skyT=V(.10f,.14f,.27f);skyH=V(.17f,.19f,.32f);emit=1;soft=.06f;ground=hex(0x5d7a60);exposure=1.05f;}
 V sky(V d)const{float t=powf(clampf(d.z,0,1),.55f);return lerp(skyH,skyT,t);}};
inline void basis(V n,V&a,V&b){a=norm(fabsf(n.z)<.9f?cross(n,V(0,0,1)):cross(n,V(1,0,0)));b=cross(n,a);}
inline V cosv(V n,Rng&r){float a=6.2831853f*r.f(),q=r.f(),s=sqrtf(q);V t,b;basis(n,t,b);return norm(t*(cosf(a)*s)+b*(sinf(a)*s)+n*sqrtf(1-q));}
struct Image{int w,h;std::vector<float>p;Image(int a,int b):w(a),h(b),p(a*b*4,0.f){}};
struct Tracer{const Scene&S;Light L;bool plane=true;
 V sunDir(Rng&r)const{V a,b;basis(L.sun,a,b);float t=6.2831853f*r.f(),q=sqrtf(r.f())*L.soft;return norm(L.sun+a*(cosf(t)*q)+b*(sinf(t)*q));}
 bool blocked(V o,V d)const{Scene::Hit h;return S.trace(o,d,h,true);}
 V radiance(V o,V d,Rng&r,int dep,int*part=0,bool prim=false)const{V thr(1),out(0);for(int b=0;b<dep;b++){Scene::Hit h;bool hit=S.trace(o,d,h,false);float gt=1e9f;if(plane&&!(prim&&b==0)&&d.z<-1e-5f)gt=-o.z/d.z;if(gt<=1e-4f)gt=1e9f;
   if(!hit&&gt>1e8f){V e=L.sky(d);if(b==0)e=e*1.f;out+=thr*e;break;}
   V p,n,gn,col;Mat m;if(gt>1e-4f&&gt<h.t){p=o+d*gt;n=gn=V(0,0,1);col=L.ground;}
   else{const Tri&q=S.t[h.id];m=S.M[q.mat];p=o+d*h.t;gn=norm(cross(q.e1,q.e2));n=gn;if(q.sn>=0)n=norm(S.N[q.sn]*(1-h.u-h.v)+S.N[q.sn+1]*h.u+S.N[q.sn+2]*h.v);if(dot(gn,d)>0)gn=-gn;if(dot(n,gn)<0)n=-n;col=q.col;if(m.paint>=0)col=S.F[m.paint](p);if(b==0&&part)*part=m.part;}
   if(m.emit>0&&L.emit>0){V e=col*(m.emit*L.emit);if(b>0){float mx=fmaxf(e.x,fmaxf(e.y,e.z));if(mx>5)e=e*(5/mx);}out+=thr*e;if(b==0&&m.f0<.03f)break;}
   float c=clampf(-dot(n,d),0,1),F=m.f0+(1-m.f0)*powf(1-c,5)*(1-m.rough*.85f);if(m.metal>0)F=.85f*m.metal;
   if(r.f()<F){V a=d-n*(2*dot(n,d));V j=cosv(a,r);a=norm(lerp(a,j,m.rough*m.rough));if(dot(a,gn)<=0)a=norm(a-gn*(2*dot(a,gn)));if(m.metal>0)thr=thr*col;
     // a soft highlight from the sun on shiny things
     if(m.rough>.12f){V l=sunDir(r);float nl=dot(n,l);if(nl>0&&dot(gn,l)>0){V hv=norm(l-d);float al=m.rough*m.rough,a2=al*al,nh=dot(n,hv),q=nh*nh*(a2-1)+1;float D=a2/(3.14159f*q*q)*.25f;if(!blocked(p+gn*1e-3f,l))out+=thr*L.sunC*fminf(D*nl,4.f);}}
     o=p+gn*1e-3f;d=a;continue;}
   thr=thr*col;V l=sunDir(r);float nl=dot(n,l),gl=dot(gn,l);
   if(nl>0&&gl>0){if(!blocked(p+gn*1e-3f,l))out+=thr*L.sunC*(nl/1.f)*(m.trans>0?(1-m.trans*.5f):1);}else if(m.trans>0&&gl<0){if(!blocked(p-gn*1e-3f,l))out+=thr*L.sunC*(fabsf(nl)*m.trans);}
   if(m.trans>0&&r.f()<m.trans*.5f){n=-n;gn=-gn;}
   d=cosv(n,r);if(dot(d,gn)<=0)d=norm(d-gn*(2*dot(d,gn))+gn*1e-3f);o=p+gn*1e-3f;if(b>2){float q=fmaxf(thr.x,fmaxf(thr.y,thr.z));if(r.f()>q)break;thr=thr/fmaxf(q,.05f);}}
  return out;}
 // how much of the light on the grass this object takes away
 float shadow(V p,Rng&r)const{V n(0,0,1);p.z=1e-3f;float s=dot(n,L.sun)*(L.sunC.x+L.sunC.y+L.sunC.z),a=(L.skyT.x+L.skyT.y+L.skyT.z)*.9f;float g=0;if(!blocked(p,sunDir(r)))g+=s;if(!blocked(p,cosv(n,r)))g+=a;return 1-g/(s+a);}
};
inline V tone(V c,float e){auto f=[&](float x){x*=e;x=(x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f);x=clampf(x,0,1);return x<=.0031308f?12.92f*x:1.055f*powf(x,1/2.4f)-.055f;};V o(f(c.x),f(c.y),f(c.z));float l=o.x*.3f+o.y*.59f+o.z*.11f;return V(clampf(l+(o.x-l)*1.06f,0,1),clampf(l+(o.y-l)*1.06f,0,1),clampf(l+(o.z-l)*1.06f,0,1));}
inline void png(const std::string&f,int w,int h,const std::vector<uint8_t>&px){std::vector<uint8_t>raw;raw.reserve((w*4+1)*h);for(int y=0;y<h;y++){raw.push_back(0);raw.insert(raw.end(),px.begin()+y*w*4,px.begin()+(y+1)*w*4);}uLongf n=compressBound(raw.size());std::vector<uint8_t>z(n);compress2(z.data(),&n,raw.data(),raw.size(),6);FILE*o=fopen(f.c_str(),"wb");auto u=[](uint8_t*b,uint32_t v){b[0]=v>>24;b[1]=v>>16;b[2]=v>>8;b[3]=v;};uint8_t sig[]={137,80,78,71,13,10,26,10};fwrite(sig,1,8,o);auto ch=[&](const char*t,const uint8_t*d,uint32_t l){uint8_t b[4];u(b,l);fwrite(b,1,4,o);uLong c=crc32(0,(const Bytef*)t,4);if(l)c=crc32(c,d,l);fwrite(t,1,4,o);if(l)fwrite(d,1,l,o);u(b,c);fwrite(b,1,4,o);};uint8_t H[13];u(H,w);u(H+4,h);H[8]=8;H[9]=6;H[10]=H[11]=H[12]=0;ch("IHDR",H,13);ch("IDAT",z.data(),n);ch("IEND",0,0);fclose(o);}
// The app's map view: x runs down-right, y down-left, z up. PX is picture pixels for one unit on that map
const V CAM=norm(V(1,1,1)),RT=norm(V(1,-1,0)),UP=norm(V(-1,-1,2));
struct View{V cam=CAM,rt=RT,up=UP,at;float scale;/*pixels per world unit*/float x0,y0;int w,h;};
inline View mapView(const Scene&S,float PX,float pad=.25f,bool shadowRoom=true,Light L=Light()){View v;v.scale=PX/.81649658f;float a=1e9f,b=-1e9f,c=1e9f,d=-1e9f;auto add=[&](V p){float x=dot(p,v.rt),y=dot(p,v.up);a=fminf(a,x);b=fmaxf(b,x);c=fminf(c,y);d=fmaxf(d,y);};for(auto&t:S.t)for(int k=0;k<3;k++){V p=k==0?t.a:k==1?t.a+t.e1:t.a+t.e2;add(p);if(shadowRoom){V q=p-L.sun*(p.z/L.sun.z);q.z=0;add(q);}}v.x0=a-pad;v.y0=d+pad;v.w=ceilf((b-a+2*pad)*v.scale);v.h=ceilf((d-c+2*pad)*v.scale);v.at=V(0);return v;}
struct RenderOpt{int spp=128;bool ground=true;bool parts=false;int depth=5;};
// writes f.png and prints its name, size and where the map's origin sits inside it
inline void render(const Scene&S,const View&v,Light L,const std::string&f,RenderOpt R=RenderOpt()){Tracer T{S,L,R.ground};int w=v.w,h=v.h;std::vector<uint8_t>px(w*h*4);std::vector<uint8_t>pm(R.parts?w*h*4:0);std::atomic<int>row{0};int nt=std::max(1u,std::thread::hardware_concurrency());std::vector<std::thread>th;
 for(int k=0;k<nt;k++)th.emplace_back([&]{for(int y;(y=row++)<h;)for(int x=0;x<w;x++){Rng r(y*7919+x*104729+17);V c(0);float a=0,sh=0;float pc[5]={0};
   auto smp=[&](int n){for(int s=0;s<n;s++){float jx=r.f()+r.f()-1+.5f,jy=r.f()+r.f()-1+.5f;V o=v.at+v.rt*(v.x0+(x+jx)/v.scale)+v.up*(v.y0-(y+jy)/v.scale)+v.cam*200.f;V d=-v.cam;Scene::Hit H;if(S.trace(o,d,H,false)){int p=0;V q=T.radiance(o,d,r,R.depth,&p,true);float m=fmaxf(q.x,fmaxf(q.y,q.z));if(m>12)q=q*(12/m);c+=q;a++;if(p<5)pc[p]++;}else if(R.ground){float t=-o.z/d.z;V p=o+d*t;sh+=T.shadow(p,r);}}};
   smp(12);if(a==0&&sh==0){smp(12);if(a==0&&sh==0)continue;smp(R.spp/2-24);}else smp(a>0?R.spp-12:R.spp-12);
   float n=a==0&&sh==0?1:0;n=0;(void)n;float N=R.spp;V o;float al=a/N;if(a>0)o=tone(c/a,L.exposure);float s=clampf(sh/N,0,1)*(L.emit>0?.62f:.52f);V sc=L.emit>0?V(.05f,.07f,.16f):V(.14f,.17f,.22f);float A=al+s*1.f;if(A>1)A=1;V F=(o*al+sc*s)/fmaxf(al+s,1e-4f);uint8_t*q=&px[(y*w+x)*4];float dt=(r.f()-.5f)/255;q[0]=clampf(F.x+dt,0,1)*255+.5f;q[1]=clampf(F.y+dt,0,1)*255+.5f;q[2]=clampf(F.z+dt,0,1)*255+.5f;q[3]=A*255+.5f;
   if(R.parts&&a>0){uint8_t*m=&pm[(y*w+x)*4];m[0]=pc[1]/a*255;m[1]=pc[2]/a*255;m[2]=pc[3]/a*255;m[3]=255;}}});
 for(auto&t:th)t.join();png(f+".png",w,h,px);if(R.parts)png(f+".mask.png",w,h,pm);printf("%s %d %d %.1f %.1f %zu\n",f.c_str(),w,h,-v.x0*v.scale,v.y0*v.scale,S.t.size());fflush(stdout);}
