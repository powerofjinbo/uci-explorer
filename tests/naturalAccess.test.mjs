import assert from 'node:assert/strict'
import {test} from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [m,{Campus},{Walkway},sites,s,d,{naturalDropCourt},{naturalServiceCourt},one,drive]=await modules(
  'world/mesh','world/campus','sim/walkway','world/surveySites','world/naturalServiceSite',
  'world/naturalDropSite','world/naturalDropCourt','world/naturalServiceCourt',
  'world/naturalOneSite','world/bisonDrive')
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const grid=[sites.naturalOneGrid,sites.naturalGrid,d.dropGrid,sites.bisonGrid]
const at=(j,u,v)=>sites.plan(grid[j],u,v)
const close=(a,b,e=.002)=>assert.ok(Math.abs(a-b)<e,[a,b,e].join(' vs '))
const dock=new m.Batch(),front=new m.Batch(),names=[]
naturalServiceCourt(dock)
naturalDropCourt(front,{put:(...t)=>names.push(t[2])})
const material=new MeshBasicMaterial()
const [service,plaza]=[dock,front].map(g=>g.mesh(material))
function height(mesh,j,u,v){
  const [x,z]=at(j,u,v)
  return new Raycaster(new Vector3(x,18,z),new Vector3(0,-1,0)).intersectObject(mesh,false)[0]?.point.y
}
function clear(j,u,v){
  const [x,z]=at(j,u,v),y=world.deck(x,z)
  assert.ok(world.free(x,z,.239)&&!world.blockedAt(x,z,y,.239)&&walk.free(x,z,.239),'Obstruction at '+[j,u,v])
  return y
}

test('the two service flights have ten and nine rises, with dry landings at both ends',()=>{
  assert.deepEqual(s.flights.map(t=>t.count),[10,9])
  for(const [j,f] of s.flights.entries()){
    for(const offset of [.379,f.width/2,f.width-.379]){
      for(let i=0;i<f.count;i++){
        const high=clear(j,...s.step(j,i-.034,offset)),low=clear(j,...s.step(j,i+.034,offset))
        close(high,s.rise(j,i))
        close(low,s.rise(j,i+1),.014)
        assert.ok(high-low>.135&&high-low<.179)
      }
      for(const k of [-4,-2,f.count+1,f.count+3]){
        const p=s.step(j,k,offset)
        close(clear(j,...p),f.field.level(...p))
      }
    }
  }
  const seam=(u,v)=>world.deck(...at(0,u,v))
  for(let v=4.1;v<5.96;v+=.13)close(seam(-45.623,v),seam(-45.617,v),.003)
})

test('the enclosure roofs stay open beside the tank, silencer and screen',()=>{
  for(const [u,v,h] of [[-49.633,1.993,11.565],[-49.029,10.331,10.738],
    [-51.735,1.892,9.521],[-51.735,9.145,11.345],[-51.05,3.133,6.867],[-51.12,8.56,6.922]]){
    close(height(service,0,u,v),h,.022)
    const [x,z]=at(0,u,v)
    assert.ok(world.blockedAt(x,z,world.deck(x,z),.239))
  }
  for(let u=-55.42;u< -42.16;u+=.131)clear(0,u,5.012)
})

test('the lowered curb, two lamps and three raised planters leave the glass doors accessible',()=>{
  assert.equal(d.beacons.length,2)
  assert.equal(d.planters.length,3)
  assert.deepEqual(names,['NO','PARKING','ANY','TIME'])
  for(const [u,v] of [...d.beacons,...d.bollards,[27.36,-4.11],[28.481,7.3],[20.779,14.57]]){
    const [x,z]=at(2,u,v)
    assert.ok(world.blockedAt(x,z,world.deck(x,z),.239))
  }
  for(const [u,v] of d.beacons)close(height(plaza,2,u,v)-d.dropField.level(u,v),3.616)
  for(const [u,v] of d.bollards){
    const [x,z]=sites.metric(grid[0],...at(2,u,v))
    close(Math.hypot(x-one.dropOff.u,z-one.dropOff.v),one.dropOff.r+.44)
    close(height(plaza,2,u,v)-d.dropField.level(u,v),.997)
  }
  for(const v of [-.595,.97,2.751]){
    let prev=clear(2,13.22,v)
    for(let u=13.331;u<44.28;u+=.111){
      const y=clear(2,u,v)
      assert.ok(Math.abs(y-prev)<.04,'Threshold at '+[u,v,prev,y])
      prev=y
    }
  }
})

