const CACHE = "vetsolutions-v1.4.2";

const FILES = [
  "./",
  "./index.html",
  "./respuesta.html",
  "./gestacion.html",
  "./fundamento.html",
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
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key =>
            key.startsWith("vetsolutions-") &&
            key !== CACHE
          )
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {

  if (
    event.request.method !== "GET" ||
    new URL(event.request.url).origin !== self.location.origin
  ) {
    return;
  }

  event.respondWith(
    (async () => {

      try {

        const response = await fetch(event.request);

        if (response.ok) {

          try {

            const cache = await caches.open(CACHE);

            await cache.put(
              event.request,
              response.clone()
            );

          } catch (error) {

            console.warn(
              "VetSolutions: error al actualizar caché",
              error
            );

          }

        }

        return response;

      } catch (error) {

        const cache = await caches.open(CACHE);

        const cached = await cache.match(event.request);

        if (cached) {
          return cached;
        }

        if (event.request.mode === "navigate") {

          return new Response(
            `<!DOCTYPE html>
            <html lang="es">
            <head>
            <meta charset="UTF-8">
            <meta name="viewport"
            content="width=device-width, initial-scale=1">
            <title>VetSolutions</title>
            </head>
            <body style="font-family:Arial;
            background:#f0f5f6;
            color:#15334b;
            padding:30px">
            <h1>VetSolutions</h1>
            <h2>Contenido no disponible</h2>
            <p>Esta página todavía no está disponible
            sin conexión.</p>
            <p>Conéctese a Internet y vuelva a intentarlo.</p>
            <button onclick="location.reload()">
            Reintentar
            </button>
            </body>
            </html>`,
            {
              status: 503,
              headers: {
                "Content-Type": "text/html; charset=UTF-8"
              }
            }
          );

        }

        return Response.error();

      }

    })()
  );

});
