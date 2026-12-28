import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [{Campus},{Batch},{Section},{plan,metric,croulGrid},{forkWalk},fork,mall]=await modules(
  'world/campus','world/mesh','world/construction','world/surveySites','world/croulWalk',
  'world/croulFork','world/croulMall')
const point=(u,v)=>plan(croulGrid,u,v)
const world=createCampus(Campus)
const {forkLevel,forkStrips,walkFoot,eastPad,eastLevel}=fork
const close=(a,b,e=.002)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)

test('the two aggregate walks, island and flanking banks match the visible sloping triangles',()=>{
  const batch=new Batch()
  forkWalk(new Section(batch,croulGrid))
  const mesh=batch.mesh(new MeshBasicMaterial())
  const {count}=checkPaving(mesh,(x,z)=>metric(croulGrid,x,z),forkLevel,
    [27,54,-19.5,12.51],.064,.001,.00006)
  assert.ok(count>120000)
})

test('both walks descend continuously toward the north, with the earth grid below the paving',()=>{
  for(const {a,b,skins} of forkStrips){
    if(a.v>=fork.forkLip)continue
    assert.equal(skins.filter(m=>m==='oxide').length,2)
    for(const [i,skin] of skins.entries()){
      if(skin!=='oxide')continue
      let last
      for(let k=0;k<12;k++){
        const t=(k+.5)/12,v=a.v*(1-t)+b.v*t
        const at=j=>a.p[j].u*(1-t)+b.p[j].u*t
        for(const part of [.01,.25,.5,.75,.99]){
          const u=at(i)*(1-part)+at(i+1)*part
          const y=forkLevel(u,v)
          const [x,z]=point(u,v)
          close(world.deck(x,z),y)
          assert.ok(world.surface(x,z)<y-.007,'soil in paving at '+[u,v])
          if(part===.5){
            if(last!==undefined)assert.ok(y>last)
            last=y
          }
        }
      }
    }
  }
})

test('the split converges at the ring, the bicycle pad and the cast circular band',()=>{
  close(walkFoot,-19.5)
  for(let u=38.16;u<53.53;u+=.031)
    close(world.deck(...point(u,walkFoot)),forkLevel(u,walkFoot))
  for(const [u,v] of mall.rimArc){
    if(v>mall.mall.north+.00001)break
    close(forkLevel(u+.00002,v),mall.terracePlane(v))
  }
  const last=forkStrips.at(-1).b
  close(last.v,mall.mall.north)
  for(let x=last.p[0].u+.02;x<mall.mall.back;x+=.037)
    close(forkLevel(x,last.v),mall.walkGrade(x,last.v))
  for(let v=eastPad.v+.001;v<eastPad.d;v+=.018)
    close(forkLevel(eastPad.b+.0001,v),eastLevel(eastPad.b,v)+.02)
})
