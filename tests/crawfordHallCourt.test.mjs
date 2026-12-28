import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,plan,materials,hall,base,{Inscriptions}]=await modules('world/surveySites','world/crawfordHallPlan',
  'world/mesh','world/crawfordHall','world/crawfordHallBase','world/craft')
const {crawfordHallGrid:g}=site
const {Batch,BRONZE,GLASS,SMOKED_GLASS}=materials
const {arch,bay,deck,eastStair,guardN,guardS,guardTop,guardU,gymU,gymV,hallAt,hallV,linkU,lower,southGate,stair,westStair}=plan
const mat=new MeshBasicMaterial()
const build=make=>{
  const near=new Batch(),film=new Batch(),far=new Batch()
  make(near,new Inscriptions(),film)
  make(far)
  return {near,film,far}
}
const gym=build(hall.crawfordHall),link=build(hall.crawfordLink),santora=build(hall.crawfordSantora)
const all=[gym,link,santora]
const meshes=key=>all.map(b=>b[key]).filter(b=>b.idx.length).map(b=>b.mesh(mat))
const nearby=meshes('near'),distant=meshes('far'),windows=meshes('film')
const close=(x,y,epsilon=.004)=>assert.ok(Math.abs(x-y)<epsilon,x+' differs from '+y)
// Keep only the triangles that cross one level. Long scans stay exact and
// no longer test every return against the whole building.
function slice(mesh,y){
  const p=mesh.geometry.attributes.position,i=mesh.geometry.index.array,keep=[]
  for(let k=0;k<i.length;k+=3){
    const h=[p.getY(i[k]),p.getY(i[k+1]),p.getY(i[k+2])]
    if(Math.min(...h)<=y&&Math.max(...h)>=y)keep.push(i[k],i[k+1],i[k+2])
  }
  const cut=mesh.geometry.clone().setIndex(keep)
  cut.computeBoundingSphere()
  return new Mesh(cut,mat)
}
function rays(u,v,y,du,dv,dy,set=nearby){
  const [x,z]=site.plan(g,u,v)
  const way=new Vector3(g.c*du-g.s*dv,dy,g.s*du+g.c*dv).normalize()
  return new Raycaster(new Vector3(x,y,z),way).intersectObjects(set,false).map(({point,face,object})=>{
    const [u,v]=site.metric(g,point.x,point.z)
    return {u,v,y:point.y,finish:object.geometry.attributes.finish.getX(face.a)}
  })
}
const top=(u,v,set=nearby,y=25)=>rays(u,v,y,0,0,-1,set)[0]

test('the arched link leaves a clear passage on the axis of the two flights',()=>{
  assert.equal(arch.v,stair.v)
  for(const set of [nearby,distant]){
    for(const [v,y] of [[arch.v,1.8],[arch.v,3.7],[arch.v-3,2.2],[arch.v+3,2.2]]){
      const hit=rays(20,v,y,-1,0,0,set)[0]
      assert.ok(!hit||hit.u< -linkU-1,'open at '+v+', '+y)
    }
    for(const v of [arch.v-6,arch.v+6])close(rays(20,v,2.5,-1,0,0,set)[0].u,linkU)
    close(rays(20,arch.v,4.3,-1,0,0,set)[0].u,linkU)
    // Between the recessed lights, which hang 75 mm below the crown.
    close(rays(1.7,arch.v,2,0,0,1,set)[0].y,arch.crown,.05)
    close(top(0,arch.v,set,3).y,deck)
  }
  // The vault follows its circle, not a pointed or flat head.
  const axis=arch.crown-arch.radius
  for(const d of [-3.4,-2,1.3,3.1])
    close(rays(2,arch.v+d,1.9,0,0,1)[0].y,axis+Math.sqrt(arch.radius**2-d*d),.015)
})

test('the walkway, its parapet and two flights keep the surveyed levels',()=>{
  for(const set of [nearby,distant]){
    for(const [u,v] of [[10,-19.6],[-10,-19.6],[31.6,5.3],[-31.4,5],[12,57.1],[31.4,45]])close(top(u,v,set).y,deck,.02)
    for(const [u,v] of [[guardU,4],[-guardU,-9],[4,guardN],[12,guardS]])close(top(u,v,set).y,guardTop)
    for(const [f,k] of [[eastStair,1],[westStair,-1]]){
      const levels=Array.from({length:f.count-1},(_,i)=>top(k*(f.start+f.tread*(i+.5)),stair.v,set).y)
      const rise=(f.top-f.low)/f.count
      levels.forEach((y,i)=>close(y,f.top-rise*(i+1)))
      assert.ok(rise>.14&&rise<.16)
      close(top(k*(f.start-.02),stair.v,set).y,f.top)
      // Cheek walls stay level with the parapet, then fall beside the treads.
      for(const s of [-1,1]){
        const cheek=u=>top(k*u,stair.v+s*(stair.half+.17),set).y
        close(cheek(33.4),guardTop)
        close(cheek(k>0?35:36.5),k>0?1.87:1.31,.08)
      }
    }
  }
  // Six risers face the park and nine the lower west side.
  assert.deepEqual([eastStair.count,westStair.count],[6,9])
  const gate=(southGate.left+southGate.right)/2
  assert.ok(top(gate,guardS).y<=deck,'the south path passes through the parapet')
  for(const u of [southGate.left-.4,southGate.right+.4])close(top(u,guardS).y,guardTop)
})

