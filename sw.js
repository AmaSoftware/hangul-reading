// Hangul Reading service worker.
// Serves the saved copy straight away (works offline) and refreshes the
// saved copy in the background whenever the phone is online, so an edited
// words.csv, rules.json or index.html shows up on the next launch.
// The datasets are not in FILES: index.html saves them in this cache, under the same name.
var CACHE = 'hangul-reading-v2';
var FILES = ['./', 'index.html', 'datasets.json', 'rules.json', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.startsWith('hangul-reading-') && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var fresh = fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      return caches.open(CACHE).then(function (c) { return c.put(req, copy); }).then(function () { return res; });
    }
    return res;
  });
  e.waitUntil(fresh.catch(function () {}));
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (cached) {
    return cached || fresh;
  }));
});
