// ---------- your character: one painted bloke, 40 levels in each of five sections. Friends see the levels, never what's behind them ----------
// Forge is his body, Lab his skin, Vault his clothes, Dojo the spirit behind him, Engine Room his energy.
// A level needs days put in overall AND days in the last four weeks. It can slip one below your best, never further.
const CHZ=[['forge','Size','training day'],['lab','Definition','day hitting your food goals'],['vault','Style','day tracking your money'],['dojo','Aura','day in the Dojo'],['engine','Edge','day of sleep and recovery goals']],
 HMAX=40,CHRX=/^h(?:[0-3]\d|40){5}$/,
 chNeed=(z,n)=>[Math.max(n,Math.ceil((z==='forge'?200:300)*Math.pow(n/HMAX,1.6))),Math.max(1,Math.round((z==='forge'?11:19)*n/HMAX))];
const nwUp=()=>{try{const C=get('ml.chk');if(!C||C.sample||!Array.isArray(C.e)||C.e.length<2)return false;const n=x=>(+x.sav||0)+(+x.inv||0)-(+x.debt||0),e=[...C.e].sort((a,b)=>String(a.m).localeCompare(String(b.m))),l=e[e.length-1];return n(l)>n(e[Math.max(0,e.length-4)])}catch(e){return false}};
function charLv(){if(DEMO)return Object.fromEntries(CHZ.map(([z,,w],i)=>[z,{lv:[28,25,22,20,18][i]||20,nx:`${i+2} more ${w.replace(/^day/,'days').replace(/ day$/,' days')}`}]));const D={},t=today(),from=addD(t,-27),old=addD(t,-60),o={};CHZ.forEach(([z])=>D[z]=new Set());S.ev.forEach(e=>{const z=zu(e.z);if(D[z]&&e.xp>0&&e.date<=t)D[z].add(e.date)});
 const c=G.ch=G.ch||{},b=c.h=c.h||{},k=c.n=c.n||{};let ch=0;
 CHZ.forEach(([z,,w])=>{
  // days older than two months are counted once and kept, so a cleared-out log never sets him back
  const p=Array.isArray(k[z])?k[z]:[0,''],past=[...D[z]].filter(d=>d<=old),m=Math.max(p[1]<=old?p[0]+past.filter(d=>d>p[1]).length:p[0],past.length);
  if(m&&(m!==p[0]||p[1]<old)&&past.length){if(m!==p[0])ch=1;k[z]=[m,p[1]>old?p[1]:old]}
  const life=Math.max(m,past.length)+D[z].size-past.length,rec=[...D[z]].filter(d=>d>=from).length;let r=0;while(r<HMAX){const T=chNeed(z,r+1);if(life<T[0]||rec<T[1])break;r++}
  const held=z==='vault'&&r===HMAX&&!nwUp();if(held)r--;
  const best=Math.min(HMAX,+b[z]||0);if(r>best){b[z]=r;ch=1}const lv=Math.max(r,best-1),T=chNeed(z,Math.min(HMAX,lv+1)),n=Math.max(T[0]-life,T[1]-rec,1);
  o[z]={lv,nx:lv>=HMAX?'As good as it gets':held?'Last step: net worth up over three months':`${n} more ${n===1?w:w.replace(/^day/,'days').replace(/ day$/,' days')}`}});
 if(ch&&!DEMO)saveG();return o}
const charStr=()=>{if(HER)return '';try{const L=charLv();return 'h'+CHZ.map(([z])=>String(L[z].lv).padStart(2,'0')).join('')}catch(e){return''}};
// a friend whose app hasn't updated yet still sends the old five-step levels
const chFix=s=>/^[0-5]{5}m\d{4}$/.test(s)?'h'+[...s.slice(0,5)].map(n=>String(n*8).padStart(2,'0')).join(''):CHRX.test(s)?s:'',chNums=s=>[0,1,2,3,4].map(i=>+s.slice(1+i*2,3+i*2));
const HCUT=[[0,14,27,40],[0,8,22,40],[0,6,20,34]],HCOL=['255,106,30','70,215,125','240,190,70','90,150,255','60,225,215'];
// which painted stage he's at (0 to 3), and how far along to the next one
const hStage=(i,n)=>{const C=HCUT[i];let k=3;while(k&&n<C[k])k--;return[k,k===3?0:(n-C[k])/(C[k+1]-C[k])]};
const HPC=new Map(),hLerp=(a,b,t)=>a+(b-a)*t;
function hPic(k){if(HPC.has(k)){const p=HPC.get(k);HPC.delete(k);HPC.set(k,p);return p}
 const p=new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=600;c.height=900;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,600,900).data;let top=0,bot=899;const has=y=>{for(let q=0;q<600;q+=2)if(d[(y*600+q)*4+3]>120)return 1};while(top<899&&!has(top))top++;while(bot>top&&!has(bot))bot--;
  // half his width at 100 heights, hair to shoes, smoothed
  const w=[];for(let q=0;q<100;q++){const y=Math.round(top+(bot-top)*q/99);let l=0,e=599;while(l<300&&d[(y*600+l)*4+3]<120)l++;while(e>300&&d[(y*600+e)*4+3]<120)e--;w.push(Math.max(10,(e-l)/2))}
  ok({d,top,bot,w:w.map((_,q)=>{let t=0,n=0;for(let j=-6;j<=6;j++)if(w[q+j]){t+=w[q+j];n++}return t/n})})};i.onerror=()=>{HPC.delete(k);no(new Error(k))};i.src='him/'+k+'.webp'});
 HPC.set(k,p);if(HPC.size>6)HPC.delete(HPC.keys().next().value);return p}
