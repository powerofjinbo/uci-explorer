import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [m,{Section},{law},{education},{lawGrid:grid,metric,plan},{Campus},{lawCourt},
  site,stair,{Walkway}]=await modules('world/mesh','world/construction','world/law','world/education',
    'world/surveySites','world/campus','world/lawCourt','world/lawSite','world/lawTowerPlan','sim/walkway')
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const g=new m.Batch(),film=new m.Batch(),distant=new m.Batch(),court=new m.Batch()
for(const build of [law,education]){
  build(g,undefined,film)
  build(distant)
}
lawCourt(court)
const s=new Section(g,grid)
const material=new MeshBasicMaterial()
const [near,glass,far,paving]=[g,film,distant,court].map(b=>b.mesh(material))
const at=(u,v,y)=>new Vector3(...s.at(u,y,v))
const xy=(u,v)=>plan(grid,u,v)
const close=(actual,expected,epsilon=.001)=>assert.ok(Math.abs(actual-expected)<epsilon,
  `expected ${expected} ± ${epsilon}, got ${actual}`)
function ray(mesh,a,b){
  const origin=at(...a),dir=at(...b).sub(origin)
  return new Raycaster(origin,dir.clone().normalize(),0,dir.length()).intersectObject(mesh,false)[0]
}
const top=(mesh,x,z,y=30)=>ray(mesh,[x,z,y],[x,z,0])?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const obstacle=(x,z)=>world.obstacle(...xy(x,z),.005)?.building?.c
const radial=(r,t)=>[-49.601+r*Math.cos(t),-23.461-r*Math.sin(t)]
const tower=([x,z])=>[15.427+x,-16.892+z]

// Use the walk controller's footprint and its narrower furniture radius.
function follow(route,initial,last){
  let h=initial
  for(let j=1;j<route.length;j++){
    const [a,b]=route[j-1],[c,d]=route[j],n=Math.ceil(Math.hypot(c-a,d-b)/.11)
    for(let i=1;i<=n;i++){
      const u=a+(c-a)*i/n,v=b+(d-b)*i/n,[x,z]=xy(u,v)
      const next=world.deck(x,z,h),where=`at ${u},${v}, height ${next}`
      assert.ok(world.free(x,z,.47),where)
      assert.ok(walk.free(x,z,.243),where)
      assert.equal(world.blockedAt(x,z,next,.239),false,where)
      assert.ok(Math.abs(next-h)<.216,where)
      h=next
    }
  }
  close(h,last,.005)
}

test('Education and Law use different storey counts and share two unobstructed vestibules',()=>{
  for(const [code,n,roof,name] of [['3',3,17.31,'Education Building'],['4',4,21.49,'Law Building']]){
    const b=world.byNumber.get(code)
    assert.equal(b.n,name)
    assert.equal(b.levels,n)
    assert.equal(b.rooftop,undefined)
    close(b.base,3.505)
    close(b.base+b.h,roof)
  }
  for(const [z,sign,id] of [[-22.94,-1,'3'],[-10.835,1,'4']]){
    assert.equal(obstacle(10.45,z+sign),id)
    assert.equal(obstacle(15.42,z+3.11*sign),undefined)
    assert.equal(obstacle(15.42,z+3.27*sign),id)
    const door=ray(glass,[15.784,z,5.427],[15.784,z+4*sign,5.427]).point
    close(metric(grid,door.x,door.z)[1],z+3.18*sign)
  }
})

test('the stepped south corner of Law and all four Education sectors set the collision envelope',()=>{
  for(const [x,z] of [[34.406,0],[28.268,4],[22.178,10]]){
    assert.equal(obstacle(x-.052,z),'4')
    assert.equal(obstacle(x+.052,z),undefined)
  }
  for(const [t,r] of [[.117,80.887],[.365,78.457],[.608,76.013],[.887,73.537]]){
    assert.equal(obstacle(...radial(r-.075,t)),'3')
    assert.equal(obstacle(...radial(r+.075,t)),undefined)
    assert.equal(obstacle(...radial(48.159,t)),'3')
    assert.equal(obstacle(...radial(48.025,t)),undefined)
  }
})

