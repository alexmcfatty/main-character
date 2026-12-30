// Look at the village in a real browser: node siege/tools/look.mjs out.png [hall=5] [z=1.5] [gx=11 gy=11] [w=844 h=390] [raid=1] [wait=3500] [eval='js'] [plain=1]
// Builds nothing: run python3 siege/build.py first. Makes a full made-up village for that hall level. plain=1 hides the buttons.
import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');const {chromium}=require('playwright');
import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),A=Object.fromEntries(process.argv.slice(3).map(q=>{const i=q.indexOf('=');return [q.slice(0,i),q.slice(i+1)]})),out=process.argv[2];
const T={html:'text/html',js:'text/javascript',webp:'image/webp'};
const s=http.createServer((q,a)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(ROOT)||!fs.existsSync(f)){a.writeHead(404);a.end();return}a.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});a.end(fs.readFileSync(f))});
await new Promise(r=>s.listen(0,r));const url='http://localhost:'+s.address().port+'/';
const M=+(A.hall||5),b=await chromium.launch({args:['--no-proxy-server']}),c=await b.newContext({viewport:{width:+(A.w||844),height:+(A.h||390)},deviceScaleFactor:+(A.dpr||2),isMobile:true,hasTouch:true,timezoneId:'Australia/Sydney',locale:'en-AU',serviceWorkers:'block'}),p=await c.newPage(),errs=[];
p.on('pageerror',e=>errs.push('ERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(/error|warning/.test(m.type())&&!/ERR_|Failed to load|willReadFre/.test(m.text()))errs.push(m.text())});await c.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());
const eco=fs.readFileSync(ROOT+'/src/10-economy.js','utf8'),cap=[2,2,3,3,4,4,5,5,6,6][M-1],list=[];
for(const m of eco.matchAll(/^ (\w+):\{n:.*?cat:'(\w+)'.*?lim:\[([\d,]+)\]/gm)){const n=m[3].split(',').map(Number)[M-1];for(let i=0;i<(m[2]==='trap'?Math.min(n,4):n);i++)list.push({t:m[1],x:0,y:0,l:m[1]==='th'||m[1]==='barracks'?M:/max:1/.test(m[0])?1:Math.max(1,cap-(i%3===2?1:0))})}
const d='2026-12-30',days={};for(let i=0;i<7;i++)days['2026-12-'+(30-i)]=200;
await c.addInitScript(o=>{for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))},{'sg.v1':{v:4,arr:M,b:list,spent:0,loot:9000,intel:900,tr:400,raids:12,wins:9,born:'2026-01-01',log:days,tl:{brawler:Math.min(5,1+M/2|0),archer:Math.min(5,1+M/2|0)},best:Object.fromEntries([...Array(50)].map((_,i)=>[i,2])),proj:+(A.proj||0),seen:1,intro:1,tut:9},'hub.game.v1':{theme:'dark',tot:90000,lv:24},'hub.today.v1':{date:d,done:6,total:10,tot:90000,streak:20,lv:24,dayXP:300,zx:{forge:9000,lab:9000,dojo:9000,vault:9000,sanctum:9000}}});
await p.goto(url);await p.waitForTimeout(1200);
if(!A.keep)await p.evaluate(()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('button')].find(b=>b.offsetWidth&&/^(Got it|Close|Let's go)$/.test((b.innerText||b.getAttribute('aria-label')||'').trim()));if(b)b.click()}});await p.waitForTimeout(400);
if(A.plain)await p.addStyleTag({content:'body>*:not(#cv):not(canvas){visibility:hidden!important}'});
await p.evaluate(([z,x,y])=>window.siegeCam&&siegeCam(z,x,y),[+(A.z||1.4),+(A.gx||11),+(A.gy||11)]);if(A.eval)console.log(JSON.stringify(await p.evaluate(A.eval)));await p.waitForTimeout(+(A.wait||3000));await p.screenshot({path:out});if(errs.length)console.log([...new Set(errs)].slice(0,12).join('\n'));await b.close();s.close();console.log('saved',out);
