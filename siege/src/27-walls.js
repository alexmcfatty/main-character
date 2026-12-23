// ---------- barricades: one cell each, joined to their neighbours so a base reads as clean lines ----------
// Painted in cell space (0..1 is one half-unit cell, like every painter). The bright cap on top is what you read a layout by, so
// every level keeps the same body height and thickness: mixed levels meet cleanly. Posts stand at corners, ends and junctions,
// and at every fourth piece of a straight run. mask: 1 left, 2 up, 4 right, 8 down (arWallMask).
const WL={h:.6,a:.25,b:.75,pa:.17,pb:.83,ph:.76};
const WLC={ // t cap top, l lit face, r shaded face, c cap edge, p post cap
 n:[{t:'#c08f58',l:'#8a6238',r:'#4a3422',c:'#dcae72',p:'#d2a468'},{t:'#d9c3a0',l:'#99503c',r:'#55291f',c:'#f0dcb8',p:'#e6d2ae'},{t:'#e0c893',l:'#b08a5e',r:'#604a32',c:'#f6e2b4',p:'#ecd6a4'},
  {t:'#8d99ae',l:'#6e7990',r:'#374155',c:'#c3cee0',p:'#a3aec3'},{t:'#7288a6',l:'#40546f',r:'#212e43',c:'#aec5e0',p:'#8aa1be'},{t:'#a27f46',l:'#354059',r:'#1b2233',c:'#dcb96e',p:'#b48f52'}],
 d:[{t:'#cf9f66',l:'#a87a4a',r:'#745233',c:'#e9c391',p:'#dcb077'},{t:'#ead9ba',l:'#b86650',r:'#824536',c:'#fff3d8',p:'#f4e5c8'},{t:'#f0dcae',l:'#cda877',r:'#957550',c:'#fff4d4',p:'#f8e7be'},
  {t:'#c3ccda',l:'#97a2b4',r:'#69748a',c:'#eef3fb',p:'#d8dfea'},{t:'#bfd0e2',l:'#7d96b2',r:'#566d8a',c:'#ecf5ff',p:'#d6e4f2'},{t:'#dcb05c',l:'#5a6884',r:'#3b475f',c:'#ffe3a4',p:'#efc87a'}]};
