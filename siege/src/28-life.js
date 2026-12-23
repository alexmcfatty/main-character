// ---------- street life: residents, crew in the yards, animals, deliveries, smoke and leaves ----------
// Only on your own base (and a quick scatter when a raid starts). Nobody here can be tapped or hurt, nothing is saved. People walk
// the street tree from grPaint (GR.net). Every figure is a few baked frames in one small sheet, so a full street costs very little.
const LF={w:[],net:null,keys:[],crew:[],cr:'',puff:[],leaf:[],run:null,seen:null,gate:0};
const LF_MAX=24,LF_H=0.364; // standing height in units
const lfN=()=>{const r=typeof residents==='function'?residents():20;return Math.round(Math.min(LF_MAX,2+Math.sqrt(r)*1.12))};
// who turns up, in order, as the place fills. from = Manor level
const LF_CAST=[['res0'],['stray'],['tradie'],['res1'],['ibis'],['res2'],['parcel'],['res3'],['meter',3],['jog'],['res4'],['ibis'],['nan'],['skate',3],['res5'],['ute',2],['res0'],['jog2',4],['ibis',4],['scoot',4],['res2'],['suit',5],['res4'],['res1'],['parcel'],['suit',7],['skate'],['nan']];
const LF_SK=['#f0c9a4','#c98d63','#8a5a3c','#e2b48c','#5f3d2a','#d9a679'];
// top, legs, hair, skin, prop
const LF_LOOK={res0:['#5f86b8','#2f3a52','#4a3226',0,'bag'],res1:['#c06a56','#3b3f4c','#1f1a1c',2,'phone'],res2:['#d9c39a','#5a4632','#a8623a',3,'coffee'],res3:['#5a9a7c','#2f3a52','#15131a',4,'bag'],res4:['#8b6fa8','#3a3a48','#d8b06a',0,'coffee'],res5:['#c79a4b','#46546c','#2a1f1c',1,'phone'],
 tradie:['#e08a3a','#3a4560','#5a3a26',3,'esky'],parcel:['#7a5a3c','#4a3a2c','#20191a',1,'box'],jog:['#d25a5a','#23283a','#6a4028',5,'jog'],jog2:['#5fb0c4','#23283a','#141218',2,'jog'],nan:['#a86f8a','#5c5360','#d8dade',0,'trolley'],skate:['#3a3f4c','#7a6a52','#c07a3e',3,'skate'],suit:['#2f3a55','#232b40','#3a2a22',5,'case'],meter:['#d9c39a','#3d5a7a','#5a3a26',0,'fists'],scoot:['#c79a4b','#26344d','#1a1618',4,'scoot']};
const LF_SH=new Map();
const lfPx=()=>Math.max(16,Math.min(120,Math.ceil(tw*DPR*LF_H/12)*12)); // sheet resolution follows the zoom in steps
// bake n columns x 2 rows (front, back) with an outline; paint(g,col,back) draws a figure 1 unit tall with its feet at 0,0
function lfSheet(key,n,paint){const S=lfPx(),k=key+S+(LT()?'d':'n');let s=LF_SH.get(k);if(s)return s;if(LF_SH.size>90)LF_SH.clear();const cw=Math.ceil(S*1.3),ch=Math.ceil(S*1.42),c=document.createElement('canvas'),a=document.createElement('canvas');c.width=a.width=cw*n;c.height=a.height=ch*2;const g=a.getContext('2d'),m=c.getContext('2d');
 for(let r=0;r<2;r++)for(let i=0;i<n;i++){g.save();g.beginPath();g.rect(i*cw,r*ch,cw,ch);g.clip();g.translate((i+.5)*cw,(r+1)*ch-S*.2);g.scale(S,S);g.lineCap=g.lineJoin='round';paint(g,i,r===1);g.restore();
  m.fillStyle=LT()?'rgba(40,34,26,.28)':'rgba(3,5,12,.45)';m.beginPath();m.ellipse((i+.5)*cw,(r+1)*ch-S*.2,S*.25,S*.1,0,0,7);m.fill()}
 const b=document.createElement('canvas');b.width=a.width;b.height=a.height;const h=b.getContext('2d');h.drawImage(a,0,0);h.globalCompositeOperation='source-in';h.fillStyle='#0b0d16';h.fillRect(0,0,b.width,b.height);const o=Math.max(.8,S*.028);for(let i=0;i<8;i++)m.drawImage(b,Math.cos(i*.785)*o,Math.sin(i*.785)*o);m.drawImage(a,0,0);
 s={c,cw,ch,S};LF_SH.set(k,s);return s}
