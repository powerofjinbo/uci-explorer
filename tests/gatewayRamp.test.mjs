import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'
const [{Campus},{via},{Batch},{Inscriptions},{library},{gatewayRamp},site,study,{libraryCartPath},{treeGround}]=await modules(
  'world/campus','world/terraces','world/mesh','world/craft','world/libraries','world/gatewayRamp','world/gatewayRampPlan','world/libraryPlan','world/libraryCart','world/trees')
const world=createCampus(Campus),g=new Batch()
gatewayRamp(g)
library(g,false,new Inscriptions(),new Batch())
const ramps=g.mesh(new MeshBasicMaterial({side:DoubleSide}))
const deck=(u,v,prev)=>world.deck(...via(u,v),prev)
const ray=(u,v,y,dir)=>{const [x,z]=via(u,v);return new Raycaster(new Vector3(x,y,z),new Vector3(...dir)).intersectObject(ramps,false)[0]}
const close=(x,y,tol,key)=>assert.ok(Math.abs(x-y)<tol,key+' was '+x+', expected '+y)
const centre=233.47
const west=[centre,-41.9],elbow=[centre,-16.37]
const entrance=[[250.8,-41.9],west,elbow,[229.56,-16.37],[229.56,-24.48],[228.58,-24.48],[213.83,-24.48]]

test('the upper tree pits follow the distinct shoulders beside the ramp and the cart path',()=>{
  const batch=new Batch()
  gatewayRamp(batch)
  libraryCartPath(batch)
  const beds=batch.mesh(new MeshBasicMaterial())
  for(const [x,z] of [[130.58,-190.27],[148.28,-177.63]]){
    const t=world.data.trees.find(t=>t[0]===x&&t[1]===z)
    assert.ok(t)
    const hit=new Raycaster(new Vector3(x,5,z),new Vector3(0,-1,0),0,1).intersectObject(beds,false)[0]
    close(hit?.point.y,treeGround(t,world),.002,[x,z])
  }
})

test('the side walk descends across the bank and turns into Gateway Plaza, independently of the stairs',()=>{
  // Midpoints sampled on transverse 3DEP strips, metres in the plaza grid.
  for(const [u,v,h] of [[233.5,-38,2.54],[233.5,-36,2.75],[233,-34,2.87],
    [233.5,-30,3.26],[233,-25,3.69],[233,-22,3.89],[233.5,-20,4.04],
    [233,-16,4.21],[230.5,-23,4.57],[228.5,-24.5,4.7],[223.8,-24.4,5.06]]){
    close(deck(u,v),h,.065,[u,v])
  }
  for(let v=-39.32;v<-18.1;v+=.325)for(const x of [232.69,centre,234.22]){
    const y=deck(x,v)
    close((deck(x,v+.13)-y)/.13,.0807,.003,[x,v])
    assert.ok(world.surface(...via(x,v))<y-.009,'ground above ramp '+[x,v])
  }
  const {east,west:w}=site.ramp
  for(const v of [-38,-32,-27,-19])for(const u of [w,east]){
    const [x,z]=via(u,v)
    assert.ok(world.blockedAt(x,z,deck(centre,v),.26),'missing rail collision at '+[u,v])
  }
})

function traverse(route){
  let y=deck(...route[0])
  for(let j=1;j<route.length;j++){
    const [u,v]=route[j-1],[a,b]=route[j]
    const n=Math.ceil(Math.hypot(a-u,b-v)/.095)
    for(let i=0;i<=n;i++){
      const x=u+(a-u)*i/n,z=v+(b-v)*i/n
      const p=via(x,z),h=world.deck(...p,y)
      close(h,y,.014,[x,z])
      assert.ok(world.free(...p,.39)&&!world.blockedAt(...p,h,.35),'obstruction '+[x,z,h])
      if(i%9===0||i===n){
        const hit=ray(x,z,h+.125,[0,-1,0])
        close(hit?.point.y,h,.019,[x,z])
        const above=ray(x,z,h+.06,[0,1,0])
        assert.ok(!above||above.distance>2.03,'overhang at '+[x,z,h,above?.point.y])
      }
      y=h
    }
  }
}

test('both directions from the Ring Mall walk to the two upper landings stay on the visible slab',()=>{
  for(const route of [entrance,[west,elbow,[227.51,-16.37]]]){
    traverse(route)
    traverse([...route].reverse())
  }
  close(deck(study.studySlope.end+.001,-24.44),study.studySlope.low,.001,'gallery end')
  close(deck(227.501,-16.121),deck(227.499,-16.121),.003,'upper plaza')
})
