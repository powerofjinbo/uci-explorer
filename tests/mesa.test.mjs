import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},sites,M,{mesaBridge},{Batch},court]=await modules('world/campus',
  'world/surveySites','world/mesaSite','world/mesaBridge','world/mesh','world/studentSite')
const w=createCampus(Campus)
const span=w.bridges.find(b=>b.id===M.mesaID)
const world=(u,v)=>sites.plan(M.mesaGrid,u,v)
const close=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,`${a} differs from ${b}`)

test('the bowed Mesa truss and the gently cambered floor have separate elevations',()=>{
  const [left,right]=M.mainPiers
  const sections=M.mesaRows.filter(p=>p.u>left-.001&&p.u<right+.001)
  assert.equal(sections.length,17)
  close(right-left,38.862)
  close(M.mesaChord(51),1.20425)
  close(M.mesaGrade(51),-1.35787)
  assert.ok(M.mesaGrade(51)-M.mesaGrade(right)<.08)
  assert.ok(M.mesaChord(51)-M.mesaChord(left)>1.24)
  assert.equal(span.w,3.18)
  assert.ok(span.len>113.8&&span.len<114.1)
  for(const p of M.mesaRows){
    close(span.height(p.d),p.y)
    assert.ok(!w.obstacle(...world(p.u,p.v),.26,p.y+.2))
    if(p.u>left+.9&&p.u<right-.9){
      const q=world(p.u,p.v),ground=w.ground(...q)
      close(w.deck(...q,ground),ground)
      close(w.deck(...q,undefined,p.y-.05),ground)
      assert.ok(p.y-ground>5.56)
    }
  }
})

test('the landing mitres meet both ends of the gap in the Student Center rail',()=>{
  const end=M.mesaRows.at(-1)
  for(const r of [-M.mesaRadius,0,M.mesaRadius]){
    const [x,z]=world(...M.mesaEdge(end,r))
    const [u,v]=sites.metric(sites.studentGrid,x,z)
    close(v,court.westReturn)
    close(Math.abs(u-M.mesaLanding.u),Math.abs(r))
    close(w.deck(x,z),end.y)
    close(w.deck(...sites.plan(sites.studentGrid,u,v-.064)),end.y)
  }
  const {u,v}=M.mesaRows[0]
  assert.ok(Math.abs(w.ground(...world(u,v))-span.height(0))<.16)
})

test('the visible bridge floor follows the surveyed centre and both skew joins',()=>{
  const batch=new Batch()
  mesaBridge(w,batch)
  const mesh=batch.mesh(new MeshBasicMaterial())
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,3)
  for(const [i,b] of M.mesaRows.slice(1).entries()){
    const a=M.mesaRows[i]
    for(const r of [-.97,0,.97]){
      const [x,z]=M.mesaEdge(a,r),[X,Z]=M.mesaEdge(b,r)
      const [u,v]=world(.5*(x+X),.5*(z+Z))
      const center=(a.y+b.y)*.5
      if(!r)close(w.deck(u,v),center)
      ray.ray.origin.set(u,center+1,v)
      const hit=ray.intersectObject(mesh,false)[0]
      assert.ok(hit,'missing slab near station '+a.u)
      close(hit.point.y,w.deck(u,v),.002)
      assert.ok(hit.point.y>w.surface(u,v)+.035)
    }
  }
})