test('parapet brackets stand proud of the wall on the casting module',()=>{
  const seen=[],level=[slice(nearby[0],2.2)]
  let on=false
  for(let v=-13.3;v<13.3;v+=.02){
    const hit=rays(40,v,2.2,-1,0,0,level)[0].u>guardU
    if(hit&&!on)seen.push(v)
    on=hit
  }
  assert.equal(seen.length,19)
  for(let i=1;i<seen.length;i++)close(seen[i]-seen[i-1],bay,.025)
})

test('piers, pale panels and the pool window close the storey below the walkway',()=>{
  const front=(u,y,set=nearby)=>-rays(u,-26,y,0,1,0,set)[0].v-gymV
  for(const set of [nearby,distant])for(let i=0;i<8;i++){
    const u=(i-3.5)*6*bay
    // Two piers cross at either corner and thicken a little higher up.
    close(front(u,-1.8,set),.36,i%7?.004:.03)
    if(i<7&&i)close(front(u+3*bay,-2.4,set),-.22)
  }
  // Midway between two piers the spandrel stops at .03 m and the panel shows.
  close(front(0,.2),.34)
  close(front(0,-.05),-.22)
  const pool=rays(-25.5,-26,-1.2,0,1,0)[0]
  assert.equal(pool.finish,GLASS)
  for(let i=-2;i<=2;i++)close(rays(40,i*5*bay+2.5*bay,-1.8,-1,0,0)[0].u-gymU,.36)
  assert.ok(top(3,-gymV+1,nearby,0)===undefined||top(3,-gymV+1,nearby,0).y<=lower+.31)
})

test('the academic centre has a pointed window beside a real passage',()=>{
  const {left,wall,right,floor,depth}=base.passage
  const middle=(wall+right)/2
  const through=rays(-40,middle,-1.2,1,0,0)[0]
  close(-through.u,gymU-depth,.01)
  close(rays(-gymU+3,middle,-1.2,0,0,-1)[0].y,floor)
  const glass=rays(-40,(left+wall)/2+.6,-.9,1,0,0,windows)[0]
  assert.equal(glass.finish,SMOKED_GLASS)
  const room=rays(-40,(left+wall)/2+.6,-.9,1,0,0)[0]
  assert.ok(room.u>glass.u+4,'the room has depth behind the glass')
  // At the tip only the middle of the opening is clear.
  const tip=y=>rays(-40,left+.75,y,1,0,0)[0].u+gymU
  assert.ok(tip(-.97)>2&&tip(-.5)<.4&&tip(-1.45)<.4)
})

test('the training hall is glazed in depth nearby and with one sheet far away',()=>{
  assert.ok(santora.film.surface.every(x=>x===SMOKED_GLASS))
  for(const i of [3,12,30,40]){
    const u=(i-.5-21)*bay
    const pane=rays(u,66,3.2,0,-1,0,windows)[0]
    close(pane.v,hallAt+hallV-.2)
    assert.ok(rays(u,66,3.2,0,-1,0)[0].v<pane.v-.4,'something stands behind bay '+i)
    assert.equal(rays(u,66,3.2,0,-1,0,distant)[0].finish,GLASS)
  }
  assert.ok(top(12,hallAt,nearby,4.9).y<deck+.6)
  assert.ok(rays(15,hallAt,3,0,0,1)[0].y<5.4,'the room has a ceiling below its roof')
  // Panes sit on both long sides, the short ends and nowhere above the link.
  const pane=(u,v,du,dv)=>rays(u,v,3.2,du,dv,0,windows).length
  assert.ok(pane(14.7,30,0,1)&&pane(40,hallAt,-1,0)&&pane(-40,hallAt,1,0))
  assert.equal(rays(.7,33,3.2,0,1,0,windows).filter(h=>h.v<hallAt).length,0)
})

test('raised letters name the hall near the south end of the east parapet',()=>{
  const {pos,surface}=gym.near,u=[],v=[],y=[]
  for(let i=0;i<surface.length;i++)if(surface[i]===BRONZE){
    const [a,b]=site.metric(g,pos[3*i],pos[3*i+2])
    u.push(a),v.push(b),y.push(pos[3*i+1])
  }
  assert.ok(u.length>300)
  close(Math.min(...v),14.14-1.05,.06)
  close(Math.max(...v),14.14+1.05,.06)
  close(Math.min(...y),1.545,.02)
  close(Math.max(...y),1.735,.02)
  close(Math.max(...u)-Math.min(...u),.028)
  // The lettering clears the leaning face everywhere, and reads from the park:
  // C, open to the right, comes first on the south side.
  const wall=rays(40,16.5,1.6,-1,0,0)[0].u
  assert.ok(Math.min(...u)>wall-.06&&Math.max(...u)>wall)
  const text=readFileSync(new URL('../src/world/crawfordHallTerrace.ts',import.meta.url),'utf8')
  assert.match(text,/'CRAWFORD HALL'/)
  assert.ok(!gym.far.surface.includes(BRONZE))
})

test('all batches are finite, free of collapsed triangles and lighter far away',()=>{
  for(const set of all)for(const b of Object.values(set)){
    const {pos,idx}=b
    assert.ok(pos.every(Number.isFinite))
    assert.ok(b.normals.every(Number.isFinite))
    const p=i=>new Vector3().fromArray(pos,idx[i]*3)
    for(let i=0;i<idx.length;i+=3){
      const a=p(i)
      assert.ok(p(i+1).sub(a).cross(p(i+2).sub(a)).lengthSq()>1e-18)
    }
  }
  for(const {near,far} of all)assert.ok(far.idx.length<near.idx.length*.38)
  const near=all.reduce((n,b)=>n+b.near.idx.length/3,0),far=all.reduce((n,b)=>n+b.far.idx.length/3,0)
  assert.ok(near<90000&&far<20000,near+' and '+far+' triangles')
})
