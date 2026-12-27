/* ---------- colour ---------- */
var SKIN=[['#2a1218','#6a3730','#b87a5e','#e6b592','#ffe3cb'],['#281118','#62332a','#a96b4d','#dba37e','#fcd7b8'],['#220f17','#542b23','#955b3d','#c78b63','#f2c198'],['#1d0c14','#43231d','#784729','#a87046','#dfab7a'],['#1a0a0c','#3d1c17','#6c3b23','#a06338','#e2a66c'],['#110609','#28110f','#4b281a','#794729','#c58a58']];
var HAIR=[['#050507','#101116','#1f222b','#3b404d','#6d7484'],['#080506','#1d120e','#3a2418','#634029','#9a6c47'],['#120a06','#3a2413','#6e4a28','#a67a48','#dcb47c'],['#140705','#3c150c','#712c17','#a84c28','#dc8550'],['#0e0f12','#2b2d33','#585c65','#8f949d','#d0d4da']];
var IRIS=[['#3f7fae','#8cc4e6'],['#3d6f97','#86b8d6'],['#4a6b4b','#93ad7c'],['#5b3a1e','#9a6a38'],['#4a2c18','#80522d'],['#3a2114','#6d4426']];
function draw(o,bust){QQ=bust?10:5;var heavy=!bust&&o.dojo>3&&o.vault>3;TOL=bust?1:heavy?2.5:2.15;
 var B=build(o,bust),lb=o.lab/5,sc=SKIN[o.skin].map(function(c,i){c=rgb(c);var g=c[0]*.42+c[1]*.38+c[2]*.2,k=.24*(1-lb);return hex(c.map(function(v,j){return mix(v,g*(j===0?1.02:j===1?.99:.96),k)*(i>2?mix(.93,1.02,lb):1)}))}),hc=HAIR[o.hairc],k=[0,.34,.88,1][o.beard],r5=function(a){return ramp(a,bust?9:heavy?7:8)};
 B.id=o.id;B.bust=bust;B.sk.cols=r5(sc);B.st.cols=ramp(['#07080b','#12151c','#232935','#475063'],5);
 function mx(t){return sc.map(function(c,i){return hex(mixv(rgb(c),rgb(hc[max(0,i-(t<.5?0:0))]),t))})}
 B.hr={name:'hair',cols:ramp(hc,bust?9:o.hair===4?5:7),sm:2,tol:.18,min:bust?0:o.hair===4?4:0};B.hs={name:'scalp',cols:r5(mx(o.hair===0?.66:o.hair===1?.9:.97).map(function(c){return o.hair===0?mixh(c,'#0a0608',.22):c})),sm:2};B.b2={cols:r5(mx(k*(o.beard===1?.5:.8))),sm:3};B.bd={name:'beard',cols:r5(mx(k)),sm:3};
 B.ink=hex(mixv(rgb(sc[0]),[8,4,8],.6));B.brow=o.hairc===4?'#3a3a40':hc[1];B.iris=IRIS[o.skin];
 B.sk.shade=function(v,nx,ny,nz,x,y,z,t,d){var h=max(0,-nx*.42-ny*.46+nz*.78);return v*(.97+.03*lb)+Math.pow(h,14)*.20*lb*d};
 B.sk.wrap.cols=ramp(['#1b1a20','#4b4850','#8f8a88','#cfc8bd','#f4ede0'],6);B.sk.wrap.shade=function(v,nx,ny,nz,x,y,z){return v*.92-.10*ss(.55,.95,sin((y*.95+x*.42)*1.25))};
 B.sk.top.cols=ramp(['#07080b','#131823','#252d3d','#435068','#74839c'],7);
 B.st.band.cols=ramp(['#08090c','#1a1e27','#343b49','#5d677c'],5);
 if(o.vault>3)B.st.cols=ramp(['#050608','#0e1117','#1c212b','#39414f'],5);if(o.vault>3){B.st.tol=.3;B.st.min=7};
 var GL=['#1f1206','#6b4517','#b8862f','#e9c06a','#fff3cf'];
 if(B.gold){B.gold.cols=ramp(GL,5);B.gold.min=1.4;B.gold.sm=1;B.gold.shade=function(v,nx,ny,nz){return cl(v*.75+.45*Math.pow(max(0,-nx*.45-ny*.55+nz*.70),6)+.25*max(0,nx*.8-ny*.3),0,1)};B.dial.cols=['#0a0d14','#161d2b','#2a3550'];B.dial.sm=1;B.dial.min=.5}
 if(B.coat){B.trim.cols=['#6b4517','#b8862f','#ebc673'];B.trim.sm=5;B.trim.tol=.34;B.trim.min=5;B.coat.cols=ramp(['#050508','#0d0e13','#191c25','#2d323f','#4b5365'],5);B.coat.tol=B.lin.tol=.32;B.coat.min=B.lin.min=12;B.lin.cols=ramp(o.vault>4?['#0b0706','#21140e','#46301a']:['#06060a','#141720','#2a303e'],4)}
 head(B,o);
 var hx=B.head.c[0],hy=B.head.c[1],win=bust?[hx-68,hy-78,hx+68,hy+70]:[4,4,396,566],step=bust?.7:1.65,fs=bust?.56:.8;
 var xs=axis(win[0],win[2],step,hx-36,hx+36,fs),ys=axis(win[1],win[3],step,hy-52,hy+46,fs);
 var R=render(B.S,xs,ys);light(R,{rw:bust?1.7:2.5});
 return{s:paint(R,[B.lin,B.coat,B.sk,B.sk.top,B.b2,B.bd,B.hs,B.st,B.st.band,B.sk.wrap,B.hr,B.trim,B.gold,B.dial].filter(Boolean),o.id,{rim:o.dojo>3?'#bfe4ff':'#ffd9a0',rimk:.24+.175*o.engine+(o.dojo>3?.15:0)})+chain(B,o,R)+face(B,o)+'</g>',R:R,hx:hx,hy:hy}}
