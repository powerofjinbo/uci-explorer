import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{gatewayHumanities},hall,shell,rhythm,letters,stone,{Section}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/gatewayHumanities','world/gatewayHumanitiesPlan',
  'world/gatewayHumanitiesShell','world/gatewayHumanitiesRhythm','world/gatewayHumanitiesLetters','world/gatewayHumanitiesStone','world/construction')
const {gatewayHumanitiesGrid:grid,plan,surveys}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
gatewayHumanities(solid,new Inscriptions(),film)
gatewayHumanities(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
// The lettering alone, for dense scans that would be slow on the whole mesh.
const raised=new mesh.Batch()
letters.gatewayLetters(new Section(raised,grid))
const signs=raised.mesh(mat)
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
const both=[near,far]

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
  assert.ok(hit,'no surface at '+[u,v])
  return hit.point.y
}
const above=(u,v,from,model=near)=>ray(u,v,from,[0,1,0],model)?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
// Look straight at an elevation from outside and measure how far the first
// surface lies in front of its line (negative means recessed).
function facing(path,t,y,from,model=near){
  const l=new shell.GatewayLine(path),[u,v]=l.point(t,from),n=l.normal(t)
  const hit=ray(u,v,y,[-n[0],0,-n[1]],model)
  return hit&&{off:from-hit.distance,finish:finish(hit)}
}
function inside(ring,[u,v]){
  let odd=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j]
    if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)odd=!odd
  }
  return odd
}

