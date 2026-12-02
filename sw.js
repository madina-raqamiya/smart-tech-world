const CACHE = "stw-v15";
const FILES = ["./", "index.html", "style.css", "data.js", "app.js", "vis.js", "manifest.json", "logo.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("stw-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// الشبكة أولاً (مهلة 4 ثواني) ثم النسخة المحفوظة: التحديثات توصل فوراً، والتطبيق يشتغل أوفلاين
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
      const res = await fetch(e.request, { cache: "no-cache", signal: ctl.signal }); clearTimeout(t);
      if (res && res.ok && res.type === "basic") cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) || (await cache.match("index.html"));
    }
  })());
});
