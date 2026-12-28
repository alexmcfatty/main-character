// The showground: tents, bunting, the judging table, hay bales, ribbons and the wall they hang on.
// It has its own camera (real perspective, soft focus behind the table) and its own lamps for the night pictures
#pragma once
#include "people.h"
namespace SS{
struct Lamp{V p;float r;V c;};
struct Cam{V c;float f,ww,cy;int w,h;float ap;};// c eye, f focus distance, ww world width at focus, cy world height of the middle of the picture at focus, ap lens size
struct Set{Kit&K;Light L;std::vector<Lamp>lamps;bool sky=true,back=false;float backY=0,haze=0;V hz;V sk0,sk1;
 V lampAt(V p,V n,float tr,Rng&r)const{if(lamps.empty())return V(0);int k=lamps.size();const Lamp&l=lamps[(int)(r.f()*k)%k];V j(r.r(-1,1),r.r(-1,1),r.r(-1,1));V d=l.p+j*l.r-p;float q=dot(d,d);d=d/sqrtf(q);float c=dot(n,d);float g=c>0?c:-c*tr;if(g<=0)return V(0);Scene::Hit h;h.t=sqrtf(q)-l.r*1.9f-.02f;if(h.t<=0)return V(0);if(K.S.trace(p+n*(c>0?2e-3f:-2e-3f),d,h,true))return V(0);return l.c*(g*k/fmaxf(q,.06f));}
 V sun(Rng&r)const{V a,b;basis(L.sun,a,b);float t=6.2831853f*r.f(),q=sqrtf(r.f())*L.soft;return norm(L.sun+a*(cosf(t)*q)+b*(sinf(t)*q));}
 bool blocked(V o,V d)const{Scene::Hit h;return K.S.trace(o,d,h,true);}
 V rad(V o,V d,Rng&r,int dep)const{V thr(1),out(0);for(int b=0;b<dep;b++){Scene::Hit h;if(!K.S.trace(o,d,h,false)){out+=thr*L.sky(d);break;}
   const Tri&q=K.S.t[h.id];Mat m=K.S.M[q.mat];V p=o+d*h.t,gn=norm(cross(q.e1,q.e2)),n=gn;if(q.sn>=0)n=norm(K.S.N[q.sn]*(1-h.u-h.v)+K.S.N[q.sn+1]*h.u+K.S.N[q.sn+2]*h.v);if(dot(gn,d)>0)gn=-gn;if(dot(n,gn)<0)n=-n;V col=q.col;if(m.paint>=0)col=K.S.F[m.paint](p);
   if(m.emit>0&&L.emit>0){if(b==0||lamps.empty())out+=thr*col*(m.emit*L.emit);break;}
   float c=clampf(-dot(n,d),0,1),F=m.f0+(1-m.f0)*powf(1-c,5)*(1-m.rough*.85f);if(m.metal>0)F=.85f*m.metal;
   if(r.f()<F){V a=d-n*(2*dot(n,d));V j=cosv(a,r);a=norm(lerp(a,j,m.rough*m.rough));if(dot(a,gn)<=0)a=norm(a-gn*(2*dot(a,gn)));if(m.metal>0)thr=thr*col;if(m.rough>.12f){V l=sun(r);float nl=dot(n,l);if(nl>0&&dot(gn,l)>0){V hv=norm(l-d);float al=m.rough*m.rough,a2=al*al,nh=dot(n,hv),z=nh*nh*(a2-1)+1;float D=a2/(3.14159f*z*z)*.25f;if(!blocked(p+gn*1e-3f,l))out+=thr*L.sunC*fminf(D*nl,4.f);}}o=p+gn*1e-3f;d=a;continue;}
   thr=thr*col;V l=sun(r);float nl=dot(n,l),gl=dot(gn,l);if(nl>0&&gl>0){if(!blocked(p+gn*1e-3f,l))out+=thr*L.sunC*(nl*(1-m.trans*.5f));}else if(m.trans>0&&gl<0){if(!blocked(p-gn*1e-3f,l))out+=thr*L.sunC*(fabsf(nl)*m.trans);}
   out+=thr*lampAt(p,n,m.trans,r);
   if(m.trans>0&&r.f()<m.trans*.5f){n=-n;gn=-gn;}
   d=cosv(n,r);if(dot(d,gn)<=0)d=norm(d-gn*(2*dot(d,gn))+gn*1e-3f);o=p+gn*1e-3f;if(b>2){float q=fmaxf(thr.x,fmaxf(thr.y,thr.z));if(r.f()>q)break;thr=thr/fmaxf(q,.05f);}}
  return out;}
 // the sky you see, softer and deeper than the light that comes from it
 V seen(V d)const{float t=powf(clampf(d.z*2.1f+.02f,0,1),.75f);V c=lerp(sk0,sk1,t);float k=fbm(V(d.x*5.5f,d.z*13,3.3f),5);float a=smooth(.46f,.74f,k)*smooth(0,.1f,d.z);return lerp(c,c*1.0f+(L.emit>0?V(.05f,.06f,.1f):V(.75f,.72f,.7f)),a*.75f);}
 void shoot(const std::string&f,Cam C,int spp,int dep=6){K.S.build();int w=C.w,h=C.h;std::vector<uint8_t>px(w*h*4);std::vector<float>B(w*h*4);std::atomic<int>row{0};std::vector<std::thread>th;float s=C.ww/w;
  for(int k=0;k<8;k++)th.emplace_back([&]{for(int y;(y=row++)<h;)for(int x=0;x<w;x++){Rng r(y*7919+x*104729+17);r.f();V c(0);float a=0,sh=0;for(int i=0;i<spp;i++){float X=(x+r.f()+r.f()-.5f-w*.5f)*s,Z=C.cy-(y+r.f()+r.f()-.5f-h*.5f)*s;V F(C.c.x+X,C.c.y-C.f,Z);float t=6.2831853f*r.f(),q=sqrtf(r.f())*C.ap;V o=C.c+V(cosf(t)*q,0,sinf(t)*q),d=norm(F-o);Scene::Hit H;
     if(K.S.trace(o,d,H,false)){V v=rad(o,d,r,dep);float m=fmaxf(v.x,fmaxf(v.y,v.z));if(m>7)v=v*(7/m);if(haze>0)v=lerp(v,hz,1-expf(-fmaxf(0,H.t-9)/haze));c+=v;a++;}
     else if(sky){c+=seen(d);a++;}
     else if(back){float t=(backY-o.y)/d.y;V p=o+d*t;V n(0,1,0);float g=0,S=dot(n,L.sun)*3.2f,A=2.4f;if(!blocked(p+n*1e-3f,sun(r)))g+=S;if(!blocked(p+n*1e-3f,cosv(n,r)))g+=A;sh+=1-g/(S+A);}}
    float*b=&B[(y*w+x)*4];V o=a>0?c/a:V(0);b[0]=o.x;b[1]=o.y;b[2]=o.z;b[3]=a/spp;px[(y*w+x)*4+3]=clampf(sh/spp,0,1)*255;}});
  for(auto&t:th)t.join();
  // calm the speckle a little, only between pixels that already nearly match
  std::vector<float>D=B;if(sky)for(int y=0;y<h;y++)for(int x=0;x<w;x++){float*b=&B[(y*w+x)*4];V c0(b[0],b[1],b[2]),t0(0);float W=0;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h)continue;float*q=&B[(Y*w+X)*4];V c1(q[0],q[1],q[2]);float l0=dot(c0,V(.3f,.6f,.1f))+.05f,l1=dot(c1,V(.3f,.6f,.1f))+.05f,e=logf(l0/l1)*(L.emit>0?3.2f:7.f);float g=expf(-(i*i+j*j)*.35f-e*e);t0+=c1*g;W+=g;}t0=t0/W;float*o=&D[(y*w+x)*4];o[0]=t0.x;o[1]=t0.y;o[2]=t0.z;}
  for(int i=0;i<w*h;i++){float*b=&D[i*4];uint8_t*q=&px[i*4];float al=b[3],s=clampf((q[3]/255.f-.10f)/.9f,0,1)*.5f*(1-al)*(sky?1:smooth(0,w*.10f,i%w)*smooth(0,w*.10f,w-1-i%w)*smooth(0,w*.08f,i/w)*smooth(0,w*.08f,h-1-i/w));V o=tone(V(b[0],b[1],b[2]),L.exposure);float A=fminf(1,al+s);V F=(o*al+V(.16f,.08f,.07f)*s)/fmaxf(A,1e-4f);q[0]=clampf(F.x,0,1)*255+.5f;q[1]=clampf(F.y,0,1)*255+.5f;q[2]=clampf(F.z,0,1)*255+.5f;q[3]=A*255+.5f;}
  png(f+".png",w,h,px);printf("%s %d %d %.1f %.1f %zu\n",f.c_str(),w,h,w*.5f,h*.5f+C.cy/s,K.S.t.size());fflush(stdout);}
};
// ---------- cloth: a surface given by a function of (u,v), with smooth normals
inline void surf(Kit&K,int nu,int nv,std::function<V(float,float)>f,int m,std::function<V(float,float)>col){auto N=[&](float u,float v){float e=1e-3f;return norm(cross(f(u+e,v)-f(u-e,v),f(u,v+e)-f(u,v-e)));};std::vector<V>p((nu+1)*(nv+1)),n(p.size());for(int j=0;j<=nv;j++)for(int i=0;i<=nu;i++){float u=(float)i/nu,v=(float)j/nv;p[j*(nu+1)+i]=f(u,v);n[j*(nu+1)+i]=N(u,v);}for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){int a=j*(nu+1)+i,b=a+1,d=a+nu+1,c=d+1;V k=col((i+.5f)/nu,(j+.5f)/nv);K.S.trin(p[a],p[b],p[c],n[a],n[b],n[c],m,k);K.S.trin(p[a],p[c],p[d],n[a],n[c],n[d],m,k);}}
struct Fair{Kit&K;Things&T;Set&Z;int CANVAS,SATIN,LIN,BULB;
 struct Pal{V cloth,trim,stripe;V flag[5];};Pal P;int tier;
 Fair(Kit&k,Things&t,Set&z,int ti):K(k),T(t),Z(z),tier(ti){CANVAS=K.S.mat({.95f,.02f,.42f});SATIN=K.S.mat({.42f,.06f,0,0,.38f});LIN=K.S.mat({.95f,.02f,.12f});BULB=K.S.mat({.3f,.04f,0,6.f});
  Pal A[4]={{hex(0xfbf4ea),hex(0xb8566d),hex(0xc96f80),{hex(0xc9607a),hex(0xf6ead8),hex(0x8fae8b),hex(0xe3b35c),hex(0x7fa3b4)}},
   {hex(0x8ba685),hex(0x6d8f6a),hex(0x86a883),{hex(0x7f9f78),hex(0xf8eede),hex(0xdd8f76),hex(0xe8c06c),hex(0xb7566c)}},
   {hex(0x3b5678),hex(0x3f5f86),hex(0x5c7ea6),{hex(0x486a95),hex(0xf8f0e2),hex(0xd9a441),hex(0xb9506a),hex(0xa9c3cf)}},
   {hex(0x43214c),hex(0xc99a42),hex(0x5f3569),{hex(0x56306a),hex(0xd9ab4c),hex(0xf8efdf),hex(0x934468),hex(0xd9ab4c)}}};P=A[ti];}
 float rr(float a,float b){return K.R.r(a,b);}
 void shift(V o,std::function<void()>f){size_t n=K.S.t.size();f();for(;n<K.S.t.size();n++)K.S.t[n].a=K.S.t[n].a+o;}
 // a peaked marquee: roof that sweeps up to a point, striped skirt with scallops, posts and guy ropes
 void tent(V o,float w,float eave,float peak,bool lamp=true,float d=0){if(d<=0)d=w;V cw=hex(0xfdf6ea);auto roof=[&](float u,float v){float a=u*2-1,b=v*2-1,m=fmaxf(fabsf(a),fabsf(b)),s=fmaxf(0,1-m);return o+V(a*w/2,-b*d/2,eave+(peak-eave)*(powf(s,1.55f)*.72f+s*.28f)-.05f*sinf(3.14159f*clampf(s*3,0,1)));};
  surf(K,48,48,roof,CANVAS,[&](float u,float v){float a=u*2-1,b=v*2-1;float g=fabsf(a)>fabsf(b)?b/fmaxf(fabsf(a),.02f):a/fmaxf(fabsf(b),.02f);return tier>0&&((int)floorf((g+1)*4.5f))%2?lerp(cw,P.stripe,tier==3?.95f:.75f):cw;});
  auto skirt=[&](V a,V b){V e=b-a;float Le=len(e);int n=roundf(Le/.42f);V nn=norm(cross(e,V(0,0,1)));for(int i=0;i<n;i++)surf(K,8,5,[=](float u,float v){float q=(i+u)/n,hh=.30f+.16f*sinf(3.14159f*clampf(u,0,1));return a+e*q+V(0,0,-hh*v)+nn*(.03f*sinf(q*Le*7)*v);},CANVAS,[&](float,float v){return v>.8f?P.trim:i%2?P.stripe:cw;});};
  V A=o+V(-w/2,d/2,eave),B=o+V(w/2,d/2,eave),C=o+V(w/2,-d/2,eave),D=o+V(-w/2,-d/2,eave);skirt(A,B);skirt(B,C);skirt(D,A);
  for(V p:{A,B,C,D})K.cyl(V(p.x,p.y,0),p,.045f,.04f,8,K.PAINT,hex(0xf2e6d2));
  // back and side walls, gathered cloth
  surf(K,60,2,[&](float u,float v){return D+(C-D)*u+V(0,.04f*sinf(u*70),-(eave)*v);},CANVAS,[&](float,float){return cw*.95f;});surf(K,40,2,[&](float u,float v){return D+(A-D)*u+V(.04f*sinf(u*60),0,-eave*v);},CANVAS,[&](float,float){return cw*.95f;});surf(K,40,2,[&](float u,float v){return C+(B-C)*u+V(.04f*sinf(u*60),0,-eave*v);},CANVAS,[&](float,float){return cw*.95f;});
  // tied back curtains at the front corners
  for(int s=-1;s<=1;s+=2)surf(K,14,14,[&](float u,float v){float q=fabsf(v-.62f),wd=.18f+.55f*smooth(0,.6f,q)*(v<.62f?1:.5f);return o+V(s*(w/2-.05f-u*wd),d/2-.06f+.05f*sinf(u*18),eave*(1-v));},CANVAS,[&](float,float){return cw;});
  V top=o+V(0,0,peak);K.cyl(top,top+V(0,0,.5f),.03f,.02f,7,K.PAINT,hex(0xf2e6d2));K.ball(top+V(0,0,.02f),V(.08f),K.METAL,hex(0xe0b768),8);V f=top+V(0,0,.48f);surf(K,10,4,[&](float u,float v){return f+V(u*.62f,.06f*sinf(u*7),-.02f-v*(.3f)*(1-u*.85f)-.05f*u);},CANVAS,[&](float,float){return P.flag[0];});
  K.beam(A+V(0,0,-.1f),V(A.x-1.1f,A.y+.5f,0),.015f,.015f,K.CLOTH,hex(0xe8dcc6));K.beam(B+V(0,0,-.1f),V(B.x+1.1f,B.y+.5f,0),.015f,.015f,K.CLOTH,hex(0xe8dcc6));
  if(lamp&&K.night){Z.lamps.push_back({o+V(0,.2f,eave-.15f),.16f,hex(0xffc27a)*(6.f*w/4)});K.ball(o+V(0,.2f,eave-.15f),V(.12f),BULB,hex(0xffd9a0),8);}
  // a table of show things inside
  K.box(o.x-w*.36f,o.y-d*.32f,0,w*.72f,.7f,.8f,K.CLOTH,hex(0xf7efe2),.02f);V fr[]={hex(0xd2412f),hex(0xf0a030),hex(0x86a84e),hex(0xe58498),hex(0xfff0dc)};for(int i=0;i<9;i++){V p(o.x-w*.32f+i*w*.08f,o.y-d*.25f+rr(-.05f,.12f),.8f);if(i%3==0)K.foliage({{p+V(0,0,.28f),.2f}},120,.08f,hex(0x5b8a4a),fr[(i+3)%5],1);else for(int j=0;j<6;j++)K.ball(p+V(rr(-.14f,.14f),rr(-.1f,.1f),.09f+(j>3?.12f:0)),V(.09f),K.FRUIT,fr[i%5],7);}}
 // flags on a sagging line
 void bunting(V a,V b,float sag,float s=.27f){float Le=len(b-a);int n=roundf(Le/(s*1.12f));auto q=[&](float t){return a+(b-a)*t+V(0,0,-sag*4*t*(1-t));};for(int i=0;i<n*2;i++)K.beam(q(i/(2.f*n)),q((i+1)/(2.f*n)),.016f,.016f,K.CLOTH,hex(0xf4ead8),V(0,1,0),0);
  for(int i=0;i<n;i++){float t0=(i+.1f)/n,t1=(i+.9f)/n;V p=q(t0),r=q(t1),c=P.flag[(i*2+(int)(a.z*3))%5];float sw=rr(-.12f,.12f),cu=rr(.02f,.05f);surf(K,8,8,[=](float u,float v){float k=1-v;V m=lerp(p,r,.5f),e=lerp(p,r,u);V z=m+(e-m)*k+V(0,0,-s*1.28f*v);z.y+=sw*v+cu*sinf(u*3.14f)*k;return z;},CANVAS,[=](float,float v){return v<.13f?hex(0xfbf3e4):c;});}}
 void festoon(V a,V b,float sag,int n){auto q=[&](float t){return a+(b-a)*t+V(0,0,-sag*4*t*(1-t));};for(int i=0;i<24;i++)K.beam(q(i/24.f),q((i+1)/24.f),.014f,.014f,K.RUBBER,hex(0x4a3f3a),V(0,1,0),0);for(int i=0;i<n;i++){V p=q((i+.5f)/n)+V(0,0,-.09f);K.cyl(p+V(0,0,.03f),p+V(0,0,.09f),.022f,.018f,7,K.METAL,hex(0x5b4a3a));K.ball(p,V(.045f,.045f,.055f),BULB,K.night?hex(0xffd08a):hex(0xfff3da),8);if(K.night)Z.lamps.push_back({p+V(0,0,0),.05f,hex(0xffbf74)*.95f});}}
 // the bale: a packed block with loose straw all over it
 void bale(V o,float yaw,V s=V(1.05f,.52f,.48f)){float c=cosf(yaw),n=sinf(yaw);V X(c,n,0),Y(-n,c,0);V b=hex(0xc79a45);K.obox(o+V(0,0,s.z/2),X*(s.x/2),Y*(s.y/2),V(0,0,s.z/2),K.SOIL,b*.8f,.05f);for(int i=0;i<7200;i++){int f=K.R.u()%3;float a=rr(-.5f,.5f),d=rr(-.5f,.5f);V p,t;if(f==0){p=X*(a*s.x)+Y*(d*s.y)+V(0,0,s.z);t=X*rr(-1,1)+Y*rr(-1,1);}else if(f==1){p=X*(a*s.x)+Y*(s.y/2)+V(0,0,(d+.5f)*s.z);t=X*rr(-1,1)+V(0,0,rr(-.35f,.35f));}else{float g=K.R.f()<.5f?-1:1;p=X*(g*s.x/2)+Y*(a*s.y)+V(0,0,(d+.5f)*s.z);t=Y*rr(-1,1)+V(0,0,rr(-1,1));}t=norm(t+V(rr(-.2f,.2f),rr(-.2f,.2f),rr(-.2f,.2f)))*rr(.04f,.11f);V k=lerp(hex(0xcf9f48),hex(0xf2d894),K.R.f());if(K.R.f()<.15f)k=k*.7f;K.cyl(o+p-t,o+p+t,.0055f,.0045f,4,K.CLOTH,k,false);}
  for(float u:{-.27f,.27f}){V q=X*(u*s.x);float e=.008f;V A=o+q+Y*(s.y/2+e)+V(0,0,0),B=A+V(0,0,s.z+e),C=B-Y*(s.y+2*e);K.beam(A,B,.018f,.012f,K.CLOTH,hex(0xb5563f),X,0);K.beam(B,C,.018f,.012f,K.CLOTH,hex(0xb5563f),X,0);}}
 // the judging table: a long cloth with real folds, a hem and a runner
 void table(float w,float d,float h){V c=P.cloth,t=P.trim;bool gh=tier==0;auto fold=[&](float x){return .5f+.32f*sinf(x*9.1f+1.2f*sinf(x*2.3f))+.18f*sinf(x*21.f+2*sinf(x*3.1f));};auto tint=[&](float x,float z){if(!gh)return c;return c;};(void)tint;
  auto wr=[&](float x,float y){return .006f*noise(V(x*5,y*5,1))+.004f*noise(V(x*13,y*11,4));};
  auto check=[&](float a,float b){if(!gh)return c;int i=(int)floorf(a/.075f+100)&1,j=(int)floorf(b/.075f+100)&1;V r=hex(0xcf6f80);return i&&j?r:i||j?lerp(c,r,.42f):c;};
  surf(K,520,110,[&](float u,float v){float x=(u-.5f)*w,y=-d/2+v*d;return V(x,y,h+wr(x,y));},LIN,[&](float u,float v){return check((u-.5f)*w,v*d);});
  // over the edge and down
  int hem=520;auto front=[&](float u,float v){float x=(u-.5f)*w;float r=.045f;if(v<.06f){float a=v/.06f*1.5708f;return V(x,d/2+sinf(a)*r,h-r+cosf(a)*r+wr(x,d/2)*(1-v/.06f));}float q=(v-.06f)/.94f,f=fold(x)*smooth(0,.45f,q);return V(x+.02f*sinf(x*18)*q,d/2+r+f*.11f+q*.03f,h-r-q*(h-r-.03f));};
  surf(K,hem,70,front,LIN,[&](float u,float v){float q=(v-.06f)/.94f;if(!gh&&((q>.80f&&q<.83f)||(q>.86f&&q<.93f)))return tier==3?t:hex(0xfaf1e0);if(tier==3&&q>.93f)return hex(0xd9ab4c);return check((u-.5f)*w,d+v*h);});
  // a short white overcloth with a scalloped edge on the plain ones, so the front never looks like a bedsheet
  V o=tier==3?hex(0xfaf1df):hex(0xfffaf1);if(gh)o=hex(0xfffaf1);float sc=.34f;int n=w/sc;float ww=n*sc;surf(K,560,40,[&](float u,float v){float x=(u-.5f)*ww,y=-d/2+v*d;return V(x,y,h+.007f+wr(x,y));},LIN,[&](float,float){return o;});
  surf(K,900,24,[&](float u,float v){float x=(u-.5f)*ww,m=fabsf(sinf(3.14159f*(x/sc+.5f*(n%2))));float L=.10f+.11f*sqrtf(m+.02f),r=.052f;float s=v*(L+.08f);if(s<.08f){float a=s/.08f*1.5708f;return V(x,d/2-.004f+sinf(a)*r,h+.007f-r+cosf(a)*r+wr(x,d/2)*(1-s/.08f));}float q=s-.08f;return V(x,d/2+r+.004f+fold(x)*.11f*smooth(0,.38f,q)+.006f,h-.045f-q);},LIN,[&](float,float v){return v>.86f?t:v>.78f&&v<.815f?t:o;});}
 void tub(V p,float s,int kind){V tin=hex(0xc9d0cf);K.lathe(p,{{0,.01f},{.15f*s,.01f},{.155f*s,.03f*s},{.2f*s,.36f*s},{.215f*s,.37f*s},{.215f*s,.39f*s},{.19f*s,.39f*s},{.18f*s,.3f*s},{0,.3f*s}},K.TIN,tin,28);V fl[]={hex(0xf1a5b0),hex(0xfff3e6),hex(0xe8b2d4),hex(0xf3c56a),hex(0xc85d78)};for(int i=0;i<34;i++){float a=i*2.4f,r=.20f*s*sqrtf(i/34.f);V b=p+V(cosf(a)*r*.6f,sinf(a)*r*.6f,.34f*s),d=norm(V(cosf(a)*r*2.6f,sinf(a)*r*2.6f,s*.6f)),q=b+d*(s*rr(.26f,.42f));K.cyl(b,q,.006f*s,.005f*s,4,K.LEAF,hex(0x5f8a45),false);V c=fl[(i+kind)%5];float R=s*rr(.05f,.075f);for(int k=0;k<3;k++)for(int j=0;j<9;j++){float g=j*.698f+k*.4f,t=.25f+.33f*k;V A,B;basis(d,A,B);V e=norm((A*cosf(g)+B*sinf(g))*sinf(t*1.7f)+d*cosf(t*1.7f));K.leaf(q+e*R*.8f,norm(e+d*.6f),R*1.1f,c*(.85f+.1f*k),K.CLOTH);}for(int j=0;j<5;j++)K.leaf(b+d*(s*rr(.05f,.3f))+V(rr(-.05f,.05f),rr(-.05f,.05f),0)*s,norm(V(rr(-1,1),rr(-.4f,1),rr(0,1))),.07f*s,hex(0x6f9a52));}}
 void ground(){int g=K.S.F.size();V a=K.night?hex(0x5f7f52):hex(0x69874f),b=K.night?hex(0x748f5e):hex(0x8ba066);K.S.F.push_back([=](V p){float n=fbm(p*.7f,4),m=fbm(p*9.f,3);V c=lerp(a,b,clampf(n*1.4f-.2f,0,1))*(.75f+.5f*m);return c;});Mat m{1,.0f};m.paint=g;int M=K.S.mat(m);K.S.quad(V(-200,-220,0),V(200,-220,0),V(200,6,0),V(-200,6,0),M,a);
  for(int i=0;i<52000;i++){float y=rr(-3.4f,2.5f),x=rr(-2.6f,2.6f)*(1+(2.5f-y)*.09f);float h=rr(.035f,.085f);V p(x,y,0),t=p+V(rr(-.03f,.03f),rr(-.03f,.03f),h);float w=.0045f;V c=lerp(a,b,K.R.f())*rr(.8f,1.25f);K.S.tri(p-V(w,0,0),p+V(w,0,0),t,K.LEAF,c);}
  for(int i=0;i<130;i++){V p(rr(-2.4f,2.4f),rr(-3,2.2f),.07f);K.cyl(V(p.x,p.y,0),p,.003f,.003f,3,K.LEAF,b,false);for(int j=0;j<7;j++){float t=j*.9f;K.leaf(p+V(cosf(t),sinf(t),0)*.014f,V(cosf(t)*.3f,sinf(t)*.3f,1),.016f,hex(0xfffaf0),K.CLOTH);}K.ball(p+V(0,0,.004f),V(.008f),K.CLOTH,hex(0xf2c244),4);}}
 void far(){for(int i=0;i<9;i++){float x=-56+i*14;V c=lerp(hex(0x86a47c),hex(0x9fb68c),rr(0,1));K.ball(V(x,-95+rr(-9,9),-7),V(rr(20,30),14,rr(12,17)),K.SOIL,c,22);}K.R=Rng(71+tier);for(int i=0;i<13;i++){float x=-16+i*2.7f+rr(-.7f,.7f),y=-24+rr(-5,4);if(fabsf(x)<1.5f)y-=5;shift(V(x,y,0),[&]{Rng r=K.R;T.tree(i%5==3?1:0);K.R=r;});}}
 void poles(float x,float y,float z){for(int s=-1;s<=1;s+=2){K.cyl(V(s*x,y,0),V(s*x,y,z),.05f,.04f,10,K.PAINT,hex(0xfbf3e6));K.ball(V(s*x,y,z+.05f),V(.075f),K.METAL,hex(0xe0b768),9);}}
 void build(bool ring){ground();far();K.R=Rng(5+tier*17);
  float X=tier==0?-1.05f:0;
  if(tier==0){tent(V(X-.35f,-7.6f,0),4.6f,2.15f,4.15f);tent(V(4.4f,-10.5f,0),3.6f,2.05f,3.7f);}
  if(tier==1){tent(V(-2.5f,-7.8f,0),4.3f,2.2f,4.2f);tent(V(2.5f,-8.4f,0),4.3f,2.2f,4.3f);tent(V(0,-14.f,0),4.6f,2.3f,4.6f);}
  if(tier==2){tent(V(0,-9.2f,0),6.4f,2.6f,5.3f);tent(V(-4.6f,-7.6f,0),3.2f,2.2f,4.0f);tent(V(4.6f,-7.6f,0),3.2f,2.2f,4.0f);}
  if(tier==3){tent(V(0,-9.6f,0),7.2f,2.9f,6.1f);tent(V(-3.7f,-6.8f,0),2.7f,2.35f,4.5f);tent(V(3.7f,-6.8f,0),2.7f,2.35f,4.5f);}
  poles(2.55f,-1.7f,3.9f);poles(2.9f,-4.3f,4.0f);
  bunting(V(-2.55f,-1.7f,3.85f),V(2.55f,-1.7f,3.85f),.5f);bunting(V(-2.9f,-4.3f,3.95f),V(2.9f,-4.3f,3.95f),.62f,.26f);if(tier>0)bunting(V(-2.9f,-4.3f,3.3f),V(2.55f,-1.7f,3.35f),.42f,.22f);
  festoon(V(-2.55f,-1.7f,3.5f),V(2.55f,-1.7f,3.5f),.42f,13);festoon(V(-2.9f,-4.3f,3.55f),V(2.9f,-4.3f,3.55f),.5f,14);if(K.night)festoon(V(-3.4f,-5.6f,2.95f),V(3.4f,-5.6f,2.95f),.3f,14);
  K.R=Rng(99);
  if(!ring){table(4.6f,.95f,.86f);if(tier<3){bale(V(-1.62f,-1.35f,0),.25f);bale(V(1.75f,-1.5f,0),-.3f);bale(V(1.7f,-1.52f,.48f),-.1f,V(.9f,.5f,.45f));}else{tub(V(-1.5f,-1.2f,0),2.1f,0);tub(V(1.5f,-1.2f,0),2.1f,2);}tub(V(-1.42f,1.12f,0),1.05f,1);tub(V(1.42f,1.12f,0),1.05f,3);}
  else{// the pony ring: white rails, bales to sit on, and open grass in front
   for(int i=-4;i<=4;i++)K.obox(V(i*1.15f,-1.15f,.5f),V(.045f,0,0),V(0,.045f,0),V(0,0,.5f),K.PAINT,hex(0xfffaf0));for(float z:{.42f,.86f})K.beam(V(-5,-1.1f,z),V(5,-1.1f,z),.045f,.11f,K.PAINT,hex(0xfffaf0));for(int i=-4;i<4;i++)surf(K,16,8,[=](float u,float v){return V(i*1.15f+.06f+u*1.03f,-1.05f+.02f*sinf(u*9),.90f-.24f*4*u*(1-u)*(.35f+.65f*v)-.0f+(-.05f)*v);},LIN,[&](float,float v){return v>.75f?P.trim:P.flag[(i+8)%2?1:0];});bale(V(-1.7f,-2.0f,0),.2f);bale(V(1.8f,-2.1f,0),-.2f);tub(V(-1.38f,-.75f,0),1.1f,1);tub(V(1.38f,-.75f,0),1.1f,3);}}
};
// ---------- the rosette. k: 0 best in show, 1 first, 2 second, 3 third, 4 commended. part 0 all, 1 flower only, 2 tails only
inline void rosette(Kit&K,int k,int part){int SAT=K.S.mat({.46f,.05f,0,0,.42f}),GOLD=K.S.mat({.28f,.5f,0,0,1}),BTN=K.S.mat({.35f,.05f});
 V main[]={hex(0x54246c),hex(0x173a7c),hex(0xa3182a),hex(0xf1e9db),hex(0x1f5f3c)},alt[]={hex(0xd9a63c),hex(0x2c5ba6),hex(0xc93a48),hex(0xfffaf2),hex(0x3f8a5c)},in[]={hex(0x7a3b98),hex(0x173a7c),hex(0xa3182a),hex(0xe9dfcf),hex(0x2c7a4b)};
 V m=main[k],a=alt[k],gold=hex(0xe6bd62);K.R=Rng(k*7+3);
 // a ring of overlapping folds, each one a small curved panel of ribbon that tucks under the next
 auto ring=[&](float r0,float r1,int n,float y,float lift,V c,V edge,float ew){for(int i=0;i<n;i++){float A=6.2831853f*i/n,W=6.2831853f/n*1.72f,q=K.R.r(-.012f,.012f),l=K.R.r(.85f,1.15f);surf(K,12,14,[=](float u,float v){float th=A+W*(u-.5f)+q*v;float bow=sinf(3.14159f*clampf(u,0,1));float r=r0+(r1-r0)*v*(1+.018f*bow*v);float up=lift*l*(.95f*u+.35f*bow)*(.35f+.65f*v)+.05f*sinf(v*2.6f)*(r1-r0)*3;return V(cosf(th)*r,y+up,sinf(th)*r);},SAT,[=](float,float v){return v>1-ew?edge:c;});}};
 if(part!=2){ring(.42f,1.0f,30,0,.115f,m,k==0?gold:a,.07f);ring(.34f,.78f,26,.10f,.10f,a,k==3?gold:m,.0f);ring(.26f,.60f,22,.20f,.085f,k==0?hex(0xfff6e2):in[k],k==0?gold:a,.08f);
  // the button: satin stretched over a dome, with a gold cord round it
  V b=k==3?hex(0xfffaf2):k==0?hex(0x4a1d60):m;K.lathe(V(0,0,0),{},BTN,b);auto dome=[&](float u,float v){float t=u*6.2831853f,r=v*.40f;return V(cosf(t)*r,.30f+.075f*sqrtf(fmaxf(0,1-v*v*.92f)),sinf(t)*r);};surf(K,64,14,dome,BTN,[&](float,float){return b;});for(int i=0;i<84;i++){float t=6.2831853f*i/84;V p(cosf(t)*.405f,.315f,sinf(t)*.405f),d(-sinf(t),.0f,cosf(t));V r=norm(V(cosf(t),0,sinf(t)));V e=norm(d+r*.7f+V(0,.6f,0))*.024f;K.cyl(p-e,p+e,.0165f,.0165f,7,GOLD,gold);K.ball(p,V(.021f),GOLD,gold,5);}for(int i=0;i<72;i++){float t=6.2831853f*i/72;K.ball(V(cosf(t)*.335f,.352f,sinf(t)*.335f),V(.0085f),GOLD,gold,5);}}
 if(part!=1){auto tail=[&](float x0,float ang,float L,float w,float y,V c,V e,float ph){V d(sinf(ang),0,-cosf(ang)),s(cosf(ang),0,sinf(ang));surf(K,18,90,[=](float u,float v){float l=.25f+v*(L-.25f);float notch=v>.85f?(1-fabsf(u*2-1))*-.0f:0;(void)notch;float cut=(fabsf(u*2-1)-1)*.17f*smooth(.6f,1,v);V p=V(x0,y,0)+d*(l+cut)+s*((u-.5f)*w*(.8f+.2f*smooth(0,.4f,v)));p.y+=.05f*sinf(l*4.2f+ph)*(.4f+v)+.022f*sinf(u*3.14f)+.018f*sinf(l*7+u*2.5f+ph);return p;},SAT,[=](float u,float v){float q=fabsf(u*2-1);return q>.80f&&q<.93f?e:c;});if(k==0)for(int i=0;i<26;i++){float u=(i+.5f)/26,cut=(fabsf(u*2-1)-1)*.17f;V p=V(x0,y+.03f,0)+d*(L+cut-.01f)+s*((u-.5f)*w);p.y+=.05f*sinf(L*4.2f+ph)*1.4f;K.cyl(p,p+V(K.R.r(-.006f,.006f),0,-.085f),.0085f,.007f,5,GOLD,gold);}};
  float L=k==0?2.55f:k==4?2.0f:2.3f;V te=k==3?gold:k==0?gold:a;tail(-.10f,-.17f,L,.46f,-.20f,m,te,0);tail(.10f,.17f,L*.97f,.46f,-.12f,k==0?hex(0x7d3c98):m,te,1.7f);if(k==0)tail(0,0.0f,L*1.04f,.42f,-.04f,hex(0xe2b34a),hex(0xfff1cf),.8f);}
}
}
inline int showS(Kit&K,Things&T,const std::string&s,int a,int b,const Shot&q){using namespace SS;if(s.compare(0,2,"gs"))return 0;Set Z{K,q.L};bool draft=q.spp<60;
 if(s=="gsfair"||s=="gsring"){// a = which show. Eye at 2.55 m, 4.4 m back, sharp on the table
  if(K.night){Z.L.sunC=V(.16f,.21f,.38f);Z.L.skyT=V(.045f,.065f,.15f);Z.L.skyH=V(.13f,.13f,.25f);Z.L.exposure=.92f;Z.sk0=V(.52f,.30f,.30f);Z.sk1=V(.035f,.055f,.16f);Z.hz=V(.16f,.13f,.2f);Z.haze=90;}
  else{Z.L.sun=norm(V(-.62f,.55f,.72f));Z.L.sunC=V(4.1f,3.25f,2.2f);Z.L.exposure=.5f;Z.L.soft=.05f;Z.sk0=V(1.75f,1.5f,1.18f);Z.sk1=V(.42f,.78f,1.3f);Z.hz=V(1.45f,1.32f,1.1f);Z.haze=105;}
  if(K.night)for(int i=-1;i<=1;i++)Z.lamps.push_back({V(i*1.5f,1.9f,2.9f),.12f,hex(0xffc27c)*2.1f});Fair F(K,T,Z,a&3);F.build(s=="gsring");float k=draft?.5f:1;Cam C;C.c=V(0,4.4f+.2f,2.55f);C.f=4.4f;C.ww=2.9f;C.w=780*k;C.h=1500*k;C.cy=1.62f;C.ap=.055f;Z.shoot(q.out,C,draft?q.spp:q.spp,7);return 2;}
 Z.sky=false;Z.L.sun=norm(V(-.72f,.55f,.80f));Z.L.sunC=V(4.0f,3.7f,3.25f);Z.L.soft=.12f;Z.L.skyT=V(1.0f,1.0f,1.06f);Z.L.skyH=V(.55f,.5f,.47f);Z.L.emit=0;Z.L.exposure=.52f;
 if(s=="gsplinth"||s=="gsdrape"){// a low turned stand with a lace mat; draped = something under a cloth, not ready to show yet
  V w=hex(0x93623c);K.lathe(V(0,0,0),{{0,0},{.50f,0},{.52f,.02f},{.50f,.05f},{.44f,.065f},{.43f,.10f},{.50f,.125f},{.53f,.14f},{.53f,.175f},{.515f,.19f},{0,.19f}},K.S.mat({.4f,.05f}),w,96);int LN=K.S.mat({.95f,.02f,.15f});
  surf(K,360,20,[&](float u,float v){float t=u*6.2831853f,e=.455f+.022f*fabsf(sinf(t*12)),r=v*e;return V(cosf(t)*r,sinf(t)*r,.196f+.003f*sinf(t*24)*v);},LN,[&](float u,float v){float q=fabsf(sinf(u*6.2831853f*12));return v>.80f&&v<.86f&&q>.3f&&q<.7f?w*.9f:hex(0xfffaf1);});
  if(s=="gsdrape")surf(K,300,120,[&](float u,float v){float t=u*6.2831853f,a=fminf(1,v/.42f),q=clampf((v-.42f)/.58f,0,1);float r=.255f*sinf(a*1.5708f)+.20f*powf(q,1.4f),z=.80f-.10f*(1-cosf(a*1.5708f))-.50f*q;float f=smooth(.1f,1,q);r+=f*(.045f*sinf(t*9+.8f*sinf(t*2))+.022f*sinf(t*17+1.3f));z+=.012f*sinf(t*9)*f+.02f*noise(V(cosf(t)*2,sinf(t)*2,v*3))-.01f;return V(cosf(t)*r,sinf(t)*r,fmaxf(z,.202f));},K.S.mat({.9f,.03f,.1f}),[&](float,float v){return v>.955f?hex(0xfff3e4):hex(0xd39aa0);});
  Z.L.sun=norm(V(-.6f,.5f,.9f));Z.L.skyH=V(.8f,.76f,.72f);K.S.quad(V(-9,-9,0),V(9,-9,0),V(9,9,0),V(-9,9,0),K.CLOTH,V(0));K.S.t.pop_back();K.S.t.pop_back();Cam C;float k=draft?.6f:1;C.c=V(0,7,3.1f);C.f=7;C.ww=1.3f;C.w=300*k;bool d=s=="gsdrape";C.h=(d?330:180)*k;C.cy=d?.46f:.12f;C.ap=0;Z.shoot(q.out,C,q.spp,6);return 2;}
 if(s=="gswall"){// painted boards with a picture rail, repeats across and down
  V c=hex(0xefd5c8);int P=K.S.mat({.6f,.03f});float pw=.26f;for(int i=-8;i<8;i++){K.obox(V((i+.5f)*pw,-.03f,0),V(pw/2-.004f,0,0),V(0,.03f,0),V(0,0,3),P,K.jit(c,.012f),.008f);}K.S.quad(V(-9,-.02f,-9),V(9,-.02f,-9),V(9,-.02f,9),V(-9,-.02f,9),P,c*.6f);
  int g=K.S.F.size();K.S.F.push_back([](V p){float n=fbm(V(p.x*1.538f*.0f+p.z*60,p.x*.6f,2),4);return lerp(hex(0x8a5a38),hex(0xb07f55),n);});Mat m{.45f,.05f};m.paint=g;int M=K.S.mat(m);for(int j=-2;j<=2;j++){K.obox(V(0,.025f,.40f+j*1.2f),V(6,0,0),V(0,.028f,0),V(0,0,.05f),M,c,.012f);K.obox(V(0,.035f,.455f+j*1.2f),V(6,0,0),V(0,.045f,0),V(0,0,.010f),M,c,.006f);}
  Z.L.sun=norm(V(-.45f,.9f,.75f));Z.L.sunC=V(3.0f,2.7f,2.25f);Z.L.exposure=.5f;Cam C;C.ww=3.12f;C.w=780;C.h=300;C.cy=0;C.c=V(0,60,0);C.f=60;C.ap=0;Z.shoot(q.out,C,q.spp,5);return 2;}
 if(s=="gsrib"||s=="gsflo"||s=="gstail"){int p=s=="gsrib"?0:s=="gsflo"?1:2;rosette(K,a,p);Z.back=true;Z.backY=-.34f;Cam C;float k=draft?.6f:1,sc=p?132:120;C.ww=2.56f;C.w=C.ww*sc*k*1.25f;float top=1.18f,bot=a==0?-2.95f:-2.62f;if(p==1)bot=-1.24f;C.h=(top-bot)*C.w/C.ww;C.cy=(top+bot)/2;C.c=V(0,60,(p==1?0:-.2f)+1.5f);C.f=60;C.ap=0;Z.shoot(q.out,C,q.spp,6);return 2;}
 return 0;}
