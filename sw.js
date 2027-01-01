const version='kaifan-v25'
const files=['logos/lidl.svg','logos/aldi.svg','logos/jumbo.png','logos/dirk.ico','logos/ah.png','logos/toko.svg','./','index.html','app.js','style.css','prices.json','manifest.webmanifest','icon.svg','192.png','512.png','bricolage-grotesque-latin-wght-normal.woff2','dm-sans-latin-wght-normal.woff2',...Array.from({length:83},(_,i)=>i+'.webp')]
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kaifan-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(version).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request))))}
