// ---------- core buildings: Manor, Vault, Armoury and the Barricade ----------
const kPick=(a,l)=>a[Math.max(0,Math.min(a.length,l|0||1)-1)];

// ---------- Barricade: a low post in every tile, with wall running to each neighbour ----------
const kWalH=l=>tw*[.2,.22,.24,.26,.28,.3][kLv(l)-1];
function arWall(l,mask,o){const L=kLv(l),u=tw,m=L<=2?kMat(L):L<=4?kMat(L):{t:L===5?'#7f92ad':'#c9b083',l:L===5?'#4c6182':'#a2865f',r:L===5?'#2a3650':'#584731',pat:0},hs=kWalH(L),hp=hs*(L>=3?1.16:1.08),a=.36,b=.64,p0=mask?.31:.29,p1=1-p0;kSha(1,.66,.08);
 const cap=(x,y,w,d,z,ax)=>{if(L===1)return;const e=.02;kBox(x-(ax===1?0:e),y-(ax===0?0:e),w+(ax===1?0:2*e),d+(ax===0?0:2*e),z,u*.03,{t:m.t,l:arSh(m.l,.14),r:arSh(m.r,.08),pat:0},{ao:false})};
 const seg=(x,y,w,d,ax)=>{const k=kBox(x,y,w,d,0,hs,m,{seed:7+L});if(L===1){arQ(k.lf,0,1,0,.24,arSh(m.l,-.16));arQ(k.rf,0,1,0,.24,arSh(m.r,-.16))}
  if(L>=5){const F=ax?k.lf:k.rf,c=ax?m.l:m.r;arQ(F,0,1,.2,.76,arSh(c,ax?.1:.07));arLn([F(0,.76),F(1,.76)],'rgba(214,222,234,.25)',Math.max(.5,u*.01));arLn([F(0,.2),F(1,.2)],'rgba(0,0,0,.4)',Math.max(.5,u*.012))}cap(x,y,w,d,hs,ax?1:0);if(L===6){const F=ax?k.lf:k.rf;arQ(F,0,1,.87,.93,ax?BRD:'#4d4229')}};
 kBody(()=>{if(mask&1)seg(0,a,p0,b-a,true);if(mask&2)seg(a,0,b-a,p0,false);
  const w=p1-p0,k=kBox(p0,p0,w,w,0,hp,m,{seed:3+L});if(L===1){arQ(k.lf,0,1,0,.22,arSh(m.l,-.16));arQ(k.rf,0,1,0,.22,arSh(m.r,-.16))}if(L===6){arQ(k.lf,0,1,.89,.94,BRD);arQ(k.rf,0,1,.89,.94,'#4d4229')}
  if(L===4)for(const [F,c] of [[k.lf,m.l],[k.rf,m.r]])arQ(F,.24,.76,.2,.78,arSh(c,-.2));if(L>=5)for(const [F,c] of [[k.lf,m.l],[k.rf,m.r]]){arQ(F,.16,.84,.14,.84,arSh(c,-.24));arQ(F,.24,.76,.2,.78,arSh(c,.08))}
  cap(p0,p0,w,w,hp,2);
  if(mask&4)seg(p1,a,1-p1,b-a,true);if(mask&8)seg(a,p1,b-a,1-p1,false)},
 // no outline where this tile joins the one behind it
 mask&3?()=>{const h=hs+u*.12,e=.1,f=.035,cut=(x0,y0,x1,y1)=>poly([Pz(x0,y1,-u*.05),Pz(x1,y1,-u*.05),Pz(x1,y0,-u*.05),Pz(x1,y0,h),Pz(x0,y0,h),Pz(x0,y1,h)],'#000');if(mask&1)cut(-e,a-.06,f,b+.06);if(mask&2)cut(a-.06,-e,b+.06,f)}:null)}

// ---------- anything new from the Economy side: a plain block ----------
function arGeneric(l,o,s){const m=kMat(l),H=Math.max(tw*.24,hOf(o));kSha(s,.95,.16*s);
 kBody(()=>{const z=tw*.03,w=s-.24,b=kBlk(.12,.12,w,w,0,H,m,{seed:17,pan:[3,3]}),n=Math.max(2,Math.round(s*2)),r=Math.max(1,Math.round(H/(tw*.3)));if(H>tw*.3){kGlz(b.lf,n,r,19+l,.35,.12,.84);kGlz(b.rf,n,r,29+l,.25,.12,.84,{r:1})}})}

