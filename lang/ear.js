// ---------- hands-free: a teacher in your ear. Nothing to look at, nothing to tap ----------
// ST.a[id] = [1 met by ear | 2 said cold, day said cold, 1 = not seen in writing yet, last day, times]. "Cold" is the only thing that
// proves someone knows a line: first go of the day, before they've heard it that day, with no help.
// ST.u[i].vp = the day a whole place was passed by ear. It only counts as done once they've been through it on screen as well.
const EARS={},earOn=()=>P&&P.code==='fr',GAPS=[20,55,140,330,700,1500,2700];
async function getEar(c){if(EARS[c])return EARS[c];for(let i=0;i<3;i++){try{const r=await fetch('lang/'+c+'-ear.json');if(!r.ok)throw 0;return EARS[c]=await r.json()}catch(e){await wait(400*(i+1))}}return null}
const earE=i=>(EARS[P.code]||{})[unit(i).id]||null;
const earIds=i=>{const z=C.ids(i);return[...z.p,...z.w]},met=id=>!!(ST.a[id]||ST.c[id]),coldOK=id=>(ST.a[id]||[])[0]===2;
const isCold=id=>{const d=day(),a=ST.a[id],c=ST.c[id];return met(id)&&!(a&&a[3]===d)&&!(c&&c[3]===d)};
const earOpen=i=>(bits(i)&15)!==15&&!(ST.u[i]||{}).vp;
const earCur=()=>{for(let i=1;i<=P.units.length;i++)if(earOpen(i))return i;return 0};
const markA=(id,lv,seen)=>{const a=ST.a[id]||[0,0,1,0,0],d=day();ST.a[id]=[lv||Math.max(1,a[0]),lv===2?d:a[1],seen?0:a[0]?a[2]:1,d,a[4]+1]};

// ---- what the phone thinks it heard, as sounds. "Enchanté" and "enchantée" are the same thing out loud
const N20='zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(' '),N10=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
function numFr(n){n=+n;if(n<20)return N20[n];if(n<100){const t=n/10|0,r=n%10+(t===7||t===9?10:0);return N10[t]+(r?(r===1||r===11)&&t<8?' et '+N20[r]:' '+N20[r]:t===8?'s':'')}if(n<1000){const h=n/100|0,r=n%100;return(h>1?N20[h]+' ':'')+'cent'+(r?' '+numFr(r):'')}if(n<1e6){const k=n/1000|0,r=n%1000;return(k>1?numFr(k)+' ':'')+'mille'+(r?' '+numFr(r):'')}return String(n)}
const sayNum=s=>String(s).replace(/€/g,' euros ').replace(/(\d{1,2}) ?[h:] ?(\d{2})(?!\d)/gi,(_,a,b)=>`${a} heure${a==='1'?'':'s'} ${+b?+b:''} `).replace(/(\d+) ?h\b/gi,(_,a)=>`${a} heure${a==='1'?'':'s'}`).replace(/\d+/g,n=>numFr(n)).replace(/\s+/g,' ').trim();
const PHX={est:'e',et:'e',es:'e',les:'le',des:'de',mes:'me',tes:'te',ses:'se',ces:'se',c:'s',ai:'e',aie:'e',as:'a',a:'a','à':'a',ont:'O',eu:'y',femme:'fam',monsieur:'msj',tous:'tu',plus:'ply',huit:'Yit',six:'sis',dix:'dis',cinq:'sIk',sept:'set',neuf:'nXf',un:'I',mer:'mer',cher:'Ser',hier:'jer',hiver:'iver',fer:'fer',avec:'avek',bus:'bys',ville:'vil',mille:'mil',ok:'oke','où':'u',ou:'u',août:'ut',sens:'sAs',est_ce:'es',clim:'klim',surf:'sXrf',foot:'fut',wifi:'wifi',ouais:'we',les_:'le'};
function phW(w){if(PHX[w])return PHX[w];let x=w.replace(/œu/g,'eu').replace(/œ/g,'e').replace(/ç/g,'s').replace(/^h/,'');const L=x.length;
 x=x.replace(/([aeéiou])ment$/,'$1mA');if(L>3)x=x.replace(/(er|ez)$/,'é');x=x.replace(/es$/,L>3?'e':'es').replace(/[sxtdpz]+$/,'').replace(/(.{2})e$/,(m,a)=>a+'_');
 x=x.replace(/tion/g,'sjO').replace(/ch/g,'S').replace(/ph/g,'f').replace(/qu/g,'k').replace(/gn/g,'N').replace(/ge(?=[ao])/g,'j').replace(/gu(?=[eéèi])/g,'G').replace(/g(?=[eéèiy])/g,'j').replace(/G/g,'g').replace(/c(?=[eéèiy])/g,'s').replace(/c/g,'k').replace(/h/g,'');
 x=x.replace(/ouill/g,'uj').replace(/euill?/g,'Xj').replace(/eill?/g,'ej').replace(/aill?/g,'aj').replace(/([^aeou])ill/g,'$1ij').replace(/eau|au|ô/g,'o');
 const N='(?![aeiouyéèêëàâîïôûnmjX_])';x=x.replace(new RegExp('oin'+N,'g'),'wI').replace(new RegExp('i[ée]n'+N,'g'),'jI').replace(new RegExp('(ain|aim|ein|in|im|un|um|yn|ym)'+N,'g'),'I').replace(new RegExp('(an|am|en|em)'+N,'g'),'A').replace(new RegExp('(on|om)'+N,'g'),'O');
 x=x.replace(/o[iî]/g,'wa').replace(/oy/g,'waj').replace(/o[uùû]/g,'U').replace(/eu/g,'X').replace(/a[iî]|ei|[éèêë]/g,'E').replace(/[uûù]/g,'y').replace(/U/g,'u').replace(/[àâ]/g,'a').replace(/[îï]/g,'i');
 x=x.replace(/(.)\1/g,'$1$1').replace(/e(?=([bcdfgjklmnprstvzSNO])\1|[lrsk][bcdfgjklmnpqrstvz]|[lrcfk]$)/g,'E').replace(/e/g,'').replace(/(.)\1/g,'$1').replace(/_/g,'').replace(/E/g,'e').replace(/z/g,'s').replace(/x/g,'ks').replace(/y(?=[aeouAOIX])/g,'j').replace(/i(?=[aeouAOIX])/g,'j');return x||w[0]}
