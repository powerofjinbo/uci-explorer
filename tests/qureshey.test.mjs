import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{qureshey},plan,{Inscriptions},shade,bonney]=await modules(
  'world/surveySites','world/mesh','world/qureshey','world/quresheyPlan',
  'world/craft','world/quresheyShade','world/bonneyPlan')
const grid=sites.quresheyGrid
const body=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch(),labels=new Inscriptions()
qureshey(body,labels,film)
qureshey(distant)
const mat=new MeshBasicMaterial()
const near=body.mesh(mat),far=distant.mesh(mat),windows=film.mesh(mat)
function ray(model,u,v,y,[du,h,dv]=[0,-1,0]){
  const [x,z]=sites.plan(grid,u,v)
  const dir=new Vector3(du*grid.c-dv*grid.s,h,du*grid.s+dv*grid.c).normalize()
  return new Raycaster(new Vector3(x,y,z),dir).intersectObject(model,false)[0]
}
function close(a,b,e=.013){
  assert.ok(Math.abs(a-b)<=e,a+' differs from '+b)
}
function top(model,u,v){
  const hit=ray(model,u,v,23)
  assert.ok(hit,'missing surface at '+[u,v])
  return hit.point.y
}
const finish=h=>h.object.geometry.attributes.finish.getX(h.face.a)

test('four separately pitched tile planes meet at the eccentric apex',()=>{
  for(const model of [near,far]){
    for(const [u,v,y] of [[-10.8,2,12.58],[-.94,-9,12.24],[12,1,12.15],[-5.94,8.03,12.64]]){
      close(top(model,u,v),y,.083)
      const hit=ray(model,u,v,20)
      assert.equal(finish(hit),mesh.PANTILES)
      assert.ok(hit.face.normal.y>.74)
    }
    close(top(model,-7.097,4.459),15.5,.065)
    close(top(model,8.57,10.95),14.103)
    close(top(model,5.912,-3),13.604)
    close(top(model,5.38,10.32),7.795)
    close(top(model,-13.171,-2.17),7.892)
  }
})

test('the glass curtain steps back by one bay above the name wall',()=>{
  const across=(m,v,y)=>ray(m,18,v,y,[-1,0,0])
  assert.equal(finish(across(near,1.15,5.2)),mesh.PLINTH_BLOCK)
  assert.equal(finish(across(windows,1.15,9.37)),mesh.GLASS)
  assert.equal(finish(across(windows,-7.3,5.2)),mesh.GLASS)
  assert.equal(finish(across(far,1.15,9.37)),mesh.GLASS)
  assert.equal(finish(across(far,-7.3,5.2)),mesh.GLASS)
  assert.ok(labels.items.some(item=>item.text==='ANISA QURESHEY'))
  const upper=across(near,1.15,9.37)
  assert.ok(upper.distance>across(windows,1.15,9.37).distance+.1)
})

test('road-facing basement lights are recessed beneath projecting rough block lintels',()=>{
  for(const m of [near,far]){
    const u=12.898
    const head=ray(m,u,-14,2.693,[0,0,1]),wall=ray(m,u+1.242,-14,1.845,[0,0,1])
    const pane=ray(m===far?far:windows,u,-14,1.845,[0,0,1])
    assert.equal(finish(head),mesh.PLINTH_BLOCK)
    assert.equal(finish(pane),mesh.GLASS)
    assert.ok(head.distance+.026<wall.distance)
    assert.ok(pane.distance>wall.distance+.154)
  }
})

test('a glazed vestibule and visible stair flight stand behind the courtyard entrance',()=>{
  const dir=[0,0,-1],u=5.406
  const glass=ray(windows,u,14,5.419,dir)
  close(glass.distance,1.986)
  assert.equal(finish(glass),mesh.SMOKED_GLASS)
  assert.equal(finish(ray(far,u,14,5.419,dir)),mesh.GLASS)
  assert.ok(ray(near,u,14,5.419,dir).distance>glass.distance+.56)
  close(ray(near,plan.stair.door+.3,12.214,4.7).point.y,4.063)
  const low=ray(near,4.17,10.921,6.32),high=ray(near,6.4,10.921,6.32)
  assert.ok(high.point.y-low.point.y>1.18)
})

test('folded fabric and its three narrow branches cover walkable space at both distances',()=>{
  for(const m of [near,far]){
    for(const path of shade.walks){
      for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[a,b]=path[i]
        for(const f of [.15,.38,.69,.92]){
          const u=x+f*(a-x),v=z+f*(b-z)
          const hit=ray(m,u,v,4.058,[0,1,0])
          assert.ok(hit&&hit.distance>=2.14&&hit.distance<2.58,'obstruction or missing roof at '+[u,v])
        }
      }
    }
    assert.equal(ray(m,12.95,20.337,9),undefined)
  }
  const valley=ray(near,5.81,15.49,9),ridge=ray(near,5.81,15.934,9)
  assert.equal(finish(valley),mesh.SAIL)
  assert.ok(ridge.point.y>valley.point.y+.075)
  assert.ok(far.geometry.index.count<near.geometry.index.count*.54)
})

test('the primary path meets Bonney door 1J while the two main building footprints remain separate',()=>{
  const end=sites.plan(grid,...shade.libraryWalk.at(-1))
  const target=sites.plan(sites.bonneyGrid,bonney.lobby.northDoor,bonney.lobby.back)
  close(end[0],target[0])
  close(end[1],target[1])
  const b={id:157979876,c:'506',base:2.31,h:11.28,rooftop:[]}
  const site=sites.registerBuilding(b)
  assert.equal(site.axis,grid)
  assert.equal(site.groundWalls.length,1+plan.mainPosts.length)
  assert.equal(b.rooftop,undefined)
  close(b.base,.363)
  assert.ok(site.top>plan.crown.y&&site.top<15.61)
})


test('both courtyard branch openings clear the posts at pedestrian height',()=>{
  for(const path of [shade.libraryWalk,shade.gardenWalk]){
    const [[x,z],[a,b]]=path
    const d=Math.hypot(a-x,b-z)
    const across=[(b-z)/d,0,(x-a)/d]
    for(const m of [near,far])for(const side of [1,-1]){
      const hit=ray(m,x,z,5.224,across.map(t=>t*side))
      assert.ok(hit)
      close(hit.distance,.947-.113/2,.008)
    }
    for(const [u,v] of plan.mainPosts)assert.ok(Math.hypot(u-x,v-z)>.93)
  }
})
