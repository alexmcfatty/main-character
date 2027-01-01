/* The voice logger's guesses and its "Other" box, in a real browser. Run: NODE_PATH=$(npm root -g) node food/tools/voice-other-tests.js (needs playwright) */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const start0=async()=>{const s=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('json')?'application/json':'text/javascript'});r.end(d)})}).listen(0);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:'+s.address().port+'/');await p.evaluate(async()=>{window.V=await __vox();await loadFoods();await loadBrands()});return{p,end:async()=>{await b.close();s.close()}}}
(async()=>{const{p,end}=await start0();let bad=0;
const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(x)))};
const items=()=>p.evaluate(()=>V.S.items.map(x=>x.l?V.title(x)+' '+Math.round(x.g)+(x.raw?' raw':'')+(x.org===1?' org':''):'??'+x.name));
const q=()=>p.evaluate(()=>V.S.q&&V.S.q.t);
const start=async t=>{await p.evaluate(t=>{V.test();Object.keys(V.log()).forEach(k=>delete V.log()[k]);V.open({type:1});},t);await p.fill('#vxT',t);await p.click('[data-v=tdone]')};
const other=async a=>{await p.click('[data-v=oth]');await p.fill('#vxA',a);await p.keyboard.press('Enter')};
// every question gets Other
const C=[
 ['steak','What cut',"wagyu",/wagyu/i],['steak','What cut','flank',/flank/i],['200g chicken','What part','wings',/wing/i],['200g chicken','What part','maryland',/./],
 ['bread','What kind','gluten free',/gluten/i],['2 slices of bread','What kind','focaccia',/focaccia/i],['a glass of milk','What kind','coconut milk',/coconut/i],
 ['200g yoghurt','What kind','coconut yoghurt',/coconut/i],['a flat white','What milk','macadamia',/flat white/i],['pizza','What was on','salami and olives',/pizza/i],['fish','How was','pan fried',/grilled/i],['four fried eggs','cook','olive oil and garlic',/olive/i],['a flat white','What milk','rice milk',/flat white/i],['a pizza','What was on','prawn',/pizza/i],['fish','How was','raw',/sashimi/i],
 ['steak','What cut','porterhouse 300g',/porterhouse 300|300/i],['salmon','How much','250',/250/],['salmon','How much','a big one',/Salmon 1[5-9]\d/],['salmon','How much','300 calories',/Salmon/],['salmon','How much','6 oz',/170/],
 ['four fried eggs','cook','duck fat',/duck/i],['four fried eggs','cook','lard',/lard/i],['four fried eggs','cook','air fryer',/^Eggs 204$/],['four fried eggs','cook','bacon grease',/./],
 ['two slices of sourdough toast','Anything on','marmalade',/marmalade/i],['two slices of sourdough toast','Anything on','ricotta and honey',/ricotta.*honey/i],
 ['a bowl of oats','with the','coconut yoghurt',/coconut/i],['a sandwich','sandwich','silverside and pickles',/silverside/i],['a bowl of spaghetti bolognese','parmesan','pecorino',/Parmesan 10/],
 ['250 grams of rump steak','raw or cooked','frozen',/raw/],['an apple','organic','from the garden',/org/],['an apple','organic','coles',/^Apple 155$/],['beef mince 200g','Lean','wagyu mince',/mince|wagyu/i],['blorptang','What was','pork belly',/pork belly/i]];
for(const[t,qq,a,want]of C){await start(t);let g=0;while((await q()||'').indexOf(qq)<0&&g++<8){if(!await p.$('#vox:not([hidden]) [data-o]'))break;const m=await p.$('[data-v=sel]');if(m)await m.click();else await p.click('[data-o="0"]')}
 const at=await q();if(!(at||'').includes(qq)){ok(`${t} → reach "${qq}"`,0,[at,await items()]);continue}
 await other(a);const i=await items(),still=await q()===at&&await p.$('#vxOh');const r=i.join('; ')+(still?' STUCK:'+await p.textContent('#vxOh')+' / '+(await p.$$eval('#vxOl [data-g]',b=>b.map(x=>x.innerText.replace(/\n/g,'|')))).join(', '):'');ok(`${t} / ${at} / Other: ${a}  =>  ${r}`,!still&&want.test(i.join('; ')),r)}
