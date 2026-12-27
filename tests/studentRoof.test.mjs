import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,DoubleSide,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [site,{Section},f,plan,roof,{membrane,falls,membraneY},ceiling,{inside},balcony,
  {airExtracts,pyramid},{crystalTruss,crystalX,crystalV,frameTop},{eastPlant}]=await modules(
  'world/surveySites','world/construction','world/mesh','world/studentMainPlan',
  'world/studentMainRoof','world/studentMembrane','world/studentClerestory','world/campus',
  'world/studentBalcony','world/studentRoofFittings','world/studentTruss','world/studentNorthPlant')
const grid=site.studentMainGrid
const metric=(x,z)=>site.metric(grid,x,z)
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`)
function geometry(draw){
  const b=new f.Batch()
  draw(new Section(b,grid))
  return b.mesh(new MeshBasicMaterial({side:DoubleSide}))
}
function top(mesh,x,z,y=22){
  const [u,v]=site.plan(grid,x,z)
  return new Raycaster(new Vector3(u,y,v),new Vector3(0,-1,0)).intersectObject(mesh,false)[0]
}
const fields=Object.entries(roof.roofFields).map(([name,ring])=>{
  const net=falls[name]??falls.link
  const holes=name==='east'?[plan.skylight]:[]
  const mesh=geometry(s=>membrane(s,net,ring,'#ffffff',holes))
  return {name,net,ring,holes,mesh}
})
const area=ring=>Math.abs(ring.reduce((sum,[x,z],i)=>{
  const [a,b]=ring[(i+1)%ring.length]
  return sum+(x*b-z*a)/2
},0))

test('the seven roof fields stay continuous along the drainage diagonals and perimeter',()=>{
  let count=0
  for(const {net,ring,holes,mesh} of fields){
    const x=ring.map(p=>p[0]),z=ring.map(p=>p[1])
    const outer=ring.flat(),open=holes.flat(2)
    const box=[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]
    const height=(x,z)=>inside(x,z,outer)&&!(open.length&&inside(x,z,open))?membraneY(net,x,z):undefined
    const result=checkPaving(mesh,metric,height,box,.14387,.000075,.00003)
    count+=result.count
    assert.ok(result.count>500)
    const {position}=mesh.geometry.attributes
    let footprint=0
    const index=mesh.geometry.index.array
    for(let k=0;k<index.length;k+=3){
      const p=[0,1,2].map(i=>[position.getX(index[k+i]),position.getZ(index[k+i])])
      footprint+=area(p)
    }
    close(footprint,area(ring)-holes.reduce((n,p)=>n+area(p),0),.008)
  }
  assert.ok(count>300000)
})

test('the raised triangle and sunken balcony leave the lobby stairs and atrium open',()=>{
  const layer=geometry(s=>roof.mainRoof(s,true))
  for(const [x,z] of [[36.1,25.3],[38.6,32.2],[40.67,39.32],plan.cross(-1.53,-6.13)])
    assert.equal(top(layer,x,z),undefined)
  close(top(layer,-11.58,12.5).point.y,membraneY(falls.portal,-11.58,12.5))
  close(top(layer,-11.58,8.825).point.y,4.522)
  close(top(layer,-37.23,11.422).point.y,balcony.loungeY)
  const canopy=top(layer,balcony.canopy.x+.61,balcony.canopy.z-.135)
  assert.equal(layer.geometry.attributes.finish.getX(canopy.face.a),f.SAIL)
  assert.ok(canopy.point.y>balcony.loungeY+2.54)
})

test('food court return meets the portico pier and the long gallery on a common edge',()=>{
  const back=plan.cross(plan.westFoodU,plan.westFoodOut)
  const bend=plan.cross(plan.westFoodU,plan.westFoodIn)
  close(back[1],plan.galleryZ,.000001)
  close(Math.hypot(back[0]-bend[0],back[1]-bend[1]),plan.westFoodOut-plan.westFoodIn)
  close(area(plan.steppedRoof)+area(plan.westBalcony),area(plan.mainRoofOutline))
  assert.ok(area(plan.westBalcony)>60&&area(plan.westBalcony)<61)
  assert.deepEqual(plan.patioEdge.at(-1),back)
  const insideWalls=(u,v)=>plan.studentMainWalls.some(w=>inside(...plan.cross(u,v),w.flat()))
  assert.ok(insideWalls(1.081,6.13))
  assert.ok(!insideWalls(2.081,6.13))
})

test('only the inclined clerestory is glazing and the roof behind it drains both ways',()=>{
  const m=geometry(t=>ceiling.crystalMonitor(t,true))
  const {left,right,sill,head,bays}=ceiling.clerestory
  for(let i=0;i<bays;i++){
    const x=left+(right-left)*(i+.5)/bays
    for(let j=0;j<3;j++){
      const z=sill+(head-sill)*(j+.5)/3
      const hit=top(m,x,z)
      assert.equal(m.geometry.attributes.finish.getX(hit.face.a),f.GLASS)
      close(hit.point.y,ceiling.glassY(z))
      assert.ok(hit.face.normal.y>.8&&hit.face.normal.y<.86)
    }
  }
  for(const z of [-11.91,-10.799,-9.737,-7.913,-4.083,-2.347]){
    const q=top(m,-25.038,z)
    close(q.point.y,ceiling.monitorY(-25.038,z))
    assert.equal(m.geometry.attributes.finish.getX(q.face.a),f.MEMBRANE)
  }
  assert.ok(ceiling.monitorY(-28,-9.2)<ceiling.monitorY(-28,-2.34))
  assert.ok(ceiling.monitorY(-28,-9.2)<ceiling.monitorY(-28,-11.88))
})

test('all nine truss cells span the open plant and retain clear space below their top flanges',()=>{
  const m=geometry(t=>crystalTruss(t,true))
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=(crystalX[i]+crystalX[i+1])/2,z=(crystalV[j]+crystalV[j+1])/2
    close(top(m,x,z).point.y,frameTop)
    const beside=top(m,x+1.106,z)
    assert.ok(!beside||beside.point.y<frameTop-.561)
  }
})

test('the west cap follows four slopes and the east screen encloses a low roof',()=>{
  const m=geometry(s=>{airExtracts(s,true);eastPlant(s,true)})
  const {x,z,top:peak,slope}=pyramid
  for(const [a,b] of [[.47,1.18],[.71,-1.88],[-1.27,.271],[1.09,-.713]])
    close(top(m,x+a,z+b).point.y,peak-slope*Math.max(Math.abs(a),Math.abs(b)))
  for(const [a,b] of [[36.47,-5.852],[40.285,-1.68],[41.691,-.65]])assert.equal(top(m,a,b),undefined)
  close(top(m,37.177,1.735).point.y,6.543)
  close(top(m,41.075,2.413).point.y,6.429)
  close(top(m,37.831,-8.377).point.y,6.414)
})
