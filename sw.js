/* A small network-first service worker.
   New uploads win immediately; offline visits still get the last cabin. */

const CACHE = "our-cabin-v24";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./js/data.js",
  "./js/weather.js",
  "./js/story.js",
  "./js/changelog.js",
  "./js/decor.js",
  "./js/crops.js",
  "./js/scene.js",
  "./js/attic.js",
  "./js/pond.js",
  "./js/forest.js",
  "./js/outdoor.js",
  "./js/windowview.js",
  "./js/door.js",
  "./js/game.js",
  "./favicon.svg",
  "./og-cover.png",
  "./robots.txt",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