function lfBlit(s,col,back,x,y,flip,h){const p=P(x,y),k=tw*(h||LF_H)/s.S,w=s.cw*k,hh=s.ch*k;if(p[0]<-w||p[0]>W+w||p[1]<-hh||p[1]>H+hh)return;const Y=p[1]-hh+s.S*.2*k;if(flip){cx.save();cx.translate(p[0],0);cx.scale(-1,1);cx.drawImage(s.c,col*s.cw,back?s.ch:0,s.cw,s.ch,-w/2,Y,w,hh);cx.restore()}else cx.drawImage(s.c,col*s.cw,back?s.ch:0,s.cw,s.ch,p[0]-w/2,Y,w,hh)}
const lfL=(g,c,w,...q)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.stroke()},lfE=(g,c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b||a,0,0,7);g.fill()};
// a chunky little person, about 3.5 heads. frames 0-5 walk, 6 stand, 7 sit, 8 arms up (telling someone off, or waving)
function lfMan(key){const L=LF_LOOK[key],[top,leg,hair,sk,prop]=L,skin=LF_SK[sk];return lfSheet(key,9,(g,f,back)=>{const walk=f<6,sit=f===7,act=f===8,run=prop==='jog',still=prop==='skate'||prop==='scoot',ph=f/6*Math.PI*2,A=walk&&!still?Math.sin(ph):0,bob=walk&&!still?Math.abs(Math.cos(ph))*.035:0,sw=(run?.2:.13)*A,dy=sit?.2:prop==='skate'?-.07:prop==='scoot'?-.1:0,shoe=arSh(leg,-.45);
 if(prop==='skate'){lfL(g,'#8a5a3c',.05,-.24,-.07,.24,-.07);lfE(g,'#d9c39a',-.16,-.03,.035);lfE(g,'#d9c39a',.16,-.03,.035)}
 if(prop==='scoot'){lfL(g,'#6b7688',.05,-.24,-.09,.26,-.09);lfE(g,'#1c202b',-.26,-.05,.06);lfE(g,'#1c202b',.28,-.05,.06);lfL(g,'#97a2b4',.035,.26,-.09,.2,-.62);lfL(g,'#1c202b',.04,.12,-.62,.28,-.62)}
 g.translate(0,dy-bob);
 // legs
 if(sit){lfL(g,leg,.12,-.05,-.34,.12,-.32,.13,-.18);lfL(g,arSh(leg,-.2),.12,.03,-.34,.2,-.31,.21,-.17)}
 else{const y0=-.36;lfL(g,arSh(leg,-.25),.125,.04,y0,.05-sw,-.05+Math.max(0,-A)*(run?-.12:-.05)+bob);lfL(g,shoe,.09,.05-sw,-.035+bob,.1-sw,-.035+bob);lfL(g,leg,.125,-.04,y0,-.04+sw,-.05+Math.max(0,A)*(run?-.12:-.05)+bob);lfL(g,shoe,.09,-.04+sw,-.035+bob,.02+sw,-.035+bob)}
 // far arm, body, near arm
 const sh=-.66,hx=.15;if(act)lfL(g,arSh(top,-.25),.09,.12,sh+.04,.26,sh-.06,.2,sh-.24);else lfL(g,arSh(top,-.25),.09,.12,sh+.04,.17-sw*.7,sh+.2,prop==='phone'||run?.22:.15-sw,prop==='phone'||run?sh+.13:sh+.32);
 g.fillStyle=top;g.beginPath();g.moveTo(-.155,sh+.02);g.quadraticCurveTo(0,sh-.09,.155,sh+.02);g.lineTo(.135,-.33);g.quadraticCurveTo(0,-.28,-.135,-.33);g.closePath();g.fill();g.fillStyle='rgba(255,240,214,.16)';g.beginPath();g.moveTo(-.155,sh+.02);g.quadraticCurveTo(-.08,sh-.07,-.03,sh-.045);g.lineTo(-.06,-.31);g.lineTo(-.135,-.33);g.closePath();g.fill();
 if(prop==='esky'){g.fillStyle='#f4e36a';g.fillRect(-.15,-.54,.3,.035);g.fillRect(-.145,-.44,.29,.035)}if(prop==='case'&&!back){g.fillStyle='#e9e2d2';g.beginPath();g.moveTo(-.02,sh-.03);g.lineTo(.09,sh-.03);g.lineTo(.04,-.46);g.closePath();g.fill();lfL(g,'#94393f',.03,.04,sh-.01,.04,-.49)}
 if(prop==='parcel'||prop==='box'){g.fillStyle='#c79a63';g.fillRect(-.02,-.62,.3,.25);g.fillStyle='#8f6a3e';g.fillRect(.22,-.62,.06,.25);g.fillStyle='#e6d2ae';g.fillRect(.08,-.62,.05,.25);lfL(g,top,.09,-.11,sh+.05,-.03,-.48,.1,-.42)}
 else if(act)lfL(g,top,.1,-.12,sh+.05,-.28,sh-.04,-.2,sh-.24);else if(prop==='scoot')lfL(g,top,.1,-.1,sh+.05,.02,-.5,.16,-.53);
 else if(run)lfL(g,skin,.09,-.12,sh+.05,-.16+sw*.8,-.48,-.04+sw,-.5);else if(prop==='coffee'&&!sit){lfL(g,top,.1,-.12,sh+.05,-.13,-.48,.02,-.54);g.fillStyle='#efe6d2';g.fillRect(.01,-.62,.07,.11);g.fillStyle='#7a4c3e';g.fillRect(.01,-.58,.07,.04)}
 else{const ex=-.15+sw,ey=-.34;lfL(g,top,.1,-.12,sh+.05,-.16+sw*.6,-.47,ex,ey-.02);lfE(g,skin,ex,ey+.02,.045);
  if(prop==='bag'){g.fillStyle='#b58a56';g.fillRect(ex-.08,ey+.03,.16,.14);lfL(g,'#8a6238',.025,ex-.04,ey+.04,ex,ey-.01,ex+.04,ey+.04)}else if(prop==='case'){g.fillStyle='#5a4632';g.fillRect(ex-.1,ey+.03,.2,.13);g.fillStyle='#c79a4b';g.fillRect(ex-.02,ey+.05,.04,.03)}else if(prop==='esky'){g.fillStyle='#3f84a3';g.fillRect(ex-.1,ey+.03,.2,.13);g.fillStyle='#efe6d2';g.fillRect(ex-.1,ey+.02,.2,.045)}}
 if(prop==='phone'&&!act){g.fillStyle='#1a1e2a';g.fillRect(.2,-.6,.05,.09);g.fillStyle='#a9d4ee';g.fillRect(.2,-.595,.025,.075)}
 if(prop==='trolley'){lfL(g,'#97a2b4',.03,-.17,-.36,-.34,-.1);g.fillStyle='#8a4238';g.fillRect(-.44,-.34,.19,.26);g.fillStyle='#b0604e';g.fillRect(-.44,-.34,.19,.06);lfE(g,'#1c202b',-.35,-.045,.045)}
 if(prop==='skate'&&back){g.fillStyle='#8a4238';g.fillRect(-.1,-.62,.2,.24)}
 // head
 const hy=-.835,hr=.155;lfL(g,arSh(skin,-.2),.09,0,sh-.02,0,sh-.07);lfE(g,skin,.01,hy,hr,hr*1.04);lfE(g,arSh(skin,-.12),back?.13:-.12,hy+.02,.035,.045);
 g.fillStyle=hair;g.beginPath();if(back)g.ellipse(.0,hy-.02,hr*1.05,hr*1.05,0,0,7);else{g.arc(0,hy-.01,hr*1.07,Math.PI*.82,Math.PI*1.93);g.quadraticCurveTo(.06,hy-.09,-.04,hy-.06);g.quadraticCurveTo(-.1,hy-.02,-.13,hy+.08)}g.fill();
 if(!back){g.fillStyle='#191420';g.fillRect(.035,hy-.015,.028,.045);g.fillRect(.105,hy-.015,.028,.045);if(key==='meter'){lfL(g,'#191420',.022,.02,hy-.05,.07,hy-.025);lfL(g,'#191420',.022,.15,hy-.05,.11,hy-.025);lfE(g,'#5a2a26',.08,hy+.085,.035,act?.04:.012)}}
 if(prop==='nan'||key==='nan'){lfE(g,hair,-.02,hy-.17,.07);}if(run)lfL(g,'#efe6d2',.045,-.14,hy-.05,back?.14:.13,hy-.075);if(prop==='esky'||key==='parcel'){g.fillStyle=key==='parcel'?'#3a4560':'#d9c39a';g.beginPath();g.arc(0,hy-.05,hr*1.08,Math.PI,0);g.fill();g.fillRect(back?-.24:-.02,hy-.07,.26,.045)}
 if(prop==='scoot'){g.fillStyle='#b8433f';g.beginPath();g.arc(0,hy-.02,hr*1.18,Math.PI*.95,Math.PI*.05);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-.07,hy-.17,.05,.08)}
 if(key==='skate'){g.fillStyle='#94393f';g.beginPath();g.arc(0,hy-.04,hr*1.08,Math.PI,0);g.fill();g.fillRect(-.26,hy-.07,.18,.045)}
 if(key==='res3')lfE(g,hair,-.15,hy+.06,.06,.1)})}
