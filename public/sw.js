// Keeps the shop working without internet. Map tiles still need a connection.
const NAME = "raff-3";
const saved = request => caches.match(request, { ignoreSearch: true });
const fresh = request => fetch(request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(request, copy)); } return r; });
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("raff-") && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// The page sends the files it has already loaded, so the shop works offline after a single visit.
self.addEventListener("message", e => e.waitUntil(caches.open(NAME).then(c => Promise.all(e.data.filter(u => u.startsWith(self.registration.scope)).map(u => c.add(u).catch(() => {}))))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  // Built files have a new name when they change, so the saved copy is always right. Pages are asked for first.
  const fixed = /\/(a|assets|img)\//.test(e.request.url);
  e.respondWith(fixed ? saved(e.request).then(r => r ?? fresh(e.request)) : fresh(e.request).catch(async () => (await saved(e.request)) ?? Response.error()));
});
