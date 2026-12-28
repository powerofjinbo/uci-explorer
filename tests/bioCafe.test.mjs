import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},{bioCafeGrid,plan},mesh,{Section},{bioCafe},bar] = await modules(
  'world/campus','world/surveySites','world/mesh','world/construction','world/bioCafe','world/bioCafePlan')
const w=createCampus(Campus)
const g=new mesh.Batch(), glass=new mesh.Batch(), coarse=new mesh.Batch()
const type=[]
bioCafe(g,{put:(pose,angle,words)=>type.push({pose,angle,words})},glass)
bioCafe(coarse)
const s=new Section(g,bioCafeGrid).turn(0,-1.55,Math.PI)
const m=new MeshBasicMaterial()
const front=g.mesh(m),reflective=glass.mesh(m),distant=coarse.mesh(m)
const pos=(x,y,z)=>new Vector3(...s.at(x,y,z))
function cast(model,a,b){
  const v=b.clone().sub(a)
  return new Raycaster(a,v.clone().normalize(),0,v.length()).intersectObject(model,false)[0]
}
const look=(model,x,y,lo=2,hi=-3)=>cast(model,pos(x,y,lo),pos(x,y,hi))
const roof=(x,z,model=front)=>cast(model,pos(x,14,z),pos(x,7,z))?.point.y
const close=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,`${a} should be within ${tol} of ${b}`)
const material=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('the Ring Mall kiosk occupies its own outline opposite Bio Sci III',()=>{
  const b=w.data.buildings.filter(v=>v.id===1051403930)
  assert.equal(b.length,1)
  const [cafe]=b
  assert.equal(cafe.levels,1)
  close(cafe.x,-262.4)
  close(cafe.z,106.89)
  close(cafe.base,7.245)
  close(cafe.base+cafe.h,11.21)
  const p=bar.cafeOutline.flatMap(([x,z])=>plan(bioCafeGrid,x,z))
  assert.equal(cafe.p.length,p.length)
  p.forEach((v,i)=>close(cafe.p[i],v,.011))
  // The two service bays open onto the public side of the counter.
  for(const x of [-.68,2.97]) {
    const a=pos(x,0,.93), b=pos(x,0,-1.86)
    assert.ok(w.free(a.x,a.z,.25))
    assert.ok(!w.free(b.x,b.z,.25))
    close(w.deck(a.x,a.z),7.28,.085)
  }
})

test('two service openings face the patio, each with an uninterrupted transom above',()=>{
  const bays=[-1.863,-.678,.68,2.14,2.97]
  for(const [i,x] of bays.entries()){
    const open=i===1||i===4
    const pane=look(reflective,x,9.05), transom=look(reflective,x,9.38)
    assert.equal(!!pane,!open)
    close(transom?.distance,2.092)
    if(pane) close(pane.distance,2.092)
    // At distance a single pane replaces the stock and registers.
    close(look(distant,x,9.05)?.distance,2.096)
    if(open){
      assert.ok(look(front,x,9.05).distance>3.65,'view through the opening to the back shelves')
      close(look(front,x,8.569)?.distance,2.317,.015)
    }
  }
  for(const title of ['ORDER','PICK UP','COFFEE','BAKERY']) assert.ok(type.some(q=>q.words===title))
  assert.equal(type.filter(q=>q.words==='518').length,2)
})

test('the open service well returns around a fan and a separate lower cabinet',()=>{
  for(const model of [front,distant]){
    for(const [x,z] of [[-7.76,-3],[-3.91,-2],[-6,-1.06],[-5.8,-5.11]])
      close(roof(x,z,model),12.66)
    close(roof(-5.12,-3.04,model),12.277)
    close(roof(-6.844,-3.013,model),12.288)
    close(roof(-6.684,-4.34,model),10.774)
    // From the corner the slot is open above the housings.
    assert.ok(!look(model,-7.26,12.282,0,-4))
    close(look(model,-7.26,12.353)?.distance,2.651)
  }
})

test('the side doors, painted sign and awning survive the mesh changeover',()=>{
  for(const model of [front,distant]){
    close(roof(1.03,1.52,model),9.975)
    close(roof(1.03,-.105,model),10.962)
    const badge=look(model,-7.272,9.921)
    close(badge?.distance,2.515,.052)
    close(look(model,-7.272,9.253)?.distance,2.63)
    // Looking from the west onto the pair of recessed steel doors.
    for(const d of [.816,2.167]){
      const side=cast(model,pos(8,8.947,-.594-d),pos(6,8.947,-.594-d))
      close(side?.distance,.652)
      assert.equal(material(side),mesh.ALUMINUM)
    }
  }
})