async function hBody(el,v,me){const[[sf,tf],[sl,tl],[sa,ta]]=[0,1,2].map(i=>hStage(i,v[i])),[A,B]=await Promise.all([hPic(`${sf}${sl}${sa}`),sf<3&&tf?hPic(`${sf+1}${sl}${sa}`):null]);if(el._t!==me)return;
 const mix=document.createElement('canvas');mix.width=600;mix.height=900;const mx=mix.getContext('2d'),im=mx.createImageData(600,900),o=im.data,d=A.d;
 for(let i=0;i<o.length;i+=4){const al=d[i+3];if(!al)continue;let R=d[i],Gn=d[i+1],U=d[i+2];o[i+3]=al;const hi=Math.max(R,Gn,U),lo=Math.min(R,Gn,U),sat=hi?(hi-lo)/hi:0,lum=.3*R+.59*Gn+.11*U,
   skin=R>Gn&&Gn>=U&&sat>.18&&sat<.66&&hi>70&&(R-Gn)>(Gn-U)*.55,gold=R>Gn&&Gn>U&&hi>90&&sat>.5&&!skin;
  if(skin&&sl<3){if(sl===0){R=hLerp(R,R*1.1+6,tl);Gn=hLerp(Gn,Gn*1.03+2,tl);U=hLerp(U,U*.92,tl)}else if(sl===1){R=hLerp(R,(R-90)*1.18+100,tl);Gn=hLerp(Gn,(Gn-90)*1.16+96,tl);U=hLerp(U,(U-90)*1.12+90,tl)}else{const m=Math.min(255,lum*1.32+22),k=tl*.85;R=hLerp(R,m,k);Gn=hLerp(Gn,m,k);U=hLerp(U,m*1.02,k)}}
  else if(gold){const k=1+ta*.35;R*=k;Gn*=k;U*=k}
  else if(!skin&&sat<.25&&sa===0){const k=1-ta*.5;R*=k;Gn*=k;U*=k}
  o[i]=R;o[i+1]=Gn;o[i+2]=U}
 mx.putImageData(im,0,0);
 const c=el.querySelector('.hbd'),x=c.getContext('2d');x.clearRect(0,0,600,900);const Q=B||A,hA=A.bot-A.top,H=hLerp(hA,Q.bot-Q.top,tf),bot=hLerp(A.bot,Q.bot,tf),n=300;
 for(let j=0;j<n;j++){const u=(j+.5)/n,q=Math.min(99,u*99),q0=q|0,q1=Math.min(99,q0+1),g=w=>hLerp(w[q0],w[q1],q-q0);let k=Math.min(1.45,Math.max(.85,g(Q.w)/g(A.w)));k=hLerp(1,k,tf*Math.min(1,Math.max(0,(u-.13)/.06)));
  x.drawImage(mix,0,A.top+hA*j/n,600,hA/n+.6,300-300*k,bot-H+H*j/n,600*k,H/n+.9)}
 el.querySelector('.hco').style.top=98.5-77*(1-(bot-H*.735)/900)+'%'}
