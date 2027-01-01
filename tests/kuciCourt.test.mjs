import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Batch},{kuciCourt},{apron},{Campus},{Guide},{plan,kuciGrid,metric}]=await modules(
  'world/mesh','world/kuciCourt','world/kuciApron','world/campus','content/guide','world/surveySites')
const world=createCampus(Campus)
const xy=(u,v)=>plan(kuciGrid,u,v)
const close=(a,b,d=.005)=>assert.ok(Math.abs(a-b)<d,`expected ${a} within ${d} of ${b}`)

test('the published trailer links still reach the buildings with the numbered doors',()=>{
  const guide=new Guide(world)
  for(const [no,id,former,name] of [[521,158053279,158053285,'KUCI Radio Station'],[522,158053306,158053305,'Arts Annex']]){
    const place=guide.get('b-'+id)
    assert.equal(place.no,String(no))
    assert.equal(place.name,name)
    assert.equal(place,guide.get('b-'+former))
    assert.equal(place.building.id,id)
    assert.equal(guide.places.filter(p=>p.no===String(no)).length,1)
    const {x,z}=place.entry
    assert.ok(world.free(x,z,1.5))
    close(world.deck(x,z),apron.level(...metric(kuciGrid,x,z)))
  }
})

test('the studio stair, diagonal curb and braced canopy stay on distinct grades',()=>{
  const g=new Batch()
  kuciCourt(g)
  assert.ok(g.pos.every(Number.isFinite))
  const model=g.mesh(new MeshBasicMaterial())
  for(const [u,v,y] of [[15.35,19.43,3.78],[14,22,3.89],[14,25.8,4.44],
    [4,27,4.55],[20,31,4.15],[20,37.6,4.08],[21,40,4.03]]){
    const [x,z]=xy(u,v),h=world.deck(x,z)
    close(h,y,.095)
    const ray=new Raycaster(new Vector3(x,h+.42,z),new Vector3(0,-1,0))
    const p=ray.intersectObject(model).find(hit=>hit.face.normal.y>.8)
    close(p.point.y,h,.018)
  }
  let sampled=0
  for(let u=2.19;u<24;u+=.37)for(let v=18.6;v<45.5;v+=.42){
    const h=apron.level(u,v)
    if(h===undefined)continue
    const [x,z]=xy(u,v)
    assert.ok(world.surface(x,z)<h-.019,`exposed soil at ${[u,v]}`)
    sampled++
  }
  assert.ok(sampled>2400)
})
