/* Pocket Shelf — offline app shell (used only when served over http(s)/localhost).
 * Saved PDFs live in IndexedDB, not here. This cache only lets the page itself load
 * without network. The cache name embeds the build ID of pocket-shelf.html. */
var CACHE = 'pocket-shelf-m0.1-c02c69ca410f';
var ASSETS = ['./pocket-shelf.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  var isPage = e.request.mode === 'navigate';
  e.respondWith(caches.match(isPage ? './pocket-shelf.html' : e.request, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(e.request);
  }));
});
