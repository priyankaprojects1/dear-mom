// Keeps the app working offline. Your pages are never cached here — they live in the app's storage and on GitHub.
const CACHE = "dear-amma-v10";
const SHELL = ["./", "index.html", "app.js?v=10", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname === "api.github.com") return;
  const isFont = u.hostname.includes("fonts.g");
  if (u.origin !== location.origin && !isFont) return;
  // app files: network first (so updates arrive), cache when offline; fonts: cache first
  e.respondWith(isFont
    ? caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return n; }))
    : fetch(e.request).then(n => { const c = n.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return n; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