function norm(o){o=o||{};var d={id:'c',forge:0,lab:0,vault:0,dojo:0,engine:0,skin:1,hair:1,hairc:1,beard:0,body:'m',still:false},r={},k;for(k in d)r[k]=o[k]==null?d[k]:o[k];['forge','lab','vault','dojo','engine','skin'].forEach(function(k){r[k]=cl(+r[k]||0,0,5)});r.dojo=Math.round(r.dojo);r.vault=Math.round(r.vault);r.skin=Math.round(r.skin);return r}
/* necklace: a hanging curve laid on the chest, hidden wherever a hand or collar passes in front */
function chain(B,o,R){if(o.vault<2)return'';var ch=B.ch,lx=lookup(R.xs,R.xs[0],R.xs[R.W-1]),ly=lookup(R.ys,R.ys[0],R.ys[R.H-1]),out='',gs=B.torso,h=o.vault>2;
 function run(drop,wd,w,dash,F){var seg=[],all=[],k,n=30;for(k=0;k<=n;k++){var t=k/n*2-1,x=t*wd,y=-60+drop*(1-Math.pow(abs(t),2.3)),p=at(ch,x,y,60),i,d;for(i=0;i<60;i++){d=field(gs,p[0],p[1],p[2]);if(d<.08||d>200)break;p=sub(p,mul(ch.Z,d*.8))}
   var c=lx[cl((p[0]-R.xs[0])*2|0,0,lx.length-1)],r=ly[cl((p[1]-R.ys[0])*2|0,0,ly.length-1)],zz=R.z[r*R.W+c];if(zz>p[2]+4||zz<-900||p[2]<ch.c[2]-6){if(seg.length>1)all.push(seg);seg=[]}else seg.push([p[0]*QQ|0,p[1]*QQ|0])}
  if(seg.length>1)all.push(seg);
  var d='',cid=B.id+'n'+drop;all.forEach(function(s){d+='M'+s.map(function(q){return q[0]+' '+q[1]}).join('L')});if(!d)return;out+='<defs><path id="'+cid+'" d="'+d+'"/></defs>';
  function st(c,w,op,da,off){out+='<use href="#'+cid+'" fill="none" stroke="'+c+'" stroke-width="'+(w*QQ).toFixed(1)+'" stroke-linejoin="round"'+(da?' stroke-dasharray="'+(da[0]*QQ)+' '+(da[1]*QQ)+'"':' stroke-linecap="round"')+(op?' opacity="'+op+'"':'')+(off?' transform="translate('+off[0]*QQ+' '+off[1]*QQ+')"':'')+'/>'}
  st('#14080a',w*1.25,.55,0,[.5,1]);st('#7a4f1a',w);st('#d9a94f',w*.72,0,[dash,dash*.42]);st('#fff0c4',w*.26,.95,[dash*.55,dash*.87],[-.25,-.35*w*.5])}
 if(h)run(o.vault>4?47:43,21.5+5*B.m,o.vault>4?3.5:2.9,2.1);else run(40,20.5+5*B.m,1.5,1.3);
 if(o.vault>4)run(66,20+5*B.m,1.5,1.3);
 return out}
