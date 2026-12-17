const prefix='kintore-shohosen-v';
const cacheName=prefix+'509-selection';
const assets=['./','./index.html','./style.css','./script.js','./favicon.svg','./og.png','./manifest.webmanifest','./images/favicon.svg','./images/og.png','./images/og.png?v=504'];
const allowed=new Set(assets.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!allowed.has(request.url)||request.headers.has('range'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    let response;
    try{response=await fetch(request)}catch{return (await cache.match(request))||Response.error()}
    if(response.status===200&&!response.redirected&&response.type==='basic'&&!/no-store|private/i.test(response.headers.get('cache-control')||'')){
      try{await cache.put(request,response.clone())}catch{/* Return the network response even when storage is full. */}
    }
    return response;
  })());
});
