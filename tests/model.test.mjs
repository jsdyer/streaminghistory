import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {filter,parallel,unique,chronology} from '../web/model.mjs'
const rows=JSON.parse(readFileSync('web/data/events.json'))
test('each milestone has a stable slug, explicit scope and evidence',()=>{
 assert.equal(unique(rows,'id').length,rows.length)
 for(const r of rows){
   assert.match(r.id,/^[a-z0-9-]+$/)
   assert.ok(r.sources.length && r.sources.every(url=>new URL(url).protocol==='https:'))
   assert.match(r.date,/^\d{4}(-\d\d(-\d\d)?)?$/)
   assert.ok(r.service && r.market && r.kind && r.title && r.detail)
 }
})
test('separate sale, closure and dated launch announcements',()=>{
 assert.equal(filter(rows,'rdio','Corporate','Acquisition')[0].date,'2015-12-23')
 assert.equal(filter(rows,'rdio','','Closure')[0].date,'2015-12-22')
 assert.deepEqual(filter(rows,'napster','Canada','Launch').map(r=>r.date),['2004-05','2015-11-02'])
 assert.equal(filter(rows,'CANADA spotify','Canada','Launch').some(r=>r.id==='spotify-canada'),true)
 assert.equal(filter(rows,'','','Listing').length>0,true)
})
test('comparison groups by service, including repeated events in a year',()=>{
 const list=[...rows,{date:'2035-02',service:'New'},{date:'2035-01',service:'New'}]
 const byYear=parallel(list,'Rdio','New')
 assert.deepEqual(byYear.get('2015')[0].map(r=>r.id),['rdio-end','rdio-sale'])
 assert.deepEqual(byYear.get('2035')[1].map(r=>r.date),['2035-01','2035-02'])
 assert.equal(byYear.has('2008'),false)
 assert.equal(chronology(list).at(-1).date,'2035-02')
 assert.equal(list.at(-1).date,'2035-01')
})
