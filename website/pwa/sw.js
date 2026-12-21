// Main character service worker: the app opens offline with what it last loaded.
// Pages and scripts: network first, cached copy if offline. Supabase calls are never cached.
const CACHE = 'mc-v2';
// Relative to wherever the site is served (GitHub Pages puts it under /main-character/).
const CORE = ['./', 'index.html', 'train.html', 'fuel.html', 'dojo.html', 'vault.html', 'sanctum.html', 'siege.html',
  'config.js', 'auth-early.js', 'auth.js', 'supabase-adapter.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.hostname.endsWith('supabase.co')) return;            // data and sign-in always go to the server
  const lib = u.hostname === 'cdn.jsdelivr.net' || u.hostname.endsWith('gstatic.com') || u.hostname.endsWith('googleapis.com');
  if (u.origin !== location.origin && !lib) return;
  if (lib) { e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); return res; }))); return; }
  e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; })
    .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
