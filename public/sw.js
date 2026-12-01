const CACHE_VERSION = "v72-3";
const CACHE = "murabbi-shell-" + CACHE_VERSION;
const BUILD = CACHE_VERSION;

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "murabbi-periodic-sync") return;
  event.waitUntil(flushOfflineQueue());
});

self.addEventListener("sync", (event) => {
  if (event.tag !== "murabbi-offline-sync") return;
  event.waitUntil(flushOfflineQueue());
});

async function flushOfflineQueue() {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("murabbi-local", 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      ["local_ops", "sync_auth"].forEach((name) => {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "key" });
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const stores = db.objectStoreNames;
  if (!stores.contains("local_ops") || !stores.contains("sync_auth")) return;
  const [ops, authRows] = await Promise.all([
    new Promise((resolve, reject) => {
      const tx = db.transaction("local_ops", "readonly");
      const request = tx.objectStore("local_ops").getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    }),
    new Promise((resolve, reject) => {
      const tx = db.transaction("sync_auth", "readonly");
      const request = tx.objectStore("sync_auth").get("proof");
      request.onsuccess = () => resolve(request.result ? [request.result] : []);
      request.onerror = () => reject(request.error);
    }),
  ]);
  const pending = ops.filter((op) => op && !op.acked && op.status !== "rejected").slice(0, 80);
  if (!pending.length || !authRows[0]) return;
  const auth = authRows[0];
  const response = await fetch("/api/murabbi-sync", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ proof: { login: auth.login, hash: auth.hash }, ops: pending.map((op) => ({
      id: op.clientOpId || op.key,
      at: op.at,
      kind: op.type === "delete" ? "del" : "put",
      entity: op.entity,
      entityId: op.entityId,
      hiveId: op.hiveId || "",
      body: op.payload || {},
      actorId: op.actorId || auth.actorId,
      deviceId: op.deviceId || "",
    })) }),
  });
  if (!response.ok) return;
  const result = await response.json();
  if (!result || !result.ok) return;
  await Promise.all(pending.map((op) => new Promise((resolve, reject) => {
    const tx = db.transaction("local_ops", "readwrite");
    op.acked = true;
    tx.objectStore("local_ops").put(op);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  })));
}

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
