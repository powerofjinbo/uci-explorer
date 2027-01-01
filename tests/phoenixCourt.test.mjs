import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},{Pathfinder},m,{phoenixGrid,plan},{phoenixCourt},site,p]=await modules(
  'world/campus','sim/pathfinder','world/mesh','world/surveySites','world/phoenixCourt',
  'world/phoenixSite','world/phoenixPlan')
const w=createCampus(Campus)
const g=new m.Batch()
phoenixCourt(g)
const surface=g.mesh(new MeshBasicMaterial())
const close=(actual,expected,eps=.001)=>assert.ok(Math.abs(actual-expected)<eps,
  `${actual} should be within ${eps} of ${expected}`)
const at=(u,v)=>plan(phoenixGrid,u,v)
const hit=(x,z,high=5)=>new Raycaster(new Vector3(x,high,z),new Vector3(0,-1,0),0,high-2)
  .intersectObject(surface,false)[0]
const point=([x,z])=>({x,z})

test('204 keeps the surveyed plan separate from its two recessed entrances',()=>{
  const b=w.data.buildings.find(b=>b.c==='204')
  close(b.base,4.692)
  assert.equal(b.levels,1)
  const outline=p.phoenixOutline.flatMap(([u,v])=>at(u,v))
  assert.equal(outline.length,b.p.length)
  outline.forEach((q,i)=>close(q,b.p[i]))
  for(const [u,v] of [[p.west,-2.242],[p.lowGlass,4.357]]){
    const [x,z]=at(u-.445,v)
    assert.ok(w.free(x,z,.3)&&!w.blockedAt(x,z,w.deck(x,z),.3))
    close(w.deck(x,z),4.692,.035)
    assert.ok(!w.free(...at(u+.13,v),.02))
  }
  for(const q of [[-18.183,p.beamLine(-18.183)],[-4.686,7.156],[9.788,-7.033]])
    assert.ok(!w.free(...at(...q),.117))
})

test('the two seven-riser flights meet the same lower path without a terrain wedge',()=>{
  for(let i=0;i<=7;i++){
    const d=(i-.5)*site.tread,y=site.lip-i*site.rise
    for(const [x,z] of [[174.93,site.turnZ+d],[site.turnX-d,38.81],[site.turnX-d,40.819]]){
      assert.ok(w.free(x,z,.28)&&!w.blockedAt(x,z,y,.28))
      close(w.deck(x,z),y,.017)
      close(hit(x,z).point.y,w.deck(x,z),.011)
    }
  }
  for(const {a,b,c} of site.phoenixGrade.faces){
    for(const point of [a,b,c,a.map((v,k)=>(v+b[k]+c[k])/3)]){
      const [u,y,v]=point
      assert.ok(w.surface(...at(u,v))<y-.02)
    }
  }
  for(const [x,z] of [[172,36],[177.1,43.1],[179.44,44.565],[182.031,49.014]]){
    const level=site.phoenixLevel(x,z)
    assert.ok(level>3.255&&level<3.475)
    close(hit(x,z).point.y,level,.01)
    close(w.deck(x,z),level)
  }
})

test('the guard rails follow the upper coping above the lower path',()=>{
  for(const [j,path] of site.guards.entries()){
    const levels=j===0?[4.38,4.46,4.545,4.545]:[4.545,4.545,4.504]
    for(let k=1;k<path.length;k++){
      const a=path[k-1],b=path[k]
      const q=at((a[0]+b[0])/2,(a[1]+b[1])/2)
      const rail=hit(...q,5.82)
      close(rail?.point.y,(levels[k-1]+levels[k])/2+1.076,.012)
    }
  }
})

test('the cycleway reaches the inner loop and terrace furniture leaves room for pedestrians',()=>{
  const bike=w.data.paths.find(path=>path.k==='bike'&&path.p[0]===141.293)
  assert.ok(bike&&bike.widths.length===bike.p.length/2)
  close(bike.p[1],36.932)
  assert.ok(!w.data.trees.some(([x,z])=>x===175&&z===36))
  for(const [u,v] of [...site.tables,...site.bins,...site.shadeCorners]){
    const [x,z]=at(u,v),y=site.phoenixLevel(x,z)
    assert.ok(Number.isFinite(y)&&w.blockedAt(x,z,y,.17))
  }
  for(const [i,[u,v]] of site.tables.entries()){
    for(const [a,b] of site.tables.slice(i+1))assert.ok(Math.hypot(u-a,v-b)>2.022)
  }
  const crown=hit(...at(-34.63,-4.501),11)
  close(crown.point.y,9.187)
  assert.ok(g.idx.length/3<13000)
  assert.ok(g.pos.every(Number.isFinite)&&g.normals.every(Number.isFinite))
})

test('routes from the shelter to both doors stay level at the terrace and clear both rails',()=>{
  const nav=new Pathfinder(w)
  const [a,b]=site.approach[0]
  const shelter=at((a[0]+b[0])/2,(a[2]+b[2])/2)
  const west=at(-15.811,-2.242),side=at(-4.388,4.357)
  for(const [start,end,steps] of [[shelter,west,0],[shelter,side,0],
    [[174.93,38.395],west,7],[[177.557,38.815],side,7],[[177.873,40.719],west,7]]){
    const route=nav.find(point(start),point(end))
    assert.ok(route?.length>1)
    let count=0,y=w.deck(...start)
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*13)
      for(let j=1;j<=n;j++){
        const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,h=w.deck(x,z)
        assert.ok(w.free(x,z,.273)&&!w.blockedAt(x,z,h,.273))
        assert.ok(Math.abs(h-y)<.176)
        if(Math.abs(h-y)>.111)count++
        y=h
      }
    }
    assert.equal(count,steps)
  }
})
