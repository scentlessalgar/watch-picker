// What2Watch service worker — a small helper that runs in the background
// so the site can be installed as an app. It keeps a copy of the app's own
// files, so the app still opens if the connection drops. It always tries the
// internet first, so your latest GitHub changes show up straight away.
// Only touches this site's own files — TMDB and Firebase requests pass straight through.
const CACHE = "what2watch-v1";
const APP_FILES = ["./", "index.html", "style.css", "script.js", "favicon.svg", "manifest.json", "icons/icon-192.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  // Clear out copies from older versions.
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match("index.html")))
  );
});
