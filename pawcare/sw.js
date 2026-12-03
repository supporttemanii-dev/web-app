/* Service worker: cache aset statis agar aplikasi cepat & bisa dibuka saat sinyal lemah.
 * Permintaan API (Apps Script) tidak pernah di-cache. Naikkan VERSION setiap rilis. */
const VERSION = 'pawcare-v1.4.2';
const ASSETS = ['./', 'index.html', 'css/app.css', 'js/config.js', 'js/core.js', 'js/app.js', 'js/pages/owner.js', 'js/pages/partner.js', 'js/pages/admin.js', 'js/pages/master.js', 'js/pages/legal.js', 'js/pages/petid.js', 'js/vendor/qrcode.js', 'js/vendor/jsqr.js', 'js/demo/gas-browser.js', 'js/demo/backend.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API & CDN langsung ke jaringan
  // network-first untuk HTML & JS agar update cepat terpasang, fallback ke cache saat offline
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
