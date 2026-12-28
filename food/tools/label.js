/* ---------- reading a nutrition panel from text (iPhone's Scan Text, or pasted) ---------- */
const LT_=String.raw`(?:\s*[-–,:.]*\s*total\b)?`,LBL=[['p',/protein/],['sf',/sat(?:urate[sd]?|\.)?\b(?:\s*fat(?:ty acids)?)?/],['f',new RegExp('(?:total\\s+)?\\bfats?\\b'+LT_)],['su',/(?:total\s+)?sugars?\b/],['c',new RegExp('(?:total\\s+)?\\bcarb(?:ohydrates?|s)?\\b'+LT_)],['fb',new RegExp('(?:dietary\\s+)?\\bfib(?:re|er)\\b'+LT_)],['na',/sodium/]];
function readLabel(raw){
  const t=String(raw||'').slice(0,4000).toLowerCase().replace(/(\d)\s*,\s*(\d{3})(?!\d)/g,'$1$2').replace(/(\d),(\d)/g,'$1.$2').replace(/(\d)\s*\.\s+(\d)/g,'$1.$2').replace(/\bo(?=\.\d)/g,'0').replace(/k\s*j\b/g,'kj').replace(/\s+/g,' ').replace(/\benergy\s*\((?:per )?100 ?(?:g|ml)\)/g,'per 100g energy').replace(/\s*\((?:per )?100 ?(?:g|ml)\)/g,' ').replace(/less than /g,'<');
  let best=null;for(const m of t.matchAll(/\benergy\b/g)){const x=panelAt(t,m.index);if(x&&(!best||x.sure&&!best.sure||x.sure===best.sure&&x.n>best.n))best=x}
  if(best)delete best.n;return best
}
function panelAt(t,at){
  const body=t.slice(at,at+900),pos=[{k:'kj',i:0,e:6}];let hold=body;
  for(const [k,re] of LBL){const m=re.exec(hold);if(m){pos.push({k,i:m.index,e:m.index+m[0].length});hold=hold.slice(0,m.index)+' '.repeat(m[0].length)+hold.slice(m.index+m[0].length)}}
  if(pos.length<4)return null;pos.sort((a,b)=>a.i-b.i);
  // which column is per 100 g: count the column headings just before the energy row
  const head=t.slice(Math.max(0,at-130),at).replace(/serving size\s*:?\s*[\d.]+\s*(g|ml)/g,' ').replace(/servings? per[^\d]{0,20}\d+/g,' '),cols=[...head.matchAll(/(?:per|qty|quantity|\/)?\s*(?:(\d+(?:\.\d+)?)\s*(?:g|ml|gm)\b|(?:a |one )?serv(?:e|ing)?s?\b)/g)].map(m=>m[1]==='100'?1:0);
  let col=cols.lastIndexOf(1);if(col>0){let s=col;while(s>0&&!cols[s-1]&&col-s<2)s--;col-=s}
  const sv=/serv(?:ing|e)\s*size\s*:?\s*(?:[^\d]{0,20})?(\d+(?:\.\d+)?)\s*(g|ml)/.exec(t.slice(Math.max(0,at-330),at));
  const nums=(s,k)=>{const o=[];let end=0;for(const m of s.matchAll(/<?\s*(\d+(?:\.\d+)?)\s*(kj|kcal|cal|mg|g|ml|%)?(?![\d.])/g)){if(m.index-end>(o.length?22:40))break;end=m.index+m[0].length;let v=+m[1];const u=m[2]||'';if(u==='%'||u==='ml')continue;if(k==='kj'){if(u!=='kj')continue}else if(k==='na'){if(u==='g')v*=1000}else if(u==='mg')v/=1000;else if(u==='kj'||/cal/.test(u))continue;o.push(v)}return o};
  const out={},rows=pos.map((p,i)=>({k:p.k,n:nums(body.slice(p.e,i+1<pos.length?pos[i+1].i:p.e+70),p.k)})),full=rows.filter(r=>r.n.length);
  if(full.length>=Math.ceil(rows.length*.6)&&rows[0].n.length){const w=rows[0].n.length,j=w<2?0:Math.min(col<0?1:col,w-1);full.forEach(r=>{out[r.k]=r.n[Math.min(j,r.n.length-1)]});if(w>1)out.two=1}
  else{ // the phone read it a column at a time: every name first, then every number
    const T=[...body.slice(pos[pos.length-1].e).matchAll(/(\d+(?:\.\d+)?)\s*(kj|kcal|cal|mg|g|%)/g)].filter(m=>!/cal|%/.test(m[2])),L=pos.length,off=T.length>=2*L&&col!==0?L:0;
    if(T.length<L)return null;pos.forEach((p,i)=>{const m=T[i+off];let v=+m[1];if(p.k==='na'){if(m[2]==='g')v*=1000}else if(p.k!=='kj'&&m[2]==='mg')v/=1000;out[p.k]=v});if(off)out.two=1
  }
  if(out.kj==null)return null;if(sv)out.sv=+sv[1];
  if(out.su>(out.c||0)+1)delete out.su;if(out.sf>(out.f||0)+1)delete out.sf;
  const est=17*(out.p||0)+17*(out.c||0)+37*(out.f||0)+8*(out.fb||0);out.h=cols.includes(1)?1:0;out.n=full.length;
  out.sure=!!(out.h||out.two)&&['p','c','f'].every(k=>out[k]!=null&&out[k]<=100)&&out.kj<=3800&&Math.abs(est-out.kj)<=Math.max(60,out.kj*.15);
  return out
}
