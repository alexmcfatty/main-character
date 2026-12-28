// ---------- friends at the show: their stalls, and a table your group fills together ----------
// Everything here comes from other people's phones, so every value is checked before it's drawn
const VISIT=window.HAVEN_VISIT||null,FR_SH=['Village Show','District Show','State Show','Royal Show'],FR_ORD=['','First','Second','Third','Commended'];
const FR_int=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||0)),FR_tag=t=>String(t||'A friend').slice(0,24);
const FR_hv=h=>{h=h&&typeof h==='object'?h:{};const e=(Array.isArray(h.e)?h.e:[]).filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&Object.prototype.hasOwnProperty.call(GAMES,x[0])).slice(0,3).map(x=>[x[0],FR_int(x[1],0,100),FR_int(x[2]||4,1,4),x[3]&&typeof x[3]==='object'?x[3]:{},...(x[4]==null?[]:[FR_int(x[4],0,4)])]);
 return{w:/^\d{4}-\d\d-\d\d$/.test(h.w)?h.w:'',t:FR_int(h.t,0,3),r:[0,1,2,3,4].map(i=>FR_int((Array.isArray(h.r)?h.r:[])[i],0,999)),e,town:FR_int(h.town,0,28)}};
// demo friends, so the page can be looked at without an account
const FR_fake=()=>{const w=typeof SHW_week==='function'?SHW_week():'2026-12-28',a=n=>{try{return GAMES[n]&&GAMES[n].sample?GAMES[n].sample(n.length):{}}catch(e){return{}}};return{me:'me',f:[{uid:'f1',tag:'Tilly',lv:14,hv:{w,t:1,r:[2,9,7,4,3],town:9,e:[['cake',88,1,a('cake'),4],['flowers',79,2,a('flowers'),3],['fruit',71,3,a('fruit'),2]]}},{uid:'f2',tag:'Marnie',lv:8,hv:{w,t:0,r:[0,2,3,5,4],town:2,e:[['groom',74,2,a('groom')],['fruit',69,3,a('fruit'),1]]}}],g:[{k:'g1',n:'Early Birds',m:['me','f1','f2']}]}};
const FR_data=()=>{const d=DEMO?FR_fake():get('mc.hvf')||{};return{me:String(d.me||''),f:(Array.isArray(d.f)?d.f:[]).slice(0,40).map(p=>({uid:String(p.uid),tag:FR_tag(p.tag),hv:FR_hv(p.hv)})).filter(p=>p.hv.e.length||p.hv.r.some(Boolean)),g:(Array.isArray(d.g)?d.g:[]).slice(0,8)}};
const FR_mine=()=>FR_hv(S.card||(typeof SHW_card==='function'?SHW_card():{}));
// ---- the table your group fills: everyone's best from the same week, never one person against another
const FR_PAY=[0,12,8,5];
function FR_won(){const t=S.show&&S.show.team;return t&&typeof t==='object'?Object.values(t).reduce((a,p)=>a+(FR_PAY[p|0]||0),0):0}
function FR_teams(){const D=FR_data(),me=FR_mine();if(!me.w)return[];const F=new Map(D.f.map(p=>[p.uid,p]));let ch=0;
 const L=D.g.map(g=>{const M=(Array.isArray(g.m)?g.m:[]).map(String),who=[{uid:D.me,tag:'You',hv:me},...M.filter(u=>u!==D.me&&F.has(u)).map(u=>F.get(u))].filter(p=>p.hv.w===me.w&&p.hv.e.length),E=who.flatMap(p=>p.hv.e.map(e=>({tag:p.tag,e}))).sort((a,b)=>b.e[1]-a.e[1]).slice(0,6);
  const ok=who.length>1&&E.length>3,avg=E.length?E.reduce((a,x)=>a+x.e[1],0)/E.length:0,place=ok?avg>=80?1:avg>=66?2:3:0,k=me.w+'|'+String(g.k).slice(0,40);
  if(place){S.show=S.show||{};const t=S.show.team=S.show.team||{};if(!t[k]||place<t[k]){t[k]=place;ch=1}}return{n:String(g.n||'Your group').slice(0,40),who,E,place,size:M.length}});
 if(ch&&!VISIT){save();head()}return L}
