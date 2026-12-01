const C='porciya-v4',A=['./','index.html','data/catalog.js','js/plus.js','js/off.js','js/more.js','css/plus.css','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','images/kitchen.jpg','images/dish.jpg','images/bmi.jpg','images/plan.jpg','images/diary.jpg','images/protein.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
