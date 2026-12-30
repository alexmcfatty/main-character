// Newest version when there's a connection, the phone's own copy when there isn't. Only touches Editor's own files.
const CACHE='editor-app',FILES=['./','manifest.webmanifest','icon-180.png'],home=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(home))return;const key=r.mode==='navigate'?home:r.url;
  e.respondWith((async()=>{const c=await caches.open(CACHE),old=await c.match(key),net=fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok)c.put(key,x.clone());return x});if(!old)return net;
    e.waitUntil(net.catch(()=>{}));return Promise.race([net.catch(()=>old),new Promise(k=>setTimeout(()=>k(old),4000))])})())});
