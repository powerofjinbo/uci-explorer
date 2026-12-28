import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'
const [sites,levels,mat,{musicMediaCourt},{musicMediaLights},landing,studio,{plazaJoint}]=await modules(
  'world/surveySites','world/musicMediaSite','world/mesh','world/musicMediaCourt',
  'world/musicMediaLights','world/musicMediaLanding','world/musicMediaStudioGrade','world/musicMediaPlaza')
const {musicMediaLevel,underMusicMedia,flights}=levels
const grid=sites.musicMediaGrid
const p=(u,v)=>sites.plan(grid,u,v)
const deck=(u,v,...prior)=>musicMediaLevel(...p(u,v),...prior)
const g=new mat.Batch()
musicMediaCourt(g)
const court=g.mesh(new MeshBasicMaterial())
const close=(a,b,eps=.004)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const down=(u,v,h)=>{
  const [x,z]=p(u,v)
  return new Raycaster(new Vector3(x,h,z),new Vector3(0,-1,0)).intersectObject(court,false)[0]?.point.y
}

test('the hardscape meets the Arts Plaza and all three terraced lawn boundaries',()=>{
  for(const [u,y] of plazaJoint)close(deck(u,20.56),y)
  for(const [v,y] of studio.eastSeam)close(deck(33.4,v),y)
  for(const [u,y] of studio.lawnSeam)close(deck(u,33.75),y)
  for(const [u,v,h] of [[-23.962,26.488,-1.148],[-3.734,26.488,-1.148],
      [-54,36.745,-.858],[31.64,24.34,-1.138],[17,36,-3.103],[21,55,-3.155]]){
    close(deck(u,v),h,.016)
    close(down(u,v,h+.15),h,.018)
  }
  assert.equal(deck(18,28),undefined)
  assert.equal(deck(-55,61.13),undefined)
})

test('stairs resolve to discrete mesh treads from both directions',()=>{
  assert.equal(flights.length,6)
  for(const {across,start,end,bottom,top,n,left,right} of flights){
    const line=left+(right-left)*.326
    let previous=bottom
    for(let j=0;j<n;j++){
      const s=start+(j+.5)*(end-start)/n
      const [u,v]=across?[s,line]:[line,s]
      const y=bottom+(j+1)*(top-bottom)/n
      close(deck(u,v,previous),y)
      close(down(u,v,y+.22),y)
      previous=y
    }
    close(previous,top)
  }
  const {turnCount,stairX,stairZ,stairBottom,stairTop,stairRun}=landing
  for(let j=0;j<turnCount;j++){
    const a=stairRun*(j+.5)/turnCount,h=stairBottom+(stairTop-stairBottom)*(j+1)/turnCount
    for(const [u,v] of [[stairX+a,46.67],[-45.122,stairZ+a]]){
      close(deck(u,v),h)
      close(down(u,v,h+.26),h)
    }
  }
})

test('the bridge platform, lower gallery and planted slope have independent levels',()=>{
  for(const u of [-57.12,-55.115,-53])close(deck(u,61.12),-.79)
  close(deck(-57.595,61.05),-.79)
  close(deck(-55.82,60.12),-.79)
  close(deck(-55.82,60.12,-7),-7.032)
  close(deck(-55.82,60.12,undefined,-4),-7.032)
  for(const [u,v,y] of [[-39.302,52,1.406],[-39.302,52,-3.048],[-39.302,52,-6.267]]){
    close(deck(u,v,y),y)
    close(down(u,v,y+.174),y)
  }
  assert.equal(deck(-39.302,52,-1),undefined)
  assert.equal(deck(-39.302,52,-3.048,-5),undefined)
  const [x,z]=p(-39.302,52)
  assert.ok(underMusicMedia(x,z,20)<-6.26)
  close(underMusicMedia(x,z,-9),-9)
  close(underMusicMedia(24,16,2.96),2.96)
})

test('the fixtures and low beds sit on finished paving and emit a finite mesh',()=>{
  for(const a of [g.pos,g.normals,g.uv])assert.ok(a.every(Number.isFinite))
  const lights=musicMediaLights()
  assert.equal(lights.length,6)
  for(const {x,y,z} of lights){
    close(y-musicMediaLevel(x,z),5.291)
    const [u,v]=sites.metric(grid,x,z)
    close(down(u,v,y+1),y+.25)
  }
  assert.ok(levels.musicMediaBeds.length>=9)
  for(const {u,v,b,f,y} of levels.musicMediaBeds){
    const x=(u+b)/2,z=(v+f)/2
    close(deck(x,z),y(x,z),.065)
  }
})

test('the two doors, bicycle lane and disc lamp pedestals remain clear of the underplanting',async()=>{
  const [{musicMediaPlants}]=await modules('world/musicMediaGarden')
  const list=[]
  musicMediaPlants(list)
  const lights=musicMediaLights()
  assert.ok(list.length>100&&list.length<430)
  for(const bed of list){
    const [u,v]=sites.metric(grid,bed.x,bed.z)
    close(bed.base,deck(u,v))
    assert.ok(bed.top>0&&bed.top<1.75&&bed.low)
    for(const light of lights)assert.ok(Math.hypot(light.x-bed.x,light.z-bed.z)>.231+bed.w*.44)
    if(v<23.65)for(const door of [-23.962,-3.734])assert.ok(Math.abs(u-door)>1.197+bed.w*.395)
    assert.ok(u> -48.2)
  }
})

test('the two opposing stair soffits are continuous when seen from under the loggia',()=>{
  const {stairX,stairRun,stairBottom,stairTop,lowerLanding}=landing
  for(const [v,end] of [[46.435,stairTop],[51.835,lowerLanding]]){
    for(let i=1;i<=31;i++){
      const fraction=i/32
      const [x,z]=p(stairX+fraction*stairRun,v)
      const h=stairBottom-.447+(end-stairBottom)*fraction
      const hit=new Raycaster(new Vector3(x,h-.181,z),new Vector3(0,1,0)).intersectObject(court,false)[0]
      close(hit?.point.y,h)
    }
  }
})
