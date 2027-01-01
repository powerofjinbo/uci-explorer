import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,plan,materials,hall,{Inscriptions}]=await modules('world/surveySites','world/crawfordHallPlan',
  'world/mesh','world/crawfordHall','world/craft')
const {crawfordHallGrid:g}=site
const {Batch,GLASS,LOUVER,MEMBRANE,PRECAST}=materials
const {arch,bay,crown,deck,gymPanel,gymRoof,gymU,gymV,gymWall,hallAt,hallPanel,hallRoof,hallV,linkRoof,linkU}=plan
const mat=new MeshBasicMaterial()
const build=make=>{
  const near=new Batch(),film=new Batch(),far=new Batch()
  make(near,new Inscriptions(),film)
  make(far)
  return {near,film,far}
}
const gym=build(hall.crawfordHall),link=build(hall.crawfordLink),santora=build(hall.crawfordSantora)
const all=[gym,link,santora]
const meshes=key=>all.map(b=>b[key]).filter(b=>b.idx.length).map(b=>b.mesh(mat))
const nearby=meshes('near'),distant=meshes('far')
const close=(x,y,epsilon=.004)=>assert.ok(Math.abs(x-y)<epsilon,x+' differs from '+y)

// Keep only the triangles that cross one level. Long scans stay exact and
// no longer test every return against the whole building.
function slice(mesh,y){
  const p=mesh.geometry.attributes.position,i=mesh.geometry.index.array,keep=[]
  for(let k=0;k<i.length;k+=3){
    const h=[p.getY(i[k]),p.getY(i[k+1]),p.getY(i[k+2])]
    if(Math.min(...h)<=y&&Math.max(...h)>=y)keep.push(i[k],i[k+1],i[k+2])
  }
  const cut=mesh.geometry.clone().setIndex(keep)
  cut.computeBoundingSphere()
  return new Mesh(cut,mat)
}
function rays(u,v,y,du,dv,dy,set=nearby){
  const [x,z]=site.plan(g,u,v)
  const way=new Vector3(g.c*du-g.s*dv,dy,g.s*du+g.c*dv).normalize()
  return new Raycaster(new Vector3(x,y,z),way).intersectObjects(set,false).map(({point,face,object})=>{
    const [u,v]=site.metric(g,point.x,point.z)
    return {u,v,y:point.y,finish:object.geometry.attributes.finish.getX(face.a)}
  })
}
const top=(u,v,set=nearby,y=25)=>rays(u,v,y,0,0,-1,set)[0]
// Look at the four gymnasium elevations. `a` runs to the right outside.
const views={
  north:{n:42,at:(a,y,set)=>-rays(-a,-26,y,0,1,0,set)[0].v-gymV},
  east:{n:25,at:(a,y,set)=>rays(40,-a,y,-1,0,0,set)[0].u-gymU},
  south:{n:42,at:(a,y,set)=>rays(a,24,y,0,-1,0,set)[0].v-gymV},
  west:{n:25,at:(a,y,set)=>-rays(-40,a,y,1,0,0,set)[0].u-gymU},
}
const bayAt=(n,i)=>(i-.5-n/2)*bay

test('three buildings are registered on one grid with their own heights and footprints',()=>{
  const city=JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url)))
  const found=[171170902,171170901,171170903].map(id=>city.buildings.find(b=>b.id===id))
  assert.equal(found[0].c,'903')
  const data=found.map(b=>site.registerBuilding(b))
  for(const d of data)assert.equal(d.axis,g)
  close(g.x,-490.643)
  close(g.z,-235.022)
  close(found[0].base,plan.lower)
  for(const b of found.slice(1))close(b.base,deck)
  assert.deepEqual(found.map(b=>b.levels),[3,1,1])
  assert.deepEqual(data.map(d=>d.groundWalls.length),[1,2,1])
  const extent=found.map(b=>{
    const p=Array.from({length:b.p.length/2},(_,i)=>site.metric(g,b.p[2*i],b.p[2*i+1]))
    return [0,1].flatMap(k=>[Math.min(...p.map(q=>q[k])),Math.max(...p.map(q=>q[k]))])
  })
  const want=[[-gymU-crown,gymU+crown,-gymV-crown,gymV+crown],[-linkU,linkU,gymV+crown,hallAt-hallV-crown],
    [-gymU-crown,gymU+crown,hallAt-hallV-crown,hallAt+hallV+crown]]
  extent.forEach((e,i)=>e.forEach((x,k)=>close(x,want[i][k],.02)))
  // The arch stays open between the two ground footprints of the link.
  const gap=data[1].groundWalls.map(p=>p.map(q=>q[1])).flat().sort((a,b)=>a-b)
  close(gap[4]-gap[3],2*arch.half)
})

test('every elevation repeats the 4.6 foot casting with one capsule and one joint a bay',()=>{
  close(bay,4.6*.3048)
  const level=[slice(nearby[0],7.3)]
  for(const {n,at} of Object.values(views)){
    let slots=0,joints=0,open=0,cut=0
    for(let a=-n*bay/2+.012;a<n*bay/2;a+=.024){
      const depth=at(a,7.3,level)
      const phase=Math.abs(((a/bay+n/2)%1)-.5)*bay
      const inside=depth<crown-.3&&phase<.3,joint=depth<crown-.3&&phase>.5
      if(inside&&!open)slots++
      if(joint&&!cut)joints++
      open=inside
      cut=joint
    }
    assert.equal(slots,n)
    // The two end joints belong to the corner castings.
    assert.ok(joints>=n-1&&joints<=n+1,joints+' joints on '+n+' bays')
  }
})