const wlLv=l=>Math.max(1,Math.min(6,l|0||1)),wlC=l=>WLC[LT()?'d':'n'][l-1];
const wlStraight=m=>m===5||m===10;
// what a piece looks like: level, joins, a post or not, and how knocked about it is (0 whole, 1 cracked, 2 nearly gone)
function wlVar(o,m){const x=Math.round(o.x*2),y=Math.round(o.y*2),post=!wlStraight(m)||(m===5?x:y)%4===0,lamp=post&&((x*3+y*5)%11+11)%11<3,f=o.max?o.hp/o.max:1;return {post,lamp,v:(x+y)&1,d:f>.66?0:f>.33?1:2}}
function wlKey(o){const m=arWallMask(o),l=wlLv(o.l),q=wlVar(o,m);return ['wall|'+l+'|'+m+(q.post?q.lamp?'L':'P':'')+(q.v?'v':'')+q.d,()=>wlPaint(l,m,q)]}
// one straight stretch. ax 1 = runs along x (we see its left, lit face), 0 = along y (right, shaded face)
function wlRun(l,x,y,w,d,ax,q){const u=tw,C=wlC(l),H=WL.h*u,b=arBox(x,y,w,d,0,H,{t:C.t,l:C.l,r:C.r,pat:0},{rim:false}),F=ax?b.lf:b.rf,len=ax?w:d,fc=ax?C.l:C.r,thin=Math.max(.6,u*.03),dk=a=>`rgba(6,8,16,${a})`,seg=(u0,v0,u1,v1,c,k)=>arLn([F(u0,v0),F(u1,v1)],c,k||thin);
 if(l===1){// palings, with a sheet of tin patched in here and there
  if(q.v&&len>.9){arQ(F,.08,.92,.02,.84,ax?(LT()?'#8f9aa6':'#5d6a7c'):LT()?'#6b7684':'#323c4c');for(let i=1;i<8;i++)seg(.08+i*.105,.04,.08+i*.105,.82,i%2?dk(.3):'rgba(220,230,245,.22)');seg(.08,.6,.92,.6,'rgba(170,96,56,.4)',thin*1.6)}
  else{const n=Math.max(1,Math.round(len*4));for(let i=0;i<n;i++){const a=i/n;arQ(F,a+.02/len,a+(1/n)-.02/len,0,.98,arSh(fc,[.10,-.10,.02,-.16][i%4]));seg(a,0,a,.98,dk(.5))}seg(0,.3,1,.3,dk(.34),thin*1.4);seg(0,.7,1,.7,arSh(fc,.22),thin*1.4)}}
 else if(l===2){for(let j=0;j<5;j++){const v=j/5.4;seg(0,v,1,v,arRGBA(arSh(C.t,-.2),ax?.42:.26));const n=Math.max(1,Math.round(len*3));for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n;if(a>.02&&a<.98)seg(a,v,a,v+.185,arRGBA(arSh(C.t,-.2),ax?.42:.26));if((i*3+j*5+q.v)%6===0)arQ(F,a,Math.min(1,a+1/n),v,v+.185,dk(.2))}}}
 else if(l===3){for(let j=0;j<3;j++){const v=j/3.3;if(j)seg(0,v,1,v,dk(.4));const n=Math.max(1,Math.round(len*2));for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n;if(a>.02&&a<.98)seg(a,v,a,v+.3,dk(.36));if((i+j+q.v)%3===0)arQ(F,a,Math.min(1,a+1/n),v,v+.3,'rgba(255,236,200,.13)')}}}
 else if(l===4){// a stone base with iron railings and a bright top rail
  arQ(F,0,1,.5,.97,ax?(LT()?'#4a5568':'#20283a'):LT()?'#3a4456':'#141a28');const n=Math.max(1,Math.round(len*5));for(let i=0;i<n;i++)seg((i+.5)/n,.5,(i+.5)/n,.97,ax?'#93a3bd':'#5b6880',thin*1.5);seg(0,.5,1,.5,C.c,thin);seg(0,.25,1,.25,dk(.34));for(let i=0;i<2*len;i++)seg((i+.5*(i%2))/(2*len),.0,(i+.5*(i%2))/(2*len),.25,dk(.3))}
 else if(l===5){arQ(F,0,1,.14,.8,arSh(fc,ax?.12:.09));seg(0,.8,1,.8,'rgba(220,236,255,.4)');seg(0,.14,1,.14,dk(.5));if(len>.9)seg(.5,.14,.5,.8,dk(.5));const n=Math.max(1,Math.round(len*2)),s=Math.max(1,u*.05);for(let i=0;i<n;i++)for(const v of [.25,.68])for(const e of [.14,.86]){const p=F((i+e)/n,v);cx.fillStyle=ax?(LT()?'#dbe8f4':'#8fa6c2'):LT()?'#8ea4bd':'#4f637f';cx.fillRect(p[0]-s/2,p[1]-s/2,s,s)}if(q.v&&len>.9)poly([F(.62,.14),F(.76,.14),F(.94,.8),F(.8,.8)],'rgba(255,255,255,.10)')}
 else{arQ(F,.06,.94,.16,.72,arSh(fc,ax?.1:.08));seg(.06,.72,.94,.72,'rgba(200,216,246,.28)');arQ(F,0,1,.84,.98,ax?'#c79a4b':'#7d5f30');seg(0,.12,1,.12,ax?'#8f7644':'#54442a',thin*1.3)}
 arQ(F,0,1,0,.09,dk(.3));
 // cap: a flat bright line, brightest on the edge towards us
 const e=.035,cp=[Pz(x-(ax?0:e),y-(ax?e:0),H),Pz(x+w+(ax?0:e),y-(ax?e:0),H),Pz(x+w+(ax?0:e),y+d+(ax?e:0),H),Pz(x-(ax?0:e),y+d+(ax?e:0),H)],k=u*.085;poly(ax?[cp[3],cp[2],[cp[2][0],cp[2][1]+k],[cp[3][0],cp[3][1]+k]]:[cp[2],cp[1],[cp[1][0],cp[1][1]+k],[cp[2][0],cp[2][1]+k]],ax?arSh(C.t,-.22):arSh(C.t,-.5));
 poly(cp,C.t);arLn(ax?[cp[3],cp[2]]:[cp[2],cp[1]],C.c,Math.max(1,u*.075));arLn(ax?[cp[0],cp[1]]:[cp[3],cp[0]],dk(.3),Math.max(.6,u*.03))}
