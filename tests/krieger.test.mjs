import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,plan,materials,{krieger},{Inscriptions}]=await modules('world/surveySites','world/kriegerPlan',
  'world/mesh','world/krieger','world/craft')
const {kriegerGrid:g}=site
const {Batch,BRONZE,GLASS,PANTILES,SANDSTONE,SMOKED_GLASS,TILES}=materials
const {bridge,floors,unit,lower,upper,walk}=plan
const near=new Batch(),far=new Batch(),film=new Batch()
krieger(near,new Inscriptions(),film)
krieger(far)
const mat=new MeshBasicMaterial()
const hall=near.mesh(mat),distant=far.mesh(mat),windows=film.mesh(mat)
const close=(x,y,epsilon=.004)=>assert.ok(Math.abs(x-y)<epsilon,x+' differs from '+y)
function rays(u,v,y,du,dv,dy,mesh=hall){
  const [x,z]=site.plan(g,u,v)
  const way=new Vector3(g.c*du-g.s*dv,dy,g.s*du+g.c*dv)
  const hits=new Raycaster(new Vector3(x,y,z),way).intersectObject(mesh,false)
  return hits.map(({point,face})=>{
    const [u,v]=site.metric(g,point.x,point.z)
    return {u,v,y:point.y,finish:mesh.geometry.attributes.finish.getX(face.a)}
  })
}
const top=(u,v,y=25,mesh=hall)=>rays(u,v,y,0,0,-1,mesh)[0]
const side=(u,y,mesh=hall)=>rays(u,8.21,y,0,-1,0,mesh)[0]

test('Krieger Hall uses the survey grid and separates the three bridge piers from the main mass',()=>{
  const city=JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url)))
  const b=city.buildings.find(b=>b.id===157979867)
  assert.equal(b.c,'600')
  const data=site.registerBuilding(b)
  assert.equal(data.axis,g)
  assert.equal(b.levels,4)
  close(b.base,lower)
  close(b.x,-70.314)
  close(b.z,-187.726)
  assert.equal(data.groundWalls.length,4)
  const [u,v]=site.metric(g,...b.p.slice(0,2))
  close(u,-32.93)
  close(v,-7.56)
})

test('the two runs of cast panels have distinct projecting lips, sills and inset glass',()=>{
  for(let level=0;level<4;level++){
    const y=floors[level],u=5.5*unit
    const window=side(u,y+1.843),lip=side(u,y+1.021)
    close(window.v,7.506)
    assert.equal(window.finish,GLASS)
    assert.equal(lip.finish,SANDSTONE)
    close(lip.v,7.717,.009)
    const jamb=side(u+.438,y+1.884)
    assert.ok(jamb.v>window.v+.05&&jamb.v<lip.v-.051)
    const reverse=rays(-u,-8.441,y+1.943,0,1,0)[0]
    close(reverse.v,-window.v)
    close(side(u,y+1.843,distant).v,window.v)
  }
})

test('three narrow windows flank the wide recessed central bay at either end',()=>{
  for(const sign of [-1,1]){
    for(const i of [-4,-3,-2,2,3,4]){
      const r=rays(34*sign,(i-.25*Math.sign(i))*unit,upper+1.86,-sign,0,0)[0]
      close(r.u*sign,32.925)
      assert.equal(r.finish,GLASS)
    }
  }
  const park=rays(34,.205,upper+1.96,-1,0,0)[0]
  assert.ok(park.u<31.24)
  const broad=rays(-34,.174,upper+1.89,1,0,0,windows)[0]
  close(broad.u,-32.925)
  assert.equal(broad.finish,SMOKED_GLASS)
  assert.ok(film.surface.every(x=>x===SMOKED_GLASS))
})

test('a bridge-level door, paired lights and returning flights occupy separate openings',()=>{
  const door=side(-12.192+.318,upper+1.174)
  assert.ok(door.v<5.89&&door.v>5.70)
  close(side(-15.24+.146,upper+1.762,windows).v,7.506)
  assert.notEqual(side(-5.5*unit,upper+1.556).finish,GLASS)
  for(const y of [upper,5.996,9.796]){
    const a=top(-6.5,6.43,y+3.313)
    const b=top(-6.5,4.911,y+3.313)
    assert.ok(a.y>y+1.9&&a.y<y+2.54)
    assert.ok(b.y>y+1.32&&b.y<y+1.91)
    close(top(-5.431,6.224,y+3.612).y,y+1.9,.009)
  }
})

test('the upper landing and lower gallery meet a continuous elevated bridge',()=>{
  for(const [u,v,h] of [[-34.217,.511,upper],[-28.824,-8.379,upper],
    [-17.97,8.321,upper],[8.353,-8.713,lower],[15.916,8.419,lower],[34.77,.925,lower]]){
    const hit=top(u,v,h+.896)
    close(hit.y,h)
    assert.equal(hit.finish,TILES)
  }
  for(const v of [9.94,13.716,22.49,31.305,33.828]){
    close(top(-13.71,v).y,bridge.y)
    close(top(bridge.right-.079,v).y,bridge.y+1.119)
  }
  for(const v of bridge.piers)close(rays(-8.412,v,-.489,-1,0,0)[0].u,-13.22,.022)
  close(rays(-13.734,16.831,-1.8,0,0,1)[0].y,bridge.y-.364)
  close(top(-35.111,0,4).y,upper)
  assert.ok(top(27.089,9.835,1).y<lower+.1)
})

test('the hipped roof has a continuous fall, transverse ribs and one vent',()=>{
  for(const mesh of [hall,distant]){
    for(const sign of [-1,1]){
      close(top(6.713,sign*3.172,22,mesh).y,17.23,.025)
      close(top(27.178*sign,.721,22,mesh).y,17.25,.04)
      assert.equal(top(20.365,sign*2.038,22,mesh).finish,PANTILES)
      close(top(31.122,sign*2.854,22,mesh).y,walk)
      close(top(12.047,sign*6.649,22,mesh).y,14.713)
      assert.ok(top(4.572,sign*5.886,22,mesh).y>top(7.031,sign*5.886,22,mesh).y+.07)
    }
    close(top(-8.15,-1.771,22,mesh).y,17.868)
  }
})

test('the slotted entry parapet carries separate bronze building number and title',()=>{
  const pos=near.pos,finish=near.surface
  let number=0,title=0
  for(let i=0;i<finish.length;i++)if(finish[i]===BRONZE){
    const [u,v]=site.metric(g,pos[i*3],pos[i*3+2])
    if(u>=-35.412)continue
    if(v< -7.76)number++
    if(v>2.4)title++
  }
  assert.ok(number>150&&title>1100)
})

test('both levels of detail use finite indices and omit collapsed triangles',()=>{
  for(const b of [near,far,film]){
    const pos=b.pos,idx=b.idx
    assert.ok(pos.every(Number.isFinite))
    assert.ok(b.normals.every(Number.isFinite))
    const p=i=>new Vector3().fromArray(pos,idx[i]*3)
    for(let i=0;i<idx.length;i+=3){
      const a=p(i)
      assert.ok(p(i+1).sub(a).cross(p(i+2).sub(a)).lengthSq()>1e-18)
    }
  }
  assert.ok(far.idx.length<near.idx.length*.38)
})
