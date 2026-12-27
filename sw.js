// Service worker: działanie offline + odbieranie plików CSV przez „Udostępnij”
const VERSION = "v10";
const SHELL = `shell-${VERSION}`;
const SHARE = "share-inbox";
const FILES = ["./", "./index.html", "./app.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("shell-") && k !== SHELL).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);

  // Plik udostępniony z innej aplikacji (np. z Plików po pobraniu z Moje ING)
  if (e.request.method === "POST" && url.pathname.endsWith("/share")) {
    e.respondWith((async () => {
      const form = await e.request.formData();
      const cache = await caches.open(SHARE);
      let i = 0;
      for (const f of form.getAll("csv")) {
        if (!(f instanceof File)) continue;
        await cache.put(`./shared/${Date.now()}-${i++}`, new Response(await f.arrayBuffer(), { headers: { "x-name": encodeURIComponent(f.name) } }));
      }
      return Response.redirect("./?share=1", 303);
    })());
    return;
  }

  if (e.request.method !== "GET" || url.origin !== location.origin) return;

  // Najpierw sieć (żeby nowe wersje docierały od razu), offline z pamięci podręcznej
  e.respondWith(
    fetch(e.request)
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(SHELL).then(c => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html")))
  );
});
