/* Service Worker — يخلي التطبيق يشتغل أوفلاين بعد أول تحميل */
var CACHE = 'lawfirm-v5';
var ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/fonts.css',
  'css/app.css',
  'js/util.js',
  'js/db.js',
  'js/seed.js',
  'js/ui.js',
  'js/print.js',
  'js/view-dashboard.js',
  'js/view-clients.js',
  'js/view-cases.js',
  'js/view-case-page.js',
  'js/view-hearings.js',
  'js/view-documents.js',
  'js/view-settings.js',
  'js/lock.js',
  'js/app.js',
  'fonts/cairo-arabic-400.woff2',
  'fonts/cairo-latin-400.woff2',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(ASSETS).catch(function () {
        /* لو ملف واحد فشل، كمّل بالباقي */
        return Promise.all(ASSETS.map(function (u) { return c.add(u).catch(function () {}); }));
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      /* امسح كاشات النسخ القديمة من التطبيق ده بس.
         الدومين مشترك (mrsedik.github.io) مع تطبيقات تانية، فممنوع نمسح كاشاتها. */
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE && k.indexOf('lawfirm-') === 0;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('index.html').then(function (r) { return r || caches.match('./'); });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
    })
  );
});
