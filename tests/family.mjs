import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {days,booked} from '../app/trip.js'
import {itinerary,busTimes,nextBus} from '../app/waypoints.js'
const photos=JSON.parse(readFileSync(new URL('../data/photos-v6.json',import.meta.url)))
test('Every checkpoint has an on-date scene, a visible cue, action, confirmation, recovery, and Japanese help',()=>{
 days.forEach((d,i)=>{
  const steps=itinerary(i,booked)
  assert.deepEqual(steps.length,[7,8,5,9,7][i])
  for(const [id,...row] of steps){
   assert.ok(d.stages.includes(id))
   assert.ok(row.slice(0,5).every(Boolean))
   if(row[5])assert.ok(photos[row[5]])
  }
 })
})
test('Shuttle directions, special January departures, midday gaps and final departures',()=>{
 assert.equal(busTimes[1].split(' ').length,26)
 assert.equal(busTimes[3].split(' ').length,26)
 assert.match(nextBus(1,'10:00'),/10:15、10:30/)
 assert.match(nextBus(1,'12:15'),/13:15/)
 assert.match(nextBus(3,'11:45'),/12:45/)
 assert.match(nextBus(3,'09:41'),/09:45/)
 assert.match(nextBus(3,'20:00'),/末班/)
 assert.match(nextBus(1,'20:30'),/末班/)
 assert.match(nextBus(1,''),/請輸入/)
})
test('Alternative hotel does not direct family to previous property',()=>{
 const h={stay16:{name:'A'},stay19:{name:'B'}}
 assert.doesNotMatch(JSON.stringify(days.map((_,i)=>itinerary(i,h))),/MIMARU|寿 2-8-12|田原町住宿|田原町寄物/)
})
import {stopsFor} from '../app/trip.js'
test('Hotel to airport transfer points match the confirmed or edited lodging',()=>{
 assert.deepEqual(stopsFor(days[4],booked),['stay19','tawara','metro','keisei','nrt'])
 for(const d of [3,4])assert.ok(!stopsFor(days[d],{stay19:{name:'other'}}).includes('tawara'))
})
