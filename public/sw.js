const CACHE='yaro-chess-shell-v28';
const CORE=['/','/manifest.webmanifest','/icons/yaro-chess.svg'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const response=await fetch('/');
  if(!response.ok)throw new Error('YARO CHESS app shell is unavailable.');
  await cache.put('/',response.clone());
  const html=await response.clone().text();
  const assets=[...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
   .map(match=>match[1])
   .filter(path=>path.startsWith('/')&&!path.startsWith('//'));
  await Promise.allSettled([...new Set(assets)].map(async path=>{
   const asset=await fetch(path);
   if(asset.ok)await cache.put(path,asset);
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(key=>key.startsWith('yaro-chess-')&&key!==CACHE).map(key=>caches.delete(key))))
  .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const url=new URL(request.url);
  const networkFirst=request.mode==='navigate'||url.pathname==='/sw.js';
  const cached=await caches.match(request);
  if(cached&&!networkFirst)return cached;
  try{
   const response=await fetch(request);
   if(response.ok){
    try{const cache=await caches.open(CACHE);await cache.put(request,response.clone())}catch{}
   }
   return response;
  }catch{
   if(cached)return cached;
   return new Response('YARO CHESS is offline and this resource is not cached.',{status:503,statusText:'Offline'});
  }
 })());
});
