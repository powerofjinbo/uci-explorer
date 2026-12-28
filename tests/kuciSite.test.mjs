import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,{Batch},{kuciModels},site,p]=await modules(
  'world/surveySites','world/mesh','world/kuci','world/kuciSite','world/kuciPlan')
const grid=sites.kuciGrid,xy=(u,v)=>sites.plan(grid,u,v)
const {kuciLevel,underKuci,kuciDecks,kuciField}=site
const deck=(u,v)=>kuciLevel(...xy(u,v))
const close=(a,b,t=.003,note='')=>assert.ok(Math.abs(a-b)<t,`${note} ${a} differs from ${b}`)
const owners={hall:p.kuciHall,west:p.kuciWest,trailer:p.kuciTrailer,annex:p.kuciAnnex}
const model=Object.fromEntries(Object.entries(owners).map(([k,id])=>{
  const g=new Batch()
  kuciModels[id](g)
  return [k,g.mesh(new MeshBasicMaterial())]
}))
function top(owner,u,v,y,lift=.1){
  const [x,z]=xy(u,v)
  return new Raycaster(new Vector3(x,y+lift,z),new Vector3(0,-1,0)).intersectObject(model[owner],false)[0]?.point.y
}

test('the drawn decks and the walking surface share every triangle',()=>{
  let total=0
  for(const [owner,field] of Object.entries(kuciDecks))for(const {a,b,c} of field.faces){
    const [u,y,v]=a.map((q,i)=>(q+b[i]+c[i])/3)
    close(deck(u,v),y,.003,owner)
    close(top(owner,u,v,y),y,.003,owner)
    total++
  }
  assert.equal(total,kuciField.faces.length)
})

test('landing levels follow the laser returns',()=>{
  // Medians from half-metre bins along the ramp of 306, and from the decks.
  // A bin has two to six returns, some of them partly through the grating.
  const ramp=[[-8.75,4.64],[-7.25,4.73],[-6.25,4.76],[-5.25,4.76],[-4.75,4.82],[-3.75,4.83],[-3.25,4.88],[-2.75,4.96],
    [-2.25,4.95],[-1.75,5],[-.75,5.04],[-.25,5.06],[.25,5.07],[.75,5.03]]
  const miss=ramp.map(([b,y])=>Math.abs(deck(...site.annexPoint(9.9,b))-y)).sort((a,b)=>a-b)
  assert.ok(miss[7]<.03&&miss.at(-1)<.075,'ramp residuals '+miss)
  for(const [u,v,y] of [[13,19.3,4.33],[10.3,20.6,4.33],[4,19.3,4.27],[0,7.4,3.82],[-2.9,10.5,4.3],[13.3,6.4,4.32],[-9,-4,3.36]])
    close(deck(u,v),y,.03,'landing '+[u,v])
})

test('every exterior flight has equal risers down to its measured grade',()=>{
  const walk=(point,start,run,n,high,low,sign)=>{
    let last=high
    for(let k=1;k<n;k++){
      const y=deck(...point(start+sign*(k-.5)*run))
      close(last-y,(high-low)/n,.002,'riser '+k)
      last=y
    }
    close(last-low,(high-low)/n,.002,'last riser')
    assert.ok((high-low)/n>.11&&(high-low)/n<.19)
  }
  const s=p.kuciDeck.stair,r=p.hallRear,t=p.rearDoor,l=p.westPad.landing
  walk(u=>[u,19.3],s.a,(s.b-s.a)/(s.n-1),s.n,p.kuciDeck.y,s.low,1)
  walk(v=>[(r.a+r.b)/2,v],r.v,r.run,r.n,r.y,r.low,-1)
  walk(u=>[u,10.5],t.a,t.steps.run,t.steps.n,t.y,t.steps.low,-1)
  walk(u=>[u,(l.v+p.westPad.d)/2],l.b,l.run,l.n,l.y,p.westPad.y,1)
})

test('each door opens above a landing of its own height',()=>{
  const {hall,west,trailer,annex}=p.kuciFrames,i=p.kuciInferred
  const doors=[
    ['521 main',hall.floor,12.88,hall.v+hall.wall[1]+.35,.11],
    ['521 south',hall.floor,3.56,hall.v+hall.wall[1]+.35,.16],
    ['521 rear',hall.floor,hall.u-i.hallWest.door,hall.v-hall.wall[1]-.35,.12],
    ['285 passage',west.floor,west.u+west.shift+i.westEast.door,west.v+west.wall[1]+.35,.05],
    ['285 garden',west.floor,west.u+west.shift-i.westWest.door,west.v-west.wall[1]-.35,.05],
    ['278 rear',trailer.floor,trailer.u+trailer.shift-i.trailerWest.door,trailer.v-trailer.wall[1]-.35,.11],
    ['522',annex.floor,...site.annexPoint(annex.wall[0]+.5,-p.annexDoor.x),.035],
  ]
  for(const [name,floor,u,v,limit] of doors){
    const y=deck(u,v)
    assert.ok(y!==undefined,name+' has a landing')
    assert.ok(floor-y>=0&&floor-y<=limit,`${name}: threshold ${floor} above ${y}`)
  }
})

test('sloped walks stay gentle and continuous',()=>{
  const slope=(a,b,point,limit)=>{
    for(let t=0;t<1;t+=.02){
      const p0=point(a+(b-a)*t),p1=point(a+(b-a)*(t+.02))
      const run=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),y0=deck(...p0),y1=deck(...p1)
      assert.ok(Math.abs(y1-y0)<=run*limit+1e-6,`${y0} to ${y1} over ${run}`)
    }
  }
  slope(-9.45,1.05,b=>site.annexPoint(9.9,b),1/16)
  slope(3.05,11.2,u=>[u,19.2],1/20)
  slope(3.05,11.2,u=>[u,20.9],1/20)
  slope(10.45,18.5,v=>[-1,v],1/15)
})

test('terrain passes below every deck, tread and ramp',()=>{
  const post=(x,z)=>Math.round(underKuci(x,z,30)*100)/100
  let checked=0
  for(let u=-13;u<17;u+=.193)for(let v=-6;v<47;v+=.197){
    const [x,z]=xy(u,v),y=kuciLevel(x,z)
    if(y===undefined)continue
    const i=Math.floor(x),j=Math.floor(z),q=x-i,r=z-j,a=post(i+1,j),b=post(i,j+1)
    const h=q+r<=1?post(i,j)*(1-q-r)+a*q+b*r:post(i+1,j+1)*(q+r-1)+a*(1-r)+b*(1-q)
    assert.ok(h<y-.019,`soil ${h} above ${y} at ${[u,v]}`)
    checked++
  }
  assert.ok(checked>1500)
})

test('the yard, alley and shelter slab remain with the surrounding site',()=>{
  for(const [u,v] of [[8.7,27],[16.5,20],[1,20.5],[-5,20],[-9,6],[-2,30],[9.1,13],[-11,14.7],[30,60]]){
    assert.equal(deck(u,v),undefined,'no deck at '+[u,v])
    const [x,z]=xy(u,v)
    assert.ok(underKuci(x+.31,z+.27,4.2)<=4.2)
  }
  assert.equal(underKuci(...xy(70,70),4.2),4.2)
  for(const {faces} of Object.values(kuciDecks))assert.ok(faces.length>1)
})
