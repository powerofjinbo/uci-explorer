import {test} from 'node:test'
import assert from 'node:assert/strict'
import {modules} from './load.mjs'

const [grid,site,{gardenGrade},garden,{athleticsLeaves},{Section},{Batch}]=await modules(
  'world/surveySites','world/athleticsSite','world/athleticsGardenSite','world/athleticsGardenPlants',
  'world/athleticsGardenLeaves','world/construction','world/mesh')
const plants=[]
garden.athleticsGardenPlants(plants)
const rows=plants.map(p=>{
  const [u,v]=grid.metric(grid.athleticsGrid,p.x,p.z)
  return {...p,u,v}
})
const zone=(l,r,b,t)=>rows.filter(({u,v})=>u>l&&u<r&&v>b&&v<t)
const inside=(u,v,{a,b,c,det})=>{
  const x=u-a[0],z=v-a[2]
  const i=(x*(c[2]-a[2])-z*(c[0]-a[0]))/det
  const j=(z*(b[0]-a[0])-x*(b[2]-a[2]))/det
  return i>=-1e-6&&j>=-1e-6&&i+j<1.000001
}

test('plants are repeatable, rooted in the drawn beds and clear of both approaches',()=>{
  const second=[]
  garden.athleticsGardenPlants(second)
  assert.deepEqual(plants,second)
  for(const {u,v,base,w,top} of rows){
    assert.ok(Number.isFinite(base)&&w>.16&&top>.065)
    assert.ok(Math.abs(garden.athleticsSoil(u,v)-base)<.002)
    const q=gardenGrade.faces.find(f=>inside(u,v,f))
    if(q)assert.equal(q.finish,'earth','root on paving at '+[u,v])
    else assert.ok(site.slabs.some(p=>p.kind==='bed'&&site.slabLevel(p,u,v)!==undefined))
    assert.ok(Math.hypot(u-38.4,v-23.34)>w/2+.672,'obstructed hydrant')
    assert.ok(Math.hypot(u-24.53,v-17.44)>w/2+1.15,'obstructed cabinet')
    assert.ok(Math.hypot(u-28.22,v-11.95)>w/2+.235,'obstructed light')
  }
  assert.equal(zone(37,46.5,12.91,17).length,0)
  assert.equal(zone(30.95,36.2,13,22).length,0)
})
test('the knoll, lamp, low windows and tree court have different planting heights',()=>{
  const island=zone(36,46.8,17,24)
  assert.ok(island.length>32&&island.some(p=>p.top>.65)&&island.some(p=>p.top<.2))
  assert.ok(zone(27,29.2,11,16).length>=5)
  assert.ok(zone(16,23,-2.3,2.7).filter(p=>p.base< -3.2).length>=15)
  assert.ok(zone(16,23,-2.3,2.7).every(p=>p.base+p.top< -2))
  assert.ok(zone(-25,20,11,19).every(p=>p.top<.36))
  assert.equal(zone(8.7,15.77,-2.2,3.16).length,0)
})
test('bronze blades beside the lamp sit above the original skewed verge',()=>{
  const batch=new Batch()
  athleticsLeaves(new Section(batch,grid.athleticsGrid))
  let high=-Infinity
  for(let j=0;j<batch.pos.length;j+=3){
    const [u,v]=grid.metric(grid.athleticsGrid,batch.pos[j],batch.pos[j+2])
    assert.ok(u>26.52&&u<29.25&&v>11.76&&v<14.54)
    high=Math.max(high,batch.pos[j+1])
  }
  assert.ok(high> -2.18&&high< -1.75)
})
