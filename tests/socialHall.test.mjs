import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial, Raycaster, Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},site,plan,{trenchHeight},materials,{socialHall},{Inscriptions}]=await modules(
  'world/campus','world/surveySites','world/socialPlan','world/socialSite','world/mesh','world/socialHall','world/craft')
const {socialHallGrid:grid}=site
const {Batch,AGED_BRONZE,ALUMINUM,BRONZE,FORMED,GLASS,PANTILES}=materials
const {capY,hallU,hallRoof}=plan
const world=createCampus(Campus)
const near=new Batch(),far=new Batch(),text=new Inscriptions()
socialHall(near,text)
socialHall(far)
const mat=new MeshBasicMaterial()
const hall=near.mesh(mat),distant=far.mesh(mat)
const position=(u,v)=>site.plan(grid,u,v)
function rays(u,v,y,du,dv,dy,mesh=hall){
  const [x,z]=position(u,v)
  const direction=new Vector3(grid.c*du-grid.s*dv,dy,grid.s*du+grid.c*dv)
  return new Raycaster(new Vector3(x,y,z),direction).intersectObject(mesh,false).map(({point,face})=>{
    const [u,v]=site.metric(grid,point.x,point.z)
    return {u,v,y:point.y,finish:mesh.geometry.attributes.finish.getX(face.a)}
  })
}
const top=(u,v,mesh)=>rays(u,v,21,0,0,-1,mesh)[0]
function close(a,b,epsilon=.006){
  assert.ok(Math.abs(a-b)<epsilon,a+' differs from '+b)
}

test('Hall 100 has four triple doors with sills following the two landings and slopes',()=>{
  assert.equal(world.data.buildings.find(b=>b.id===157979885).c,'200')
  assert.equal(text.items.filter(item=>item.text==='100').length,4)
  assert.equal(near.surface.includes(GLASS),false)
  for(const v of [-1,1])for(const center of [-5.154,5.642]){
    for(const offset of [-.937,0,.937]){
      const x=center+offset,h=trenchHeight(hallU+x)
      const p=position(x,8.235*v)
      close(world.deck(...p),h)
      assert.equal(world.obstacle(...p,.24,h),undefined)
      assert.ok(world.obstacle(...position(x,8.078*v),.24,h))
      const threshold=rays(x,7.934*v,h+.41,0,0,-1)[0]
      assert.equal(threshold.finish,ALUMINUM)
      close(threshold.y,h+.015,.014)
      for(const mesh of [hall,distant]){
        const door=rays(x+.113,9.331*v,h+1.245,0,-v,0,mesh)[0]
        assert.equal(door.finish,AGED_BRONZE)
        close(door.v*v,7.868)
      }
    }
    assert.ok(world.obstacle(...position(0,8.42*v),.24,6))
  }
  close(trenchHeight(hallU-5.154),5.014)
  close(trenchHeight(hallU+6.579),6.191)
})

test('projecting legs and mitred soffits preserve a deep opening at all four corners',()=>{
  for(const i of [-1,1])for(const j of [-1,1]){
    const pier=rays(7.506*i,10.11*j,8.131,0,-j,0)[0]
    close(pier.v*j,9.097)
    const open=rays(8.387*i,10.11*j,8.131,0,-j,0)[0]
    close(open.v*j,7.867)
    for(const mesh of [hall,distant]){
      for(const [x,z] of [[7.908,7.936],[8.229,8.183],[8.056,8.265]]){
        const cap=rays(x*i,z*j,7.428,0,0,1,mesh)[0]
        assert.equal(cap.finish,FORMED)
        close(cap.y,9.613)
      }
      for(const [x,z] of [[8.189,8.59],[8.59,8.189],[8.763,8.803]]){
        const soffit=rays(x*i,z*j,7.428,0,0,1,mesh)[0]
        assert.equal(soffit.finish,FORMED)
        close(soffit.y,9.613+(Math.max(x,z)-8.307)/(9.097-8.307)*1.068)
      }
      close(rays(6.187*i,8.59*j,7.428,0,0,1,mesh)[0].y,9.439+(8.59-7.951)/(9.097-7.951)*1.242)
    }
    assert.equal(world.obstacle(...position(8.356*i,8.502*j),.24,6),undefined)
    assert.ok(world.obstacle(...position(8.356*i,7.835*j),.24,6))
  }
})

test('both service walls carry raised bronze names and the offset service door',()=>{
  for(const k of [-1,1]){
    // Each side has its own outward-facing frame.
    const door=rays(k*10.24,-4.53*k,7.346,-k,0,0)[0]
    close(door.u*k,8.497)
    const wall=rays(k*10.24,-.455*k,7.846,-k,0,0)[0]
    close(wall.u*k,8.545)
    const counts=[0,0]
    const pos=near.pos,m=near.surface
    for(let i=0;i<m.length;i++){
      if(m[i]!==BRONZE)continue
      const [u]=site.metric(grid,pos[i*3],pos[i*3+2])
      if(k*u<8.546)continue
      counts[pos[i*3+1]>8.5?1:0]++
    }
    assert.ok(counts[0]>100&&counts[1]>30)
  }
})

test('the hip is centred on the recovered apex and the coping remains level in both meshes',()=>{
  const k=-.001623
  for(const mesh of [hall,distant]){
    for(const [x,z] of [[1.129,-.077],[-5.113,2.404],[7.694,1.53],[-2.74,-6.98],[-.29,4.712]]){
      const a=x*Math.cos(k)+z*Math.sin(k),b=z*Math.cos(k)-x*Math.sin(k)
      const h=top(x+.048074,z-.030288,mesh)
      close(h.y,hallRoof-.289062*Math.max(Math.abs(a),Math.abs(b)))
      assert.equal(h.finish,PANTILES)
    }
    for(const k of [-1,1])close(top(8.84*k,2.47,mesh).y,capY)
  }
  assert.ok(far.idx.length<near.idx.length*.28)
  for(const batch of [near,far]){
    const n=batch.normals
    for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99)
  }
})
