import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [m,{Section},sites,{Campus},{Walkway},{vehicleLab},{vehicleCourt},site,bend,p,
  {lectureHall},{Inscriptions}]=await modules(
  'world/mesh','world/construction','world/surveySites','world/campus','sim/walkway',
  'world/vehicleLab','world/vehicleCourt','world/vehicleSite','world/vehicleWalk','world/vehiclePlan',
  'world/lectureHall','world/craft')
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const {engineeringGrid:grid,plan,metric}=sites
const solid=new m.Batch(),distant=new m.Batch(),yard=new m.Batch(),all=new m.Batch()
const s=new Section(yard,grid),words=[]
vehicleLab(solid,{put:(...args)=>words.push(args)})
vehicleLab(distant)
vehicleCourt(s)
vehicleCourt(new Section(all,grid))
vehicleLab(all,new Inscriptions())
lectureHall(all,new Inscriptions())
const material=new MeshBasicMaterial()
const [near,far,plaza,combined]=[solid,distant,yard,all].map(b=>b.mesh(material))
const close=(a,b,e=.002)=>assert.ok(Math.abs(a-b)<e,`expected ${b} ± ${e}, got ${a}`)
const xy=(u,v)=>plan(grid,u,v)
const uv=(x,z)=>metric(grid,x,z)
const at=([u,v,y])=>new Vector3(...s.at(u,y,v))
const ray=(mesh,a,b)=>{
  const from=at(a),direction=at(b).sub(from)
  return new Raycaster(from,direction.clone().normalize(),0,direction.length()).intersectObject(mesh,false)[0]
}
const down=(mesh,x,z,y=12)=>ray(mesh,[x,z,y],[x,z,.1])
const top=(...args)=>down(...args)?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const obstacle=(u,v)=>world.obstacle(...xy(u,v),.011)?.building
const deck=(u,v,y)=>world.deck(...xy(u,v),y)
const blocked=(u,v,y)=>world.blockedAt(...xy(u,v),y,.243)

test('a single registered L-shaped lab replaces the source parking box',()=>{
  const all=world.data.buildings.filter(b=>/Vehicle Performance/.test(b.n))
  assert.equal(all.length,1)
  const [b]=all
  assert.equal(b.id,952526107)
  assert.equal(b.style,'academic')
  assert.equal(b.levels,1)
  assert.equal(b.rooftop,undefined)
  assert.equal(b.p.length,12)
  close(b.base,1.788)
  close(b.base+b.h,6.268)
  assert.equal(obstacle(38.1,8.91)?.id,b.id)
  assert.equal(obstacle(38.1,9.24),undefined)
  assert.equal(obstacle(34.063,11.7)?.id,b.id)
  assert.equal(obstacle(34.33,11.7),undefined)
  assert.equal(obstacle(30.31,4.54),undefined)
  assert.equal(obstacle(31.33,4.54)?.id,b.id)
})

test('three planes meet the high flat and the lean-to falls away from the service road',()=>{
  for(const mesh of [near,far]){
    for(const [u,v,y] of [[26.93,5.2,5.842],[29.3,7.32,6.167],[29.77,9.13,6.268],
      [33.04,9,5.947],[31.42,12.7,5.93],[37.5,5.42,5.693],[39.8,8.375,5.409]])
      close(top(mesh,u,v),y,.007)
    assert.equal(top(mesh,37.5,11.5),undefined)
    close(top(mesh,40.88,10.44),5.886)
  }
  close(top(near,31.86,11.89),6.461)
  close(top(near,37.73,6.25),5.827)
})

test('the open leaves frame the workbench and the photographed three-line sign',()=>{
  assert.deepEqual(words.map(a=>a[2]),['UCI VEHICLE PERFORMANCE','ENGINEERING LAB','SAMUELI SCHOOL OF ENGINEERING'])
  for(const [pos,,,w] of words){
    const [x,z]=uv(pos[0],pos[2])
    close(x,30.31)
    close(z,4.408)
    assert.ok(w>1.25&&w<2.1)
  }
  for(const mesh of [near,far]){
    for(const x of [29.643,30.312,30.862])
      assert.ok(ray(mesh,[x,3,2.24],[x,14,2.24]).distance>9.4)
    for(const x of [28.769,31.65])
      close(ray(mesh,[x,3,2.24],[x,14,2.24]).distance,1.425,.006)
    close(ray(mesh,[30.31,3,4.833],[30.31,5,4.833]).distance,1.414)
    close(top(mesh,30.31,8.2,3.8),1.788)
    assert.equal(finish(down(mesh,30.31,8.2,3.8)),m.GRANITE)
  }
})

test('utility drops, cabinets and the bench meet the room floor or overhead support',()=>{
  close(top(near,26.1,11.572,3.798),2.651)
  close(top(near,26.878,11.706,3.788),2.32)
  assert.ok(top(near,26.09,11.304,3.818)>2.738)
  close(top(near,28.557,12.957,3.038),2.726)
  for(const p of [[26.07,11.72],[26.881,11.71],[33.44,10.23],[28.56,12.73]])
    assert.equal(obstacle(...p)?.id,952526107)
  assert.equal(obstacle(28.7,10.33),undefined)
  assert.ok(ray(near,[27.31,10.756,3.04],[27.31,10.756,4.6]).distance<1.23)
})