// bin chicken: 0-3 stroll, 4-5 rummage
function lfIbis(){return lfSheet('ibis',8,(g,f)=>{if(f>5)return lfIbisFly(g,f===6);const A=Math.sin(f/4*6.283)*(f<4?1:0),pk=f>3,w='#e9e4d8',d='#c9c1b0',b='#1a1a22';lfL(g,'#3a3038',.04,-.04,-.36,-.04+A*.12,-.18,-.02+A*.1,0);lfL(g,'#4a3c44',.04,.05,-.36,.05-A*.12,-.18,.07-A*.1,0);
 lfE(g,d,0,-.47,.26,.14);lfE(g,w,.01,-.5,.24,.125);lfL(g,b,.07,-.24,-.47,-.33,-.4);lfL(g,d,.03,-.15,-.44,.1,-.42);
 if(pk){const e=f===5?.05:0;lfL(g,b,.07,.2,-.52,.34,-.42,.36,-.26+e);lfE(g,b,.36,-.24+e,.07,.06);lfL(g,b,.04,.38,-.2+e,.4,-.08+e,.34,-.0)}else{lfL(g,b,.07,.18,-.54,.3,-.68,.27,-.84);lfE(g,b,.29,-.87,.075,.065);g.strokeStyle=b;g.lineWidth=.04;g.beginPath();g.moveTo(.34,-.88);g.quadraticCurveTo(.52,-.86,.56,-.68);g.stroke();lfE(g,'#d9a0a0',.31,-.885,.014)}})}
