import assert from 'node:assert/strict'
import {test} from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [{Campus},site,m,{Walkway},{continuing},{continuingCourt},ce,
  {healthTwo,healthTwoCourt},shc,{publicServices,policeWing,servicesCourt},ps]=await modules(
    'world/campus','world/surveySites','world/mesh','sim/walkway',
    'world/continuing','world/continuingCourt','world/continuingSite','world/healthTwo',
    'world/healthTwoSite','world/publicServices','world/publicServicesSite')
const {continuingGrid:c,healthTwoGrid:h,publicServicesGrid:s,policeGrid:p,plan,metric}=site
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const material=new MeshBasicMaterial()
function layers(...models){
  const near=new m.Batch(),glass=new m.Batch(),far=new m.Batch()
  for(const fn of models){
    fn(near,undefined,glass)
    fn(far)
  }
  return [near,glass,far].map(b=>b.mesh(material))
}
const [a,ceFilm,b]=layers(continuing),[l,shcFilm,r]=layers(healthTwo),[x,,z]=layers(publicServices,policeWing)
const close=(actual,expected,eps=.003)=>assert.ok(Math.abs(actual-expected)<eps,
  'Expected '+expected+' ± '+eps+', got '+actual)
function ray(mesh,grid,from,to){
  const vector=([u,v,y])=>{
    const [x,z]=plan(grid,u,v)
    return new Vector3(x,y,z)
  }
  const o=vector(from),dir=vector(to).sub(o),length=dir.length()
  return new Raycaster(o,dir.normalize(),0,length).intersectObject(mesh,false)[0]
}
const top=(mesh,grid,u,v,y=37)=>ray(mesh,grid,[u,v,y],[u,v,.5])?.point.y
const deck=(grid,u,v)=>world.deck(...plan(grid,u,v))
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('the five CE1 floors keep open colonnades and a permeable photovoltaic roof',()=>{
  const building=world.data.buildings.find(q=>q.c==='8')
  assert.equal(building.levels,5)
  close(building.base,10.186)
  for(const mesh of [a,b]){
    close(top(mesh,c,-31.414,7.125),31.704)
    close(top(mesh,c,18.072,21.661),31.704)
    close(top(mesh,c,-16.692,6.199),31.013)
    assert.ok((top(mesh,c,-16.044,6.199)??0)<30)
    close(top(mesh,c,-28.038,16.719,28),27.571)
    // The ray grazes the back of the column beside the east ramp.
    const jamb=ray(mesh,c,[14.491,-17.528,15.3],[11.491,-14.528,15.3])
    assert.ok(jamb&&jamb.distance<2.36)
    assert.equal(ray(mesh,c,[-24,9.17,16],[-15.84,9.17,16]),undefined)
  }
  const threshold=ray(ceFilm,c,[14,4.321,16],[19,4.321,16])
  assert.equal(finish(threshold),m.COATED_GLASS)
  assert.ok(ray(a,c,[14,4.321,16],[19,4.321,16]).distance>threshold.distance+1)
  const pane=ray(ceFilm,c,[-36,-7,11.5],[-30,-7,11.5])
  assert.equal(finish(pane),m.COATED_GLASS)
  close(pane.distance,ray(b,c,[-36,-7,11.5],[-30,-7,11.5]).distance)
  assert.ok(world.free(...plan(c,-19.8,9.31),.47))
  assert.ok(!world.free(...plan(c,-17.97,7.216),.32))
})

test('the diagonal ridge, raised monitors and suspended north canopy of SHC II survive the LOD change',()=>{
  for(const mesh of [l,r]){
    close(top(mesh,h,-29.544,-6.56),11.993,.06)
    close(top(mesh,h,-5.616,-1.5),11.317,.04)
    close(top(mesh,h,-14.117,-1.518),12.76,.05)
    close(top(mesh,h,3.94,-1.622),14.113,.04)
    close(top(mesh,h,15.975,-6.065),12.084,.034)
    close(top(mesh,h,22.549,-1.643),15.45,.041)
    close(top(mesh,h,-32.659,-1.73),8.03,.05)
    close(top(mesh,h,2.381,-8.431),9.039)
  }
  const from=[4.491,6.501,7.654],to=[4.491,1.25,7.654]
  const hit=ray(shcFilm,h,from,to)
  assert.equal(finish(hit),m.COATED_GLASS)
  close(hit.distance,ray(r,h,from,to).distance)
  assert.ok(world.free(...plan(h,-27,1.434),.381))
  assert.ok(!world.free(...plan(h,-13.12,2.741),.181))
  close(deck(h,-28.5,4.232),4.445)
  close(deck(h,-28.5,-8.62),5.614)
})

