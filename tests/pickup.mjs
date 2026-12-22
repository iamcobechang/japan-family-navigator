import test from 'node:test'
import assert from 'node:assert/strict'
import {companion} from '../app/companion.js'
test('JR pickup kept separate per leg, local only',()=>{
 let html='',day=1
 const db={},els={}
 global.document={getElementById:id=>els[id]??={isConnected:true}}
 const app=companion({state:()=>({day}),load:(k,d)=>db[k]??d,save:(k,v)=>db[k]=v,modal:(t,h)=>html=h,link:(u,t)=>t})
 assert.match(app.panel(),/ticket1/)
 app.run('ticket1');assert.match(html,/13:22 → 14:33/)
 app.run('issued1');assert.match(html,/已取票/)
 day=3;app.run('ticket3');assert.match(html,/尚未核對訂單/)
 assert.match(app.panel(),/ticket3/)
 app.run('issued3');app.run('issued1');assert.match(html,/待取票/)
 app.run('ticket3');assert.match(html,/已取票/)
})
