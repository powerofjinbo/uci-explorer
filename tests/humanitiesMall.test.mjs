import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [axes,mesh,p,site,draw,walk,garden,ramps,lighting,banks,hib,porch,room]=await modules(
  'world/surveySites','world/mesh','world/humanitiesMallPlan','world/humanitiesMallSite',
  'world/humanitiesMallCourt','world/humanitiesMallWalk','world/humanitiesMallGarden',
  'world/humanitiesMallRamp','world/humanitiesMallLights','world/humanitiesMallPlants',
  'world/instructionalPlan','world/instructionalGallery','world/instructionalBase')
const world=q=>axes.plan(p.mallGrid,...q)
const floor=(q,previous,limit)=>site.humanitiesMallLevel(...world(q),previous,limit)
const interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function close(got,expected,tol=.00002,note=''){
  assert.ok(Math.abs(got-expected)<tol,note+' expected '+expected+', got '+got)
}
const batch=new mesh.Batch()
draw.humanitiesMallCourt(batch)
const ground=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
function ray(q,h){
  const [x,z]=world(q)
  const hit=new Raycaster(new Vector3(x,h,z),new Vector3(0,-1,0),0,5).intersectObject(ground,false)[0]
  return hit?.point.y
}

test('the Arts apron and the Krieger approach meet both edges of the mall',()=>{
  const arts=axes.axis(-159.62,-437.52,-.469212)
  for(const u of [-62.86,-61.3,-56.14,-55,-53.801,-51.93,-47.14])
    close(site.humanitiesMallLevel(...axes.plan(arts,u,127.55)),-.165)
  for(let i=1;i<p.ringFront.length;i++){
    const a=p.ringFront[i-1],b=p.ringFront[i]
    for(const t of [0,.284,.691,1]){
      const [x,z,y]=interpolate(a,b,t)
      if(Math.abs(x-p.star.u)<1.35)continue
      close(floor([x,z]),y)
    }
  }
  close(floor(p.cornerJoint.slice(0,2)),p.cornerJoint[2])
  for(let z=0;z<70;z+=.164){
    assert.ok(Math.abs(floor([.247,z])-floor([.247,z+.164]))<.047,'longitudinal joint at '+z)
  }
})

test('west garden flight uses the two pitches of the rendered building steps',()=>{
  const a=hib.parkStair,u=(a.from+a.to)/2
  const flight=(n,v,w,y,h)=>{
    for(let i=0;i<n;i++){
      const q=p.west(u,v+(w-v)*(i+.48)/n)
      close(floor(q),y+(h-y)*(i+1)/n)
      assert.ok(site.underHumanitiesMall(...world(q),20)<floor(q))
    }
  }
  flight(14,a.foot,a.landing[1],hib.park,a.level)
  flight(8,a.landing[0],a.top,a.level,hib.plaza)
  close(floor(p.west(u,21)),a.level)
  close(floor(p.west(u,25)),hib.plaza)
})

test('the 21-step passage, return steps and upper gallery respect separate levels',()=>{
  const {from,to,n,foot,top}=porch.passageStair
  for(let k=0;k<n;k++){
    const q=p.bow(from+(to-from)*(k+.5)/n,walk.mid)
    close(floor(q),foot+(top-foot)*(k+1)/n)
  }
  close(floor(p.bow(52,walk.mid)),-3.78)
  close(floor(p.bow(41,walk.mid)),porch.porchFloor)
  for(let j=1;j<=2;j++){
    const {r,w,y}=garden.gardenCorner(j)
    for(const q of [garden.parkPoint(r-.29,.5),garden.parkPoint(2,w-.29)]){
      close(floor(q),y)
      close(ray(q,y+.27),y,.009)
    }
  }
  const {foot:a,head:b,n:steps}=porch.stair
  let h=porch.porchFloor
  for(let k=0;k<steps;k++){
    const q=p.bow(33.61,a+(b-a)*(k+.5)/steps)
    const y=porch.porchFloor+(k+1)*(hib.floors[0]-porch.porchFloor)/steps
    close(floor(q,h),y)
    assert.ok(floor(q)<0)
    h=y
  }
  close(floor(p.bow(33.6,b-1.2),h),h)
  const door=p.bow(35.93,b-1.2)
  close(floor(door,h),h)
  close(floor(door,h,2),porch.porchFloor)
  assert.equal(floor(door,h,-.53),undefined)
})

