import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const read=path=>readFileSync(new URL('../'+path,import.meta.url))
test('service worker installs locally, then serves every file and a cold navigation with no network',async()=>{
 const scope='https://test.invalid/family/'
 const files=new Map(),events={}
 let connected=true
 const cache={
  put:async (request,response)=>files.set(request.url,response),
  match:async key=>files.get(key)?.clone(),
  keys:async()=>Array.from(files.keys())
 }
 const self={location:new URL(scope),registration:{scope},clients:{claim(){}},skipWaiting(){},addEventListener:(k,fn)=>events[k]=fn}
 const context=vm.createContext({self,URL,Request,Response,Set,Promise,
  importScripts:path=>vm.runInContext(read(path).toString(),context),
  caches:{open:async()=>cache,keys:async()=>[],delete:async()=>{}},
  fetch:async req=>{
   assert.ok(connected)
   assert.ok(req.url.startsWith(scope))
   return new Response(read(req.url.slice(scope.length)||'index.html'))
  }
 })
 vm.runInContext(read('sw.js').toString(),context)
 let pending
 const waitUntil=p=>{pending=p}
 for(const name of ['install','activate']){events[name]({waitUntil});await pending}
 connected=false
 let ready=false
 events.message({data:{type:'check'},ports:[{postMessage:x=>{ready=x.ready}}],waitUntil})
 await pending
 assert.equal(ready,true)
 const paths=self.TRIP_ASSETS
 for(const path of ['app/timing.js','app/companion.js','app/companion.css'])assert.ok(paths.includes(path))
 for(const path of ['',...paths]){
  pending=undefined
  events.fetch({request:{method:'GET',mode:path?'cors':'navigate',url:scope+path,headers:new Headers()},respondWith:waitUntil})
  assert.deepEqual(Buffer.from(await (await pending).arrayBuffer()),read(path||'index.html'))
 }
})
