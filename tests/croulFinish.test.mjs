import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

// Colour, lettering, planting and tree positions requested in the review
// of Croul Hall. Colours are compared as ratios in linear light.
const [{Campus,random},sites,mesh,{Inscriptions},{croul},{croulCourt},site,garden,hall,{includes}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/croul','world/croulCourt',
  'world/croulSite','world/croulGarden','world/croulPlan','world/plazaSite')
const {croulGrid:grid,plan,metric}=sites
const mat=new MeshBasicMaterial({side:DoubleSide})
const solid=new mesh.Batch(),distant=new mesh.Batch(),ground=new mesh.Batch()
croul(solid,new Inscriptions(),new mesh.Batch())
croul(distant)
croulCourt(ground,[])
const near=solid.mesh(mat),far=distant.mesh(mat),court=ground.mesh(mat)
const world=createCampus(Campus)
const raw=()=>JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url))).trees

function ray(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  const hit=new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
  assert.ok(hit,'nothing hit from '+[u,v,y])
  return hit
}
// Vertex b of either half of a quad carries the colour without edge shade.
function paint(hit){
  const c=hit.object.geometry.getAttribute('color')
  return {r:c.getX(hit.face.b),g:c.getY(hit.face.b),b:c.getZ(hit.face.b)}
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const luminance=c=>.2126*c.r+.7152*c.g+.0722*c.b

test('the wing block is a neutral tan beside the unchanged grey piers',()=>{
  for(const m of [near,far]){
    const pierHit=ray(7.7,24,20,[0,0,-1],m),pier=paint(pierHit)
    assert.equal(finish(pierHit),mesh.PLINTH_BLOCK)
    assert.ok(pier.r/pier.g<1.06&&pier.b/pier.g>.88,'the grey pier has taken on a tint')
    // South wing, west end, the recessed name panel, east bays, north wall.
    for(const [u,v,y,d] of [[-16.5,24,16.3,[0,0,-1]],[-28,18.95,17,[1,0,0]],[-28,17.7,17.2,[1,0,0]],
      [31,-6.2,20.5,[-1,0,0]],[-15.9,-22,17,[0,0,1]]]){
      const hit=ray(u,v,y,d,m),c=paint(hit),at=' at '+[u,v]
      assert.equal(finish(hit),mesh.PLINTH_BLOCK,'no block'+at)
      // Divide by the pier, which shares the light in the photograph.
      const red=c.r/pier.r/(c.g/pier.g),blue=c.b/pier.b/(c.g/pier.g)
      assert.ok(red>1.08&&red<1.24,'pink or grey block, red '+red.toFixed(3)+at)
      assert.ok(blue>.78&&blue<.93,'blue '+blue.toFixed(3)+at)
      const k=luminance(c)/luminance(pier)
      assert.ok(k>.82&&k<.97,'brightness '+k.toFixed(3)+at)
    }
  }
})

// Extent of the cast letters whose vertices satisfy the given condition.
const position=near.geometry.getAttribute('position'),surface=near.geometry.getAttribute('finish')
function letters(keep){
  const box={u:[1e9,-1e9],v:[1e9,-1e9],y:[1e9,-1e9]}
  for(let i=0;i<position.count;i++){
    if(surface.getX(i)!==mesh.BRONZE)continue
    const [u,v]=metric(grid,position.getX(i),position.getZ(i)),y=position.getY(i)
    if(!keep(u,v))continue
    for(const [k,x] of [['u',u],['v',v],['y',y]]){
      box[k][0]=Math.min(box[k][0],x)
      box[k][1]=Math.max(box[k][1],x)
    }
  }
  return box
}
test('both names use dark cast serif capitals at the photographed size and height',()=>{
  const size=([a,b])=>b-a
  const east=letters((u,v)=>Math.abs(u-hall.namePier.b)<.1&&v>12)
  assert.ok(Math.abs(size(east.v)-4.53)<.02,'east name is '+size(east.v)+' m long')
  // The J descends below the line and the round letters overshoot it.
  assert.ok(east.y[0]>18.17&&east.y[0]<18.25&&Math.abs(east.y[1]-18.534)<.01)
  assert.ok(east.u[0]>hall.namePier.b&&east.u[1]<hall.namePier.b+.04)
  assert.ok(east.v[0]>hall.glassV&&east.v[1]<hall.namePier.d)
  const west=letters((u,v)=>u<hall.west+.3&&v>5)
  assert.ok(Math.abs(size(west.v)-2.499)<.02)
  // The west row stays inside its shallow recess, below the window sill.
  assert.ok(west.v[0]>hall.westBay.start&&west.v[1]<hall.westBay.start+hall.westBay.w)
  assert.ok(west.u[0]>hall.west+.13&&west.y[1]<hall.sill2-.5)
  // Serifs make the feet of an H more than twice as wide as its stems.
  const covered=y=>{
    let n=0
    for(let v=17.03;v<17.36;v+=.003)if(12-ray(12,v,y,[-1,0,0]).distance>hall.namePier.b+.01)n++
    return n
  }
  const feet=covered(18.239+.006),stems=covered(18.239+.073)
  assert.ok(stems>12&&feet>stems*1.9,'feet '+feet+', stems '+stems)
})
test('the letters read as dark bronze, without a copper cast, on both walls',()=>{
  for(const [from,dir,v0,v1,y] of [[12,-1,16.4,20.6,18.312],[-28,1,16,18.1,18.265]]){
    const cast=[],wall=[]
    for(let v=v0;v<v1;v+=.011){
      const hit=ray(from,v,y,[dir,0,0])
      if(finish(hit)===mesh.BRONZE)cast.push(paint(hit))
      else if(finish(hit)===mesh.PLINTH_BLOCK)wall.push(paint(hit))
    }
    assert.ok(cast.length>25&&wall.length>60)
    for(const c of cast){
      assert.ok(luminance(c)<.2*luminance(wall[0]))
      assert.ok(c.r/c.g<1.8&&c.b/c.g>.35)
    }
  }
})
test('a control joint divides the recessed west panel below the name',()=>{
  const v=hall.westBay.start+hall.westBay.w/2
  const joint=ray(-28,v,17.2,[1,0,0]),block=ray(-28,v+.04,17.2,[1,0,0])
  assert.notEqual(finish(joint),mesh.PLINTH_BLOCK)
  assert.equal(finish(block),mesh.PLINTH_BLOCK)
  assert.ok(Math.abs(joint.distance-block.distance)<.004)
})

test('only the three false eave crowns leave the tree survey',()=>{
  // Building coordinates checked against both city orthophotos. The first
  // two lie on the south eave and the third on the lobby glazing.
  const absent=[[-23.23,21.7],[-7.98,22.38],[11.93,17.03]]
  const trees=raw(),before=[...trees],copy=structuredClone(trees)
  garden.croulTrees(trees)
  const kept=new Set(trees),removed=before.filter(t=>!kept.has(t))
  assert.equal(removed.length,3)
  for(const p of absent){
    const t=removed.find(t=>{
      const [u,v]=metric(grid,t[0],t[1])
      return Math.hypot(u-p[0],v-p[1])<.11
    })
    assert.ok(t,'expected a false crown at '+p)
    // Their survey height is that of the eaves, eleven metres above grade.
    assert.ok(t[2]>10&&t[2]<12)
  }
  // Every other surveyed tree keeps its trunk. Only the magnolia moves.
  const moved=before.flatMap((t,i)=>kept.has(t)&&(t[0]!==copy[i][0]||t[1]!==copy[i][1])?[t]:[])
  assert.equal(moved.length,1)
  const {planter}=site,[u,v]=metric(grid,moved[0][0],moved[0][1])
  assert.ok(Math.hypot(u-planter.u,v-planter.v)<.01)
  assert.equal(trees.length,before.length-3+2)
  // Loading the same data twice must not add or remove anything else.
  const count=trees.length
  garden.croulTrees(trees)
  assert.equal(trees.length,count)
})
test('the trees visible in the 2026 orthophoto are all still standing',()=>{
  const near417=world.data.trees.map(t=>({t,p:metric(grid,t[0],t[1])}))
  for(const [u,v,r] of [[-22.3,33.6,1.6],[-13.4,33.9,1.6],[-4.25,33.6,1.6],[4,33.5,1.6],
    [30.5,8.8,.3],[45.06,26.6,1.5]]){
    const found=near417.filter(({p})=>Math.hypot(p[0]-u,p[1]-v)<r)
    assert.equal(found.length,1,found.length+' trees near '+[u,v])
  }
})
test('no crown hides the name or the lobby from the plaza',()=>{
  const names=[[8.8,20.5],[8.8,18.5],[8.8,16.4]],lobby=[[10.4,15.9],[17.35,15.9],[21,10.9]]
  for(const eye of [[43.5,48.5],[39.6,41.3],[31,37],[22,38]])for(const [a,b] of [...names,...lobby]){
    const dx=a-eye[0],dz=b-eye[1],l=dx*dx+dz*dz
    for(const t of world.data.trees){
      const [u,v]=metric(grid,t[0],t[1])
      const f=Math.max(0,Math.min(1,((u-eye[0])*dx+(v-eye[1])*dz)/l))
      const crown=.5*Math.max(t[4]??.6*t[2],t[5]??0)
      const gap=Math.hypot(u-eye[0]-f*dx,v-eye[1]-f*dz)
      assert.ok(gap>crown,'crown at '+[u.toFixed(1),v.toFixed(1)]+' hides '+[a,b]+' from '+eye)
    }
  }
})

test('the round terrace is a cool grey field with a charcoal rim and dark saw cuts',()=>{
  const at=(u,v)=>paint(ray(u,v,site.hallLevel(u,v)+.4,[0,-1,0],court))
  const field=at(29.1,25.3),rim=at(...site.onRim(1.31,12)),walk=at(33.7,33.9)
  assert.ok(field.r/field.b<1.2&&walk.r/walk.b>1.4)
  assert.ok(luminance(field)<.85*luminance(walk),'terrace merges into the walk')
  assert.ok(luminance(rim)<.32*luminance(field))
  // Cross one of the cuts in three-millimetre steps to find a hard edge.
  const u0=site.terrace.u+.52,tones=[]
  for(let u=u0-.03;u<u0+.03;u+=.003)tones.push(luminance(at(u,27.4)))
  const dark=tones.filter(x=>x<.6*luminance(field)).length
  assert.ok(dark>=3&&dark<=7)
  assert.ok(tones.every(x=>x<.6*luminance(field)||Math.abs(x-luminance(field))<.01),'soft joint')
})
test('agaves fill the low planter without spilling over the terrace',()=>{
  const {planter}=site
  let green=0,total=0
  for(let u=-1.75;u<=1.75;u+=.125)for(let v=-1.75;v<=1.75;v+=.125){
    if(Math.hypot(u,v)>1.75)continue
    total++
    if(ray(planter.u+u,planter.v+v,18,[0,-1,0],court).point.y>planter.soil+.05)green++
  }
  assert.ok(green/total>.8,'foliage covers '+(green/total).toFixed(2))
  const p=court.geometry.getAttribute('position'),c=court.geometry.getAttribute('color')
  for(let i=0;i<p.count;i++){
    if(c.getY(i)<1.2*c.getX(i))continue
    const [u,v]=metric(grid,p.getX(i),p.getZ(i)),d=Math.hypot(u-planter.u,v-planter.v)
    assert.ok(d>6||d<planter.r+.35,'leaf reaches '+d.toFixed(2)+' m')
  }
})
test('ornamental grasses keep olive, straw and burgundy tones apart',()=>{
  // Mean of the two blade colours in bunchgrass.ts, in linear light.
  const blade=[.24,.27,.065],tone=t=>t.map((x,i)=>x*blade[i])
  const strap=tone(garden.strap),straw=tone(garden.blond),burgundy=tone(garden.purple)
  assert.ok(strap[1]>1.15*strap[0]&&strap[2]<.35*strap[1])
  assert.ok(straw[0]>1.2*straw[1]&&straw[1]>1.5*straw[2])
  assert.ok(burgundy[0]>2*burgundy[1]&&burgundy[2]>.5*burgundy[1])
  const y=([r,g,b])=>luminance({r,g,b})
  assert.ok(y(straw)>y(strap)&&y(strap)>y(burgundy))
})
test('burgundy grass spreads behind the planter on supported soil',()=>{
  const {fountain,planter,eastPad}=site
  const clumps=garden.croulTufts(random(35)).filter(p=>p.u>28.6&&p.v>1.8&&p.v<5.6)
  // Fifteen, or the random sequence of the other campus grasses shifts.
  assert.equal(clumps.length,15)
  assert.ok(clumps.some(p=>p.u>planter.u+planter.r))
  for(const p of clumps){
    assert.deepEqual(p.tint,garden.purple)
    assert.ok(!includes(hall.croulOutline,p.u,p.v)&&p.v>eastPad.d+.5)
    assert.ok(Math.hypot(p.u-planter.u,p.v-planter.v)>planter.r)
    const y=site.hallLevel(p.u,p.v),[x,z]=plan(grid,p.u,p.v)
    assert.ok(Math.abs(p.base-y)<.001&&world.surface(x,z)<y)
  }
  // The outer edge of the mulch meets the soil without a visible drop.
  for(let v=1.4;v<5.4;v+=.4){
    const edge=site.hallLevel(fountain.b+.6,v),beyond=world.surface(...plan(grid,fountain.b+2.3,v))
    assert.ok(Math.abs(edge-beyond)<.2,'step of '+(edge-beyond).toFixed(3)+' at '+v.toFixed(1))
  }
})
