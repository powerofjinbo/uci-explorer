import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [sites,mesh,{studioFour},p,{Campus}]=await modules(
  'world/surveySites','world/mesh','world/studioFour','world/studioFourPlan','world/campus')
const grid=sites.studioFourGrid
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
const text=[]
studioFour(solid,{put:(...words)=>text.push(words)},film)
studioFour(distant)
const material=new MeshBasicMaterial()
const near=solid.mesh(material),glass=film.mesh(material),far=distant.mesh(material)
const close=(a,b,tol=.004)=>assert.ok(Math.abs(a-b)<tol,a+' differs from '+b)
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const at=(u,v)=>sites.plan(grid,u,v)
function ray(u,v,y,[du,dh,dv],m=near){
  const [x,z]=at(u,v)
  const dir=new Vector3(grid.c*du-grid.s*dv,dh,grid.s*du+grid.c*dv).normalize()
  return new Raycaster(new Vector3(x,y,z),dir).intersectObject(m,false)[0]
}
const fromAbove=(u,v,m=near)=>ray(u,v,30,[0,-1,0],m)
// The surface below the eaves, seen from under the roof.
const underfoot=(u,v,m=near,y=.75)=>ray(u,v,y,[0,-1,0],m)
// Plan distance along +u at which a view of the entrance meets the model.
const entrance=(v,y,m=near)=>{const hit=ray(27,v,y,[-1,0,0],m);return hit&&27-hit.distance}