function lfIbisFly(g,upw){const w='#e9e4d8',d='#c9c1b0',b='#1a1a22';g.translate(0,-.1);lfL(g,'#3a3038',.035,-.2,-.42,-.42,-.34);const W1=(c,dy)=>{g.fillStyle=c;g.beginPath();g.moveTo(-.1,-.5);g.quadraticCurveTo(-.16,upw?-.95:-.3,-.42,upw?-1.0:-.08);g.quadraticCurveTo(-.02,upw?-.9:-.12,.14,-.5+dy);g.closePath();g.fill()};W1(d,0);lfE(g,w,0,-.48,.26,.11);g.save();g.translate(.06,.03);W1(w,0);g.restore();lfL(g,b,.065,.2,-.5,.36,-.55);lfE(g,b,.4,-.56,.07,.06);g.strokeStyle=b;g.lineWidth=.04;g.beginPath();g.moveTo(.44,-.57);g.quadraticCurveTo(.58,-.54,.6,-.4);g.stroke()}
// dogs: 0-3 trot, 4 sit, 5 lie, 6 lie (ears up), 7 bite. look: stray (sandy), guard (black and tan)
function lfDog(look){const [c,t]=look==='guard'?['#3a3238','#b5763f']:['#b98d5c','#e6cfa4'];return lfSheet('dog'+look,8,(g,f)=>{const A=Math.sin(f/4*6.283+.4),lie=f===5||f===6,sit=f===4,bite=f===7,y=lie?.2:0,dk=arSh(c,-.25);
 g.translate(0,y*1);const by=lie?-.3:-.4;if(!lie){for(const [x,s,k] of [[-.24,A,dk],[.2,-A,dk],[-.17,-A,c],[.26,A,c]])if(!(sit&&x<0))lfL(g,k,.085,x,by+.05,x+s*(f<4?.1:0),-.16,x+s*(f<4?.13:0)+.02,-.02)}
 if(sit){g.fillStyle=c;g.beginPath();g.moveTo(-.28,0);g.quadraticCurveTo(-.34,-.26,-.02,-.44);g.lineTo(.22,-.56);g.lineTo(.3,-.02);g.closePath();g.fill();lfL(g,c,.09,.22,-.3,.24,-.02);lfE(g,t,.2,-.34,.07,.12)}
 else{g.fillStyle=c;g.beginPath();g.ellipse(-.02,by,.33,.145,-.04,0,7);g.fill();lfE(g,t,.18,by+.06,.1,.07);if(lie){lfL(g,c,.08,.2,-.22,.42,-.2);lfL(g,dk,.08,-.3,-.21,-.12,-.19)}}
 lfL(g,c,.06,sit?-.26:-.3,by-.02,-.42,by-(bite?.02:.14)+A*.03,-.44,by-.22+A*.05);
 const hx=bite?.42:.33,hy=lie?-.42:sit?-.68:-.6;lfL(g,c,.16,sit?.16:.2,by-.04,hx-.03,hy+.04);lfE(g,c,hx,hy,.125,.115);lfL(g,t,.085,hx+.07,hy+.04,hx+.2,hy+.05);lfE(g,'#15121a',hx+.235,hy+.03,.03);lfE(g,'#15121a',hx+.05,hy-.02,.02);if(bite){lfL(g,t,.05,hx+.05,hy+.1,hx+.17,hy+.15);lfL(g,'#fff',.02,hx+.1,hy+.085,hx+.18,hy+.09)}
 const e=f===5?.03:0;g.fillStyle=dk;for(const q of [-.08,.02]){g.beginPath();g.moveTo(hx+q-.035,hy-.06);g.lineTo(hx+q-.02-e,hy-.23+e*2);g.lineTo(hx+q+.05,hy-.08);g.closePath();g.fill()}if(look==='guard')lfL(g,'#c79a4b',.035,hx-.1,hy+.11,hx-.0,hy+.14)})}