/* ---------- aura: tongues of cold flame grown from the outline of the body ---------- */
function flame(o,R){if(o.dojo<4)return{b:'',f:''};var big=o.dojo>4,id=o.id,i,j,b='',f='',lx=R.xs,B=[],y,l,r,c,top=1e3,LF=[],RT=[];
 // outline of the figure, row by row
 for(j=0;j<R.H;j+=2){l=1e3;r=-1;for(i=0;i<R.W;i++)if(R.g[j*R.W+i]){if(l>999)l=lx[i];r=lx[i]}if(r>0){top=min(top,R.ys[j]);LF.push([l,R.ys[j]]);RT.push([r,R.ys[j]])}}
 function edge(side,y){var a=side<0?LF:RT,k,v=side<0?0:400;for(k=0;k<a.length;k++)if(a[k][1]>y-8&&a[k][1]<y+20)v=side<0?max(v,a[k][0]):min(v,a[k][0]);return cl(v,20,380)}
 function tongue(x,y,w,l,s,bend){ // S-curved lick with a fine tip
  function n(v){return Math.round(v)}var tx=x+bend+s*l*.10,ty=max(5,y-l);l=y-ty;
  return'M'+n(x-w)+' '+n(y)+'C'+n(x-w*1.15+s*w*.5)+' '+n(y-l*.34)+' '+n(x-w*.1+s*w*1.1+bend*.2)+' '+n(y-l*.50)+' '+n(tx)+' '+n(ty)+'C'+n(tx+s*w*.25+w*.25)+' '+n(y-l*.66)+' '+n(x+w*1.35+s*w*.2)+' '+n(y-l*.42)+' '+n(x+w)+' '+n(y)+'Q'+n(x)+' '+n(y+w*1.3)+' '+n(x-w)+' '+n(y)+'z'}
 var K=big?1:.62,Lr=[['#1a2f96',1.75,1.6,.6],['#2456d6',1.3,1.2,.66],['#58a8ff',.92,.82,.7],['#d2eeff',.6,.50,.85]];if(!big)Lr=Lr.slice(0,3);
 Lr.forEach(function(q,k){var G=['',''],n=0,side,t,x,w,l,s;
  for(side=-1;side<2;side+=2)for(j=0;j<9;j++){t=j/8;y=mix(548,top+62,t)+(rnd(j+k*11+side*3)-.5)*30;x=edge(side,y);x-=side*(k<2?5:9)*(1-t*.3);
   w=(15-5*t)*q[1]*(.8+.45*rnd(j*3+k+side));l=(62+72*t)*K*q[2]*(.65+.7*rnd(j*7+k*5+side*2));s=(rnd(j+k*4+side)>.5?1:-1);
   G[n++%2]+=tongue(x,y,w,l,s,side*(16-30*t)*q[2]*K*.8)}
  for(j=0;j<5;j++){t=(j-2)/2;x=mix((edge(-1,top+20)+edge(1,top+20))/2,200,.2)+t*19;y=top+34+abs(t)*20;w=13*q[1]*(.8+.4*rnd(j+k*9));l=(84-abs(t)*18)*K*q[2]*(.75+.5*rnd(j*5+k));G[n++%2]+=tongue(x,y,w,l,j%2?1:-1,-t*13)}
  G.forEach(function(d,z){b+='<g class="'+id+'f'+((k+z*2)%4)+'" opacity="'+q[3]+'"><path fill="'+q[0]+'" d="'+d+'"/></g>'})});
 var n=big?20:6;for(i=0;i<n;i++){var sd=i%2?1:-1;y=80+rnd(i+31)*400;var px=cl(edge(sd,y)+sd*(12+rnd(i+3)*46),12,388),e=1+rnd(i+77)*1.7,h=e*(2.2+rnd(i)*2.4);
  f+='<path class="'+id+'k" style="animation-delay:-'+(rnd(i+9)*3).toFixed(2)+'s" fill="'+(i%3?'#a9dcff':'#fff')+'" opacity=".85" d="M'+px.toFixed(1)+' '+(y-h).toFixed(1)+'l'+e.toFixed(1)+' '+h.toFixed(1)+' '+(-e).toFixed(1)+' '+(h*.7).toFixed(1)+' '+(-e).toFixed(1)+' '+(-h*.7).toFixed(1)+'z"/>'}
 return{b:b,f:f}}
