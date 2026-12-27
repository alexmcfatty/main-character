// Stay Delusional service worker: the app opens from the phone's own copy, online or off.
// website/build.py fills in the file lists. Each file is kept under its fingerprint, so an update downloads only what changed,
// is checked against the fingerprint, and takes over as one complete set. Supabase calls are never cached.
const CORE = __CORE__;            // downloaded ahead of time
const LAZY = __LAZY__;            // kept after first use
const LIB = __LIB__;
const FILES = 'sd-files', LIBS = 'sd-libs';
const HASH = { ...CORE, ...LAZY };
const base = new URL('./', self.location).href;
const keyOf = n => base + n + '?h=' + HASH[n];
async function download(n) {
  const res = await fetch(keyOf(n), { cache: 'no-store' });
  if (!res.ok) throw new Error(n + ' ' + res.status);
  const buf = await res.arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
  const out = () => new Response(buf.slice(0), { headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream' } });
  if (h !== HASH[n]) throw Object.assign(new Error(n + ' is not the version expected'), { res: out() });   // the site is mid-update: try again later
  await (await caches.open(FILES)).put(keyOf(n), out());
  return out();
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(FILES);
  await Promise.all(Object.keys(CORE).map(async n => { if (!(await c.match(keyOf(n)))) await download(n); }));
  try { const l = await caches.open(LIBS); if (!(await l.match(LIB))) await l.put(LIB, await fetch(LIB, { mode: 'cors' })); } catch (x) {}
})()));
self.addEventListener('message', e => { if (e.data && e.data.mc === 'take') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n !== FILES && n !== LIBS) await caches.delete(n);
  const c = await caches.open(FILES), keep = new Set(Object.keys(HASH).map(keyOf));
  for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.hostname.endsWith('supabase.co')) return;            // data and sign-in always go to the server
  const lib = u.hostname === 'cdn.jsdelivr.net' || u.hostname.endsWith('gstatic.com') || u.hostname.endsWith('googleapis.com');
  if (lib) { e.respondWith(caches.match(r.url, { ignoreVary: true }).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(LIBS).then(x => x.put(r.url, c)); } return res; }))); return; }
  if (!u.href.startsWith(base)) return;
  const n = u.pathname.slice(new URL(base).pathname.length) || 'index.html';
  if (!Object.prototype.hasOwnProperty.call(HASH, n)) return;                                         // anything else goes straight to the site
  e.respondWith((async () => {
    const m = await (await caches.open(FILES)).match(keyOf(n));
    if (m) return m;
    try { return await download(n); } catch (x) { return x.res || fetch(r); }
  })());
});

// Push notifications (sent by the "strava-hook" Edge Function when a new Strava activity lands).
// Payload: {title, body, tag, url}. Tapping it opens the app on Today, where the recap asks for the photo.
// The head on a notification: the master of the zone it's about, or the one who leads them all. Android and computers show it; iPhones show the app's own icon.
const HEADS = { forge: 'forge', lab: 'lab', dojo: 'dojo', sanctum: 'dojo', vault: 'vault', engine: 'engine', siege: 'siege' };
const headFor = d => 'masters/' + (String(d.tag || '').startsWith('strava-') ? 'forge' : new Map(Object.entries(HEADS)).get(String(d.url || '').split('#')[1]) || 'master') + '.jpg';
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  const title = d.title || 'Stay Delusional';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || 'New activity synced. Open the app to bank it.',
    tag: d.tag || 'mc', renotify: true, icon: headFor(d), badge: 'icon-192.png', data: { url: d.url || './#hq' },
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
