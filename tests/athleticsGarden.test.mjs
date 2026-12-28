import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [grid,{Batch},court,site,garden,street,walk]=await modules('world/surveySites','world/mesh',
  'world/athleticsGardenCourt','world/athleticsSite','world/athleticsGardenSite',
  'world/athleticsGardenStreet','world/athleticsGardenWalks')
const frame=(u,v)=>grid.plan(grid.athleticsGrid,u,v)
const level=(u,v)=>site.athleticsLevel(...frame(u,v))??garden.athleticsGardenLevel(...frame(u,v))
const blocked=(u,v,y=level(u,v))=>garden.athleticsGardenObstacle(...frame(u,v),y)
const batch=new Batch()
court.athleticsGardenCourt(batch)
const mesh=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
const down=(u,v)=>{
  const [x,z]=frame(u,v)
  return new Raycaster(new Vector3(x,5,z),new Vector3(0,-1,0)).intersectObject(mesh)[0]?.point.y
}
function close(a,b,d=.012){
  assert.ok(Number.isFinite(a)&&Math.abs(a-b)<d,a+' differs from '+b)
}

test('all fitted surfaces agree with the walker and sit above the metre terrain grid',()=>{
  const h=(i,j)=>Math.round(garden.underAthleticsGarden(i,j,15)*100)*.01
  function substrate(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    return u+v<=1?h(i,j)*(1-u-v)+h(i+1,j)*u+h(i,j+1)*v:
      h(i+1,j+1)*(u+v-1)+h(i+1,j)*(1-v)+h(i,j+1)*(1-u)
  }
  for(const {a,b,c} of garden.gardenGrade.faces){
    for(const [p,q] of [[.02,.02],[.93,.02],[.02,.96],[.34,.33]]){
      const [u,y,v]=a.map((n,j)=>n+p*(b[j]-n)+q*(c[j]-n))
      const [x,z]=frame(u,v)
      close(garden.athleticsGardenLevel(x,z),y,.00001)
      assert.equal(site.lowerLevel(u,v),undefined,'overlapping court at '+[u,v])
      assert.ok(substrate(x,z)<y-.02,'terrain above finish at '+[u,v])
    }
  }
  assert.ok(batch.pos.every(Number.isFinite))
  assert.equal(garden.underAthleticsGarden(100,100,6),6)
  assert.equal(garden.athleticsGardenLevel(...frame(-35,24)),undefined)
  assert.equal(garden.athleticsGardenLevel(...frame(41,27.5)),undefined)
})

test('measured levels at the lane, planting shoulders, walkways and two hollows',()=>{
  for(const [u,v,y] of [[-21,23,-1.24],[-9,23,-1.56],[7,23,-2.04],[22,23,-2.36],
    [31,23,-2.52],[35,23,-2.55],[39,24.5,-2.47],[43,24,-2.33],[47.3,22,-2.07],
    [39.76,20.3,-1.77],[41.7,19.9,-1.76],[19,13,-2.79],[24.8,11.7,-3.43],
    [-20.5,8,-3.49],[-7,8,-3.54],[-12,-9,-4.15],[14,-20.8,-4.2],[23.4,-15.94,-4.18],
    [37.5,13.4,-2.53],[41.5,13.5,-2.19],[44.5,14,-1.9],[41.7,16.4,-1.70],[45,15.5,-1.52]]){
    close(level(u,v),y,.162)
    close(down(u,v),level(u,v),.02)
  }
})

test('the plaza connects to a continuous inclined route beside five broad steps',()=>{
  let last=level(36.5,16),ramp=level(36.5,13.66)
  const rises=[]
  for(let u=36.53;u<46.5;u+=.03){
    const z=13.66-.038*(u-37.34),h=level(u,z),step=level(u,16)
    assert.ok(Math.abs(h-ramp)<.016,'break on ramp at '+u)
    assert.ok(!blocked(u,z)&&!blocked(u,16),'blocked through route')
    if(step-last>.117)rises.push(step-last)
    ramp=h
    last=step
  }
  assert.equal(rises.length,5)
  for(const delta of rises)close(delta,.154)
  for(const {feet} of walk.gardenRails){
    const [u,v,y]=feet[2]
    assert.ok(blocked(u,v,y))
    assert.ok(!blocked(u,v,y+2))
  }
})

test('the crossing continues into the plaza without a curb across it',()=>{
  let y=level(33.67,16.7)
  for(let v=16.73;v<26.3;v+=.03){
    const h=level(33.67,v)
    assert.ok(!blocked(33.67,v))
    assert.ok(Math.abs(h-y)<.016)
    y=h
  }
  const [u,v]=street.hydrant
  close(down(u,v)-level(u,v),.894)
  assert.ok(blocked(u,v))
  close(down(24.13,17.36),-.557)
  close(down(24.96,17.36),-.798)
  assert.ok(blocked(24.52,17.41))
  for(const [a,b] of [[2,18.89],[41.5,23.59]])close(level(a,b-.07)-level(a,b+.24),.15,.035)
})

test('the existing upper decks and lower courts keep their independent routes',()=>{
  for(const [u,v] of [[33,14],[29.4,4.8],[17,1.6],[12,2.4],[22.9,-7.7],[-3.3,-10.75],[-29.7,7]]){
    assert.equal(garden.athleticsGardenLevel(...frame(u,v)),undefined)
    assert.equal(blocked(u,v),false)
  }
  const [a,b]=frame(29.4,4.8)
  close(site.athleticsLevel(a,b,.1),.1)
  close(site.athleticsLevel(a,b,-3.6),-3.61,.03)
  close(level(-30.61,7),level(-30.59,7),.01)
  close(level(22.56,-15.21),level(22.56,-15.19),.01)
})
