/* Shopeiz Admin app shell. Live data (Supabase) is never cached. */
const C = 'szadmin-v1';
const SHELL = ['/admin/', '/admin/admin.js?v=46', '/admin/icons/admin-192.png', '/assets/config.js', '/assets/fonts/WorkSans.woff'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // Supabase & CDNs go straight to network
  // network first, fall back to the cached shell when offline
  e.respondWith(fetch(r).then((res) => {
    if (res.ok && (u.pathname.startsWith('/admin/') || u.pathname.startsWith('/assets/'))) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r).then((m) => m || (r.mode === 'navigate' ? caches.match('/admin/') : undefined))));
});