test('both distances keep the roof falls, tower skylight and measured mechanical banks',()=>{
  for(const model of [near,far]){
    close(top(model,-22,2),21.462,.065)
    close(top(model,20,12.659),21.9)
    close(top(model,1.28,-.372),24.297,.06)
    close(top(model,5.36,3.73),24.297,.06)
    close(top(model,15.438,-16.891),21.38,.09)
    close(top(model,11.6,-16.56),19.961,.024)
    for(const [x,z] of [[-3.37,-67.43],[4.73,-56.89],[11.99,-40.12]])
      close(top(model,x,z),20.134,.03)
    close(top(model,...radial(50,.25)),17.11,.074)
    close(top(model,...radial(52,.51)),17.396,.11)
  }
  const hit=ray(glass,[15.971,-17.193,24],[15.971,-17.193,18])
  assert.equal(finish(hit),m.COATED_GLASS)
})

test('the courtyard lights are recessed and transparent with shaded rooms behind',()=>{
  for(const [u,z,y,dir,kind] of [[-7.34,-10.835,10.453,1,m.COATED_GLASS],
    [-7.34,-10.835,18.619,1,m.COATED_GLASS],[-11.47,-10.835,5.58,1,m.GLASS],
    [2.99,-22.94,10.138,-1,m.COATED_GLASS],[2.99,-22.94,14.284,-1,m.COATED_GLASS]]){
    const a=[u,z-dir*.44,y],b=[u,z+dir*3.44,y]
    const window=ray(glass,a,b),room=ray(near,a,b)
    assert.equal(finish(window),kind)
    close(window.distance,.604)
    assert.ok(room.distance>window.distance+.055)
    close(ray(far,a,b).distance,.44)
  }
  for(const [z,dir] of [[-10.835,1],[-22.94,-1]])
    assert.equal(ray(glass,[2.99,z-dir,8.085],[2.99,z+dir,8.085]),undefined)
})

test('all six tower flights support the same physical tread on ascent and descent',()=>{
  let count=0
  for(const [a,b,z,lo,hi,n] of stair.flights){
    for(let i=0;i<n;i++){
      const [x,v]=tower([a+(b-a)*(i+.5)/n,z+.816]),y=lo+(hi-lo)*(i+1)/n
      const p=xy(x,v)
      close(world.deck(...p,y-.18),y)
      close(world.deck(...p,y+.18),y)
      for(const model of [near,far])close(top(model,x,v,y+.524),y)
      count++
    }
  }
  assert.equal(count,81)
  const path=[[-3.179,-.76],[3.517,-.76],[3.517,.8],[-3.179,.8]].map(tower)
  for(const [a,b] of [[3.505,8.305],[8.305,12.565],[12.565,16.825]]){
    follow(path,a,b)
    follow(path.toReversed(),b,a)
  }
})

test('the two-level Education crossing and third Law crossing retain the lower public path',()=>{
  for(const j of [-1,1]){
    const path=[[-3.179,.8],[-3.179,1.785*j],[-2.95,2.47*j],[0,3.586*j],[0,7.712*j]].map(tower)
    for(const h of j===1?[8.305,12.565,16.825]:[8.305,12.565]){
      follow(path,h,h)
      follow(path.toReversed(),h,h)
      for(const [x,z] of path)for(const model of [near,far])close(top(model,x,z,h+.549),h)
    }
    const p=xy(...tower([0,j*5.577]))
    close(world.deck(...p,3.505),3.505)
    close(world.deck(...p,undefined,9),8.305)
    close(world.deck(...p),j<0?12.565:16.825)
  }
  assert.equal(world.blockedAt(...xy(...tower([0,0])),5),true)
  assert.equal(world.blockedAt(...xy(...tower([1.214,4.1])),8.305),true)
  assert.equal(obstacle(...tower([4.291,2.33])),'4')
})