function wlPost(l,q){const u=tw,C=wlC(l),H=WL.ph*u,a=WL.pa,w=WL.pb-a,b=arBox(a,a,w,w,0,H,{t:C.t,l:l===2||l===3?C.l:arSh(C.l,-.05),r:C.r,pat:0},{rim:false}),thin=Math.max(.6,u*.03),dk='rgba(6,8,16,.4)';
 for(const [F,c] of [[b.lf,1],[b.rf,0]]){arQ(F,0,1,0,.08,'rgba(6,8,16,.35)');if(l===1){arLn([F(.36,0),F(.36,.92)],dk,thin);arLn([F(.68,0),F(.68,.92)],dk,thin)}else if(l<=3)for(let j=1;j<(l===2?6:4);j++)arLn([F(0,j/(l===2?6.4:4.3)),F(1,j/(l===2?6.4:4.3))],l===2?arRGBA(C.t,.35):dk,thin);else if(l===4)arQ(F,.22,.78,.2,.74,'rgba(6,8,16,.26)');else{arQ(F,.18,.82,.12,.78,arSh(c?C.l:C.r,.13));if(l===6)arQ(F,0,1,.84,.93,c?'#c79a4b':'#7d5f30')}}
 arLn([[b.C[0],b.C[1]],b.T[2]],'rgba(255,240,214,.24)',thin);
 // the cap stone, a touch wider than the post
 const e=.07,ch=u*.1,k=arBox(a-e,a-e,w+2*e,w+2*e,H,ch,{t:C.p,l:arSh(C.p,-.24),r:arSh(C.p,-.52),pat:0},{rim:false});arLn([k.T[3],k.T[2],k.T[1]],C.c,Math.max(.8,u*.055));
 if(l===4||l===5&&!q.lamp){const t=Pz(.5,.5,H+ch);cx.fillStyle=C.c;cx.beginPath();cx.moveTo(t[0]-u*.1,t[1]);cx.lineTo(t[0],t[1]-u*.24);cx.lineTo(t[0]+u*.1,t[1]);cx.closePath();cx.fill()}
 if(l===6||l===5&&q.lamp){if(q.lamp){const t=Pz(.5,.5,H+ch),r=u*.105;arLn([t,[t[0],t[1]-u*.1]],C.c,Math.max(1,u*.07));cx.fillStyle='#ffe9ba';cx.beginPath();cx.arc(t[0],t[1]-u*.2,r,0,7);cx.fill();if(!LT()){cx.save();cx.globalCompositeOperation='lighter';arGlow(t[0],t[1]-u*.2,u*.7,'#ffc46b',.3);cx.restore()}}else{const t=Pz(.5,.5,H+ch);cx.fillStyle=C.c;cx.beginPath();cx.arc(t[0],t[1]-u*.06,u*.11,0,7);cx.fill()}}}
function wlPaint(l,m,q){const u=tw,{a,b}=WL,w=b-a;q=q||{post:!wlStraight(m),lamp:0,v:0,d:0};
 // contact shadow, falling to the lower right
 cx.fillStyle=LT()?'rgba(56,44,30,.24)':'rgba(4,6,14,.42)';const sh=(x0,y0,x1,y1)=>poly([P(x0,y0),P(x1+.16,y0),P(x1+.16,y1+.12),P(x0,y1+.12)],cx.fillStyle);sh(m&1?0:a,a,m&4?.84:b,b);if(m&10)sh(a,m&2?0:a,b,m&8?.88:b);
 if(m===5)wlRun(l,-.01,a,1.01,w,1,q);else if(m===10)wlRun(l,a,-.01,w,1.01,0,q);
 else{if(m&1)wlRun(l,-.01,a,WL.pa+.02,w,1,q);if(m&2)wlRun(l,a,-.01,w,WL.pa+.02,0,q)}
 if(q.post){wlPost(l,q);if(wlStraight(m)){if(m===5)wlRun(l,WL.pb,a,1-WL.pb,w,1,{v:0});else wlRun(l,a,WL.pb,w,1-WL.pb,0,{v:0})}}
 if(!wlStraight(m)){if(m&4)wlRun(l,WL.pb-.01,a,1.01-WL.pb,w,1,q);if(m&8)wlRun(l,a,WL.pb-.01,w,1.01-WL.pb,0,q)}
 if(q.d)wlHurt(l,m,q.d)}
// knocked about: cracks and scorch first, then bites out of the top with rubble at the foot
function wlHurt(l,m,d){const u=tw,r=rng(l*17+m*5+d),H=WL.h*u,o=Pz(.5,.77,0);cx.save();cx.globalCompositeOperation='source-atop';
 for(let i=0;i<2+d;i++){const p=[o[0]+(r()-.6)*u*.6,o[1]-r()*H*.7];const g=cx.createRadialGradient(p[0],p[1],0,p[0],p[1],u*.3);g.addColorStop(0,`rgba(8,8,12,${.3+.18*d})`);g.addColorStop(1,'rgba(8,8,12,0)');cx.fillStyle=g;cx.fillRect(p[0]-u*.3,p[1]-u*.3,u*.6,u*.6)}
 cx.strokeStyle='rgba(5,6,10,.85)';cx.lineWidth=Math.max(1,u*.05);for(let i=0;i<2+d;i++){let x=o[0]+(r()-.6)*u*.7,y=o[1]-H*1.05;cx.beginPath();cx.moveTo(x,y);for(let k=0;k<4;k++){x+=(r()-.5)*u*.24;y+=H*.24;cx.lineTo(x,y)}cx.stroke()}cx.restore();
 if(d>1){cx.save();cx.globalCompositeOperation='destination-out';for(let i=0;i<2;i++){const x=o[0]+(i?.16:-.3)*u,y=o[1]-H*1.12-u*.12;cx.beginPath();cx.moveTo(x-u*.17,y-u*.24);cx.lineTo(x-u*.1,y+u*.16);cx.lineTo(x+u*.02,y+u*.08);cx.lineTo(x+u*.07,y+u*.22);cx.lineTo(x+u*.19,y-u*.24);cx.closePath();cx.fill()}cx.restore()}
 const C=wlC(l);for(let i=0;i<d*3;i++){const s=.08+r()*.1;arBox(.1+r()*.75,.78+r()*.16,s,s,0,u*(.05+r()*.07),{t:arSh(C.l,.15),l:C.l,r:C.r,pat:0},{rim:false})}}
