import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{engineeringTower},p,base,plant]=await modules(
  'world/surveySites','world/mesh','world/craft','world/engineeringTower',
  'world/engineeringTowerPlan','world/engineeringTowerBase','world/engineeringTowerPlant')
const {engineeringGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
engineeringTower(solid,new Inscriptions(),film)
engineeringTower(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
const close=(a,b,e=.005)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
// Rays use the frame of one arm: a across it, r outwards from the centre.
// Arms are numbered south, west, north and east.
function ray(k,a,y,r,[da,h,dr],model=near){
  const t=k*Math.PI/2,c=Math.round(Math.cos(t)),s=Math.round(Math.sin(t))
  const u=a*c-r*s,v=a*s+r*c,du=da*c-dr*s,dv=da*s+dr*c
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*du-grid.s*dv,h,grid.s*du+grid.c*dv).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const inward=(k,a,y,m=near,r=40)=>{const hit=ray(k,a,y,r,[0,0,-1],m);return hit&&r-hit.distance}
const down=(u,v,m=near,h=60)=>ray(0,u,h,v,[0,-1,0],m)?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const arms=[0,1,2,3],reach=k=>k%2?p.longArm:p.shortArm
const lines=j=>p.firstBlade+p.bay*j

test('two long and two short arms agree with the registered footprint',()=>{
  const {outline}=sites.surveys['303']
  close(Math.max(...outline.map(([u])=>u)),p.longArm)
  close(Math.max(...outline.map(([,v])=>v)),p.shortArm)
  for(const m of [near,far])for(const k of arms)for(const side of [-1,1])
    close(inward(k,side*lines(2.5),p.noses[2],m),reach(k)+p.lip)
})

test('scooped sills project by nearly a metre in front of six panes on every half arm',()=>{
  for(const [m,set] of [[near,.07],[far,0]])for(const k of arms)for(const side of [-1,1])for(const j of [1,4]){
    const y=p.noses[j]+(p.paneSill+p.rise+p.paneHead)/2
    for(let i=0;i<p.bays;i++){
      const a=side*lines(i+.42),hit=ray(k,a,y,40,[0,0,-1],m)
      assert.equal(finish(hit),mesh.GLASS)
      close(40-hit.distance,reach(k)+p.back-set)
    }
    for(let i=1;i<p.bays;i++)close(inward(k,side*lines(i),y,m),reach(k)+p.blade)
    // The corner of the arm is cut away over the full height.
    close(inward(k,side*(p.outerCut.u+p.flank)/2,y,m),reach(k)+(p.blade+p.outerCut.v)/2)
  }
})

test('glazed corner boxes keep their noses, leaning spandrels and level soffits',()=>{
  const glass=p.cornerNose-p.spandrelDepth
  for(const m of [near,far])for(const k of arms)for(const j of [0,3,5]){
    const y=p.floorAt(j)
    close(inward(k,12,y+.25,m),p.cornerNose,.01)
    close(inward(k,12,y+1.32,m),p.cornerNose-.24,.02)
    // The other face of the same box belongs to the neighbouring arm.
    close(inward((k+3)%4,-12,y+.25,m),p.cornerNose,.01)
    if(m===far)close(inward(k,12,y+2.4,m),glass)
  }
  for(const m of [near,far])for(const k of arms)
    close(ray(k,12.5,p.deck+1,12.5,[0,1,0],m).point.y,p.floorAt(0)+p.spandrel[0][1],.01)
  for(const k of arms)for(const j of [0,3,5]){
    const y=p.floorAt(j)+2.4
    close(inward(k,12,y,glazing),glass)
    assert.ok(inward(k,12,y)<glass-2.5,'a room lies behind the clear pane')
  }
})

test('deep slots divide all four arms and only the long arms carry braced screens',()=>{
  const y=p.floorAt(4)+.25
  for(const m of [near,far])for(const k of arms){
    close(inward(k,.4,p.floorAt(1)+.25,m),reach(k)+p.slotNose,.01)
    if(k%2)assert.ok(inward(k,.4,y,m)>p.longArm)
    else close(inward(k,.4,y,m),p.shortArm+p.slotNose,.01)
    // The return beside the slot keeps its flat angle and dark inner wall.
    const side=ray(k,0,p.floorAt(2)+2.4,reach(k)-1.2,[1,0,0],m)
    close(side.distance,p.slotSide)
  }
  const cap=(u,m)=>down(u,0,m)
  for(const m of [near,far])for(const u of [-21,21])close(cap(u,m),p.mast.cap)
})

test('copings, arm decks and the hipped roof with its sunken gallery stand at the surveyed heights',()=>{
  for(const m of [near,far]){
    for(const k of arms)for(const side of [-1,1]){
      const r=reach(k)+(p.capFront+p.capRear)/2
      close(ray(k,side*8.6,60,r,[0,-1,0],m).point.y,p.capTop,.05)
    }
    for(const [u,v] of [[8,-17.5],[-8.5,-17],[18.5,6],[17.7,9.2]])close(down(u,v,m),p.roof,.05)
    for(const [u,v] of [[5.4,9.3],[-1.4,8.8],[.3,-9.4],[-4.2,9.4]])
      close(down(u,v,m),p.hip(Math.max(Math.abs(u),Math.abs(v))))
    // The crossing over the northern slope has its own timber treads.
    if(m===near)close(down(1.2,-10.8),p.hip(10.8)+.1,.01)
    for(const u of [-p.beam.u,p.beam.u])for(const v of [-7,7])close(down(u,v,m),p.beam.top)
    close(down(-2,-1,m),p.trench.floor)
    close(down(9.6,-1.3,m),p.trench.upper)
    for(const v of [p.trench.north,p.trench.south])close(down(-3.6,v,m),p.trench.top,.05)
  }
})

test('rooftop plant keeps its independent heights and is not mirrored between the ends',()=>{
  const boxes=plant.units
  for(const [m,list] of [[near,boxes],[far,boxes.filter(x=>x.far)]])for(const {at:[a,b,c,d],top} of list){
    // A few low boxes run below a neighbour, never above their own height.
    const seen=[.3,.55,.7].some(i=>[.3,.55,.7].some(j=>Math.abs(down(a+(b-a)*i,c+(d-c)*j,m)-top)<.01))
    assert.ok(seen,[a,b,c,d]+' has no surface at '+top)
  }
  // Both air handlers have their tall annex towards the north.
  for(const m of [near,far])for(const u of [-19.7,19.7]){
    assert.ok(down(u,-4.5,m)>44.3)
    close(down(u,-.8,m),43.68,.01)
  }
  for(const m of [near,far])for(const [u,v] of plant.stacks)close(down(u,v,m),plant.stackTop,.02)
})

test('the terrace rail has a post on each axis and a pale joint in its sloping fascia',()=>{
  const {rail,joint,toe}=p.terrace,edge=k=>k%2?p.terrace.u:p.terrace.v
  for(const k of arms){
    const at=edge(k)-rail.set,y=(toe+rail.foot)/2+.05
    for(const m of [near,far]){
      close(inward(k,.05,y,m),at-.004,.01)
      close(inward(k,4*p.terrace.step,y,m),at-.004,.01)
      close(ray(k,5,20-4,at-.2,[0,-1,0],m).point.y,rail.top)
      close(inward(k,5,joint-.2,m),edge(k))
      const lean=edge(k)-inward(k,5,(joint+p.terrace.top)/2,m)
      assert.ok(lean>.12&&lean<.19)
    }
    // Between two posts the view passes under the handrail to the glazing.
    assert.ok(inward(k,3.5*p.terrace.step,y)<p.coreFront)
    close(inward(k,5,joint),edge(k)-.03)
  }
})

test('tapered walls rise directly behind the rail and leave the bays between them open',()=>{
  for(const m of [near,far])for(const k of arms){
    const edge=k%2?p.pier.long:p.pier.short,mid=(p.slotWall.inner+p.slotWall.outer)/2
    for(const side of [-1,1]){
      for(const a of [mid,(p.core+p.flank)/2])close(inward(k,side*a,13.9,m),edge,.02)
      // Pier feet are set back under the terrace.
      const foot=inward(k,side*(p.core+p.flank)/2,p.ground+.1,m)
      close(foot,edge-p.pier.taper,.07)
      for(const y of [p.ground+1.6,p.deck+1.6]){
        const bay=dir=>ray(k,side*6.5,y,14.6,[dir*side,0,0],m).distance
        close(6.5-bay(-1),p.slotWall.outer,.01)
        close(6.5+bay(1),p.core,.01)
      }
    }
    // The second opening of each outer wall wraps around the corner.
    for(const y of [p.ground+1.5,p.deck+1.5]){
      const back=inward(k,12.2,y,m)
      assert.ok(back<p.core+.1&&back>p.core-.3)
    }
  }
  assert.equal(base.pierEdge(p.longArm)-base.pierEdge(p.shortArm),p.pier.long-p.pier.short)
})

test('proposed collision walls match the pier feet and keep the arcade open on four sides',()=>{
  const rings=p.engineeringTowerGroundWalls,y=p.ground+.1
  assert.equal(rings.length,18)
  for(const ring of rings.slice(1,-1)){
    const us=ring.map(([u])=>u),vs=ring.map(([,v])=>v)
    const [a,b,c,d]=[Math.min(...us),Math.max(...us),Math.min(...vs),Math.max(...vs)]
    // The vestibule ends inside the two walls beside it.
    const flanking=b<0&&Math.max(Math.abs(c),Math.abs(d))<3,away=Math.sign(c+d)
    const sides=flanking?[[0,away,(d-c)/2]]:[[1,0,(b-a)/2],[-1,0,(b-a)/2],[0,1,(d-c)/2],[0,-1,(d-c)/2]]
    for(const m of [near,far])for(const [du,dv,half] of sides)
      close(ray(0,(a+b)/2,y,(c+d)/2,[du,0,dv],m).distance,half,.07)
  }
  const door=rings.at(-1).map(([u])=>u)
  close(Math.min(...door),-p.door.front)
  close(inward(1,1.3,p.ground+1.07,near),-Math.min(...door),.1)
  for(const m of [near,far])for(const k of arms)for(const h of [.4,1.2,1.8])
    assert.ok(!ray(k,-15,p.ground+h,base.pierEdge(reach(k))+.4,[1,0,0],m),'the outer walk is clear')
})

test('only the west arm has the glazed vestibule and its vaulted canopy',()=>{
  for(const m of [near,far])for(const k of arms){
    const roof=ray(k,.01,16.4,19,[0,-1,0],m)
    if(k!==1){assert.ok(!roof||roof.point.y<15);continue}
    // The vault is a chain of chords, so it is checked where they meet.
    close(roof.point.y,base.canopyY(0,19))
    close(ray(k,-p.canopy.half*2/3,16.4,19,[0,-1,0],m).point.y,base.canopyY(1.7,19),.01)
    assert.ok(base.canopyY(0,19)-base.canopyY(1.7,19)>.23)
    assert.ok(!ray(k,0,16.4,p.canopy.front+.2,[0,-1,0],m))
  }
  const y=p.ground+1.7
  close(inward(1,.5,y,glazing),p.door.front-.03)
  close(inward(1,.5,y,far),p.door.front)
  assert.ok(inward(1,.5,y)<12,'the lobby continues behind the doors')
  for(const m of [near,far])for(const k of [0,2,3])close(inward(k,.5,y,m),p.groundFront,.06)
})

test('raised letters follow the leaning fascia on the west and south sides',()=>{
  const relief=(k,{u,length,y,height},m)=>{
    const d=k%2?p.terrace.u:p.terrace.v,slope=p.terrace.lean/(p.terrace.top-p.terrace.joint)
    let count=0
    for(let i=0;i<64;i++)for(const t of [.3,.7]){
      const h=y+height*t,out=inward(k,u-length/2+length*(i+.5)/64,h,m)-(d-(h-p.terrace.joint)*slope)
      if(out>.012&&out<.05)count++
    }
    return count
  }
  assert.ok(relief(1,base.westName,near)>32)
  assert.ok(relief(0,base.southName,near)>32)
  assert.equal(relief(1,base.westName,far),0)
  assert.equal(relief(3,base.westName,near),0)
  assert.equal(relief(2,base.southName,near),0)
})

test('both detail levels are finite and the distant tower keeps a reduced budget',()=>{
  for(const g of [solid,film,distant]){
    assert.ok(g.pos.every(Number.isFinite)&&g.uv.every(Number.isFinite))
    assert.equal(g.pos.length,g.normals.length)
  }
  assert.ok(distant.pos.length<solid.pos.length*.25)
})
