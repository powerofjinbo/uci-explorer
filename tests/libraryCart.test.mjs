import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},{via},{Batch},{Inscriptions},{library},{libraryCartPath},{langsonEntries},{lane,laneY}]=await modules(
  'world/campus','world/terraces','world/mesh','world/craft','world/libraries','world/libraryCart','world/libraryPlan','world/libraryCartPlan')
const w=createCampus(Campus)
const g=new Batch()
libraryCartPath(g)
library(g,true,new Inscriptions(),new Batch())
const mesh=g.mesh(new MeshBasicMaterial({side:DoubleSide}))
const level=(u,v,previous)=>w.deck(...via(u,v),previous)
const hit=(u,v,h,y)=>{
  const [x,z]=via(u,v)
  return new Raycaster(new Vector3(x,h,z),new Vector3(0,y,0),0,2.12).intersectObject(mesh)[0]
}

test('the measured library lane rises out of the cut on the Langson side of Gateway Plaza',()=>{
  for(const [u,y] of [[180,1.81],[183,1.82],[210,2.15],[212,2.34],[214,2.53],
    [216,2.70],[218,2.83],[220,3.01],[224,3.32],[226,3.47],[228,3.6],[229.5,3.75],[233.5,4.14]]){
    const h=level(u,17.27,2.1)
    assert.ok(Math.abs(h-y)<.091,[u,h,y].join())
  }
  for(const e of langsonEntries){
    const p=via(e.u,17.144)
    assert.ok(w.deck(...p,5.58)>5.5)
    assert.ok(w.deck(...p,1.91)<2.22)
    assert.ok(w.deck(...p)>5.5)
  }
  assert.ok(Math.abs(laneY(lane.high)-4.06)<.02)
})

test('both tracks pass beneath the two flights with room above and a continuous running surface',()=>{
  for(const v of [16.795,17.318]){
    const path=[[176.15,v],[233.52,v],[233.52,15.517],[227.564,15.517]]
    for(const route of [path,[...path].reverse()]){
      let h=level(...route[0])
      for(let k=1;k<route.length;k++){
        const [a,b]=route[k-1],[p,q]=route[k],count=Math.ceil(Math.hypot(p-a,q-b)/.139)
        for(let j=0;j<=count;j++){
          const u=a+(p-a)*j/count,z=b+(q-b)*j/count
          const xy=via(u,z),y=level(u,z,h)
          assert.ok(Math.abs(y-h)<.025,'jump at '+[u,z,y,h])
          assert.ok(w.free(...xy,.354)&&!w.blockedAt(...xy,y,.32),'wall at '+[u,z,y])
          assert.ok(w.surface(...xy)<y-.01,'soil at '+[u,z,y,w.surface(...xy)])
          if((j%5===0||j===count)&&route===path){
            const under=hit(u,z,y+.11,-1),above=hit(u,z,y+.046,1)
            assert.ok(Math.abs(under?.point.y-y)<.013,'missing tread at '+[u,z,y,under?.point.y])
            assert.ok(!above||above.distance>2.035,'clearance at '+[u,z,y,above?.point.y])
          }
          h=y
        }
      }
    }
  }
})