test('both gabled roofs hold the lidar planes, ridges and rakes in both meshes',()=>{
  // Elevations are the fitted planes, checked against 5,300 first returns.
  for(const m of [near,far]){
    for(const [u,v,y] of [[-10,1.5,8.999],[-10,-1.5,8.999],[8,5,7.458],[8,-5,7.458],[19.9,3,8.338],[-17,-6.5,6.797],
      [-19.2,2,6.304],[-19.2,-3.6,5.582]]){
      const hit=fromAbove(u,v,m)
      close(hit.point.y,y,.004)
      assert.equal(finish(hit),mesh.PANTILES)
    }
    // The measured ridge caps lie at 9.58 to 9.60 and 7.15 to 7.18 m.
    close(fromAbove(3.1,0,m).point.y,9.61,.03)
    close(fromAbove(-19.2,0,m).point.y,7.16,.03)
    for(const d of [-1,1]){
      close(fromAbove(2,d*7.36,m).point.y,6.42,.05)
      const beyond=fromAbove(-12,d*7.6,m)
      assert.ok(!beyond||beyond.point.y<1.2,'the long eave stops at 7.4 m')
    }
    assert.ok(fromAbove(21.8,3,m).point.y>8.2)
    const past=fromAbove(21.95,3,m)
    assert.ok(!past||past.point.y<.1,'the rake stops at 21.85')
    assert.ok(fromAbove(-20.5,2,m).point.y>6.2)
    assert.equal(fromAbove(-20.6,2,m),undefined)
  }
})
test('open boards, purlins and barge boards carry deep eaves on every side',()=>{
  for(const m of [near,far]){
    for(const [u,v] of [[3.05,6.4],[3.05,-6.4],[20.7,2.4],[20.7,-2.4],[-16.7,5.8],[-20,2.6]]){
      const under=ray(u,v,4,[0,1,0],m),above=fromAbove(u,v,m)
      const depth=above.point.y-under.point.y
      assert.ok(depth>.12&&depth<.46,'eave thickness '+depth)
      assert.equal(finish(under),mesh.WOOD)
    }
    // Overhang from the wall to the lip: 2.4 m, but 1.1 to 1.2 m on the lower roof.
    const long=ray(5,12,5.6,[0,0,-1],m),low=ray(-18.6,12,4,[0,0,-1],m)
    close(7.38-(12-long.distance),2.41,.03)
    close(4.95-(12-low.distance),1.2,.03)
    close(21.85-entrance(4,5.8,m),2.38,.02)
  }
  // The rafters only appear close by.
  const heights=new Set()
  for(let u=2;u<3.7;u+=.05)heights.add(ray(u,6.2,4,[0,1,0]).point.y.toFixed(2))
  assert.ok(heights.size>=2)
})
test('the walls lean outwards below one band and stand upright above it',()=>{
  for(const m of [near,far]){
    for(const d of [-1,1]){
      const face=(u,y)=>12-ray(u,d*12,y,[0,0,-d],m).distance
      close(face(-12,3),4.97)
      close(face(-12,1.08),5.01,.005)
      close(face(-12,.4),5.075,.01)
      close(face(18.4,3),5.26)
    }
    const west=y=>-30+ray(-30,2.4,y,[1,0,0],m).distance
    close(west(3),-19.47)
    close(west(-2.5),-19.882,.01)
    close(-30+ray(-30,4.4,3,[1,0,0],m).distance,-15.56)
  }
})
test('the entrance gable has a raised frame, a real arch and glass over the doors',()=>{
  for(const m of [near,far]){
    close(entrance(3.9,3.4,m),p.pierFace)
    close(entrance(-2.4,3.2,m),p.panelFace)
    close(entrance(1.5,1.9,m),p.arch.back)
    close(entrance(0,7.3,m),19.58,.05)
    close(entrance(2.5,5.15,m),19.415,.01)
    // The arch crown is at 6.05 m, 1.2 m over its springing.
    close(entrance(0,5.96,m),p.arch.back)
    close(entrance(0,6.14,m),p.panelFace)
    close(entrance(1.45,5.75,m),p.panelFace)
    for(const v of [-.5,.5])for(const y of [.6,1.5,2.2]){
      const hit=ray(24,v,y,[-1,0,0],m)
      assert.equal(finish(hit),mesh.WOOD)
      close(24-hit.distance,p.door.face,.02)
    }
  }
  for(const [v,y] of [[-.4,4.4],[.4,3.8],[.5,4.5]]){
    const pane=ray(24,v,y,[-1,0,0],glass)
    assert.equal(finish(pane),mesh.GLASS)
    close(24-pane.distance,p.arch.back-.07)
    assert.ok(ray(24,v,y,[-1,0,0]).distance>pane.distance+3,'the hall lies behind the window')
    const flat=ray(24,v,y,[-1,0,0],far)
    assert.equal(finish(flat),mesh.GLASS)
    close(pane.distance,flat.distance)
  }
  // Octagon: the corner of its bounding square is wall.
  close(entrance(.74,4.84),p.arch.back)
  assert.equal(text.length,1)
  const [[x,y,z],,words,width]=text[0],[u,v]=sites.metric(grid,x,z)
  assert.equal(words,'STUDIO FOUR')
  // The outside view runs opposite to v, so the sign is right of the doors.
  close(v,-2.34)
  close(y,1.977)
  for(const d of [-1,0,1]){
    const hit=entrance(v+d*width/2,y)
    assert.ok(hit<u&&hit>u-.02,'lettering rests on its panel')
  }
})
test('the handles, lamps and handrails stand clear of their backing in the near mesh',()=>{
  for(const d of [-1,1]){
    assert.ok(entrance(d*.075,1.1)>p.door.face+.06)
    for(const m of [near,far])assert.ok(entrance(d*4.16,2.3,m)>p.pierFace+.15)
  }
  const top=ray(p.stair.edge-.07,-5.2,3,[0,-1,0])
  close(top.point.y,p.rampY(-5.2)+.971,.012)
  assert.ok(ray(p.stair.edge-.07,-5.2,3,[0,-1,0],far).point.y<.1)
})
test('landing, walk, both flights and terrace meet the measured levels',()=>{
  const {stair,curve,ramp,terrace}=p
  for(const m of [near,far]){
    close(underfoot(20.8,.5,m).point.y,0)
    for(const v of [-3,-5.5,-8.6])close(underfoot(21,v,m).point.y,p.rampY(v),.003)
    let previous=0
    for(let i=1;i<stair.count;i++){
      const y=underfoot(stair.edge+(i-.5)*stair.tread,-.4,m).point.y
      close(previous-y,stair.rise,.003)
      previous=y
    }
    for(const [i,y] of [[0,0],[1,-.157],[2,-.314]]){
      const r=curve.radii[i]-.1
      close(underfoot(curve.u+r*Math.SQRT1_2,curve.v+r*Math.SQRT1_2,m).point.y,y,.004)
      close(underfoot(curve.u+r,4.6,m).point.y,y,.004)
      close(underfoot(18.3,curve.v+r,m).point.y,y,.004)
    }
    for(const [u,v] of [[12,6.6],[0,6.5],[0,9],[-5,8.9],[-12,7.9]])close(underfoot(u,v,m).point.y,p.terraceY(u,v),.012)
    // The passage by the south-west wall is open to the lower court.
    assert.ok(!(underfoot(-13,6,m)?.point.y>-3))
    // Free edge of the deck, with the retaining wall set back below it.
    const edge=ray(-1,14,-.2,[0,0,-1],m),wall=ray(-1,14,-1.6,[0,0,-1],m)
    close(14-edge.distance,terrace.bay)
    close(14-wall.distance,7.4)
    for(const u of p.fins)close(underfoot(u,8.2,m,3).point.y,p.finTop)
  }
})
test('the exported walking levels agree with the finished surfaces',()=>{
  let count=0
  for(let u=-15.4;u<23.4;u+=.53)for(let v=-8.9;v<9.7;v+=.47){
    const y=p.studioFourLevel(u,v)
    if(y===undefined)continue
    const hit=underfoot(u,v)
    // Cross walls, curbs, cheeks and pier bases stand on the walk.
    if(!hit||hit.point.y>y+.016)continue
    close(hit.point.y,y,.016)
    count++
  }
  assert.ok(count>250,count+' levels checked')
})
test('the shell is closed from every side in both meshes',()=>{
  const ab=new Vector3(),ac=new Vector3(),c=new Vector3()
  const eyes=[[31,1.2,1],[30,2.4,14],[29,5,-16],[-32,1,9],[-31,2,-11],[3,3,24],[2,30,-14]]
  for(const m of [near,far]){
    const {position}=m.geometry.attributes
    const both=new MeshBasicMaterial({side:2})
    const model=m.clone();model.material=both
    let wrong=0,total=0
    for(const [u,y,v] of eyes)for(let i=0;i<60;i++){
      // Low-discrepancy aims over the building above the lowest ground line.
      const a=(i*.754877+.31)%1,b=(i*.569840+.17)%1
      const [x,z]=at(u,v),[p1,q1]=at(-19+a*40,-4+((a*7+b)%1)*8)
      const from=new Vector3(x,y,z),dir=new Vector3(p1,.4+b*8.6,q1).sub(from).normalize()
      const hit=new Raycaster(from,dir).intersectObject(model,false)[0]
      if(!hit)continue
      const {a:i0,b:i1,c:i2}=hit.face
      c.fromBufferAttribute(position,i0)
      ab.fromBufferAttribute(position,i1).sub(c)
      ac.fromBufferAttribute(position,i2).sub(c)
      total++
      if(ab.cross(ac).normalize().dot(dir)>.02)wrong++
    }
    assert.ok(total>300)
    assert.equal(wrong,0)
  }
})
test('neither mesh has broken vertices and the distant one stays light',()=>{
  for(const m of [near,glass,far]){
    assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
    assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite))
  }
  assert.ok(near.geometry.index.count/3<18000)
  assert.ok(far.geometry.index.count/3<1800)
})
test('the directory, map outline and collision use the surveyed grid and keep the porch free',()=>{
  const w=createCampus(Campus),b=w.byNumber.get('725')
  assert.deepEqual(b.p,sites.outlineAt(grid,p.studioFourOutline))
  close(b.base,p.lowerFloor)
  close(b.base+b.h,9.659)
  assert.equal(b.rooftop,undefined)
  for(const [u,v] of [[0,4.9],[0,-4.9],[19.3,4],[-15.6,-4.4],[-19.4,1]])
    assert.equal(w.obstacle(...at(u,v),.2)?.building?.id,b.id,[u,v]+' is open')
  // Under the eaves, in front of the doors and along the terrace.
  for(const [u,v] of [[20.8,0],[19.3,0],[20.6,3],[20.7,-4.4],[10,6.4],[0,6.4],[-7,6.6],[5,-6.6],[-17,-6]])
    assert.notEqual(w.obstacle(...at(u,v),.25)?.building?.id,b.id,[u,v]+' is blocked')
})
