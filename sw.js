const CACHE = 'amecu-platform-v10';
const ROOT = self.registration.scope;
const CORE = ['index.html','manifest.webmanifest','pwa.js','clase01/index.html','clase02/index.html','clase03/index.html','clase04/index.html','clase14/index.html','clase15/index.html','clase14/icon-192.png','clase14/icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(path => new Request(new URL(path, ROOT), {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('amecu-platform-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(ROOT)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (url.pathname.endsWith('/')) url.pathname += 'index.html';
    const key = request.mode === 'navigate' ? new URL(url.pathname, url.origin).href : url.href;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') await cache.put(key, response.clone());
      return response;
    } catch {
      const saved = await cache.match(key);
      if (saved) return saved;
      if (request.mode === 'navigate') return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>AMECU sin conexión</title><body style="font:18px system-ui;padding:24px;color:#142f43"><h1>Sin conexión</h1><p>Esta clase todavía no está almacenada. Conéctate a internet para abrirla.</p><a href="'+ROOT+'index.html">Volver al menú AMECU</a></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
      return Response.error();
    }
  })());
});