test('the HIB 100 door, open portico and all arcade pitches have a floor',()=>{
  for(let i=-2;i<=40;i+=.37)close(floor(p.east(i,19.534)),room.arcadeLevel(i))
  for(const u of [19.01,20.711,22.34]){
    close(floor(p.east(u,19.3)),-1.06)
    assert.ok(floor(p.east(u,23.56))> -1.17)
  }
  for(const t of [-48,-45,-42,-39,-36]){
    close(floor(p.bow(76.55,t)),-1.06)
    assert.ok(floor(p.bow(77.584,t))> -1.189)
  }
})

test('five sloping runs meet turning pads and follow the measured levels',()=>{
  const levels=[-4.36,-4.94,-5.471,-6.027,-6.54,-7.092]
  const paths=ramps.rampPaths
  for(const [k,{low,high}] of paths.entries()){
    const center=low.map((a,j)=>interpolate(a,high[j],.5))
    if(k%2===0)center.reverse()
    close(floor(center[0]),levels[k])
    close(floor(center.at(-1)),levels[k+1])
    for(let j=1;j<center.length;j++){
      const a=center[j-1],b=center[j],q=interpolate(a,b,.5)
      const slope=(b[2]-a[2])/Math.hypot(b[0]-a[0],b[1]-a[1])
      assert.ok(slope<=.001&&slope>-.051)
      close(floor(q),q[2],.011)
      close(ray(q,q[2]+.116),floor(q),.007)
    }
    if(k){
      const i=k%2?0:7
      const a=interpolate(paths[k-1].low[i],paths[k-1].low[i+1],.46)
      const b=interpolate(high[i],high[i+1],.46)
      close(floor(interpolate(a,b,.42)),levels[k])
    }
  }
})

test('tree surrounds use the soil and coping heights independently',()=>{
  for(const w of [...p.mallWells,...p.mallBowls,p.star]){
    close(floor([w.u,w.v]),w.soil)
    const d=(w.inner+w.outer)/2
    const q=[w.u+d,w.v+(w===p.star?.36*d:.037)]
    if(w===p.star)q[1]=w.v+.409*d
    close(floor(q),w.top)
    close(ray(q,w.top+.117),w.top,.012)
  }
  assert.equal(p.mallWells.some(p=>p.u>0&&Math.abs(p.v-17.98)<.8),false)
  const list=[]
  banks.humanitiesMallPlants(list)
  assert.ok(list.length>170)
  for(const t of list)assert.ok([t.base,t.x,t.z,t.top,t.w,t.d].every(Number.isFinite))
})

test('court faces are finite, upward paving covers the cuts, and lamps follow grade',()=>{
  for(const values of [batch.pos,batch.normals,batch.uv])assert.ok(values.every(Number.isFinite))
  const pos=batch.pos,normals=batch.normals
  for(let k=0;k<pos.length;k+=3)assert.ok(Math.hypot(...normals.subarray(k,k+3))>.97)
  for(const f of site.mallGrade.faces){
    const u=(f.a[0]+f.b[0]+f.c[0])/3,v=(f.a[2]+f.b[2]+f.c[2])/3
    const h=(f.a[1]+f.b[1]+f.c[1])/3
    assert.ok(f.det<0)
    close(site.mallGrade.level(u,v),h,.001)
    assert.ok(site.underHumanitiesMall(...world([u,v]),36)<h)
  }
  for(const t of lighting.humanitiesMallLights()){
    const h=site.humanitiesMallLevel(t.x,t.z)
    assert.ok(t.y-h>3&&t.y-h<3.5)
  }
  assert.equal(site.humanitiesMallLevel(65,86),undefined)
  assert.equal(site.underHumanitiesMall(-222,3,5),5)
})
