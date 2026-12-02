const CACHE_NAME = "agrocalc-pro-v1";

const FILES = [
  "./",
  "./index.html",
  "./maschinen.html",
  "./investition.html",
  "./betriebsstunden.html",
  "./verrechnung.html",
  "./vergleich.html",
  "./meine-maschinen.html",
  "./manifest.json",
  "./Logo.PNG"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith("agrocalc-pro-") &&
          key !== CACHE_NAME
        ).map(key => caches.delete(key))
      )
    )
  );
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  if (new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME)
            .then(cache => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request)
        .then(response => response || Response.error()))
  );
});
