// Service worker: offline shell, cached recently viewed images, and the shortlist available offline.
// PRECACHE is filled in by scripts/postbuild.mjs with the files the home and shortlist pages need.
const VERSION = "__VERSION__";
const PRECACHE = self.__PRECACHE || [];
const SHELL = `shell-${VERSION}`;
const IMAGES = "images-v1";
const MAX_IMAGES = 80;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("shell-") && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Pages: network first, then the cached copy, then the offline page.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL).then((c) => c.put(req, copy));
          return res;
        })
        .catch(async () => (await caches.match(req, { ignoreSearch: true })) || (await caches.match("/offline/")) || Response.error()),
    );
    return;
  }

  // Hashed assets: cache first (they never change).
  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/sg/") || url.pathname.startsWith("/icons/")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => (caches.open(SHELL).then((c) => c.put(req, res.clone())), res))));
    return;
  }

  // Images: cache first, keep the most recent MAX_IMAGES so saved sarees can be shown offline.
  if (url.pathname.startsWith("/img/")) {
    e.respondWith(
      caches.open(IMAGES).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) {
          cache.put(req, res.clone());
          trim(cache, MAX_IMAGES);
        }
        return res;
      }),
    );
  }
});