test('four roof levels, the stair housings and the plant deck match the laser survey in both meshes',()=>{
  for(const m of both){
    for(const [u,v] of [[0,-16],[-14,-24],[24,-2],[29,14],[5,-6]])close(down(u,v,45,m),hall.roofs.main,.02)
    for(const [u,v] of [[-27,-6.5],[27.5,28.5],[-32.7,-2],[20.6,32.6]])close(down(u,v,45,m),hall.roofs.fourth,.02)
    close(down(-35,-7,45,m),hall.roofs.third,.02)
    for(const [u,v] of [[-35,3.5],[-27,8],[-43,-6]])close(down(u,v,45,m),hall.roofs.hall,.02)
    close(down(-21.5,-20,45,m),hall.roofs.dock,.02)
    close(down(6.1,-19,45,m),17.29,.02)
    close(down(12.4,-8,45,m),17.3,.02)
    close(down(17.5,-4,45,m),17.93,.02)
  }
})
test('both light wells and the planted court are open to the sky',()=>{
  for(const m of both){
    for(const [u,v] of [[-9.5,-14],[-12,-12],[24,7.5],[28,9]])close(down(u,v,45,m),4.3,.02)
    close(down(-43.4,5.3,45,m),hall.courtFloor,.02)
  }
})
test('the passage below the building is clear at eye level from the plaza to the lawn',()=>{
  const {plazaStation}=hall
  for(const m of both)for(const [t,to] of [[18.6,[8.5,1.5]],[18.6,[2,-3]],[20.4,[7,1]],[22.2,[3.5,-1.5]],[23.4,[7,1]]])for(const y of [.6,1.6,3.2]){
    const [u,v]=plazaStation(t,2),d=[to[0]-u,0,to[1]-v],length=Math.hypot(...d)
    const hit=ray(u,v,y,d,m)
    assert.ok(!hit||hit.distance>length,'blocked at '+[t,y,hit?.distance])
  }
})
test('walkers can cross the passage, the arcade, the loggias and the covered terrace',()=>{
  const walls=surveys['611'].groundWalls,blocked=p=>walls.some(r=>inside(r,p))
  assert.equal(walls,hall.gatewayHumanitiesGroundWalls)
  for(const p of [hall.plazaStation(20.4),[12,-11],[8,-3],[-21.3,-20],[-21.3,-6],[-21,7],[17,12],[17,20],hall.plazaStation(14.2,-1)])assert.equal(blocked(p),false,'closed at '+p)
  for(const p of [[0,-20],[-35,0],[28,10],[30,28],[18.5,29.5],...hall.tallColumns,...hall.lowColumns])assert.equal(blocked(p),true,'open at '+p)
})
test('five brick piers, fascia panels and a low ceiling front the lecture hall doors',()=>{
  const {hallPiers,hallDoors,hallCeiling,hallFace}=hall
  for(const m of both){
    // Look west from the lawn at a pier, a panel and the wall behind them.
    for(const v of hallPiers)close(ray(-15,v,1.5,[-1,0,0],m).distance,4.1,.01,'pier '+v)
    for(const [i,v] of hallPiers.entries())if(i){
      const middle=(v+hallPiers[i-1])/2
      close(ray(-15,middle,3.4,[-1,0,0],m).distance,4.27,.01,'panel '+middle)
      close(-15-ray(-15,middle,1.5,[-1,0,0],m).distance,hallFace,.2,'wall '+middle)
      close(above(-20.2,middle,1.5,m),hallCeiling,.01)
    }
    for(const v of hallDoors){
      const door=ray(-21,v+.5,1.5,[-1,0,0],m),lintel=ray(-21,v+.5,2.7,[-1,0,0],m)
      assert.equal(finish(door),mesh.ALUMINUM)
      assert.equal(finish(lintel),mesh.BOND)
      close(-21-door.distance,hallFace-.16,.05)
    }
  }
})
test('the slab edges overhang the recessed glass on every courtyard storey',()=>{
  // The lips project in front of the panes; the mitred box starts at 5.6 m.
  for(const [path,y,below,range] of [[hall.secondNorth,6,4.1,[9,40]],[hall.secondSouth,6,4.1,[8,30]],[hall.thirdSouth,9.8,7.8,[12,40]],[hall.fourthGlass,13.4,15.1,[8,50]]])for(const m of both){
    const l=new shell.GatewayLine(path)
    for(let t=range[0];t<range[1];t+=3.7){
      const at=l.point(t,.6)
      if(hall.tallColumns.some(c=>Math.hypot(c[0]-at[0],c[1]-at[1])<.7))continue
      const glass=facing(path,t,y,1.1,m),edge=facing(path,t,below,1.1,m)
      assert.ok(glass.off<.08,'glass in front of its line at '+[t,y,glass.off])
      assert.ok(edge.off>.1&&edge.off-glass.off>.12,'no overhang at '+[t,y,edge.off,glass.off])
    }
  }
})
test('soffits hang at the measured heights over the passage and the balcony',()=>{
  for(const m of both){
    close(above(12.5,-12.5,1.8,m),hall.soffits[0],.02)
    close(above(11.5,1.4,1.8,m),hall.soffits[1],.02)
    close(above(-.5,-6.6,9.6,m),hall.soffits[2],.02)
  }
})
test('stone, brick and cast bands use their own finishes on the plaza elevation',()=>{
  for(const m of both){
    const wall=facing(hall.plazaFace,3.42,5.6,2,m),brick=facing(hall.plazaFace,3.42,2,2,m),belt=facing(hall.plazaFace,3.42,4.7,2,m)
    close(wall.off,0,.01);assert.equal(wall.finish,mesh.TIED_PANEL)
    close(brick.off,0,.02);assert.equal(brick.finish,mesh.BOND)
    close(belt.off,stone.belt.face,.02);assert.equal(belt.finish,mesh.EXPOSED)
  }
})
test('twelve bays stand below nineteen on the long wall, and their panes are recessed',()=>{
  const {longWindows}=rhythm,l=new shell.GatewayLine(hall.longFace)
  assert.equal(longWindows.upper.length,12)
  assert.equal(longWindows.fourth.length,19)
  close(longWindows.upper[0],l.length-longWindows.upper[11],.3)
  for(const t of longWindows.upper){
    const p=l.point(t+.1,2),n=l.normal(t),pane=ray(p[0],p[1],5.6,[-n[0],0,-n[1]],glazing)
    close(2-pane.distance,-.2,.01,'pane at '+t)
    assert.equal(facing(hall.longFace,t+.1,5.6,2,far).finish,mesh.GLASS)
  }
})
test('nearby panes are clear and lead to rooms, distant panes are one opaque sheet',()=>{
  const ids=Array.from(glazing.geometry.getAttribute('finish').array)
  assert.ok(ids.filter(x=>x===mesh.GLASS).length>1200)
  assert.ok(ids.includes(mesh.RAIL_GLASS))
  assert.equal(Array.from(near.geometry.getAttribute('finish').array).includes(mesh.GLASS),false)
  assert.ok(Array.from(far.geometry.getAttribute('finish').array).filter(x=>x===mesh.GLASS).length>800)
  // Through the lobby doors one sees well into the entrance hall.
  const l=new shell.GatewayLine(hall.lobbyFace),t=12.7,p=l.point(t,1.5),n=l.normal(t)
  assert.ok(ray(p[0],p[1],1.9,[-n[0],0,-n[1]],glazing).distance<1.6)
  assert.ok(ray(p[0],p[1],1.9,[-n[0],0,-n[1]]).distance>4)
})
test('the double doors, boards and school name turn the corner of the passage',()=>{
  const l=new shell.GatewayLine(hall.lobbySide),c=l.s[1],{leaves,plate}=rhythm.passageDoors,{directory}=rhythm
  assert.ok(leaves[1][1]-leaves[0][0]>1.6&&leaves[1][1]-leaves[0][0]<1.9)
  const middle=(leaves[0][0]+leaves[0][1])/2
  const p=l.point(c+middle,1),n=l.normal(c+middle)
  close(1-ray(p[0],p[1],1.3,[-n[0],0,-n[1]],glazing).distance,-.03,.01)
  assert.ok(facing(hall.lobbySide,c+middle,.18,1).off>-.05,'foot rail')
  assert.ok(facing(hall.lobbySide,c+plate,1.44,1).off>.01,'plate')
  for(const [a,b] of directory.first)assert.ok(facing(hall.lobbySide,(a+b)/2,1.6,1).off>.03,'first face')
  for(const [a,b] of directory.second)assert.ok(facing(hall.lobbySide,c+(a+b)/2,1.6,1).off>.03,'second face')
  const q=letters.gatewaySchool
  let count=0
  for(let t=c-1.75;t<c+1.3;t+=.02)if(facing(hall.lobbySide,t,q.y+q.height*.5,.6,signs)?.off>.06)count++
  assert.ok(count>40,'letters missing: '+count)
  // First stroke of the N in the whole near mesh.
  const at=c+q.gap+q.unit*(113+96+20+14)
  assert.ok(facing(hall.lobbySide,at,q.y+q.height*.5,.6).off>.06)
})
test('the building name and number stand proud of their belts and only exist nearby',()=>{
  const n=letters.gatewayName,q=letters.gatewayNumber,face=stone.belt.face
  const count=(path,from,to,y,m)=>{
    let k=0
    for(let t=from;t<to;t+=.0125)if(facing(path,t,y,1,m)?.off>face+.03)k++
    return k*.0125
  }
  for(const f of [.25,.5,.75])assert.ok(count(hall.plazaFace,n.from,n.to,n.y+n.height*f,signs)>.35)
  assert.equal(count(hall.plazaFace,n.from-1,n.from-.05,n.y+.09,signs),0)
  assert.equal(count(hall.plazaFace,n.to+.05,n.to+1,n.y+.09,signs),0)
  assert.ok(count(hall.plazaFace,n.from,n.from+.2,n.y+.09,near)>.03)
  assert.ok(count(hall.southCorner,q.at-.16,q.at+.16,q.y+.08,near)>.05)
  assert.equal(count(hall.plazaFace,n.from,n.from+.2,n.y+.09,far),0)
  assert.throws(()=>letters.gatewayTextWidth('Q'),/No glyph/)
})
test('counters of the raised letters stay open and all their faces point outwards',()=>{
  // The holes of the sixes, As and Os would close if a ring were reversed.
  const l=new shell.GatewayLine(hall.southCorner),{at,length,y,height}=letters.gatewayNumber
  const k=length/letters.gatewayTextWidth('611'),t=at-length/2+33*k,p=l.point(t,1),n=l.normal(t)
  const hit=ray(p[0],p[1],y+height*.3,[-n[0],0,-n[1]])
  close(1-hit.distance,stone.belt.face,.012,'counter of the six')
})
test('the registered outline contains both wells and four storeys',()=>{
  const site=surveys['611']
  assert.equal(site.axis,grid)
  assert.equal(site.levels,4)
  assert.equal(site.holes.length,2)
  close(site.roof,hall.roofs.main)
  for(const h of site.holes)for(const p of h)assert.ok(inside(site.outline,p))
})
test('meshes contain finite vertices and stay within their triangle budgets',()=>{
  for(const [m,limit] of [[near,110000],[far,10000],[glazing,2000]]){
    assert.ok(Array.from(m.geometry.attributes.position.array).every(Number.isFinite))
    assert.ok(m.geometry.index.count/3<limit,m.geometry.index.count/3+' triangles')
  }
})
