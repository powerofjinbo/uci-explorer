import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},sites,mesh,{Inscriptions},{athletics,athleticsDoors},site,court,hall,{includes}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/athletics','world/athleticsSite',
  'world/athleticsCourt','world/athleticsPlan','world/plazaSite')
const {athleticsGrid:grid,plan,metric}=sites
const world=createCampus(Campus)
const ground=new mesh.Batch(),building=new mesh.Batch()
court.athleticsCourt(ground)
athletics(building,new Inscriptions(),new mesh.Batch())
const mat=new MeshBasicMaterial({side:DoubleSide})
const paving=ground.mesh(mat),all=[paving,building.mesh(mat)]
function close(a,b,tolerance=.012,where=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+where)
}
function down(u,v,top,models=[paving]){
  const [x,z]=plan(grid,u,v)
  return new Raycaster(new Vector3(x,top,z),new Vector3(0,-1,0)).intersectObjects(models,false)[0]
}
const level=(u,v,previous,ceiling)=>site.athleticsLevel(...plan(grid,u,v),previous,ceiling)
// Until the shared terrain calls it, apply the undercut to a private copy.
const width=world.width/world.spacing+1,field=world.relief.slice()
for(let i=0;i<field.length;i++){
  const x=world.left+(i%width)*world.spacing,z=world.top+Math.floor(i/width)*world.spacing
  if(site.nearAthletics(x,z))field[i]=Math.round(site.underAthletics(x,z,field[i]*.01)*100)
}
const soil=(u,v)=>world.ground(...plan(grid,u,v),field)
const indoors=(u,v)=>includes(hall.athleticsOutline,u,v)