const ph=s=>clean(sayNum(s)).replace(/est ce que/g,'es que').replace(/qu'est ce/g,'kes').replace(/\b(ils|elles) (ne |n'|se |s'|y |en |me |te )?(\p{L}{3,})ent(?!\p{L})/gu,'$1 $2$3e').split(/[ ']/).filter(Boolean).map(phW).join('').replace(/(.)\1/g,'$1');
const FILL=/^((euh|heu|hum|ben|bah|alors|bon|oh|ah|oui|et)\s+)+/;
// judge everything the phone offered as a guess, and take the best. {v, best, d, said}
const NAME=/\b(Alex|Miller)\b/;
function earJudge(L,alts){let b=null;const rk={perfect:3,ok:2,close:1,no:0,none:-1};for(const s0 of L){const s=sayNum(s0),v=[s,s.replace(/\bun\b/g,'une'),s.toLowerCase().replace(FILL,'')];for(const said of v)for(const t0 of alts){let t=t0;const nm=NAME.exec(t0);if(nm){/* their own name, whatever it is */const pre=clean(t0.slice(0,nm.index)).split(' ').length,w=clean(said).split(' ');if(w.length>pre&&w.length<=pre+2&&!/^(en|ici|un|une|des|le|la|à|de|du|pas|très|avec|pour|dans|mon|ma)$/.test(w[pre])&&ph(w.slice(0,pre).join(' '))===ph(t0.slice(0,nm.index)))return{v:'perfect',best:t0,d:[],said:s0}}
   const j=ph(said)===ph(t)&&ph(t)?{v:'perfect',best:t,d:[]}:C.judge(said,[t]);if(!b||rk[j.v]>rk[b.v]||j.v===b.v&&(j.c||0)<(b.c||0))b={...j,said:s0};if(b.v==='perfect')return b}}return b||{v:'none',best:alts[0],d:[],said:''}}
