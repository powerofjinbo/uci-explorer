import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus,inside,nearestOnLine},mesh,{jaoSites,jaoBases,jaoTablets,jaoObstacles,jaoIsland},{jaoGarden},{jaoGrasses},{jaoChannel,supersededJaoArea},{reconcileJaoPaths}]=await modules(
  'world/campus','world/mesh','world/jaoPlan','world/jaoGarden','world/jaoPlanting','world/jaoMap','world/jaoCycleway')
const w=createCampus(Campus),g=new mesh.Batch(),labels=[]
jaoGarden(g,{put:(...args)=>labels.push(args)},w)
const garden=g.mesh(new MeshBasicMaterial())
const ground=(x,z)=>w.ground(x,z)
function ray(x,z,y=-3){
  const hits=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0),0,8).intersectObject(garden,false)
  return hits[0]?.point.y
}
const close=(a,b,tol=.00003)=>assert.ok(Math.abs(a-b)<tol,`${a} v ${b}`)

test('four separate supports have surveyed centres and level bearing surfaces',()=>{
  const refs=[
    ['quYuan',-22.455,-191.25,-6.735],['liBai',-22.48,-179.13,-6.394],
    ['maGu',-28.13,-185.21,-6.706],['laoZi',-32.16,-197.31,-6.426],
  ]
  assert.equal(jaoSites.length,4)
  for(const [id,x,z,y] of refs){
    const s=jaoSites.find(b=>b.id===id)
    close(s.x,x,.04)
    close(s.z,z,.04)
    assert.ok(-Math.sin(s.angle)>.6,'all carvings face the eastern path')
    for(const dx of [-.167,.023,.164])for(const dz of [-.126,.14])close(ray(x+dx,z+dz),y)
    const {drum,block}=jaoBases[id]
    // From above, the clipped crown hides the rim of Magu's drum.
    // Probe below the foliage as well as checking its own upper surface.
    close(ray(x+drum-.025,z,s.id==='maGu'?y+.035:undefined),y-block)
    assert.ok(y>ground(x,z)+.112)
  }
})

test('concrete borders follow the cross slope on all four beds',()=>{
  for(const s of jaoSites){
    const {bed,rim}=jaoBases[s.id],r=bed-rim*.48
    for(let j=0;j<12;j++){
      const a=(j+.27)*Math.PI/6,x=s.x+r*Math.cos(a),z=s.z+r*Math.sin(a)
      const y=ground(x,z),h=ray(x,z,y+.126)
      assert.ok(h-y>.029&&h-y<.12,`${s.id} at ${j}, ${h-y}`)
    }
  }
  const {x,z}=jaoSites.find(s=>s.id==='maGu')
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12,dx=Math.cos(a),dz=Math.sin(a)
    const tip=ray(x+.46*dx,z+.46*dz)
    assert.ok(tip>-6.48&&tip<-6.31,'the crown overhangs the round drum')
    close(ray(x+.2*dx,z+.2*dz),jaoSites.find(s=>s.id==='maGu').y)
  }
  close(ray(x+1.3,z),-6.423,.082)
  close(ray(x-1.3,z),-6.342,.082)
})

test('one continuous turf surface reaches the wash without covering the gravel or the stone beds',()=>{
  const finish=garden.geometry.getAttribute('finish')
  const hits=(x,z)=>{
    const h=ground(x,z)
    return new Raycaster(new Vector3(x,h+.2,z),new Vector3(0,-1,0),0,.21)
      .intersectObject(garden,false)
      .map(hit=>({m:finish.getX(hit.face.a),rise:hit.point.y-h}))
  }
  // Straddle the former seam between the east path and the planting circles.
  for(const [x,z] of [[-20.906,-187.02],[-18.078,-186.395],[-20.692,-184.478],
    [-18.141,-184.336],[-21.119,-175.721],[-19.518,-176.173]]){
    const turf=hits(x,z).filter(h=>h.m===mesh.MOWN)
    assert.equal(turf.length,1,`turf at ${x}, ${z}`)
    close(turf[0].rise,.017)
  }
  for(const s of jaoSites){
    const {bed,rim}=jaoBases[s.id]
    const surface=hits(s.x+bed-rim-.31,s.z)
    assert.ok(!surface.some(q=>q.m===mesh.MOWN),s.id+' stays open')
    const fill=s.id==='liBai'?mesh.RIVER_GRAVEL:mesh.MULCH
    assert.ok(surface.some(q=>q.m===fill),s.id+' bed finish')
  }
  for(const [z,l,r] of jaoChannel().slice(2,-2).filter((_,i)=>i%7===0)){
    assert.ok(hits((l+r)/2,z).some(q=>q.m===mesh.RIVER_GRAVEL),'gravel at '+z)
  }
})

