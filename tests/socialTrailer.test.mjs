import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [m,{Section},{Campus},{Walkway},survey,site,{trailerModels},{trailerCourt},{bankPlants}]=await modules(
  'world/mesh','world/construction','world/campus','sim/walkway','world/surveySites',
  'world/socialTrailerSite','world/socialTrailer','world/socialTrailerCourt','world/flowerBanks')
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const grid=survey.trailerGrid,xy=(u,v)=>survey.plan(grid,u,v)
const local=(x,z)=>survey.metric(grid,x,z)
const level=(u,v)=>world.deck(...xy(u,v))
const g=new m.Batch(),film=new m.Batch(),far=new m.Batch(),court=new m.Batch(),labels=[]
for(const build of Object.values(trailerModels)){
  build(g,{put:(...args)=>labels.push(args)},film)
  build(far)
}
trailerCourt(court)
const s=new Section(g,grid),material=new MeshBasicMaterial()
const [walls,glass,distant,paving]=[g,film,far,court].map(a=>a.mesh(material))
const at=(u,v,y)=>new Vector3(...s.at(u,y,v))
function ray(mesh,a,b){
  const start=at(...a),to=at(...b).sub(start)
  return new Raycaster(start,to.clone().normalize(),0,to.length()).intersectObject(mesh,false)[0]
}
const finish=hit=>hit?.object.geometry.getAttribute('finish').getX(hit.face.a)
const top=(mesh,u,v)=>ray(mesh,[u,v,17],[u,v,3])?.point.y
const close=(a,b,e=.002)=>assert.ok(Math.abs(a-b)<e,[a,b,e].join(' vs '))

test('the two active SSTR buildings retain distinct footprints and a common directory number',()=>{
  for(const [id,z,roof] of [[157979889,-3.33,8.698],[157979890,6.39,8.714]]){
    const b=world.byId.get(id)
    assert.equal(b.c,'203')
    assert.equal(b.levels,1)
    assert.equal(b.rooftop,undefined)
    close(b.base,5.292)
    close(b.base+b.h,roof)
    close(local(b.x,b.z)[1],z)
    for(const u of [-8.16,9.95])for(const v of [z-3.6,z+3.6])
      assert.equal(world.obstacle(...xy(u,v),0)?.building?.id,id)
    for(const u of [-8.34,10.14])assert.equal(world.obstacle(...xy(u,z),0),undefined)
  }
  assert.equal(labels.filter(t=>t[2]==='203').length,1)
  assert.deepEqual(labels.filter(t=>t[2].includes('ROOMS')).map(t=>t[2]).sort(),['ROOMS 100-101','ROOMS 102-103'])
})

test('the membrane falls towards the two ends in both levels of detail',()=>{
  for(const mesh of [walls,distant]){
    for(const [x,z,y] of [[-8.48,-6,8.514],[.68,-6,8.698],[9.38,-6,8.523],
      [-8.48,5,8.509],[1.19,5,8.714],[9.39,5,8.54]])close(top(mesh,x,z),y,.004)
    for(const x of [-7.42,-1.74,1.197,9.21])assert.equal(top(mesh,x,1.52),undefined)
  }
})

test('the four tilting solar rows sit on the west half of the roadside unit alone',()=>{
  for(const mesh of [walls,distant]){
    for(let k=0;k<4;k++){
      const x=-7.802+k*2.148
      for(const z of [-4.86,-3.81,-2.76,-1.71]){
        assert.equal(finish(ray(mesh,[x+.55,z,10],[x+.55,z,8.21])),m.SOLAR)
        assert.equal(finish(ray(mesh,[x+1.923,z,10],[x+1.923,z,8.21])),m.MEMBRANE)
        assert.equal(finish(ray(mesh,[x+.55,z+9.72,10],[x+.55,z+9.72,8.21])),m.MEMBRANE)
        close(top(mesh,x+1.58,z)-top(mesh,x+.11,z),.156,.007)
      }
    }
  }
})

test('the OIT room plan has five corridor doors with vision lights and an open east landing',()=>{
  for(const [v,dir,doors] of [[.33,-1,[-3.939,-.894,5.984]],[2.73,1,[-3.939,4.661]]]){
    for(const u of doors){
      const a=[u,1.5,6.84],b=[u,v+.161*dir,6.84]
      assert.equal(finish(ray(glass,a,b)),m.COATED_GLASS)
      assert.equal(ray(walls,a,b),undefined)
      assert.equal(finish(ray(distant,a,b)),m.GLASS)
      assert.ok(ray(walls,[u,1.5,5.862],[u,v+.156*dir,5.862]))
      close(level(u,1.5),5.292)
    }
  }
  for(const mesh of [walls,distant,paving])assert.equal(ray(mesh,[14.75,1.933,6.636],[-12,1.933,6.636]),undefined)
})

