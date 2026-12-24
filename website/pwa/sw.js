// Stay Delusional service worker: the app opens offline with what it last loaded.
// Pages and scripts: network first, cached copy if offline. Supabase calls are never cached.
const CACHE = 'mc-v5';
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

// Push notifications (sent by the "strava-hook" Edge Function when a new Strava activity lands).
// Payload: {title, body, tag, url}. Tapping it opens the app on Today, where the recap asks for the photo.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  const title = d.title || 'Stay Delusional';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || 'New activity synced. Open the app to bank it.',
    tag: d.tag || 'mc', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './#hq' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#hq', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if (c.url.startsWith(self.registration.scope)) { c.focus(); c.postMessage({ mc: 'go', v: new URL(url).hash.slice(1) || 'hq' }); c.navigate && c.navigate(url); return; } }
    return self.clients.openWindow(url);
  }));
});
