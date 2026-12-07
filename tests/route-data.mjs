import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {days,extras,places,linesFor,resolvePlace,validStay} from '../app/trip.js'
const read=name=>JSON.parse(readFileSync(new URL('../data/'+name+'-v6.json',import.meta.url)))
const tracks=read('tracks'), records=[...read('scenes'),...extras]
test('daily journey visits all 32 IDs and lodging or transfer operations once',()=>{
 const ids=days.flatMap(d=>d.stages)
 assert.equal(new Set(ids).size,records.length)
 for(const d of days)for(const id of d.stages){const s=records.find(s=>s.id===id);assert.equal(s.day,d.date);assert.ok(resolvePlace(s.place))}
})
test('rail shapes follow the scheduled outbound and return stations',()=>{
 const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
 for(const [i,from,to] of [[0,'nrt','keisei'],[1,'ueno','yuzawa'],[3,'yuzawa','ueno'],[4,'keisei','nrt']]){
 const line=linesFor(days[i],tracks,{}).find(l=>l.kind==='rail' && dist(l.points[0],places[from].coord)<.005);assert.ok(line.points.length>20)
 assert.ok(dist(line.points[0],places[from].coord)<.005 && dist(line.points.at(-1),places[to].coord)<.005)}
})
test('two replaceable nights have independent addresses and no fabricated location',()=>{
 const a=validStay('甲','上野','',''), b=validStay('乙','','35.7','139.8')
 assert.deepEqual(resolvePlace('stay19',{stay16:a,stay19:b}).coord,[139.8,35.7])
 assert.equal(resolvePlace('stay16',{stay16:a,stay19:b}).coord,null)
 assert.throws(()=>validStay('甲','','','139'));assert.throws(()=>validStay('甲','','abc','139'))
})
test('offline geography contains the travel region, four close-ups and measured terrain tile bytes',()=>{
 const areas=read('maps');assert.equal(Object.keys(areas).length,5)
 const index=JSON.parse(readFileSync(new URL('../assets/maps/terrain.json',import.meta.url)))
 const raw=readFileSync(new URL('../assets/maps/terrain.bin',import.meta.url))
 for(const [offset,size] of Object.values(index)){assert.ok(size>50 && offset+size<=raw.length);assert.equal(raw.subarray(offset+1,offset+4).toString(),'PNG')}
 for(const p of Object.values(places).filter(p=>p.coord)){const [x,y]=p.coord;assert.ok(Object.entries(areas).some(([k,{bbox:[w,s,e,n]}])=>k!=='region'&&x>w&&x<e&&y>s&&y<n),p.name)}
})
