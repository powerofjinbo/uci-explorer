import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [m,{airb},{airbCourt},site,{airbGrid,plan,metric},{Campus},{Guide},p]=await modules(
  'world/mesh','world/airb','world/airbCourt','world/airbSite','world/surveySites',
  'world/campus','content/guide','world/airbPlan')
const material=new MeshBasicMaterial()
const near=new m.Batch(),far=new m.Batch(),glass=new m.Batch(),court=new m.Batch()
const labels=[]
airb(near,{put:(at,angle,line)=>labels.push([at,angle,line])},glass)
airb(far)
airbCourt(court)
const [solid,distant,film,ground]=[near,far,glass,court].map(b=>b.mesh(material))
const xy=(u,v)=>plan(airbGrid,u,v)
const pos=([u,v,y])=>{const [x,z]=xy(u,v);return new Vector3(x,y,z)}
const uv=hit=>metric(airbGrid,hit.point.x,hit.point.z)
const close=(a,b,d=.002)=>assert.ok(Math.abs(a-b)<d,`expected ${a} within ${d} of ${b}`)
const ray=(model,start,end)=>{
  const a=pos(start),b=pos(end)
  return new Raycaster(a,b.clone().sub(a).normalize(),0,a.distanceTo(b)).intersectObject(model,false)[0]
}
const finish=hit=>hit?.object.geometry.getAttribute('finish').getX(hit.face.a)
const roof=(model,u,v)=>ray(model,[u,v,45],[u,v,32])?.point.y

test('653 membrane drains behind the parapet and remains exposed inside the mechanical screen',()=>{
  for(const model of [solid,distant]){
    for(const [u,v,y] of [[-4,2.97,34.715],[-18.423,7.31,34.615],[39,8,34.633],
      [-28,-5.21,39.453],[15.402,2.794,38.18],[18,-5.243,37.54],[10,-2.346,37.43],
      [1.57,6.245,38.082],[41.7,9.914,35.856]])close(roof(model,u,v),y,.014)
    // The last blade projects beyond the end pier, below the roof.
    close(roof(model,-37.29,-4.09),33.389,.014)
    assert.equal(roof(model,-37.338,-4.09),undefined)
    assert.equal(roof(model,44.34,5.8),undefined)
  }
})

test('seven projecting stack-bond piers separate pairs of three-light windows with deep jambs',()=>{
  const face=(model,u,h)=>ray(model,[u,13,h],[u,8,h])
  for(const model of [solid,distant]){
    for(const u of p.piers){
      const pier=face(model,u,23.489)
      assert.equal(finish(pier),m.STACK_BRICK)
      close(uv(pier)[1],10.654)
      if(u>40)continue
      const small=face(model,u+6.096,23.489)
      close(uv(small)[1],10.155)
      for(const x of [u+3.092,u+9.278]){
        const lite=face(model===solid?film:model,x,23.489)
        assert.equal(finish(lite),model===solid?m.COATED_GLASS:m.GLASS)
        close(uv(lite)[1],9.968, .041)
        close(uv(face(model,x,29.497))[1],10.654)
      }
    }
  }
  assert.equal(labels.filter(l=>l[2]==='653').length,2)
})

test('the crest and door canopies carry glass on four cantilevers and an open hanging screen',()=>{
  for(const y of [20.978,34.35]){
    for(const v of [-.737,.779,2.294,3.81]){
      const tip=ray(solid,[-41,v,y-.088],[-35,v,y-.088])
      close(uv(tip)[0],y>30?-39.3915:-39.319,.004)
    }
    for(const v of [.032,1.68,3.161]){
      const pane=ray(film,[-38.565,v,y+.14],[-38.565,v,y-.17])
      assert.equal(finish(pane),m.SMOKED_GLASS)
      close(pane.point.y,y-.023)
    }
  }
  const mesh=ray(film,[-40,2.11,22.493],[-37,2.11,22.493])
  assert.equal(finish(mesh),m.ALLOY_SCREEN)
  assert.equal(ray(solid,[-40,2.11,22.493],[-37,2.11,22.493]),undefined)
  const door=ray(film,[-40,1.239,18.87],[-36,1.239,18.87])
  assert.equal(finish(door),m.SMOKED_GLASS)
  close(uv(door)[0],-36.448)
  const transom=[-39.76,1.872,20.244],jamb=[-36.331,1.872,20.244]
  assert.equal(finish(ray(film,transom,jamb)),m.SMOKED_GLASS)
  assert.equal(ray(solid,transom,jamb),undefined)
  assert.ok(uv(ray(solid,[-40,1.239,18.87],[-31,1.239,18.87]))[0]>-33.51)
})

const world=createCampus(Campus)
test('the three real risers and the longer step-free path meet the same AIRB landing',()=>{
  function along(path){
    let jumps=0,previous
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[u,v]=path[i]
      const n=Math.ceil(Math.hypot(u-a,v-b)/.064)
      for(let j=0;j<=n;j++){
        const l=a+(u-a)*j/n,r=b+(v-b)*j/n
        const [x,z]=xy(l,r),y=world.deck(x,z,previous)
        if(previous!==undefined&&Math.abs(previous-y)>.03)jumps++
        assert.ok(!world.obstacle(x,z,.27,y)&&!world.blockedAt(x,z,y,.27),`blocked at ${l},${r}`)
        close(y,site.apron.level(l,r),.008)
        const slab=ray(ground,[l,r,y+.072],[l,r,y-.07])
        close(slab?.point.y,y,.008)
        previous=y
      }
    }
    return jumps
  }
  assert.equal(along([[-54.312,1.55],[-36.875,1.55]]),3)
  assert.equal(along([[-54.312,1.55],[-49.03,1.55],[-49.03,11.55],[-43.706,11.55],
    [-43.706,1.55],[-36.875,1.55]]),0)
  assert.equal(along([[-45.48,-8.39],[-45.48,-2.347],[-44.59,1.55]]),0)
  close(world.deck(...xy(-45.48,-8.39)),17.36)
  const entry=new Guide(world).get('b-184993826').entry
  assert.deepEqual([entry.x,entry.z],site.arrival)
})

test('the entrance court hides the substrate without moving the garage or planting into its door',()=>{
  let n=0
  for(let u=-56.211;u< -36.49;u+=.26)for(let v=-8.389;v<12.69;v+=.23){
    const h=site.apron.level(u,v)
    if(h===undefined)continue
    const [x,z]=xy(u,v)
    assert.ok(world.surface(x,z)<h-.018,`soil at ${u},${v}`)
    n++
  }
  assert.ok(n>3620)
  for(const [x,z] of world.data.trees){
    const [u,v]=metric(airbGrid,x,z)
    if(site.apron.level(u,v)!==undefined)
      assert.ok(site.planters.some(([l,r,a,b])=>u>=l&&u<=r&&v>=a&&v<=b))
  }
})

test('no invalid faces or unbounded detail in either resolution',()=>{
  for(const b of [near,far,court,glass]){
    assert.ok(b.pos.every(Number.isFinite)&&b.normals.every(Number.isFinite))
    assert.ok(b.idx.length>0)
  }
  assert.ok(far.idx.length<.35*near.idx.length)
  assert.ok(near.idx.length<36000*3)
  assert.ok(court.idx.length<10500*3)
})
