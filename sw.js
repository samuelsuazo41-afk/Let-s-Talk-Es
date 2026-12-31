// Let's Talk Spanish — Hablemos v0.1 service worker. Cache hablemos-v0.1.
const CACHE_NAME='hablemos-v0.1';
const URLS_TO_CACHE=['./','./index.html','./main.js','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png',
'./js/01-estado-config.js','./js/02-motor-frases.js','./js/03-minijoc-voz.js','./js/04-lectura-biblioteca.js','./js/05-metricas-produccion.js','./js/06-plantilla-accesibilidad.js',
'./data/idioma.json','./data/paquet_idioma.json','./data/textos_ui.json','./data/temes.json','./data/minijoc_frases.json','./data/banco_lectura.json','./data/tips.json','./data/biblioteca_emoji.json','./data/categories_emoji.json','./data/botiga_emoji.json','./data/diccionari_emoji.json','./data/esquema-v2.json','./data/gloses.json'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>Promise.allSettled(URLS_TO_CACHE.map(url=>cache.add(url)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(k=>k!==CACHE_NAME?caches.delete(k):null))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;const url=new URL(event.request.url);
 if(url.pathname.includes('/data/')){event.respondWith(caches.match(event.request).then(cached=>{const network=fetch(event.request).then(res=>{if(res&&res.ok){const clone=res.clone();caches.open(CACHE_NAME).then(c=>c.put(event.request,clone))}return res}).catch(()=>cached);return cached||network}));return}
 event.respondWith(fetch(event.request).then(res=>{if(res&&res.ok&&url.origin===self.location.origin){const clone=res.clone();caches.open(CACHE_NAME).then(c=>c.put(event.request,clone))}return res}).catch(()=>caches.match(event.request).then(r=>r||caches.match('./index.html'))));
});
