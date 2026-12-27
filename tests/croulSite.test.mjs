import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus,random},sites,mesh,{croulCourt,croulLights},site,garden,hall,{includes},{treeGround}]=
  await modules('world/campus','world/surveySites','world/mesh','world/croulCourt',
    'world/croulSite','world/croulGarden','world/croulPlan','world/plazaSite','world/trees')
const {croulGrid:grid,plan,metric}=sites
const world=createCampus(Campus)
const batch=new mesh.Batch(),seats=[]
croulCourt(batch,seats)
const court=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
const deck=(u,v)=>world.deck(...plan(grid,u,v))
const soil=(u,v)=>world.surface(...plan(grid,u,v))
const free=(u,v,r=.42)=>world.free(...plan(grid,u,v),r)
const indoors=(u,v)=>includes(hall.croulOutline,u,v)
function close(a,b,tolerance=.012,where=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+where)
}
function down(u,v,top){
  const [x,z]=plan(grid,u,v)
  const hit=new Raycaster(new Vector3(x,top,z),new Vector3(0,-1,0)).intersectObject(court,false)[0]
  assert.ok(hit,'no ground at '+u+', '+v)
  return hit.point.y
}
const nearby=world.data.trees.map(t=>({t,p:metric(grid,t[0],t[1])}))
  .filter(({p:[u,v]})=>u>-34&&u<38&&v>-24&&v<36)

