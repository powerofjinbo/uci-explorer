import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,DoubleSide,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [m,{Campus},{includes},site,{culturalCenter},c,porch,{studentServices},s,court,
  {lanternRows,lanternColumns},rf,{crossFalls},sf,{membraneY},paths,{servicesGarden},{random},bank]=await modules(
  'world/mesh','world/campus','world/plazaSite','world/surveySites','world/culturalCenter',
  'world/culturalPlan','world/culturalSite','world/studentServices','world/servicesPlan',
  'world/servicesSite','world/servicesLantern','world/servicesRoof','world/culturalFalls',
  'world/servicesFalls','world/roofSurface','world/servicesPaths','world/servicesGarden','world/campus','world/culturalBank')
const w=createCampus(Campus)
const {plan,metric,servicesGrid:R,cultureGrid:X}=site,P=porch.porchGrid
const close=(a,b,t=.002,label='')=>assert.ok(Math.abs(a-b)<t,label+' '+a+' vs '+b)
const at=(grid,x,z)=>plan(grid,x,z)
const deck=(grid,x,z)=>w.deck(...at(grid,x,z))
const build=draw=>{
  const mass=new m.Batch(),glass=new m.Batch()
  const names=[]
  draw(mass,{put(_p,_a,text){names.push(text)}},glass)
  const mat=new MeshBasicMaterial({side:DoubleSide})
  return {model:mass.mesh(mat),panes:glass.mesh(mat),names}
}
const cultural=build(culturalCenter),services=build(studentServices)
const ray=(model,grid,x,z,y,d=0)=>{
  const [a,b]=at(grid,x,z)
  const dir=d?new Vector3(d*grid.c,0,d*grid.s):new Vector3(0,-1,0)
  const h=new Raycaster(new Vector3(a,y,b),dir).intersectObject(model,false)[0]
  assert.ok(h,'missing surface near '+[x,z,y])
  return {y:h.point.y,dist:h.distance,finish:model.geometry.attributes.finish.getX(h.face.a)}
}
const zones=[
  ['103 porch',cultural,P,(x,z)=>porch.portalSurface(x,z)??porch.approachSurface(x,z),[-12,4,-17,6]],
  ['103 lawn',cultural,X,(x,z)=>bank.bankLevel(x,z),[4,20,-14.1,1.12]],
  ['103 patio',cultural,X,(x,z)=>porch.terraceSurface(x,z)===c.lowFloor?undefined:porch.terraceSurface(x,z),[14,36,-15,21]],
  ['105 west',services,R,(x,z)=>court.serviceSurface(...at(R,x,z)),[-60,-44,-2,15]],
  ['105 east',services,R,(x,z)=>court.serviceSurface(...at(R,x,z)),[-20,5,-16,4]],
]
for(const [zone,part,grid,level,bounds] of zones){
  test(zone+' has a continuous drawn surface at the pedestrian grade',()=>{
    const check=checkPaving(part.model,(x,z)=>metric(grid,x,z),level,bounds,.081,.01,.0001)
    assert.ok(check.count>4000)
  })
  test(zone+' keeps the terrain grid below the finished paving',()=>{
    const [l,r,a,b]=bounds
    let high=-Infinity,where
    for(let u=l;u<r;u+=.12)for(let v=a;v<b;v+=.119){
      const h=level(u,v)
      if(h===undefined)continue
      const [x,z]=at(grid,u,v)
      const e=w.surface(x,z)-h
      if(e>high){high=e;where=[u,v]}
      close(w.deck(x,z),h,.013,zone+' '+u+','+v)
    }
    assert.ok(high<-.002,'terrain projects '+high+' m at '+where)
  })
}
test('the service lane, sloping lawn and lower studio meet the same survey',()=>{
  const lane=w.data.paths.find(p=>p.n==='Aldrich Hall Service Road')
  assert.equal(lane.widths.length,lane.p.length/2)
  for(const [x,z] of [[13.046,.684],[13.312,6.73],[13.569,11.826]]){
    const [u,v]=at(X,x,z)
    assert.ok(lane.p.some((a,i)=>i%2===0&&Math.hypot(a-u,lane.p[i+1]-v)<.001))
  }
  for(const [x,z,y] of [[14,-10,1.18],[15,-9,1.51],[16,-7,1.52],[16,-6,1.47],
    [17,-4,1.89],[18,-2,2.02],[18,-1,1.64],[18,0,1.37],[18,1.07,.31]]){
    close(deck(X,x,z),y,.19,'grade '+x+', '+z)
  }
  for(let x=16.1;x<=19.14;x+=.12){
    close(deck(X,x,bank.bankEnd+.003),deck(X,x,bank.bankEnd-.003),.009)
  }
})
test('the 15 degree porch and both projecting walls register independently of the lower offices',()=>{
  for(const [u,v] of [[0,0],[3.23,-6.91],[c.portalEnd,c.entryNorth]]){
    const [x,z]=c.entryPoint(u,v)
    const [p,q]=metric(P,...plan(X,x,z))
    close(p,u,.00001)
    close(q,v,.00001)
  }
  for(const v of [c.frontFin,c.backFin]){
    assert.ok(!w.free(...plan(P,1.433,v),.26))
    assert.ok(w.free(...plan(P,-.697,v),.217))
  }
  for(let x=-7.641;x<3.44;x+=.341){
    assert.ok(w.free(...plan(P,x,-4.001),.32),'blocked patio at '+x)
    close(deck(P,x,-4.001),porch.patioY(x))
  }
  close(deck(P,3.61,-4.112),2.206)
  close(deck(X,18.525,2.156),.299)
  assert.ok(cultural.names.includes('CROSS-CULTURAL CENTER'))
  assert.ok(cultural.panes.geometry.index.count>=12)
})
test('two pairs of doors sit below the red lantern, all 30 upper reveals stay open',()=>{
  for(const u of [6.563,7.414,8.647,9.739]){
    const hit=ray(services.panes,R,s.westX-1,u,.96,1)
    close(hit.dist,1.194)
    assert.equal(hit.finish,m.GLASS)
  }
  for(const u of lanternColumns)for(const h of lanternRows){
    const q=ray(services.model,R,s.westX-.065,u,h,1)
    close(q.dist,.186)
    assert.equal(q.finish,m.GLASS)
  }
  assert.ok(services.names.includes('DIVISION OF CAREER PATHWAYS'))
  assert.ok(services.names.includes('COUNSELING CENTER'))
})
test('the plaster on each side of a jamb shares the edges of all six reveals',()=>{
  const {attributes:{position,normal,finish},index}=services.model.geometry
  const ends=lanternColumns.flatMap(x=>[x-.222,x+.222])
  const levels=[s.entryHead,...lanternRows.flatMap(h=>[h-.222,h+.222]),s.redTop-.046]
  const points=new Map(),segments=new Set()
  for(let i=0;i<position.count;i++){
    if(finish.getX(i)!==m.SANDED)continue
    const [x,z]=metric(R,position.getX(i),position.getZ(i))
    const face=[s.westX,s.westX+.246].findIndex(a=>Math.abs(x-a)<.0001)
    if(face<0||Math.abs(normal.getX(i)*R.c+normal.getZ(i)*R.s)<.99)continue
    const jamb=ends.findIndex(a=>Math.abs(z-a)<.0001)
    const level=levels.findIndex(a=>Math.abs(position.getY(i)-a)<.0001)
    if(jamb>=0&&level>=0)points.set(i,{key:face+','+jamb,level})
  }
  for(let i=0;i<index.count;i+=3){
    for(let j=0;j<3;j++){
      const a=points.get(index.getX(i+j)),b=points.get(index.getX(i+(j+1)%3))
      if(!a||!b||a.key!==b.key)continue
      assert.equal(Math.abs(a.level-b.level),1,'unsplit jamb at '+a.key)
      segments.add(a.key+','+Math.min(a.level,b.level))
    }
  }
  assert.equal(segments.size,2*ends.length*(levels.length-1))
})
test('cut grass is anchored on the actual bank and inset from the kerb',()=>{
  let count=0,steep=0
  for(const row of bank.bankRows){
    assert.equal(bank.cutGrass(...plan(X,row.left+.033,row.v)),undefined)
    for(const du of [.232,.473,.836,1.142,2.198,4.33,6.357,10.693]){
      const u=row.left+du,v=row.v
      const [x,z]=plan(X,u,v)
      const t=bank.cutGrass(x,z)
      if(!t)continue
      count++
      close(t.y,bank.bankLevel(u,v),.0001)
      for(const [p,q] of [[.027,0],[0,-.027]]){
        close(t.y+p*t.dx+q*t.dz,bank.bankLevel(...metric(X,x+p,z+q)),.021)
      }
      if(Math.hypot(t.dx,t.dz)>.619)steep++
    }
  }
  assert.ok(count>216&&steep>18)
})
test('the two crowns by the name monument are rooted outside the walk',()=>{
  for(const [u,v,top] of [[-8.583,-5.771,7.185],[-13.73,-5.91,8.314]]){
    const [x,z]=plan(P,u,v)
    const matches=w.data.trees.filter(t=>Math.hypot(t[0]-x,t[1]-z)<.294)
    assert.equal(matches.length,1)
    close(w.surface(x,z)+matches[0][2],top,.062)
    assert.equal(porch.approachSurface(u,v,.17),undefined)
  }
})
test('the two 105 entrances have independent grades and clear approaches',()=>{
  for(const z of [6.869,9.018])for(let x=-53.87;x<-45.26;x+=.34){
    assert.ok(w.free(...plan(R,x,z),.32),'west approach at '+x+','+z)
    close(deck(R,x,z),court.westY(x))
  }
  for(const z of [-16.21,-15.69]){
    const [x,v]=s.wing(s.officeR+.712,z)
    assert.ok(w.free(...plan(R,x,v),.268))
    close(deck(R,x,v),court.counselY(x,v))
  }
  for(const x of [-6.08,-3.714])
    close(deck(R,x,1.802),s.upperGrade,.005)
  const r=plan(R,-50.189,11.822)
  assert.ok(!w.free(...r,.337))
  close(w.deck(...r),court.bedSoil)
  const t=w.data.trees.find(t=>Math.hypot(r[0]-t[0],r[1]-t[1])<.13)
  assert.ok(t&&t[2]+court.bedSoil<2.45)
})
test('the two drive approaches meet the curb and keep the tall pine trunks in the bank',()=>{
  for(const rows of [paths.careerPath,paths.counselPath]){
    for(const [j,[p,q]] of rows.entries()){
      for(const f of [.21,.5,.79]){
        const [x,z,h]=p.map((v,i)=>v+(q[i]-v)*f)
        close(deck(R,x,z),h,j===rows.length-1?.045:.003,'paving section '+j)
      }
    }
  }
  for(const [u,v] of [[-10.516,-8.631],[-5.83,-9.981]]){
    const [x,z]=at(R,u,v)
    const tree=w.data.trees.find(t=>Math.hypot(x-t[0],z-t[1])<.25)
    assert.ok(tree&&tree[2]>17)
    for(let i=0;i<36;i++){
      const a=Math.PI*i/18
      const x=u+Math.cos(a)*.744,z=v+Math.sin(a)*.744
      assert.ok(!court.porchGrades.some(p=>includes(p.path,x,z)),'trunk on concrete at '+x+','+z)
    }
  }
  const plants=[]
  servicesGarden(plants,random(3951))
  assert.ok(plants.length>70)
  for(const b of plants){
    const [x,z]=metric(R,b.x,b.z)
    if(b.base!==undefined)close(b.base,deck(R,x,z),.034)
    else assert.ok(!court.porchGrades.some(p=>includes(p.path,x,z)))
  }
})
test('the rear screen and skewed office equipment keep their surveyed roof positions',()=>{
  close(ray(cultural.model,X,24.621,8.483,20).y,10.934,.081)
  close(ray(cultural.model,P,6.045,-2.473,16).y,7.694,.083)
  close(ray(cultural.model,X,36.191,10.275,16).y,10.934,.067)
  assert.equal(rf.officeUnits.length,8)
  for(const [u,v,,,h] of [...rf.officeUnits,...rf.westUnits]){
    const hit=ray(services.model,R,u,v,18)
    close(hit.y,h,.119)
  }
})
test('the continuous roof membranes keep the drainage triangles inside their own footprint',()=>{
  const fields=[
    [X,cultural,c.lowRoof,crossFalls.middle],[X,cultural,c.hingeRoof,crossFalls.hinge],
    [X,cultural,c.tallRoof,crossFalls.rear],
    [P,cultural,site.rect(c.entranceFace,c.portalNear,c.portalEnd,c.portalFar),crossFalls.lobby],
    [R,services,s.hallRoof,sf.lantern],[R,services,s.westRoof,sf.garden],
    [R,services,s.northRoof,sf.offices],[R,services,s.eastRoof,sf.terracotta],
  ]
  for(const [grid,{model},outline,roof] of fields){
    const x=outline.map(t=>t[0]),v=outline.map(t=>t[1])
    const box=[Math.min(...x),Math.max(...x),Math.min(...v),Math.max(...v)]
    const level=(x,z)=>includes(outline,x,z)?membraneY(roof,x,z):undefined
    const {count}=checkPaving(model,(x,z)=>metric(grid,x,z),level,box,.093,.004,.0001)
    assert.ok(count>1000)
  }
})
