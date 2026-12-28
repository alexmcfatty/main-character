// haven-render "name:a:b" out spp px [night]
#include "land.h"
#include "people.h"
#include "barns.h"
// each part of the show keeps its own models. A part returns 0 (not mine), 1 (built it, render as usual) or 2 (rendered it myself)
struct Shot{int spp;float px;std::string out;Light L;};
#include "show_a.h"
#include "show_b.h"
#include "show_s.h"
#include "bay.h"
#include "farm.h"
#include "make.h"
#include "looks.h"
// put something on the map, turned by a
void turn(Kit&K,float x,float y,float a,std::function<void()>f){size_t n=K.S.t.size(),m=K.S.N.size();f();float c=cosf(a),s=sinf(a);auto R=[&](V p){return V(p.x*c-p.y*s,p.x*s+p.y*c,p.z);};for(;n<K.S.t.size();n++){auto&t=K.S.t[n];t.a=R(t.a)+V(x,y,0);t.e1=R(t.e1);t.e2=R(t.e2);}for(;m<K.S.N.size();m++)K.S.N[m]=R(K.S.N[m]);}
People::Look look(int i){People::Look l;V t[]={hex(0xe8a0a4),hex(0x8fb8c0),hex(0xe9c27f),hex(0xb7a3cf),hex(0xf3ead9)};l.top=t[i%5];l.lng=i%2==0;l.dress=i%2==0&&i<4;l.leg=i%2?hex(0x6f7f9e):hex(0xa58a78);return l;}
void family(Kit&K,float x,float y,bool map){People P{K};auto go=[&](float a,float b,float t,std::function<void()>f){turn(K,x+a,y+b,t,f);};People::Look mum=look(4);mum.dress=true;mum.top=hex(0xf6e9dc);mum.shoe=hex(0xb98a63);
 if(map){go(0,0,.75f,[&]{P.person(5,mum,.12f,true);P.pram(hex(0x9fb29a),mum);});go(1.6f,-2.4f,1.9f,[&]{P.person(2,look(0),.2f);});go(3.0f,-1.5f,2.6f,[&]{P.person(3,look(1),.7f);});go(-2.2f,2.4f,.2f,[&]{P.person(1,look(2),.25f);});go(-3.6f,3.2f,.9f,[&]{P.person(0,look(3),.1f);});}
 else{float a=.785f;for(int i=0;i<5;i++)go(-3.6f+i*1.25f,3.6f-i*1.25f,a-.15f,[&]{P.person(i,look(i<4?i:1),.12f+.2f*i);});go(2.8f,-2.8f,a,[&]{P.person(5,mum,.12f);});go(5.0f,-3.5f,a-.35f,[&]{P.person(5,mum,.12f,true);P.pram(hex(0x9fb29a),mum);});}}
// the whole place in one picture, b=1 just starting out, b=2 overflowing
void homestead(Kit&K,Things&T,int b){auto at=[&](float x,float y,std::function<void()>f){size_t n=K.S.t.size();f();for(;n<K.S.t.size();n++)K.S.t[n].a=K.S.t[n].a+V(x,y,0);};bool m=b>1;
 T.H.build(m?4:1);T.car(m?3:1);T.garden(m?5:1);T.barn(m?3:1);if(m){T.studio(3);T.pool(3);T.play(3);T.paddock();T.paddockFront();at(41,31.5f,[&]{T.trough();});at(35,24,[&]{T.windmill(3*.0982f);});}
 int k=0;for(int j=0;j<3;j++)for(int i=0;i<4;i++,k++){if(!m&&(i>1||j>1))continue;at(29.4f+i*3.3f,34.2f+j*3.3f,[&]{T.fruitTree((i+j)%5,m?4:1);});}
 at(5.5f,10.5f,[&]{T.tree(0);});if(m){at(12,3.6f,[&]{T.tree(1);});at(5,16.5f,[&]{T.tree(1);});at(23.4f,5,[&]{T.tree(0);});at(32.5f,15.2f,[&]{T.tree(0);});at(14.5f,31.5f,[&]{T.tree(1);});at(37.4f,43.9f,[&]{T.fruitTree(3,4);});at(40.7f,43.7f,[&]{T.fruitTree(0,4);});
  float L[][2]={{43.6f,45.6f},{44.5f,44.6f},{45.4f,43.6f},{46.2f,42.5f},{46.9f,41.4f},{47.5f,40.2f},{44.4f,46.4f},{45.3f,45.4f},{46.2f,44.4f},{47,43.3f}};for(auto&q:L)at(q[0],q[1],[&]{T.tree(4);});for(int i=0;i<4;i++)at(9.2f+i*1.5f,17.8f,[&]{T.tree(i%2?5:6);});}
 at(38.4f,28,[&]{T.animal(0);});at(37.3f,27.6f,[&]{T.animal(0);});if(m){family(K,24.6f,27.6f,true);at(43,32,[&]{T.animal(2);});at(45,30.6f,[&]{T.animal(3);});at(42,30.2f,[&]{T.animal(1);});at(19.5f,20.5f,[&]{T.animal(4);});at(43.6f,42,[&]{T.animal(6);});at(36.4f,29,[&]{T.animal(7);});}}
