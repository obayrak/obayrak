/* Graded Reading Library: offline support. Serves the saved copy instantly, then checks for a newer version in the background. */
const CACHE='grl-v1';
const FILES=['Reading.html','reading.webmanifest','reading-icon-192.png','reading-icon-512.png'];
const url=f=>new URL(f,self.registration.scope.replace(/[^/]*$/,'')).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(url(f),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('grl-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.hash='';u.search='';
 const target=FILES.map(url).find(f=>f===u.href);
 if(!target)return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);const hit=await c.match(target);
  const fresh=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r&&r.ok)c.put(target,r.clone());return r}).catch(()=>null);
  if(hit){e.waitUntil(fresh);return hit}
  return (await fresh)||new Response('Offline',{status:503});
 })());
});