test('the four shaded end windows and the row facing the service lane have separate reveals',()=>{
  for(const v of [-5.15,-1.46,4.57,8.26]){
    const a=[12,v,6.87],b=[9.93,v,6.87]
    assert.equal(finish(ray(glass,a,b)),m.COATED_GLASS)
    assert.equal(ray(walls,a,b),undefined)
    assert.equal(finish(ray(distant,a,b)),m.GLASS)
    assert.equal(finish(ray(walls,[12,v+.483,6.94],[9.94,v+.483,6.94])),m.ALUMINUM)
  }
  for(const u of [-6.958,-.831,2.179,5.251,8.273])
    assert.equal(finish(ray(glass,[u,-8.52,6.767],[u,-6.72,6.767])),m.COATED_GLASS)
})

test('both entrance flights have four equal rises to the gallery and the west ramp climbs continuously',()=>{
  for(const [toe,lip,foot,v] of [[10.05,9.042,4.596,1.636],[-8.24,-7.306,4.782,.926]]){
    const run=(toe-lip)/3
    const h=Array.from({length:5},(_,j)=>level(lip+(j-.5)*run,v))
    close(h[0],5.292)
    close(h[4],foot,.012)
    for(let j=1;j<5;j++)close(h[j-1]-h[j],(5.292-foot)/4,.014)
  }
  let last=level(-12.58,2.026)
  close(last,4.731)
  for(let u=-12.485;u< -6.275;u+=.095){
    const h=level(u,2.026)
    assert.ok(h>last&&h-last<.009)
    last=h
  }
  close(last,5.292,.01)
  assert.ok(world.blockedAt(...xy(-7.48,1.468),5.112,.239))
})

test('the east approach, both west exits and the cart lane stay clear at walking speed',()=>{
  const walkSegment=(a,b)=>{
    const [l,v]=a,[r,z]=b,n=Math.ceil(Math.hypot(l-r,v-z)/.083)
    let previous
    for(let j=0;j<=n;j++){
      const u=l+(r-l)*j/n,d=v+(z-v)*j/n
      const [x,y]=xy(u,d),h=world.deck(x,y,previous)
      assert.ok(world.free(x,y,.47)&&walk.free(x,y,.243)&&!world.blockedAt(x,y,h,.239),[u,d])
      if(previous!==undefined)assert.ok(Math.abs(h-previous)<.187,[u,d])
      previous=h
    }
  }
  for(const [a,b] of [[[18.55,1.572],[-5.162,1.572]],[[-5.162,2.062],[-19.71,2.062]],
    [[-5.162,.928],[-19.71,.928]],[[-19.378,-11.091],[17.236,-11.091]]]){
    walkSegment(a,b)
    walkSegment(b,a)
  }
  const p=(u,v)=>{const [x,z]=xy(u,v);return {x,z,y:level(u,v)}}
  for(const [a,b] of [[p(16.6,1.571),p(-13.7,1.571)],[p(-13.7,1.571),p(16.6,1.571)]]){
    const route=walk.route(a,b)
    assert.ok(route?.length)
    close(route.at(-1).x,b.x)
    close(route.at(-1).z,b.z)
  }
})

test('the map path avoids the divider and follows the measured ramp into the park',()=>{
  const points=world.data.paths.find(p=>p.k==='walk'&&p.p.at(-2)===167.31&&p.p.at(-1)===-62.99)?.p
  assert.ok(points)
  const line=[]
  for(let i=0;i<points.length;i+=2)line.push(local(points[i],points[i+1]))
  close(line[0][0],9.042)
  for(let i=1;i<line.length;i++){
    const [u,v]=line[i-1],[x,z]=line[i]
    if(u< -19)break
    for(let j=0;j<=100;j++){
      const p=xy(u+(x-u)*.01*j,v+(z-v)*.01*j)
      assert.ok(world.free(...p,.498)&&!world.blockedAt(...p,world.deck(...p),.305))
    }
  }
})

test('every court triangle agrees with navigation, sits above the substrate and has a visible surface',()=>{
  for(const {a,b,c} of site.trailerField.faces){
    for(const [i,j] of [[0,0],[1,0],[0,1],[.55,.34],[.04,.12]]){
      const [u,y,v]=a.map((p,k)=>p+i*(b[k]-p)+j*(c[k]-p))
      assert.ok(world.surface(...xy(u,v))<y-.017,[u,v,y])
    }
    const [u,y,v]=a.map((p,k)=>(p+b[k]+c[k])/3)
    close(level(u,v),y)
    const origin=[u,v,y+.024],end=[u,v,y-.024]
    close(ray(paving,origin,end)?.point.y,y,.015)
  }
})

