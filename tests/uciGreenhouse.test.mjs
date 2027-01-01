import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [sites,mesh,models,p,{Campus}]=await modules(
  'world/surveySites','world/mesh','world/uciGreenhouse','world/uciGreenhousePlan','world/campus')
const grid=sites.uciGreenhouseGrid,ids=p.uciGreenhouseIds
const material=new MeshBasicMaterial()
const letters=[]
const build=(draw,detail)=>{
  const batch=new mesh.Batch()
  draw(batch,detail?{put:(...a)=>letters.push(a)}:undefined)
  return batch.mesh(material)
}
const pair=draw=>[build(draw,true),build(draw,false)]
const hall=pair(models.uciGreenhouse),north=pair(models.uciGreenhouseNorth),south=pair(models.uciGreenhouseSouth)
const northShade=pair(models.uciGreenhouseNorthShade),southShade=pair(models.uciGreenhouseSouthShade)
const all=[hall,north,south,northShade,southShade]
const close=(a,b,t=.01)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)
function ray(model,u,v,y,[du,dh,dv]){
  const [x,z]=sites.plan(grid,u,v)
  const d=new Vector3(du*grid.c-dv*grid.s,dh,du*grid.s+dv*grid.c).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const down=(m,u,v,y=30)=>ray(m,u,v,y,[0,-1,0])?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('five mapped buildings keep their own ids, outlines and base levels on one refined grid',()=>{
  close(grid.angle,.5528313686962787+.0044,1e-6)
  const world=createCampus(Campus)
  const source=JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url))).buildings
  const seen=new Set()
  for(const [id,outline,base,top] of [
    [158056897,p.uciGreenhouseOutline,-.2,5.475],
    [+ids.northGlass,p.northGlassOutline,-.2,4.775],[+ids.southGlass,p.southGlassOutline,-.2,4.891],
    [+ids.northShade,p.northShadeOutline,-1.05,2.916],[+ids.southShade,p.southShadeOutline,-.25,3.732]]){
    assert.ok(source.some(b=>b.id===id))
    const b=world.byId.get(id)
    assert.deepEqual(b.p,sites.outlineAt(grid,outline))
    close(b.base,base)
    close(b.base+b.h,top)
    assert.equal(b.rooftop,undefined)
    seen.add(JSON.stringify(b.p))
    assert.equal(world.obstacle(b.x,b.z,.1)?.building.id,id)
  }
  assert.equal(seen.size,5)
})

test('all roofs are straight double pitches at the scanned eaves and ridges in both meshes',()=>{
  // Heights are independent medians of the first returns, not plan values.
  for(const m of north)for(const [u,v,y] of [[2.1,-30,2.92],[4.1,-40,3.93],[8.1,-25,3.6],[10.1,-35,2.59],
    [4.5,-15,2.65],[9.1,-15,3.14]])close(down(m,u,v),y,.06)
  for(const m of south)for(const [u,v,y] of [[2,40,2.96],[4,25,3.97],[8,45,3.76],[10,30,2.74],[4.5,15,2.76],[9.1,15,3.2]])
    close(down(m,u,v),y,.06)
  for(const m of northShade)for(const [u,y] of [[-8.7,1.87],[-7.5,2.49],[-5.9,2.39],[-4.7,1.83]])close(down(m,u,-32),y,.06)
  for(const m of southShade)for(const [u,y] of [[-7.1,2.65],[-5.9,3.23],[-4.1,3.2],[-2.7,2.51]])close(down(m,u,35),y,.06)
  // Equal steps along a slope give equal rises, which a vault would not.
  for(const [m,v] of [[north[0],-30.02],[south[0],30.02]]){
    const y=[1.2,2.2,3.2,4.2].map(u=>down(m,u,v))
    for(let i=2;i<4;i++)close(y[i]-y[i-1],y[1]-y[0],.03)
  }
})

test('the tiled hall has four planes, one apex and no plant at the centre',()=>{
  for(const m of hall){
    close(down(m,4.6,.3),5.45,.12)
    for(const [u,v,y] of [[4.42,-7,4.3],[4.42,7,4.36],[9.5,.14,4.36],[-1.1,-2,4.26]]){
      const hit=ray(m,u,v,30,[0,-1,0])
      close(hit.point.y,y,.05)
      assert.equal(finish(hit),mesh.PANTILES)
    }
    close(down(m,-4.5,-2.1),3.43,.03)
    assert.ok(down(m,11.3,3.4)<3.97)
  }
})