test('the ornamental grasses root inside their respective beds and follow the curved divide',()=>{
  const rows=jaoGrasses()
  assert.deepEqual(rows,jaoGrasses())
  assert.equal(rows.filter(q=>q.kind==='sedge').length,22)
  assert.ok(rows.filter(q=>q.kind==='lily').length>=28)
  assert.ok(rows.filter(q=>q.kind==='silver').length>=28)
  for(const q of rows){
    const s=jaoSites.find(p=>p.id===(q.kind==='sedge'?'quYuan':'laoZi'))
    const {bed,drum,rim}=jaoBases[s.id],dx=q.x-s.x,dz=q.z-s.z,r=Math.hypot(dx,dz)
    assert.ok(r>drum+.18&&r<bed-rim-.173)
    if(q.kind==='sedge')continue
    const x=dx*Math.cos(s.angle)+dz*Math.sin(s.angle),z=dz*Math.cos(s.angle)-dx*Math.sin(s.angle)
    const dividing=z*.139-.72*Math.sin(Math.PI*z/(bed-rim))
    assert.equal(x>dividing?'lily':'silver',q.kind)
  }
})

test('the dry stream and the overlook conform to the underlying terrain',()=>{
  for(const [x,z] of [[-25.58,-205.08],[-26.28,-198.12],[-26.03,-190.03],
    [-24.27,-185.61],[-25.49,-180.12],[-25.12,-175.08],[-17.05,-199.37],[-17.58,-196.39],
    [-16.36,-193.48],[-15.55,-191.56]]){
    const h=ray(x,z)-ground(x,z)
    assert.ok(h>0&&h<.185,`${x}, ${z} offset ${h}`)
  }
})

test('the eastern bay connects to the path and the former line of stand-ins stays clear',()=>{
  const path=[[-12.81,-199.53],[-17.39,-199.53],[-17.48,-196.45],[-16.56,-193.72],[-15.52,-191.75]]
  const obstacles=jaoObstacles()
  // Check the registered shapes directly so the survey also runs in a
  // building-only checkout before the shared Campus patch is applied.
  const obstacle=(x,z,r)=>obstacles.find(o=>inside(x,z,o.p)||nearestOnLine(x,z,o.p,true).distance<r)
  assert.ok(!obstacle(-17.15,-199.16,1.54),'guide landing radius in the opening between the hedges')
  for(const s of jaoSites)assert.ok(obstacle(s.x,s.z,.24))
  for(const t of jaoTablets)assert.ok(obstacle(t.x,t.z,.24))
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    for(let k=0;k<=20;k++){
      const [x,z]=a.map((v,j)=>v+(b[j]-v)*k/20)
      assert.equal(obstacle(x,z,.24),undefined,`access to tablets at ${x},${z}`)
    }
  }
  for(const x of [-16,-19.15,-22.3])assert.ok(!obstacle(x,-186,.25))
})

test('the five inclined plates carry the dedication and only verified names',()=>{
  assert.equal(labels.length,5)
  assert.deepEqual(labels.map(a=>a[2]),['Lao Zi','Qu Yuan','Jao Family Sculpture Garden','Magu','Li Bai'])
  for(const [[x,y,z],angle,name,width,height,ink,tilt] of labels){
    assert.ok(tilt>.9&&-Math.sin(angle)>.6&&height>.025&&width>.18)
    const dz=y-ray(x,z)
    assert.ok(dz>0&&dz<.012,`${name} lettering offset ${dz}, ${ink}`)
  }
})

test('the garden stays in one finite, nondegenerate indexed batch',()=>{
  const geo=garden.geometry
  const {position,normal}=geo.attributes
  for(let j=0;j<position.count;j++){
    assert.ok(Number.isFinite(position.getX(j)+position.getY(j)+position.getZ(j)))
    close(Math.hypot(normal.getX(j),normal.getY(j),normal.getZ(j)),1,.0002)
  }
  assert.ok(geo.index.count/3<31000,`triangle count ${geo.index.count/3}`)
})


test('the channel terminates at the planted circles, without drawing a lip across any bed',()=>{
  const rows=jaoChannel()
  assert.ok(rows.length>90)
  for(const [z,l,r] of rows){
    assert.ok(r-l>.42)
    for(const s of jaoSites){
      const x=Math.min(r,Math.max(s.x,l))
      assert.ok(Math.hypot(x-s.x,z-s.z)>=jaoBases[s.id].bed-.039)
    }
  }
})

