import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,M,{Inscriptions},{steinhaus},hall]=await modules(
  'world/surveySites','world/mesh','world/craft','world/steinhaus','world/steinhausPlan')
const grid=sites.steinhausGrid
const detailed=new M.Batch(),simple=new M.Batch(),glass=new M.Batch()
steinhaus(detailed,new Inscriptions(),glass)
steinhaus(simple)
const material=new MeshBasicMaterial()
const near=detailed.mesh(material),far=simple.mesh(material),film=glass.mesh(material)
function ray(m,u,v,y,[i,j,k]){
  const [x,z]=sites.plan(grid,u,v)
  const d=new Vector3(grid.c*i-grid.s*k,j,grid.s*i+grid.c*k)
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(m,false)[0]
}
function down(m,u,v,y=42){
  const hit=ray(m,u,v,y,[0,-1,0])
  assert.ok(hit,'missing top at '+[u,v,y])
  return hit.point.y
}
const finish=p=>p.object.geometry.getAttribute('finish').getX(p.face.a)
function close(a,b,eps=.006){
  assert.ok(Math.abs(a-b)<eps,a+' differs from '+b)
}

test('the registered hall follows its surveyed axis, with separate pier collisions',()=>{
  const b=sites.surveys['502']
  assert.equal(b.axis,grid)
  close(grid.x,-195.105)
  close(grid.z,-33.421)
  close(grid.angle,-.01467,.00001)
  assert.equal(b.levels,5)
  assert.equal(b.groundWalls.length,21)
  assert.equal(Math.max(...b.groundWalls[0].map(p=>p[1])),hall.exhibit.front)
  assert.ok(Math.max(...b.groundWalls.flat().map(p=>p[1]))<hall.terrace.z-3)
})

test('the two hip pitches drain away from an open plant well',()=>{
  for(const m of [near,far]){
    for(const d of [-1,1]){
      for(const v of [5.3,8.2,10.85,12.79]){
        const hit=ray(m,-5.75,d*v,42,[0,-1,0])
        assert.equal(finish(hit),M.PANTILES)
        close(hit.point.y,26.307-.1847*v,.03)
      }
      for(const u of [18.5,19.93,21.61,22.376]){
        close(down(m,d*u,.525),32.268-.372*u,.048)
      }
    }
    close(down(m,-1,3.888),20.782)
    close(down(m,3.91,16.792),20.648)
    close(down(m,19.65,-6.9),28.198)
    close(down(m,21.39,-4.35),28.24)
  }
})

test('five open stack rims stand above the long ducts in both meshes',()=>{
  for(const m of [near,far]){
    for(const [u,v,r,h] of [[1.104,1.971,.986,27.515],[3.64,1.971,.986,27.515],
      [6.244,1.971,.986,27.515],[3.456,-2.367,.811,26.437],[5.582,-2.367,.811,26.437]]){
      close(down(m,u+r,v),h)
      assert.ok(down(m,u,v)<h-.8)
    }
    close(down(m,-7.3,-1.93),23.693,.053)
    close(down(m,-6.52,2.06),23.191,.053)
  }
})

test('the slotted gallery and roof guards stop at the plaza entry',()=>{
  for(const m of [near,far]){
    close(down(m,1.983,21.458),10.652)
    close(down(m,.482,18.444),21.761)
    close(down(m,11.03,21.458),hall.deck)
    close(down(m,25.831,20.88),hall.deck)
    const toe=ray(m,.58,24,9.784,[0,0,-1])
    const opening=ray(m,.58,24,10.349,[0,0,-1])
    close(24-toe.distance,21.702,.011)
    assert.ok(opening.distance>5.2,'solid fill above the toe')
    close(24-ray(m,11.03,24,10.017,[0,0,-1]).distance,18.72)
  }
})

test('three tiers of shading project past six-light end bays',()=>{
  for(const m of [near,far])for(const d of [-1,1]){
    for(const [i,h] of hall.shades.entries()){
      const start=h+.504
      close(down(m,d*(27.78+.071+.128*4),3.631,start),h+.027,.014)
      const hit=ray(m,d*30.6,3.631,hall.sills[i]+.642,[-d,0,0])
      assert.equal(finish(hit),M.GLASS)
      close(30.6-hit.distance,27.643)
    }
  }
  const slit=ray(near,28.167,3.631,13,[0,-1,0])
  assert.ok(slit.point.y<10,'sun shade blades close the gaps')
})

test('the south windows have separate glass and blinds in the detailed hall',()=>{
  for(const x of [-25.18,25.18]){
    const front=ray(film,x,21,11.21,[0,0,-1])
    assert.equal(finish(front),M.SMOKED_GLASS)
    close(21-front.distance,18.583)
    assert.ok(ray(near,x,21,11.21,[0,0,-1]).distance>front.distance+.046)
    const distant=ray(far,x,21,11.21,[0,0,-1])
    assert.equal(finish(distant),M.GLASS)
    close(distant.distance,front.distance)
  }
})

test('entry recesses connect both upper galleries to return flights',()=>{
  for(const d of [-1,1]){
    const u=20.568*d
    close(24-ray(near,u+2.323*d,24,11.042,[0,0,-1]).distance,19.392)
    assert.ok(ray(near,u-1.35*d,24,11.042,[0,0,-1]).distance>9.8)
    close(down(near,u,17.774,14.966),13.263)
    close(down(near,u,17.774,18.524),16.945)
    close(down(near,u,14.178,12.224),(13.263+hall.deck)/2)
    for(let j=0;j<10;j++){
      close(down(near,u,16.787-j*.234,11.825),hall.deck+(13.263-hall.deck)*(j+1)/20)
      close(down(near,u+d*1.376,14.681+j*.234,13.723),hall.deck+(13.263-hall.deck)*(j+11)/20)
    }
  }
})

test('the plaza cases share the outer column line and service doors sit a storey lower',()=>{
  for(const m of [near,far]){
    const cases=ray(m,-13.312,24,7.257,[0,0,-1])
    close(24-cases.distance,18.456)
    assert.equal(finish(cases),M.SANDED)
    const overhead=ray(m,-25.429,15.882,6.349,[0,1,0])
    close(overhead.point.y,9.195)
    const base=ray(m,-27.432,23,6.84,[0,0,-1]),flare=ray(m,-27.432,23,8.512,[0,0,-1])
    assert.ok(base.distance>flare.distance+.96)
    const loading=ray(m,12.111,-26,3.972,[0,0,1])
    assert.equal(finish(loading),M.LOUVER)
    close(26-loading.distance,13.842)
  }
})

test('both cast names use geometry and the distant hall drops fine fittings',()=>{
  const geo=near.geometry,finish=geo.getAttribute('finish'),positions=geo.getAttribute('position')
  let east=0,west=0
  for(let i=0;i<finish.count;i++)if(finish.getX(i)===M.BRONZE){
    const [u,v]=sites.metric(grid,positions.getX(i),positions.getZ(i))
    if(u>19.5&&v>19.21&&positions.getY(i)>12.75)east++
    if(u< -19.5&&v>21.66)west++
  }
  assert.ok(east>900&&west>900)
  assert.ok(simple.idx.length<detailed.idx.length*.45)
  for(const batch of [detailed,simple,glass]){
    assert.ok(batch.pos.every(Number.isFinite)&&batch.normals.every(Number.isFinite))
    const count=batch.surface.length
    assert.ok(batch.idx.every(i=>i<count))
  }
})
