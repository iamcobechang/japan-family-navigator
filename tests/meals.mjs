import test from 'node:test'
import assert from 'node:assert/strict'
import {menus,mealWindow,mealDecision,mealGuide,railGuide} from '../app/meals.js'
import {defaults,compute,trains} from '../app/timing.js'
const link=(url,title)=>'<a href="'+url+'">'+title+'</a>'
test('Outbound lunch ends at 12:06. Allow six minutes to queue or choose a later train',()=>{
 const check=wait=>mealWindow(1,{...defaults[1],train:'12:46'},'11:00',wait)
 assert.equal(check(0).available,66)
 assert.equal(check(6).deadline,'11:06')
 assert.equal(check(6).slack,0)
 assert.equal(check(7).slack,-1)
 assert.equal(check(0).leave,'12:06')
 assert.equal(mealWindow(1,{...defaults[1],train:'12:46'},'10:30',0).available,66)
 assert.equal(mealWindow(1,{...defaults[1],train:'13:46'},'11:00',0).available,126)
})
test('Return keeps the earlier 13:13 for comparison and budgets 90 min for meals',()=>{
 for(const [start,train,available] of [['11:30','13:13',38],['11:30','14:11',96],['11:45','14:11',81],['11:30','14:31',116],['11:45','14:31',101],['12:45','14:31',41]]){
  const s={start,train}
  const r=mealWindow(3,s,compute(3,s).seat,0)
  assert.equal(r.available,available)
  assert.equal(r.target,90)
 }
 assert.equal(mealWindow(3,defaults[3],'12:20',11).deadline,'12:31')
 assert.equal(mealWindow(3,defaults[3],'12:20',11).slack,0)
 assert.equal(mealWindow(3,defaults[3],'12:20',12).slack,-1)
})
test('Invalid queue or late arrival does not promise lunch',()=>{
 for(const w of [NaN,181,-1,1.5])assert.equal(mealWindow(1,{...defaults[1],train:'12:46'},'11:00',w),null)
 assert.match(mealDecision(3,defaults[3],'14:05',0),/別再等位/)
 assert.match(mealDecision(4,defaults[4],'12:00',0),/直接前往京成/)
 assert.equal(compute(4,{start:'23:59',train:'13:20'}),null)
})
test('Five days of restaurant cards retain sources, saved picks and published train references',()=>{
 menus.forEach((items,d)=>{
  const s=defaults[d],last=items.at(-1)
  const html=mealGuide(d,s,last.id,link,s?compute(d,s).seat:'',0)
  assert.equal(html.match(/<h3 lang="ja">([^<]+)/)[1],last.name)
  for(const place of items){
   assert.ok(html.includes(place.official.replaceAll('&','&amp;'))||html.includes(place.official))
   if(place.rating)assert.ok(html.includes(place.review))
  }
  assert.doesNotMatch(html,/undefined|NaN/)
 })
 const rail=railGuide(defaults,link)
 for(const d of [1,3])for(const [t,a,n,page] of trains[d])assert.ok(rail.includes(t)&&rail.includes(a)&&rail.includes(n)&&rail.includes(page))
})
