import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [m,site,grade,map,{engineeringAnnexCourt}]=await modules(
  'world/mesh','world/engineeringAnnexSite','world/engineeringAnnexGrade','world/surveySites',
  'world/engineeringAnnexCourt')
const world=(u,v)=>map.plan(map.engineeringAnnexGrid,u,v)
const level=(u,v)=>site.engineeringAnnexLevel(...world(u,v))
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`)
const g=new m.Batch()
engineeringAnnexCourt(g)
const mesh=g.mesh(new MeshBasicMaterial())
function ray(u,v,y=13.54){
  const [x,z]=world(u,v)
  return new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0)).intersectObject(mesh,false)[0]
}

test('ground beneath both entrance ramps and every exterior tread follows the visible court',()=>{
  assert.ok(g.pos.every(Number.isFinite)&&g.normals.every(Number.isFinite))
  assert.ok(g.surface.includes(m.MOWN)&&g.surface.includes(m.ASPHALT))
  for(const f of grade.flights)for(let j=0;j<f.count-1;j++){
    const t=(grade.nosing(f,j)+grade.nosing(f,j+1))*.5,b=(f.left+f.right)*.5
    const [u,v]=f.along==='u'?[t,b]:[b,t]
    close(level(u,v),grade.tread(f,j))
    close(ray(u,v).point.y,grade.tread(f,j))
  }
  for(const [x,z,y] of [[1.42,-14,11.462],[1.42,-12,11.462],[10.881,-12.4,12.055],
      [11.132,-14,10.789],[31.662,-14,grade.sideRamp(31.662)],[5.83,41.34,grade.southRamp(5.83)]]){
    close(level(x,z),y)
    close(ray(x,z).point.y,y,.012)
  }
  for(const h of [grade.highRamp,grade.lowRamp]){
    for(let i=0;i<100;i++)assert.ok(Math.abs(h(i*.12)-h((i+1)*.12))<.011)
  }
})

test('door thresholds and field limits meet their measured levels',()=>{
  for(const [u,v,y] of [[8.49,-9.31,12.102],[6.52,8.985,12.102],[23.63,-12.56,11.54],
    [21.59,5.5,11.54],[29.68,5.5,11.54],[4.505,33.04,12.365],[29.64,33.04,12.365],
    [-1.935,36.631,12.365],[-8.22,39.15,12.365],[-12.727,33.577,12.361]]){
    close(level(u,v),y,.007)
  }
  for(const [u,v] of [[0,1],[25.4,-3],[25.4,22],[-8.5,29.94],[-19,22],[0,-19.4],[5,44.9],[49.3,21]]){
    assert.equal(level(u,v),undefined)
    assert.equal(site.underEngineeringAnnex(...world(u,v),13.54),13.54)
  }
  // Total survey polygon minus the three wall rings. A missed landing or
  // overlapping patch changes this integral even inside the fenced courts.
  close(site.field.faces.reduce((a,f)=>a-.5*f.det,0),1504.59445,.015)
})

test('the Rockwell, Gateway and Engineering Laboratory edges use common breakpoints',()=>{
  for(const [v,y] of grade.westStops)close(level(grade.westU(v),v),y)
  for(const [u,y] of grade.southStops.slice(1,-1))close(level(u,grade.southV-.00001),y)
  for(const [u,v,y] of [[-10.24,41.87579,12.123],[-7.085,41.87579,12.111],[-3.93,41.87579,12.15],
    [5.11843,41.87579,12.054],[35.69871,41.87579,11.188],[-13.71165,33.72782,12.316]])close(level(u,v),y)
})

test('the cutback clears the court across the terrain triangle diagonal',()=>{
  const at=(x,z)=>site.underEngineeringAnnex(x,z,17)
  for(const {a,b,c} of site.field.faces){
    const mid=i=>(a[i]+b[i]+c[i])/3
    const [x,z]=world(mid(0),mid(2))
    const left=Math.floor(x),top=Math.floor(z),u=x-left,v=z-top
    const y=u+v<1
      ?at(left,top)*(1-u-v)+at(left+1,top)*u+at(left,top+1)*v
      :at(left+1,top+1)*(u+v-1)+at(left+1,top)*(1-v)+at(left,top+1)*(1-u)
    assert.ok(y<mid(1)-.026,`terrain at ${mid(0)},${mid(2)}`)
    close(level(mid(0),mid(2)),mid(1),.003)
  }
})
