import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [site,mat,{Inscriptions},{artStudio},{artStudioNixon},p]=await modules(
  'world/surveySites','world/mesh','world/craft','world/artStudio','world/artStudioNixon','world/artStudioPlan')
const grid=site.artStudioGrid
const close=(a,b,t=.003)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)
function point(x,h,z){
  const [u,v]=site.plan(grid,x,z)
  return new Vector3(u,h,v)
}
function model(build,near){
  const g=new mat.Batch()
  build(g,near?new Inscriptions():undefined)
  const mesh=g.mesh(new MeshBasicMaterial())
  const ray=(a,b)=>{
    const u=point(...a),d=point(...b).sub(u)
    const hit=new Raycaster(u,d.clone().normalize(),0,d.length()).intersectObject(mesh,false)[0]
    if(!hit)return
    const [x,z]=site.metric(grid,hit.point.x,hit.point.z)
    return {x,z,y:hit.point.y,kind:g.surface[hit.face.a]}
  }
  return {g,ray,down:(x,z,h=18)=>ray([x,h,z],[x,-4,z])?.y}
}
const studio=[model(artStudio,true),model(artStudio,false)]
const nixon=[model(artStudioNixon,true),model(artStudioNixon,false)]
test('722 and 720 share measured grid axes and keep separate identities and labels',()=>{
  const ref=site.surveys['722'],east=site.surveys[p.nixonId]
  assert.notEqual(ref,east)
  for(const [id,c,pair,survey] of [[168468700,'722',studio,ref],[171550895,'',nixon,east]]){
    const b={id,c,rooftop:[[1,2]]}
    assert.equal(site.registerBuilding(b),survey)
    assert.equal(survey.axis,grid)
    assert.equal(b.levels,2)
    assert.deepEqual(b.p,site.outlineAt(grid,survey.outline))
    close(b.base+b.h,survey.roof)
    assert.deepEqual([b.x,b.z],site.plan(grid,...survey.label))
    assert.equal(b.rooftop,undefined)
    for(const {g} of pair){
      assert.ok(g.pos.every(Number.isFinite))
      const n=g.normals,vertices=g.pos
      for(let k=0;k<n.length;k+=3){
        close(Math.hypot(n[k],n[k+1],n[k+2]),1)
        assert.ok(vertices[k+1]<survey.top+.003)
      }
    }
    assert.ok(pair[1].g.idx.length<pair[0].g.idx.length*.4)
  }
})
test('roof steps and the raised terrace survive at both drawing distances',()=>{
  for(const {down} of studio){
    close(down(-17,-9),4.645)
    close(down(-7,-4),8.643)
    close(down(-17,4),2.763)
    close(down(-17,12),5.781)
    close(down(7,7.7),8.643)
    close(down(-3.8,-24),5.347)
    assert.equal(down(6,-9),undefined)
    close(down(-9.27,-6.42),9.552,.027)
    close(down(-.91,6.53),10.459,.028)
    for(const z of [5.041,8.995,12.441])close(down(-3.347,z),8.643)
    close(down(-4.628,7.587),10.954,.02)
  }
  for(const {down} of nixon){
    close(down(22.4,7),8.586)
    close(down(28.477,-6.15),2.511)
    close(down(24.96,22.78),5.239)
    close(down(41,-27),5.137)
    close(down(31.18,3.71),7.379)
    close(down(29.701,9.042),8.629,.026)
    close(down(29.061,12.926),7.807)
    close(down(29.273,16.279),6.792)
    close(down(36.136,-18.78),6.672)
    close(down(31.822,-17.899),6.029)
    close(down(33.826,-19.091),6.557)
    assert.equal(down(11,1),undefined)
  }
})
test('gallery recess, walk-through bay and high window transoms match the two storeys',()=>{
  for(const {ray} of studio){
    assert.equal(ray([5,.6,5],[5,.6,14]),undefined)
    close(ray([3,5.993,2.23],[-2,5.993,2.23]).x,.68,.01)
    close(ray([3,.218,3.813],[-2,.218,3.813]).x,-1.909)
    close(ray([3,3.489,2.391],[-2,3.489,2.391]).x,.668)
    close(ray([-4.286,3.51,12.33],[-4.286,3.51,9.1]).z,9.452)
  }
  assert.equal(studio[0].ray([3,7.122,2.23],[-2,7.122,2.23]).kind,mat.ALUMINUM)
  assert.ok(studio[0].g.surface.includes(mat.LIGHT))
  assert.ok(studio[0].g.surface.includes(mat.STUDY_GLASS))
  for(const {ray} of nixon){
    close(ray([22,.14,19.828],[22,.14,16.854]).z,17.125)
    close(ray([30.123,3.11,-7.71],[24.776,3.11,-7.71]).x,p.terraceWall+.018)
    close(ray([30.09,4.82,-5.065],[25.112,4.82,-5.065]).x,p.terraceWall+.087)
  }
})
test('the ribbed soffit and trumpet-shaped pier rise above a clear entry stair',()=>{
  const {ray}=studio[0]
  const up=(x,z)=>ray([x,6,z],[x,9,z]).y
  close(up(7.734,6.34),p.slab+.252)
  close(up(7.734,5.938),p.slab)
  const a=ray([p.eastPier,2.2,6],[p.eastPier,2.2,p.middleRow])
  const b=ray([p.eastPier,7.86,6],[p.eastPier,7.86,p.middleRow])
  assert.ok(a.z-b.z>.36)
  const {left,right,count,foot,going,base}=p.stair
  for(const {down} of studio)for(let i=0;i<count;i++){
    const rise=(i+1)/count*(p.landing-base)
    close(down(.5*(left+right),foot-going*(i+.5),5),base+rise)
  }
})