// a ute: cab up front, open tray with a load
function lfUte(al,dir){return ctSpr('ute'+al+dir,tw*1.9,tw*1.5,tw*.95,tw*.6,()=>{const day=CT.day,c=day?'#d8d2c4':'#a9a491',w=al?.42:.94,d=al?.94:.42,z=th*.1,hb=th*.24;poly([P(-.04,-.04),P(w+.06,-.04),P(w+.06,d+.06),P(-.04,d+.06)],day?'rgba(20,24,32,.28)':'rgba(2,4,10,.45)');const k=arBox(0,0,w,d,z,hb,{t:arSh(c,-.35),l:c,r:arSh(c,-.35),pat:0},{rim:true}),f=dir>0,cab=al?[.03,f?.5:.1,.36,.32]:[f?.5:.1,.03,.32,.36],tray=al?[.05,f?.04:.48,.32,.42]:[f?.04:.48,.05,.42,.32];
 const T=()=>{arInset(tray[0],tray[1],tray[2],tray[3],z+hb+1,0,'#2b2e38');arBox(tray[0]+.06,tray[1]+.07,.16,.16,z+hb,th*.16,{t:'#c79a63',l:'#9a7142',r:'#6d4e2c',pat:0},{rim:false});arBox(tray[0]+(al?.1:.22),tray[1]+(al?.24:.08),.14,.12,z+hb,th*.1,{t:'#5f86b8',l:'#466a96',r:'#2f4a6c',pat:0},{rim:false})},K=()=>{const b=arBox(cab[0],cab[1],cab[2],cab[3],z+hb,th*.26,{t:arSh(c,.12),l:day?'#5a626a':'#1b2130',r:day?'#454c55':'#141926',pat:0},{rim:false});arLn([b.T[3],b.T[2],b.T[1]],'rgba(255,255,255,.3)',1)};if(f){T();K()}else{K();T()}
 for(const [L,u] of al?[[k.rf,.2],[k.rf,.8]]:[[k.lf,.2],[k.lf,.8]]){const q=L(u,0);lfEc('#07090e',q[0],q[1]+th*.02,tw*.055,tw*.062);lfEc('#8a919c',q[0],q[1]+th*.02,tw*.022,tw*.026)}
 const E=al?k.lf:k.rf;for(const u of [.16,.84])arQ(E,u-.1,u+.1,.45,.8,f?'#ffe3a8':'#b8433f')})}
function lfEc(c,x,y,a,b){cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,a,b,0,0,7);cx.fill()}
function lfMeter(){return ctSpr('meter',tw*.5,tw*.7,tw*.25,tw*.62,()=>{const p=P(0,0),h=tw*.42;lfEc('rgba(0,0,0,.35)',p[0],p[1],tw*.07,tw*.035);arLn([p,up(p,h)],'#0c0e16',Math.max(2,tw*.07));arLn([p,up(p,h)],'#8b95a8',Math.max(1,tw*.04));lfEc('#0c0e16',p[0],p[1]-h,tw*.095,tw*.115);lfEc('#6f7c94',p[0],p[1]-h,tw*.075,tw*.095);cx.fillStyle='#ffe3a8';cx.fillRect(p[0]-tw*.045,p[1]-h-tw*.04,tw*.09,tw*.045)})}

// ---------- who is about ----------
const lfRnd=a=>a[Math.random()*a.length|0];
function lifeReset(net){LF.net=net;LF.marks=null;LF.keys=[];LF.adj=new Map();
 // nobody walks through a barricade: the street tree is cut there, and tiny leftover ends are ignored
 if(net&&net.cells.size){const ok=k=>{const c=net.cells.get(k);return c&&!c[3]};for(const [k,q] of net.adj)if(ok(k))LF.adj.set(k,q.filter(ok));const seen=new Set();for(const k of LF.adj.keys()){if(seen.has(k))continue;const g=[k];seen.add(k);for(let i=0;i<g.length;i++)for(const e of LF.adj.get(g[i]))if(!seen.has(e)){seen.add(e);g.push(e)}if(g.length>=5)LF.keys.push(...g)}
  const av=net.av,i=av.map(c=>net.cells.get(LNK(Math.floor(c[0]*2),Math.floor(c[1]*2)))).findLastIndex(c=>c&&c[3]);LF.av=av.slice(i+2)}
 // anyone standing on a street that has just moved finds the nearest one again
 for(const w of LF.w){w.path=null;if(!LF.keys.length)continue;let b=1e9,k0=null;for(const k of LF.keys){const c=net.cells.get(k),d=Math.abs(c[0]-w.x)+Math.abs(c[1]-w.y);if(d<b){b=d;k0=k}}w.at=k0;if(b>1.2){const c=net.cells.get(k0);w.x=c[0];w.y=c[1]}}}
