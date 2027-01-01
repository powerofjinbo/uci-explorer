import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial, Raycaster, Vector3} from 'three'
import {createCampus, modules} from './load.mjs'

const [{Campus},site,{Section},mesh,{universityClub}]=await modules(
  'world/campus','world/surveySites','world/construction','world/mesh','world/universityClub')
const world=createCampus(Campus),grid=site.universityClubGrid
const g=new mesh.Batch(),film=new mesh.Batch(),coarse=new mesh.Batch(),signs=[]
universityClub(g,{put:(pose,angle,text,width)=>signs.push({pose,angle,text,width})},film)
universityClub(coarse)
const m=new MeshBasicMaterial(),near=g.mesh(m),far=coarse.mesh(m),glass=film.mesh(m)
const point=new Section(g,grid).at
const pos=(u,v)=>site.plan(grid,u,v)
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,`${a} should be within ${tol} of ${b}`)
function cast(model,start,end) {
  const a=new Vector3(...point(...start)),d=new Vector3(...point(...end)).sub(a)
  const limit=d.length()
  return new Raycaster(a,d.normalize(),0,limit).intersectObject(model,false)[0]
}
const roof=(model,u,v)=>cast(model,[u,32,v],[u,12,v])?.point.y

test('801 uses a stepped footprint with a clear two-pier portico',()=>{
  const b=world.byNumber.get('801')
  assert.equal(b.id,219172690)
  assert.equal(b.levels,1)
  close(b.base,13.855)
  close(b.base+b.h,17.778,.005)
  assert.equal(b.rooftop,undefined)
  for(const [x,z] of [[-12.58,8.3],[-12.58,12.88],[-11.47,11.4],[-18.73,-6.57],[16,-10.2]]){
    assert.ok(world.free(...pos(x,z),.22))
  }
  for(const [x,z] of [[-15.06,12.87],[-10.1,12.87],[-12.58,7.18],[-19.31,10.13],[0,-17],[27,4.68]]){
    assert.ok(!world.free(...pos(x,z),.22))
  }
})

test('near and distant roofs agree with samples of the six tiled pitches and the service opening',()=>{
  // Local u, v and absolute elevation from 3DEP returns. Include the
  // chimney and low membrane, which do not follow their adjoining hips.
  const samples=[
    [5.629,-9.909,19.53],[.049,-4.298,19.52],[-5.757,-9.812,19.1],[.332,-16.093,18.92],
    [-16.467,-4.457,17.87],[-22.9,-4.31,18.48],[-28.546,.882,20.46],[-18.086,1.237,18.59],
    [13.161,17.947,17.8],[7.666,11.401,18.2],[18.725,11.255,18.29],
    [12.695,5.13,19.09],[15.098,5.671,19.05],[22.4,-5.524,17.28],
    [-12.551,10.403,19.46],[-12.275,-2.186,19.37],[-12.594,4.294,19.39],
  ]
  for(const [x,z,y] of samples){
    close(roof(near,x,z),y,.109)
    close(roof(far,x,z),y,.109)
    close(roof(near,x,z),roof(far,x,z),.042)
  }
  for(const model of [near,far]){
    for(const [x,z,y] of [[.418,-9.607,23.269],[-22.823,.715,21.954],[13.307,11.268,22.109]]){
      close(roof(model,x+.034,z+.012),y,.058)
    }
    for(const z of [.987,7.217])close(roof(model,-12.317,z),18.393,.018)
  }
})

test('the central sightline passes both glazed thresholds and the memorial returns behind the piers',()=>{
  const a=[-12.114,15.38,14.07],b=[-12.114,15.38,-6.5]
  assert.equal(cast(near,a,b),undefined)
  close(cast(glass,a,b)?.distance,6.608)
  close(cast(glass,b,a)?.distance,2.398)
  close(cast(far,a,b)?.distance,6.608)
  close(cast(far,b,a)?.distance,2.398)
  assert.equal(signs.filter(s=>s.text==='University Club').length,2)
  assert.ok(signs.some(s=>s.text==='Dorothy Grannis Sullivan Memorial'))
  for(const {pose:[x,y,z],angle,width} of signs){
    const [u,v]=site.metric(grid,x,z)
    close(angle,grid.angle)
    close(v,width>4?8.223:10.646,.005)
    for(const k of [-.498,0,.498]){
      const t=u+k*width
      close(cast(near,[t,y,v+.1],[t,y,v-.07])?.distance,.126,.004)
    }
  }
})

test('three pairs of north windows share a sill above the lawn and look into the vaulted ballroom',()=>{
  for(const x of [-6.19,-3.005,-1.01,1.507,4.544,6.851]){
    const a=[x,15.532,-18.1],b=[x,15.532,-.97]
    close(cast(glass,a,b)?.distance,1.046)
    close(cast(far,a,b)?.distance,1.046)
    assert.ok(cast(near,a,b)?.distance>14)
    close(cast(near,[x,13.53,-18.1],[x,13.53,-16])?.distance,1.037)
  }
  close(cast(near,[2.79,15.21,-11.46],[2.79,22,-11.46])?.point.y,20.093,.045)
})