test('both Public Services links clear the court and the diagonal roof changes pitch above the lower lobby',()=>{
  for(const mesh of [x,z]){
    close(top(mesh,s,12.632,-5.772),9.879)
    close(top(mesh,p,-7.823,19.624),10.765,.024)
    close(top(mesh,p,17.414,21.625),9.914)
    close(top(mesh,s,17.834,20.67),9.97,.025)
    close(top(mesh,s,10.425,10.108),6.113)
    for(const u of [-13.291,17.529]){
      close(top(mesh,p,u,13.98),9.899)
      close(ray(mesh,p,[u,13.98,3],[u,13.98,7]).point.y,6.116)
      assert.ok(world.free(...plan(p,u,13.98),.45))
      close(deck(p,u,13.98),2.142)
    }
    assert.equal(top(mesh,p,-7.603,14.021),undefined)
  }
})

function walkPath(points,max=.206){
  let y=world.deck(...points[0])
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.079)
    for(let j=1;j<=n;j++){
      const loc=[x+(u-x)*j/n,z+(v-z)*j/n]
      const h=world.deck(...loc,y)
      close(h,y,max)
      assert.ok(world.free(...loc,.277)&&!world.blockedAt(...loc,h,.24)&&walk.free(...loc,.244),'Blocked at '+loc)
      y=h
    }
  }
  return y
}
test('new footpaths remain usable in both directions through the courts and down the hill',()=>{
  for(const id of [-8091,-8092,-8093,-8094,-7091,-7092,-6091,-6092,-6093]){
    const path=world.data.paths.find(q=>q.id===id)
    assert.ok(path)
    const line=[]
    for(let i=0;i<path.p.length;i+=2)line.push(path.p.slice(i,i+2))
    walkPath(line)
    walkPath(line.reverse())
  }
  for(const [grid,u,v] of [[c,16.855,-21.451],[c,25.915,-22.03],[s,42.33,-18.82]]){
    const [x,z]=plan(grid,u,v)
    const path=world.data.paths.find(q=>Math.hypot(x-q.p[0],z-q.p[1])<.09)
    assert.ok(path)
    const line=[]
    for(let i=0;i<path.p.length;i+=2)line.push(path.p.slice(i,i+2))
    walkPath(line)
    walkPath(line.reverse())
  }
  const gallery=[[-8.331,2.335],[-13.465,2.335],[-13.465,12.21],[-18.852,12.21],[-18.852,5.75]]
  close(walkPath(gallery.map(q=>plan(c,...q))),19.331)
  close(deck(c,-18.852,12.21),14.698)
})

test('the three paving fields clear every sampled terrain post and follow the walking datum',()=>{
  for(const [grid,grade,paint,box] of [
    [c,ce.plaza,continuingCourt,[-39.4,41,-23.9,23.5]],
    [h,shc.pavement,healthTwoCourt,[-35,22,-21.69,15]],
    [s,ps.field,servicesCourt,[-11,31.25,-26.38,29.75]],
  ]){
    const g=new m.Batch()
    paint(g)
    const level=(u,v)=>{
      const y=grade.level(u,v)
      if(y===undefined)return
      assert.ok(world.surface(...plan(grid,u,v))<y-.018,'Terrain above '+[u,v,y])
      // The double-height lobby has its own terrazzo finish.
      if(grid===c&&u> -30.846&&u< -22.925&&v> -13.042&&v<3.01)return
      return y
    }
    const coverage=checkPaving(g.mesh(material),(x,z)=>metric(grid,x,z),level,box,.143,.002,.00008)
    assert.ok(coverage.count>13000)
  }
})
