import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [sites,mesh,{Inscriptions},{naturalOne,labBays},n,roof,hallway,stairs,{canopy},{Campus}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/naturalOne','world/naturalOnePlan',
  'world/naturalOneRoof','world/naturalOneHall','world/naturalOneStair','world/naturalOneLink','world/campus')
const {naturalOneGrid:grid,plan,metric}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
naturalOne(solid,new Inscriptions(),film)
naturalOne(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
const {main,wing,pavilion,hall,link,vault}=n
function close(a,b,tolerance=.006,note=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+note)
}
function ray(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
function down(u,v,top=45,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
// Level ray from d metres in front of a wall point, with its outward side
// given by an angle on the building plan.
function facing(p,y,out,model=near,d=3){
  const c=Math.cos(out),s=Math.sin(out)
  const hit=ray(p[0]+c*d,p[1]+s*d,y,[-c,0,-s],model)
  assert.ok(hit,'open wall at '+[...p,y])
  return {depth:hit.distance-d,finish:finish(hit),
    front:hit.face.normal.dot(new Vector3(grid.c*c-grid.s*s,0,grid.s*c+grid.c*s))>.5}
}
const quarter=Math.PI/2

test('the barrel, terraces, link and lower roofs keep the surveyed levels in both meshes',()=>{
  for(const m of [near,far]){
    for(const v of [-5.6,-2,1.8,8,12,15.9])for(const u of [-40,-26,1])
      close(down(u,v,45,m),n.vaultY(v),.05,'barrel '+[u,v])
    close(down(-17.5,5.1,45,m),29.947,.02)
    close(down(-10,-11.3,45,m),25.28,.03)
    close(down(-10,21.4,45,m),25.28,.03)
    for(const [u,v] of [[-20,main.n+.2],[-20,main.s-.2],[main.e-.2,-9]])close(down(u,v,45,m),26.99,.05)
    close(down(29,15.5,45,m),25.3)
    close(down(12,link.s-.3,45,m),25.3,.03)
    close(down(8,link.n+.2,45,m),25.76,.03)
    close(down(pavilion.e-.2,15,45,m),26.26,.03)
    close(down(-44,20,45,m),n.annex.roof)
    close(down(...n.onWing(44,-35.5),45,m),n.stair.roof,.03)
  }
})
test('both roof wells and their end slots stay open below the crown',()=>{
  for(const m of [near,far]){
    for(const u of [-36,-24,-12,1.2])assert.ok(down(u,6.7,45,m)<25.7,'covered well at '+u)
    // The west recess reaches the ground; the east one ends on the link.
    assert.equal(ray(-40,5.1,45,[0,-1,0],m),undefined)
    close(down(4.8,5.1,45,m),25.28,.03)
    assert.ok(ray(3,5.1,27.4,[1,0,0],m)===undefined,'east slot is closed')
  }
})
test('windows on every orientation sit in recesses and face outside',()=>{
  const lab=labBays.map(a=>a+.7),t=n.wingTurn
  const places=[
    ...lab.slice(1).map(a=>[[main.w+a,main.s],quarter,[1,2,3]]),
    [[main.w+lab[0],main.s],quarter,[2,3]],
    ...lab.map(a=>[[main.e-a,main.n],-quarter,[0,1,2,3]]),
    [[main.w,main.n+4],Math.PI,[0,1,2,3]],[[main.e,main.s-29],0,[0,1,2,3]],
    ...[3,11.3,20].map(a=>[[pavilion.w+a,pavilion.s],quarter,[0,1,2,3]]),
    ...[2.9,9,15.1].map(a=>[n.onWing(wing.e,wing.s-a),t,[1,2,3]]),
    ...[2.4,8.3].map(a=>[n.onWing(n.stair.w-a,wing.n),t-quarter,[0,1,2,3]]),
    ...[2.7,8.9,15].map(a=>[n.onWing(wing.w,wing.n+a),t+Math.PI,[1,2,3]]),
  ]
  for(const m of [near,far])for(const [p,out,floors] of places)for(const k of floors){
    const w=facing(p,n.sills[k]+1.1,out,m,1.4)
    assert.equal(w.finish,mesh.GLASS,'no window at '+[...p,k])
    close(w.depth,.3,.02,'recess '+[...p,k])
    assert.ok(w.front,'reversed window at '+[...p,k])
    const above=facing(p,n.heads[k]+.3,out,m,1.4)
    close(above.depth,0,.02,'wall '+[...p,k])
    assert.ok(above.front)
  }
  // Solid ends beside the entrance.
  for(const m of [near,far])for(const y of [14,18.5,23])close(facing([pavilion.e,15],y,0,m).depth,0,.02)
})
test('the entrance court is concentric, with the lobby glass three metres in front of the drum',()=>{
  const c=[hall.u,hall.v],look=(a,y,m)=>ray(...c,y,[Math.cos(a),0,Math.sin(a)],m)
  close(n.arcStart*180/Math.PI,129.9,.5)
  close(n.arcEnd*180/Math.PI,304.6,.5)
  for(let i=1;i<24;i+=2){
    const a=n.arcStart+hallway.step*(i+.5)
    for(const m of [near,far]){
      close(look(a,25.4,m).distance,hall.face,.05)
      const top=look(a,22.4,m)
      close(top.distance,hall.upper,.06)
      assert.equal(finish(top),mesh.GLASS)
    }
    const pane=look(a,17.7,glazing)
    close(pane.distance,hall.glass,.05)
    assert.equal(finish(pane),mesh.SMOKED_GLASS)
    // There is a real room behind the clear nearby glazing.
    assert.ok(look(a,17.7,near).distance>hall.room-.15,'shallow lobby in bay '+i)
    assert.equal(finish(look(a,17.7,far)),mesh.GLASS)
    close(look(a,17.7,far).distance,hall.glass,.05)
  }
  close(down(...n.round(9.4,Math.PI),23.5),n.floors[3],.01)
  close(down(...n.round(11.4,Math.PI),20),hallway.gallery.y,.01)
  close(down(...n.round(8.9,3.3),20),n.entry+.01,.01)
})
test('three rings of sunshades reach into the court without closing it',()=>{
  for(const {y,r,back} of n.shades)for(const m of [near,far]){
    let blades=0,open=0
    for(let i=0;i<40;i++){
      const hit=ray(...n.round(r+.12+(back-r-.2)*i/40,3.9),y+.6,[0,-1,0],m)
      if(hit&&Math.abs(hit.point.y-y)<.1)blades++;else open++
    }
    assert.ok(blades>8&&open>5,[y,blades,open]+' blades')
    assert.ok(!ray(...n.round(r-.4,3.9),y+.6,[0,-1,0],m)||down(...n.round(r-.4,3.9),y+.6,m)<y-1)
  }
})
test('people can pass below the link and through the court to both entrance leaves',()=>{
  for(const m of [near,far]){
    assert.equal(ray(8.5,-3,9.4,[0,0,1],m),undefined)
    const wall=ray(14,-3,9.4,[0,0,1],m)
    close(wall.distance-3,n.undercroft.s,.01)
    close(ray(14,7,9,[0,1,0],m).point.y,n.undercroft.soffit,.01)
  }
  const through=ray(8.5,0,17,[0,0,1],glazing)
  close(through.distance,link.n+.03,.01)
  const world=createCampus(Campus)
  for(const p of [[8.5,2],[8.5,5],[8.5,12],[13,6.5],[17,5]])
    assert.ok(world.free(...plan(grid,...p),.27),p+' is obstructed')
  for(const i of n.doorCells){
    const a=n.arcStart+hallway.step*(i+.5)
    assert.ok(world.free(...plan(grid,...n.round(hall.glass-.6,a)),.27),'blocked door')
    assert.equal(world.obstacle(...plan(grid,...n.round(hall.glass+1.4,a))).building.c,'517')
  }
  for(const p of [[-20,5],[25,14],[30,-10],[-40,27]])
    assert.equal(world.obstacle(...plan(grid,...p)).building.c,'517')
})
test('solar rows tilt towards their low edge and keep all 180 modules',()=>{
  assert.equal(roof.solar.reduce((sum,r)=>sum+r.n,0),180)
  for(const m of [near,far])for(const r of roof.solar)for(const f of [.03,.97]){
    const p=n.onWing((r.a+r.b)/2,r.v+(r.f-r.v)*f),hit=ray(...p,40,[0,-1,0],m)
    assert.equal(finish(hit),mesh.SOLAR)
    close(hit.point.y,r.hi+(r.lo-r.hi)*f,.01)
  }
})
test('ducts and stacks keep their measured axes and heights',()=>{
  for(const m of [near,far]){
    close(down(-22,-8.85,45,m),26.62+.85,.07)
    close(down(-22,19,45,m),26.55+.85,.07)
    close(down(-17.5,-7,45,m),27.5)
    for(const s of roof.stacks)close(down(s.u+.1,5.15,45,m),s.top,.03)
  }
})
test('the open stair has even risers, landings on every floor and openings through its screen',()=>{
  let y=n.floors[0]+.02
  for(const [i,mid] of stairs.halfway.entries()){
    const top=n.floors[i+1]
    for(const h of [(mid-y)/9,(top-mid)/18])assert.ok(h>.145&&h<.18,h+' riser')
    close(down(...n.onWing(39.6,-33.1),top+1.6),top)
    close(down(...n.onWing(47,-33.1),mid+1.6),mid)
    y=top
  }
  const out=n.wingTurn-quarter
  for(const m of [near,far])for(const [a,b] of stairs.openings)for(const [lo,hi] of stairs.heights){
    const p=n.onWing(wing.e-(a+b)/2,n.stair.n)
    assert.ok(facing(p,(lo+hi)/2+.25,out,m).depth>.4,'closed opening '+[a,lo])
    close(facing(p,lo-.4,out,m).depth,0,.02)
  }
})
test('the patio cover is clear nearby and carried on a green frame',()=>{
  const p=n.onWing((canopy.w+canopy.e)/2,canopy.n+.8)
  close(down(...p,14,glazing),canopy.y,.01)
  close(down(...p,14,far),canopy.y,.01)
})
test('registration, map outline and level of detail agree with the model',()=>{
  const survey=sites.surveys['517']
  assert.equal(survey.axis,grid)
  assert.deepEqual(survey.outline,n.naturalOutline)
  assert.deepEqual(survey.groundWalls,n.naturalWalls)
  assert.ok(survey.top>=Math.max(...roof.stacks.map(s=>s.top)))
  const area=p=>Math.abs(p.reduce((sum,[a,b],i)=>{
    const [c,d]=p[(i+1)%p.length]
    return sum+a*d-c*b
  },0))/2
  assert.ok(area(n.naturalOutline)>2600&&area(n.naturalOutline)<3100,area(n.naturalOutline)+' m2')
  const size=b=>b.idx.length/3
  assert.ok(size(solid)<40000,size(solid)+' near triangles')
  assert.ok(size(distant)<8000,size(distant)+' far triangles')
  // Distant geometry must keep every mass in place.
  let same=0,all=0
  for(let u=-44;u<52;u+=3.1)for(let v=-28;v<30;v+=2.9){
    const a=ray(u,v,45,[0,-1,0]),b=ray(u,v,45,[0,-1,0],far)
    if(!a&&!b)continue
    all++
    if(a&&b&&Math.abs(a.point.y-b.point.y)<.3)same++
  }
  assert.ok(same/all>.94,same+' of '+all+' levels agree')
  for(const v of [near,far]){
    const p=v.geometry.getAttribute('position')
    for(let i=0;i<p.count;i+=7)assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)))
  }
  assert.equal(metric(grid,...plan(grid,3,4)).map(x=>x.toFixed(6)).join(),'3.000000,4.000000')
})
