// jsc test.js -- fr es …  : pretend learners go through every line of a course
load('engine.js');
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
for(const code of arguments){const P=JSON.parse(read('packs/'+code+'.json')),C=Course(P);const bad={},ct={};const no=(k,m)=>{(bad[k]=bad[k]||[]).push(m)},n=k=>ct[k]=(ct[k]||0)+1;
 // 1 every answer the course calls right is marked right; accents and capitals don't matter much; other phrases are refused
 const all=P.units.flatMap(u=>u.p.map(p=>p[0]));
 all.forEach((alts,i)=>{alts.forEach(t=>{n('phrases');const j=C.judge(t,alts);if(j.v!=='perfect')no('phrase not perfect',t);const k=C.judge(fold(t.toUpperCase()),alts);if(k.v!=='perfect'&&k.v!=='ok')no('no accents refused',t+' '+k.v);if(C.cjk){const r=C.judge(fold(C.latin(t)),alts);if(r.v!=='perfect'&&r.v!=='ok')no('latin refused',t+' '+C.latin(t))}});
  const o=all[(i+7)%all.length][0];if(!alts.includes(o)&&['perfect','ok'].includes(C.judge(o,alts).v))no('wrong phrase accepted',o+' for '+alts[0])});
 // 2 sentences built from patterns: no gaps left, understood by the marker, one wrong word is noticed
 for(let r=0;r<12;r++)C.frames.forEach(f=>{const s=C.sentence({f},r%2?f.u:P.units.length,rnd);n('built sentences');s.alts.forEach(t=>{if(/[{}]|undefined/.test(t+s.e))no('gap left',t);if(C.judge(t,s.alts).v!=='perfect')no('built not perfect',t);
   if(!C.cjk&&r<3){const w=t.split(' ');if(w.length>2){w[1]='zzzzz';const v=C.judge(w.join(' '),s.alts).v;if(v==='perfect'||v==='ok')no('nonsense accepted',w.join(' '))}}});if(r<1&&typeof SHOW!=='undefined')print(s.alts[0]+'  =  '+s.e)});
 // 3 every model answer in a conversation is understood; silence, nonsense and answers to other questions mostly aren't
 const Q=P.units.flatMap((u,i)=>u.t.q.filter(q=>q.a).map(q=>({...q,i:i+1})));let other=0,oth=0;
 Q.forEach((q,k)=>{q.a.flat().forEach(t=>{n('conversation answers');for(let r=0;r<3;r++){const m=C.model(t,q.i,rnd).replace('…','Miller Brown');const v=C.talk(m,q);if(v.v!=='yes')no('answer not understood',`${q.b[0][0]} → ${m} (${v.s.toFixed(2)} ${v.t})`);if(C.cjk){const l=C.talk(fold(C.latin(m)),q);if(l.v!=='yes')no('latin answer not understood',`${m} → ${fold(C.latin(m))} (${l.s.toFixed(2)} ${l.t})`)}}});
  ['bla bla bla','I do not know what to say','zzz'].forEach(x=>{if(C.talk(x,q).v==='yes')no('nonsense understood',x+' → '+q.b[0][0]+' '+C.talk(x,q).t)});
  for(let r=1;r<9;r++){const o=Q[(k+r*13)%Q.length],m=C.model(o.a[0][0],o.i,rnd);if(o!==q){oth++;if(C.talk(m,q).v==='yes'){other++;if(typeof SHOWO!=='undefined')print('  off-topic ok: '+q.b[0][0]+' → '+m+' ~ '+C.talk(m,q).t)}}}});
 P.units.forEach((u,i)=>C.ids(i+1).p.concat(C.ids(i+1).w).forEach(id=>{n('cards');if(!C.card(id))no('no card',id)}));
 print(`${P.name}: ${Object.entries(ct).map(([k,v])=>v+' '+k).join(', ')}; answers to a different question accepted ${(100*other/oth).toFixed(1)}%`);
 Object.entries(bad).forEach(([k,l])=>print(`  ${l.length} × ${k}\n     `+[...new Set(l)].slice(0,12).join('\n     ')))}
