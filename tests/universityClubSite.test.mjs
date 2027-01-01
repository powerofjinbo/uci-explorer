import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},{Guide},{Motion,still},{Pathfinder},site,{Batch},{universityClub},layout]=await modules(
  'world/campus','content/guide','sim/motion','sim/pathfinder','world/surveySites',
  'world/mesh','world/universityClub','world/universityClubSite')
const w=createCampus(Campus),grid=site.universityClubGrid
const local=(u,v)=>site.plan(grid,u,v)
const point=(u,v)=>{const [x,z]=local(u,v);return {x,z}}
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,`${a} should be within ${tol} of ${b}`)
const material=new MeshBasicMaterial({side:DoubleSide})
const near=new Batch(),far=new Batch()
universityClub(near,undefined,new Batch())
universityClub(far)
const models=[near.mesh(material),far.mesh(material)]
function elevation(m,u,v,y){
  const [x,z]=local(u,v)
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0),0,8)
  return ray.intersectObject(m,false)[0]?.point.y
}
function walkSection(from,to,count){
  const m=new Motion(w)
  m.immersive=true
  m.lookAt(point(...from),point(...to))
  const [a,b]=from,[c,d]=to,length=Math.hypot(c-a,d-b)
  let steps=0
  for(let i=0;i<Math.floor((length/1.68+.065)*60);i++){
    const y=m.y
    m.step({...still(),forward:1},1/60)
    const delta=Math.abs(m.y-y)
    assert.ok(delta<.176)
    if(delta>.067)steps++
  }
  assert.equal(steps,count)
  const [x,z]=local(...to)
  assert.ok(Math.hypot(m.x-x,m.z-z)<.123,`from ${from} to ${to} stopped at ${site.metric(grid,m.x,m.z)}`)
}

test('the main walk, ten stair risers and patio support walking in both directions',()=>{
  for(const [a,b,count] of [
    [[-12.58,22.81],[-12.58,8.041],0],
    [[-11.985,-17.023],[-11.985,-5.146],10],
    [[-14.442,-8.99],[-20.728,-8.99],0],
  ]){
    walkSection(a,b,count)
    walkSection(b,a,count)
  }
})

test('survey elevations match both meshes and terrain stays beneath the walking surface',()=>{
  const samples=[
    [-12.42,7.809,13.862],[-12.58,13.42,13.984],[-12.526,20.97,14.238],
    [-12.078,-16.595,12.305],[-11.842,-11.808,13.83],[-22.573,-6.284,13.83],
  ]
  for(let j=0;j<9;j++)samples.push([-12.816,-15.18+3.05*(j+.5)/9,12.305+.1525*(1+j)])
  for(const [u,v,h] of samples){
    const p=local(u,v)
    close(w.deck(...p),h,.005)
    assert.ok(w.surface(...p)<h-.012)
    for(const m of models)close(elevation(m,u,v,h+.46),h,.017)
  }
  for(const [u,v] of [[-13.68,-14.108],[-10.29,-13.116],[-26.386,-12.05],[-28.77,-8.14],
    [-18.73,-6.57],[-22.934,-9.035],[-16.43,-6.09]]){
    assert.ok(!w.free(...local(u,v),.215))
  }
})

test('the path passes through the arbor and the open octagonal side of the gazebo',()=>{
  const {gazebo,trellis}=layout
  const q=(a,x,z)=>site.plan(a,x,z)
  for(const k of [-1,1])assert.ok(!w.free(...local(...q(trellis,0,.915*k)),.17))
  walkSection(q(trellis,-2,0),q(trellis,2,0),0)
  walkSection(q(gazebo,0,2.418),q(gazebo,0,0),1)
  for(const m of models){
    close(elevation(m,trellis.x,trellis.z,14),13.18,.01)
    for(const [v,h] of [[0,10.928],[2.407,10.766]]){
      const [x,z]=q(gazebo,0,v)
      close(w.deck(...local(x,z)),h)
      close(elevation(m,x,z,12),h)
    }
    close(elevation(m,...q(gazebo,0,1.59),16),13.592,.013)
  }
})

test('the directory points to the south entrance and the Ring Mall route uses the actual lawn stair',()=>{
  const club=new Guide(w).get('b-219172690')
  const [u,v]=site.metric(grid,club.entry.x,club.entry.z)
  close(u,-12.58)
  close(v,21.687)
  const router=new Pathfinder(w)
  const rear=router.find(point(6.67,-62.09),point(-11.98,-7.134))
  assert.ok(rear)
  let crossed=false
  for(let i=1;i<rear.length;i++){
    const a=rear[i-1],b=rear[i],distance=Math.hypot(b.x-a.x,b.z-a.z)
    for(let n=0;n<=distance*10;n++){
      const f=n/distance/10,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
      const [u,v]=site.metric(grid,x,z)
      if(v< -17.26)continue
      assert.ok(w.free(x,z,.319))
      if(v>=-15.18&&v<=-12.13){
        crossed=true
        assert.ok(u> -13.29&&u< -10.68)
      }
    }
  }
  assert.ok(crossed)
})

test('the delivery opening clears the low canopy and the graded apron meets the kitchen',()=>{
  for(const [x,z] of [[29.24,9.583],[33.363,10.696],[38.708,11.242],[37.15,14.487]]){
    const p=local(x,z),h=w.deck(...p)
    assert.ok(w.free(...p,.23))
    assert.ok(w.surface(...p)<h-.017)
    for(const m of models)close(elevation(m,x,z,h+.457),h,.004)
  }
  for(const m of models){
    close(elevation(m,33.314,7.211,18),15.73,.021)
    assert.ok(!w.free(...local(38.86,8.079),.212))
    assert.ok(!w.free(...local(38.86,15.078),.212))
  }
})
