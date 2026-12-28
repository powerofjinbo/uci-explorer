import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [s,m,site,{mstbCourt},p,a,{mstbVines},{random}]=await modules(
  'world/surveySites','world/mesh','world/mstbSite','world/mstbCourt',
  'world/mstbPlan','world/mstbApproach','world/mstbVines','world/campus',
)
const plan=(u,v)=>s.plan(s.mstbGrid,u,v)
const level=(u,v)=>site.mstbLevel(...plan(u,v))
const close=(actual,expected,tolerance=.0002)=>
  assert.ok(Math.abs(actual-expected)<tolerance,actual+' vs '+expected)
const field=site.mstbField

test('the 415 surface meets both principal pairs and both end doors at the sill',()=>{
  for(const sign of [-1,1])for(const offset of [-.976,0,.976]){
    close(level(sign*p.doorCentre+offset,-p.longWall+p.doorDepth-.005),p.floor-.018)
    close(level(sign*(p.shortWall-p.doorDepth+.005),offset),p.floor-.018)
    assert.equal(level(sign*p.doorCentre+offset,-p.longWall+p.doorDepth+.005),undefined)
    assert.equal(level(sign*(p.shortWall-p.doorDepth-.005),offset),undefined)
  }
  assert.equal(level(0,0),undefined)
  assert.equal(level(-32.716,-40.137),undefined)
  assert.equal(level(0,-43),undefined)
  assert.equal(level(0,21),undefined)
  const wall=a.wallLine(-16)
  assert.ok(level(-16,wall+.18)>level(-16,wall-.18)+.28)
  assert.equal(site.approachBeds.length,4)
  assert.equal(site.mstbBeds.length,8)
  for(const border of [site.westTurf,...site.approachBeds,...site.mstbBeds])
    for(const [u,v] of border)assert.ok(Number.isFinite(level(u,v)),u+','+v)
})

test('the through walk, both flanks and four approaches pass smoothly into the porch',()=>{
  for(const path of [
    [[-18.81,-38.221],[-1.35,-29.78],[-1.35,-17.903]],
    [[40.128,.43],[44.99,.43],[45.084,-20.52],[44.151,-24.773],[1.526,-24.773],[1.526,-17.902]],
    [[-46.8,0],[-40.088,0]],
    [[13.914,-34.84],[13.914,-24.011]],
    [[26.6,-30.35],[26.6,-24.01]],
    [[2.948,-37.431],[2.948,-24.01]],
    [[-3.42,-37.431],[-3.42,-24.01]],
    [[-46.818,-25.346],[45.427,-25.346]],
  ]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i]
      const n=Math.ceil(Math.hypot(u-x,v-z)/.1)
      let previous=level(x,z)
      for(let j=1;j<=n;j++){
        const q=x+(u-x)*j/n,r=z+(v-z)*j/n,y=level(q,r)
        assert.ok(Math.abs(y-previous)<.021,'break in grade near '+q+','+r)
        previous=y
      }
    }
  }
})

test('each grade triangle matches the rendered paving, lawn, planting pocket or retaining wall',()=>{
  const g=new m.Batch()
  mstbCourt(g)
  assert.ok(g.pos.every(Number.isFinite))
  const normals=g.normals
  for(let i=0;i<normals.length;i+=3)
    assert.ok(Math.hypot(normals[i],normals[i+1],normals[i+2])>.99)
  const model=g.mesh(new MeshBasicMaterial()),finish=model.geometry.getAttribute('finish')
  const materials={step:m.MOWN,earth:m.MULCH,curb:m.SANDED,walk:m.CONCRETE,stone:m.EXPOSED,road:m.EXPOSED}
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  for(const {a,b,c,finish:kind} of field.faces){
    const [u,y,v]=a.map((h,i)=>(h+b[i]+c[i])/3)
    close(level(u,v),y)
    const [x,z]=plan(u,v)
    ray.ray.origin.set(x,y+.055,z)
    const hits=ray.intersectObject(model,false)
    assert.ok(hits.length,'missing face '+u+','+v)
    close(hits[0].point.y,y,.017)
    // A paving joint or a bicycle stand's footplate can sit on top.
    const ground=hits.find(hit=>finish.getX(hit.face.a)===materials[kind])
    assert.ok(ground,'missing '+kind+' near '+u+','+v)
    close(ground.point.y,y)
  }
})

test('centimetre-rounded terrain triangles stay under the 415 slopes at the campus diagonal',()=>{
  const {underMstb:under}=site
  const post=(i,j)=>Math.round(100*under(i,j,30))*.01
  for(let u=-47;u<47;u+=.237)for(let v=-42;v<21;v+=.203){
    const y=level(u,v)
    if(y===undefined)continue
    const [x,z]=plan(u,v),i=Math.floor(x),j=Math.floor(z),p=x-i,q=z-j
    const r=post(i+1,j),t=post(i,j+1)
    const h=p+q<=1?post(i,j)*(1-p-q)+r*p+t*q:post(i+1,j+1)*(p+q-1)+r*(1-q)+t*(1-p)
    assert.ok(h<y-.019,'terrain above court near '+u+','+v)
    assert.equal(under(x,z,14),14)
  }
  assert.equal(under(0,0,30),30)
  assert.equal(under(-156,431,30),30)
})

test('seasonal foliage follows the two trellises and keeps every central skylight clear',()=>{
  const {cols,near,far}=p.trellis
  const leaves=[]
  mstbVines(leaves,random(415))
  assert.ok(leaves.length>140)
  const openings=cols.slice(1).map((u,i)=>(u+cols[i])*.5)
  for(const leaf of leaves){
    assert.ok(leaf.trained&&leaf.elevated&&leaf.relative&&leaf.hedge)
    assert.ok(leaf.w>0&&leaf.d>0&&leaf.top>0&&leaf.light>0)
    const [x,v]=s.metric(s.mstbGrid,leaf.x,leaf.z),u=Math.abs(x)
    assert.ok(u>=cols[0]-.13&&u<=cols.at(-1)+.13)
    assert.ok(Math.min(...cols.map(z=>Math.abs(z-u)),Math.abs(v-near),Math.abs(v-far))<.13)
    if(leaf.base+leaf.top<19.8)continue
    for(const mid of openings)
      assert.ok(Math.abs(u-mid)>leaf.w*.5+.18||Math.abs(v-(near+far)*.5)>leaf.d*.5+.18)
  }
})
