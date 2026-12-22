/* Service worker: aset situs saja. Data dari Google Apps Script tidak pernah disimpan di sini. Naikkan VERSI setiap rilis. */
var VERSI = 'hth-1.0.0';
var ASET = ['./', 'css/style.css?v=1.0.0', 'js/ikon.js?v=1.0.0', 'js/inti.js?v=1.0.0', 'js/publik.js?v=1.0.0', 'js/app.js?v=1.0.0', 'fonts/jakarta.woff2', 'img/ikon.svg'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { return n !== VERSI && n.indexOf('hth-') === 0 ? caches.delete(n) : null; })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  var simpan = function (res) { if (res.ok) { var k = res.clone(); caches.open(VERSI).then(function (c) { c.put(r, k); }); } return res; };
  if (r.mode === 'navigate' || /config\.js/.test(u.pathname)) { e.respondWith(fetch(r).then(simpan).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('./'); }); })); return; }   // halaman & config: jaringan dulu
  e.respondWith(caches.match(r).then(function (m) { var j = fetch(r).then(simpan); if (m) { j.catch(function () { }); return m; } return j; }));   // aset: cache dulu, segarkan di latar
});