test('the two beds stay planted and leave the entrance and the sidewalk open',()=>{
  const beds=[0,0]
  for(const {x,z,base,ivy} of bankPlants){
    const [u,v]=local(x,z)
    if(!ivy||u<10.06||u>17.34||v< -6.98||v>10.04)continue
    assert.ok(v<.33||v>2.73)
    close(base,level(u,v))
    beds[+(v>2.73)]++
  }
  assert.ok(beds[0]>28&&beds[1]>28)
})

test('both models and the road remain within a modest detail budget',()=>{
  for(const [batch,max] of [[g,4100],[film,68],[far,850],[court,2350]]){
    const {pos,normals,idx}=batch
    assert.ok(idx.length>0&&idx.length/3<max)
    assert.ok(pos.every(Number.isFinite)&&normals.every(Number.isFinite))
    assert.ok(idx.every(i=>i>=0&&i<pos.length/3))
  }
})

test('the two observed utility tops and the entrance stem are on the planted sides of their paths',()=>{
  for(const [x,z,h] of [[-12.33,8.076,7.128],[-10.97,8.315,5.836]]){
    close(top(paving,x,z),h)
    assert.ok(world.blockedAt(...xy(x,z),level(x,z)))
  }
  const east=world.data.trees.filter(([x,z])=>{
    const [u,v]=local(x,z)
    return Math.hypot(u-12.077,v+1.279)<.05
  })
  assert.equal(east.length,1)
  assert.ok(!walk.free(east[0][0],east[0][1],.243))
  assert.ok(walk.free(...xy(12.08,1.59),.243))
  assert.ok(world.blockedAt(...xy(5.853,2.53),5.292))
})

test('the asphalt strips share the crown at the turn and remain lower than the curb',()=>{
  for(let u=15.15;u<=18.999;u+=.167){
    close(level(u,-8.14),level(u,-8.134),.002)
  }
  for(const u of [-17,-12,-4,0,7,11,14]){
    close(level(u,-8.109)-level(u,-8.165),.129,.014)
  }
  const curb=site.edge(1.531)
  close(level(curb-.084,1.531)-level(curb+.082,1.531),.119,.012)
})

test('the visible walking mesh follows the two ramp edges and both road crossfalls',()=>{
  const samples=checkPaving(paving,local,(u,v)=>site.trailerField.level(u,v),
    [-21.395,27.895,-14.448,12.877],.042,.002,.00003)
  assert.ok(samples.count>250000)
})

test('the asphalt and lower apron meet the existing SSLH sidewalk on its two exposed edges',()=>{
  const g=survey.socialLectureGrid
  const join=(u,v,du,dv,h)=>{
    const [x,z]=survey.plan(g,u,v)
    const inStreet=survey.plan(g,u+du,v+dv)
    close(site.trailerLevel(...inStreet),h,.003)
    close(world.deck(...inStreet),world.deck(x,z),.008)
    assert.equal(site.trailerLevel(...survey.plan(g,u-du,v-dv)),undefined)
  }
  for(let v=8.05;v<12.38;v+=.114)join(-15.627,v,-.003,0,4.886-.0615*15.627)
  for(let u=-15.62;u< -10.61;u+=.132)join(u,12.394,0,.003,4.886+.0615*u)
})

test('oblique views into the east jambs meet the frame or pane before the classroom',()=>{
  for(const v of [-5.15,-1.46,4.57,8.26])for(const x of [-.416,.416]){
    for(const lean of [-1.73,-.94,.89,1.81]){
      const a=[11.05,v+x+lean,6.721],b=[9.908,v+x-.142*lean,6.721]
      assert.ok(ray(distant,a,b))
      assert.ok(ray(walls,a,b)||ray(glass,a,b))
    }
  }
})

test('the two service covers sit on asphalt and the drive turns past the eastern edge of the 2022 view',()=>{
  for(const [x,z] of [[21.52,-2.32],[20.24,.34],[20.43,-4.41],[19.33,-6.51]]){
    assert.equal(finish(ray(paving,[x,z,5],[x,z,3])),m.ASPHALT)
  }
  for(const [x,z] of [[24.037,-6.233],[26.171,-6.961]]){
    const hit=ray(paving,[x,z,5],[x,z,3])
    assert.equal(finish(hit),m.ALUMINUM)
    close(hit.point.y,level(x,z)+.015,.005)
  }
})