test('capsules are a foot wide, rounded and as deep as the photographs show',()=>{
  const {at}=views.north,a=bayAt(42,24)
  close(at(a,7.3),crown-.34)
  close(at(a+.145,7.3),crown-.34)
  assert.ok(at(a+.16,7.3)>crown-.03)
  assert.ok(at(a+.135,gymPanel.slotHigh-.02)>crown-.03,'the end of the slot is round')
  close(at(a,gymPanel.slotLow+.03),crown-.34)
  assert.ok(at(a+.3,gymPanel.slotLow-.03)<crown&&at(a+.3,gymPanel.slotLow-.03)>crown-.06)
  // Barrel faces fall away towards the joints.
  assert.ok(at(a+.4,7.3)-at(a+.6,7.3)>.04)
})

test('slender stems, shallow infill and flush spandrels follow the two calibrated photographs',()=>{
  const {at}=views.east
  const u=bayAt(25,13)
  close(at(u,3),gymWall)
  close(at(u+bay/2-.08,3),.64)
  close(at(u+bay/2-.15,3),gymWall)
  close(at(bayAt(25,3),4.8),.615)
  close(at(bayAt(25,3),4.2),gymWall)
  assert.ok(at(bayAt(25,3),5.6)>1,'the crown overhangs the spandrel')
  const flare=[4.9,5.1,5.3,5.42].map(y=>at(u+bay/2-.08,y))
  flare.forEach((d,i)=>assert.ok(!i||d>flare[i-1]+.01))
  close(flare[3],.826,.02)
})

test('doors, louvres and spandrels occupy the bays seen in the photographs',()=>{
  const kinds=(f,n)=>Array.from({length:n},(_,i)=>f(i+1))
  const list=(rows,k)=>rows.flatMap((b,i)=>b.kind===k?[i+1]:[])
  const north=kinds(hall.northBay,42),east=kinds(hall.eastBay,25),south=kinds(hall.southBay,42)
  assert.deepEqual(list(north,'spandrel'),[1,2,3,4,5,6,7,8])
  assert.deepEqual(list(north,'door'),[9,10,11,12,19,20,21,22,36])
  assert.equal(north.filter(b=>b.lit).length,26)
  assert.deepEqual(list(east,'spandrel'),[1,2,3,4,5])
  assert.deepEqual(list(east,'door'),[6,20])
  assert.deepEqual(list(east,'louver'),[21,22,23,24,25])
  assert.deepEqual(list(south,'open'),[18,19,20,21,22,23,24,25])
  const door=rays(-bayAt(42,36),-26,3.3,0,1,0)[0]
  assert.ok(-door.v-gymV>gymWall+.01&&-door.v-gymV<gymWall+.05)
  const slats=Array.from({length:30},(_,i)=>rays(40,-bayAt(25,23),2.6+i*.02,-1,0,0)[0].u-gymU)
  assert.ok(Math.max(...slats)-Math.min(...slats)>.04,'the louvre blades have depth')
  assert.ok(gym.far.surface.includes(LOUVER))
  // Glass stands behind a lit slot and precast behind its neighbour.
  assert.equal(rays(-bayAt(42,24),-26,7.3,0,1,0)[0].finish,GLASS)
  assert.equal(rays(-bayAt(42,38),-26,7.3,0,1,0)[0].finish,PRECAST)
})

test('both hipped roofs, their cove and the low link roof lie on the lidar planes',()=>{
  for(const set of [nearby,distant]){
    for(const k of [-1,1]){
      close(top(k*6,5,set).y,gymRoof.ridge-(gymRoof.ridge-gymRoof.eave)*5/(gymV+.13),.01)
      close(top(-6,k*12,set).y,gymRoof.ridge-(gymRoof.ridge-gymRoof.eave)*12/(gymV+.13),.01)
      close(top(k*22,5,set).y,gymRoof.ridge-(gymRoof.ridge-gymRoof.eave)*(22-gymRoof.half)/(gymU+.13-gymRoof.half),.01)
      close(top(9,hallAt+k*4,set).y,hallRoof.ridge-(hallRoof.ridge-hallRoof.eave)*4/(hallV+.13),.01)
      assert.equal(top(9,hallAt+k*4,set).finish,MEMBRANE)
    }
    close(top(3,28,set).y,linkRoof)
    // Mean levels of the returns on the shelf behind the crown.
    close(top(bay/2,-gymV-.48,set).y,9.36,.06)
    close(top(bay/2,-gymV-.95,set).y,9.24,.03)
    close(top(12.5*bay,hallAt+hallV+.48,set).y,6.18,.04)
    close(top(25.2,.02,set).y,11.305,.01)
    close(top(-19.2,13.9,set).y,11.22)
  }
  const heights=[24,25.2,26.6].map(u=>top(u,.3).y)
  assert.ok(heights[0]>heights[1]+.15&&heights[1]>heights[2]+.15,'the ventilator leans with the roof')
})

test('split stubs mark every grid line above the shelf',()=>{
  for(const i of [-15,-7,3,11,18]){
    close(top(i*bay+.08,-gymV-.24).y,gymPanel.stub)
    assert.ok(top(i*bay,-gymV-.24).y<gymPanel.stub-.35,'a groove splits the stub')
    close(top(i*bay+.08,hallAt+hallV+.24).y,hallPanel.stub)
    assert.ok(top((i+.5)*bay,-gymV-.24).y<gymPanel.stub-.2)
  }
})
