/* Sala 360 Beta - service worker: caché versionada, todo local, funciona sin internet */
const CACHE='sala360b-f11-2026-12-31';
const FILES=["./", "index.html", "manifest.json", "css/app.css", "vendor/xlsx.mini.min.js", "vendor/zxing.min.js", "icons/icon-192.png", "icons/icon-512.png", "js/util.js", "js/datos.js", "js/modelo.js", "js/acciones.js", "js/vistas.js", "js/escaner.js", "js/excel.js", "js/venta.js", "js/informe.js", "js/envio.js", "docs/manual.html", "js/app.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sala360b-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* primero caché (rápido y offline); si hay red, refresca en segundo plano */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>{const net=fetch(e.request).then(n=>{if(n&&n.ok){const cp=n.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return n}).catch(()=>r);return r||net}))});
