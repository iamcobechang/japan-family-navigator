import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, existsSync} from 'node:fs'
const read = name => JSON.parse(readFileSync(new URL('../data/'+name+'-v6.json',import.meta.url)))
const scenes=read('scenes'), photos=read('photos'), sources=read('sources')
test('all original scene IDs retain their trip dates and have operational steps, speech, recovery and sources',()=>{
  assert.deepEqual(scenes.map(s=>s.id),Array.from({length:32},(_,i)=>i+1))
  assert.deepEqual(['1/16','1/17','1/18','1/19','1/20'].map(day=>scenes.filter(s=>s.day===day).length),[6,7,6,6,7])
  for(const s of scenes){
    assert.ok(s.steps.length>=3 && s.steps.every(step=>step.length>6),String(s.id))
    for(const key of ['place','floor','jp','zh','recovery']) assert.ok(s[key],s.name)
    assert.ok(s.refs.length && s.refs.every(k=>sources[k]?.url.startsWith('https://')))
    assert.ok(s.photos.every(id=>photos[id]))
  }
})
test('every embedded photograph is local and carries traceable provenance and a redistribution licence',()=>{
  for(const p of Object.values(photos)){
    for(const key of ['author','original','licenseUrl','originalTitle','direction','equipment','place','floor','taken','checked']) assert.ok(p[key],p.title)
    assert.match(p.license,/^(CC (BY|BY-SA) [\d.]+|Public domain)$/)
    assert.ok(existsSync(new URL('../'+p.file,import.meta.url)))
  }
})