function motion(o){if(o.still||o.dojo<4)return'';var c='.'+o.id,k,s='';for(k=0;k<4;k++)s+=c+'f'+k+'{transform-origin:200px 560px;animation:'+o.id+'a'+k%2+' '+[2.9,2.1,1.6,1.15][k]+'s ease-in-out infinite alternate}';
 return'<style>'+s+c+'k{animation:'+o.id+'u 3s linear infinite}@keyframes '+o.id+'a0{from{transform:scale(1,.97) skewX(-.6deg);opacity:.5}to{transform:scale(1.015,1.035) skewX(.7deg);opacity:.75}}@keyframes '+o.id+'a1{from{transform:scale(1.012,1.03) skewX(.8deg);opacity:.75}to{transform:scale(.99,.965) skewX(-.6deg);opacity:.5}}@keyframes '+o.id+'u{0%{transform:translateY(40px);opacity:0}25%{opacity:1}100%{transform:translateY(-90px);opacity:0}}@media(prefers-reduced-motion:reduce){'+[0,1,2,3].map(function(k){return c+'f'+k}).join()+','+c+'k{animation:none}}</style>'}
root.charSVG=function(o){o=norm(o);var d=draw(o),fl=flame(o,d.R),id=o.id,g='';
 function rg(n,c,op){return'<radialGradient id="'+id+n+'"><stop offset="0" stop-color="'+c+'" stop-opacity="'+op+'"/><stop offset=".55" stop-color="'+c+'" stop-opacity="'+op*.35+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>'}
 if(o.vault>4)g+=rg('v','#d08a26',.8);if(o.dojo>3)g+=rg('w','#2f6be0',o.dojo>4?.42:.28);
 return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560">'+motion(o)+'<defs>'+g+'<linearGradient id="'+id+'d" x2="0" y2="1"><stop offset=".84" stop-color="#fff"/><stop offset=".965" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="'+id+'q" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="560"><rect width="400" height="560" fill="url(#'+id+'d)"/></mask></defs><g mask="url(#'+id+'q)">'
  +(o.vault>4?'<ellipse cx="200" cy="250" rx="215" ry="290" fill="url(#'+id+'v)"/>':'')+(o.dojo>3?'<ellipse cx="200" cy="300" rx="200" ry="290" fill="url(#'+id+'w)"/>':'')
  +fl.b+'<g transform="scale(.2)">'+d.s+'</g>'+fl.f+'</g></svg>'};
root.charBust=function(o){o=norm(o);var d=draw(o,1),z=200/(o.hair===6?132:118);
 return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g transform="translate(100 100) scale('+(z/10).toFixed(4)+') translate('+(-d.hx*10).toFixed(0)+' '+(-(d.hy+(o.hair===6?-7:3))*10).toFixed(0)+')">'+d.s+'</g></svg>'};