// ---- pictures
const FR_view=(e,s)=>{let h='';try{h=GAMES[e[0]].view(e[3],{size:s})}catch(x){}h=`<span class="fr-e" style="width:${s}px;height:${s}px">${h}</span>`;return typeof SHW_onst==='function'&&e[4]!=null?`<span style="width:${s}px;height:${s}px;display:block">${SHW_onst(e[0],e[4],h)}</span>`:h};
const FR_rib=(p,s)=>typeof SHW_ribbon==='function'?SHW_ribbon(p,s):'';
const FR_tbl=(E,s)=>`<div class="fr-tb"><div class="fr-row">${E.map(x=>{const e=x.e||x;return`<figure>${FR_view(e,s)}<span class="fr-rb" style="top:${s-58}px">${FR_rib(e[2],34)}</span><figcaption>${x.tag?esc(x.tag):GAMES[e[0]].n}</figcaption></figure>`}).join('')}</div></div>`;
const FR_cnt=r=>{const n=r.reduce((a,b)=>a+b,0);return n?`${n} ribbon${n>1?'s':''}`:'First show coming up'};
const FR_stall=p=>`<div class="fr-st">${p.hv.e.length?FR_tbl(p.hv.e,92):'<p class="soft">Nothing on the table yet this time.</p>'}</div>
 <div class="fr-tot">${['b',1,2,3,4].map((k,i)=>p.hv.r[i]&&(i<4||p.hv.r.slice(0,4).filter(Boolean).length<4)?`<span>${FR_rib(k,40)}<b>${p.hv.r[i]}</b><small>${i?FR_ORD[i]:'Best in Show'}</small></span>`:'').join('')}</div>${p.hv.town?`<p class="soft">${esc(p.tag)} has brought ${p.hv.town} of 28 things back to the bay.</p>`:''}`;
// ---- the page: tables first, then each friend
function FR_open(){AT='stalls';cur('show');const D=FR_data(),T_=FR_teams();
 sheet(`<div class="hd"><div><h2>Friends' stalls</h2><p class="soft">${D.f.length?'Have a wander. Everyone\'s table is from their last show.':'Friends with a table at the show turn up here.'}</p></div><button type="button" class="x" data-k="show" aria-label="Back to the show">×</button></div>`
 +T_.filter(t=>t.size>1).map(t=>`<section class="fr-c"><div class="fr-h"><div><h3>${esc(t.n)}</h3><p class="soft">${t.place?['','Blue ribbon table. That took all of you.','A red ribbon for the table. So close to blue.','A white ribbon for the table. A few more good ones and it climbs.'][t.place]:t.who.length<2?'You\'re first here. The table is judged once someone joins you.':'One more entry and the table gets judged.'}</p></div>${t.place?FR_rib(t.place,58):''}</div>${t.E.length?FR_tbl(t.E,74):''}</section>`).join('')
 +D.f.map(p=>`<button type="button" class="fr-c fr-b" data-k="stall:${esc(p.uid)}"><span class="fr-h"><span><h3>${esc(p.tag)}</h3><span class="soft">${FR_SH[p.hv.t]}, ${FR_cnt(p.hv.r).toLowerCase()}</span></span></span>${p.hv.e.length?`<span class="fr-mini">${p.hv.e.map(e=>FR_view(e,72)).join('')}</span>`:''}</button>`).join('')
 +(D.f.length?'':'<p class="soft">Follow someone or join a group in Social. Once they\'ve been to a show in the women\'s version, you can visit their table and enter one together.</p>'),1)}
function FR_visit(p,back){sheet(`<div class="hd"><div><h2>${esc(p.tag)}'s stall</h2><p class="soft">${FR_SH[p.hv.t]}, ${FR_cnt(p.hv.r).toLowerCase()}</p></div><button type="button" class="x" data-k="${back}" aria-label="Close">×</button></div>`+FR_stall(p),1)}
HOOK.stalls=()=>FR_open();HOOK.stall=u=>{const p=FR_data().f.find(x=>x.uid===u);if(p){AT='stall';FR_visit(p,'stalls')}};
HOOK.leave=()=>{try{parent.siegeVisitEnd()}catch(e){}};
