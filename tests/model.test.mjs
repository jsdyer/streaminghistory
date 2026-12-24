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
import {bounds,launchGaps} from '../web/model.mjs'
const {pairs}=JSON.parse(readFileSync('web/data/settings.json'))
test('early Internet and Canadian recording history remain discoverable',()=>{
 assert.equal(chronology(rows)[0].date,'1992-03')
 assert.equal(filter(rows,'concert australia')[0].id,'mbone-concert')
 assert.equal(filter(rows,'puretracks','Canada')[0].date,'2003-10')
 assert.deepEqual(filter(rows,'ZIK','Canada').map(r=>r.id),['archambaultzik','zik-launch','zik-notice'])
 for(const row of rows)assert.ok(bounds(row.date)[0]<=bounds(row.date)[1])
})
test('date ranges preserve uncertainty and use calendar days across leap years',()=>{
 const result=launchGaps(rows,pairs)
 assert.equal(result.length,pairs.length)
 assert.equal(bounds('2024-02')[1]-bounds('2024-02')[0],28)
 assert.equal(bounds('2023')[1]-bounds('2023')[0],364)
 assert.throws(()=>bounds('2024-02-30'))
 assert.deepEqual(result.filter(r=>r.us.id==='spotify-us').map(r=>[r.min,r.max]),[[1157,1187]])
 assert.deepEqual(result.filter(r=>r.us.id==='itunes-us').map(r=>[r.min,r.max]),[[584,584]])
 assert.throws(()=>launchGaps(rows,[{...pairs[0],us:'missing'}]))
 assert.throws(()=>launchGaps(rows,[{label:'test',us:'play-free-us',canada:'play-canada'}]))
})