// places worth walking to: the street cell nearest each bench, truck, statue, fountain, landmark and front door
function lfMarks(){if(LF.marks)return LF.marks;const n=LF.net,out=[];for(const o of G.b){const s=B[o.t].sz||1,kind=o.t==='bench'?'sit':o.t==='truck'?'buy':B[o.t].cat==='life'||['flats','fountain','statue','court','board'].includes(o.t)?'stop':'';if(!kind)continue;const c=ctr(o);let b=1e9,k0=null;for(const k of LF.keys){const q=n.cells.get(k),d=Math.hypot(q[0]-c.x,q[1]-c.y)-s/2;if(d<b){b=d;k0=k}}if(b<1.6)out.push({k:k0,o,kind})}return LF.marks=out}
function lfRoute(from,to){const A=LF.adj,pv=new Map([[from,-1]]),q=[from];for(let i=0;i<q.length;i++){const k=q[i];if(k===to)break;for(const e of A.get(k)||[])if(!pv.has(e)){pv.set(e,k);q.push(e)}}if(!pv.has(to))return null;const o=[];for(let k=to;k!==-1;k=pv.get(k))o.push(k);return o.reverse()}
const LF_SPD={jog:1.25,jog2:1.35,skate:1.5,scoot:1.9,nan:.32,stray:.7,ibis:.28,parcel:.62,ute:1.5,suit:.6};
function lfAdd(kind){const n=LF.net;if(!LF.keys.length)return;const at=lfRnd(LF.keys),c=n.cells.get(at),w={k:kind,x:c[0],y:c[1],at,path:null,i:0,wait:Math.random()*3,pose:6,dx:1,dy:0,ph:Math.random()*6,spd:(LF_SPD[kind]||.45)*(.9+Math.random()*.2),side:.08+Math.random()*.06};if(kind==='ute'){w.wait=2+Math.random()*8;w.off=1;w.leg=0}LF.w.push(w)}
function lfGoal(w){const n=LF.net,k=w.k;if(k==='meter'){w.wait=1e9;const av=LF.av;if(av.length>3){const c=av[Math.max(1,av.length*.6|0)],e=av[Math.max(0,(av.length*.6|0)-1)],vert=Math.abs(c[1]-e[1])>.1;w.x=c[0]+(vert?-.55:0);w.y=c[1]+(vert?0:-.55)}w.pose=6;return}
 let to=null,mk=null;if(k==='ibis'){const q=lfMarks().filter(m=>m.kind!=='stop');to=q.length&&Math.random()<.5?lfRnd(q).k:null;if(to==null){let c=w.at;for(let i=0;i<4;i++)c=lfRnd(LF.adj.get(c)||[c]);to=c}}
 else{const m=lfMarks();if(m.length&&Math.random()<.65){mk=lfRnd(m);if(mk.kind==='sit'&&LF.w.some(q=>q!==w&&q.mk===mk))mk=null}to=mk?mk.k:lfRnd(LF.keys)}
 if(!LF.adj.has(w.at))w.at=lfRnd(LF.keys);
 w.path=lfRoute(w.at,to);w.i=1;w.mk=mk;if(!w.path||w.path.length<2){w.path=null;w.wait=mk?0:1}}
function lfArrive(w){w.path=null;const m=w.mk,k=w.k;w.wait=1.5+Math.random()*4;w.pose=6;if(k==='jog'||k==='jog2'||k==='scoot'||k==='skate')w.wait=.4+Math.random();if(k==='ibis'||k==='stray')w.wait=3+Math.random()*5;
 if(m&&LF_LOOK[k]){if(m.kind==='sit'&&!['jog','jog2','scoot','skate','nan'].includes(k)){w.bx=[w.x,w.y];w.x=m.o.x+.3;w.y=m.o.y+.34;w.dx=0;w.dy=1;w.pose=7;w.wait=7+Math.random()*9}else{const c=ctr(m.o);w.dx=c.x-w.x;w.dy=c.y-w.y;if(m.kind==='buy')w.wait=4+Math.random()*5}}}
function lfWalk(w,dt){const n=LF.net;w.ph+=dt;
 if(w.k==='ute')return lfUteStep(w,dt);
 if(!w.path){w.wait-=dt;if(w.k==='meter'&&w.wait<1e8)lfGoal(w);if(w.wait<=0){if(w.bx){w.x=w.bx[0];w.y=w.bx[1];w.bx=null}w.mk=null;lfGoal(w)}return}
 const c=n.cells.get(w.path[w.i]);if(!c){w.path=null;return}
 // keep left, the way we do here
 const pr=n.cells.get(w.path[w.i-1])||c,vx=c[0]-pr[0],vy=c[1]-pr[1],vl=Math.hypot(vx,vy)||1,sd=w.side*(c[2]>1?2.6:1),tx=c[0]+vy/vl*sd,ty=c[1]-vx/vl*sd,dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy),s=w.spd*dt;
 if(d<=s){w.x=tx;w.y=ty;w.at=w.path[w.i];if(++w.i>=w.path.length)lfArrive(w)}else{w.x+=dx/d*s;w.y+=dy/d*s;const t=Math.min(1,dt*9);w.dx+=(dx/d-w.dx)*t;w.dy+=(dy/d-w.dy)*t}}
// the ute comes up the main avenue, drops something off and leaves again
function lfUteStep(w,dt){const av=LF.av;if(av.length<5){w.off=1;return}if(w.off){w.wait-=dt;if(w.wait<=0){w.off=0;w.leg=0;w.q=av.length-1;w.x=av[w.q][0];w.y=av[w.q][1]}return}
 if(w.leg===1){w.wait-=dt;if(w.wait<=0)w.leg=2;return}const st=w.leg?1:-1,t=av[w.q+st];if(!t||w.leg===0&&w.q<=2){if(w.leg){w.off=1;w.wait=10+Math.random()*15}else{w.leg=1;w.wait=4+Math.random()*4}return}
 const dx=t[0]-w.x,dy=t[1]-w.y,d=Math.hypot(dx,dy),s=w.spd*dt;if(d<=s){w.x=t[0];w.y=t[1];w.q+=st}else{w.x+=dx/d*s;w.y+=dy/d*s;w.dx=dx/d;w.dy=dy/d}}