// ticked + other
await start('two slices of sourdough toast');await p.click('[data-o="0"]');await other('marmalade');ok('ticked butter kept with other',/Butter.*|Marmalade/.test((await items()).join())&&/Butter/.test((await items()).join()),await items());
// live suggestions and tap
await start('blorptang');await p.click('[data-v=oth]');await p.type('#vxA','brocol');const g=await p.$$eval('#vxOl [data-g]',b=>b.map(x=>x.innerText));ok('live matches '+g,g.length>1,g);await p.click('#vxOl [data-g="0"]');ok('tap a match',/Brocc/i.test((await items()).join()),await items());
// back, garbage, no dead end
await start('steak');await p.click('[data-v=oth]');await p.click('[data-v=oback]');ok('back to choices',await p.$('[data-o="0"]'));await other('zzxqv');ok('garbage explained: '+await p.textContent('#vxOh'),await p.$('#vxA'));
// learning
const learn=await p.evaluate(()=>{V.test();const r=[];for(let i=0;i<3;i++){V.S=V.fresh();V.take('blorptang');const q=V.nextQ();r.push(q&&/What was/.test(q.t)?q.o[0].l:'known: '+V.title(V.S.items[0]));if(q&&/What was/.test(q.t))q.free('pork belly')}return r});ok('learns: '+learn,learn[1]==='Pork belly'&&/known/.test(learn[2]),learn);
// history
const h=await p.evaluate(()=>{V.test();for(let i=0;i<4;i++){V.S=V.fresh();V.S.ml=3;V.take('150g eye fillet');V.commit()}V.S=V.fresh();V.S.ml=3;V.take('steak and blorptang');const a=V.nextQ().o.map(o=>o.l+'|'+(o.d||''));V.S=V.fresh();V.take('steak');const b=V.nextQ().o.map(o=>o.l);return[a,b]});ok('history '+JSON.stringify(h),h[1][0]==='Eye fillet',h);
// voice path
const v=await p.evaluate(async()=>{V.test();const say=['blorptang','shakshooka stuff'];let n=0;const said=['steak','other','flank','that\'s it'];V.fake(h=>{const t=said[n++];if(t===undefined)return;setTimeout(()=>{h.text&&h.text(t);h.end(t+(n===1?" that's it":''),'')},20)});V.open();await new Promise(r=>setTimeout(r,1500));const o=V.S.items.map(x=>V.title(x)+' '+x.g);V.fake(null);return[o,V.S.phase,V.S.q&&V.S.q.t]});ok('voice: other then flank '+JSON.stringify(v),/flank/i.test(v[0].join()),v);
await start('200 grams of eye fillet, tartar, blorptang');ok('q',1);await start('steak');
// where, when and how it was eaten is never a food
for(const[t,w]of[['four pancakes with blueberries on top','Pancakes 272; Blueberries 60'],['a big bowl of spaghetti bolognese with cheese on top','Spaghetti bolognese 540; Cheese 20'],['chicken thighs with the skin on and broccoli','Chicken thighs 160; Broccoli 90'],['on top of that I had a banana','Banana 127'],
 ['500 mils of coconut water after my run','Coconut water 500'],['I ate two bananas one before my run and one after','Bananas 254'],['gelato two scoops from messina','Gelato 138'],['I had maccas, a big mac and large fries','Big mac 214; Fries 320'],['half a watermelon','Watermelon 1500'],['half a roast chicken','Roast chicken 440'],
 ['a big mac meal with a large coke','Big mac 214; Hot chips 200; Coke 600'],['whopper meal with large fries and a water','Whopper 280; Fries 320'],['I had some eggs for breakfast like three of them with cheese','Eggs 153; Cheese 20'],['500 grams of kangaroo mince made into four burgers I ate two','Kangaroo mince 250'],['two corn thins with vegemite','Corn thin 12; Vegemite 5'],['200 g turkey mince and rice','Turkey mince 200; Rice 190'],['150 g of chicken mince','Chicken mince 150'],['chicken salad wrap','Wrap 55; Chicken breast 80; Mayo 20; Lettuce 40'],['two eggs beef sausages and rice','Eggs 102; Sausages 188; Rice 190'],['lamb stew','Stew 250'],['two fish cakes','Fish cake 150'],['apple pie','Pie 175'],['a chocolate protein shake','Protein shake 35'],['strawberry yoghurt','Strawberry yoghurt 170'],['six prawn dumplings','Dumplings 180'],['a whole packet of tim tams','Tim tams 200'],['a footlong chicken subway','Footlong 480'],['hsp with garlic sauce','Hsp 300; Garlic sauce 20'],['pad thai with chicken and a spring roll','Pad thai 413; Spring roll 50'],['pancakes, 4, blueberries 60 grams','Pancakes 272; Blueberries 60'],['a smoothie with banana raw milk honey and two eggs','Banana 127; Raw milk 206; Honey 14; Eggs 102'],['three salmon avocado sushi rolls','Sushi roll 312'],['burger and chips','Burger 225; Hot chips 200'],['a choc chip cookie','Cookie 18'],['beef and broccoli stir fry','Beef stir fry 300']]){
 const r=await p.evaluate(t=>{V.test();V.S=V.fresh();V.take(t);return V.S.items.map(x=>(x.l?V.title(x):'??'+x.name)+' '+Math.round(x.g)).join('; ')},t);ok(t,r===w,r)}
console.log(bad+' failed');await end();process.exit(bad?1:0)})()