function hDraw(el,v){const me=el._t=(el._t||0)+1;
 if(!el.querySelector('.hbd'))el.innerHTML='<div class="hgl"></div>'+['rings','spirit','gold','lava','green'].map(k=>`<img class="hl h-${k}" alt="">`).join('')+'<div class="hsh"></div><canvas class="hbd" width="600" height="900"></canvas><div class="hco"><i></i></div>';
 const Q=s=>el.querySelector(s),F=v.map(n=>n/HMAX),[f,l,a,d,e]=F,rk=v.map((n,i)=>[n,-i,i]).sort((x,y)=>y[0]-x[0]||y[1]-x[1]).map(x=>x[2]),K=i=>rk.indexOf(i)<2?1:.42,cv=n=>n<.12?0:Math.pow((n-.12)/.88,1.5);
 // the two strongest sections stand out and the rest sit quieter, so a mix never turns to mud
 [['lava',cv(f)*K(0)],['green',cv(l)*K(1)],['gold',cv(a)*K(2)],['spirit',cv(d)*Math.max(.75,K(3))],['rings',cv(e)*.9*K(4)]].forEach(([k,op])=>{const i=Q('.h-'+k);i.style.opacity=op;i.hidden=!op;if(op&&!i.getAttribute('src'))i.src=`him/l-${k}.webp`});
 Q('.h-spirit').style.transform=`translateY(-5%) scale(${.82+d*.26})`;Q('.h-rings').style.transform=`translateY(-7%) scale(${.7+e*.55})`;
 Q('.hgl').style.background=F.map((n,i)=>`radial-gradient(circle at 50% ${[95,45,25,40,35][i]}%,rgba(${HCOL[i]},${n*.22}),transparent 62%)`).join(',')+',radial-gradient(circle at 50% 45%,rgba(120,125,150,.22),transparent 60%)';
 const sh=[];if(d)sh.push(`drop-shadow(0 0 ${2+d*15}px rgba(${HCOL[3]},${.3+d*.6}))`);if(f>.6)sh.push(`drop-shadow(0 0 ${f*15}px rgba(${HCOL[0]},.6))`);if(l>.6&&f<=.6)sh.push(`drop-shadow(0 0 9px rgba(${HCOL[1]},.6))`);if(!sh.length)sh.push('drop-shadow(0 0 3px rgba(255,255,255,.12))');
 Q('.hbd').style.filter=`brightness(${Math.min(1,.86+e*.6)}) saturate(${Math.min(1,.8+e*.8)}) `+sh.slice(0,2).join(' ');
 const z=Math.max(0,e-.2)*30.8;Q('.hco i').style.width=z+'%';Q('.hco').style.opacity=z?1:0;
 // everything maxed: the last picture
 let g=Q('.hgd');const god=v.every(n=>n===HMAX);if(god&&!g){g=new Image;g.className='hgd';g.alt='';g.src='him/god.jpg';el.append(g)}else if(!god&&g)g.remove();
 return hBody(el,v,me)}
function charIn(el,s){s=chFix(String(s||''));if(!el||!s||el.dataset.ck===s)return;el.dataset.ck=s;el.classList.add('wait');hDraw(el,chNums(s)).catch(()=>{if(el.dataset.ck===s)el.dataset.ck=''}).then(()=>el.classList.remove('wait'))}
const chBar=(z,lv)=>`<span class="chp" style="--c:var(--${z})"><b>${lv}<small> of ${HMAX}</small></b><i><u style="width:${lv/HMAX*100}%"></u></i></span>`;
let HPL=0;
// a look ahead: from where he is now to level 40 in everything
async function himPlay(){const el=$('chart'),b=$('chplay'),s=charStr();if(HPL||b.dataset.on){HPL=0;delete b.dataset.on;b.textContent='See him at level 40';el.dataset.ck='';charIn(el,s);return}
 const me=HPL=Date.now(),v0=chNums(s),N=20;b.dataset.on=1;b.textContent='Back to now';el.dataset.ck='play';
 try{if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(let i=1;i<N;i++){await hDraw(el,v0.map(n=>Math.round(hLerp(n,HMAX,i/N))));await new Promise(r=>setTimeout(r,170));if(HPL!==me)return}
  await hDraw(el,Array(5).fill(HMAX))}catch(e){if(HPL===me){delete b.dataset.on;b.textContent='See him at level 40';el.dataset.ck='';toast('<b>Couldn\'t load that</b>Try again when you\'re online','hq')}}
 if(HPL===me)HPL=0}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#chplay'))himPlay()});
function renderChar(){const el=$('chbox');if(!el||!S||DEMO&&HER)return;if(HER)return window.HERME&&HERME(el);const L=charLv(),s=charStr(),on1=CHZ.filter(([z])=>z==='dojo'?on('dojo')||on('sanctum'):on(z));
 if(!el.firstChild)el.innerHTML='<div class="chs"><div class="cha" id="chart" role="img" aria-label="Your character"></div><button type="button" class="btn g s" id="chplay">See him at level 40</button></div><div class="chl" id="chl"></div>';
 same($('chl'),on1.map(([z,n])=>`<button type="button" data-go="${z==='dojo'&&!on('dojo')?'sanctum':z}"><span><b>${n}</b><small>${L[z].nx}</small></span>${chBar(z,L[z].lv)}</button>`).join(''));
 if(!$('v-me').hidden&&!$('chplay').dataset.on)charIn($('chart'),s)}
