/* Offline copy of English_middle school.html only; no other page of the site is touched.
   The saved copy opens at once, and a newer version is fetched in the background
   for the next opening. Nothing needs changing here when the HTML is updated. */
const CACHE='middle-school-offline';
const PAGE=new URL('English_middle%20school.html',self.location).href;
const FILES=[PAGE,...['middle-school.webmanifest','middle-school-icon-192.png','middle-school-icon-512.png'].map(f=>new URL(f,self.location).href)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.search='';u.hash='';
 if(!FILES.includes(u.href))return;
 const fresh=fetch(u.href,{cache:'no-cache'}).then(async r=>{
  if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(u.href,copy)).catch(()=>{}))}
  return r;
 });
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith(caches.open(CACHE).then(c=>c.match(u.href)).then(hit=>hit||fresh));
});
