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
