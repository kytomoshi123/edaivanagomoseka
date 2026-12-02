const C='porciya-v10',A=['./','index.html','data/catalog.js','css/plus.css','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','images/kitchen.jpg','images/dish.jpg','images/bmi.jpg','images/plan.jpg','images/diary.jpg','images/protein.jpg','js/plus.js','js/off.js','js/more.js','js/extras.js','js/scan.js','js/remind.js','js/pz.js','js/photo.js','js/recipes.js','js/fridge.js','js/analytics.js','js/assistant.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(A.map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
if(u.hostname==='cdn.jsdelivr.net'&&(u.pathname.includes('/@zxing/')||u.pathname.includes('/@huggingface/'))){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n})));return}
if(u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))});
