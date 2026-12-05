// The generated list and digest identify the precise offline release.
importScripts('./offline-assets.js')
const scope=new URL(self.registration.scope).pathname
const prefix='jfn6:'+scope+':',key=prefix+self.TRIP_RELEASE
const files=new Set(self.TRIP_ASSETS.map(p=>new URL(p,self.registration.scope).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 try{
  for(let i=0;i<self.TRIP_ASSETS.length;i+=8){
   await Promise.all(self.TRIP_ASSETS.slice(i,i+8).map(async path=>{
    const req=new Request(new URL(path,self.registration.scope),{cache:'reload'})
    // Static hosts can canonicalize index.html to the directory URL.
    const res=await fetch(path==='index.html'?new Request(self.registration.scope,{cache:'reload'}):req)
    if(!res.ok||res.redirected)throw Error('offline asset '+path)
    await cache.put(req,res)
   }))
  }
  await self.skipWaiting()
 }catch(e){await caches.delete(key);throw e}
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==key)await caches.delete(id)
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{if(e.data?.type==='check')e.waitUntil((async()=>{const c=await caches.open(key),stored=await c.keys();e.ports[0]?.postMessage({ready:stored.length===files.size,version:self.TRIP_RELEASE})})())})
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const base=new URL(self.registration.scope)
 const atEntry=req.mode==='navigate'&&(url.pathname===base.pathname||url.pathname===base.pathname+'index.html')
 if(!atEntry&&!files.has(url.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(key),hit=await cache.match(atEntry?new URL('index.html',base).href:req.url)
  if(!hit)return fetch(req)
  const range=req.headers.get('Range')
  if(range&&url.pathname.endsWith('.mp3')){
   const bytes=await hit.arrayBuffer(),m=/^bytes=(\d+)-(\d*)$/.exec(range)
   if(m){const a=+m[1],b=m[2]?Math.min(+m[2],bytes.byteLength-1):bytes.byteLength-1
    if(a>b)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}})
    return new Response(bytes.slice(a,b+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(b-a+1),'Content-Range':'bytes '+a+'-'+b+'/'+bytes.byteLength}})
   }
  }
  return hit
 })())
})
