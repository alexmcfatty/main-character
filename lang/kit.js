/* ============================ THE SCENE KIT ============================
   Every situation is a place with a person in it. A place is one line in PLACES:
     karim counter dawn sea lm:basilica      who | which set | hour | weather and options
   Nothing is an image. The parts:
   LAND    one row per country: sky, haze, ink, key light and accent, by night and by day.
   SETS    the stages: counter desk platform street market water room carriage terrace
           park gym kitchen office hills. Each paints five sheets (sky far mid who fore) that the
           camera moves at different speeds.
   MARK    landmarks, used only where they really stand.
   PEOPLE  CAST has one line per person: id|name|sex+age|skin|head|hair/colour|extras|wear/colour.
           skin 1 (fairest) to 7. 45+ gets a cheek fold, 60+ eye lines. portrait() draws them,
           lit from the same side as the room; rig() makes one of them blink, talk and react.
   PROPS   things that land on the counter when you ask for them.
   Light comes from gradients only, no blur filters, so it's cheap on a phone.
   Light theme isn't a filter: it's the same place in daytime.
   ====================================================================== */
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=hx(a),y=hx(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const LAND={ // night: sky top, middle, horizon | haze | ink | key light | accent      day: the same
 fr:{n:['#0f1b28','#3c5364','#e09a62','#80705f','#0a0e13','#ffc78c','#b4523a'],d:['#8fb9cd','#cfe0df','#fde3b8','#e4dccb','#2a3a44','#fff0cf','#b4523a']},
 ja:{n:['#0c1522','#2f4659','#cf9f92','#6c7680','#080c12','#ffd2a6','#b8402f'],d:['#a9c3cc','#dbe4e1','#f6d9cd','#e2e2dc','#2c363e','#fff3df','#b8402f']},
 zh:{n:['#071613','#1d4a43','#cf8a45','#4f7065','#050c0b','#ffbe6e','#c23a2a'],d:['#9cc4b6','#d3e4d6','#f8deae','#dbe3d3','#21382f','#fff0c8','#c23a2a']},
 sv:{n:['#0e2030','#4a7387','#f0d3a2','#7c93a0','#08111a','#ffe0ad','#a8452f'],d:['#9cc3d8','#d2e5ea','#fbedcb','#dde6e8','#24404f','#fff6de','#a8452f']},
 es:{n:['#26140f','#8f4128','#f5b05a','#9a6547','#120907','#ffc873','#d0562c'],d:['#8fbfd6','#dfe6d6','#ffdc9a','#eddcc0','#43302a','#fff0c4','#c74f27']},
 de:{n:['#10191a','#3b5452','#dcb574','#6b7a72','#080d0d','#ffd48c','#9c7a2c'],d:['#a5bec0','#d6e0d8','#f6e5b9','#dfe1d4','#29383a','#fff4d2','#8d6d22']},
 it:{n:['#1f1a17','#75523f','#f0b681','#8f7862','#100c09','#ffcd96','#6f7a3c'],d:['#9fc0c9','#e3e4d5','#ffdcb0','#eaddc7','#3d3a30','#fff0d2','#6f7a3c']}};
function pal(l,tod,light){let[a,b,c,h,k,key,acc]=LAND[l][light?'d':'n'];
 if(!light&&tod==='night'){a=mix(a,'#04060a',.6);b=mix(b,'#070a10',.62);c=mix(c,'#141414',.62);h=mix(h,'#0c1014',.6)}
 if(!light&&tod==='dawn'){b=mix(b,c,.18);c=mix(c,'#fff0dd',.22)}
 if(light&&tod==='night'){a=mix(a,'#7f97a3',.35);c=mix(c,'#ffffff',.2)}
 const o={a,b,c,h,k,key,acc,l,tod,light,f:d=>mix(k,h,d),t:null,wall:d=>light?mix(mix(h,'#fff6e6',.4),mix(k,'#8a6b4c',.6),.05+(1-d)*.42):mix(k,h,d*.42)};return o}
let PN=0;
class Pen{constructor(){this.id='p'+(++PN);this.n=0;this.o=''}
 add(s){this.o+=s;return this}
 p(d,f,x=''){return this.add(`<path d="${d}" fill="${f}" ${x}/>`)}
 r(x,y,w,h,f,q=0,e=''){return this.add(`<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+w.toFixed(1)}" height="${+h.toFixed(1)}" fill="${f}"${q?` rx="${q}"`:''} ${e}/>`)}
 c(x,y,r,f,e=''){return this.add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`)}
 l(d,s,w=1,e=''){return this.add(`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${e}/>`)}
 lin(x1,y1,x2,y2,...st){const i=this.id+'g'+(this.n++);this.add(`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`);return`url(#${i})`}
 glow(x,y,r,c,a=.6,sq=1){const i=this.id+'g'+(this.n++);return this.add(`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".25" stop-color="${c}" stop-opacity="${a*.5}"/><stop offset=".6" stop-color="${c}" stop-opacity="${a*.13}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*sq}" fill="url(#${i})"/>`)}
 g(t,fn){this.add(`<g transform="${t}">`);fn(this);return this.add('</g>')}}
// ---------- parts ----------
function sky(p,P,sx=280,sy=380,hz=430){p.r(-60,-60,510,960,p.lin(0,0,0,hz,[0,P.a],[.55,P.b],[1,P.c]));p.glow(sx,sy,250,P.key,P.light?.75:P.tod==='night'?.16:.62)}
function houses(p,o){ // a row of buildings: o={x0,x1,y,h:[lo,hi],w:[lo,hi],roof,fill,win,lit,seed}
 const R=seeded(o.seed||7);let x=o.x0;while(x<o.x1){const w=o.w[0]+R()*(o.w[1]-o.w[0]),h=o.h[0]+R()*(o.h[1]-o.h[0]),t=o.y-h,q=w*.5;
  const top={flat:'',gable:`M${x},${t}L${x+q},${t-w*.62}L${x+w},${t}Z`,low:`M${x-3},${t}L${x+q},${t-w*.22}L${x+w+3},${t}Z`,mansard:`M${x},${t}L${x+4},${t-13}L${x+w-4},${t-13}L${x+w},${t}Z`,eave:`M${x-6},${t+2}Q${x+4},${t-2} ${x+9},${t-11}L${x+w-9},${t-11}Q${x+w-4},${t-2} ${x+w+6},${t+2}Z`}[o.roof]||'';
  p.r(x,t,w+.6,h+2,o.fill);if(top)p.p(top,o.fill);if(o.roof==='mansard'&&R()>.4)p.r(x+w*.7,t-20,4,10,o.fill);
  if(o.win){const s=o.ws||3.4,gx=o.gx||s*2.5,gy=o.gy||s*3;for(let a=x+gx*.6;a<x+w-s*1.4;a+=gx)for(let b=t+gy*.6;b<o.y-gy*.5;b+=gy)if(R()<(o.lit||.3))p.r(a,b,s,s*1.5,o.win,0,`opacity="${(.35+R()*.6).toFixed(2)}"`)}
  x+=w+(o.gap||0)*R()}}
const ROOF={fr:'mansard',ja:'eave',zh:'flat',sv:'gable',es:'flat',de:'gable',it:'low'};
const HILL={fr:'M-60,4V-28C20,-44 90,-34 160,-52C240,-66 320,-40 460,-34V4Z',ja:'M-60,4V-34C10,-62 60,-38 120,-58C190,-84 250,-44 310,-60C360,-70 410,-46 460,-40V4Z',zh:'M-60,4V-30C0,-52 70,-36 140,-56C210,-70 290,-38 460,-50V4Z',sv:'M-60,4V-22C10,-34 60,-26 120,-32C200,-42 300,-26 460,-34V4Z',es:'M-60,4V-24C30,-60 90,-44 150,-62C230,-84 300,-50 460,-44V4Z',de:'M-60,4V-26C40,-40 120,-30 200,-44C280,-54 340,-36 460,-30V4Z',it:'M-60,4V-30C20,-62 80,-48 140,-56C220,-70 300,-60 460,-40V4Z'};
const MARK={basilica:(p,f,m)=>{p.p('M-60,4V-34C0,-40 60,-52 112,-74C140,-86 170,-92 196,-92C232,-92 262,-66 310,-50C350,-38 400,-34 460,-30V4Z',f);p.p('M172,-90V-104H180V-112H200V-104H206V-128H205L205,-131H208V-146L212,-153L216,-146V-131H219V-128H218V-90ZM181,-112Q190,-124 199,-112ZM211,-153V-166H213V-153Z',f)},
 eiffel:(p,f,m)=>p.p('M176,4C188,-20 197,-56 200,-104H198V-108H200.500L202,-150L203.500,-108H206V-104H204C207,-56 216,-20 228,4H214C212,-10 208,-16 202,-16C196,-16 192,-10 190,4ZM193,-46H211V-42H193Z',m),
 fuji:(p,f,m,P)=>{p.p('M-60,4V-20C40,-34 90,-80 140,-128Q150,-136 158,-131Q168,-138 176,-128C230,-74 300,-30 460,-18V4Z',f);p.p('M122,-110L140,-128Q150,-136 158,-131Q168,-138 176,-128L194,-109L182,-114L172,-104L160,-114L148,-103L138,-113Z',mix(f,P.light?'#ffffff':P.c,P.light?.7:.45))},
 pagoda:(p,f,m)=>{for(let i=0;i<5;i++){const a=30-i*3.6,b=-20-i*19;p.p(`M${302-a},${b}Q${302-a+8},${b-4} ${302-a+13},${b-9}H${302+a-13}Q${302+a-8},${b-4} ${302+a},${b}Z`,m);p.r(302-a*.5,b-1,a,14,m)}p.r(301,-128,2.4,24,m)},
 karst:(p,f)=>p.p('M-60,4V-60Q-30,-92 0,-60Q14,-30 34,-38Q56,-128 84,-122Q108,-118 120,-50Q140,-24 156,-44Q172,-96 192,-92Q214,-90 226,-34Q260,-20 280,-52Q300,-104 326,-98Q350,-92 362,-40L460,-26V4Z',f),
 towers:(p,f,m,P,w)=>{p.p('M262,4V-96H268V-122H274V-150H277V-176H279V-150H282V-122H288V-96H294V4Z',m);houses(p,{x0:-20,x1:250,y:4,h:[24,86],w:[18,34],roof:'flat',fill:m,win:w,lit:.28,ws:2.4,seed:31})},
 spire:(p,f,m)=>{p.p('M206,4V-74H210L218,-100L221,-168L224,-100L232,-74H236V4Z',m);p.p('M96,4V-52H92L104,-66L116,-52H112V4Z',m)},
 church:(p,f,m)=>p.p('M250,4V-58H254L262,-92L270,-58H274V-34L292,-46L310,-34V4Z',m),
 giralda:(p,f,m)=>p.p('M228,4V-96H224V-101H230V-124H227V-128H234V-140L240,-150L246,-140V-128H253V-124H250V-101H256V-96H252V4Z',m),
 dome:(p,f,m)=>p.p('M120,4V-46H126Q128,-74 148,-78V-86H150V-78Q170,-74 172,-46H178V4Z',m),
 koln:(p,f,m)=>p.p('M196,4V-60H200V-96L209,-160L218,-96V-72H226V-96L235,-160L244,-96V-60H248V4Z',m),
 tv:(p,f,m)=>{p.p('M62,4V-90H60V-96H63L65,-150L67,-96H70V-90H68V4Z',m);p.c(65,-96,7,m)},
 duomo:(p,f,m)=>{p.p('M170,4V-52H174V-62C174,-94 194,-108 212,-112V-122H216V-112C234,-108 254,-94 254,-62V-52H258V4Z',m);p.p('M284,4V-112H282V-116H302V-112H300V4Z',m)},
 cypress:(p,f,m)=>[40,58,330,344].forEach((x,i)=>p.p(`M${x},4Q${x-8},-30 ${x},${-62-i*4}Q${x+8},-30 ${x},4Z`,m)),
 volcano:(p,f)=>p.p('M-60,4V-16C40,-30 80,-62 118,-100Q126,-106 134,-100L146,-92C156,-96 170,-108 184,-104C230,-70 300,-24 460,-14V4Z',f),
 peaks:(p,f,m,P)=>{p.p('M-60,4V-50L-10,-96L30,-70L84,-150L128,-104L150,-120L214,-54L262,-92L322,-160L364,-110L400,-126L460,-60V4Z',f);p.p('M84,-150L62,-116L78,-120L88,-108L98,-122L110,-122ZM322,-160L300,-126L314,-130L326,-116L336,-130L350,-128Z',mix(f,P.light?'#ffffff':P.c,P.light?.8:.5))}};
const HOMELM={fr:'basilica',ja:'fuji+pagoda',zh:'karst+towers',sv:'spire',es:'giralda+dome',de:'koln+tv',it:'duomo+cypress'};
function skyline(p,P,y,s=1,o={}){const F=d=>P.f(d),w=P.light?mix(P.key,'#ffffff',.4):P.key,far=F(P.light?.82:.8),md=F(P.light?.62:.5),nr=F(P.light?.42:.26),L=P.l,M=(o.lm||'').split('+').filter(x=>MARK[x]);
 p.g(`translate(${o.x||0} ${y}) scale(${s})`,()=>{if(!M.some(x=>/basilica|fuji|karst|volcano|peaks/.test(x)))p.p(HILL[L],far);M.forEach(x=>MARK[x](p,far,md,P,w));
 if(!o.bare)houses(p,{x0:-60,x1:460,y:6,h:L==='zh'&&!o.low?[18,64]:[10,34],w:L==='zh'&&!o.low?[16,32]:[20,40],roof:L==='zh'&&o.low?'eave':ROOF[L],fill:nr,win:w,lit:P.light?.12:.3,ws:2.4,seed:(o.seed||11)})})}
function water(p,P,y,h,sx=280){p.r(-60,y,510,h,p.lin(0,y,0,y+h,[0,mix(P.c,P.b,.45)],[.4,mix(P.b,P.a,.4)],[1,P.f(.1)]));const R=seeded(5);for(let i=0;i<34;i++){const t=R(),yy=y+2+t*t*h*.9,w=6+R()*38*(.4+t),x=sx+(R()-.5)*(60+t*260)-w/2;p.r(x,yy,w,.8+t*1.2,P.key,1,`opacity="${(.5-.38*Math.abs(x+w/2-sx)/190).toFixed(2)}"`)}}
function lamp(p,P,x,y,o={}){const s=o.s||1;p.l(`M${x},-60V${y-20*s}`,P.k,1.6);p.glow(x,y+4,130*s,P.key,P.light?.35:.55);p.p(`M${x-24*s},${y}Q${x-20*s},${y-20*s} ${x-4*s},${y-23*s}H${x+4*s}Q${x+20*s},${y-20*s} ${x+24*s},${y}Z`,o.c||mix(P.k,P.acc,.25));p.r(x-20*s,y-1,40*s,2.6,P.light?'#fff7e2':mix(P.key,'#ffffff',.35),1)}
function bulbs(p,P,pts,o={}){pts.forEach(([x1,y1,x2,y2,n,sag])=>{const cx=(x1+x2)/2,cy=(y1+y2)/2+sag*2;p.l(`M${x1},${y1}Q${cx},${cy} ${x2},${y2}`,P.k,1.1);for(let i=1;i<n;i++){const t=i/n,x=(1-t)*(1-t)*x1+2*t*(1-t)*cx+t*t*x2,y=(1-t)*(1-t)*y1+2*t*(1-t)*cy+t*t*y2,s=o.s||1;
  if(o.lantern){p.glow(x,y+13*s,40*s,o.c||P.acc,.42);p.p(`M${x-5*s},${y+3*s}H${x+5*s}C${x+15*s},${y+7*s} ${x+15*s},${y+20*s} ${x+5*s},${y+24*s}H${x-5*s}C${x-15*s},${y+20*s} ${x-15*s},${y+7*s} ${x-5*s},${y+3*s}Z`,p.lin(x-13*s,0,x+13*s,0,[0,mix(o.c||P.acc,P.k,.35)],[.45,mix(o.c||P.acc,P.key,.55)],[1,mix(o.c||P.acc,P.k,.3)]));p.l(`M${x},${y+24*s}v${7*s}`,mix(P.acc,P.key,.3),1.2)}
  else{p.glow(x,y+4,17*s,P.key,.6);p.c(x,y+4,2.1*s,mix(P.key,'#ffffff',.45))}}})}

const SKIN=[0,['#f4d2b8','#dba283','#8c4a3b','#c9705f'],['#ebbf9b','#cb8f6b','#7e4431','#bd6552'],['#dda97d','#b67b53','#6d3b27','#ad5a47'],['#c98f62','#9c6540','#57301f','#9b4d3e'],['#aa7049','#7d4b2f','#41231a','#8c4539'],['#875434','#5e3722','#2f1a12','#7a3a31'],['#643f2a','#422719','#1f110c','#6b332c']];
const HAIRC={black:['#1b181b','#37323a'],dark:['#2f211d','#523a30'],brown:['#573626','#7d5139'],fair:['#c1935a','#dcb67e'],red:['#96432a','#bf6340'],grey:['#83828a','#aaa9af'],white:['#cfcbc6','#ebe7e1']};
const WEARC={ink:'#23262e',navy:'#2b3a57',teal:'#2b5a5b',olive:'#5b6040',brick:'#9a4a35',sand:'#cdb48e',cream:'#e9dfcd',brass:'#b98f45',plum:'#5d3547',sky:'#8fabbb',rose:'#c08078',grey:'#6f747c',forest:'#2f4a3b',white:'#eeeae3'};
const HEAD={oval:[65,68,53,290,332],square:[67,70,62,297,333],long:[62,64,53,300,342],round:[68,74,63,288,327],heart:[67,69,48,286,331],broad:[69,76,71,296,335]};
let UID=0;
/* hair: [behind the head, on the head, lit plane]. Drawn for a 68-wide temple and scaled to the head. */
const HAIR={
crop:['','M129 206C122 150 130 92 198 82C262 76 281 134 271 206L263 200C264 176 260 160 250 148C222 156 178 154 152 142C142 156 138 178 137 200Z','M143 146C146 112 170 94 204 90C186 102 172 118 168 146C158 146 150 144 143 146Z'],
buzz:['','M132 196C124 142 144 95 200 94C256 95 276 142 268 196L261 186C260 162 252 146 240 138C214 130 184 130 160 138C148 146 141 164 139 186Z',''],
fade:['','M139 160C134 112 150 72 206 70C262 72 272 116 262 162C256 150 250 144 244 142C216 148 180 146 156 138C148 144 143 150 139 160Z','M150 134C152 104 172 84 204 80C188 94 178 112 176 138C166 138 158 136 150 134Z'],
curls:['','M130 204C112 190 116 164 124 154C112 134 124 112 142 108C144 86 172 76 188 84C204 66 236 72 242 90C264 88 278 108 272 126C288 140 286 166 276 174C280 188 276 198 270 206L263 196C264 178 258 164 246 156C234 164 222 152 210 158C196 164 184 150 172 158C160 160 146 158 143 170C138 180 138 190 137 198Z','M134 150C126 134 138 118 152 118C156 100 176 92 190 96C178 106 176 116 178 126C164 126 156 136 158 148C148 146 140 148 134 150Z'],
side:['','M130 206C120 150 128 86 200 78C264 74 282 130 271 206L263 198C264 176 260 156 246 140C214 144 186 134 168 112C166 132 154 146 142 156C138 172 138 188 137 200Z','M168 112C180 98 206 90 232 94C222 100 214 112 214 138C194 134 178 124 168 112Z'],
quiff:['','M130 206C124 164 128 138 138 122C132 92 164 58 216 62C262 64 284 108 271 206L263 198C264 176 260 156 250 146C222 138 184 142 158 134C146 146 138 174 137 200Z','M144 118C142 94 174 70 212 72C190 82 176 100 176 134C164 134 150 128 144 118Z'],
slick:['','M130 206C120 142 138 84 200 82C262 84 280 142 270 206L263 198C264 172 256 144 240 130C214 118 186 118 162 130C146 144 138 172 137 200Z','M150 134C160 104 182 90 206 90C190 100 180 110 176 122C166 124 158 128 150 134Z'],
mop:['M124 190C108 236 116 272 130 288L270 288C286 270 290 236 276 190Z','M128 236C112 190 112 100 196 78C270 72 292 130 276 236C272 246 264 244 264 234C268 200 262 170 246 152C240 164 226 168 216 166C222 158 222 148 220 140C204 162 176 172 152 172C142 190 142 214 138 234C136 246 130 244 128 236Z','M140 162C136 122 162 94 204 88C186 106 178 126 176 162C160 168 148 168 140 162Z'],
bald:['','',''],
recede:['','M130 212C122 176 128 140 150 118C146 140 146 158 140 172C138 188 138 196 137 206ZM270 212C278 176 272 140 250 118C254 140 254 158 260 172C262 188 262 196 263 206Z',''],
bob:['M126 180C108 220 112 280 122 306C150 318 250 318 278 306C290 280 292 220 274 180Z','M122 292C104 220 106 96 200 80C294 90 296 220 278 292C270 300 262 296 262 286C268 230 266 180 236 136C214 160 168 166 146 176C140 210 140 250 140 286C138 296 128 300 122 292Z','M126 230C118 160 142 108 200 96C168 118 152 142 146 176C138 206 138 226 136 252C130 250 128 242 126 230Z'],
long:['M128 160C96 250 104 350 98 420C140 440 262 440 304 420C296 350 306 250 272 160Z','M118 372C98 270 104 100 200 80C298 98 304 270 284 372C270 372 264 340 264 306C268 240 262 176 206 120C160 160 140 210 138 306C136 340 130 372 118 372Z','M124 300C114 200 130 122 196 98C162 126 140 172 134 232C130 262 132 290 124 300Z'],
wavy:['M130 160C92 210 112 250 94 296C82 342 104 372 96 410C140 434 262 434 306 410C298 372 322 342 306 296C290 250 310 210 270 160Z','M114 360C88 330 116 296 104 262C92 214 112 96 192 78C292 74 306 206 296 262C286 296 312 330 288 360C268 340 282 300 268 268C274 214 262 160 230 122C206 156 160 172 142 188C132 216 138 246 132 268C120 300 134 340 114 360Z','M116 246C108 180 136 112 192 94C164 122 146 150 142 188C132 212 134 232 126 256C122 256 118 252 116 246Z'],
fringe:['M126 170C102 250 108 330 104 392C150 408 250 408 298 392C292 330 300 250 274 170Z','M116 350C98 260 100 92 200 78C300 92 302 260 286 350C272 350 264 320 264 290C268 250 268 214 262 188C222 180 178 180 140 188C134 214 134 250 138 290C138 320 130 350 116 350Z','M124 250C116 170 140 108 196 94C170 116 160 146 158 184L140 188C132 214 134 236 130 256Z'],
bun:['M168 84C160 46 188 30 206 32C234 34 246 58 236 86Z','M131 204C118 146 138 82 202 80C264 82 284 146 269 204L263 192C262 166 254 146 236 130C210 146 172 150 148 150C140 164 138 180 137 194Z','M146 142C152 112 174 94 204 92C188 104 176 120 172 148C162 150 152 148 146 142Z'],
knot:['M264 250C292 240 306 262 298 284C288 304 262 302 254 284Z','M130 214C114 146 138 82 202 80C268 82 286 150 270 214L264 200C264 170 252 146 224 126C200 152 162 160 144 176C138 188 138 200 137 206Z','M140 162C144 118 172 96 206 92C182 106 166 128 162 160C152 166 144 168 140 162Z'],
tail:['M256 150C310 160 318 250 302 330C296 360 280 376 268 380C280 330 276 270 256 236Z','M131 204C118 146 138 82 202 80C264 82 284 146 269 204L263 192C262 166 252 146 232 130C206 142 170 144 150 144C140 160 138 180 137 194Z','M146 140C152 110 174 94 204 92C188 104 178 118 174 142C162 144 152 144 146 140Z'],
pixie:['','M130 220C116 160 122 84 200 76C272 78 290 140 272 220C268 224 264 218 263 208C264 184 262 170 256 158C232 168 200 158 188 142C180 160 160 172 144 176C138 190 140 206 136 216C134 224 131 224 130 220Z','M134 172C132 124 160 94 204 88C186 104 180 124 188 142C178 160 158 172 134 172Z'],
afro:['M100 178C78 92 132 38 200 38C270 38 324 94 302 180C298 230 268 252 252 254L148 254C130 250 106 230 100 178Z','M128 208C100 150 130 70 200 66C270 70 300 150 272 208L263 194C262 172 256 158 242 150C216 142 184 142 158 150C144 158 138 172 137 194Z','M112 170C104 104 146 58 196 52C160 78 140 110 138 158C132 170 126 178 124 188C118 184 114 178 112 170Z'],
locs:['M122 170C98 230 110 300 108 362C116 376 126 372 128 360L136 300L264 300L272 360C274 374 286 376 292 362C288 300 302 230 278 170Z','M118 330C102 250 100 96 200 78C300 96 300 250 284 330C278 340 270 336 270 326C272 260 270 190 240 142L226 156L214 138L198 160L186 140L168 166L156 156C140 200 134 260 134 326C132 338 122 340 118 330Z','M124 236C118 170 138 114 186 96C160 126 146 160 142 200C138 214 132 232 124 236Z'],
perm:['M118 214C96 190 100 156 114 146C104 116 130 88 152 90C168 66 206 64 220 76C250 64 280 88 280 110C304 124 302 160 288 172C300 194 290 216 278 226C260 240 140 240 118 214Z','M132 206C108 200 100 172 114 146C104 116 130 88 152 90C168 66 206 64 220 76C250 64 280 88 280 110C304 124 302 172 269 206L263 194C262 180 256 172 246 170C234 178 222 164 210 170C196 176 186 162 174 170C160 172 146 172 142 180C138 188 138 192 137 196Z','M120 168C112 146 126 122 146 122C152 102 174 92 192 98C176 108 172 118 172 128C158 126 148 134 148 142C136 142 128 154 120 168Z'],
cap:['','M130 206C124 184 126 160 130 146L270 146C275 160 276 184 270 206L263 196L261 166L140 166L137 196Z',''],
beanie:['','M130 206C124 184 126 160 130 146L270 146C275 160 276 184 270 206L263 196L261 166L140 166L137 196Z',''],
scarf:['','','']};
/* wear: what sits over the body shape. c colour, d darker, l lighter, k skin, n neck half-width */
const WEAR={
tee:o=>({neck:`M${200-o.n-13} 377C${200-o.n+4} 408 ${200+o.n-4} 408 ${200+o.n+13} 377Z`,over:`<path d="M${200-o.n-13} 377C${200-o.n+4} 410 ${200+o.n-4} 410 ${200+o.n+13} 377" fill="none" stroke="${o.d}" stroke-width="6"/>`}),
stripe:o=>({neck:`M${200-o.n-20} 380C${200-o.n+4} 404 ${200+o.n-4} 404 ${200+o.n+20} 380Z`,over:`<g clip-path="url(#${o.b})" fill="none" stroke="${o.a}" stroke-width="8">${[424,448,472,496,520,544,568,592,616,640,664,688,712,736].map(y=>`<path d="M20 ${y+16}C100 ${y-2} 300 ${y-2} 380 ${y+16}"/>`).join('')}</g>`}),
scoop:o=>({neck:`M${200-o.n-26} 384C${200-o.n-4} 432 ${200+o.n+4} 432 ${200+o.n+26} 384L${200+o.n} 366L${200-o.n} 366Z`,over:''}),
knit:o=>({neck:`M${200-o.n-12} 376C${200-o.n+4} 402 ${200+o.n-4} 402 ${200+o.n+12} 376Z`,over:`<path d="M${200-o.n-15} 376C${200-o.n+2} 412 ${200+o.n-2} 412 ${200+o.n+15} 376" fill="none" stroke="${o.l}" stroke-width="13"/><path d="M96 470L90 760M304 470L310 760" stroke="${o.d}" stroke-width="4"/>`}),
roll:o=>({neck:'',over:`<path d="M${200-o.n-6} 336C${200-o.n+10} 350 ${200+o.n-10} 350 ${200+o.n+6} 336L${200+o.n+14} 392C${200+o.n-6} 408 ${200-o.n+6} 408 ${200-o.n-14} 392Z" fill="${o.l}"/><path d="M${200+6} 347C${200+o.n-10} 348 ${200+o.n} 342 ${200+o.n+6} 336L${200+o.n+14} 392C${200+o.n} 402 ${200+20} 405 ${200+4} 405Z" fill="${o.d}"/>`}),
shirt:o=>({neck:`M${200-o.n-8} 372L200 446L${200+o.n+8} 372Z`,over:`<path d="M${200-o.n-10} 362L${200-o.n-26} 388L${200-24} 440L200 424Z" fill="${o.l}"/><path d="M${200+o.n+10} 362L${200+o.n+26} 388L${200+24} 440L200 424Z" fill="${o.d}"/><path d="M200 426V760" stroke="${o.d}" stroke-width="3"/>`}),
uniform:o=>({neck:'',over:`<path d="M${200-o.n-6} 360L200 414L${200+o.n+6} 360L${200+o.n+20} 392L214 428L200 414L186 428L${200-o.n-20} 392Z" fill="${o.l}"/><path d="M200 412L189 424L195 440L186 560L200 580L214 560L205 440L211 424Z" fill="${o.a}"/><path d="M268 462h40v14h-40z" fill="${o.a}" opacity=".8"/>`}),
apron:o=>({base:o.under,neck:`M${200-o.n-10} 374C${200-o.n+4} 406 ${200+o.n-4} 406 ${200+o.n+10} 374Z`,over:`<path d="M${200-o.n-10} 376C${200-o.n+4} 408 ${200+o.n-4} 408 ${200+o.n+10} 376" fill="none" stroke="${mix(o.under,'#000000',.22)}" stroke-width="5"/><path d="M${200-o.n-16} 372L${200-o.n-4} 370L152 474L140 474ZM${200+o.n+16} 372L${200+o.n+4} 370L248 474L260 474Z" fill="${o.d}"/><path d="M134 468H266L278 760H122Z" fill="${o.c}"/><path d="M134 468H266L267 478H133Z" fill="${o.l}"/>`}),
vest:o=>({base:o.under,neck:`M${200-o.n-8} 372L200 430L${200+o.n+8} 372Z`,over:`<path d="M${200-o.n-8} 362L${200-o.n-22} 386L178 430L200 414Z" fill="${mix(o.under,'#ffffff',.3)}"/><path d="M${200+o.n+8} 362L${200+o.n+22} 386L222 430L200 414Z" fill="${mix(o.under,'#000000',.14)}"/><path d="M${200-o.n-34} 384L200 480L${200+o.n+34} 384L330 396L330 760H70L70 396Z" fill="${o.c}" clip-path="url(#${o.b})"/><path d="M200 480V760" stroke="${o.d}" stroke-width="3"/>`}),
blazer:o=>({base:o.under,neck:`M${200-o.n-10} 374C${200-o.n+6} 412 ${200+o.n-6} 412 ${200+o.n+10} 374Z`,over:`<path d="M${200-o.n-20} 374L186 760H-80V380Z" fill="${o.c}" clip-path="url(#${o.b})"/><path d="M${200+o.n+20} 374L208 760H480V380Z" fill="${o.c}" clip-path="url(#${o.b})"/><path d="M${200-o.n-22} 372L${200-o.n-48} 398L128 446L146 452L140 468L188 580L${200-o.n-8} 420Z" fill="${o.l}"/><path d="M${200+o.n+22} 372L${200+o.n+48} 398L272 446L254 452L260 468L206 580L${200+o.n+8} 420Z" fill="${o.d}"/>`}),
coat:o=>({neck:'',over:`<path d="M${200-o.n-22} 372L120 470L186 760H-80V380Z" fill="${o.l}" opacity=".35" clip-path="url(#${o.b})"/><path d="M${200-o.n-16} 350C${200-20} 384 ${200+20} 384 ${200+o.n+16} 350C${200+o.n+34} 372 ${200+o.n+28} 400 ${200+o.n+10} 408C${200+10} 424 ${200-20} 420 ${200-o.n-14} 406C${200-o.n-32} 394 ${200-o.n-30} 366 ${200-o.n-16} 350Z" fill="${o.a}"/><path d="M196 414L232 408L248 520L206 526Z" fill="${mix(o.a,'#000000',.2)}"/>`}),
hoodie:o=>({neck:`M${200-o.n-8} 374C${200-o.n+8} 404 ${200+o.n-8} 404 ${200+o.n+8} 374Z`,over:`<path d="M${200-o.n-10} 352C${200-o.n-50} 372 ${200-o.n-44} 410 190 440L200 416C${200-o.n+2} 404 ${200-o.n-8} 384 ${200-o.n-4} 362Z" fill="${o.l}"/><path d="M${200+o.n+10} 352C${200+o.n+50} 372 ${200+o.n+44} 410 210 440L200 416C${200+o.n-2} 404 ${200+o.n+8} 384 ${200+o.n+4} 362Z" fill="${o.d}"/><path d="M186 436L182 496M214 436L218 490" stroke="${o.a}" stroke-width="4" stroke-linecap="round"/>`})};

function parse(line){const p=line.split('|').map(s=>s.trim()),[hair,hc]=p[5].split('/'),[wear,wc]=p[7].split('/'),ex={};p[6].split(/\s+/).forEach(x=>{const[a,b]=x.split(':');if(a)ex[a]=b?+b:1});
 return{id:p[0],name:p[1],f:p[2][0]==='f',age:+p[2].slice(1),skin:+p[3],head:p[4],hair,hc,ex,wear,wc,at:p[8]}}

function portrait(r,o={}){if(typeof r==='string')r=parse(r);const u='p'+(++UID),[L,S,D,LP]=SKIN[r.skin],[H,HL]=HAIRC[r.hc],[t,c,j0,jy,b]=HEAD[r.head],ex=r.ex,old=r.age>=60,mid=r.age>=45,j=j0+(old?3:0)-(r.f?4:0),n=r.f?30:41,W=WEARC[r.wc];
 const x=200,fx=195,sc=t/68,LN=D,brC=r.hc==='white'||r.hc==='grey'?mix(H,D,.35):r.hc==='fair'?mix(H,D,.45):mix(H,D,.12);
 const head=`M${x-t} 190C${x-t} 128 ${x-48} 98 ${x} 98C${x+48} 98 ${x+t} 128 ${x+t} 190C${x+t} 206 ${x+c} 214 ${x+c} 232C${x+c} 258 ${x+j+5} ${jy-20} ${x+j} ${jy}C${x+j-9} ${jy+22} ${x+(r.f?20:27)} ${b} ${x} ${b}C${x-(r.f?20:27)} ${b} ${x-j+9} ${jy+22} ${x-j} ${jy}C${x-j-5} ${jy-20} ${x-c} 258 ${x-c} 232C${x-c} 214 ${x-t} 206 ${x-t} 190Z`;
 const sh=r.f?158:194,body=`M${x-n} 366C${x-n-12} 382 ${x-sh+34} 390 ${x-sh+10} 408C${x-sh-10} 424 ${x-sh-20} 470 ${x-sh-26} 760H${x+sh+26}C${x+sh+20} 470 ${x+sh+10} 424 ${x+sh-10} 408C${x+sh-34} 390 ${x+n+12} 382 ${x+n} 366Z`;
 const w=WEAR[r.wear]({c:W,d:mix(W,'#0a0a14',.3),l:mix(W,'#fff4e0',.16),n,b:u+'b',a:r.wc==='white'||r.wc==='cream'?'#2b3a57':'#e9dfcd',under:r.wc==='ink'||r.wc==='navy'||r.wc==='teal'||r.wc==='forest'?'#e6dcc9':'#2b2d34'}),base=w.base||W;
 const [hb,hf,hh]=HAIR[r.hair],HS=`transform="translate(${200-200*sc} 0) scale(${sc} 1)"`;
 // features
 const es=ex.eye||2,eh=[0,11,9.6,7.6][es]*(old?.88:1),ew=r.f?17:16,ex1=31,ey=217;
 const up=`M${-ew} 2C${-ew*.6} ${-eh} ${ew*.45} ${-eh-1.5} ${ew} -1`,eye=`${up}C${ew*.5} ${eh*.75} ${-ew*.5} ${eh*.85} ${-ew} 2Z`;
 const ir=mix(H,'#241410',.6),scl=mix('#fbf4ea',S,.16+(r.skin>4?.1:0));
 const oneEye=(m)=>`<g transform="translate(${fx+m*ex1} ${ey})"><g transform="scale(${m} 1)"><path d="M${-ew-2} 0C${-ew*.7} ${-eh-9} ${ew*.6} ${-eh-10} ${ew+4} -3C${ew*.4} ${-eh+1} ${-ew*.5} ${-eh+2} ${-ew-2} 0Z" fill="${S}" opacity="${m>0?.95:.6}"/></g><g class="eo"><g transform="scale(${m} 1)"><path d="${eye}" fill="${scl}"/></g><g clip-path="url(#${u}${m>0?'r':'l'})"><g class="ir"><circle r="8.2" cy="-1" fill="${ir}"/><circle r="2.1" cx="-2.8" cy="-4" fill="#fff" opacity=".9"/></g></g><g transform="scale(${m} 1)" fill="none" stroke="${mix(LN,'#120a0a',.55)}" stroke-linecap="round"><path d="${up}" stroke-width="${r.f?3.6:2.9}"/>${r.f?`<path d="M${ew-1} -1.500L${ew+5} -6" stroke-width="2.800"/>`:''}</g></g><g class="ec" transform="scale(${m} 1)"><path d="M${-ew} 1C${-ew*.5} 7 ${ew*.5} 7 ${ew+1} 0" fill="none" stroke="${mix(LN,'#120a0a',.5)}" stroke-width="3.200" stroke-linecap="round"/></g><g class="eh" transform="scale(${m} 1)"><path d="M${-ew} 4C${-ew*.5} -6 ${ew*.5} -7 ${ew+1} 2" fill="none" stroke="${mix(LN,'#120a0a',.5)}" stroke-width="3.760" stroke-linecap="round"/></g>${mid?`<path d="M${-ew+2} 13C-5 17 6 17 ${ew-3} 12" fill="none" stroke="${S}" stroke-width="2.500" stroke-linecap="round"/>`:''}</g>`;
 const bt=(ex.brow||(r.f?1:2))*2.1+1.6,brow=m=>`<g transform="translate(${fx+m*ex1} ${ey-22})"><g class="br b${m>0?'r':'l'}"><path transform="scale(${m} 1)" d="M-19 ${bt*.2-2}C-10 ${-6-bt*.45} 6 ${-6-bt*.4} 21 1C8 ${-3+bt*.35} -8 ${bt*.45-1} -18 ${bt*.85-1}Z" fill="${brC}"/></g></g>`;
 const nz=ex.nose||2,nw=[0,.82,1,1.08,1.34][nz],nl=[0,-6,0,5,0][nz],nb=259+nl,nx=fx-1;
 const nose=`<path d="M${nx+6} 204C${nx+8} ${222} ${nx+10*nw} ${nb-20} ${nx+15*nw} ${nb-9}C${nx+18*nw} ${nb-2} ${nx+12*nw} ${nb+2} ${nx+7*nw} ${nb+1}C${nx+3} ${nb+4} ${nx-5} ${nb+4} ${nx-9*nw} ${nb}C${nx-3} ${nb-1} ${nx+2} ${nb-4} ${nx+3} ${nb-10}C${nx+4} ${nb-26} ${nx+3} 222 ${nx+6} 204Z" fill="${S}"/><path d="M${nx-13*nw} ${nb-6}C${nx-15*nw} ${nb} ${nx-10*nw} ${nb+2} ${nx-7*nw} ${nb}M${nx+6*nw} ${nb+1}C${nx+9*nw} ${nb+1} ${nx+12*nw} ${nb} ${nx+13*nw} ${nb-2}" fill="none" stroke="${LN}" stroke-width="2.200" stroke-linecap="round" opacity=".75"/>`;
 const lf=[0,.75,1,1.35][ex.lip||(r.f?2:1)],my=287+nl*.6,lu=r.f?mix(LP,'#7a1f2a',.18):mix(LP,S,.45),ld=mix(lu,L,.22),ink='#2a1214',tee='#f6efe4';
 const lips=(q,cu,op)=>`<path d="M${-q} ${cu}C${-q*.55} ${-4*lf+cu*.35} ${-q*.25} ${-7*lf} 0 ${-4.5*lf}C${q*.25} ${-7*lf} ${q*.55} ${-4*lf+cu*.35} ${q} ${cu}C${q*.4} ${-cu*.6+1} ${-q*.4} ${-cu*.6+1} ${-q} ${cu}Z" fill="${lu}"/><path d="M${-q*.8} ${cu*.35}C${-q*.4} ${-cu*.6+1} ${q*.4} ${-cu*.6+1} ${q*.8} ${cu*.35}C${q*.45} ${9*lf-cu*.35} ${-q*.45} ${9*lf-cu*.35} ${-q*.8} ${cu*.35}Z" fill="${ld}"/><path d="M${-q-1} ${cu}C${-q*.45} ${-cu*.7+1} ${q*.45} ${-cu*.7+1} ${q+1} ${cu}" fill="none" stroke="${LN}" stroke-width="2.800" stroke-linecap="round"/>`;
 const open=(q,cu,h,te)=>`<path d="M${-q-3} ${cu}C${-q*.5} ${-7*lf} ${q*.5} ${-7*lf} ${q+3} ${cu}C${q*.9} ${h+5*lf} ${-q*.9} ${h+5*lf} ${-q-3} ${cu}Z" fill="${lu}"/><path d="M${-q} ${cu}C${-q*.4} ${-1} ${q*.4} ${-1} ${q} ${cu}C${q*.8} ${h} ${-q*.8} ${h} ${-q} ${cu}Z" fill="${ink}"/>${te?`<path d="M${-q*.86} ${cu+1}C${-q*.4} 0 ${q*.4} 0 ${q*.86} ${cu+1}C${q*.6} ${te} ${-q*.6} ${te} ${-q*.86} ${cu+1}Z" fill="${tee}"/>`:''}`;
 const crease=k=>`<path d="M${-k} -14C${-k-5} -7 ${-k-5} 2 ${-k-1} 7M${k} -14C${k+5} -7 ${k+5} 2 ${k+1} 7" fill="none" stroke="${S}" stroke-width="3.400" stroke-linecap="round"/>`;
 const mouth=`<g transform="translate(${fx} ${my})">${mid?`<path d="M-27 -20C-33 -12 -36 -6 -35 3M27 -20C33 -12 36 -6 35 3" fill="none" stroke="${S}" stroke-width="${old?4:3}" stroke-linecap="round"/>`:''}<g class="m m-rest">${lips(21,-3)}</g><g class="m m-pleased">${crease(33)}${lips(25,-6)}</g><g class="m m-laugh">${crease(37)}${open(28,-8,27,11)}</g><g class="m m-puzzled"><g transform="translate(5 0) rotate(-9)">${lips(17,1)}</g></g><g class="m m-cool">${lips(18,1.5)}</g><g class="m m-a">${open(15,0,11,4)}</g><g class="m m-b">${open(20,-3,19,8)}</g><g class="m m-o">${open(9,1,15,0)}</g></g>`;
 // facial hair sits on the head, under the mouth
 const bc=mix(H,L,ex.stubble?.72:.06),bclip=`M${x-c-6} 236C${x-c+8} 262 ${x-j+12} 262 ${fx-30} 272C${fx-20} 262 ${fx-8} 266 ${fx} 268C${fx+8} 266 ${fx+20} 262 ${fx+30} 272C${x+j-12} 262 ${x+c-8} 262 ${x+c+6} 236L${x+c+6} 350H${x-c-6}Z`;
 let fh='';if(ex.beard||ex.stubble)fh=`<path d="${bclip}" fill="${bc}"/><path d="M${fx+36} 268C${x+j-10} 262 ${x+c-8} 262 ${x+c+6} 236V350H${fx+10}C${fx+30} 330 ${fx+42} 300 ${fx+36} 268Z" fill="${mix(bc,'#0c0608',ex.stubble?.22:.3)}"/>${ex.stubble?'':`<path d="M${fx-24} ${my}C${fx-14} ${my-13} ${fx+14} ${my-13} ${fx+24} ${my}C${fx+16} ${my+15} ${fx-16} ${my+15} ${fx-24} ${my}Z" fill="${mix(L,S,.55)}"/>`}`;
 if(ex.tash)fh=`<path d="M${fx} 268C${fx-14} 262 ${fx-28} 272 ${fx-33} 285C${fx-20} 284 ${fx-8} 282 ${fx} 278C${fx+8} 282 ${fx+20} 284 ${fx+33} 285C${fx+28} 272 ${fx+14} 262 ${fx} 268Z" fill="${H}"/>`;
 if(ex.goatee)fh=`<path d="M${fx} 266C${fx-20} 262 ${fx-32} 276 ${fx-30} 296C${fx-28} 320 ${fx-16} ${b+2} ${fx+4} ${b+2}C${fx+24} ${b+2} ${fx+32} 316 ${fx+31} 296C${fx+31} 276 ${fx+20} 262 ${fx} 266ZM${fx-22} ${my}C${fx-12} ${my-11} ${fx+12} ${my-11} ${fx+22} ${my}C${fx+14} ${my+13} ${fx-14} ${my+13} ${fx-22} ${my}Z" fill="${H}" fill-rule="evenodd"/>`;
 // the big shade plane
 const plane=`M300 80H${x+20}C${x+38} 120 ${x+46} 160 ${x+38} 196L${x+46} 214C${x+51} 226 ${x+48} 238 ${x+40} 250C${x+30} 264 ${x+29} 280 ${x+27} 294C${x+24} 312 ${x+12} 322 ${x+2} 350H300Z`;
 const ear=m=>`<path d="M${x+m*(c-6)} 206C${x+m*(c+13)} 194 ${x+m*(c+17)} 214 ${x+m*(c+11)} 232C${x+m*(c+8)} 246 ${x+m*(c-2)} 252 ${x+m*(c-8)} 246Z" fill="${m>0?S:L}"/><path d="M${x+m*(c+1)} 212C${x+m*(c+9)} 210 ${x+m*(c+9)} 222 ${x+m*(c+3)} 232" fill="none" stroke="${m>0?mix(S,D,.35):S}" stroke-width="2.760" stroke-linecap="round"/>`;
 const covers=/^(bob|long|wavy|fringe|mop|locs|scarf)$/.test(r.hair);
 const jewel=(ex.hoops||ex.studs)&&!/^(scarf)$/.test(r.hair)?[-1,1].map(m=>ex.hoops?`<circle cx="${x+m*(c+5)}" cy="262" r="11" fill="none" stroke="#d6b56d" stroke-width="3.400"/>`:`<circle cx="${x+m*(c+3)}" cy="246" r="4" fill="#e3c47e"/>`).join(''):'';
 const gl=ex.glasses||ex.round,gc=ex.round?'#c9a45a':'#1d1a1e',specs=gl?`<g fill="none" stroke="${gc}" stroke-width="${ex.round?3:4.4}">${ex.round?`<circle cx="${fx-32}" cy="219" r="22"/><circle cx="${fx+32}" cy="219" r="22"/>`:`<path d="M${fx-56} 204C${fx-44} 201 ${fx-20} 201 ${fx-9} 204C${fx-8} 224 ${fx-14} 238 ${fx-32} 238C${fx-50} 238 ${fx-56} 224 ${fx-56} 204ZM${fx+56} 204C${fx+44} 201 ${fx+20} 201 ${fx+9} 204C${fx+8} 224 ${fx+14} 238 ${fx+32} 238C${fx+50} 238 ${fx+56} 224 ${fx+56} 204Z"/>`}<path d="M${fx-10} 213C${fx-4} 208 ${fx+4} 208 ${fx+10} 213M${fx-55} 212L${x-c} 208M${fx+55} 212L${x+c} 208"/></g>`:'';
 const freck=ex.freckles?`<g fill="${S}">${[[-44,240],[-36,246],[-28,240],[-20,247],[24,241],[32,247],[40,240],[-6,240],[4,243]].map(([a,q])=>`<circle cx="${fx+a}" cy="${q}" r="2"/>`).join('')}</g>`:'';
 const cl=WEARC[r.wc],hat=r.hair==='cap'?`<path d="M128 164C122 100 160 74 202 74C246 74 280 102 273 164C230 150 170 150 128 164Z" fill="${mix(cl,'#0a0a14',.35)}"/><path d="M118 168C150 142 236 142 262 160C240 164 160 166 124 180C116 180 114 172 118 168Z" fill="${mix(cl,'#0a0a14',.55)}"/><path d="M140 146C142 112 166 90 200 86C182 102 174 120 172 144C160 144 150 146 140 146Z" fill="${mix(cl,'#fff4e0',.08)}"/>`:r.hair==='beanie'?`<path d="M130 160C118 96 154 64 202 64C250 64 284 98 270 160Z" fill="${cl}"/><path d="M126 144C170 132 232 132 274 144L272 172C232 160 168 160 128 172Z" fill="${mix(cl,'#fff4e0',.18)}"/><path d="M232 134C250 136 262 140 274 144L272 172C260 168 248 166 236 164Z" fill="${mix(cl,'#0a0a14',.2)}"/>`:'';
 const sf=WEARC[r.wc]==='#23262e'?'#8a6a55':W,hij=r.hair==='scarf'?[`<path d="M116 200C104 110 146 66 202 66C262 66 298 112 284 204C286 280 310 330 322 404C240 440 150 440 80 404C96 330 116 280 116 200Z" fill="${mix(sf,'#0a0a14',.3)}"/>`,`<path fill-rule="evenodd" d="M118 210C104 114 146 70 202 70C260 70 296 114 283 210C286 270 300 330 316 402C250 452 150 452 86 404C100 330 116 280 118 210ZM140 214C138 268 162 334 200 336C240 334 262 268 260 214C258 160 238 126 200 126C162 126 142 160 140 214Z" fill="${sf}"/><path d="M128 190C130 130 152 98 196 88C164 110 146 150 140 214C142 262 156 304 176 324C148 330 124 360 108 404C104 340 124 270 128 190Z" fill="${mix(sf,'#fff4e0',.2)}"/><path d="M176 330C210 350 262 330 283 270C292 330 306 372 316 402C270 420 210 390 176 330Z" fill="${mix(sf,'#0a0a14',.22)}"/>`]:['',''];
 const vb=o.vb||'48 44 304 380',Q=o.P,g=u+'g',fl=o.L?o.L<0:ex.flip,k0=Q?(Q.light?[.03,.3,.35]:[.06,.56,.8]):0,tl=(r.id.charCodeAt(0)*7+r.id.length*5+r.age)%9-4,TL=`transform="rotate(${tl} 200 330)"`;
 return`<svg class="P" ${o.box?`x="${o.box[0]}" y="${o.box[1]}" width="${o.box[2]}" height="${o.box[3]}"`:""} data-p="${r.id}" data-mood="${o.mood||'rest'}" data-m="" viewBox="${vb}" preserveAspectRatio="${o.par||'xMidYMax slice'}" aria-hidden="true"><defs>${Q?`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="110" y1="0" x2="${r.f?300:320}" y2="0"><stop offset="0" stop-color="${Q.key}" stop-opacity=".1"/><stop offset=".3" stop-color="${Q.k}" stop-opacity="${k0[0]}"/><stop offset="1" stop-color="${Q.k}" stop-opacity="${k0[1]}"/></linearGradient><linearGradient id="${g}r" gradientUnits="userSpaceOnUse" x1="${x-sh-26}" y1="380" x2="${x-n-30}" y2="372"><stop offset="0" stop-color="${Q.key}" stop-opacity="${k0[2]}"/><stop offset=".7" stop-color="${Q.key}" stop-opacity="${k0[2]*.7}"/><stop offset="1" stop-color="${Q.key}" stop-opacity="0"/></linearGradient><linearGradient id="${g}h" gradientUnits="userSpaceOnUse" x1="${200-90*sc}" y1="0" x2="${200-46*sc}" y2="0"><stop offset="0" stop-color="${Q.key}" stop-opacity="${k0[2]}"/><stop offset="1" stop-color="${Q.key}" stop-opacity="0"/></linearGradient>`:""}<clipPath id="${u}s"><path d="M218 50C246 84 250 120 238 150C262 200 258 300 252 420H340V50Z"/></clipPath><clipPath id="${u}h"><path d="${head}"/></clipPath><clipPath id="${u}n"><path d="M${x-n} 262H${x+n}V388H${x-n}Z"/>${w.neck?`<path d="${w.neck}"/>`:""}</clipPath><clipPath id="${u}b"><path d="${body}"/></clipPath><clipPath id="${u}l"><path d="${eye}" transform="scale(-1 1)"/></clipPath><clipPath id="${u}r"><path d="${eye}"/></clipPath></defs><g${fl?' transform="translate(400 0) scale(-1 1)"':''}><g class="hd hk"><g ${TL}><g ${HS} fill="${r.hair==='afro'?H:mix(H,'#050308',.3)}">${hb?`<path d="${hb}"/>`:''}</g>${hij[0]}</g></g><g class="bd"><path d="${body}" fill="${base}"/><g clip-path="url(#${u}n)"><path d="M80 250H320V480H80Z" fill="${L}"/><path d="${head}" transform="translate(9 27)" fill="${S}"/><path d="M${x+n-14} 280H320V480H${x+8}C${x+20} 420 ${x+n-8} 380 ${x+n-14} 280Z" fill="${S}"/></g>${w.over}<g clip-path="url(#${u}b)"><path d="M${x+58} 360C${x+46} 440 ${x+74} 520 ${x+62} 760H400V360Z" fill="#0a0714" opacity=".22"/>${Q?`<path d="M-80 340H480V780H-80Z" fill="url(#${g})"/>`:""}</g>${Q?`<path d="${body}" fill="none" stroke="url(#${g}r)" stroke-width="4.500"/>`:""}</g><g class="hd"><g ${TL}>${covers?'':ear(-1)+ear(1)}<path d="${head}" fill="${L}"/><g clip-path="url(#${u}h)"><path d="${plane}" fill="${S}"/>${hf?`<g ${HS}><path d="${hf}" transform="translate(7 11)" fill="${S}"/></g>`:""}${fh}</g>${freck}<g class="ft">${nose}<path d="M${fx-9} ${my+17}C${fx-3} ${my+20} ${fx+6} ${my+20} ${fx+12} ${my+16}" fill="none" stroke="${S}" stroke-width="3" stroke-linecap="round" opacity="${ex.beard?0:1}"/>${oneEye(-1)}${oneEye(1)}${brow(-1)}${brow(1)}${mouth}${specs}</g><g ${HS}><path d="${hf}" fill="${H}"/>${hf?`<g clip-path="url(#${u}s)"><path d="${hf}" fill="${mix(H,"#050308",.34)}"/></g>`:""}${hh?`<path d="${hh}" fill="${HL}"/>`:''}</g>${hat}${hij[1]}${Q?`<path d="${head}" fill="url(#${g})"/>${hf?`<g ${HS}><path d="${hf}" fill="url(#${g})"/><path d="${hf}" fill="none" stroke="url(#${g}h)" stroke-width="3.500"/></g>`:''}`:''}${jewel}</g></g></g></svg>`}

const PEOPLE_CSS=`.m,.ec,.eh{display:none}.P[data-m=""][data-mood=rest] .m-rest,.P[data-m=""][data-mood=listen] .m-rest,.P[data-m=""][data-mood=pleased] .m-pleased,.P[data-m=""][data-mood=laugh] .m-laugh,.P[data-m=""][data-mood=puzzled] .m-puzzled,.P[data-m=""][data-mood=cool] .m-cool,.P[data-m=a] .m-a,.P[data-m=b] .m-b,.P[data-m=o] .m-o{display:inline}
.P[data-mood=laugh][data-m=""] .eo,.P.bl .eo{display:none}.P[data-mood=laugh][data-m=""] .eh{display:inline}.P.bl .ec{display:inline}.P[data-mood=laugh][data-m=""].bl .ec{display:none}
.br{transition:transform .22s ease-out}.ir{transition:transform .16s}
.P[data-mood=listen] .br{transform:translateY(-5px)}.P[data-mood=puzzled] .bl{transform:translateY(-9px) rotate(-4deg)}.P[data-mood=puzzled] .br.br{transform:translateY(3px) rotate(9deg)}.P[data-mood=puzzled] .br.bl{transform:translateY(-9px) rotate(-4deg)}.P[data-mood=cool] .br.bl{transform:translateY(3px) rotate(6deg)}.P[data-mood=cool] .br.br{transform:translateY(-6px) rotate(-3deg)}.P[data-mood=pleased] .br{transform:translateY(-3px)}.P[data-mood=laugh] .br{transform:translateY(-6px)}
.live .hd{transform-origin:200px 350px;transition:transform .5s ease-out}.live[data-mood=listen] .hd{transform:rotate(2.5deg) translateY(3px)}.live[data-mood=puzzled] .hd{transform:rotate(-5deg)}.live[data-mood=laugh] .hd{transform:rotate(3deg) translateY(-5px)}.live[data-mood=cool] .hd{transform:translateY(-4px)}.live.nod .hd{transform:translateY(5px)}
.live .bd{animation:br 4.6s ease-in-out infinite}@keyframes br{50%{transform:translateY(-2.5px)}}`;
function rig(el){let on=1,tk=0,tt=0;const T=new Set,after=(f,ms)=>{const t=setTimeout(()=>{T.delete(t);on&&f()},ms);T.add(t)},calm=matchMedia('(prefers-reduced-motion:reduce)').matches,irs=el.querySelectorAll('.ir');
 el.classList.add('live');
 const look=(x,y)=>irs.forEach(i=>i.style.transform=`translate(${(x*4.5).toFixed(1)}px,${(y*2.5).toFixed(1)}px)`);
 const blink=()=>{el.classList.add('bl');after(()=>el.classList.remove('bl'),120);after(blink,2400+Math.random()*3200)};
 const glance=()=>{if(!tk)look(Math.random()<.5?-.8:.8,.1);after(()=>look(0,0),700);after(glance,5000+Math.random()*5000)};
 if(!calm){after(blink,1400);after(glance,4200)}
 const M=['a','b','a','o','','b','a',''];let mi=0;const step=()=>{if(!tk)return;el.dataset.m=M[mi++%M.length];tt=setTimeout(step,95+Math.random()*60)};
 const nod=()=>{el.classList.add('nod');after(()=>el.classList.remove('nod'),190)};
 return{el,look,nod,mood(m){el.dataset.mood=m},talk(v){tk=v;clearTimeout(tt);if(v&&!calm)step();else el.dataset.m=''},word(){if(Math.random()<.3)nod()},stop(){on=0;tk=0;clearTimeout(tt);T.forEach(clearTimeout)}}}
// a person standing in a scene: x is their middle, y the table line, L which side the light comes from
const human=(id,P,x,y,L=1,s=1,mood='rest')=>portrait(P.wear?{...CAST[id],wear:P.wear.split('/')[0],wc:P.wear.split('/')[1]}:CAST[id]||CAST.lea,{P,L,mood,vb:'-100 40 600 720',par:'xMidYMin meet',box:[x-150*s,y-330+(1-s)*250-18*s,300*s,360*s]});
// ---------- props: they arrive when you ask for them ----------
const PROPS={cup(p,P){const w=mix('#f4efe6',P.k,P.light?0:.08);p.p('M-27,2C-27,8 27,8 27,2C27,-2 -27,-2 -27,2Z',mix(w,P.k,.22));p.p('M-16,-23H16C16,-8 10,1 0,1C-10,1 -16,-8 -16,-23Z',p.lin(-16,0,16,0,[0,w],[.5,mix(w,P.k,.12)],[1,mix(w,P.k,.5)]));p.l('M15,-19C25,-20 25,-7 11,-6',mix(w,P.k,.35),3);p.p('M-16,-23C-16,-27 16,-27 16,-23C16,-19 -16,-19 -16,-23Z',mix(w,P.k,.1));p.p('M-13.500,-23C-13.500,-25.500 13.500,-25.500 13.500,-23C13.500,-20.500 -13.500,-20.500 -13.500,-23Z','#3a1f12')},
 croissant(p,P){const w=mix('#f4efe6',P.k,P.light?0:.1);p.p('M-34,3C-34,10 34,10 34,3C34,-2 -34,-2 -34,3Z',p.lin(-34,0,34,0,[0,w],[1,mix(w,P.k,.45)]));const g=p.lin(-26,-20,24,4,[0,'#f0b562'],[.5,'#c47a30'],[1,'#7a4218']);p.p('M-28,2C-30,-8 -18,-20 0,-21C18,-20 30,-8 28,2C24,5 18,2 15,-2C8,-7 -8,-7 -15,-2C-18,2 -24,5 -28,2Z',g);p.l('M-17,-13L-12,-3M-7,-19L-4,-6M7,-19L4,-6M17,-13L12,-3','#7a4218',1.5,'opacity=".7" stroke-linecap="round"')},
 glass(p,P){p.p('M-12,-38H12L9,2H-9Z',mix('#cfe2e6',P.k,.35),'opacity=".55"');p.p('M-11,-28H11L9,1H-9Z',p.c0||'#d8a03c','opacity=".9"');p.l('M-9,-36L-7,0','#ffffff',1.6,'opacity=".6"')},
 plate(p,P){const w=mix('#f4efe6',P.k,P.light?0:.1);p.p('M-36,2C-36,10 36,10 36,2C36,-4 -36,-4 -36,2Z',p.lin(-34,0,34,0,[0,w],[1,mix(w,P.k,.45)]));p.p('M-24,1L-22,-10H20L24,1Z','#d9a45c');p.p('M-24,-9H22V-13H-22Z','#b5584a');p.p('M-23,-12C-20,-22 18,-22 22,-12Z','#e8bb74')},
 bill(p,P){const w=mix('#f4efe6',P.k,P.light?0:.12);p.p('M-16,4L-12,-34H14L16,4Z',w);p.l('M-7,-26H9M-8,-19H9M-8,-12H4',mix(w,P.k,.6),1.6);p.p('M-24,4H24V8H-24Z',mix(P.acc,P.k,.3))}};
function table(p,P,y,o={}){const t=P.light?mix(P.h,'#7a5638',.62):mix(P.k,'#7a5030',.34);p.r(-60,y,510,844-y+60,p.lin(0,y,0,y+190,[0,mix(t,P.k,.35)],[1,P.light?mix(t,P.k,.3):P.k]));p.p(`M-60,${y+26}L-60,${y-2}L450,${y-2}L450,${y+26}Z`,p.lin(-60,0,450,0,[0,mix(t,P.key,.34)],[.45,mix(t,P.key,.16)],[1,mix(t,P.k,.3)]));p.r(-60,y-2,510,1.6,P.key,0,'opacity=".55"');p.r(-60,y+26,510,5,P.k,0,'opacity=".45"');
 if(!o.plain)for(let x=-40;x<450;x+=56)p.r(x,y+48,1.4,300,P.k,0,'opacity=".32"')}
function ground(n,P,y){const c=P.light?mix(P.k,P.h,.25):P.k;n.r(-60,y,510,900-y,n.lin(0,y,0,y+110,[0,c,0],[.75,c,.96],[1,c]))} // the near dark a standing person fades into
// ---------- the sets ----------
const SETS={
 counter(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p,back=o.back||'window',W=[24,104,214,300];
  sky(s,P,96,330,400);
  skyline(f,P,372,.72,{lm:o.lm,low:o.low,bare:o.bare,x:-30,seed:o.seed||11});if(o.sea)water(f,P,374,60,96);
  if(o.sea)[[60,92],[104,70],[176,84],[206,60]].forEach(([x,h])=>f.l(`M${x},392V${392-h}M${x},${392-h}L${x-15},388M${x},${392-h}L${x+13},388`,P.f(.18),1));
  const wl=m.lin(20,0,390,0,[0,P.wall(.34)],[.5,P.wall(.5)],[1,P.wall(.1)]);
  const hole=back==='window'?`M${W[0]},${W[1]+36}Q${W[0]+W[2]/2},${W[1]-34} ${W[0]+W[2]},${W[1]+36}V${W[1]+W[3]}H${W[0]}Z`:'';
  m.p(`M-60,-60H450V560H-60Z${hole}`,wl,'fill-rule="evenodd"');m.r(-60,-60,510,240,m.lin(0,-60,0,180,[0,P.k,P.light?.16:.8],[1,P.k,0]));
  if(back==='window'){m.l(hole,P.wall(.02),7);[[95],[167]].forEach(([x])=>m.r(x-2,96,4,306,P.wall(0)));m.r(W[0],196,W[2],4,P.wall(0));m.r(W[0]-12,W[1]+W[3],W[2]+24,8,mix(P.wall(.4),P.key,.3));m.p('M24,404L238,404L330,640L-10,640Z',m.lin(0,404,0,600,[0,P.key,.16],[1,P.key,0]));
   for(let r=0;r<3;r++){const y=196+r*70;m.r(264,y,150,5,mix(P.wall(.2),P.key,.22));const R=seeded(9+r);for(let x=270;x<396;x+=13+R()*6){const h=26+R()*20,c=mix([P.acc,'#5e7a56','#8c6a34','#3d5964'][Math.floor(R()*4)],P.k,P.light?.25:.55);m.p(`M${x},${y}V${y-h*.6}Q${x},${y-h*.72} ${x+3.4},${y-h*.76}V${y-h}H${x+6.600}V${y-h*.76}Q${x+10},${y-h*.72} ${x+10},${y-h*.6}V${y}Z`,c);m.r(x+1,y-h*.58,1.3,h*.5,P.key,0,'opacity=".6"')}}}
  if(back==='keys'){for(let r=0;r<4;r++)for(let c=0;c<7;c++){const x=30+c*49,y=130+r*62;m.r(x,y,41,52,P.wall(.08),3);m.r(x,y,41,1.4,P.key,0,'opacity=".3"');if((r*7+c*3)%4){m.c(x+20,y+14,2.4,P.key);m.l(`M${x+20},${y+16}V${y+32}`,mix(P.key,P.k,.2),2);m.r(x+15,y+30,10,13,mix(P.acc,P.k,.25),2)}else m.p(`M${x+9},${y+50}L${x+13},${y+20}H${x+31}L${x+29},${y+50}Z`,mix('#efe7d8',P.k,P.light?.1:.45))}}
  if(back==='noren'){m.r(-60,120,510,10,P.wall(0));for(let i=0;i<5;i++){const x=-8+i*82;m.p(`M${x},128H${x+78}L${x+76},236Q${x+40},244 ${x+2},236Z`,m.lin(0,128,0,240,[0,mix(P.acc,P.k,P.light?.1:.5)],[1,mix(P.acc,P.key,P.light?.1:.22)]));m.c(x+39,184,17,'none',`stroke="${mix('#f3e9d8',P.k,P.light?0:.25)}" stroke-width="2.6"`)}for(let i=0;i<4;i++)m.r(20+i*96,262,62,108,mix(P.wall(.5),P.key,.5),2),m.r(27+i*96,272,3,84,P.wall(0)),m.r(38+i*96,276,3,60,P.wall(0));m.r(-60,392,510,6,P.wall(0))}
  if(back==='cross'){for(let r=0;r<4;r++){const y=176+r*66;m.r(-10,y,420,5,mix(P.wall(.3),P.key,.3));const R=seeded(3+r);for(let x=0;x<390;x+=14+R()*18){const h=16+R()*28,w=10+R()*12;m.r(x,y-h,w,h,mix(['#dfe6e0','#8fb3a0','#c9b48a','#7f9aa6'][Math.floor(R()*4)],P.k,P.light?.12:.52),1.5)}}m.glow(312,112,90,'#4fd08c',.5);m.p('M302,86H322V102H338V122H322V138H302V122H286V102H302Z','#57c98d')}
  if(back==='bottles'){for(let r=0;r<4;r++){const y=176+r*66;m.r(-10,y,420,5,mix(P.wall(.3),P.key,.3));m.glow(195,y-24,230,P.key,.13,.2);const R=seeded((o.seed||3)+r);for(let x=-4;x<396;x+=13+R()*8){const h=28+R()*20,c=mix([P.acc,'#5e7a56','#8c6a34','#3d5964','#a9834a'][Math.floor(R()*5)],P.k,P.light?.25:.5);m.p(`M${x},${y}V${y-h*.6}Q${x},${y-h*.72} ${x+3.4},${y-h*.76}V${y-h}H${x+6.600}V${y-h*.76}Q${x+10},${y-h*.72} ${x+10},${y-h*.6}V${y}Z`,c);m.r(x+1,y-h*.58,1.3,h*.5,P.key,0,'opacity=".6"')}}}
  if(back==='board'){m.r(24,140,342,170,mix(P.wall(0),'#1c2a24',.6),4);m.r(24,140,342,170,'none',4,`stroke="${mix('#7a5638',P.k,P.light?.1:.45)}" stroke-width="7"`);const R=seeded(o.seed||5);for(let c=0;c<3;c++)for(let r=0;r<6;r++){const w=34+R()*36;m.r(46+c*108,164+r*22,w,r?2.4:4,mix('#f3e9d8',P.k,P.light?.15:.4),1);if(r)m.r(46+c*108+78,164+r*22,10,2.4,mix(P.key,P.k,.2),1)}m.r(-60,360,510,5,mix(P.wall(.3),P.key,.3));for(let x=0;x<400;x+=30)m.p(`M${x+4},360V${346-x%60/6}H${x+22}V360Z`,mix('#efe4d2',P.k,P.light?.1:.5))}
  if(back==='bread'){for(let r=0;r<4;r++){const y=186+r*64;m.r(-10,y,420,6,mix('#8a6238',P.k,P.light?.15:.45));m.glow(195,y-20,230,P.key,.16,.18);const R=seeded((o.seed||4)+r);for(let x=2;x<390;){const w=26+R()*30,h=w*.46,g=mix(['#c98a45','#a8662c','#dba864'][Math.floor(R()*3)],P.k,P.light?0:.3);m.p(`M${x},${y}C${x-3},${y-h*1.2} ${x+w+3},${y-h*1.2} ${x+w},${y}Z`,g);[.3,.5,.7].forEach(t=>m.l(`M${x+w*t-3},${y-h*.72}l6,${h*.3}`,mix(g,'#fff0cf',.5),1.6));x+=w+6+R()*8}}}
  if(back==='stacks'){for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=6+c*98,y=190+r*70;m.r(x-3,y,90,5,mix('#8a6238',P.k,P.light?.15:.5));const R=seeded((o.seed||4)+r*4+c);for(let k=0;k<4;k++)m.r(x+R()*4,y-13-k*13,76+R()*6,11.500,mix(['#2f4a68','#3d5f82','#1f3349','#6d8aa3','#c9b48a'][Math.floor(R()*5)],P.k,P.light?.08:.42),3)}}
  if(back==='oven'){for(let y=90;y<400;y+=22)for(let x=-20-(y/22%2)*18;x<410;x+=38)m.r(x,y,36,20,mix(P.wall(.4),mix('#b5674a',P.k,P.light?.2:.55),.5),1.5);m.p('M24,392V300Q24,214 104,214Q184,214 184,300V392Z',P.k);m.glow(104,360,120,'#ff9a3d',.9,.8);m.p('M50,392Q56,340 72,352Q80,310 98,340Q112,300 124,344Q140,330 146,362Q160,360 158,392Z','#ffb04d');m.p('M74,392Q80,360 94,370Q104,342 116,372Q130,366 132,392Z','#ffe6ad');m.l('M24,392V300Q24,214 104,214Q184,214 184,300V392',mix('#d9b28a',P.k,P.light?.1:.4),9)}
  if(back==='rail'){m.r(-60,150,510,4,mix(P.key,P.k,.3));const R=seeded(8);for(let x=6;x<390;x+=25){const c=mix(['#7d8c86',P.acc,'#c7b896','#47606a','#8a6a35'][Math.floor(R()*5)],P.k,P.light?.15:.5),h=130+R()*50;m.l(`M${x+13},150v8`,P.key,1.4);m.p(`M${x+13},158C${x+24},162 ${x+30},168 ${x+29},184V${158+h}H${x-1}V184C${x-2},168 ${x+4},162 ${x+13},158Z`,m.lin(x-2,0,x+30,0,[0,mix(c,P.key,.25)],[.5,c],[1,mix(c,P.k,.5)]))}}
  (o.lamps||[[70,128],[318,100]]).forEach(([x,y])=>lamp(m,P,x,y));
  p.at={x:o.px||204,y:512,L:1};p.top=509;
  table(n,P,488);
  if(back==='window'&&o.machine!==0){const k=mix(P.k,'#8a6a40',P.light?.35:.16);n.g('translate(-8 0)',()=>{n.p('M0,488V430H-10V404H112V430H100V488Z',n.lin(0,404,112,404,[0,mix(k,P.key,.3)],[.3,k],[1,mix(k,P.k,.3)]));n.p('M4,404Q8,384 24,384H84Q98,384 102,404Z',mix(k,P.key,.12));n.p('M44,384Q50,356 53,356Q56,356 62,384Z',mix(k,P.key,.3));n.r(-10,404,122,1.8,P.key,0,'opacity=".75"');n.r(14,440,30,6,mix(P.key,P.k,.45),2);n.r(58,440,30,6,mix(P.key,P.k,.45),2);n.r(8,480,86,4,mix(P.key,P.k,.6));n.c(86,418,6,mix(P.key,P.k,.25));n.c(20,418,3,P.acc)})}},
 desk(p,P,o){SETS.counter(p,P,{back:'keys',...o});const n=p.fore;n.glow(330,470,110,P.key,P.light?.3:.55);n.p('M296,444Q300,418 316,414H344Q360,418 364,444Z',mix(P.acc,P.key,.25));n.r(328,444,4,42,P.k);n.p('M312,488Q330,480 348,488Z',P.k);n.p('M46,488Q46,470 62,470Q78,470 78,488Z',mix(P.key,P.k,.2));n.c(62,468,3,P.key)},
 platform(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p,vx=250,vy=352;sky(s,P,vx,vy,vy+40);skyline(f,P,vy+8,.5,{lm:o.lm,low:o.low,bare:o.bare,x:120,seed:o.seed||11});
  const k=d=>P.wall(d);for(let i=6;i>=1;i--){const t=Math.pow(i/6,1.9),x1=vx-(vx+110)*t,x2=vx+(270)*t,y=vy-(vy+40)*t*.86,b=vy+190*t,w=1.4+13*t,c=P.light?mix(P.h,P.k,.18+.5*t):mix(P.h,P.k,.3+.62*t);
   m.l(`M${x1},${b}V${y+110*t}Q${(x1+x2)/2},${y-120*t} ${x2},${y+110*t}V${b}`,c,w);m.l(`M${x1},${y+110*t}Q${(x1+x2)/2},${y+34*t} ${x2},${y+110*t}`,c,w*.35);for(let j=1;j<6;j++){const q=j/6,xx=x1+(x2-x1)*q,yt=y+110*t-4*q*(1-q)*(115*t),yb=y+110*t-4*q*(1-q)*38*t;m.l(`M${xx},${yt}V${yb}`,c,w*.22)}}
  m.p(`M${vx},${vy}L-60,${vy+176}V620H450V${vy+250}Z`,m.lin(0,vy,0,620,[0,mix(P.f(.5),P.c,.3)],[1,P.f(P.light?.3:.04)]));
  const tr=mix(P.k,'#40586a',P.light?.75:.5);m.p(`M${vx-4},${vy+6}L${vx-4},${vy-12}L-60,70V${vy+236}Z`,m.lin(vx,0,-60,0,[0,mix(tr,P.h,.5)],[1,mix(tr,P.k,.35)]));
  for(let i=1;i<7;i++){const a=Math.pow(i/7,1.7),b=Math.pow((i+.72)/7,1.7),X=t=>vx-(vx+60)*t*1.25,T=t=>vy-(158)*t*1.0-6,B=t=>vy-(20)*t-1;m.p(`M${X(a)},${T(a)}L${X(b)},${T(b)}V${B(b)}L${X(a)},${B(a)}Z`,m.lin(X(a),0,X(b),0,[0,P.key,.95],[1,mix(P.key,'#ffffff',.25),.8]))}
  m.p(`M${vx-4},${vy+3}L-60,${vy+70}V${vy+82}L${vx-4},${vy+5}Z`,P.acc);m.p(`M${vx-3},${vy+7}L-60,${vy+236}L70,620H100L${vx},${vy+4}Z`,P.k,'opacity=".45"');m.p(`M${vx},${vy+4}L112,620H126L${vx+1},${vy+4}Z`,P.key,'opacity=".5"');
  m.glow(vx+8,vy+20,170,P.key,.3,.3);m.l('M330,-60V148',P.k,3);m.glow(330,176,80,P.key,.4);m.c(330,176,29,P.k);m.c(330,176,25,P.light?'#fffaf0':mix(P.key,'#ffffff',.35));m.l('M330,176V160M330,176L341,182',P.k,2.6,'stroke-linecap="round"');
  p.at={x:o.px||262,y:560,L:1};ground(n,P,500)},
 street(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p;sky(s,P,200,410,450);skyline(f,P,452,1.05,{lm:o.lm,low:o.low,bare:o.bare,x:-10,seed:o.seed||21});
  const w=P.light?mix(P.key,'#ffffff',.4):P.key;houses(m,{x0:-60,x1:92,y:520,h:[190,270],w:[74,86],roof:ROOF[P.l],fill:P.f(P.light?.34:.13),win:w,lit:.4,ws:9,gx:24,gy:36,seed:o.seed||4});houses(m,{x0:316,x1:440,y:520,h:[230,320],w:[80,92],roof:ROOF[P.l],fill:P.f(P.light?.28:.09),win:w,lit:.42,ws:10,gx:27,gy:40,seed:(o.seed||4)+5});
  m.p('M-60,512H450V900H-60Z',m.lin(0,512,0,720,[0,mix(P.f(.36),P.c,.4)],[1,P.f(P.light?.3:.03)]));m.glow(200,540,220,P.key,P.light?.35:.42,.22);for(let i=0;i<8;i++)m.l(`M${200+(i-3.5)*18},514L${200+(i-3.5)*150},844`,P.k,1,'opacity=".22"');[534,566,612,680].forEach(y=>m.l(`M-60,${y}H450`,P.k,1,'opacity=".2"'));
  if(o.awn!==0){const c=mix(P.acc,P.k,P.light?.05:.35);m.glow(36,430,130,P.key,.55);m.r(-20,398,96,122,mix(P.key,P.k,.12),0,'opacity=".9"');m.r(22,398,4,122,P.k);m.r(-20,470,96,50,P.k,0,'opacity=".7"');for(let i=0;i<7;i++)m.p(`M${-24+i*16},366H${-8+i*16}L${-2+i*17},400Q${-10+i*17},410 ${-19+i*17},400Z`,i%2?mix('#efe6d6',P.k,P.light?0:.35):c)}
  const lx=o.lx||344;m.l(`M${lx},600V232Q${lx},206 ${lx-26},206`,P.k,5);m.glow(lx-30,222,150,P.key,P.light?.2:.7);m.p(`M${lx-42},214H${lx-18}L${lx-22},234H${lx-38}Z`,mix(P.key,'#ffffff',.4));m.p(`M${lx-46},214Q${lx-30},198 ${lx-14},214Z`,P.k);m.glow(lx-10,640,110,P.key,P.light?.12:.32,.35);
  if(o.stop){m.r(250,300,4,300,P.k);m.r(226,268,52,44,mix(P.acc,P.k,.1),6);m.r(234,278,36,4,'#f5efe4',2);m.r(234,287,24,4,'#f5efe4',2,'opacity=".7"')}
  p.at={x:o.px||176,y:592,L:-1};ground(n,P,520)},
 market(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p;sky(s,P,190,400,440);skyline(f,P,420,.95,{lm:o.lm,low:o.low,bare:o.bare,x:0,seed:o.seed||17});
  const st=(q,x,y,w,c,d)=>{const h=w*.24;q.glow(x+w/2,y+h+24,w*.8,P.key,P.light?.3:.55,.6);q.r(x+6,y+h,w-12,w*.52,mix(P.key,P.f(d),P.light?.35:.42));q.r(x+8,y+h,3,w*.8,P.k);q.r(x+w-11,y+h,3,w*.8,P.k);const k=7;for(let i=0;i<k;i++){const a=x+w*.1+i*w*.8/k,b=x+i*w/k;q.p(`M${a},${y}H${a+w*.8/k}L${b+w/k},${y+h}Q${b+w/k/2},${y+h+w*.055} ${b},${y+h}Z`,mix(i%2?'#ece2cf':c,P.f(d),i%2?(P.light?.1:.5):(P.light?.1:.42)))}q.r(x,y+h+w*.42,w,w*.34,P.f(d*.6));for(let i=0;i<9;i++)q.c(x+w*.08+i*w*.105,y+h+w*.42,w*.052,mix(['#d98a35','#b8402f','#7f9a45','#e2b84c'][(i*3+Math.round(x))%4<0?0:(i*3+Math.abs(Math.round(x)))%4],P.f(d*.5),P.light?.05:.35))};
  st(f,140,366,92,P.acc,.5);st(f,232,360,104,'#5d7d5c',.45);st(f,54,362,96,'#b98a35',.42);
  m.r(-60,470,510,460,m.lin(0,470,0,700,[0,mix(P.f(.3),P.c,.3)],[1,P.f(P.light?.3:.02)]));m.glow(190,500,220,P.key,.35,.2);
  st(m,-92,292,210,P.acc,.14);st(m,276,284,220,'#4f7358',.12);
  bulbs(m,P,[[-30,150,300,110,7,34],[90,96,430,170,7,40],[-30,236,190,262,6,22]],{lantern:P.l==='zh'||P.l==='ja',s:P.l==='zh'||P.l==='ja'?1.05:1.5});
  p.at={x:o.px||206,y:560,L:1};
  n.r(-60,548,510,320,n.lin(0,548,0,720,[0,P.light?mix(P.h,'#7a5638',.7):mix(P.k,'#7a5030',.3)],[1,P.light?mix(P.h,'#5d4530',.7):P.k]));n.r(-60,547,510,2,P.key,0,'opacity=".6"');const R=seeded(12);for(let r=0;r<2;r++)for(let i=0;i<17;i++){const z=Math.floor(i/5.7),c=[['#d98a35','#c56f28'],['#9db04f','#7c9440'],['#b8402f','#96301f']][z];n.c(-8+i*25+(r?12:0)+R()*4,540+r*13-R()*4,13.5,n.lin(0,524,0,566,[0,mix(c[0],P.key,.4)],[.6,mix(c[1],P.k,P.light?0:.25)],[1,mix(c[1],P.k,.6)]))}n.r(-60,562,510,30,P.light?mix(P.h,'#7a5638',.75):mix(P.k,'#7a5030',.42));n.r(-60,562,510,1.6,P.key,0,'opacity=".5"');for(let i=0;i<4;i++)n.r(118*i+16,570,3,300,P.k,0,'opacity=".4"')},
 water(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p,y=392;sky(s,P,262,y-34,y);if(!P.light||1){s.glow(262,y-34,70,P.key,.9);s.c(262,y-34,22,mix(P.key,'#ffffff',.55))}
  if(o.jetty){f.p(`M-60,${y+2}V${y-34}Q-20,${y-62} 20,${y-40}Q60,${y-58} 96,${y-26}Q130,${y-34} 168,${y+2}Z`,P.f(.5));const R=seeded(6);for(let x=-20;x<150;x+=8){const h=20+R()*34;f.p(`M${x},${y-16}L${x+6},${y-24-h}L${x+12},${y-16}Z`,P.f(.42))}f.p(`M330,${y+2}Q370,${y-28} 460,${y-20}V${y+2}Z`,P.f(.62));f.r(100,y-24,22,16,mix(P.acc,P.f(.4),.35));f.p(`M97,${y-24}L111,${y-34}L125,${y-24}Z`,P.f(.3))}
  else{f.p(`M-60,${y+2}V${y-74}C-10,${y-80} 34,${y-66} 60,${y-44}C76,${y-30} 100,${y-24} 128,${y+2}Z`,P.f(.45));f.r(20,y-112,9,40,P.f(.5));f.r(17,y-116,15,6,P.f(.4));f.glow(24,y-113,30,P.key,.6)}
  if(o.harbour||o.ferry){const k=P.k;if(o.harbour)[[60,120],[104,92],[310,104],[348,78]].forEach(([x,h])=>{f.p(`M${x-22},${y+4}H${x+24}Q${x+18},${y+17} ${x+6},${y+17}H${x-14}Q${x-20},${y+14} ${x-22},${y+4}Z`,P.f(.14));f.l(`M${x},${y+4}V${y+4-h}M${x},${y+4-h}L${x-19},${y+2}M${x},${y+4-h}L${x+19},${y+2}`,P.f(.14),1.3)})}
  if(o.palm){tree(f,346,y+8,190,mix('#6b7a45',P.f(.2),P.light?.1:.6),P.f(.2),'palm')}
  water(m,P,y,210,262);
  if(o.jetty){m.p('M150,844L206,470H262L390,844Z',m.lin(0,470,0,760,[0,mix(P.f(.4),P.key,.25)],[1,P.f(.1)]));for(let i=0;i<12;i++){const t=Math.pow(i/12,1.8),yy=472+t*370;m.l(`M${206-t*56},${yy}H${262+t*128}`,P.k,1+t*2,'opacity=".5"')}[[204,470,34],[264,470,34]].forEach(([x,yy,h])=>m.r(x-3,yy-16,6,h,P.k))}
  else if(o.harbour||o.ferry){m.r(-60,o.ferry?470:520,510,400,m.lin(0,480,0,720,[0,mix(P.wall(.5),P.key,.2)],[1,P.wall(0)]));const w=mix('#e9e4d8',P.k,P.light?.02:.4);if(o.ferry){[428,450].forEach(q=>m.r(-60,q,510,4.500,w,2));for(let x=-30;x<450;x+=46)m.r(x,428,5,66,w);m.c(330,470,26,'none',`stroke="${mix('#d2603a',P.k,P.light?0:.2)}" stroke-width="11"`)}else{m.r(-60,514,510,9,mix(P.wall(.6),P.key,.4));[70,330].forEach(x=>{m.r(x,484,22,34,P.k,5);m.r(x-4,480,30,9,P.k,4)})}}
  else if(o.rocks){const c=mix('#b98a78',P.f(.3),P.light?.15:.55);[[-40,470,190],[250,486,220],[60,540,300]].forEach(([x,q,w])=>m.p(`M${x},700V${q+30}Q${x+w*.2},${q-12} ${x+w*.5},${q}T${x+w},${q+44}V700Z`,m.lin(0,q-10,0,q+120,[0,mix(c,P.key,.4)],[1,mix(c,P.k,.6)])));[[300,y-30],[330,y-26],[362,y-32]].forEach(([x,q])=>{f.r(x,q,24,32,mix('#a3392b',P.f(.4),.35));f.p(`M${x-3},${q}l15,-13l15,13z`,P.f(.25))})}
  else{[[448,.5],[486,.8],[528,1.1]].forEach(([yy,a])=>m.p(`M-60,${yy}Q60,${yy-9*a} 170,${yy}T450,${yy-3}V${yy+4*a}Q300,${yy+6*a} 170,${yy+5*a}T-60,${yy+5*a}Z`,mix('#ffffff',P.key,.4),`opacity="${.28+a*.16}"`));m.p('M-60,562Q90,536 230,556T450,548V900H-60Z',m.lin(0,540,0,720,[0,P.light?'#e8d3a8':mix(P.f(.35),P.key,.24)],[1,P.f(P.light?.55:.04)]));if(o.who==='hugo'||o.who==='diego')n.p('M330,640C316,520 318,330 342,214C362,330 366,520 354,640Z',n.lin(320,0,362,0,[0,mix('#efe4cf',P.k,P.light?0:.2)],[1,mix('#c9b796',P.k,P.light?.1:.6)]))}
  p.at={x:o.px||158,y:600,L:-1};ground(n,P,524)},
 room(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p,ja=P.l==='ja';sky(s,P,o.sx||250,330,410);const plain=o.plain||o.party;skyline(f,P,400,.95,{lm:o.lm,low:o.low,bare:o.bare,x:-10,seed:o.seed||13});
  if(ja&&!plain){m.p('M-60,-60H450V560H-60Z M195,122A112,112 0 1,0 195.1,122Z',m.lin(0,0,390,0,[0,P.wall(.26)],[.5,P.wall(.46)],[1,P.wall(.14)]),'fill-rule="evenodd"');m.c(195,234,113,'none',`stroke="${P.wall(0)}" stroke-width="6"`);[[-70,84],[306,150]].forEach(([x,w])=>{const pp=mix(P.key,P.light?'#ffffff':P.k,P.light?.5:.3);m.r(x,104,w,400,m.lin(x,0,x+w,0,[0,mix(pp,P.k,x<0?.35:.05)],[1,mix(pp,P.k,x<0?.05:.35)]));for(let i=0;i<=3;i++)m.r(x+i*w/3-1.5,104,3,400,P.wall(0));for(let i=0;i<=6;i++)m.r(x,104+i*66,w,3,P.wall(0))});m.r(-60,90,510,12,P.wall(0));m.l('M150,122L196,346M122,150Q170,190 268,320',P.wall(0),0);f.l('M70,150C120,160 150,196 210,200M130,170C150,150 170,150 186,152M168,190C184,214 200,220 214,222',P.f(.08),4,'stroke-linecap="round"');[[118,160],[150,184],[186,152],[212,200],[214,222],[176,196],[138,168],[96,154]].forEach(([x,y],i)=>{f.c(x,y,8+i%3*2,mix(P.acc,P.c,.3),'opacity=".9"');f.c(x+9,y+6,6,mix(P.acc,P.c,.5),'opacity=".85"')});m.glow(338,300,150,P.key,.3)}
  else{const X=o.wx0||44,W=302;m.p(`M-60,-60H450V560H-60ZM${X},110V410H${X+W}V110Z`,m.lin(0,0,390,0,[0,P.wall(.2)],[.55,P.wall(.42)],[1,P.wall(.1)]),'fill-rule="evenodd"');[0,W/3,2*W/3,W].forEach(d=>m.r(X+d-2.5,108,5,304,P.wall(0)));m.r(X,206,W,4,P.wall(0));m.r(X-14,408,W+28,9,mix(P.wall(.4),P.key,.3));
   m.p(`M${X-30},96H${X+18}C${X+22},220 ${X+2},330 ${X-6},470H${X-34}Z`,m.lin(X-30,0,X+20,0,[0,P.wall(.1)],[.5,mix(P.wall(.4),P.acc,.3)],[1,P.wall(.05)]));m.p(`M${X+W+30},96H${X+W-18}C${X+W-22},220 ${X+W-2},330 ${X+W+6},470H${X+W+34}Z`,m.lin(X+W-20,0,X+W+30,0,[0,mix(P.wall(.5),P.acc,.35)],[1,P.wall(.05)]));lamp(m,P,o.lampx||312,150,{s:1.25})}
  p.top=531;
  if(o.party)bulbs(m,P,[[-20,130,210,120,7,26],[180,112,420,140,7,28]],{s:1.4});
  p.at={x:o.px||196,y:532,L:o.L||-1};table(n,P,512,{plain:1});},
 carriage(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p;sky(s,P,120,340,390);if(o.karst)f.g('translate(0 410) scale(1 1.5)',()=>MARK.karst(f,P.f(.7)));if(o.castle){f.p('M60,352V318H66V306H72V318H84V296L91,284L98,296V318H112V328H124V352Z',P.f(.62))}f.p('M-60,420V350C20,318 90,346 150,330C230,308 300,330 450,318V420Z',P.f(.75));f.p('M-60,440V392C40,364 120,388 210,372C300,360 360,378 450,366V440Z',P.f(.5));const R=seeded(4);for(let i=0;i<13;i++){const x=-20+i*34+R()*12,h=26+R()*30;f.p(`M${x},410Q${x-7},${410-h*.5} ${x},${410-h}Q${x+7},${410-h*.5} ${x},410Z`,P.f(.32))}f.r(-60,404,510,60,P.f(.26));
  m.p('M-60,-60H450V900H-60ZM42,120Q20,120 20,142V396Q20,418 42,418H348Q370,418 370,396V142Q370,120 348,120Z',m.lin(0,0,0,600,[0,P.wall(.1)],[.5,P.wall(.5)],[1,P.wall(.06)]),'fill-rule="evenodd"');m.r(18,118,354,302,'none',24,`stroke="${P.wall(0)}" stroke-width="6"`);m.r(18,152,354,3,P.wall(0));m.r(-60,58,510,5,mix(P.key,P.k,.3));m.glow(195,60,240,P.key,.3,.3);m.p('M22,390L370,250V330L180,418H42Q22,418 22,396Z',P.key,'opacity=".07"');
  const sc=mix(P.acc,P.k,P.light?.3:.55);m.p('M250,620V300Q252,262 286,262H350Q392,262 396,300V620Z',m.lin(250,0,396,0,[0,mix(sc,P.key,.25)],[.4,sc],[1,mix(sc,P.k,.5)]));m.r(272,270,92,46,mix('#efe7d8',P.k,P.light?.1:.4),12);
  p.at={x:o.px||236,y:566,L:1};table(n,P,540,{plain:1})},
 terrace(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p;sky(s,P,90,380,440);skyline(f,P,446,1.15,{lm:o.lm,low:o.low,bare:o.bare,x:-40,seed:o.seed||23});
  m.r(-60,440,510,120,P.f(P.light?.4:.1));m.r(-60,438,510,5,mix(P.f(.3),P.key,.45));for(let x=-50;x<450;x+=22)m.p(`M${x+4},446H${x+14}Q${x+18},474 ${x+12},500H${x+6}Q${x},474 ${x+4},446Z`,mix(P.f(.32),P.c,.25));
  bulbs(m,P,[[-30,120,250,84,8,40],[120,70,430,140,8,44]],{s:1.7});const lf=mix('#4d6a48',P.k,P.light?.15:.6);[[372,440],[18,440]].forEach(([x,y],i)=>{for(let a=-5;a<6;a++)m.p(`M${x},${y}Q${x+a*8},${y-60-(i?0:30)} ${x+a*17},${y-70+Math.abs(a)*9-(i?0:46)}Q${x+a*12},${y-40} ${x},${y}Z`,a<0?mix(lf,P.key,.18):lf)});
  p.at={x:o.px||200,y:560,L:1};if(o.crowd)o.crowd.split('+').forEach((c,i)=>m.add(human(c,P,i?368:28,i?574:570,i?-1:1,.86,i?'laugh':'pleased')));table(n,P,534,{plain:1});},
};
// ---------- five more sets ----------
function tree(p,x,y,h,c,k,kind){const l=mix(c,k,.35);if(kind==='pine'){for(let i=0;i<4;i++){const w=h*(.13+.075*i),t=y-h+i*h*.2;p.p(`M${x-w},${t+h*.3}L${x},${t}L${x+w},${t+h*.3}Z`,i%2?l:c)}p.r(x-2,y-h*.14,4,h*.14,k)}
 else if(kind==='cypress')p.p(`M${x},${y}Q${x-h*.17},${y-h*.4} ${x},${y-h}Q${x+h*.17},${y-h*.4} ${x},${y}Z`,p.lin(x-h*.12,0,x+h*.12,0,[0,c],[1,l]));
 else if(kind==='palm'){p.l(`M${x},${y}Q${x+h*.06},${y-h*.5} ${x-h*.02},${y-h*.8}`,l,h*.035);for(let a=-3;a<4;a++)p.p(`M${x-h*.02},${y-h*.8}Q${x+a*h*.09},${y-h*(1.02-Math.abs(a)*.04)} ${x+a*h*.15},${y-h*(.8-Math.abs(a)*.05)}Q${x+a*h*.08},${y-h*.88} ${x-h*.02},${y-h*.8}Z`,a%2?c:l)}
 else{p.l(`M${x},${y}V${y-h*.5}M${x},${y-h*.36}L${x-h*.14},${y-h*.56}M${x},${y-h*.42}L${x+h*.13},${y-h*.6}`,k,h*.04,'stroke-linecap="round"');[[-.17,.62,.17],[.16,.64,.18],[0,.78,.21],[-.06,.58,.18],[.08,.56,.16]].forEach(([a,b,r],i)=>p.c((x+a*h).toFixed(1),(y-b*h).toFixed(1),(r*h).toFixed(1),i%2?c:mix(c,l,.5)))}}
const NAT={fr:'round',ja:'round',zh:'round',sv:'pine',es:'palm',de:'round',it:'cypress'},CAN={fr:'#5a7050',ja:'#b9697a',zh:'#4f7a58',sv:'#3c5a52',es:'#6b7a45',de:'#5f7446',it:'#5b6b3e'};
Object.assign(SETS,{
 // outdoors on foot: river, lake, canal wall, garden, cottage, snow
 park(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p,sn=o.snow,k=o.tree||NAT[P.l],c=mix(o.blossom?'#c27a86':CAN[P.l],P.f(.3),P.light?.12:.5),g=sn?mix('#e8eef0',P.f(.5),P.light?.1:.55):mix(mix(CAN[P.l],'#8a8450',.4),P.f(.2),P.light?.15:.62);sky(s,P,o.sx||110,380,430);skyline(f,P,424,.9,{lm:o.lm,low:1,x:0,bare:o.bare,seed:o.seed||27});
  const R=seeded(o.seed||27);for(let x=-30;x<430;x+=26+R()*22)tree(f,x,438,46+R()*34,mix(c,P.f(.7),.5),P.f(.5),k==='palm'?'round':k);
  if(o.river||o.lake){water(m,P,434,o.lake?110:70,o.sx||110)}m.r(-60,o.lake?520:o.river?498:434,510,460,m.lin(0,434,0,640,[0,mix(g,P.c,.25)],[1,mix(g,P.k,P.light?.25:.7)]));
  if(o.wall){m.r(-60,452,510,46,mix('#b98a62',P.f(.3),P.light?.2:.6));for(let x=-60;x<450;x+=30)m.r(x,440,18,14,mix('#b98a62',P.f(.3),P.light?.2:.6));m.r(-60,452,510,2.4,P.key,0,'opacity=".4"')}
  if(o.cottage){const r=mix('#9c3b2c',P.k,P.light?.05:.4),w=mix('#f3ece0',P.k,P.light?0:.35);m.r(232,336,190,124,r);m.p('M218,340L326,268L440,340Z',mix('#3b3a3c',P.k,P.light?.1:.4));m.p('M236,338L326,278L420,338Z',r);[[250,366],[338,366]].forEach(([x,y])=>{m.r(x,y,40,40,w);m.glow(x+20,y+20,60,P.key,P.light?.2:.6);m.r(x+4,y+4,32,32,mix(P.key,'#ffffff',.2));m.r(x+18,y+4,4,32,w);m.r(x+4,y+18,32,4,w)});m.r(232,336,5,124,w);m.r(302,306,48,34,w);m.r(306,310,40,26,mix(P.key,P.k,.15))}
  if(o.garden){const b=mix('#7c5a3a',P.k,P.light?.1:.5);m.r(250,350,130,110,b);m.p('M238,354L315,306L392,354Z',mix(P.acc,P.k,P.light?.1:.45));m.r(290,384,44,40,mix(P.key,'#ffffff',.2));m.r(310,384,4,40,b);for(let x=-40;x<240;x+=17)m.r(x,428,9,52,mix('#d9c9a8',P.k,P.light?.1:.55),2);[[24,300],[62,330],[222,316]].forEach(([x,y],i)=>{m.l(`M${x},480V${y+16}`,mix('#5f7446',P.k,.3),4);for(let a=0;a<12;a++){const t=a*Math.PI/6;m.c((x+Math.cos(t)*14).toFixed(1),(y+Math.sin(t)*14).toFixed(1),6,mix('#e2a93b',P.k,P.light?0:.25))}m.c(x,y,10,mix('#5a3a1e',P.k,.2))})}
  if(!o.cottage&&!o.garden){tree(m,o.sx>200?44:352,560,o.tall||330,c,mix('#4a3626',P.k,.4),k);tree(m,o.sx>200?-6:404,540,260,mix(c,P.k,.2),mix('#4a3626',P.k,.5),k)}
  if(o.bench){const b=mix('#7c5a3a',P.k,P.light?.1:.45);[430,454,478].forEach(y=>m.r(18,y,356,14,m.lin(0,y,0,y+14,[0,mix(b,P.key,.3)],[1,b]),3));m.r(40,424,8,150,P.k);m.r(342,424,8,150,P.k)}
  if(o.steam)for(let i=0;i<9;i++)m.glow(R()*400,470-R()*90,60+R()*60,P.light?'#ffffff':mix(P.key,'#ffffff',.6),.3,.5);
  p.at={x:o.px||(o.cottage||o.garden?150:190),y:592,L:(o.sx||110)>200?-1:1};ground(n,P,520)},
 gym(p,P,o){const{sky:s,mid:m,fore:n}=p,f=p.far;sky(s,P,90,300,360);skyline(f,P,330,.8,{lm:o.lm,seed:o.seed||41,x:-20});
  m.p('M-60,-60H450V620H-60ZM20,96V330H128V96ZM140,96V330H248V96ZM260,96V330H368V96Z',m.lin(0,0,390,0,[0,P.wall(.3)],[.5,P.wall(.42)],[1,P.wall(.12)]),'fill-rule="evenodd"');[74,194,314].forEach(x=>m.r(x-2,96,4,234,P.wall(0)));m.r(-60,206,510,4,P.wall(0));m.p('M20,330L128,330L230,640L60,640Z',P.key,'opacity=".08"');
  const b=mix('#1c2024',P.k,P.light?.1:.4),st=mix('#aab2b6',P.k,P.light?.15:.45);m.r(24,150,9,420,b);m.r(357,150,9,420,b);m.r(24,150,342,9,b);m.r(-20,356,430,5,st);[[-6,42],[8,54],[362,54],[378,42]].forEach(([x,h])=>m.r(x,358-h,11,h*2,m.lin(0,358-h,0,358+h,[0,mix(b,P.key,.25)],[.4,b]),4));[[-6,16],[378,16]].forEach(([x,h])=>m.r(x+2,358-h,7,h*2,P.acc,3));
  for(let i=0;i<3;i++){m.r(-10,440+i*40,120,5,st);for(let j=0;j<3;j++){const x=2+j*38;m.r(x,424+i*40,26,6,st,2);m.r(x-4,418+i*40,9,18,b,2);m.r(x+21,418+i*40,9,18,b,2)}}
  p.at={x:o.px||206,y:592,L:1};ground(n,P,530)},
 kitchen(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p;sky(s,P,90,220,300);skyline(f,P,282,.62,{lm:o.lm,seed:o.seed||13,x:-20});
  m.p('M-60,-60H450V560H-60ZM22,110V292H150V110Z',m.lin(0,0,390,0,[0,P.wall(.3)],[.5,P.wall(.5)],[1,P.wall(.14)]),'fill-rule="evenodd"');m.r(16,104,140,7,P.wall(0));m.r(10,290,152,9,mix(P.wall(.4),P.key,.35));m.r(84,110,4,182,P.wall(0));
  const tl=mix(P.wall(.7),mix(['#dfe6e0','#c9d6d4','#ead9b8'][(o.seed||0)%3],P.k,P.light?.03:.55),.6);for(let r=0;r<7;r++)for(let c=0;c<20;c++)m.r(-60+c*26,312+r*26,24.500,24.500,tl,1.5,`opacity="${(.55+((c*7+r*5)%6)*.07).toFixed(2)}"`);
  m.r(188,176,230,6,mix('#8a6238',P.k,P.light?.1:.45));m.r(188,250,230,6,mix('#8a6238',P.k,P.light?.1:.45));const R=seeded((o.seed||6)+2);[176,250].forEach(y=>{for(let x=194;x<396;){const w=14+R()*14,h=20+R()*26,c=mix(['#c9a25c','#a94f3a','#7f9a86','#e4d6bc','#5a7480'][Math.floor(R()*5)],P.k,P.light?.08:.45);m.r(x,y-h,w,h,c,3);m.r(x+1,y-h-4,w-2,5,mix(c,P.k,.4),1);m.r(x+2.500,y-h+4,1.600,h-9,P.key,0,'opacity=".5"');x+=w+5+R()*9}});
  if(!o.fridge)[[214,40],[256,52],[302,44],[346,34]].forEach(([x,h],i)=>{m.l(`M${x},258V${268+h*.4}`,P.k,3);m.c(x,268+h*.4+16,16-i,m.lin(x-16,0,x+16,0,[0,mix('#a9683c',P.k,.2)],[1,mix('#5a3018',P.k,.5)]))});
  else{const w=mix('#dfe3df',P.k,P.light?.04:.5);m.r(286,104,150,420,m.lin(286,0,436,0,[0,mix(w,P.key,.15)],[1,mix(w,P.k,.3)]),8);m.r(286,236,150,3,mix(w,P.k,.5));m.r(296,186,4,36,mix(w,P.k,.5),2);m.r(296,254,4,60,mix(w,P.k,.5),2);[[316,130,'#d9a441'],[352,122,'#b8503c'],[322,170,'#5f8290'],[366,166,'#e9dfcd']].forEach(([x,y,c],i)=>m.r(x,y,26,30,mix(c,P.k,P.light?.03:.3),1,`transform="rotate(${i*4-6} ${x} ${y})"`))}
  lamp(m,P,o.lampx||206,96,{s:1.25});p.at={x:o.px||200,y:532,L:o.L||1};p.top=531;table(n,P,512,{plain:1})},
 // police stations and lost property
 office(p,P,o){const{mid:m,fore:n}=p;m.r(-60,-60,510,700,m.lin(0,0,390,0,[0,P.wall(.42)],[.5,P.wall(.6)],[1,P.wall(.2)]));m.r(-60,330,510,300,P.wall(.12));m.r(-60,328,510,4,mix(P.wall(.3),P.key,.3));m.r(70,54,250,9,P.light?'#fffaf0':mix(P.key,'#ffffff',.5),4);m.glow(195,66,250,P.key,P.light?.3:.42,.5);
  if(o.lost){for(let r=0;r<3;r++){const y=196+r*88;m.r(-10,y,420,6,mix('#8a6238',P.k,P.light?.1:.45));const R=seeded((o.seed||3)+r);for(let x=4;x<390;){const t=Math.floor(R()*4),c=mix(['#8a4a34','#3d5964','#b98f45','#5b6040','#6d4a5a','#9aa3a0'][Math.floor(R()*6)],P.k,P.light?.08:.4);
    if(t===0){m.r(x,y-34,46,34,c,5);m.l(`M${x+13},${y-34}q0,-12 10,-12q10,0 10,12`,c,4);m.r(x,y-22,46,2.500,P.key,0,'opacity=".4"');x+=54}else if(t===1){m.p(`M${x},${y}L${x+5},${y-58}L${x+10},${y}Z`,c);m.l(`M${x+5},${y-58}v-7q0,-6 6,-6`,c,2.600);x+=20}else if(t===2){m.r(x,y-26,34,26,mix('#b08a5a',P.k,P.light?.1:.45),1);m.r(x+14,y-26,6,26,mix('#d9c39a',P.k,P.light?.1:.45));x+=40}else{m.p(`M${x},${y}V${y-30}Q${x},${y-46} ${x+16},${y-46}Q${x+32},${y-46} ${x+32},${y-30}V${y}Z`,c);m.r(x+6,y-20,20,14,mix(c,P.k,.3),3);x+=40}}}}
  else{m.r(26,128,168,120,mix('#a8855a',P.k,P.light?.1:.5),3);const R=seeded(o.seed||8);for(let i=0;i<7;i++){const x=36+i%4*39,y=138+(i>3?54:0);m.r(x,y,30,40-R()*8,mix(['#f3ede0','#e4d7b8','#cfdcdc'][i%3],P.k,P.light?0:.35),1,`transform="rotate(${(R()*8-4).toFixed(1)} ${x} ${y})"`);m.c(x+15,y+3,2.400,P.acc)}
   m.c(292,176,31,P.k);m.c(292,176,27,P.light?'#fffdf6':mix(P.key,'#ffffff',.35));m.l('M292,176V157M292,176L306,184',P.k,2.800,'stroke-linecap="round"');for(let i=0;i<3;i++){m.r(232+i*62,258,56,240,mix(P.wall(.3),'#6d7a7c',.4),3);for(let r=0;r<4;r++){m.r(236+i*62,264+r*44,48,38,mix(P.wall(.4),'#7d8a8c',.45),2);m.r(252+i*62,280+r*44,16,4,mix(P.key,P.k,.3),2)}}}
  p.at={x:o.px||200,y:512,L:o.L||1};p.top=509;table(n,P,488)},
 // up high: a mountain hut, a rooftop, a footbath in the hills
 hills(p,P,o){const{sky:s,far:f,mid:m,fore:n}=p;sky(s,P,300,300,400);if(o.stars){const R=seeded(3);for(let i=0;i<46;i++)s.c((R()*390).toFixed(0),(R()*230).toFixed(0),(.5+R()*.9).toFixed(1),'#fff6e2',`opacity="${(.3+R()*.6).toFixed(2)}"`)}
  if(o.uvalley){f.p('M-60,420V230L-20,206L40,214L78,262C104,326 130,356 172,358C214,356 236,326 262,262L302,210L356,200L450,236V420Z',P.f(.62));f.p('M-20,206L40,214L60,238L36,232L22,246L4,226ZM302,210L356,200L396,214L372,226L352,216L330,236Z',mix(P.f(.62),P.light?'#ffffff':P.c,.6))}
  else f.g('translate(0 414) scale(1.02 1.25)',()=>MARK[o.lm==='karst'?'karst':'peaks'](f,P.f(.72),0,P));
  f.p('M-60,440V398C20,366 90,392 160,380C250,362 330,392 450,372V440Z',P.f(.46));const g=o.snow?mix('#e8eef0',P.f(.5),P.light?.08:.5):P.f(.26);m.p('M-60,560V430C40,410 130,434 220,424C310,412 380,430 450,420V560Z',g);
  if(o.roof){skyline(m,P,456,.9,{low:1,bare:0,seed:o.seed||33,x:0});m.r(-60,462,510,70,mix(P.wall(.4),'#b9a184',.3));m.r(-60,460,510,6,mix(P.wall(.5),P.key,.4));bulbs(m,P,[[-30,130,220,96,7,34],[150,92,430,150,8,40]],{s:1.5})}
  if(o.hut){const w=mix('#7c4a30',P.k,P.light?.05:.45);m.r(270,330,180,150,w);for(let y=344;y<480;y+=15)m.r(270,y,180,1.500,P.k,0,'opacity=".35"');m.p('M250,336L372,262L470,320V336Z',mix('#e8eef0',P.k,P.light?.02:.3));m.r(300,372,52,46,mix('#f0e6d2',P.k,.1));m.glow(326,395,80,P.key,.6);m.r(304,376,44,38,mix(P.key,'#ffffff',.2));m.r(324,376,4,38,w)}
  if(o.steam){m.p('M-60,540V470Q60,456 190,470T450,466V540Z',mix('#7fa5a3',P.f(.4),P.light?.2:.55));[[-20,30],[20,24],[62,32],[300,30],[340,24],[380,34]].forEach(([x,r])=>m.p(`M${x-r},486q${r*.2},${-r*.8} ${r},${-r*.8}q${r*.8},0 ${r},${r*.8}z`,mix('#6d6a64',P.k,P.light?.15:.55)));const R=seeded(8);for(let i=0;i<10;i++)m.glow(R()*400,450-R()*110,56+R()*60,P.light?'#ffffff':mix(P.key,'#ffffff',.55),.3,.6)}
  p.at={x:o.px||190,y:592,L:-1};ground(n,P,520)}});
// ---------- everyone, one line each ----------
const CAST={};(()=>{const u=`tom|Tom|m26|2|square|side/brown|stubble|tee/navy
lea|Léa|f24|2|heart|bob/dark|freckles brow:2|stripe/cream
karim|Karim|m38|4|square|crop/black|beard brow:3 nose:3|apron/teal
roux|Madame Roux|f68|1|oval|perm/white|glasses|coat/plum
hugo|Hugo|m27|3|long|mop/fair|stubble|hoodie/navy
odile|the shop assistant|f51|2|round|bob/red|studs lip:2|blazer/forest
petit|Monsieur Petit|m72|1|long|recede/white|tash|vest/olive
bastien|the guard|m33|6|oval|fade/black|goatee|uniform/navy
camille|Camille|f31|5|heart|wavy/black|hoops lip:3 nose:1|blazer/brick
maud|the waitress|f29|1|oval|bun/fair|brow:2|apron/ink
gilles|the stallholder|m55|3|broad|cap/grey|stubble nose:4|apron/forest
mehdi|Mehdi|m25|4|oval|curls/black|brow:3|knit/sand
yves|the pharmacist|m47|2|long|side/brown|glasses|shirt/white
ines|Inès|f28|4|oval|long/black|brow:2 lip:2|roll/brass
solene|the restaurant|f36|7|round|afro/black|hoops lip:3 nose:4|scoop/brick
thierry|the officer|m59|2|broad|bald/grey|tash glasses|uniform/grey
manon|Manon|f30|2|heart|pixie/red|studs freckles|scoop/teal
leroy|Madame Leroy|f57|3|long|knot/grey|studs brow:2|blazer/navy
yuki|Yuki|f25|2|oval|fringe/black|eye:3 nose:1|knit/cream
sato|the cook|m44|2|square|beanie/black|eye:3 stubble|apron/ink
hana|the lady|f74|2|round|perm/grey|eye:3 round|knit/plum
ken|Ken|m29|3|long|quiff/black|eye:3|shirt/navy
aoi|the shop assistant|f33|1|heart|bob/black|eye:3 studs|blazer/ink
mori|the officer|m48|2|oval|cap/black|eye:3 glasses|uniform/navy
rin|the guard|f27|2|round|tail/dark|eye:3|uniform/navy
emi|the receptionist|f41|2|oval|knot/black|eye:3 round|blazer/forest
miho|Miho|f29|2|heart|wavy/dark|eye:3 lip:2|roll/rose
goro|the guard|m56|3|broad|side/grey|eye:3 glasses|uniform/grey
jun|the shop assistant|m31|2|long|mop/dark|eye:3 nose:1|shirt/sky
tomo|the pharmacist|f52|2|long|pixie/dark|eye:3 glasses|shirt/white
haru|the cook|m39|3|broad|buzz/black|eye:3 goatee|apron/brick
daiki|Daiki|m34|3|square|crop/black|eye:3 stubble brow:3|knit/olive
mai|Mai|f28|1|oval|long/dark|eye:3 studs|coat/sand
riku|Riku|m23|2|heart|curls/dark|eye:3|hoodie/teal
passj|the man|m52|2|long|recede/black|eye:3 round|coat/grey
passw|the woman|f45|2|oval|bob/dark|eye:3|coat/navy
xiaoyu|Xiaoyu|f24|1|heart|long/black|eye:3 nose:1|knit/rose
chen|the waiter|m50|3|broad|buzz/black|eye:3|apron/ink
wang|Auntie Wang|f63|2|round|perm/black|eye:3 studs|coat/brick
dawei|Dawei|m30|3|square|crop/black|eye:3 brow:3|tee/grey
bo|the stall owner|m39|4|square|cap/black|eye:3 stubble|apron/olive
zhao|the passer-by|m70|3|long|recede/white|eye:3 round|vest/navy
lin|the ticket seller|f35|2|oval|tail/black|eye:3 glasses|uniform/navy
driver|the driver|m46|4|broad|crop/grey|eye:3 tash|shirt/sky
ting|the receptionist|f31|3|heart|fringe/dark|eye:3 hoops|blazer/olive
xiaoli|Xiaoli|f27|2|round|bob/dark|eye:3 round lip:2|shirt/cream
gang|the officer|m56|2|square|slick/grey|eye:3|uniform/ink
mei|Xiaomei|f28|2|round|bun/black|eye:3 lip:2|scoop/plum
hao|the shop assistant|m22|2|oval|curls/black|eye:3|hoodie/sand
liu|the pharmacist|f46|1|long|bob/dark|eye:3 studs|shirt/white
yan|the waitress|f38|3|oval|knot/black|eye:3 brow:2|apron/brick
ajie|Ajie|m26|3|long|mop/black|eye:3 stubble|tee/teal
xiaolin|Xiaolin|f29|1|oval|wavy/black|eye:3 studs|coat/sky
laozhang|Lao Zhang|m61|4|broad|bald/grey|eye:3 stubble|tee/brick
elsa|Elsa|f26|1|oval|long/fair|brow:2 freckles|knit/navy
yonas|the barista|m27|7|oval|crop/black|nose:4|apron/sand
gunilla|Gunilla|f69|1|round|bob/white|round|coat/teal
oskar|Oskar|m28|1|square|quiff/red|beard|knit/cream
signe|the shop assistant|f45|2|heart|pixie/grey|studs|blazer/ink
lars|Lars|m64|1|long|recede/white|glasses|coat/olive
kvinna|the woman|f37|2|round|bob/brown||coat/brick
fatima|the receptionist|f34|6|oval|scarf/black|lip:2|blazer/brass
liv|the waitress|f38|1|long|bun/red|freckles|apron/forest
sara|Sara|f29|4|heart|curls/dark|hoops lip:2|scoop/brass
axel|the officer|m41|1|broad|bald/fair|beard|uniform/navy
birgit|Birgit|f72|1|oval|bun/white|glasses|knit/brick
maja|Maja|f23|2|round|tail/fair|freckles|hoodie/olive
farid|Farid|m44|5|square|side/black|tash glasses|shirt/white
samir|Samir|m33|4|long|fade/black|beard brow:3|apron/ink
lena_s|Lena|f36|1|heart|beanie/fair|freckles|knit/teal
linnea|Linnea|f27|1|oval|wavy/red|studs|coat/cream
amir|Amir|m24|4|oval|mop/black|stubble brow:3|roll/plum
lucia|Lucía|f25|3|heart|wavy/dark|hoops lip:2|tee/brick
paco|Paco|m58|3|broad|slick/grey|tash nose:3|apron/ink
manuel|Don Manuel|m76|3|long|recede/white|round|vest/sand
diego|Diego|m29|4|square|curls/dark|stubble brow:3|tee/teal
ana|the stallholder|f40|5|round|locs/black|hoops nose:4 lip:3|scoop/brass
carmen|Doña Carmen|f70|3|heart|knot/grey|studs lip:2|coat/plum
irene|the receptionist|f28|1|oval|fringe/brown|round|blazer/forest
rosa|the waitress|f44|3|oval|tail/black|studs|apron/brick
marta|Marta|f31|2|long|bob/brown|brow:2 freckles|shirt/sky
rafa|the officer|m46|4|square|buzz/black|beard glasses|uniform/navy
pilar|Pilar|f62|2|oval|perm/red|studs lip:2|knit/rose
iker|Iker|m24|2|oval|fade/brown|goatee|shirt/cream
farmaes|the pharmacist|f53|2|heart|bob/grey|glasses|shirt/white
olga|Olga|f35|1|square|mop/fair|freckles|hoodie/teal
nuria|Nuria|f34|3|long|knot/black|brow:2 nose:3|coat/navy
clara|Clara|f27|3|round|pixie/dark|hoops|roll/forest
ruben|Rubén|m41|2|broad|crop/red|beard|knit/olive
lena|Lena|f27|1|heart|pixie/fair|studs brow:2|roll/ink
weber|Frau Weber|f61|2|round|bob/grey|glasses|apron/brick
krause|Herr Krause|m73|1|broad|cap/grey|tash|coat/grey
jonas|Jonas|m30|2|long|side/fair|stubble|knit/teal
uwe|the stallholder|m57|1|broad|bald/white|beard round|vest/forest
schmidt|Frau Schmidt|f54|2|heart|perm/fair|studs|coat/navy
petra|the receptionist|f43|3|oval|tail/dark|brow:2|blazer/plum
kofi|the waiter|m26|7|oval|locs/black|nose:4|apron/ink
miriam|Miriam|f33|4|round|afro/dark|hoops lip:2|tee/brass
sabine|the officer|f39|1|long|knot/red|studs|uniform/navy
emre|Emre|m25|4|square|quiff/black|beard|hoodie/grey
ayse|the shop assistant|f32|3|oval|long/dark|brow:2 lip:2|blazer/cream
apothe|the pharmacist|f58|1|long|pixie/white|round|shirt/white
lukas|the restaurant|m40|1|square|buzz/brown|glasses|vest/ink
nele|Nele|f24|2|round|bun/brown|freckles|hoodie/rose
clara_d|Clara|f28|2|heart|bob/black|studs|coat/brick
uschi|Uschi|f66|1|broad|fringe/white|lip:2|shirt/olive
giulia|Giulia|f26|3|oval|wavy/brown|hoops lip:2 brow:2|scoop/olive
marco|Marco|m42|3|long|slick/black|goatee nose:3|apron/ink
rossi|Signora Rossi|f71|2|round|perm/grey|studs lip:2|coat/forest
luca|Luca|m28|4|square|curls/brown|stubble|tee/white
amina|the stallholder|f30|6|oval|afro/black|hoops lip:3|scoop/teal
bianchi|Signor Bianchi|m67|3|broad|recede/grey|tash glasses|blazer/sand
teresa|the receptionist|f48|3|oval|bob/dark|studs nose:3|blazer/navy
dario|the waiter|m22|3|heart|fade/dark|brow:3|vest/ink
chiara|Chiara|f33|2|heart|bob/red|glasses|shirt/sky
sergio|the officer|m45|4|square|side/grey|stubble|uniform/ink
salvo|Salvo|m27|4|long|mop/black|beard|knit/cream
paolo|Paolo|m51|2|long|side/grey|round|vest/navy
ferri|Dottoressa Ferri|f55|2|long|knot/white|round lip:2|shirt/white
pina|Pina|f63|3|round|bun/grey|studs lip:2|knit/brick
marta_i|Marta|f29|2|oval|fringe/dark|freckles|roll/plum
elena|Elena|f30|3|heart|long/brown|studs|coat/teal
ciro|Ciro|m47|4|broad|bald/black|tash|apron/white
davide|Davide|m31|3|square|curls/black|stubble brow:3|shirt/navy
ufficio|the clerk|m37|2|oval|crop/brown|glasses|uniform/grey`;u.split('\n').forEach(l=>{const r=parse(l);CAST[r.id]=r})})();
// ---------- one line per situation: person, set, hour, options ----------
const DW={fr:{'Léa':'lea'},ja:{'男の人':'passj','女の人':'passw'},zh:{'司机':'driver'},sv:{Kvinna:'kvinna',Kassa:'ufficio',Elsa:'elsa'},es:{Taquilla:'ufficio'},de:{Schalter:'ufficio'},it:{Bigliettaio:'ufficio'}}; // the other person in a dialogue, when it isn't the one you go on to talk to
const PLACES=(()=>{const src={
fr:`lea room night party s:44
karim counter dawn sea lm:basilica
roux street dusk rain stop awn:0 lx:352
ines street dawn s:21
hugo water dusk
hugo water dawn s:4
odile counter dusk back:rail lm:eiffel t:3
petit street dawn s:9
bastien platform dawn
camille desk night
maud counter night back:board t:0
mehdi terrace night s:33 crowd:hugo+manon
gilles market dawn
yves counter dawn back:cross lamps:0
hugo park dawn sx:300 bare tree:round lake
lea room dusk phone s:5 t:5
karim kitchen dawn s:12 L:-1
lea kitchen dawn s:4 L:-1
ines kitchen night s:9 fridge
karim gym dawn wear:tee/navy
ines room night party s:51 L:1 t:3
manon hills dawn s:5
ines terrace dusk
manon counter night back:bottles s:9 t:5 px:180
mehdi counter dusk back:stacks t:1 lamps:195-90
solene counter night phone back:bottles t:0
thierry office dusk lost
leroy room dawn s:71 t:2 wx0:44
manon carriage dusk
karim kitchen night rain s:8 fridge
ines terrace night s:91 lm:eiffel t:1
hugo terrace dusk crowd:lea+mehdi s:51`,
ja:`yuki room dusk lm:pagoda
sato counter night back:noren lamps:60-74,330-74
hana park dawn bench s:12 lm:pagoda blossom
miho street dawn s:21 awn:0
ken counter night back:bottles lamps:90-90,300-90 t:0
ken water dawn s:4
aoi counter dawn back:rail t:4
mori street night s:14 awn:0
rin platform dusk
emi desk dusk lm:fuji
ken terrace night s:33 crowd:mai+riku
yuki room night phone plain s:7 rain
riku kitchen dawn s:12 L:-1
ken gym dawn s:3
goro office night lost s:9
tomo counter night back:cross lamps:0 snow
miho room dawn plain s:33 t:2
daiki counter night back:noren s:9 t:3 lamps:60-74,330-74
yuki hills dawn s:5 lm:fuji
miho counter dawn s:21 machine:0 t:3 sea
mai park dusk river blossom lm:pagoda sx:300
jun counter dusk back:stacks t:1
haru counter night phone back:board t:0
daiki hills dusk steam
riku kitchen night s:5 fridge
yuki room night s:61 lm:pagoda party`,
zh:`xiaoyu room night party s:44 low
chen counter dawn back:board t:0
wang park dawn bench s:12 tree:round
xiaoli street dawn s:21 lm:towers
dawei carriage dawn karst
ajie water dawn s:4 palm
bo market night s:17 lm:towers
zhao street dusk s:9
lin platform dawn s:6
ting desk night t:2
dawei terrace night s:33 lm:towers crowd:xiaoli+hao
xiaoyu room night phone s:7 rain t:5
dawei kitchen dawn s:12 L:-1
dawei gym dawn s:3 lm:towers
gang office dusk s:4
liu counter night back:cross lamps:0
xiaoli room dusk s:33 lm:towers t:1
xiaolin counter night back:board s:9 t:3
dawei hills dawn s:5
mei kitchen dusk s:7 snow
xiaolin park dusk lake sx:300 s:8 low
hao counter dusk back:rail t:4
yan counter night phone back:bottles t:0
ajie hills dusk roof low
laozhang market night s:29 t:2
xiaoyu water dusk s:4`,
sv:`elsa kitchen night s:6
yonas counter dawn s:14 sea
gunilla street dawn stop awn:0 snow
sara street dawn s:21 lm:spire
oskar water dawn jetty
oskar water dawn s:4 jetty
signe counter dusk back:rail t:3
lars street dusk s:9 lm:spire
fatima desk night
liv counter night back:board t:1
samir terrace night s:33 crowd:sara+oskar
elsa room night phone s:5 snow
amir kitchen dawn s:12 L:-1
oskar gym dawn s:3
axel office dusk s:4
farid counter dusk back:cross lamps:0
sara terrace dusk bare s:7
elsa kitchen night s:9 fridge
linnea hills dawn s:5
birgit park dusk cottage sx:90
linnea park dawn river sx:300 tree:round s:9
maja counter dawn back:stacks snow t:4
samir counter night phone back:bottles s:7 t:4
lena_s hills night uvalley hut snow stars
amir kitchen dusk s:11 fridge L:-1
elsa water dusk rocks`,
es:`lucia room night party s:44
paco counter dusk back:bottles t:0 lm:giralda
manuel street dawn stop awn:0 s:5
marta street dawn s:21
diego water dusk palm
diego water dawn s:4 palm
ana market dawn s:21
carmen street dusk s:9 lm:dome
irene desk night t:3
rosa counter dawn back:board t:2
ruben terrace night s:33 crowd:diego+nuria
lucia room dusk phone s:7 t:5
diego kitchen dawn s:12 L:-1
diego gym dawn s:3
rafa office night s:4
farmaes counter dawn back:cross lamps:0
marta terrace dusk s:23 lm:dome
lucia kitchen night s:9 fridge
nuria hills dawn s:5
pilar kitchen dawn s:5
clara counter dawn s:31 lm:dome t:3
iker counter dusk back:rail rain t:1
olga counter dusk phone s:12 sea machine:0 t:1
nuria water dusk ferry
ruben counter night back:oven t:0
lucia terrace night s:51 palm`,
de:`lena counter night back:bottles s:5 lm:tv t:4
weber counter dawn back:bread t:3
krause street dusk stop awn:0 rain lm:dome
miriam street dawn s:21 lm:church
jonas water dawn s:3
jonas water dawn s:4 jetty
uwe market dusk s:9 lm:tv
schmidt street dawn s:14 lm:church
petra desk dusk t:2
kofi counter night back:board lm:koln t:0
kofi terrace night s:33 lm:koln crowd:nele+jonas
lena room night phone s:7 rain
emre kitchen dawn s:12 L:-1
jonas gym dawn s:3
sabine office dusk s:4 t:1
apothe counter dusk back:cross lamps:0
miriam park dusk river sx:300 s:8
lena kitchen night s:9 fridge
nele hills dawn s:5
emre kitchen night s:4 fridge
clara_d park dusk lake s:12 lm:church
ayse counter dawn back:rail t:4
lukas counter night phone back:bottles s:14 t:0
nele carriage dawn castle
uschi park dawn garden sx:90
lena water dusk s:7 jetty`,
it:`giulia room night party s:44
marco counter dawn lm:dome s:9
rossi street dusk stop awn:0 lm:volcano lx:352
chiara street dawn s:21 lm:duomo
luca water dusk
luca water dawn s:4
amina market dawn lm:duomo
bianchi street dawn s:9 rain
teresa desk dusk t:3
dario counter night back:board t:2
davide terrace night s:33 crowd:chiara+luca
giulia room dusk phone s:7 t:5
giulia kitchen dawn s:12 L:-1
luca gym dawn s:3
sergio office night s:4
ferri counter dusk back:cross lamps:0
chiara terrace dusk s:23
salvo kitchen night s:9 fridge
elena hills dawn s:5
salvo kitchen dusk s:5
elena park dusk wall sx:300 lm:church tree:round
paolo counter dawn back:stacks t:3
pina kitchen dawn phone s:8 L:-1 lm:cypress
marta_i carriage dusk
ciro counter night back:oven t:0
davide water night harbour s:8`},out={};
 for(const l in src)out[l]=src[l].split('\n').map(r=>{const[who,set,...x]=r.split(' '),o={who,set,l,tod:'dusk'};x.forEach(t=>{const[a,b]=t.split(':');if(/^(night|dusk|dawn)$/.test(a))o.tod=a;else if(a==='rain'||a==='snow'){o.wx=a;if(a==='snow')o.snow=1}else if(a==='lamps')o.lamps=b==='0'?[]:b.split(',').map(q=>q.split('-').map(Number));else o[a]=b===undefined?1:isNaN(b)?b:+b});if(o.s)o.seed=o.s;return o});return out})();
const TINT=['#8a3f2c','#2f5a66','#63703f','#946d34','#434b66','#74475a'];
const SHEETS=['sky','far','mid','who','fore'];
function place(o,light){const P=pal(o.l,o.tod,light),p={};P.wear=o.wear;if(o.t!=null){const w=P.wall;P.wall=d=>mix(w(d),TINT[o.t],light?.26:.2)}SHEETS.forEach(k=>p[k]=new Pen());SETS[o.set](p,P,o);if(o.phone)phoneProp(p,P);return{P,p,o,at:p.at,top:p.top||0,table:p.top}}
function phoneProp(p,P){const y=(p.top||509)-5,n=p.fore;n.glow(316,y-20,90,P.key,.4);n.p(`M296,${y}L302,${y-60}H338L334,${y}Z`,P.k);n.p(`M301,${y-4}L306,${y-56}H334L330,${y-4}Z`,mix(P.key,'#ffffff',.3))}
const sheet=(pen,vb='0 0 390 844')=>`<svg viewBox="${vb}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${pen.o}</svg>`;
const flat=(s,vb='0 60 390 480',who)=>`<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SHEETS.map(k=>k==='who'?human(who||s.o.who,s.P,s.at.x,s.at.y,s.at.L):s.p[k].o).join('')}</svg>`;
