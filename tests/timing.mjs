import test from 'node:test'
import assert from 'node:assert/strict'
import {compute,defaults,laterForLunch,todayJP,trains} from '../app/timing.js'
import {busTimes} from '../app/waypoints.js'
test('Sun: preserve the proposed 12:46 and offer a longer meal without promising a bus seat',()=>{
 const r=compute(1,{start:'11:00',train:'12:46'})
 assert.equal(r.leave,'12:06')
 assert.equal(r.room,66)
 assert.deepEqual(r.bus,['14:30','15:00'])
 assert.equal(laterForLunch(1,{start:'11:00',train:'12:46'})[0],'13:22')
})
test('Tue: include the snowy walk and gate time even after a missed shuttle',()=>{
 for(const [start,room] of [['11:30',116],['11:45',101],['12:45',41]]){
  const r=compute(3,{start,train:'14:31'})
  assert.equal(r.room,room)
  assert.equal(r.leave,'14:01')
 }
 assert.equal(compute(3,{start:'12:45',train:'15:12'}).room,82)
 assert.equal(laterForLunch(3,{start:'12:45',train:'14:31'})[0],'16:00')
 assert.equal(compute(3,{start:'12:45',train:'16:00'}).room,130)
 assert.ok(compute(3,{start:'14:30',train:'14:31'}).room<0)
 for(const start of busTimes[3].split(' '))for(const [train] of trains[3]){
  const alt=laterForLunch(3,{start,train})
  if(alt)assert.ok(alt[0]>train&&compute(3,{start,train:alt[0]}).room>=90)
 }
})
test('Wed: budget against T2 station arrival, not the terminal stop',()=>{
 const r=compute(4,defaults[4])
 assert.equal(r.seat,'11:00')
 assert.equal(r.room,105)
 assert.equal(r.airport,224)
 assert.equal(laterForLunch(4,{start:'11:30',train:'12:35'}),null)
})
test('No invented train, bus or airport time for manual entries',()=>{
 assert.equal(compute(1,{start:'11:00',train:'12:47'}).row,undefined)
 assert.deepEqual(compute(1,{start:'11:00',train:'12:47'}).bus,[])
 assert.equal(compute(4,{start:'10:30',train:'12:47'}).airport,null)
 for(const train of ['24:00','09:61','',undefined])assert.equal(compute(1,{start:'11:00',train}),null)
})
test('Jump to today uses Japan time only during trip',()=>{
 assert.equal(todayJP(new Date('2027-01-15T14:59Z')),-1)
 assert.equal(todayJP(new Date('2027-01-15T15:00Z')),0)
 assert.equal(todayJP(new Date('2027-01-20T14:59Z')),4)
 assert.equal(todayJP(new Date('2027-01-20T15:00Z')),-1)
})
test('reserved Toki 77 and time for pickup',()=>{
 const r=compute(1,defaults[1])
 assert.deepEqual([r.row[0],r.row[1],r.leave],['13:22','14:33','12:42'])
})
