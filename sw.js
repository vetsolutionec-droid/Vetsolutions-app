const CACHE = "vetsolutions-v1.3.1";

const FILES = [
  "./",
  "./index.html",
  "./gestacion.html",
  "./respuesta.html",
  "./manifest.json",
  "./1797388402860.jpg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith("vetsolutions-") &&
          key !== CACHE
        ).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).catch(() =>
      caches.open(CACHE).then(cache =>
        cache.match(event.request, {
          ignoreSearch: true
        }).then(response =>
          response || Response.error()
        )
      )
    )
  );
});