function lfDraw(w){const mv=!!w.path,sx=w.dx-w.dy,back=w.dx+w.dy<-.3,flip=sx<0,k=w.k;
 if(k==='ute'){if(w.off)return;const al=Math.abs(w.dy)>Math.abs(w.dx)?1:0,dir=(al?w.dy:w.dx)>0?1:-1,p=P(w.x-(al?.21:.47),w.y-(al?.47:.21));ctStamp(lfUte(al,dir),p[0],p[1]);return}
 if(k==='ibis'){lfBlit(lfIbis(),mv?(w.ph*5|0)%4:(w.ph*1.6|0)%3?4+((w.ph*4|0)&1):0,0,w.x,w.y,flip,.4);return}
 if(k==='stray'){lfBlit(lfDog('stray'),mv?(w.ph*7|0)%4:w.wait>2?5:4,0,w.x,w.y,flip,.42);return}
 if(k==='meter'){const p=P(w.x+.2,w.y-.12);ctStamp(lfMeter(),p[0],p[1]);const t=w.ph%7;lfBlit(lfMan(k),t<3.4&&((t*5|0)%3)?8:6,0,w.x,w.y,false);if(t<3.4&&t>.3&&!RM){const q=P(w.x,w.y);cx.font=`900 ${Math.max(7,tw*.2)|0}px ${FX_FONT}`;cx.textAlign='center';cx.fillStyle=LT()?'#94393f':'#ffcf8a';cx.fillText(t<1.8?'!':'?!',q[0]-tw*.02,q[1]-tw*(LF_H+.1)-Math.abs(Math.sin(t*9))*tw*.04)}return}
 const rate=k==='jog'||k==='jog2'?13:k==='nan'?6:9;lfBlit(lfMan(k),mv?(w.ph*rate|0)%6:w.pose,back,w.x,w.y,flip)}

// ---------- crew in the yards, dogs by the kennels ----------
function lfCrew(){const ys=G.b.filter(o=>o.t==='yard'),kn=G.b.filter(o=>o.t==='kennel'),key=ys.concat(kn).map(o=>o.t+o.x+','+o.y+o.l).join('|')+(typeof armL==='function'?armL():0);if(key===LF.cr)return;LF.cr=key;LF.crew=[];
 const ks=Object.keys(T).filter(k=>tOpen(k)&&!T[k].air),r=rng(91);let n=0;ks.sort(()=>r()-.5);ys.forEach((o,yi)=>{let sp=null;try{sp=typeof yardSpots==='function'?yardSpots(o):null}catch(e){}if(!Array.isArray(sp)||!sp.length)sp=[[o.x+.6,o.y+.75],[o.x+1.45,o.y+.7],[o.x+1.0,o.y+1.5]];
  if(sp.length>6)sp=[sp[5],sp[6]];// spots well apart: these are big units
  sp.slice(0,sp.length>2&&ys.length<2?3:2).forEach((q,i)=>{if(n>=11||!ks.length)return;const k=ks[n%ks.length];n++;const x=Array.isArray(q)?q[0]:q.x,y=Array.isArray(q)?q[1]:q.y;if(T[k].hero&&LF.crew.some(c=>c.u&&c.u.k===k))return;LF.crew.push({x,y,u:{k,lv:tLv(k),x,y,dx:r()<.5?.7:-.7,dy:.5,hp:1,max:1,cd:0,atk:0,air:0,cloak:0,idle:1,_t0:-9,_sd:r()*9,_fd:-9,_fl:1},n:2+r()*8})})});
 kn.forEach((o,i)=>{[[.22,1.16,5,0],[.86,1.2,4,1],[1.2,.55,6,1]].forEach(([dx,dy,f,fl])=>LF.crew.push({x:o.x+dx,y:o.y+dy,dog:f,fl,n:r()*6}))})}
function lfCrewDraw(c){if(c.dog){const f=c.dog===4?4:(TIME*.4+c.n)%5<.8?6:5;lfBlit(lfDog('guard'),f,0,c.x,c.y,c.fl,.46);return}const u=c.u;if(!RM&&TIME>c.n){u.atk=.16;c.n=TIME+5+Math.random()*9;if(Math.random()<.5)u.dx=-u.dx}else if(u.atk>0)u.atk-=FX_RDT;u._t0=TIME-9;drawTroop(u)}

// ---------- called by the scene ----------
// add(d, item) puts a figure into the depth-sorted list; the item draws itself with lifeItem
function lifeAdd(add,b){if(b){lfScatter(b);if(LF.run)for(const w of LF.run)add(w.x+w.y,w);return}
 LF.run=null;LF.seen=null;if(!LF.net||!LF.keys.length)return;if(typeof EDIT!=='undefined'&&EDIT){return}
 const M=thL(),want=RM?6:lfN();if(LF.w.length<want){const i=LF.w.length;let c=null;for(let j=LF.ci|0;j<(LF.ci|0)+LF_CAST.length;j++){const q=LF_CAST[j%LF_CAST.length];if((q[1]||1)<=M&&!((q[0]==='meter'||q[0]==='ute'||q[0]==='stray'||q[0]==='scoot')&&LF.w.some(w=>w.k===q[0]))){c=q[0];LF.ci=j+1;break}}if(c)lfAdd(c);void i}else if(LF.w.length>want)LF.w.length=want;
 const dt=Math.min(.05,FX_RDT);for(const w of LF.w){if(!RM)lfWalk(w,dt);else w.pose=6;if(!(w.k==='ute'&&w.off))add(w.x+w.y,w)}
 lfCrew();for(const c of LF.crew)add(c.x+c.y+(c.dog?.3:0),c)}
