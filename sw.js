// Offline support. Bump VERSION after each update.
const VERSION = "gm-v25";
const FILES = ["./", "index.html", "app.css", "app.js", "manifest.json", "logo.jpg", "splash.jpg", "advent-intro.jpg", "special.webp", "icon-180.png", "icon-192.png", "icon-512.png", "content/m0.js", "content/m1.js", "content/m2.js", "content/m3.js", "content/m4.js", "content/m5.js", "content/extra.js", "content/mei.js", "mei/r1a.webp", "mei/r1b.webp", "mei/r1c.webp", "mei/r2a.webp", "mei/r2b.webp", "mei/r2c.webp", "mei/r3a.webp", "mei/r3b.webp", "mei/r3c.webp", "mei/r4a.webp", "mei/r4b.webp", "mei/r4c.webp", "mei/r5a.webp", "mei/r5b.webp", "mei/r5c.webp", "mei/r6a.webp", "mei/r6b.webp", "mei/r6c.webp", "mei/r7a.webp", "mei/r7b.webp", "mei/r7c.webp", "mei/r8a.webp", "mei/r8b.webp", "mei/r8c.webp", "magnets/m00.webp", "xmas/tree.webp", "xmas/scene.webp", "xmas/bow.webp", "xmas/star.webp", "xmas/holly.webp", "xmas/bigstar.webp", "xmas/nativity.webp"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))); self.clients.claim(); });
// Network first (so updates arrive), cache when offline.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
