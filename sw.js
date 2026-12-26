// Cache the public code/assets of this build only. Never intercept sign-in,
// page navigation, accounts, private documents, queries or uploaded files.
const version='zhe-static-8.0.0';
const root=new URL(self.registration.scope);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('zhe-static-')&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname)||u.search||r.mode==='navigate')return;
 const path=u.pathname.slice(root.pathname.length);
 if(!/^(?:lib\/[^?]+|(?:app|campus|paper|seven|eight|plus|recognize|practice|learn|study)\.js|styles\.css|icon-(?:192|512|maskable)\.png|sample\/(?:example\.(?:pdf|json)|quiz\.json|coop7\.json))$/.test(path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  try{
   const result=await fetch(r);
   if(result.status===200&&!result.redirected&&!/text\/html/i.test(result.headers.get('Content-Type')||'')&&!/no-store/i.test(result.headers.get('Cache-Control')||'')){
    try{await cache.put(r,result.clone())}catch{}
   }
   return result;
  }catch(e){const cached=await cache.match(r);if(cached)return cached;throw e}
 })());
});
