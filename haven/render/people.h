// The family at map size: babies, toddlers, kids, teens and mum. They face +x, ph is where they are in a step (0..1)
#pragma once
#include "kit.h"
struct People{Kit&K;
 struct Look{V skin=hex(0xe9b896),hair=hex(0x6b4430),top=hex(0xe8a0a4),leg=hex(0x7f8fae),shoe=hex(0xf6f1ea);bool dress=false,lng=true,tint=false;};
 // stage 0 baby, 1 toddler, 2 little kid, 3 big kid, 4 teenager, 5 mum
 void person(int s,Look L,float ph,bool push=false){float w=6.2832f*ph;V sh(0,0,.0f);
  if(s==0){baby(L,w);return;}
  struct D{float h,hr,wd,st;}ds[]={{},{.98f,.205f,.135f,.13f},{1.24f,.215f,.135f,.19f},{1.48f,.215f,.145f,.24f},{1.74f,.21f,.16f,.28f},{1.86f,.21f,.165f,.27f}};D d=ds[s];float hz=d.h-d.hr,neck=hz-d.hr*.92f,hip=neck*(s==1?.42f:.54f),W=d.wd,lr=W*.47f,ar=W*.34f;float bob=.018f*fabsf(cosf(w));
  V up(0,0,bob);auto foot=[&](int q){float a=w+(q>0?0:3.1416f);return V(sinf(a)*d.st,q*W*.52f,fmaxf(0,cosf(a))*.10f*d.h*.6f+.045f);};
  V hp(0,0,hip+bob),ch(.02f,0,neck-.05f+bob);
  for(int q=-1;q<=1;q+=2){V f=foot(q),h=hp+V(0,q*W*.5f,0);V kn=lerp(h,f,.5f)+V((L.dress?.018f:.05f)*d.h*(.6f+fmaxf(0,cosf(w+(q>0?0:3.1416f)))),0,0);bool bare=L.dress;
   K.sculpt([&](V p){return smin(sdCap(p,h,kn,lr*1.08f,lr*.86f),sdCap(p,kn,f+V(0,0,.05f),lr*.86f,lr*.62f),.03f);},V(-.6f,-.5f,-.05f),V(.6f,.5f,hip+.25f),.022f,bare?K.SKIN:K.CLOTH,[&](V){return bare?L.skin:L.leg;});
   K.sculpt([&](V p){return fmaxf(sdEl(p,f+V(.045f,0,.0f),V(.115f,.062f,.062f)*(.65f+.2f*d.h)),f.z-.045f-p.z);},f-V(.25f),f+V(.3f),.017f,K.CLOTH,[&](V){return L.shoe;});
   // arms swing opposite the legs, or hold the pram
   float a=w+(q>0?3.1416f:0);V so=ch+V(0,q*(W+.01f),-.03f);float al=(neck-hip)*(s==1?.95f:1.02f);V ha=push?so+V(.36f,-q*.03f,-.36f):so+V(sinf(a)*al*.55f,q*.075f,-al*.88f);V el=lerp(so,ha,.5f)+V(-.055f,q*.03f,push?-.06f:0);
   K.sculpt([&](V p){return smin(sdCap(p,so,el,ar*1.12f,ar*1.0f),sdCap(p,el,lerp(el,ha,.55f),ar*1.0f,ar*.98f),.03f);},V(-.7f,-.55f,hip-.5f),V(.8f,.55f,neck+.2f),.022f,K.WEAR,[&](V){return L.top;});
   K.sculpt([&](V p){return smin(sdCap(p,lerp(el,ha,.5f),ha,ar*.80f,ar*.66f),sdEl(p,ha,V(ar*.95f)),.03f);},V(-.7f,-.55f,hip-.6f),V(.8f,.55f,neck+.2f),.018f,K.SKIN,[&](V){return L.skin;});}
  // body, with a skirt that sways if it's a dress
  float hem=L.dress?hip-.62f*hip*(s==5?.95f:.62f):hip-.04f;
  K.sculpt([&](V p){float t=clampf((p.z-hip)/(neck-hip),0,1);float r=W*(.98f-.10f*sinf(t*3.14f)*(s>=4?1.6f:.3f)+.02f);V q=p;q.x*=1.28f;float a=fmaxf(len(V(q.x,q.y,0))-r,fmaxf(p.z-(neck-.045f+bob),hip-.03f-p.z));a=smin(a,sdCap(p,ch+V(0,-W*.75f,-.03f),ch+V(0,W*.75f,-.03f),.062f,.062f),.05f);
   if(L.dress){float u=clampf((hip+.10f-p.z)/(hip+.10f-hem),0,1);float R=W*(.86f+smooth(0,1,u)*.35f+u*(s==5?.62f:.75f))+.012f*u*sinf(atan2f(p.y,p.x)*9);V c(-.02f*u+.03f*u*sinf(w),0,0);a=smin(a,fmaxf(fabsf(len(V(p.x-c.x,p.y,0))-R*.94f)-.026f-.05f*(1-u),fmaxf(p.z-hip-.12f,hem-p.z)),.09f);}return a-.012f;},V(-.55f,-.55f,fmaxf(0,hem-.1f)),V(.55f,.55f,neck+.15f),.02f,K.WEAR,[&](V){return L.top;});
  K.cyl(V(.01f,0,neck-.10f+bob),V(.015f,0,neck+.09f+bob),d.hr*.36f,d.hr*.34f,14,K.SKIN,L.skin*.95f);
  head(V(.03f,0,hz+bob),d.hr,L,s,w);}
 void head(V c,float r,Look L,int s,float w){K.sculpt([&](V p){V q=p-c;q.y=fabsf(q.y);float a=sdEl(q,V(0,0,.04f*r),V(.93f*r,.88f*r,.96f*r));a=smin(a,sdEl(q,V(.22f*r,0,-.38f*r),V(.60f*r,.62f*r,.55f*r)),.15f*r);a=smin(a,sdEl(q,V(.93f*r,0,-.16f*r),V(.09f*r)),.05f*r);return fminf(a,sdEl(q,V(-.02f*r,.88f*r,-.12f*r),V(.13f*r,.08f*r,.19f*r)));},c-V(r*1.2f),c+V(r*1.2f),r*.075f,K.SKIN,[&](V p){V q=p-c;q.y=fabsf(q.y);float b=expf(-powf(len(q-V(.70f*r,.48f*r,-.32f*r))/(.24f*r),2));return lerp(L.skin,L.skin*V(1,.66f,.62f),b*.6f);});
  for(int q=-1;q<=1;q+=2){K.ball(c+V(.845f*r,q*.33f*r,-.02f*r),V(.055f*r,.085f*r,.13f*r),K.CAR,hex(0x231715),9);K.beam(c+V(.89f*r,q*.22f*r,.33f*r),c+V(.80f*r,q*.45f*r,.25f*r),.03f*r,.032f*r,K.CLOTH,L.tint?hex(0x4a3226):L.hair*.7f,V(0,0,1));}
  V pr;for(int i=0;i<=8;i++){float t=-1+i*.25f;V m=c+V((.835f-.05f*t*t)*r,t*.19f*r,(-.47f+.07f*t*t)*r);if(i)K.cyl(pr,m,.028f*r,.028f*r,5,K.CLOTH,hex(0xa34a48),false);pr=m;}
  if(s==0){K.sculpt([&](V p){V q=p-c;return fmaxf(sdEl(q,V(-.03f*r,0,.06f*r),V(1.0f*r,.94f*r,1.02f*r)),.35f*r-q.z+q.x*.45f);},c-V(r*1.2f),c+V(r*1.2f),r*.08f,K.HAIR,[&](V){return L.hair;});return;}
  auto hf=[&](V p){V q=p-c;V y=q;y.y=fabsf(q.y);float a=sdEl(q,V(-.08f*r,0,.10f*r),V(1.06f*r,1.02f*r,1.04f*r));a+=.022f*r*sinf(atan2f(q.y,q.z+.2f*r)*17);float line=mixf(.60f*r,-.62f*r,smooth(.55f*r,-.05f*r,q.x));line+=.12f*r*smooth(0,.5f*r,y.y)*(q.x>.4f*r);a=fmaxf(a,line-q.z);
   if(L.lng){float sw=.05f*r*sinf(w);V b0(-.38f*r,0,.0f),b1(-.50f*r+sw,0,s>=4?-1.95f*r:-1.45f*r);float b=sdCap(V(q.x,q.y*.60f,q.z),b0,b1,.66f*r,.42f*r)+.03f*r*sinf(q.y/r*16+q.z/r*2);a=smin(a,b,.12f*r);}
   return a;};K.sculpt(hf,c-V(1.6f*r,1.3f*r,2.5f*r),c+V(1.3f*r),r*.075f,K.HAIR,[&](V p){return L.hair*(.88f+.3f*noise(V((p.y-c.y)/r*7,(p.x-c.x)/r*3,2)));});}
 void baby(Look L,float w){float z=.19f;V hc(.30f,0,.40f);K.sculpt([&](V p){float a=sdEl(p,V(-.06f,0,z+.05f),V(.25f,.155f,.15f));a=smin(a,sdEl(p,V(-.22f,0,z+.05f),V(.15f,.165f,.15f)),.06f);for(int q=-1;q<=1;q+=2){float s=sinf(w+(q>0?0:3.14f))*.07f;a=smin(a,sdCap(p,V(-.22f,q*.09f,z),V(-.17f-s,q*.12f,.07f),.075f,.062f),.03f);a=smin(a,sdCap(p,V(-.17f-s,q*.12f,.07f),V(-.38f-s,q*.12f,.055f),.062f,.05f),.03f);a=smin(a,sdCap(p,V(.13f,q*.10f,z+.06f),V(.18f+s,q*.13f,.13f),.06f,.045f),.03f);}return a;},V(-.65f,-.35f,-.02f),V(.4f,.35f,.6f),.018f,K.WEAR,[&](V){return L.top;});
  for(int q=-1;q<=1;q+=2){float s=sinf(w+(q>0?0:3.14f))*.07f;K.sculpt([&](V p){return smin(sdCap(p,V(.18f+s,q*.13f,.15f),V(.20f+s,q*.13f,.045f),.038f,.032f),sdEl(p,V(.225f+s,q*.13f,.03f),V(.055f,.04f,.03f)),.02f);},V(0,-.25f,-.02f),V(.4f,.25f,.25f),.013f,K.SKIN,[&](V){return L.skin;});}
  head(hc,.185f,L,0,w);}
 // a pram with a sleeping newborn, pushed by whoever stands at the origin
 void pram(V col,Look L){float x=.86f;K.sculpt([&](V p){V q=p-V(x,0,.78f);float a=fmaxf(sdEl(q,V(0),V(.46f,.25f,.30f)),q.z-.04f);return fmaxf(a,-sdEl(q,V(0,0,.05f),V(.42f,.21f,.24f)));},V(x-.6f,-.35f,.4f),V(x+.6f,.35f,.95f),.02f,K.CLOTH,[&](V){return col;});
  K.sculpt([&](V p){V q=p-V(x+.17f,0,.82f);float a=fabsf(sdEl(q,V(0),V(.33f,.265f,.36f)))-.014f;return fmaxf(a,fmaxf(-q.z,-q.x-.02f));},V(x-.1f,-.35f,.7f),V(x+.6f,.35f,1.3f),.017f,K.CLOTH,[&](V p){return col*(.92f+.1f*sinf(atan2f(p.z-.82f,p.x-x-.17f)*18));});
  V m=hex(0xd8b47a);for(int q=-1;q<=1;q+=2){float y=q*.20f;K.cyl(V(x-.34f,y,.16f),V(x+.18f,y,.58f),.017f,.017f,8,K.METAL,m);K.cyl(V(x+.34f,y,.16f),V(x-.40f,y,.86f),.017f,.017f,8,K.METAL,m);K.cyl(V(x-.40f,y,.86f),V(.37f,y,1.03f),.017f,.017f,8,K.METAL,m);for(int e=-1;e<=1;e+=2){V o(x+e*.34f,y+q*.03f,.16f);V pr;for(int i=0;i<=20;i++){float a=i*.31416f;V p=o+V(cosf(a)*.135f,0,sinf(a)*.135f);if(i)K.cyl(pr,p,.022f,.022f,6,K.RUBBER,hex(0x3b3a3a),false);pr=p;}for(int i=0;i<6;i++){float a=i*1.0472f;K.cyl(o,o+V(cosf(a)*.13f,0,sinf(a)*.13f),.007f,.007f,4,K.METAL,m,false);}}}
  K.cyl(V(.37f,-.20f,1.03f),V(.37f,.20f,1.03f),.022f,.022f,8,K.WOOD,hex(0x7a5a43));
  K.sculpt([&](V p){return sdEl(p,V(x-.10f,0,.76f),V(.30f,.17f,.10f));},V(x-.5f,-.25f,.6f),V(x+.3f,.25f,.9f),.018f,K.CLOTH,[&](V){return hex(0xfff6ea);});K.ball(V(x+.20f,0,.83f),V(.105f,.10f,.10f),K.SKIN,L.skin,14);K.ball(V(x+.235f,0,.85f),V(.10f,.103f,.098f),K.HAIR,L.hair,12);}
};
