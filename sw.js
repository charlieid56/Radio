// Service worker di Carlo Idotta Radio: rende la radio installabile come app.
// Salva solo la pagina (non la musica), così si apre anche con rete lenta.
const CACHE = 'idotta-radio-v1';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // musica, archive.org e tutto il resto: passano diretti, senza toccarli
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // pagina e file della radio: prima la rete (versione aggiornata), se manca usa la copia salvata
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
