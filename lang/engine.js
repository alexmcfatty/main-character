// ---------- memory: when each phrase is about to be forgotten (the published FSRS 4.5 formulas) ----------
const FW=[.4872,1.4003,3.7145,13.8206,5.1618,1.2298,.8975,.031,1.6474,.1367,1.0461,2.1072,.0793,.3246,1.587,.2272,2.8755];
const clampD=d=>Math.max(1,Math.min(10,d));
const recall=(c,day)=>Math.pow(1+19/81*Math.max(0,day-c[3])/c[0],-.5);
// c = [stability in days, difficulty, due day, last day, times seen, lapses]; g = 1 missed, 2 with help, 3 got it
function grade(c,g,day){
 if(!c){const S=FW[Math.min(1,g-1)]/* the first check is tomorrow, however well it went */,D=clampD(FW[4]-(g-3)*FW[5]);c=[S,D,0,day,1,g===1?1:0]}
 else{let[S,D,,last,n,lp]=c;const r=recall(c,day);
  if(day===last){if(g===1)S=Math.min(S,1)}
  else if(g===1)S=Math.min(S,FW[11]*Math.pow(D,-FW[12])*(Math.pow(S+1,FW[13])-1)*Math.exp(FW[14]*(1-r)));
  else S=S*(1+Math.exp(FW[8])*(11-D)*Math.pow(S,-FW[9])*(Math.exp(FW[10]*(1-r))-1)*(g===2?FW[15]:1));
  D=clampD(FW[7]*FW[4]+(1-FW[7])*(D-FW[6]*(g-3)));c=[S,D,0,day,n+1,lp+(g===1?1:0)]}
 c[0]=Math.round(Math.max(.4,Math.min(365,c[0]))*100)/100;c[1]=Math.round(c[1]*100)/100;c[2]=day+Math.max(1,Math.round(c[0]));return c}