test('drawn paving agrees with the walking level on every slab',()=>{
  const normal=paving.geometry.getAttribute('normal')
  for(const s of site.slabs)for(const f of s.faces){
    const [u,v]=[0,1].map(k=>f.reduce((sum,i)=>sum+s.points[i][k],0)/3)
    if(indoors(u,v))continue
    const h=site.lowerLevel(u,v),hit=down(u,v,h+.09)
    assert.ok(hit,'nothing drawn on '+s.name)
    close(hit.point.y,h,.006,s.name)
    assert.ok(normal.getY(hit.face.a)>.4,'inverted '+s.name)
  }
})
test('forecourt levels follow the laser survey',()=>{
  // Medians of returns in circles of 60 cm, away from the edges.
  for(const [u,v,y] of [[28.5,8,-3.56],[28.5,9,-3.53],[24.5,-9,-4.19],[24.8,-6,-4.18],[22.5,-1.5,-3.85],
    [23.5,-.5,-3.75],[24.5,1.5,-3.59],[31.5,14,-2.68],[33.5,15,-2.69],[35.5,14,-2.59],[18.5,4.5,-3.43]]){
    close(level(u,v,-3.5),y,.075,'at '+[u,v])
  }
})
test('no soil breaks through finished ground, stairs or decks',()=>{
  const high=[]
  for(let u=-31.5;u<38;u+=.31)for(let v=-16.5;v<17.4;v+=.31){
    if(indoors(u,v))continue
    const h=site.lowerLevel(u,v)??site.raisedLevel(u,v)
    if(h!==undefined&&soil(u,v)>h-.003)high.push([u.toFixed(1),v.toFixed(1),(soil(u,v)-h).toFixed(3)].join(' '))
  }
  assert.deepEqual(high,[])
})
test('terrain far from the building is left alone',()=>{
  for(const [u,v] of [[-36,0],[0,24],[42,10],[10,-26],[-10,14]]){
    const [x,z]=plan(grid,u,v)
    assert.equal(site.underAthletics(x,z,-1.23),-1.23)
    assert.equal(site.athleticsLevel(x,z),undefined)
  }
  assert.equal(site.athleticsLevel(0,0),undefined)
})
test('wide steps and the ramp both climb from the bridge to the plaza',()=>{
  const at=(x,z)=>level(...hall.entryPoint(x,z),-3.4)
  let last=at(-4,1)
  const rises=[]
  for(let z=1;z<5.4;z+=.03){
    const y=at(-4,z)
    if(y-last>.1)rises.push(y-last)
    last=y
  }
  assert.equal(rises.length,5)
  for(const r of rises)close(r,.152,.012)
  last=at(-1,-16)
  for(let z=-16;z<5.4;z+=.1){
    const y=at(-1,z)
    assert.ok(Math.abs(y-last)<.022,'break in the ramp at '+z.toFixed(1))
    last=y
  }
  close(at(-1,5),-2.68,.03)
})
test('one can walk under the bridge and over it at the same point',()=>{
  const [u,v]=[29.4,4.8]
  close(level(u,v),hall.upper)
  close(level(u,v,.1),hall.upper)
  const low=level(u,v,-3.6)
  assert.ok(low< -3.5&&low> -3.7)
  close(level(u,v,undefined,-1),low)
  assert.ok(down(u,v,.4,all).point.y>.09)
  close(down(u,v,-1.2,all).point.y,low,.006)
})
test('a continuous walk joins the plaza, hill stair, bridge and court doors',()=>{
  const path=[hall.entryPoint(1.05,6.8),hall.entryPoint(1.05,-.4),[33.6,4.7],[24.6,4.6],[13,4.6],[12.55,-1.7]]
  let y=level(...path[0])
  close(y,-2.65,.05)
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i],n=Math.ceil(Math.hypot(c-a,d-b)/.12)
    for(let k=1;k<=n;k++){
      const u=a+(c-a)*k/n,v=b+(d-b)*k/n,h=level(u,v,y)
      assert.ok(h!==undefined&&Math.abs(h-y)<.19,'step at '+[u.toFixed(2),v.toFixed(2),y,h])
      assert.ok(!site.athleticsObstacle(...plan(grid,u,v),h),'guard at '+[u.toFixed(2),v.toFixed(2)])
      y=h
    }
  }
  close(y,.05,.02)
})
test('all door sills meet the level outside',()=>{
  for(const {name,u,v,y,nx,nz} of athleticsDoors){
    const h=level(u+nx*.35,v+nz*.35,y)
    assert.ok(h!==undefined,'no landing at '+name)
    assert.ok(y-h>-.03&&y-h<.06,name+' sill '+y+' above '+h)
  }
})
test('guards stop walkers beside a drop without closing the lower route',()=>{
  const blocked=(u,v,y)=>site.athleticsObstacle(...plan(grid,u,v),y)
  assert.ok(blocked(30,hall.span.v+.1,.1)&&!blocked(30,hall.span.v+.1,-3.6))
  assert.ok(blocked(hall.span.b-.1,4.8,.1)&&blocked(hall.court.b-.1,0,.07))
  assert.ok(blocked(hall.westDeck.a+.1,1,.1)&&!blocked(-26.9,1,.1))
  for(const {path,top} of site.athleticsBlocks){
    assert.ok(path.length===4&&top<hall.upper)
  }
})
test('lower rooms, the cast wall and the retaining wall block the way at grade',()=>{
  const hit=(u,v)=>site.athleticsBlocks.some(b=>includes(b.path,u,v))
  assert.ok(hit(12,1)&&hit(25.3,4.6)&&hit(...hall.entryPoint(0,4))&&hit(...hall.entryPoint(.12,-8)))
  for(const p of [[18,4.6],[29,4.6],hall.entryPoint(-1,-8),hall.entryPoint(-4,3)])assert.ok(!hit(...p),String(p))
})
test('handrails, lamp and tables stand on the finished ground',()=>{
  const {u,v}=court.lamp
  assert.ok(site.lowerLevel(u,v)< -2.9)
  const [light]=court.athleticsLights(),[p,q]=metric(grid,light.x,light.z)
  close(p,u);close(q,v)
  for(const t of court.tables){
    assert.ok(t.u>hall.court.a+1&&t.u<hall.court.b-1&&t.v<hall.court.d)
    close(site.raisedLevel(t.u,t.v),hall.courtLevel(t.u,t.v),1e-6)
  }
  assert.equal(court.rails.length,5)
})