test('the white store and the green plant sit separately on the low court',()=>{
  close(top(plaza,45.7,3.03),3.96)
  close(top(plaza,45.1,6.884),4.04)
  close(top(plaza,47.54,7.62),4.145)
  close(top(plaza,49.131,6.92),1.511)
  assert.ok(top(plaza,50.271,8.52)>3.89)
  assert.ok(blocked(46.9,3.1,1.4))
  assert.ok(blocked(43.53,5.1,1.511))
  assert.equal(blocked(39.6,1.51,1.51),false)
})

test('entry stairs and dock retain the correct floor below the public engineering deck',()=>{
  close(deck(24.74,1.31),7.225)
  close(deck(24.74,1.31,2.791),2.791)
  close(world.deck(...xy(24.74,1.31),undefined,5.4),2.791)
  for(const [i,y] of [2.6423,2.4937,2.345,2.1963,2.0477].entries()){
    const v=1.552+(i+.5)*.294
    close(top(plaza,24.682,v,4),y)
    close(deck(24.682,v,2.77),y)
    close(deck(24.682,v,7.225),7.225)
  }
  assert.ok(blocked(25.715,3.03,2.17))
  assert.ok(blocked(25.968,5.45,7.225))
  assert.equal(blocked(24.611,2.81,2.34),false)
  assert.equal(blocked(23.23,11.19,7.225),true)
})

function traverse(points,previous,limit=.18){
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[c,d]=points[j],n=Math.ceil(Math.hypot(c-a,d-b)/.067)
    for(let i=0;i<=n;i++){
      const x=a+i*(c-a)/n,z=b+i*(d-b)/n,[u,v]=xy(x,z)
      const h=world.deck(u,v,previous)
      const label=`${x}, ${z} at ${h}`
      assert.ok(world.free(u,v,.243),label)
      assert.ok(walk.free(u,v,.243),label)
      assert.ok(!blocked(x,z,h),label)
      if(previous!==undefined)assert.ok(Math.abs(h-previous)<limit,label)
      previous=h
    }
  }
  return previous
}

test('a visitor can reach the workshop, turn at the stair foot and return from the dock',()=>{
  const approach=[[73.3,-1],[40,-1.2],[30.31,-1.2],[30.31,10.33]]
  close(traverse(approach,undefined,.102),1.788)
  const stair=[[30.31,10.33],[30.31,3.988],[24.61,3.988],[24.61,-13.027]]
  close(traverse(stair),2.791)
  close(traverse([...stair].reverse(),2.791),1.788)
})

test('the rear walk clears the angled wall and reaches both lecture hall exits',()=>{
  const route=world.data.paths.find(p=>p.k==='walk'&&p.p[0]===247.65&&p.p[1]===128.6)
  const points=[]
  for(let i=0;i<route.p.length;i+=2){
    const point=uv(route.p[i],route.p[i+1])
    if(point[0]<59)points.push(point)
  }
  assert.ok(points.length>=9)
  close(traverse(points),7.225)
  traverse([...points].reverse())
  traverse([[24.73,28.9],[24.52,33.22],[27.78,36.33],[27.78,38.27]],undefined,.064)
  for(const [u,v] of [[24.53,33.12],[27.815,37.31],[26,32.3]])
    close(deck(u,v),top(combined,u,v,9.8))
  assert.ok(blocked(36,bend.lowEdge(36),7.33))
  assert.equal(obstacle(29.53,32.28)?.c,'305')
  assert.equal(obstacle(25.435,33.573),undefined)
})

test('the tower colonnade stays open behind the tables and the central slot keeps its piers',()=>{
  traverse([[17.05,-14.331],[17.05,16.66],[14.75,18.8],[6.147,18.8]],7.225,.002)
  assert.equal(obstacle(14.457,2.306)?.c,'303')
  assert.equal(obstacle(14.81,4.31),undefined)
  assert.equal(obstacle(14.821,10.926)?.c,'303')
})

test('the campus collision heights agree with all visible court triangles and the lecture recess',()=>{
  const result=checkPaving(combined,uv,(x,z)=>site.vehicleField.level(x,z),[-11,72,-20,42],.146,.002,.00004)
  assert.ok(result.count>55000)
  for(const {a,b,c} of site.vehicleField.faces){
    for(let i=0;i<=5;i++)for(let j=0;j<=5-i;j++){
      const [x,y,z]=a.map((v,k)=>v+(b[k]-v)*i/5+(c[k]-v)*j/5)
      assert.ok(world.surface(...xy(x,z))<y-.012,`terrain crossed ${x},${z}`)
    }
  }
})

test('the workshop, yard and distance mesh stay finite and bounded',()=>{
  for(const [batch,limit] of [[solid,4250],[distant,850],[yard,6000]]){
    assert.ok(batch.idx.length/3<=limit,batch.idx.length/3+' triangles')
    for(const values of [batch.pos,batch.normals])assert.ok(values.every(Number.isFinite))
  }
  close(p.entry.half*2,1.852)
})

test('tap-to-walk turns around the handrail in either direction without climbing to the podium',()=>{
  const goal=([u,v,y])=>{
    const [x,z]=xy(u,v)
    return {x,z,y}
  }
  for(const [a,b] of [
    [[30.31,7.226,1.788],[24.83,-3.21,2.791]],
    [[24.74,-6,2.791],[30.31,6.34,1.788]],
    [[41.75,-2.491,1.495],[24.46,-1.287,2.791]],
  ]){
    const route=walk.route(goal(a),goal(b))
    assert.ok(route?.length)
    const path=[a,...route.map(({x,z})=>uv(x,z))]
    close(traverse(path,a[2]),b[2])
  }
})