// ---------- reading what someone wrote ----------
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/ø/g,'o');
const clean=s=>String(s).normalize('NFC').toLowerCase().replace(/[’‘`´]/g,"'").replace(/[.,!?¿¡«»"“”:;…()。、！？：；「」・～]/g,' ').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
const toks=s=>clean(s).replace(/(\d) ?h(?= |$|\d)/g,'$1 heures ').replace(/(^| )([jdlcnmts]|qu) (?=[aeiouyhéèêàâ])/g,"$1$2'").replace(/(^| )([jcdl])(ai|aime|habite|est|etait|était|accord|hôtel|hotel)(?= |$)/g,"$1$2'$3").replace(/'/g,"' ").split(' ').filter(x=>x&&x!=="'");
function lev(a,b){const n=b.length;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
// a forgotten accent is the right word: it always counts, and the app shows where the accent goes
const ACCENT=.05,umlaut=s=>s.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
const isL=c=>/[\p{L}\p{N}]/u.test(c),only=s=>[...fold(s.toLowerCase())].filter(isL).join('');
const wcost=(a,b)=>{if(a===b)return 0;if(a.length<4&&b.length<4&&(a.endsWith("'")!==b.endsWith("'"))&&a.replace(/[eai']$/,'')===b.replace(/[eai']$/,''))return .15;const x=fold(a),y=fold(b);if(x===y||a===umlaut(b))return ACCENT;const n=Math.max(x.length,y.length),l=lev(x,y);return n>=8&&l<=2||n>=4&&l<=1?.35:1};
// line up two sentences word by word: [cost, [[what they wrote, what it should be, cost]]]
function align(A,B,W){const w1=w=>W&&W(w)?.7:1,sub=(a,b)=>{const c=wcost(a,b);return c<1?c:W&&W(a)&&W(b)?1.2:1.5};const m=A.length,n=B.length,d=Array.from({length:m+1},()=>new Array(n+1).fill(0));for(let i=1;i<=m;i++)d[i][0]=d[i-1][0]+w1(A[i-1]);for(let j=1;j<=n;j++)d[0][j]=d[0][j-1]+w1(B[j-1]);
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+w1(A[i-1]),d[i][j-1]+w1(B[j-1]),d[i-1][j-1]+sub(A[i-1],B[j-1]));
 const o=[];let i=m,j=n;while(i||j){const w=i&&j?wcost(A[i-1],B[j-1]):9;if(i&&j&&Math.abs(d[i][j]-d[i-1][j-1]-sub(A[i-1],B[j-1]))<1e-9){o.unshift([A[i-1],B[j-1],w]);i--;j--}else if(i&&Math.abs(d[i][j]-d[i-1][j]-w1(A[i-1]))<1e-9){o.unshift([A[i-1],'',1]);i--}else{o.unshift(['',B[j-1],1]);j--}}
 return[d[m][n],o]}
// kana to Latin letters, forgiving about long vowels
const KH='a あ i い u う e え o お ka か ki き ku く ke け ko こ sa さ shi し su す se せ so そ ta た chi ち tsu つ te て to と na な ni に nu ぬ ne ね no の ha は hi ひ fu ふ he へ ho ほ ma ま mi み mu む me め mo も ya や yu ゆ yo よ ra ら ri り ru る re れ ro ろ wa わ o を n ん ga が gi ぎ gu ぐ ge げ go ご za ざ ji じ zu ず ze ぜ zo ぞ da だ ji ぢ zu づ de で do ど ba ば bi び bu ぶ be べ bo ぼ pa ぱ pi ぴ pu ぷ pe ぺ po ぽ'.split(' ');
const KANA={};for(let i=0;i<KH.length;i+=2)KANA[KH[i+1]]=KH[i];
const SMALL={ゃ:'ya',ゅ:'yu',ょ:'yo',ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o'};
function kana2r(s){s=s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));let o='',dbl=0;for(const c of s){if(c==='っ'){dbl=1;continue}if(c==='ー'){continue}
  if(SMALL[c]){const y=SMALL[c];if(y.length===2)o=/(sh|ch|j)i$/.test(o)?o.slice(0,-1)+y[1]:o.replace(/i$/,'')+y;else o=o.replace(/[aiueo]$/,'')+y;continue}
  let r=KANA[c];if(r===undefined){o+=c;continue}if(dbl){r=r[0]+r;dbl=0}o+=r}return o}
const HAN=/[\u3400-\u9fff]/,CJK=/[\u3040-\u30ff\u3400-\u9fff]/;
const loose=(s,code)=>{let x=fold(clean(s)).replace(/[' 1-5]/g,'');if(code==='ja')x=x.replace(/ou|oo/g,'o').replace(/uu/g,'u').replace(/ei/g,'e').replace(/ee/g,'e').replace(/aa/g,'a').replace(/ii/g,'i').replace(/si/g,'shi').replace(/([^s])hu/g,'$1fu').replace(/ti/g,'chi').replace(/tu/g,'tsu').replace(/zi/g,'ji').replace(/([^aiueon])\1/g,'$1').replace(/m([bp])/g,'n$1').replace(/wo/g,'o');return x};

function mergeL(a,b){/* two copies of one language's progress: keep the best of both */const nw=(+a.at||0)>=(+b.at||0)?a:b,od=nw===a?b:a,o={...od,...nw,c:{...(od.c||{})},u:{...(od.u||{})},d:{...(od.d||{})},s:{...(od.s||{})},h:{...(od.h||{})},a:{...(od.a||{})},at:Math.max(+a.at||0,+b.at||0)};
 ['c','h','a'].forEach(m=>Object.entries(nw[m]||{}).forEach(([k,x])=>{const y=o[m][k];if(!y||x[3]>y[3]||x[3]===y[3]&&x[4]>=y[4])o[m][k]=x}));
 Object.entries(nw.u||{}).forEach(([k,x])=>{const y=o.u[k];o.u[k]=y?{...y,...x,s:y.s|x.s,...(y.t||x.t?{t:Math.max(y.t||0,x.t||0),b:Math.max(y.b||0,x.b||0)}:{}),...(y.d||x.d?{d:Math.min(y.d||1e9,x.d||1e9)}:{}),...(y.v||x.v?{v:Math.max(y.v||0,x.v||0)}:{}),...(y.ms||x.ms?{ms:Math.min(y.ms||1e9,x.ms||1e9)}:{}),...(y.nx||x.nx?{nx:(x.v||0)>=(y.v||0)?x.nx||0:y.nx||0}:{})}:x});
 /* slips: the newest thirty, counting ones both copies already share once */if(a.sl||b.sl){const A=od.sl||[],B=nw.sl||[],k=x=>x.id+'|'+x.s,ct={};A.forEach(x=>ct[k(x)]=(ct[k(x)]||0)+1);B.forEach(x=>{if(ct[k(x)])ct[k(x)]--});const left={...ct};o.sl=[...A.filter(x=>left[k(x)]>0&&left[k(x)]--),...B].slice(-30)}
 Object.entries(nw.d||{}).forEach(([k,x])=>{const y=o.d[k];o.d[k]=y?x.map((v,i)=>Math.max(v,y[i]||0)):x});Object.entries(nw.s||{}).forEach(([k,x])=>{o.s[k]=Math.max(x,o.s[k]||0)});
 ['rv','qc'].forEach(k=>{const v=[a[k],b[k]].filter(Boolean).sort().pop();if(v)o[k]=v});if(a.on||b.on)o.on=a.on||b.on;
 /* levels only go up; notes keep the newer copy of each */['lv','pt'].forEach(k=>{if(a[k]!=null||b[k]!=null)o[k]=Math.max(+a[k]||0,+b[k]||0)});if(a.k||b.k){o.k={};['s','l','r','w'].forEach(z=>o.k[z]=Math.max(+(a.k||{})[z]||0,+(b.k||{})[z]||0))}if(a.nt||b.nt){o.nt={...(od.nt||{})};Object.entries(nw.nt||{}).forEach(([z,x])=>{if(!o.nt[z]||x.d>=o.nt[z].d)o.nt[z]=x})}return o}

// ---------- one language's course ----------
function Course(P){
 const code=P.code,cjk=code==='ja'||code==='zh',stop=new Set((P.stop||[]).map(x=>fold(x.toLowerCase()))),C={P,code,cjk},isStop=w=>stop.has(fold(w));
 const groups={};P.units.forEach((u,i)=>Object.entries(u.w).forEach(([g,L])=>L.forEach((w,k)=>(groups[g]=groups[g]||[]).push({t:w[0],e:w[1],u:i+1,id:`${i+1}${g}${k}`}))));C.groups=groups;
 // readings: [[written, Latin]] for any text put together from known pieces
 const KEYS=cjk?Object.keys(P.rd).sort((a,b)=>b.length-a.length):[],RC=new Map();
 C.read=t=>{if(!cjk)return null;if(RC.has(t))return RC.get(t);let o=P.rd[t];if(!o){/* the split that leaves the fewest characters unread, then the fewest pieces */const B=[[0,[]]];for(let i=0;i<t.length;i++){const at=B[i];if(!at)continue;const go=(n,cost,x)=>{const c=at[0]+cost;if(!B[i+n]||c<=B[i+n][0])B[i+n]=[c,at[1].concat(x)]},r=t.slice(i);KEYS.forEach(k=>{if(r.startsWith(k))go(k.length,1,P.rd[k])});const w=/^[A-Za-z0-9' -]+/.exec(r),x=w?w[0]:r[0];go(x.length,w||!CJK.test(x)?1:99,[[x,w?x.trim():'']])}o=B[t.length][1]}RC.set(t,o);return o};
 C.latin=t=>{const r=C.read(t);if(!r)return'';return r.map(x=>x[1]||x[0]).join(' ').replace(/[。．]/g,'.').replace(/[、，]/g,',').replace(/[？]/g,'?').replace(/[！]/g,'!').replace(/\s+([.,?!])/g,'$1').trim()};
 // what they wrote, as loose Latin letters, using the answer's own words to read any characters
 const toLatin=(s,t)=>{let x=clean(s);if(!CJK.test(x))return loose(x,code);(C.read(t)||[]).slice().sort((a,b)=>b[0].length-a[0].length).forEach(([a,b])=>{if(b&&CJK.test(a))x=x.split(clean(a)).join(' '+b+' ')});return loose(code==='ja'?kana2r(x):x,code)};
 const free=(P.free||[]).map(x=>toks(x).join(' ')).sort((a,b)=>b.length-a.length);
 const noFree=T=>{let s=' '+T.join(' ')+' ';free.forEach(f=>{s=s.split(' '+f+' ').join(' ')});return s.trim().split(' ').filter(Boolean)};
 // judge an answer against every accepted version
 C.judge=(said,alts)=>{let best=null;if(!clean(said))return{v:'none',best:alts[0],d:[]};
  for(const t of alts){let c,d=[],n,split=false;
   if(cjk){const a=toLatin(said,t),b=loose(C.latin(t),code),raw=clean(said).replace(/ /g,'')===clean(t).replace(/ /g,'');n=Math.max(1,b.length);c=raw?0:lev(a,b)/n*6;n=6;if(!raw&&c>0&&HAN.test(a))c+=.3}
   else{const A=toks(said),B=toks(t);let r=align(A,B,isStop);const A2=noFree(A),B2=noFree(B);if(A2.length&&B2.length&&(A2.length!==A.length||B2.length!==B.length)){const r2=align(A2,B2,isStop);if(r2[0]<r[0])r=r2}[c,d]=r;n=B.length;/* every letter right, only an accent, a space or an apostrophe out: that's right */if(c&&only(said)===only(t)&&only(t).length>1){const raw=[...said.toLowerCase().normalize('NFC')].filter(isL).join('');let i=0;c=ACCENT;split=d.some(x=>x[2]>ACCENT);d=(t.toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+['’]?/gu)||[]).map(b=>{const w=b.replace(/['’]/g,''),got=raw.slice(i,i+w.length);i+=w.length;return[got,b,got!==w&&fold(w)!==w?ACCENT:0]})}}
   const v=c===0?'perfect':c<=.72&&d.every(x=>x[2]<1)&&(!cjk||c<=.6)?'ok':c<=Math.max(1.5,n*.3)?'close':'no';
   if(!best||c<best.c)best={v,c,best:t,d,split}}
  if(cjk)best.d=best.v==='perfect'?[]:C.diff(said,best.best);return best};
 // which words of a Japanese or Mandarin answer came out differently: [[what they said, in Latin letters or characters, the word, how far off]]
 C.diff=(said,t)=>{const R=(C.read(t)||[]).filter(x=>/[^\s.,!?。、！？…，]/.test(x[0])).map(([a,b])=>[a,loose(b||a,code)]).filter(x=>x[1]),A=toLatin(said,t),B=R.map(x=>x[1]).join(''),own=R.flatMap((x,i)=>[...x[1]].map(()=>i)),m=A.length,n=B.length,d=Array.from({length:m+1},(_,i)=>Array.from({length:n+1},(_,j)=>i?j?0:i:j));
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(A[i-1]===B[j-1]?0:1));
  const got=R.map(()=>''),hit=R.map(()=>0);let i=m,j=n;while(i||j){if(i&&j&&A[i-1]===B[j-1]&&d[i][j]===d[i-1][j-1]){got[own[j-1]]=A[i-1]+got[own[j-1]];hit[own[j-1]]++;i--;j--}else if(j&&d[i][j]===d[i][j-1]+1)j--;else if(i&&j&&d[i][j]===d[i-1][j-1]+1){got[own[j-1]]=A[i-1]+got[own[j-1]];i--;j--}else{let k=own[Math.min(n-1,Math.max(0,j-1))];const k2=own[j];/* a leftover sound belongs to the word that went wrong, not the good one before it */if(k2!=null&&k2!==k&&!hit[k2]&&got[k2])k=k2;if(k!=null)got[k]=A[i-1]+got[k];i--}}
  return R.flatMap(([w,l],k)=>{if(hit[k]===l.length&&got[k].length>l.length+1&&(got[k].startsWith(l)||got[k].endsWith(l))){const a=got[k].startsWith(l);return a?[[l,w,0],[got[k].slice(l.length),'',1]]:[[got[k].slice(0,-l.length),'',1],[l,w,0]]}const extra=got[k].length-hit[k],miss=l.length-hit[k],c=!miss&&!extra?0:(miss+extra)/l.length;return[[got[k],w,c===0?0:c<=.34&&l.length>3?.35:1]]})};
 // the kind of slip: a swapped little word, a missing word, a different ending
 C.slip=j=>{if(cjk||!j.d.length)return'';const w=j.d.filter(x=>x[2]>=.5);if(!w.length)return j.d.some(x=>x[2]===ACCENT)?'accent':j.d.some(x=>x[2])?'spelling':'';
  for(const[a,b]of w){if(a&&b){const A=a.toLowerCase(),B=b.toLowerCase();if((P.mix||[]).some(m=>m.includes(A)&&m.includes(B)))return'mix';const f=Math.min(4,Math.floor(Math.min(a.length,b.length)*.6));if(f>=3&&fold(a).slice(0,f)===fold(b).slice(0,f))return'ending'}}
  const x=w.map(y=>y[0]).filter(Boolean).sort().join(),y=w.map(z=>z[1]).filter(Boolean).sort().join();return x&&x===y?'order':w.some(z=>!z[0])&&!w.some(z=>z[0])?'missing':'word'};
 // ---- conversations: does what they said do the job, however they put it? ----
 const tparts=t=>t.split(/(\{[^}]*\})/).filter(x=>x.trim());
 /* every word in the course, so a slip of the finger is let through but one real word isn't taken for another */let KW=null;const knownW=()=>{if(!KW){KW=new Set();const add=t=>toks(t).forEach(w=>{KW.add(fold(w));KW.add(' '+w)});P.units.forEach(u=>{u.p.forEach(p=>p[0].forEach(add));u.d.forEach(d=>add(d[1]));u.f.forEach(f=>add(f[0].replace(/\{[^}]*\}/g,' ')));Object.values(u.w).forEach(L=>L.forEach(w=>add(w[0])));u.t.q.forEach(q=>(q.a||[]).flat().forEach(t=>add(t.replace(/\{[^}]*\}/g,' '))))})}return KW};
 const POL=new Set(({fr:'oui non ouais merci bonjour bonsoir salut euh ben bah alors ah oh ok donc mais moi desole s il vous te plait beaucoup',sv:'ja nej jo tack hej eh ah oh oj hmm ok okej alltsa men snalla forlat'}[code]||'').split(' ').filter(Boolean));
 function cover(said,t){ // how much of the meaning of one model answer is in what they said, 0 to 1
  let got=0,all=0;const need=(w,ok)=>{all+=w;if(ok)got+=w};
  if(cjk){const s=toLatin(said,t.replace(/\{[^}]*\}/g,'')),raw=clean(said).replace(/ /g,'');
   for(const p of tparts(t)){if(p[0]==='{'){const g=p.slice(1,-1);if(g==='*'){need(.5,s.length>2);continue}need(2,groups[g].some(w=>raw.includes(clean(w.t).replace(/ /g,''))||toLatin(said,w.t).includes(loose(C.latin(w.t),code))));continue}
    for(const[a,b]of C.read(p)){if(!b||!/[^\s.,!?。、！？]/.test(a))continue;const l=loose(b,code);if(!l)continue;need(stop.has(fold(a))||stop.has(l)?.25:1,raw.includes(clean(a))||s.includes(l)||l.length>3&&/^[iu]/.test(l)&&s.includes(l.slice(1)))}}
   return all?got/all:0}
  const S=toks(said),hit=(x,w)=>x===w||fold(x)===fold(w)&&!(code==='sv'&&knownW().has(' '+x))||fold(x)!==fold(w)&&wcost(x,w)<1&&(w.length>3&&(!knownW().has(fold(x))||x.length>3&&fold(x).slice(0,-1)===fold(w).slice(0,x.length-1))||w.length<4&&x[0]===w[0]&&!(w.length<3&&stop.has(fold(x)))),has=w=>S.some(x=>hit(x,w));
  /* "C'est …", "À …", "Non": with this little to go on, it has to be how they started, not a stray word in the middle of something else */
  const fx=toks(t.replace(/\{[^}]*\}/g,' ')).filter(w=>!POL.has(fold(w)));if((/\{\*\}/.test(t)||!/\{/.test(t))&&fx.filter(w=>!stop.has(fold(w))&&w.length>3).length<1&&!/^\s*\{\w/.test(t)){const X=S.filter(w=>!POL.has(fold(w))),F=fx[0];if(!F&&!/\{/.test(t)&&X.length>1)return 0;if(F&&X.length){if(/\{\*\}/.test(t)&&!fx.every(w=>X.some(x=>hit(x,w))))return 0;if(/^\s*\{\*/.test(t)){if(!X.slice(1).includes(F))return 0}else if(!X.slice(0,2).some(x=>hit(x,F)))return 0;if(/\{\*\}/.test(t)&&fx.length===1&&X.length>5)return 0;if(fx.length===1&&!/\{/.test(t)&&X.length>3)return 0}}
  for(const p of tparts(t)){if(p[0]==='{'){const g=p.slice(1,-1);if(g==='*'){need(.5,S.length>1);continue}
    need(2,groups[g].some(w=>{const W=toks(w.t).filter(x=>!stop.has(fold(x)));return W.length?W.every(has):toks(w.t).every(has)&&(toks(w.t).length>1||S.length<3)}));continue}
   const T=noFree(toks(p));for(const w of T)need(stop.has(fold(w))?.25:1,has(w))}
  return all?got/all:toks(t).filter(x=>x.length>1&&!x.endsWith("'")).some(x=>S.includes(x)||S.some(y=>fold(y)===fold(x)))?1:0}
 const NEG={fr:/\b(ne|n'|pas|jamais|rien|non)\b/,es:/\b(no|nunca|nada|tampoco)\b/,it:/\b(non|no|mai|niente)\b/,de:/\b(nicht|kein\w*|nie|nein|nichts)\b/,sv:/\b(inte|ingen|inget|aldrig|nej)\b/,ja:/(nai|masen|iie|ません|ない|いいえ)/,zh:/(\bbu|\bmei(?! ?(tian|ge))|不|没|别)/}[code];
 C.talk=(said,q)=>{let best={s:0,t:q.a[0][0]},ms=-1,mt='';const neg=NEG.test(cjk?fold(said.toLowerCase()):clean(said).replace(/'/g,"' "));
  for(const alt of q.a)for(const t of alt){let s=cover(said,t);if(!/\{/.test(t)||!cjk){const tn=NEG.test(cjk?t:clean(t).replace(/'/g,"' "));if(tn!==neg&&!q.a.flat().some(x=>NEG.test(cjk?x:clean(x).replace(/'/g,"' "))===neg&&cover(said,x)>=.6))s*=.75}
   const st=/\{\*\}/.test(t);if(!st&&s>ms){ms=s;mt=t}if(s>best.s||s===best.s&&t.length<best.t.length)best={s,t}}
  if(/\{\*\}/.test(best.t)&&ms>.3)best.t=mt;if(best.s<.68&&!cjk&&/\byour (first )?name\b/i.test(q.ask||'')&&toks(said).length<=2&&!neg&&q.a.flat().some(t=>/\{\*\}/.test(t)))best.s=.7;best.v=best.s>=.68?'yes':best.s>=.42?'near':'no';return best};
 // fill the gaps in a sentence with real words
 C.fill=(t,pick)=>{const s=t.replace(/\{([^}]*)\}/g,(_,g)=>g==='*'?'…':(pick[g]||groups[g][0]).t);return code==='fr'?s.replace(/(^|[\s'])de (?:du |des |de la |de l')/gi,'$1de ').replace(/(^|[\s'])(de|que|je|ne|le) (?=[aeiouéèêàâîôûœ]|h[iôo])/gi,(_,a,w)=>a+w.slice(0,-1)+"'"):code==='es'?s.replace(/(^| )(a|de) el /gi,(_,a,w)=>a+w+'l '):s};
 C.fillE=(e,pick)=>{const s=e.replace(/\{(\w+)\}/g,(_,g)=>(pick[g]||groups[g][0]).e).replace(/\ba (sore) (eyes|feet|legs|ears|knees|teeth|arms|hands)\b/g,'$1 $2');return s[0].toUpperCase()+s.slice(1)};
 C.model=(t,upto,rnd=Math.random,said='')=>{const pick={},near=g=>{if(!said)return null;let b=null,bs=.34;for(const w of groups[g]){const s=cover(said,w.t);if(s>bs){bs=s;b=w}}return b};t.replace(/\{(\w+)\}/g,(_,g)=>{const nw=near(g);if(nw){pick[g]=nw;return}const L=groups[g].filter(w=>w.u<=upto);pick[g]=(L.length?L:groups[g])[Math.floor(rnd()*(L.length||groups[g].length))]});return cap(C.fill(t,pick),cjk)};
 // every card: phrases (3p0) and words (3food2). Words are always asked for inside a sentence.
 C.card=id=>{const m=/^(\d+)([a-z]+)(\d+)$/i.exec(id);if(!m)return null;const u=P.units[m[1]-1];if(!u)return null;if(m[2]==='p'){const p=u.p[m[3]];return p?{id,u:+m[1],alts:p[0],e:p[1],note:p[2]}:null}const w=(u.w[m[2]]||[])[m[3]];return w?{id,u:+m[1],g:m[2],w:{t:w[0],e:w[1],u:+m[1],id}}:null};
 C.ids=i=>{const u=P.units[i-1];return{p:u.p.map((_,k)=>i+'p'+k),w:Object.entries(u.w).flatMap(([g,L])=>L.map((_,k)=>i+g+k))}};
 const frames=[];P.units.forEach((u,i)=>u.f.forEach(f=>frames.push({t:f[0],e:f[1],u:i+1,g:[...f[0].matchAll(/\{(\w+)\}/g)].map(x=>x[1])})));C.frames=frames;
 // a sentence to say: around one word, or from one pattern
 C.sentence=(o,upto,rnd=Math.random)=>{const L=C.framesFor(o,upto),f=L[Math.floor(rnd()*L.length)],pick={};if(!f)return null;f.g.forEach(g=>{const W=groups[g].filter(w=>w.u<=Math.max(upto,f.u)),X=W.length?W:groups[g];pick[g]=o.w&&o.g===g?o.w:X[Math.floor(rnd()*X.length)]});
  return{alts:f.t.split(' / ').map(t=>cap(C.fill(t,pick),cjk)),e:C.fillE(f.e,pick),used:Object.values(pick).map(w=>w.id),f}};
 C.framesFor=(o,upto)=>{if(o.f)return[o.f];const all=frames.filter(f=>f.g.includes(o.g)),L=all.filter(f=>f.u<=upto);return L.length?L.slice(-4):all.slice(0,1)};
 // ---- a sentence as word tiles, plus a couple that don't belong ----
 const bare=w=>w.replace(/^[¿¡«"“(\s]+|[.,!?;:»"”)。、！？…\s]+$/g,'');
 C.tiles=t=>{if(!cjk)return t.split(/\s+/).map(bare).filter(x=>/[\p{L}\p{N}]/u.test(x)).map((x,i)=>({t:i===0&&!names.has(x)?x[0].toLowerCase()+x.slice(1):x}));
  const o=[];for(const[a,b]of C.read(t)){if(!/[^\s.,!?。、！？…]/.test(a))continue;const l=o[o.length-1];if(l&&(/^[\u3040-\u309f]$/.test(a)||a.length===1&&l.t.length===1)&&l.t.length<4){l.t+=a;l.r+=' '+b}else o.push({t:a,r:b})}return o};
 const names=new Set();if(!cjk)Object.values(groups).flat().forEach(w=>w.t.split(' ').forEach(x=>/^\p{Lu}/u.test(x)&&names.add(x)));if(!cjk)P.units.forEach(u=>[...u.p.map(p=>p[0][0]),...u.d.map(d=>d[1])].forEach(t=>t.split(/(?<=[.!?…])\s+/).forEach(x=>x.split(/\s+/).slice(1).map(bare).forEach(w=>/^\p{Lu}/u.test(w)&&names.add(w)))));
 C.join=T=>{if(cjk)return T.map(x=>x.t).join('');const s=T.map(x=>x.t).join(' ').replace(/(['’]) /g,'$1');return cap(s)};
 C.same=(T,alts)=>{const k=x=>clean(x).replace(/ /g,''),a=k(C.join(T));return alts.find(t=>k(t)===a)||null};
 C.decoys=(T,upto,n,rnd=Math.random)=>{const have=new Set(T.map(x=>clean(x.t))),out=[],add=x=>{const k=clean(x.t);if(k&&!have.has(k)&&out.length<n){have.add(k);out.push(x)}};
  if(!cjk)T.forEach(x=>{const m=(P.mix||[]).find(m=>m.includes(clean(x.t)));if(m&&out.length<1){const o=m.filter(w=>!have.has(w));if(o.length)add({t:o[Math.floor(rnd()*o.length)]})}});
  const pool=P.units.slice(0,Math.max(1,upto)).slice(-4).flatMap(u=>u.p.flatMap(p=>C.tiles(p[0][0])));for(let i=0;i<40&&out.length<n&&pool.length;i++)add(pool[Math.floor(rnd()*pool.length)]);return out};
 return C}
function cap(s,no){return no?s:s.replace(/^([¿¡«\s]*)(\p{L})/u,(_,a,b)=>a+b.toUpperCase())}
