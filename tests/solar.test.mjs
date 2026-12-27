import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, PerspectiveCamera, Vector3 } from 'three'
import {modules} from './load.mjs'
const [{IrvineDay,CampusTime,Ephemeris,validDate,localDate},{Sky}]=await modules('world/ephemeris','world/sky')

// Reference events at 33.64593,-117.84274 from the USNO one-day service.
// Civil Pacific time. Rounded local minutes, lunar illumination at noon.
const cases=[
  ['05-06',358,768,1179,78],
  ['06-21',342,773,1205,49],
  ['12-21',412,710,1007,93],
  ['03-08',431,782,1134,74],
  ['11-01',371,695,1019,50],
  ['03-20',415,779,1143,4],
  ['09-23',400,764,1126,91],
]
test('Irvine astronomical day agrees with USNO, including the clock changes',()=>{
 const sky=new Ephemeris()
 for(const [date,rise,noon,set,percent] of cases){
    const day=new IrvineDay('2026-'+date)
    for(const [key,m] of Object.entries({rise,noon,set}))assert.ok(Math.abs(m-day.daylight[key])<=1,date+' '+key)
    sky.update(day.instant(720))
    assert.ok(Math.abs(sky.illumination*100-percent)<1.2)
    assert.ok(Math.abs(sky.earthToWorld.determinant()-1)<1e-6)
    const face=sky.moon.clone().negate().applyMatrix3(sky.worldToMoon)
    assert.ok(face.x>.979)
    assert.ok(sky.moonRadius>.0041&&sky.moonRadius<.0051)
    assert.ok(sky.sunRadius>.0045&&sky.sunRadius<.0048)
    sky.update(day.instant(noon))
    assert.ok(Math.abs(sky.sun.x)<.0024&&sky.sun.z>0)
    sky.update(day.instant(rise))
    assert.ok(sky.sun.x>.84&&Math.abs(sky.sun.y)<.011)
    sky.update(day.instant(set))
    assert.ok(sky.sun.x<-.84&&Math.abs(sky.sun.y)<.011)
    assert.equal(day.track.length,97)
 }
})
test('UTC playback and manual Pacific time handle the spring gap and fall fold',()=>{
 const t=new CampusTime()
 for(const [utc,wall] of [['2026-03-08T09:59Z',119],['2026-03-08T10:00Z',180],['2026-11-01T08:59Z',119],['2026-11-01T09:00Z',60]]){
   t.setInstant(Date.parse(utc))
   assert.equal(t.minutes,wall)
   assert.equal(localDate(t.utc).date,t.date)
 }
 t.minutes=94
 assert.equal(t.utc,Date.parse('2026-11-01T08:34Z'))
 t.date='2026-03-08'
 t.minutes=136
 assert.equal(t.minutes,196)
 assert.equal(t.day.next-t.day.midnight,23*3600000)
 t.date='2026-11-01'
 assert.equal(t.day.next-t.day.midnight,25*3600000)
 t.setInstant(t.day.next+15000)
 assert.equal(t.date,'2026-11-02')
 assert.equal(t.minutes,.25)
 assert.ok(!validDate('2026-02-29')&&validDate('2028-02-29'))
})
test('at the same wall time, winter and summer move both campus shadow cameras',()=>{
 const scene=new Scene(),sky=new Sky(scene)
 const camera=new PerspectiveCamera(62,1.6,.04,2000)
 const sample=date=>{
   sky.date=date
   sky.minutes=744
   sky.update(0,camera,new Vector3(81,4,-140),0,true)
   const d=light=>light.position.clone().sub(light.target.position).normalize()
   assert.ok(d(sky.light).dot(d(sky.closeSun))>.999999)
   assert.ok(d(sky.light).dot(sky.orbit.sun)>.999999)
   return sky.orbit.sun.y
 }
 assert.ok(sample('2026-06-21')-sample('2026-12-21')>.38)
})
