importScripts('./gallery.js');
const CACHE='daimoku-v06';
const ASSETS=['./','./index.html','./style.css?v=06','./app.js?v=06','./practice.js?v=06','./art.js?v=06','./gallery.js?v=06','./season.js?v=06','./spring.jpg','./summer.jpg','./autumn.jpg','./winter.jpg','./manifest.json','./icon-192.png','./icon-512.png',...GALLERY.flatMap(a=>['./'+a.src,'./'+a.thumb])];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('daimoku-v')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(async()=>await caches.match('./index.html')));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