// a frame's word on its own: was at least the new word right?
const hasW=(L,t)=>{const k=ph(t);return k.length>2&&L.some(s=>ph(s).includes(k))};
// things they can say at any time. The French ones are worth knowing anyway, the English ones come through a French ear
const CMD={again:/^(r[ée]p[éèe]t\p{L}*|repeat|ripi?t|rep?it|encore( une fois)?|again|pardon|comment|(vous pouvez|tu peux) répéter( s'il (vous|te) plaît)?|one more time)$/u,slow:/^((parle[zr]? )?(plus |moins )?(lentement|vite|doucement)( s'il (vous|te) plaît)?|slower|slowly|slow|slow down)$/,idk:/^((je (ne )?|j')?sais pas|chais pas|aucune idée|je (ne )?sais plus|i don'?t know|don't know|help( me)?|aide|aide moi|elp|no idea|dunno)$/,skip:/^(skip( it)?|suivant|suivante|passe|on passe|next|next one)$/,stop:/^(stop|stoppe|on arrête|arrête|arrêter|arrêtez|on s'arrête|stop stop)$/,pause:/^(pause|attends|attendez|wait|une pause|hold on)$/,en:/^((en|in) (anglais|english)|qu'est ce que ça veut dire|english|what does (that|it) mean)$/};
const cmdOf=L=>{for(const s of L){const x=clean(s);for(const k in CMD)if(CMD[k].test(x))return k}return''};

// ---- the voice in and out. H is the run that's going on
let H=null;const STOP={stop:1};
const hclk=()=>TEST?(H?H.sim:0):Date.now(),hw=ms=>{if(TEST){H.sim+=ms;return Promise.resolve()}return wait(ms)};
const gate=async()=>{while(H&&H.p&&!H.dead)await new Promise(r=>H.wake=r);if(!H||H.dead||H.id!==RUN)throw STOP};
async function out(t,o,sh){for(let z=0;z<4;z++){await gate();H.st('say',sh);if(TEST){H.sim+=(450+t.length*75)/(o.rate||1);if(H.log)H.log.push([o.loc?'EN':'FR',t]);}const ok=await speak(t,o);if(ok&&!H.p)return;if(!H.p)await wait(120)}await gate()}
const en=t=>out(t,{loc:'en-AU',rate:G.set.er||1},''),fr=(t,o={})=>out(t.replace(/[ \u00a0\u202f]+([?!:;])/g,'$1'),{sex:H.sex,rate:o.slow?.62:(G.set.rate||.92),...o},t);
// English with [French] in it: each bit in its own voice
async function mix_(t){for(const p of t.split(/(\[[^\]]*\])/)){const s=p.replace(/^\[|\]$/g,'').trim();if(!/\p{L}/u.test(s))continue;if(p[0]==='[')await fr(s);else await en(s.replace(/^[.,;:?!]\s*/,''))}}
const gapT=t=>hw(700+t.length*95);
const PR=['Oui.','Parfait.','Très bien.','C\'est ça.','Bien.','Super.'];let PRN=0;const yes_=()=>fr(PR[PRN++%PR.length]);
// This mic is opened and shut hundreds of times in a run. iPhones go deaf for good if a listen is cut off, so each one is new, asked to
// finish, and given time to end itself. Cutting it off is the last resort.
// Early on it takes a while to find the words, so with o.slow the mic waits through the gaps until they say "done". A right answer
// doesn't need it. "Done" reaches a French ear as donne, donc or dan.
const DONE=/(^|\s)(done|dones|dunn|dune|dame|dom|tonne|donnez|d'âne|danse|donne|donnes|donné|donc|dan|danne|dans|don|dun|d'un|down|doune|fini|finis|terminé|j'ai fini|c'est fini)$/;
const unDone=t=>{const x=clean(t);return DONE.test(x)?x.replace(DONE,'').trim():null};
// Short listens one after another, never one long one: a long listen on an iPhone may never end, and wind or puffing keeps it going. Two
// clocks decide, and only NEW words move them: a few seconds after their last word (dl), and a hard stop no noise can push back.
function earMic(o={}){const T0=Date.now(),max=o.slow||0,after=o.copy?3000:6000,hard=T0+(max?max+8000:20000),now=()=>Date.now();let kept='',starts=0,dl=T0+(max||8000),last='';
 const near=t=>{const w=t.trim().split(/\s+/),z=w.pop();return max&&o.ok&&w.length&&/^[dt]\p{L}{1,4}$/iu.test(z)&&o.ok(w.join(' '))?w.join(' '):''},right=t=>!!o.ok&&(o.ok(t)||!!near(t)),settled=t=>unDone(t)!==null||!!cmdOf([t])||right(t);
 const once=()=>new Promise(res=>{try{AC&&AC.state==='running'&&AC.suspend()}catch(e){}let r;try{r=REC=new SRC()}catch(e){return res({got:'',err:'error',L:[],ask:1})}let got='',L=[],over=0,ask=0,tm=0,er='',open=0;r.lang=o.lang||P.locale;r.interimResults=true;r.maxAlternatives=4;r.continuous=false;
  const fin=cut=>{if(over)return;over=1;clearTimeout(tm);if(REC===r)REC=null;if(cut)try{r.abort()}catch(e){}res({got,L,err:got?'':er||'quiet',ask})};
  // k: 1 we have the answer, 2 only this bit is finished and they may still be going
  const shut=(ms,k)=>{clearTimeout(tm);tm=setTimeout(()=>{ask=k;tm=setTimeout(()=>fin(1),1800);try{r.stop()}catch(e){fin(1)}},ms)};
  shut(H&&H.heard?6000:25000,1);const opened=()=>{if(open)return;open=1;if(!ask)shut(max?Math.max(1500,dl-now()):o.quiet||8000,1);o.open&&o.open()};r.onstart=r.onaudiostart=r.onspeechstart=opened;
  r.onresult=e=>{opened();got=[...e.results].map(x=>x[0].transcript).join(' ');L=e.results.length===1?[...e.results[0]].map(x=>x.transcript):[got];const all=(kept+' '+got).trim(),c=clean(all),fresh=c!==last,end=e.results[e.results.length-1].isFinal;if(fresh){last=c;dl=Math.min(hard,now()+after);o.text&&o.text(all)}
   if(ask||!fresh&&!end)return;const cap_=ms=>Math.max(300,Math.min(ms,hard-now()));if(settled(all))return shut(cap_(max?800:end?500:1500),1);if(!max)return shut(cap_(end?500:1800),1);if(end&&dl-now()>1500)return shut(600,2);shut(cap_(dl-now()),1)};
  r.onerror=e=>{er=e.error||'error';clearTimeout(tm);tm=setTimeout(()=>fin(),600)};r.onend=()=>fin();try{r.start()}catch(e){er='error';fin()}});
 return(async()=>{for(;;){const z=await once();starts++;const all=(kept+' '+z.got).trim(),L=(z.L.length?z.L:[z.got]).map(x=>(kept+' '+x).trim()).filter(Boolean),dn=L.map(unDone);
  /* a pause, or the phone ended it by itself, while they were still thinking: carry on from where they were */
  if(max&&z.ask!==1&&starts<9&&!/not-allowed|service|audio-capture|network/.test(z.err)&&now()<dl-700&&!L.some(settled)&&!(H&&(H.p||H.dead))){kept=all?all+' ':'';await wait(starts>4?500:120);continue}
  const only_=dn.some(x=>x==='');return{got:all,L:[...dn.filter(Boolean),...L.map(near).filter(Boolean),...L],only:only_,err:all?'':z.err}}})()}
// open the mic and wait for something. Gives {L:[guesses], cmd, none}
async function hear_(o={}){await gate();if(H.rep){H.st('you');await gapT(o.t||'aaaaaaaaaaaaaaaaaaaa');return{L:[],rep:1}}
 if(H.tap&&!TEST){H.st('tap');await new Promise(r=>H.onTap=r);H.onTap=null;await gate()}
 H.st('you',o.show);if(TEST){H.sim+=4200;const L=[].concat(window.__hear?await window.__hear(o):o.t||'').filter(Boolean);return{L,cmd:cmdOf(L),none:!L.length}}
 if(H.mute<2){snd('go');await wait(170);await gate()}const r=await earMic({lang:o.lang,quiet:o.quiet,copy:o.copy,slow:H.slow&&!o.quiet?(o.copy?9000:22000):0,ok:t=>{const j=o.judge?o.judge([t]):o.alts&&!o.mean?earJudge([t],o.alts):null;return!!j&&/perfect|ok/.test(j.v)},open:()=>H&&H.st('open'),text:()=>H&&H.st('got')});await gate();
 if(/not-allowed|service|audio-capture/.test(r.err||'')){if(H.heard&&!H.tap){H.tap=1;await en('Your phone wants a tap each time. Tap anywhere on the screen, then speak.');return hear_(o)}H.rep=1;await en('Your phone won\'t let me listen, so say each one in the gap and I\'ll say it after you. This is practice only. It won\'t move you along.');return{L:[],rep:1}}
 if(r.err==='network'){if(++H.net>1){H.rep=1;H.repAt=hclk();await en('No internet here, so I can\'t check you for now. Keep saying each one in the gap.');return{L:[],rep:1}}}else if(r.got)H.net=0;
 if(r.got){H.heard=1;H.mute=0;H.repW=9e4}else H.mute++;const L=(r.L&&r.L.length?r.L:[r.got]).filter(Boolean);return{L:r.only?[]:L,cmd:r.only?'only':cmdOf(L),none:!r.only&&!L.length}}
// a reason, said out loud
const plain_=h=>{const e=document.createElement('i');e.innerHTML=h.replace(/<b>(.*?)<\/b>/g,(_,x)=>'['+x+']');return e.textContent};
const reasonSay=j=>{try{const r=reasons(j).find(x=>x[0]>=2);if(!r)return'';const t=plain_(r[1]).replace(/["“”]/g,'').replace(/\((?:[^)]*)\)/g,'');return/accent|spell|letter|written|apostrophe/i.test(t)||t.length>150?'':t}catch(e){return''}};
const first_=(t,parts)=>parts&&parts.length>1?parts[0][0]:(w=>w.slice(0,Math.max(1,Math.ceil(w.length/3))).join(' '))(t.split(' '));

// a break they asked for by voice. Anything they say ends it, and so does five minutes
async function rest_(){if(TEST)return;await en('Okay, taking a break. Say anything when you\'re ready.');const t=Date.now();while(Date.now()-t<3e5){const r=await earMic({quiet:25000});await gate();if(r.got)break;await wait(400)}await en('Here we go.')}
// ---- one question, start to finish. ask() says it. Gives 3 got it alone, 2 with help, 1 missed, 0 couldn't check
async function turn_(o){let help=0,miss=0,quiet=0;const t=o.alts[0],t0=hclk();const fin=(g,j)=>{if(H.rep&&g===3)g=0;if(g){H.n++;if(g===3)H.ok++;track(Math.min(60,(hclk()-t0)/1000),g===3);if(g>1)skill('s',g===3?1:.5)}return g};
 await o.ask();for(;;){const r=await hear_({t,alts:o.alts,judge:o.judge,ask:o.e,cold:o.cold,id:o.id,show:o.e});
  if(r.rep){await fr(t);await gapT(t);return 0}
  const j=r.none?null:o.judge?o.judge(r.L):earJudge(r.L,o.alts),good=j&&(j.v==='perfect'||j.v==='ok');
  if(!good&&r.cmd){if(r.cmd==='stop')throw(H.bye=1,STOP);if(r.cmd==='pause'){await rest_();await o.ask();continue}
   if(r.cmd==='only'){await en('I only caught done. Say it once more.');continue}
   if(r.cmd==='skip'){await fr(t);return fin(1)}if(r.cmd==='en'){await en(o.e);continue}
   if(r.cmd==='again'){await o.ask();continue}if(r.cmd==='slow'){if(o.slow)await o.slow();else await o.ask();continue}
   /* don't know: the start first, then the lot */if(help){await tell_(o,t,'');return fin(1,j)}help=1;await en('It starts:');await fr(first_(t,o.parts));continue}
  if(r.none){quiet++;if(H.mute>=4){await en('I\'m not hearing you. If you are talking, the phone\'s microphone has dropped out. Keep going. Say each one in the gap, I\'ll say it after you, and I\'ll try the microphone again soon.');H.rep=1;H.repAt=hclk();await fr(t);return 0}
   if(quiet===1){await en('I didn\'t hear you. Here it is again.');await o.ask();continue}if(quiet===2){help=1;await en('It starts:');await fr(first_(t,o.parts));continue}await tell_(o,t,'');return fin(1)}
  if(good){await yes_();if(!o.mute&&(j.v!=='perfect'||help||miss||o.echo!==0))await fr(j.best);return fin(help?2:3,j)}
  miss++;/* the phone mishears too, so the first miss is only a second go. A cue they took another way gets the plain meaning, and that's no black mark */
  if(miss===1){if(o.plain){await en('I\'m after this one: '+o.e);continue}await en(j.v==='close'?'Nearly. One more go.':'Not that one. Try again.');if(j.v==='no'&&!o.cold){help=1;await fr(first_(t,o.parts))}continue}
  if(miss===2&&j.v==='close'&&!help){const w=reasonSay(j);if(w){help=1;await mix_(w);await en('Once more.');continue}}
  await tell_(o,t,j.v==='close'?reasonSay(j):'');return fin(1,j)}}
// they missed it: what's right and why, then they say it before we move on
async function tell_(o,t,why){if(why)await mix_(why);else await en('It\'s:');await fr(t,{slow:1});await fr(t);for(let k=0;k<2;k++){await en(k?'And again.':'Say it with me now.');const r=await hear_({t,alts:o.alts,judge:o.judge,copy:1});if(r.rep||r.none)return;if(r.cmd==='stop')throw(H.bye=1,STOP);const j=o.judge?o.judge(r.L):earJudge(r.L,o.alts);if(j.v==='perfect'||j.v==='ok'){await yes_();return}await fr(t)}}

// ---- what to ask about a card
// a sentence for a word, using only words and patterns they've already met. fresh: a pattern they haven't, to be shown first
const fKey=f=>f.u+'f'+C.frames.filter(y=>y.u===f.u).indexOf(f),fMet=f=>!!ST.a[fKey(f)]||!!(bits(f.u)&4);
function earSent(c,fresh){const ok=w=>w.id===c.id||met(w.id)||bits(w.u)&4,L=C.frames.filter(f=>f.g.includes(c.g)&&f.g.filter(g=>g===c.g).length===1&&f.u<=Math.max(c.u,H.cur)&&f.g.every(g=>g===c.g||C.groups[g].some(ok))),S=L.filter(f=>fresh?f.u===c.u&&!fMet(f):fMet(f)).sort((a,b)=>(b.u===c.u)-(a.u===c.u)||a.g.length-b.g.length).slice(0,fresh?1:3);if(!S.length)return null;const f=S[rnd(S.length)],pk={};f.g.forEach(g=>{pk[g]=g===c.g?c.w:shuf(C.groups[g].filter(ok))[0]});return{f,alts:f.t.split(' / ').map(t=>cap(C.fill(t,pk))),e:C.fillE(f.e,pk),used:Object.values(pk).map(w=>w.id)}}
function mkQ(id,how){const c=C.card(id),x=earE(c.u);if(c.alts){const m=/p(\d+)$/.exec(id)[1],z=x&&x.p[m],e=c.e;const o={id,alts:c.alts,e,parts:z&&z[0],echo:1};if(how==='cue'&&z)return{...o,plain:1,ask:()=>mix_(z[2])};return{...o,ask:()=>en(`${H.how++%3?'':'How do you say: '}${e}`)}}
 const s=how==='bare'?null:earSent(c);if(!s)return{id,alts:[c.w.t],e:c.w.e,ask:()=>en(`How do you say: ${c.w.e}?`),echo:1};return{id,alts:s.alts,e:s.e,used:s.used,w:c.w.t,ask:()=>en(s.e),echo:1}}
// what does it mean? In English this time, so their ear gets a go too
const ESTOP=new Set('the a an is it s to of i you m my your me we in at on for do does are be that this and please re ll ve d some'.split(' '));
function meanJ(e){const k=s=>clean(s).replace(/'/g,' ').split(' ').filter(w=>w&&!ESTOP.has(w)).map(w=>w.slice(0,4)),W=k(e);return L=>{const s=Math.max(...L.map(z=>{const H_=k(z);return W.length?W.filter(w=>H_.includes(w)).length/W.length:H_.length?0:1}));return{v:s>=.5?'ok':'no',best:e,d:[]}}}
async function earMean(id){const c=C.card(id),t=c.alts?c.alts[0]:c.w.t,e=c.alts?c.e:c.w.e;await en('What does this mean, in English?');await fr(t);const r=await hear_({lang:'en-AU',t:e,alts:[e],mean:1,judge:meanJ(e)});if(r.cmd==='stop')throw(H.bye=1,STOP);if(r.rep||r.none){await en(e);return}if(meanJ(e)(r.L).v==='ok'){await yes_();if(c.alts)scoreH(id,3);skill('l',1);track(8,true)}else{await en('It means: '+e);await fr(t);track(8,false)}}

// ---- teaching
async function meetPhrase(id){const c=C.card(id),x=earE(c.u),z=x&&x.p[+/p(\d+)$/.exec(id)[1]],t=c.alts[0];await en(`${H.new_?'Next one':'Here\'s your first one'}. ${c.e}`);H.new_=1;await fr(t);if(z){await mix_(z[1]);if(z[0].length>1){for(const[a,b]of z[0]){await fr(a,{slow:1});await en(b)}/* build it from the end, so the tune stays right */const n=z[0].length;if(n>2){await en('Say these after me.');for(let k=n-1;k>0;k--){const b=z[0].slice(k).map(y=>y[0]).join(' ').replace(/' /g,"'");await fr(b);H.st('you');await gapT(b)}}}}else if(c.note)await en(c.note.replace(/"/g,''));
 await en('The whole thing.');await fr(t,{slow:1});await fr(t);await learn_({id,alts:c.alts,e:c.e,parts:z&&z[0]})}
async function learn_(o){await en('Now you.');const r=await hear_({t:o.alts[0],alts:o.alts,copy:1});if(r.cmd==='stop')throw(H.bye=1,STOP);if(!r.rep){const j=r.none?null:earJudge(r.L,o.alts);if(j&&(j.v==='perfect'||j.v==='ok'))await yes_();else{const w=j&&j.v==='close'&&reasonSay(j);if(w)await mix_(w);else await en(r.none?'I didn\'t hear you.':'Nearly. Listen again.');await fr(o.alts[0],{slow:1});await en('Once more.');const q=await hear_({t:o.alts[0],alts:o.alts,copy:1});if(!q.none&&!q.rep&&/perfect|ok/.test(earJudge(q.L,o.alts).v))await yes_();else if(!q.rep)await en('We\'ll come back to it.')}}else await fr(o.alts[0])}
async function meetWord(id){const c=C.card(id),x=earE(c.u),k=c.u+c.g;if(!H.grp.has(k)){H.grp.add(k);if(x&&x.w[c.g]&&!ST.a[c.u+c.g+'t']){ST.a[c.u+c.g+'t']=[1,0,0,day(),1];await mix_(x.w[c.g])}}await en(`New word. ${up1(c.w.e)}.`);await fr(c.w.t);await fr(c.w.t,{slow:1});await learn_({id,alts:[c.w.t],e:c.w.e});H.met.add(id);const nf=earSent(c,1);if(nf){ST.a[fKey(nf.f)]=[1,0,0,day(),1];await en('Here\'s one you can put it in. '+nf.e);await fr(nf.alts[0],{slow:1});await fr(nf.alts[0]);await learn_(nf);return}const s=earSent(c);if(s&&norm_(s.alts[0])!==norm_(c.w.t)){await en('Now put it to work.');await turn_({id,alts:s.alts,e:s.e,ask:()=>en(s.e),echo:1})}}
const norm_=t=>clean(t);
// the order things are met in a place: a line, a couple of words that go with it, a rule once there's something to hang it on
function earOrder(i){const z=C.ids(i),W=z.w.slice(),n=Math.ceil(W.length/z.p.length),o=[];z.p.forEach((p,k)=>{o.push(p);if(k===1)o.push(i+'h0');if(k===4)unit(i).h.slice(1).forEach((_,q)=>o.push(i+'h'+(q+1)));if(k)o.push(...W.splice(0,k===z.p.length-1?99:n))});return o}
// solid: every line right on their own three times over growing gaps today (or cold, another day), and the conversation held up
const solid=i=>!!(ST.u[i]||{}).vq&&earIds(i).every(id=>coldOK(id)||(H.S[id]||{}).st>=3||(a=>a&&a[3]===day()&&a[4]>4)(ST.a[id]));
const nextNew=()=>{let open=0;for(let i=earCur();i&&i<=P.units.length;i++){if(!earOpen(i))continue;const n=earOrder(i).find(id=>/h\d+$/.test(id)&&!C.card(id)?!ST.a[id]:!met(id));if(n)return[i,n];if(!solid(i)||++open>5)return null}return null};
const sexOf=n=>n==='Tom'?'m':(CAST[(DW[P.code]||{})[n]]||{}).f?'f':'';
async function playTalk(i){const u=unit(i),main=(CAST[PL(i).who]||{}).f?'f':'m';for(const[w,t]of u.d){await fr(t,{sex:w==='Tom'?(main==='m'?'f':'m'):sexOf(w)||main});await hw(250)}}
// ---- signposts, in English: with no screen to look at, they always know which section, which part and what to do
const many=(n,w)=>`${n} ${w}${n===1?'':'s'}`,toMeet=i=>{const L=earIds(i).filter(id=>!met(id)),p=L.filter(id=>C.ids(i).p.includes(id)).length,w=L.length-p;return[p&&many(p,'phrase'),w&&many(w,'word')].filter(Boolean).join(' and ')};
const doneRule=()=>H.slow?'Every time I ask you for one, say it out loud, then say the word done, so I can check it and we can move on.':'Every time I ask you for one, say it out loud. When you go quiet, I\'ll check it and we\'ll move on.';
async function walkIn(i){const x=earE(i),u=unit(i),was=H.cur!==i&&H.cur&&!H.pass.includes(H.cur)&&!(bits(H.cur)&1)?H.cur:0,N=toMeet(i);
 if(was)await en(`${unit(was).n}, complete for today. You got every line on your own. I'll check it from memory another day, and that locks it in.`);
 await en(`${was||H.pass.length||i>1?'Next section':'Your first section'}. Number ${i} of ${P.units.length}. ${u.n}.`);if(x)await mix_(x.i);
 await en(H.plan<2?`Here's how this section works. ${N?up1(N)+' to learn. ':''}First you'll hear a conversation. Then I teach you the lines one at a time, with a few quick rules. After that it's a long run of speaking practice, until you can say all of it without help. Then you have the conversation yourself.`:`${N?up1(N)+' to learn. ':''}Same as always. Listen, learn the lines, plenty of practice, then the conversation.`);H.plan++;await en(doneRule());
 ST.a[i+'i0']=[1,0,0,day(),1];await en('Part one, the conversation. Just listen. You won\'t catch it all, and that\'s fine.');await playTalk(i);await en(`So, ${u.g[0].charAt(0).toLowerCase()+u.g[0].slice(1)} ${up1(u.g[1])}. Part two, learning the lines.`)}
// ---- the conversation: practice the first time, then the check
const NOH=q=>q.a[0].filter(t=>!/\{\*\}/.test(t))[0]||q.a[0][0];
async function earTalk(i,exam){const u=unit(i),sx=(CAST[PL(i).who]||{}).f?'f':'m',Q=u.t.q.map(q=>({q,r:0})),was=H.sex;let clean_=0,n=0,bad=0;H.chat=i;
 await en(exam?`You've said every line and every word of ${u.n} from memory. So here's the last step for this section, the real conversation, with no help first. ${u.t.at}. ${WHOc(i)} starts.`:`Now put it together in a conversation. You'll hear them speak, I'll tell you what to say back, and you say it in French. ${u.t.at}. ${WHOc(i)} starts.`);
 for(let k=0;k<Q.length;k++){const{q,r}=Q[k],b=q.b[rnd(q.b.length)];if(!q.a){await fr(b[0],{sex:sx});continue}const m=C.model(NOH(q),Math.max(i,upto())).replace('…','Alex');let sl=0;
  const g=await turn_({id:'',alts:[m],e:`They said: ${b[1]} ${q.ask}.`,ask:async()=>{await fr(b[0],{sex:sx,slow:sl});await en(q.ask+'.')},slow:async()=>{sl=1;await fr(b[0],{sex:sx,slow:1})},mute:1,cold:exam,
   judge:L=>{let z=null;for(const s of L){const t=C.talk(sayNum(s),q);if(!z||t.s>z.s)z={...t,said:s}}const v=z.v==='yes'?'ok':z.v==='near'?'close':'no';return{v,best:m,d:v==='close'?C.judge(z.said,[m]).d:[],said:z.said}}});
  if(g===0){H.chat=0;return 0}if(!r){n++;if(g===3)clean_++}if(g<3&&exam&&r<2)Q.push({q,r:r+1});else if(g<3&&exam)bad++;if(g>1&&q.r)await fr(q.r[0],{sex:sx})}
 H.chat=0;const pass=exam&&!bad&&clean_>=Math.ceil(n*.65);H.sex=was;
 if(!exam){if(clean_>=Math.ceil(n*.65)&&earIds(i).every(met))(ST.u[i]=ST.u[i]||{s:0}).vq=1;save();await en(clean_===n?'You held a whole conversation, start to finish.':`${clean_} of ${n} on your own. That\'s a real conversation.`);return clean_}
 if(pass){const x=ST.u[i]=ST.u[i]||{s:0};x.vp=day();H.pass.push(i);save();await en(`${u.n}, complete. That\'s section ${i} of ${P.units.length}, all from memory. Next time you open the app on screen, it\'ll show you how it all looks, check it stuck, and light the place up.`)}else{(ST.u[i]=ST.u[i]||{s:0}).vx=day();save();await en(`Not quite there yet. ${clean_} of ${n} on your own. ${u.n} stays open, and we\'ll run it again next time.`)}return pass}
const ready=i=>earOpen(i)&&earIds(i).every(coldOK)&&(ST.u[i]||{}).vx!==day();

// ---- the run: always the most useful thing next
async function earRun(m0){const min=m0||240,end=H.t0+min*60e3,left=()=>end-hclk(),frac=()=>1-left()/(min*60e3),S=H.S,lim=()=>{const t=m0?min:Math.max(30,(hclk()-H.t0)/6e4+5);return Math.max(4,Math.round(Math.min(t,30)*.5+Math.max(0,t-30)*.3))};let lap=H.t0,lapN=0;H.cur=earCur()||curU();
 const cold=[];for(let i=1;i<=P.units.length;i++)if(earOpen(i))earIds(i).forEach(id=>{if(isCold(id)&&!coldOK(id))cold.push(id)});
 // words they know well anywhere, just before they'd forget them
 const old=due().filter(id=>id[0]!=='K'&&!cold.includes(id)&&isCold(id)).slice(0,Math.ceil(min*.5));let nCold=0,nAll=0,last='',nM=0;
 const later=(id,st)=>{S[id]={st,at:hclk()+GAPS[Math.min(st,GAPS.length-1)]*1e3}};
 const did=(id,g,wasCold)=>{if(!g){markA(id);return save()}if(!H.graded.has(id)){H.graded.add(id);score(id,g)}if(g<3)slipped(id,'word');
   if(wasCold){if(g===3){markA(id,2);H.cold++;later(id,3)}else{markA(id,1);later(id,0)}}else{markA(id,g===1&&coldOK(id)?1:0);const s=S[id]||{st:0};later(id,g===3?s.st+1:g===2?s.st:0)}save()};
 const ask=async(id,how,wasCold)=>{last=id;const q=mkQ(id,how);q.cold=wasCold;let L=null;if(q.w){const j0=q.judge;q.judge=l=>{L=l;return earJudge(l,q.alts)}}const g=await turn_(q);/* the sentence slipped but the word itself was right */did(id,g===1&&L&&hasW(L,q.w)&&!wasCold?2:g,wasCold)};
 await hello();
 while(left()>45e3){await gate();if(H.rep&&H.repAt&&hclk()-H.repAt>H.repW){H.rep=0;H.net=0;H.repAt=0;H.repW=Math.min(6e5,H.repW*2);H.mute=Math.min(H.mute,3)}
  if(hclk()-lap>25*6e4&&left()>8*6e4){/* one session done. Look back, breathe, roll into the next */const N=H.fresh.slice(lapN).filter(id=>C.card(id));lap=hclk();lapN=H.fresh.length;await en(`That's another session done. ${H.ok} right on your own so far. You're on section ${H.cur}, ${unit(H.cur).n}.${toMeet(H.cur)?` Still to learn, ${toMeet(H.cur)}.`:''}`);if(N.length){await en('Quick look back at the new ones.');for(const id of shuf(N).slice(0,6))await ask(id,'',0)}await en('Take a breather. Twenty seconds, then we go again.');await hw(2e4);await fr('On y va !');continue}
  const now=hclk(),dueS=Object.entries(S).filter(([id,s])=>s.at<=now&&id!==last&&s.st<GAPS.length).sort((a,b)=>a[1].st-b[1].st||a[1].at-b[1].at)[0],learning=Object.values(S).filter(s=>s.st<2).length;
  const ex=P.units.map((_,j)=>j+1).find(i=>ready(i));
  if(ex&&!H.rep&&left()>150e3){const won=await earTalk(ex,1),c0=earCur();if(won&&c0&&ST.a[c0+'i0']&&!ready(c0)){const N=toMeet(c0);await en(`Next section. Number ${c0} of ${P.units.length}. ${unit(c0).n}. You've already made a start. ${N?`Still to learn, ${N}. Then plenty of practice.`:'You\'ve met all of it, so now it\'s practice.'} ${doneRule()}`)}H.cur=c0||H.cur;continue}
  if(dueS&&(dueS[1].st<3||!cold.length||now-dueS[1].at>6e4)){const[id,s]=dueS;if(s.st>=2&&H.how%4===3&&C.card(id).alts&&!H.rep){await earMean(id);nM++;H.how++;last=id;later(id,s.st+1);continue}await ask(id,s.st%2===1?'cue':'',0);continue}
  // cold ones early, while they're fresh, with something new between every few
  if(cold.length&&!H.rep&&(nCold%5<4||learning>3||H.news>=lim()||frac()>.8)){nCold++;if(nCold===1)await en(`First part, a memory check. ${many(cold.length,'thing')} you've met before, with no warm up. ${H.news<lim()&&toMeet(H.cur)?'I\'ll mix in some new ones as we go.':'These are the ones that count.'}`);nAll=cold.length;await ask(cold.shift(),'',1);if(!cold.length&&nAll>2)await en(`That's the memory check done. ${H.cold} of ${nAll} straight from memory.`);continue}
  if(cold.length)nCold++;
  const nn=H.news<lim()&&learning<4&&frac()<.82?nextNew():null;
  if(nn){const[i,id]=nn,c=C.card(id);if(!ST.a[i+'i0']&&!(bits(i)&1)){await walkIn(i)}H.cur=i;if(!c){const k=+/h(\d+)$/.exec(id)[1],x=earE(i);ST.a[id]=[1,0,0,day(),1];await en('Quick one on how it works.');await mix_(x?x.h[k]:'');save();continue}
   H.news++;H.fresh.push(id);markA(id);if(c.alts)await meetPhrase(id);else await meetWord(id);if(!ST.c[id]){score(id,2);H.graded.add(id)}H.met.add(id);last=id;later(id,0);save();
   const A=earIds(i),k=A.filter(met).length,N=toMeet(i);if(k===A.length)await en(`That's everything new in ${unit(i).n}. Part three, practice. I'll mix it all up and keep going until you can say each one on your own.`);else if(A.length>8&&k===Math.ceil(A.length/2))await en(`Halfway through the new ones in ${unit(i).n}. ${up1(N)} to go.`);continue}
  // every line met: put it in a conversation, then hear the first one again and understand it
  const pr=[H.cur,H.cur-1].find(i=>i>0&&earOpen(i)&&!(ST.u[i]||{}).vq&&(!H.prac.has(i)||now-H.prac.get(i)>48e4&&earIds(i).every(met))&&C.ids(i).p.every(met)&&left()>200e3);if(pr&&!H.rep){H.prac.set(pr,now);await earTalk(pr,0);continue}
  if(old.length){const id=old.shift();await ask(id,'',coldOK(id)?0:1);continue}
  // nothing due: whatever is next in line, or more of what they know
  const soon=Object.entries(S).filter(([id,s])=>s.st<GAPS.length&&id!==last).sort((a,b)=>a[1].at-b[1].at)[0];if(soon&&(soon[1].at-now<2e4||H.idle++%2===0)){await ask(soon[0],soon[1].st%2===1?'cue':'',0);continue}
  const K=[...new Set([...H.fresh,...P.units.flatMap((_,j)=>j<H.cur?earIds(j+1):[]).filter(met)])].filter(id=>id!==last);if(!K.length){await en('That\'s everything for now.');break}const id=K[rnd(K.length)];last=id;if(H.idle++%3===2&&C.card(id).alts&&!H.rep)await earMean(id);else{const q=mkQ(id,H.idle%2?'cue':''),g=await turn_(q);if(g===1){if(coldOK(id))markA(id,1);later(id,0)}else if(g)markA(id);save()}}
}
async function hello(){const n=G.ear||0,u=unit(H.cur),K=earIds(H.cur).filter(coldOK).length;if(!n){await fr('Bonjour !');await en('I\'ll be your French teacher. You won\'t need the screen. I\'ll ask, you\'ll hear a tone, then you say it out loud. Don\'t worry about being puffed.');if(H.slow)await en('Take as long as you like to find the words. When you\'ve finished, say done.');await en('Three things you can say to me any time.');await fr('Répète.');await en('That\'s for hearing it again.');await fr('Je ne sais pas.');await en('That\'s I don\'t know, and I\'ll help. And stop, when you want to finish.')}
 else{await fr(new Date().getHours()<18?'Bonjour !':'Bonsoir !');if(ST.a[H.cur+'i0']||bits(H.cur)&1){const N=toMeet(H.cur);await en(`You're on section ${H.cur} of ${P.units.length}, ${u.n}. ${K?`${K} of ${earIds(H.cur).length} locked in so far. `:''}${N?`Still to learn, ${N}.`:'You\'ve met all of it, so today is about saying it from memory.'}`)}else await en('Good to have you back.');if(n<4)await en(`${n<4?'Remember, [Répète] to hear it again, [Je ne sais pas] if you\'re stuck, and stop to finish.':''}`.replace(/\[[^\]]*\]/g,'§').split('§')[0]);if(n<4){await fr('Répète.');await en('to hear it again.');await fr('Je ne sais pas.');await en('if you\'re stuck. And stop, to finish.')}if(H.slow&&(ST.a[H.cur+'i0']||bits(H.cur)&1))await en('Take your time, and say done after each answer.')}G.ear=n+1;saveG()}
async function byeBye(){H.st('say');const N=H.fresh.filter(id=>C.card(id));if(!H.bye&&!H.rep&&N.length){await en('Last lap. Today\'s new ones, once more each.');for(const id of shuf(N).slice(0,5)){const q=mkQ(id,'');const g=await turn_(q);if(g)markA(id);save()}}
 const i=earCur(),K=i?earIds(i):[],k=K.filter(coldOK).length;await en(`${H.ok} right on your own${N.length?`, and ${N.length} new thing${N.length>1?'s':''}`:''}.${H.pass.length?` You passed ${H.pass.map(z=>unit(z).n).join(' and ')}.`:i&&k?` ${k} of ${K.length} locked in for ${unit(i).n}.`:''}${N.length?' Sleep on the new ones. Next time I\'ll ask you cold, and that\'s what counts.':''}`);await fr('Bravo. À bientôt !')}

// ---- the screen: black, one word, one button you have to hold, so a pocket can't press it
function earUI(min){stageOff();$('ui').innerHTML=`<div class="ear" id="ear" data-s="say"><p class="et" id="et"></p><div class="ew"><i></i></div><h1 id="es" aria-live="off">Listen</h1><p class="ec" id="ec"></p><button type="button" class="eh" id="eh" aria-label="Hold to pause"><b>Hold to pause</b></button><div class="ep" id="ep" hidden>${btn('er','Carry on')}${btn('ef','Finish','g')}</div></div>`;
 const b=$('eh');let tm=0;const dn=e=>{e.preventDefault();b.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>{vib(20);if(H&&!H.p){H.pause();speak('Paused.',{loc:'en-AU'})}},1500)},up=()=>{b.classList.remove('on');clearTimeout(tm)};b.addEventListener('pointerdown',dn);['pointerup','pointercancel','pointerleave'].forEach(k=>b.addEventListener(k,up));b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')H&&H.pause()});
 $('ear').addEventListener('click',e=>{if(H&&H.onTap&&!e.target.closest('button'))H.onTap()});KEYFN=k=>{if(k==='er'&&H)H.go();if(k==='ef'&&H){H.bye=1;H.dead=1;H.go()}}}
const ESAY={say:'Listen',you:'Wait for it',open:'Your turn',got:'Got you',tap:'Tap, then speak',p:'Paused'};
// waiting for "done" is on until they're through the first part, unless they choose
const earSlow=()=>G.set.ed==null?doneU().length<P.stages[1][1]:!!G.set.ed,EMIN=()=>G.set.em==null?20:G.set.em;
async function earGo(min,rep){const id=++RUN;hush();SS={t:'Out loud',id,f:0};NOW={k:'ear'};H={id,t0:0,sim:0,S:{},n:0,ok:0,news:0,how:0,idle:0,cold:0,slow:earSlow()?1:0,plan:0,mute:0,net:0,repW:9e4,rep:rep?1:0,tap:0,heard:G.heard?1:0,p:0,cur:earCur()||curU(),sex:'m',met:new Set(),grp:new Set(),graded:new Set(),prac:new Map(),fresh:[],pass:[],log:TEST?[]:null};
 const me=H;H.st=(s,sh)=>{const e=$('ear');if(!e||H!==me)return;e.dataset.s=s;$('es').textContent=ESAY[s]||'';if(sh!=null)$('ec').textContent=sh};H.pause=()=>{if(me.p||me.dead)return;me.p=1;hush();try{REC&&REC.abort()}catch(e){}me.st('p','');const e=$('ep');if(e){e.hidden=false;$('eh').hidden=true}};H.go=()=>{me.p=0;const e=$('ep');if(e){e.hidden=true;$('eh').hidden=false}me.onTap&&me.onTap();me.wake&&me.wake()};
 let lock=null;const hold=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>{if(H===me)lock=l;else l.release()},()=>{})}catch(e){}};const vis=()=>{if(H!==me)return;if(document.hidden){me.away=!me.p;me.pause()}else{hold();if(me.away){me.away=0;setTimeout(()=>H===me&&!me.dead&&me.go(),500)}}};
 earUI(min);hold();document.addEventListener('visibilitychange',vis);H.t0=hclk();const tick_=setInterval(()=>{const e=$('et');if(e)e.textContent=`${Math.max(0,Math.floor((Date.now()-me.t0)/6e4))}${min?` of ${min}`:''} min`},1e3);
 let err=null;try{await earRun(min);await byeBye()}catch(e){if(e!==STOP){err=e;console.error(e)}else if(H===me&&RUN===id&&me.bye&&!me.dead)try{await byeBye()}catch(z){}}
 clearInterval(tick_);document.removeEventListener('visibilitychange',vis);try{lock&&lock.release()}catch(e){}try{AC&&AC.state==='suspended'&&AC.resume()}catch(e){}H=null;if(TEST)window.__run=me;save();tick();if(id!==RUN)return;RUN++;SS=null;NOW=null;if(err&&TEST)throw err;earEnd(me)}
function earEnd(h){const N=h.fresh.filter(id=>C.card(id)).map(C.card),v=vrecN(),i=earCur(),K=i?earIds(i):[];page(`<p class="soft sm">Hands-free</p><h1>${h.pass.length?`You passed ${esc(unit(h.pass[0]).n)}`:h.n?`${h.ok} of ${h.n} on your own`:'Good listening'}</h1><p class="soft">${h.pass.length?'Every line, every word and the conversation, from memory. One look at it on screen and the place is lit.':N.length?'The new ones get asked cold next time. That\'s when they count.':'Nothing new today, just what you know getting stronger.'}</p>${i?earBar(i):''}${N.length?`<h2>New today</h2>${wordList(N.map(asQ))}`:''}${v?btn('vrec','See it in writing '+ic('go')):''}${btn('v:path','Done',v?'g':'')}`,null,{t:''})}
const earBar=i=>{const K=earIds(i),k=K.filter(coldOK).length,m=K.filter(met).length;return`<div class="eb"><b>${esc(unit(i).n)}</b><span>${k} of ${K.length} known by heart</span><div role="img" aria-label="${k} of ${K.length}"><i style="width:${100*m/K.length}%"></i><i style="width:${100*k/K.length}%"></i></div></div>`};
// before setting off
function earStart(){const id=++RUN;SS=null;hush();getEar(P.code);const i=earCur(),min=EMIN(),can=canHear();page(`<h1>French in your ears</h1><p class="soft">For runs, walks and drives. I teach, you answer out loud. Nothing to look at.</p>${i?earBar(i)+'<p class="soft sm">It counts once you say it from memory on another day. Know it all and hold the conversation, and the place is passed.</p>':''}<div class="setr"><b>How long?</b><div class="chips">${[10,20,30,0].map(n=>`<button class="chip" type="button" data-k="em:${n}" aria-pressed="${n===min}">${n?n+' min':'Till I stop'}</button>`).join('')}</div></div>${can?`<div class="setr"><b>Time to think</b><p class="soft sm">The microphone waits while you find the words.</p><div class="chips">${[[1,'Till I say "done"'],[0,'Till I go quiet']].map(([v,n])=>`<button class="chip" type="button" data-k="ed:${v}" aria-pressed="${!!v===earSlow()}">${n}</button>`).join('')}</div></div>`:''}${can?btn('eg','Say "bonjour" to start'):`<p class="note">This phone can't check your voice here, so you'd say each one in a gap and hear it after. Good practice, but it can't pass a place.</p>${btn('ex','Start')}`}<p class="hint" id="say" hidden></p>${/Version\/27\.[0-3]\b/.test(navigator.userAgent)?'<p class="note">Your version of iOS has a fault that can make the microphone stop hearing after a while. If it does, I switch to listen and repeat. A phone update should fix it.</p>':''}<ul class="el"><li>Keep this screen open and silent mode off. Locking the phone turns the microphone off.</li><li>Say <b lang="fr">répète</b> to hear it again, <b lang="fr">je ne sais pas</b> for help, <b>stop</b> to finish.</li><li>Keep it low enough to hear traffic.</li></ul>`,async(k,b)=>{if(k.startsWith('em:')){G.set.em=+k.slice(3);saveG();$$('.chip',b.parentNode).forEach(z=>z.setAttribute('aria-pressed',z===b));return}
  if(k.startsWith('ed:')){G.set.ed=+k.slice(3);saveG();$$('.chip',b.parentNode).forEach(z=>z.setAttribute('aria-pressed',z===b));return}
  const go=async rep=>{const x=await getEar(P.code);if(id!==RUN)return;if(!x){say_('That didn\'t load. Check your connection and try again.');b.disabled=false;return}earGo(EMIN(),rep)};
  if(k==='ex'){hush();return go(1)}if(k!=='eg')return;b.disabled=true;if(TEST)return go(0);say_('One sec…');/* the first listen comes straight from this tap, so the phone asks for the microphone now and not halfway down the road */
  await speak('Say bonjour.',{loc:'en-AU'});if(id!==RUN)return;const r=await earMic({open:()=>say_('Say "bonjour"'),text:t=>say_(esc(t))});if(id!==RUN)return;if(r.got){if(!G.heard){G.heard=1;saveG()}return go(0)}b.disabled=false;say_((/not-allowed|service|audio-capture/.test(r.err||'')?'The microphone is blocked. Allow it for this app in your phone\'s settings, or carry on without checking.':'I didn\'t hear that. Check silent mode is off, then tap and try again.')+lnk('ex','Start without checking'))},{t:'',back:'quit'});const say_=h=>{const s=$('say');if(s){s.hidden=!h;s.innerHTML=h}}}
OPEN.walk=()=>earOn()?earStart():walk();

// ---------- back on screen: see what they learnt by ear, and check it before anything new ----------
const vPlace=()=>P.units.map((_,j)=>j+1).find(i=>(ST.u[i]||{}).vp&&(bits(i)&15)!==15);
const vPend=()=>Object.keys(ST.a).filter(id=>ST.a[id][2]===1&&C.card(id)).sort((a,b)=>ST.a[a][3]-ST.a[b][3]);
const vrecN=()=>earOn()?vPlace()?earIds(vPlace()).length:vPend().length:0;
EX.look=(x,next)=>{les(`<p class="soft sm">You've said all of these</p><h2 class="rl2">This is how they look</h2><p class="soft">Tap one to hear it again.</p>${wordList(x.L.map(asQ))}${btn('n','I\'ve had a look '+ic('go'))}`,k=>k==='n'&&next(0),'in')};
OPEN.vrec=()=>{const i=vPlace(),ids=i?earIds(i):vPend().slice(0,14);if(!ids.length)return home();const L=ids.map(C.card),ph_=L.filter(c=>c.alts),wd=L.filter(c=>!c.alts),was={},q=[];ids.forEach(id=>was[id]=(ST.c[id]||[])[5]|0);
 for(let k=0;k<L.length;k+=i?9:7)q.push({k:'look',L:L.slice(k,k+(i?9:7)),at:L[k].u});
 shuf(ph_).forEach((card,k)=>{const n=C.tiles(card.alts[0]).length;q.push(k%3===0&&n>2&&n<10?{k:'throw',card}:k%3===1?{k:'hear',card}:{k:'say',card})});
 if(wd.length){const r=recapOf(wd,wd.length,i?unit(i).n:'your run',1);if(r)q.push({...r,nw:1,at:wd[0].u});else shuf(wd).forEach(card=>{const s=sent(card,Math.max(card.u,upto()));q.push({k:'say',card:{id:card.id,u:card.u},alts:s.alts,e:s.e})})}
 run(q,{t:'What you learnt out loud',u:i||L[0].u,end(s){const bad=ids.filter(id=>((ST.c[id]||[])[5]|0)>was[id]||s.miss.some(m=>m.card&&m.card.id===id)),ok=i&&bad.length<=Math.floor(ids.length*.2);ids.forEach(id=>markA(id,bad.includes(id)?1:0,1));
  if(i){const u=ST.u[i];if(ok){[1,2,4].forEach(b=>setBit(i,b));u.t=(u.t||0)+1;u.v=Math.max(1,u.v||0);u.nx=day()+2;setBit(i,8)}else{u.vp=0;u.vx=day()}}
  save();tick();SS=null;NOW=null;RUN++;lvCheck(()=>{const B=bad.map(C.card).map(asQ);clearProps();if(ok)snd('light');page(`<p class="soft sm">${i?'Learnt out loud':'From your run'}</p><h1>${ok?`${esc(unit(i).n)} is done`:bad.length?`${ids.length-bad.length} of ${ids.length} stuck`:'It all stuck'}</h1><p class="soft">${ok?`${bad.length?'Nearly all of it stuck, and the rest comes back tomorrow.':'All of it stuck.'} You can move on.`:i?'Close. These slipped, so they come up first on your next run. Then the place is yours.':bad.length?'You got these in the end. They come round again on your next run.':'What you said out loud, you can read and pick out too.'}</p>${B.length?wordList(B.slice(0,8)):''}${ok?btn('v:map','Light it up '+ic('go'))+lnk('step:'+i+'.32','Write a few of them down first','c'):btn('v:path','Done '+ic('go'))}${ok?'':lnk('walk','Go again out loud','c')}`,null,{t:''})})}})};