test('only the old park plaza and four offset garden shapes are superseded',()=>{
  const areas=w.data.areas.filter(supersededJaoArea)
  for(const a of areas){
    assert.ok(a.k==='garden'||a.k==='plaza')
    if(a.k==='plaza')assert.deepEqual(a.p,[-34,-238,-42,-182,9,-198,-6,-250])
    if(a.k==='garden')assert.ok(jaoSites.some(s=>inside(s.x,s.z,a.p)))
  }
  assert.ok(supersededJaoArea({k:'plaza',p:[-34,-238,-42,-182,9,-198,-6,-250]}))
  assert.ok(!supersededJaoArea({k:'plaza',p:[-128,-234,-111,-195,-44,-208,-45,-238]}))
  assert.ok(!supersededJaoArea({k:'lawn',p:[-39,-216,-26,-177,-20,-166,-17,-213]}))
  for(const s of jaoSites){
    const old=w.data.areas.find(a=>a.k==='garden'&&inside(s.x,s.z,a.p))
    if(old)assert.ok(areas.includes(old))
  }
})

test('the two asphalt shoulders share the south bridge section and follow the surveyed fork',()=>{
  const finish=garden.geometry.getAttribute('finish')
  function check(x,z,y,m,underWash=false){
    const hits=new Raycaster(new Vector3(x,y+.022,z),new Vector3(0,-1,0),0,.045).intersectObject(garden,false)
    // The tip of the rock swale crosses the western end of the cut.
    // Confirm that both layers meet the bridge in the right order.
    if(underWash)assert.equal(finish.getX(hits[0].face.a),mesh.RIVER_GRAVEL)
    const hit=hits[underWash?1:0]
    assert.ok(hit,'missing cover at '+[x,z])
    close(hit.point.y,y,.00004)
    assert.equal(finish.getX(hit.face.a),m,'surface at '+[x,z])
  }
  const c=Math.cos(.10005),s=Math.sin(.10005)
  for(const u of [-8.718,-2.158,-.59,-.431,.2,1.714,2.56,2.719,4.1,7.854]){
    const x=-21.986+c*u+s*47.01,z=-254.87-s*u+c*47.01
    check(x,z,ground(x,z)+.017,u>-.512&&u<2.622?mesh.ASPHALT:mesh.MOWN,u< -8)
  }
  for(const [x,z] of [[-16.012,-206.725],[-13.94,-199.584],[-11.128,-190.732],
    [-9.434,-189.76],[-12.545,-177.5],[-12.734,-174.1],[-6.056,-170.11],[-4.098,-171.04]])
    check(x,z,ground(x,z)+.017,mesh.ASPHALT)
  for(const [x,z] of [[-15.195,-177.2],[-16.152,-173.62],[-8.602,-189.76]])
    check(x,z,ground(x,z)+.017,mesh.MOWN)
  for(const [x,z] of [[-44.91,-201],[-41.3,-185.9],[-38.41,-175.2],[-36.9,-161.3],[-50.645,-195.3]])
    check(x,z,ground(x,z)+.012,mesh.MOWN)
  const edge=-32.547054+6.347335*3.772/10.418107,z=-217.628892+3.772
  check(edge-.03,z,ground(edge-.03,z)+.012,mesh.MOWN)
  assert.equal(ray(edge+.03,z),undefined)
})

test('measured paths rejoin at both ends of the clipped island and avoid the hedge in either direction',()=>{
  const source=JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url))).paths
  const paths=structuredClone(source).reverse(),original=paths.map(p=>p.p)
  reconcileJaoPaths(paths)
  const updated=paths.filter(({p},i)=>p!==original[i])
  assert.equal(updated.length,3)
  const snapshot=structuredClone(updated)
  reconcileJaoPaths(paths)
  assert.deepEqual(updated,snapshot)
  const stem=updated.find(({p})=>p[0]===-22.7)
  const west=updated.find(({p})=>p.at(-2)===-8.91)
  const east=updated.find(({p})=>p[0]===-8.91)
  assert.deepEqual(stem.p.slice(-2),west.p.slice(0,2))
  assert.deepEqual(east.p.slice(-2),west.p.slice(0,2))
  assert.deepEqual(east.p.slice(0,2),west.p.slice(-2))
  const walls=jaoObstacles()
  for(const [z,l,r,top] of jaoIsland.slice(1,-1)){
    const x=(l+r)/2
    assert.ok(walls.some(o=>inside(x,z,o.p)))
    close(ray(x,z),top,.055)
  }
  for(const {p,widths} of updated){
    assert.equal(widths.length,p.length/2)
    for(let k=2;k<p.length;k+=2){
      const n=Math.ceil(8*Math.hypot(p[k]-p[k-2],p[k+1]-p[k-1]))
      for(let i=0;i<n;i++){
        const x=p[k-2]+(p[k]-p[k-2])*i/n,z=p[k-1]+(p[k+1]-p[k-1])*i/n
        if(z< -208.21)continue
        for(const o of walls)assert.ok(!inside(x,z,o.p)&&nearestOnLine(x,z,o.p,true).distance>.97)
        assert.ok(w.free(x,z,.47))
      }
    }
  }
})
