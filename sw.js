// Keeps the scorer working with no signal: pages come from the network when it's there,
// and from the saved copy when it isn't. Fonts are kept after the first load.
const CACHE = "scorer-v4";
const CORE = ["./", "./index.html", "./tools.html", "./apple-touch-icon.png", "./icon-192.png", "./manifest.webmanifest"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // GitHub data always goes to the network; the app handles being offline itself.
  if (url.hostname === "api.github.com") return;
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  // Same-site pages and files: network first, saved copy when offline.
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); const key = req.mode === "navigate" ? new Request(url.pathname) : req; caches.open(CACHE).then((c) => c.put(key, copy)); }
      return res;
    }).catch(() => caches.match(req.mode === "navigate" ? new Request(url.pathname) : req, { ignoreSearch: true })
      .then((hit) => hit || caches.match("./index.html")))
  );
});
