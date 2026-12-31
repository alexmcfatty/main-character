// A stand-in for the watch server, for testing in Garmin's simulator without touching anyone's plan or account.
//   node fake-server.mjs [seconds]    seconds: make every rest and hold this short
// Point API in a COPY of source/SDApp.mc at http://localhost:8787 and turn off "Use Device HTTPS Requirements" in the simulator.
import http from 'node:http';import fs from 'node:fs';
const L=JSON.parse(fs.readFileSync(new URL('./sample-plan.json',import.meta.url))),short=+process.argv[2]||0,COL={run:0xff0000,ride:0x55ff55,swim:0x00aaff,gym:0xffaa00};
// the sample starts on Thursday 31 December 2026: move it to start today
const day=864e5,now=new Date(),t0=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()),d0=Date.parse(L[0].d);
const mv=d=>new Date(Date.parse(d)-d0+t0).toISOString().slice(0,10);
const got=new Set();   // gym sessions sent back
http.createServer((q,r)=>{const u=new URL(q.url,'http://x'),a=u.searchParams.get('a'),j=(o,c=200)=>{console.log(new Date().toISOString().slice(11,19),q.url,c);r.writeHead(c,{'content-type':'application/json'});r.end(JSON.stringify(o))};
 if(q.method==='POST'){let b='';q.on('data',d=>b+=d).on('end',()=>{let w;try{w=JSON.parse(b)}catch(e){return j({error:'Not readable'},400)}console.log('SESSION',JSON.stringify(w));got.add(w.id);j({s:'ok'})});return}
 if(a==='pair')return j({s:'pair',t:'A'.repeat(40),c:'TESTME'});
 if(a==='list')return j({s:'ok',l:L.map((x,n)=>({i:x.id,x:'v'+n+'s'+short,w:mv(x.d)===new Date(t0).toISOString().slice(0,10)?'TODAY':'LATER',d:mv(x.d),...(x.z||got.has(x.id)?{z:1}:{}),...(x.q?{q:1}:{}),h:got.has(x.id)?'Done':x.h,n:x.n,p:x.p||'START to begin',b:'Look in Workouts',k:x.k,o:COL[x.k]||0xffaa00}))});
 const x=L.find(y=>y.id===u.searchParams.get('i'));
 if(a==='gym'&&x&&x.q)return j({q:x.q.map(e=>{e=[...e];if(short){if(e[5])e[5]=short;if(e[6])e[6]=short}return e})});
 if(a==='fit'&&x&&x.f){r.writeHead(200,{'content-type':'application/octet-stream'});return r.end(Buffer.from(x.f,'base64'))}
 j({error:'no'},404)}).listen(8787,()=>console.log('http://localhost:8787'));