// what's left: a low broken footing and rubble, so you can see the gap at a glance
function wlRuin(o){const l=wlLv(o.l),m=((Math.round(o.x*2)*3+Math.round(o.y*2)*7)%4+4)%4;arScaled(o,q=>{const sp=arSprite('wruin|'+l+'|'+m,1,()=>{const u=tw,C=wlC(l),r=rng(l*31+m*11),z=P(.5,.5);cx.save();cx.translate(z[0],z[1]);cx.scale(1,.5);const g=cx.createRadialGradient(0,0,0,0,0,u*.72);g.addColorStop(0,'rgba(6,6,10,.62)');g.addColorStop(1,'rgba(6,6,10,0)');cx.fillStyle=g;cx.fillRect(-u*.8,-u*.8,u*1.6,u*1.6);cx.restore();
  const bits=[];for(let i=0;i<9;i++)bits.push([.08+r()*.74,.08+r()*.74,.1+r()*.16,.08+r()*.14]);bits.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y,s,h],i)=>arBox(x,y,s,s*.8,0,u*h,{t:arMix(i%3?C.l:C.t,'#2c2a30',.35),l:arMix(C.l,'#22222a',.4),r:arMix(C.r,'#12131a',.4),pat:0},{rim:false}))});arBlit(sp,q.x,q.y)})}
// fast draw used by the scene: straight to the cached sprite
function wlDraw(o,alpha){const a=tw,b=th,K=wlKey(o);tw*=.5;th*=.5;try{const sp=arSprite(K[0],1,K[1]);if(alpha!=null&&alpha<1)cx.globalAlpha=alpha;arBlit(sp,o.x*2,o.y*2);if(o.hit>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,o.hit/.15)*.4;arBlit(sp,o.x*2,o.y*2);cx.globalCompositeOperation='source-over'}cx.globalAlpha=1}finally{tw=a;th=b}}
// a selected row: warm light on the ground under it and a moving bright line along the caps. Call after the scene's items.
function drawRow(list){if(!list||!list.length)return;const pu=RM?.7:.55+.35*Math.sin(TIME*5),h=WL.h*tw*.5,S=new Set(list.map(o=>o.x+','+o.y));cx.save();
 cx.beginPath();for(const o of list){const f=foot(o.x,o.y,.5,0);cx.moveTo(f[0][0],f[0][1]);for(let i=1;i<4;i++)cx.lineTo(f[i][0],f[i][1]);cx.closePath()}cx.fillStyle=`rgba(255,214,130,${.12+.1*pu})`;cx.fill();
 const ln=(dy,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.lineCap='round';cx.beginPath();for(const o of list){const c0=P(o.x+.25,o.y+.25);let any=0;for(const [dx,dz] of [[.5,0],[0,.5]])if(S.has((o.x+dx)+','+(o.y+dz))){const e=P(o.x+dx+.25,o.y+dz+.25);cx.moveTo(c0[0],c0[1]-dy);cx.lineTo(e[0],e[1]-dy);any=1}if(!any){cx.moveTo(c0[0]-.5,c0[1]-dy);cx.lineTo(c0[0]+.5,c0[1]-dy)}}cx.stroke()};
 ln(h,'rgba(20,16,8,.45)',tw*.24);ln(h,`rgba(255,226,156,${.6+.4*pu})`,tw*.13);cx.restore()}
// take over from the old painter. arKey, ruin and buildPic all go through these names.
arWall=(l,m,o)=>wlPaint(wlLv(l),m,o&&o.x!=null&&o.t==='wall'?wlVar(o,m):null);
{const k0=arKey,r0=ruin;arKey=o=>o.t==='wall'?wlKey(o):k0(o);ruin=o=>o.t==='wall'?wlRuin(o):r0(o)}
