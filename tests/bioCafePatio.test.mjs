import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [{bioCafeGrid:g,plan},site,{bioCafePatio},{Batch}]=await modules(
  'world/surveySites','world/bioCafeSite','world/bioCafePatio','world/mesh')
const world=(u,v)=>plan(g,u,v)
const y=(u,v)=>site.bioCafeLevel(...world(u,v))
const hit=(u,v,r=.24)=>site.bioCafeObstacle(...world(u,v),r)
const batch=new Batch()
bioCafePatio(batch)
const mesh=batch.mesh(new MeshBasicMaterial())
function ray(u,v,top=9){
  const [x,z]=world(u,v)
  return new Raycaster(new Vector3(x,top,z),new Vector3(0,-1,0),0,3).intersectObject(mesh,false)[0]?.point.y
}
const near=(a,b,t=.00008)=>assert.ok(Math.abs(a-b)<t,`${a} and ${b}`)

test('the accessible end of the counter connects to the terrace without a step',()=>{
  for(let u=-9.1;u<=5.6;u+=.108){
    near(y(u,-2.775),site.cafeFloor(u),.001)
    assert.ok(!hit(u,-2.775,.16))
  }
  for(let v=-7.6;v<-1.4;v+=.09){
    assert.ok(!hit(-10.02,v,.221))
    assert.ok(Math.abs(y(-10.02,v)-y(-10.02,v+.09))<.018)
  }
  for(const [u,v] of [[-9.1,-2.1],[-4.91,-2.95],[1.47,-3.19],[4.2,-3.13],[8.72,-2.5]])
    near(ray(u,v),y(u,v),.012)
})

test('four surveyed risers take the stone end to the upper court between the two rails',()=>{
  let n=0
  for(let u=5.68;u<7.8;u+=.037){
    assert.ok(!hit(u,-2.34))
    const dy=y(u+.037,-2.34)-y(u,-2.34)
    assert.ok(dy>-.003&&dy<.135)
    if(dy>.087)n++
  }
  assert.equal(n,4)
  for(const u of [6.32,6.629,6.929])near(ray(u,-2.275),y(u,-2.275))
  for(const v of [-3.246,-1.398])assert.ok(hit(6.565,v,.02))
})

test('the continuous seat follows the same curved obstacle across both grades',()=>{
  for(const u of [-9.38,-6.993,-4.018,-2.624,.527,2.984,5.029,7.834]){
    const v=site.cafeWall(u)
    assert.ok(hit(u,v,.02))
    const top=ray(u,v)
    assert.ok(top>y(u,v-.462)+.13&&top<8.07,`${u} seat ${top}`)
  }
  assert.equal(y(0,-17),undefined)
  assert.equal(y(12.5,-6),undefined)
  assert.equal(y(-6,5.3),undefined)
})

test('the two joined tree wells and 13 green octagons leave the seat-side walk open',()=>{
  assert.equal(site.cafeTables.length,13)
  for(const [i,[u,v]] of site.cafeTables.entries()){
    assert.ok(hit(u,v,.001))
    near(ray(u,v,11.25),y(u,v)+2.628,.012)
    for(const [a,b] of site.cafeTables.slice(i+1))assert.ok(Math.hypot(a-u,b-v)>2.238)
    for(const [a,b,r] of site.cafeWells)assert.ok(Math.hypot(a-u,b-v)>r+.89)
  }
  for(const [u,v,r] of site.cafeWells){
    assert.ok(hit(u,v,.001))
    near(ray(u-r+.071,v,9),7.928)
  }
  const [a,b]=site.cafeBin
  assert.ok(hit(a,b,.002))
  near(ray(a,b),y(a,b)+.845)
  const walk=[[-10.02,-6.48],[-4,-7.04],[-1,-7.21],[2,-6.79],[4.7,-6.097],[8.1,-5.864],[9,-3],[7.64,-2.34]]
  for(let i=1;i<walk.length;i++){
    const [x,z]=walk[i-1],[a,b]=walk[i]
    let h=y(x,z)
    for(let k=0;k<=64;k++){
      const u=x+(a-x)*k/64,v=z+(b-z)*k/64
      assert.ok(!hit(u,v,.391),`walk blocked at ${u},${v}`)
      assert.ok(Math.abs(y(u,v)-h)<.011)
      h=y(u,v)
    }
  }
})

test('paving and terrain agree at the two crossfalls and the exterior stair',()=>{
  const xyz=mesh.geometry.getAttribute('position')
  assert.ok(xyz.array.every(Number.isFinite))
  for(const [u,v,h] of [[-12,-14,7.17],[-9,-8,7.22],[-7,-6,7.27],[1,-12,7.46],
    [4,-12,7.56],[7,-8,7.68],[8.4,-2,7.85],[10.1,-4,7.87],[11.1,-7,7.87]]){
    const [x,z]=world(u,v)
    near(y(u,v),h,.055)
    near(site.underBioCafe(x,z,10),y(u,v)-.029)
    assert.equal(site.underBioCafe(x,z,6.2),6.2)
  }
  assert.equal(site.underBioCafe(...world(18,-21),8.21),8.21)
})

test('both rounded handrails, the stone-end inlay and the service lip sit on the grade',()=>{
  for(const v of [-3.246,-1.398]){
    near(ray(5.902,v,9.2),site.cafeStairLow+.913,.005)
    near(ray(7.381,v,9.2),site.cafeStairHigh+.913,.005)
  }
  for(const [u,v] of [[6.586,-8.72],[7.401,-9.138],[6.762,-11.278],[8.698,-8.869],[11.445,-3.012]]){
    const floor=y(u,v)
    near(ray(u,v,floor+.08),floor+.011,.008)
  }
  for(const [u,v] of [[-10.4,.58],[-8.18,2.385],[-11.856,-2.74],[11.03,-.864]]){
    assert.ok(hit(u,v,.02))
    assert.ok(ray(u,v,9)>y(u,v)+.106)
  }
})