test('no tree rises through the road and both entry trees stand on the high planting soil',()=>{
  const stems=world.data.trees.map(([x,z])=>sites.metric(grid[2],x,z))
  for(const [u,v] of [[28.483,7.236],[27.927,-4.148]]){
    assert.ok(stems.some(([x,z])=>Math.hypot(x-u,z-v)<.007))
    close(world.deck(...at(2,u,v)),d.soil(u,v),.062)
  }
  for(const [u,v] of stems){
    const [x,z]=sites.metric(grid[0],...at(2,u,v))
    assert.ok(Math.hypot(x-one.dropOff.u,z-one.dropOff.v)>one.dropOff.r)
  }
})

test('the drop-off joins both the NS I apron and the crowned road along the full seams',()=>{
  for(let u=54.391;u<68.72;u+=.118){
    const q=(v)=>world.deck(...at(0,u,v))
    close(q(28.431),q(28.421),.002)
  }
  for(const v of [-2.658,-1.894,-.262,.767,2.734]){
    const q=(u)=>world.deck(...at(3,u,drive.centre(121)+v))
    close(q(121.004),q(120.996),.003)
  }
})

test('the surface of Michael Drake Drive descends continuously from the stop line',()=>{
  const road=world.data.paths.find(p=>p.n==='Michael Drake Drive'&&p.p.includes(-172.5))
  close(road.widths[9],7.582)
  for(const [u,v,y] of [[68.72,32.939,11.1718],[80.217,32.771,10.862],
      [92.928,32.572,10.045],[106.02,32.09,9.391]]){
    close(clear(0,u,v),y)
    for(const k of [-2.88,2.88])assert.ok(clear(0,u,v+k)<y+.002)
  }
  let prev=clear(0,68.74,32.53)
  for(let u=68.832;u<106;u+=.163){
    const h=clear(0,u,32.53)
    assert.ok(h<=prev+.001&&h>prev-.016)
    prev=h
  }
})

test('the four small crowns along NS II are rooted in the bank and leave the loading stair free',()=>{
  const stems=world.data.trees.map(([x,z])=>sites.metric(grid[1],x,z))
  for(const [u,v] of [[-47.993,-16.577],[-48.148,-6.163],[-47.732,1.41],[-47.708,9.066]]){
    assert.ok(stems.some(([x,z])=>Math.hypot(x-u,z-v)<.007))
    close(world.deck(...at(1,u,v)),s.delivery.level(u,v))
  }
})

test('the three access surfaces match their visible meshes and keep terrain below the paving',()=>{
  assert.ok(dock.idx.length/3<3900&&front.idx.length/3<3500)
  let count=0
  for(const [j,f,mesh,bounds] of [
    [0,s.dock,service,[-59.48,-41.54,-13.8,30.2]],
    [1,s.delivery,service,[-51.33,-43.55,-22.23,12.76]],
    [2,d.dropField,plaza,[11,86,-27.4,28.7]],
  ]){
    const result=checkPaving(mesh,(x,z)=>sites.metric(grid[j],x,z),(u,v)=>f.level(u,v),bounds,.103,.002,.00006)
    count+=result.count
    for(const {a,b,c} of f.faces){
      for(const [k,l] of [[.333,.333],[.024,.052],[.087,.865],[.829,.085]]){
        const [u,y,v]=a.map((q,i)=>q*(1-k-l)+k*b[i]+l*c[i])
        const [x,z]=at(j,u,v)
        close(world.deck(x,z),y)
        assert.ok(world.surface(x,z)<y-.018)
      }
    }
  }
  assert.ok(count>170000)
})
