const VER = "ww-v7";
const FILES = ["/", "/style.css?v=7", "/app.js?v=7", "/manifest.webmanifest?v=7"];
addEventListener("install", e => { e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VER).map(caches.delete))).then(() => self.clients.claim())));
addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || r.url.includes("/api/")) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) caches.open(VER).then(c => c.put(r, res.clone())); return res; })
    .catch(() => caches.match(r)));
});