test('paving, controller and terrain agree on all seven entrance flights',()=>{
  for(const [flights,z] of [[site.westStairs,-19.035],[site.eastStairs,-16.88]]){
    for(const [a,b,h,y,n] of flights){
      for(let i=0;i<n;i++){
        const x=a+(b-a)*(i+.51)/n,t=h+(y-h)*(i+1)/n
        close(top(paving,x,z),t,.01)
        close(world.deck(...xy(x,z)),t)
        assert.ok(world.surface(...xy(x,z))<t-.018)
      }
    }
  }
  follow([[-33,-17.86],[-27.55,-20.23],[-25.82,-20.84],[-22.88,-21.63],[-18.34,-21.61],
    [-16.74,-21.58],[-10.55,-21.2]],5.474,3.505)
  follow([[35.66,-16.88],[48.157,-16.88]],3.477,1.151)
})

test('both mapped routes pass under the bridges and the corrected palms clear the lantern',()=>{
  let n=0
  const approach=world.data.paths.find(({p})=>p[0]===620.78&&p[1]===-124.27)
  assert.deepEqual(approach.p.slice(2,4),[592.7,-152.92])
  for(const {p} of world.data.paths){
    const [x,z]=metric(grid,p.at(-2),p.at(-1))
    if(Math.abs(x-35.663)>.002||Math.abs(z+13.35)>.002)continue
    const points=[]
    for(let j=0;j<p.length;j+=2)points.push(metric(grid,p[j],p[j+1]))
    follow(points,3.505,3.456)
    n++
  }
  assert.equal(n,2)
  const trees=world.data.trees.filter(([x,z])=>Math.hypot(x-648,z+111)<5.3)
  assert.equal(trees.length,0)
})

test('the shared court includes the signed western wall and the blue street cover',()=>{
  const wall=ray(paving,[-43,2,7],[-36,2,7])
  assert.equal(finish(wall),m.SANDED)
  assert.ok(world.blockedAt(wall.point.x,wall.point.z,6.279))
  assert.equal(finish(ray(paving,[36.411,-22.07,10],[36.411,-22.07,4.2])),m.SAIL)
  for(const z of [-30.426,-27.631,-24.817])close(top(paving,-13.889,z),5.844,.22)
})

test('the inner curved walk and entrance paving sit above a continuous terrain cut',()=>{
  for(let i=0;i<32;i++){
    const t=.24+.022*i,p=xy(...radial(41.294,t))
    close(world.deck(...p),site.arcGrade(t),.027)
  }
  let count=0
  for(let u=-34.73;u<49.14;u+=.736)for(let v=-32.11;v< -10.84;v+=.798){
    const y=site.field.level(u,v)
    if(y===undefined)continue
    assert.ok(world.surface(...xy(u,v))<y-.016,`exposed terrain at ${u},${v}`)
    count++
  }
  assert.ok(count>1600)
})

test('the lower court keeps its tables, stepped planting ledge and open stair approach',()=>{
  for(const [x,z] of [...site.eastTables,...site.streetShades,...site.picnic,...site.patio,...site.pots])
    assert.equal(world.blockedAt(...xy(x,z),3.505),true)
  for(const [x,z] of site.planter)assert.equal(world.blockedAt(...xy(x,z),4.91),true)
  follow([[36.951,-16.895],[23.108,-16.895]],3.447,3.505)
  const inner=ray(glass,[15.971,-17.193,18.75],[15.971,-17.193,24])
  assert.equal(finish(inner),m.GLASS)
  close(top(near,...radial(59.26,.343)),17.61,.06)
})

test('near, distant and court geometry remain bounded and nondegenerate',()=>{
  assert.ok(g.idx.length/3<36000)
  assert.ok(film.idx.length/3>600)
  assert.ok(distant.idx.length/3<5000)
  assert.ok(court.idx.length/3<9900)
  for(const batch of [g,film,distant,court]){
    assert.ok(batch.pos.every(Number.isFinite))
    assert.ok(batch.normals.every(Number.isFinite))
  }
})
