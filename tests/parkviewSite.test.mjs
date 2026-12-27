import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [s,{Batch},{Section},{parkviewSteps},{parkviewCourt},site,p]=await modules(
  'world/surveySites','world/mesh','world/construction','world/parkviewSteps',
  'world/parkviewCourt','world/parkviewSite','world/parkviewPlan')
const {parkviewLevel:level,underParkview:under,parkviewField:field}=site
const grid=s.parkviewGrid,xy=(u,v)=>s.plan(grid,u,v)
const deck=(u,v)=>level(...xy(u,v))
function make(steps){
  const g=new Batch()
  if(steps)parkviewSteps(new Section(g,grid),true)
  parkviewCourt(g)
  return g.mesh(new MeshBasicMaterial())
}
const court=make(false),both=make(true)
const close=(a,b,eps=.003)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b)
function down(u,v,y,model=court){
  const [x,z]=xy(u,v)
  const hit=new Raycaster(new Vector3(x,y+.12,z),new Vector3(0,-1,0)).intersectObject(model,false)[0]
  return hit?.point.y
}

test('403 banks, courts and stair cheeks match their walkable triangles',()=>{
  for(const {a,b,c,finish} of field.faces){
    const [u,y,v]=a.map((q,i)=>(q+b[i]+c[i])/3)
    close(deck(u,v),y)
    close(down(u,v,y,finish==='step'?both:court),y,.015)
  }
  for(const [i,{u,v,y}] of p.parkviewDoors.entries()){
    const h=i%2?deck(u-.039,v):deck(u,v-.039)
    assert.ok(h<y&&h>y-.051,'door '+i+' at '+h)
  }
  // Sample both faces of every bend of the asphalt fork. A skipped
  // control on the bed side can leave a thin triangle of exposed soil.
  for(let u=-17.32;u<.11;u+=.117){
    const v=site.approachEdge(u)
    for(const dz of [-.001,.001])assert.ok(Number.isFinite(deck(u,v+dz)))
  }
  for(const hedge of site.parkviewHedges)for(let j=1;j<hedge.line.length;j++){
    const [a,b]=hedge.line[j-1],[x,z]=hedge.line[j]
    for(let i=0;i<=20;i++)assert.ok(Number.isFinite(deck(a+(x-a)*i/20,b+(z-b)*i/20)))
  }
})

test('403 approaches cross all 21 risers and continue to the rear passage',()=>{
  for(const {a,b,v,d,n,low,high} of [p.parkviewMainSteps,p.parkviewWestSteps]){
    const u=(a+b)/2,run=(d-v)/(n-1)
    close(deck(u,v-.029),low)
    for(let i=0;i<n;i++){
      const z=v+(i+.52)*run,y=low+(high-low)*(i+1)/n
      close(deck(u,z),y)
      close(down(u,z,y,both),y)
    }
    close(deck(u,d+run+.036),high,.009)
  }
  for(const line of [
    [[14.8,-20.7],[14.8,-12.65]],
    [[-3.64,-14.43],[-2.64,-12.68],[.94,-11.56]],
    [[-2.64,-12.68],[-1.62,-7.02],[.68,-5.81]],
    [[-14.68,-9.23],[-14.37,-6.45],[-11.18,-6.5],[-11.03,-3.11]],
    [[-26.72,-4.29],[-26.08,-2.804],[-21.36,-2.623],[-21.38,9.69],[-2,9.66],[12.67,10.47]],
  ]){
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i],n=Math.ceil(Math.hypot(x-a,z-b)/.089)
      let last=deck(a,b)
      for(let j=1;j<=n;j++){
        const u=a+(x-a)*j/n,v=b+(z-b)*j/n,y=deck(u,v)
        const flight=u>11.53&&v< -16||u< -20.62&&v>3.09&&v<7.23
        assert.ok(Math.abs(y-last)<(flight?.17:.058),'break at '+u+', '+v)
        last=y
      }
    }
  }
})

test('403 meets the surveyed 401 apron only on its shared edge',()=>{
  const reines=s.axis(-60.707,201.053,-1.0622)
  for(let i=0;i<=96;i++){
    const z=25.52+14.8*i/96
    const joint=s.plan(reines,51.654,z),[u,v]=s.metric(grid,...joint)
    const y=9.58-.022*(z-25.52)
    close(level(...joint),y,.0001)
    close(level(...s.plan(reines,51.671,z)),y,.001)
    close(down(u,v-.02,y),y,.002)
    assert.equal(level(...s.plan(reines,51.634,z)),undefined)
  }
  for(const [u,v,h] of [[-26.2,11.57,10.82],[-24,12.28,10.37],[-21.45,11.99,9.92],
    [-14.12,11.95,9.79],[-7,11.94,9.71],[-.6,11.88,9.58]])
    close(deck(u,v),h,.069)
})

test('the centimetre substrate stays under 403 at both flights and the bank',()=>{
  const post=(x,z)=>Math.round(under(x,z,30)*100)/100
  for(let u=-30.6;u<20.3;u+=.193)for(let v=-24.9;v<12.4;v+=.197){
    const [x,z]=xy(u,v),y=level(x,z)
    if(y===undefined)continue
    const i=Math.floor(x),j=Math.floor(z),p=x-i,q=z-j
    const a=post(i+1,j),b=post(i,j+1)
    const h=p+q<=1?post(i,j)*(1-p-q)+a*p+b*q:post(i+1,j+1)*(p+q-1)+a*(1-q)+b*(1-p)
    assert.ok(h<y-.019,'soil at '+u+', '+v)
  }
  for(const [u,v] of [[0,0],[0,-22.6],[-31,12.6],[30,22]]){
    assert.equal(deck(u,v),undefined)
    assert.equal(under(...xy(u,v),14),14)
  }
})
