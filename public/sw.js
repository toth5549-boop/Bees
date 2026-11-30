const CACHE_VERSION = "v69-root-sync";
const CACHE = "murabbi-shell-" + CACHE_VERSION;
const BUILD = CACHE_VERSION;

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/__grok/manifest.webmanifest" || url.pathname === "/__grok/manifest.json" || url.pathname === "/manifest.webmanifest") {
    event.respondWith(fetch("/manifest.webmanifest").catch(() => new Response('{"name":"المربي الذكي","short_name":"المربي الذكي","start_url":"/","display":"standalone"}', { headers: { "content-type": "application/manifest+json; charset=utf-8" } })));
    return;
  }
  if (url.pathname.includes("/_serverFn") || url.pathname.includes("/_server") || url.pathname.startsWith("/api") || url.pathname.includes("/api/")) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok && fresh.type === "basic") {
          if (request.mode !== "navigate") cache.put(request, fresh.clone());
          else {
            const copy = fresh.clone();
            const text = await copy.text();
            if (text.includes(BUILD)) cache.put(request, fresh.clone());
          }
        }
        return fresh;
      } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          const shell = await cache.match("/");
          if (shell) return shell;
        }
        throw error;
      }
    }),
  );
});
