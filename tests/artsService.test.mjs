import assert from 'node:assert/strict'
import {test} from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,art,{artTechnology},{artsServiceCourt},{Batch},{Inscriptions}]=await modules(
  'world/campus','world/surveySites','world/artTechnologyPlan','world/artTechnology','world/artsServiceCourt','world/mesh','world/craft')
const campus=createCampus(Campus)
const build=render=>{
  const g=new Batch()
  render(g)
  return g.mesh(new MeshBasicMaterial())
}
const height=(mesh,x,z,from)=>new Raycaster(new Vector3(x,from,z),new Vector3(0,-1,0)).intersectObject(mesh,false)[0]?.point.y
const close=(a,b,tolerance,x,z)=>assert.ok(Math.abs(a-b)<tolerance,JSON.stringify({x,z,actual:a,expected:b}))

test('the service lane runs down to the studio and the courtyard surface follows the measured grade',()=>{
  const lane=build(artsServiceCourt)
  for(const [u,v,y] of [
    [-23,-74.48,-.44],[0,-74.48,-.89],[10,-74.48,-1.05],[35,-74.48,-1.47],
    [-23,-58,-.47],[-10,-58,-.58],[10,-58,-.98],[20,-58,-1.07],[35,-58,-1.24],
    [-23,-35,-.67],[0,-35,-.87],[10,-35,-.98],[20,-35,-1.15],[35,-35,-1.24],
  ]){
    const [x,z]=sites.plan(sites.artStudioGrid,u+.037,v-.057)
    const d=campus.deck(x,z)
    close(d,y,.062,u,v)
    close(height(lane,x,z,d+.07),d,.033,u,v)
  }
  for(const u of [-21,-10,0,11,20]){
    const sample=v=>campus.deck(...sites.plan(sites.artStudioGrid,u,v))
    close(sample(-31.29),sample(-31.27),.012,u,-31.28)
  }
})

test('the stair to the studios climbs and descends all five flights without dropping through a landing',()=>{
  const building=build(g=>artTechnology(g,new Inscriptions(),new Batch()))
  const {flightHead:start,flightRun:run,risers,wellFloor,slot}=art
  const edges=[wellFloor.rear,art.halfLanding,art.landings[0],art.floors[1],art.landings[1],art.floors[2]]
  const path=[[-24,8.63,wellFloor.rear]]
  for(const [i,n] of risers.entries()){
    const left=i%2===0,u=left?slot.west+.77:slot.eastBlock-.72
    for(let k=1;k<n;k++)path.push([u,start+run*(left?n-k-.5:k-.5),edges[i]+(edges[i+1]-edges[i])*k/n])
    for(const x of [u,(slot.west+slot.eastBlock)/2])path.push([x,left?4.32:9.44,edges[i+1]])
  }
  for(const itinerary of [path,[...path].reverse()]){
    let prev=itinerary[0][2]
    for(const [u,v,y] of itinerary){
      const [x,z]=sites.plan(sites.artTechnologyGrid,u,v)
      const d=campus.deck(x,z,prev)
      close(d,y,.004,u,v)
      close(height(building,x,z,d+.12),d,.004,u,v)
      close(prev,d,.19,u,v)
      prev=d
    }
  }
})