int main(int c,char**v){int spp=c>3?atoi(v[3]):64;float px=c>4?atof(v[4]):48;bool night=c>5&&!strcmp(v[5],"night");Kit K;K.night=night;Light L;if(night)L.night();char n[32]={0};int a=0,b=0;sscanf(v[1],"%31[^:]:%d:%d",n,&a,&b);std::string s=n;Things T(K);
 if(barns(K,T,s,a,b)){}else if(s=="home")T.H.build(a);else if(s=="fruit")T.fruitTree(a,b);else if(s=="tree")T.tree(a);else if(s=="garden")T.garden(a);else if(s=="barn")T.barn(a);else if(s=="mill")T.windmill(a*.0982f);else if(s=="animal")T.animal(a);else if(s=="car")T.car(a);else if(s=="pool")T.pool(a);else if(s=="studio")T.studio(a);else if(s=="play")T.play(a);else if(s=="padb")T.paddock();else if(s=="padf")T.paddockFront();else if(s=="trough")T.trough();else if(s=="walk"){// 8 ways round by 6 moments of a step, on a grid 2.7 by 2.6 units (3.9 by 3.4 with the pram). a = age (6 = mum with a pram), b = 1 for a dress and long hair
  People P{K};for(int d=0;d<8;d++)for(int f=0;f<6;f++){People::Look l;l.tint=true;l.skin=V(.72f);l.hair=V(.42f);l.top=V(.72f);l.dress=b;l.lng=b;l.leg=a==5||b?hex(0xa58a78):hex(0x7485a6);if(a>4)l.shoe=hex(0xb98a63);float u=d*(a==6?3.9f:2.7f)/.8660254f,v=f*(a==6?3.4f:2.6f)*2;turn(K,(u+v)/2,(v-u)/2,d*.7853982f,[&]{P.person(a==6?5:a,l,f/6.f,a==6);if(a==6)P.pram(hex(0x9fb29a),l);});}}else if(s=="solo"){People P{K};People::Look l;l.tint=true;l.skin=V(.72f);l.hair=V(.42f);l.top=V(.72f);l.dress=l.lng=b;l.leg=b?hex(0xa58a78):hex(0x7485a6);turn(K,0,0,.62f,[&]{P.person(a,l,.04f);});}
 else if(s=="egg")K.sculpt([&](V p){float t=(p.z-.30f)/.30f;return sdEl(p,V(0,0,.30f),V(.225f*(1-.13f*t),.225f*(1-.13f*t),.30f));},V(-.35f),V(.35f,.35f,.7f),.02f,K.PAINT,[&](V p){return lerp(hex(0xe9c3a0),hex(0xd9a57c),noise(p*26.f)*.5f);});
 else if(s=="straw"){Rng R(5);for(int i=0;i<9000;i++){float x=R.r(-4.5f,4.5f),y=R.r(-4.5f,4.5f),t=R.r(0,6.28f),L=R.r(.35f,.95f),z=R.r(0,.34f);V d(cosf(t)*L,sinf(t)*L,R.r(-.12f,.12f));V c=lerp(hex(0xd9b05c),hex(0xf0d592),R.f());if(R.f()<.12f)c=c*.75f;K.cyl(V(x,y,z)-d*.5f,V(x,y,z)+d*.5f,.021f,.017f,5,K.CLOTH,c,false);}K.box(-5,-5,-.3f,10,10,.3f,K.SOIL,hex(0x9a7438),0);}
 else if(s=="fam")family(K,0,0,false);else if(s=="land"){Land g{K,T,a/10.f};g.build();if(b)homestead(K,T,b);K.S.build();RenderOpt R;R.spp=spp;R.ground=false;R.depth=b?4:3;View w;w.scale=px/.81649658f;w.x0=-39/1.41421f;w.y0=30/2.44949f;w.at=V(0);w.w=78/1.41421f*w.scale;w.h=(144/2.44949f)*w.scale;Light q=L;render(K.S,w,q,v[2],R);return 0;}else{Shot q{spp,px,v[2],L};int r=showA(K,T,s,a,b,q);if(!r)r=showB(K,T,s,a,b,q);if(!r)r=showS(K,T,s,a,b,q);if(!r)r=bay(K,T,s,a,b,q);if(!r)r=farm(K,T,s,a,b,q);if(!r)r=make(K,T,s,a,b,q);if(!r)r=looks(K,T,s,a,b,q);if(!r)return 1;if(r==2)return 0;}
 K.S.build();RenderOpt R;R.spp=spp;R.parts=s=="walk"||s=="solo";render(K.S,mapView(K.S,px),L,v[2],R);}
