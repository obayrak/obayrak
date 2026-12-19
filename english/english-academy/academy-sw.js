const scope=self.registration.scope, prefix='english-academy:'+scope+':', cacheName=prefix+'phone-20261219a';
const files=['English_Academy_phone.html','index.html','academy.webmanifest','academy-192.png','academy-512.png'].map(x=>new URL(x,scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.search='';u.hash='';
 const target=u.href===scope?files[1]:u.href;
 if(files.includes(target))e.respondWith(caches.open(cacheName).then(c=>c.match(target)).then(hit=>hit||fetch(e.request)))
});