test('drawn paving, beds, bridge and slopes match the walking surface',()=>{
  for(const [u,v] of [[29.1,25.3],[18.7,28.3],[13.9,18.4],[21.9,14.6],[33.7,17.4],
    [-19.6,32.4],[-9.2,33.1],[.9,31.7],[9.2,31.2],[-23.6,27.2],[-14.4,30.7],[4.4,24.6],[14.2,33.3],
    [29.1,-6.1],[29.3,-12.4],[27.3,-9.4],[-25,8.1],[-12.6,-16.3],[-11.3,-18.6],[4.7,-20.6],
    [9.8,-17.2],[17.3,-20.1],[17.3,-21.7],[6.1,-22.4],[28.7,-21.2],[-24.1,-21.4]]){
    const y=deck(u,v)
    close(down(u,v,y+.4),y,.022,'at '+u+', '+v)
  }
  // Single-sided paving is only visible when its faces point upwards.
  const face=court.geometry.getAttribute('normal')
  const {planter,tables,wells}=site,table=tables[0]
  for(const [u,v,rise=.4] of [[29.1,25.3],[-19.6,32.4],[-14.4,30.7],[29.3,-12.4],[17.3,-21.7],[21.9,14.6],
    // Terrace band, saw cut, table inlay, planter coping and soil, seat, well.
    site.onRim(1.31,12),site.onRim(1.31,12.17),[-19.6,30.06],[table.u+1.53,table.v],
    [planter.u,planter.v+planter.r-.16],[planter.u-.06,planter.v+.21,.05],
    [...site.onRim(2.56,12.5),1],[wells[1].b-1.6,-17]]){
    const [x,z]=plan(grid,u,v)
    const hit=new Raycaster(new Vector3(x,deck(u,v)+rise,z),new Vector3(0,-1,0)).intersectObject(court,false)[0]
    assert.ok(hit&&face.getY(hit.face.a)>.7,'inverted ground at '+u+', '+v)
  }
})
test('no terrain breaks through the finished ground',()=>{
  const high=[]
  // The north bank ends at v=-23, where its toe is meant to meet the soil.
  for(let u=-25.9;u<36.2;u+=.43)for(let v=-22.8;v<35.9;v+=.43){
    if(indoors(u,v))continue
    const h=site.hallLevel(u,v)
    if(h!==undefined&&soil(u,v)>h-.002)high.push([u.toFixed(2),v.toFixed(2),(soil(u,v)-h).toFixed(3)].join(' '))
  }
  assert.deepEqual(high,[])
})
test('terrace and bed edges meet the existing mall without a tall step',()=>{
  for(let i=0;i<=20;i++){
    const a=(-.12+i*.111)
    const [u,v]=site.onRim(a,12.08),[x,z]=site.onRim(a,12.6)
    if(site.hallLevel(x,z)!==undefined)continue
    close(deck(u,v),deck(x,z),.11,'on the terrace rim at '+a.toFixed(2))
  }
  for(let u=-24;u<16;u+=1.9)close(deck(u,35.6),deck(u,36.4),.13,'on the mall at '+u.toFixed(1))
})
test('the front entrance is clear from the mall to both pairs of doors',()=>{
  for(const s of [5.78,8.81]){
    const [a,b]=hall.onGlass(s,.62),[u,v]=[29.4,26.2]
    let last=deck(u,v)
    for(let i=0;i<=60;i++){
      const x=u+(a-u)*i/60,z=v+(b-v)*i/60,y=deck(x,z)
      assert.ok(free(x,z),'blocked at '+x.toFixed(2)+', '+z.toFixed(2))
      assert.ok(Math.abs(y-last)<.05,'step at '+x.toFixed(2)+', '+z.toFixed(2))
      for(const t of site.tables)assert.ok(Math.hypot(t.u-x,t.v-z)>1.5)
      last=y
    }
    close(last,14.63,.06,'at the sill')
  }
  // No trunk stands on the terrace or between it and the glass.
  for(const {p:[u,v]} of nearby)
    assert.ok(Math.hypot(u-site.terrace.u,v-site.terrace.v)>site.terrace.r-3||v<9)
  for(const {p:[u,v]} of nearby)assert.ok(!(u>8.7&&u<27&&v>5&&v<31),'tree in front of the lobby')
})
test('false eave crowns are gone and the magnolia stands in its round planter',()=>{
  for(const {t,p:[u,v]} of nearby){
    assert.ok(!indoors(u,v),'trunk indoors at '+u+', '+v)
    if(v>19.9&&v<26)assert.ok(t[2]<8)
  }
  const {planter}=site
  const tree=nearby.find(({p})=>Math.hypot(p[0]-planter.u,p[1]-planter.v)<.05)
  assert.ok(tree&&tree.t[2]<7)
  close(treeGround(tree.t,world),planter.soil)
  close(down(planter.u,planter.v+planter.r-.1,16),planter.top)
  assert.ok(!free(planter.u,planter.v))
  // Four young trees stand in the beds along the mall, none on a pad.
  const row=nearby.filter(({p:[u,v]})=>u>-24&&u<7&&v>31.5&&v<34.5)
  assert.equal(row.length,4)
  for(const {p} of row)assert.ok(!site.onPad(...p,.3))
})
test('clipped hedges and grasses stay in their beds',()=>{
  const list=[],covered=(u,v)=>site.onPad(u,v)||
    Math.hypot(u-site.terrace.u,v-site.terrace.v)<site.terrace.r&&v>8
  garden.croulGarden(list,random(27))
  const tufts=garden.croulTufts(random(35))
  assert.ok(list.length>150&&list.length<700&&tufts.length>150&&tufts.length<900)
  for(const p of list){
    const [u,v]=metric(grid,p.x,p.z)
    assert.ok(!indoors(u,v)&&!covered(u,v),'shrub at '+u.toFixed(2)+', '+v.toFixed(2))
    if(p.base!==undefined)close(p.base,site.hallLevel(u,v))
  }
  for(const {u,v,base} of tufts){
    assert.ok(!indoors(u,v)&&!covered(u,v),'grass at '+u.toFixed(2)+', '+v.toFixed(2))
    close(base,site.hallLevel(u,v))
  }
})
test('the light wells are deep, walled and closed, with a level bridge between them',()=>{
  for(const p of site.wells){
    const u=p.b-1.6,v=p.v+1.2
    close(down(u,v-.4,17),p.floor,.02)
    close(down((p.a+p.b)/2,p.v-.15,17),site.rim,.03)
    assert.ok(!free(u,v))
  }
  const x=(site.bridge.a+site.bridge.b)/2
  for(let v=-19;v<-15.3;v+=.4){
    assert.ok(free(x,v,.35),'bridge blocked at '+v.toFixed(2))
    close(down(x,v,15.2),deck(x,v),.02)
  }
  close(deck(x,-14.75),14.63,.05)
})
test('west doors open onto gently sloping slabs',()=>{
  for(const [u,v] of [[-23.2,12.5],[-23.2,.7],[-24.72,-1.8]]){
    const y=deck(u,v)
    assert.ok(y>14.5&&y<14.64,'threshold '+y)
    assert.ok(Math.abs(deck(-25.9,v)-soil(-26.4,v))<.12)
  }
})
test('seat wall and lamps rest on the ground around the terrace',()=>{
  assert.equal(seats.length,2)
  for(const p of seats)assert.ok(p.y>14.4&&p.y<14.7)
  for(const p of croulLights()){
    const y=world.deck(p.x,p.z)
    close(p.y-y,3.464,.16)
  }
})