test('six cast hoods shade panes that lean inwards behind separate cheeks',()=>{
  assert.equal(p.hoods.centers.length,3)
  for(const m of hall)for(const c of p.hoods.centers)for(const d of [-1,1]){
    const v=c+d*.62
    const from=y=>ray(m,16,v,y,[-1,0,0])
    const upper=from(1.9),lower=from(.3)
    assert.equal(finish(upper),mesh.GLASS)
    assert.equal(finish(lower),mesh.GLASS)
    assert.ok(lower.distance-upper.distance>.35)
    // The cheek between the two panes stands proud of the glass.
    const cheek=ray(m,16,c,1.2,[-1,0,0]),pane=from(1.2)
    assert.ok(pane.distance-cheek.distance>.09)
    assert.ok(down(m,12.05,v)>2.45&&down(m,12.05,v)<2.9)
  }
  for(const m of hall)close(ray(m,16,3.3,1.2,[-1,0,0]).distance,16-p.hall.east,.01)
})

test('porch doors, louvres and lower panels match the lawn photograph',()=>{
  const m=north[0],wall=(v,y)=>ray(m,14,v,y,[-1,0,0])
  const {west:_,east}=p.northGlass
  close(wall(-14.3,1.4).distance,14-east+.09,.02)
  close(wall(-13.05,1.7).distance,14-east,.02)
  close(wall(-24.3,1.7).distance,14-east,.02)
  // The slats of the photographed louvre slope clear of the wall plane.
  const slat=wall(-28.57,1.78)
  assert.ok(Math.abs(slat.distance-(14-east))>.004)
  close(ray(north[1],14,-14.3,1.4,[-1,0,0]).distance,14-east+.09,.02)
  assert.ok(down(m,11.6,-12.42)>1.2)
})

test('the north ridge sashes stand open and the south sashes are nearly shut',()=>{
  const step=(h,m,v)=>{
    const x=h.east+h.drip-(h.east+h.drip-h.ridge)*(1-.64/(h.east+h.drip-h.ridge))
    return down(m,x-.03,v)-down(m,x+.03,v)
  }
  for(const m of north)assert.ok(step(p.northGlass,m,-30.3)>.09)
  for(const m of south){
    const y=step(p.southGlass,m,30.3)
    assert.ok(y>.03&&y<.09)
  }
})

test('lanes, gallery and landing stay open while walls and coolers block the way',()=>{
  const world=createCampus(Campus),at=(u,v)=>sites.plan(grid,u,v)
  for(let u=-1.5;u<14;u+=.4)for(const v of [-10.6,10.75])
    assert.ok(world.free(...at(u,v),.35),'lane blocked at '+[u,v])
  for(let v=-8.6;v<9;v+=.4)assert.ok(world.free(...at(-7.75,v),.35),'gallery blocked at '+v)
  for(let v=-45;v<-17;v+=.5)assert.ok(world.free(...at(-3,v),.35),'service lane blocked at '+v)
  for(const [u,v] of [[2,30],[7,-14],[12.8,25],[4,0],[-5,3],[-6,-30],[-5,40],[-8.6,11],[-1.4,-32.3],[-3.58,10.3]])
    assert.ok(world.obstacle(...at(u,v),.1),'nothing at '+[u,v])
  for(const m of hall){
    for(const v of [-10.6,10.75]){
      const clear=ray(m,5.7,v,.3,[0,1,0])
      assert.ok(clear.point.y>2.4)
    }
    close(down(m,-7.8,-4.4),p.landing.y,.01)
    for(let i=1;i<p.landing.steps;i++){
      const u=p.landing.west-(p.landing.west-p.landing.foot)*(i-.5)/(p.landing.steps-1)
      close(down(m,u,-4.4),p.landing.y-i*(p.landing.y-p.yard.ground)/p.landing.steps)
    }
    close(down(m,-7.8,2.3),1.235,.04)
  }
})

test('every batch is finite, the distant meshes are light and no wording is invented',()=>{
  assert.equal(letters.length,0)
  let near=0,far=0
  for(const [a,b] of all){
    for(const m of [a,b]){
      const {position,normal}=m.geometry.attributes
      for(const x of position.array)assert.ok(Number.isFinite(x))
      for(let i=0;i<normal.count;i++)close(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i)),1,.001)
    }
    near+=a.geometry.index.count/3
    far+=b.geometry.index.count/3
  }
  assert.ok(near<34000&&far<6500,[near,far].join())
})
