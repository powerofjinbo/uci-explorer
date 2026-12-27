import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [s,{Batch},{highBay},{highBayCourt},site,p,croul]=await modules(
  'world/surveySites','world/mesh','world/highBay','world/highBayCourt','world/highBaySite','world/highBayPlan','world/croulSite')
const {highBayLevel:level,underHighBay:under,highBayField:field}=site
const grid=s.highBayGrid,xy=(u,v)=>s.plan(grid,u,v)
const deck=(u,v)=>level(...xy(u,v))
const make=building=>{
  const g=new Batch()
  if(building)highBay(g)
  highBayCourt(g)
  return g.mesh(new MeshBasicMaterial())
}
const court=make(false),both=make(true)
const close=(a,b,eps=.003)=>assert.ok(Math.abs(a-b)<eps,a+' differs from '+b)
function down(u,v,y,model=court){
  const [x,z]=xy(u,v)
  const hit=new Raycaster(new Vector3(x,y+.12,z),new Vector3(0,-1,0)).intersectObject(model,false)[0]
  return hit?.point.y
}

test('404 shares each landing, bank and approach triangle with the pedestrian surface',()=>{
  for(const {a,b,c,finish} of field.faces){
    const [u,y,v]=a.map((q,i)=>(q+b[i]+c[i])/3)
    close(deck(u,v),y)
    close(down(u,v,y,finish==='step'?both:court),y,.019)
  }
  for(const [u,v,y] of [[-7.45,-11.06,11.75],[-1.5,-11.06,11.73],[15.05,11.08,14.01],
    [-19,6,12.73],[13.82,-8.89,11.58],[18.71,-6.11,14.01],[14.18,14.48,12.87],[14.57,14.48,13.97]])
    close(deck(u,v),y,.049)
})

test('the lower landings meet the first risers of both 404 stairs',()=>{
  for(const [r,alongU] of [[p.highBaySteps,true],[site.westRise,false]]){
    const {a,b,v,d,n,low,high}=r
    const start=alongU?a:v,run=alongU?(b-a)/(n-1):(d-v)/n
    const at=x=>alongU?[x,(v+d)/2]:[(a+b)/2,x]
    close(deck(...at(start-.03)),low)
    for(let i=0;i<n;i++){
      const [u,z]=at(start+(i+.5)*run),y=low+(i+1)*(high-low)/n
      close(deck(u,z),y)
      close(down(u,z,y,both),y)
    }
    close(deck(...at(start+n*run+.03)),high,.01)
  }
})

test('404 abuts the Croul service pad without paving inside its equipment pen',()=>{
  for(let x=-25.71;x< -21.44;x+=.123){
    const pt=v=>s.plan(s.croulGrid,x,v)
    close(level(...pt(-23.002)),croul.croulLevel(...pt(-22.998)),.004)
    assert.equal(level(...pt(-22.95)),undefined)
  }
  const {a,b,v,d}=croul.enclosure
  for(let u=a+.02;u<b;u+=.15)for(let z=v+.02;z<d;z+=.15)
    assert.equal(level(...s.plan(s.croulGrid,u,z)),undefined)
  for(let u=-23.17;u<14.75;u+=.13)
    close(deck(u,site.apronEdge),site.apronLevel(u,site.apronEdge))
})

test('the centimetre substrate stays below 404, including all stair edges',()=>{
  const post=(x,z)=>Math.round(under(x,z,30)*100)/100
  for(let u=-24;u<25;u+=.191)for(let v=-18.3;v<18.1;v+=.197){
    const [x,z]=xy(u,v),y=level(x,z)
    if(y===undefined)continue
    const i=Math.floor(x),j=Math.floor(z),p=x-i,q=z-j
    const a=post(i+1,j),b=post(i,j+1)
    const h=p+q<=1?post(i,j)*(1-p-q)+a*p+b*q:post(i+1,j+1)*(p+q-1)+a*(1-q)+b*(1-p)
    assert.ok(h<y-.019,'soil at '+u+', '+v)
  }
  for(const [u,v] of [[0,0],[0,-20.3],[-28,0],[32,22]]){
    assert.equal(deck(u,v),undefined)
    assert.equal(under(...xy(u,v),14),14)
  }
})