function lifeItem(w){if(w.u||w.dog)lfCrewDraw(w);else if(w.flee!=null){const f=LF_LOOK[w.k]?lfMan(w.k):lfIbis();cx.globalAlpha=Math.min(1,w.flee);lfBlit(f,LF_LOOK[w.k]?(w.ph*15|0)%6:(w.ph*12|0)%4,w.dx+w.dy<0,w.x,w.y,w.dx-w.dy<0,LF_LOOK[w.k]?0:.4);cx.globalAlpha=1}else lfDraw(w)}
// the first raider lands: everyone still on the street bolts for the edge
function lfScatter(b){if(RM){LF.run=null;return}if(b!==LF.seen){LF.seen=b;LF.run=null;LF.did=0}if(b.started&&!LF.did&&!b.over){LF.did=1;LF.run=[];const M=b.e&&b.e.tl||1,n=Math.min(12,3+M),kk=['res0','res1','res2','res3','res4','res5','tradie','suit','ibis','parcel'];for(let i=0;i<n&&LF.keys.length;i++){const c=LF.net.cells.get(lfRnd(LF.keys)),a=Math.atan2(c[1]-N/2,c[0]-N/2)+(Math.random()-.5)*.8;LF.run.push({k:kk[i%kk.length],x:c[0],y:c[1],dx:Math.cos(a),dy:Math.sin(a),ph:Math.random(),flee:1.6+Math.random()*1.2,s:1.8+Math.random()*.8})}}
 if(LF.run){const dt=Math.min(.05,FX_RDT);for(let i=LF.run.length-1;i>=0;i--){const w=LF.run[i];w.flee-=dt;w.ph+=dt;w.x+=w.dx*w.s*dt;w.y+=w.dy*w.s*dt;if(w.flee<=0)LF.run.splice(i,1)}if(!LF.run.length)LF.run=null}}
// chimney smoke, food steam and leaves: drawn over the buildings, only at home
function lifeAir(){if(RM||typeof BATTLE!=='undefined'&&BATTLE)return;const dt=FX_RDT,lt=LT();LF.pt=(LF.pt||0)-dt;if(LF.pt<=0&&LF.puff.length<34){LF.pt=.16;const q=G.b.filter(o=>o.t==='flats'||o.t==='diner'||o.t==='truck'||o.t==='barracks');if(q.length){const o=q[(TIME*3.7|0)%q.length>>0],s=B[o.t].sz||1;if((o.x*7+o.y*3)%3<2||o.t==='truck'||o.t==='diner')LF.puff.push({x:o.x+s*.35,y:o.y+s*.35,z:hOut(o)/tw+.12,t:0,s:.7+Math.random()*.5})}}
 const sm=fxSmokeSpr(1);for(let i=LF.puff.length-1;i>=0;i--){const p=LF.puff[i];p.t+=dt/2.6;if(p.t>=1){LF.puff.splice(i,1);continue}const q=P(p.x,p.y),r=tw*(.07+p.t*.2)*p.s,x=q[0]+p.t*tw*.35,y=q[1]-p.z*tw-p.t*tw*.75;if(x<-9||y<-9||x>W+9||y>H+9)continue;cx.globalAlpha=(lt?.3:.2)*(1-p.t)*Math.min(1,p.t*7);cx.drawImage(sm,x-r,y-r,r*2,r*2)}
 if(LF.leaf.length<7&&Math.random()<dt*1.4){const tr=G.b.filter(o=>o.t==='tree');if(tr.length){const o=lfRnd(tr);LF.leaf.push({x:o.x+.25,y:o.y+.25,z:.4,t:0,k:Math.random()*9})}}
 for(let i=LF.leaf.length-1;i>=0;i--){const p=LF.leaf[i];p.t+=dt/3.4;if(p.t>=1){LF.leaf.splice(i,1);continue}const q=P(p.x+p.t*.9,p.y-p.t*.3),z=Math.max(0,p.z*(1-p.t*1.15)),a=p.k+p.t*9,x=q[0]+Math.sin(a)*tw*.08,y=q[1]-z*tw;cx.globalAlpha=Math.min(1,(1-p.t)*3)*.9;cx.fillStyle=lt?'#a9763a':['#8a9a4c','#b07a3a','#6f9a58'][p.k*3%3|0];cx.beginPath();cx.ellipse(x,y,Math.max(1,tw*.035),Math.max(.7,tw*.018),a,0,7);cx.fill()}cx.globalAlpha=1}
