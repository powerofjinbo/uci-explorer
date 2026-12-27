import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},sites,mesh,{bioThree},P]=await modules('world/campus','world/surveySites','world/mesh',
  'world/bioThree','world/bioThreePlan')
const {plan,metric,outlineAt,surveys,bioThreeGrid:A,bioThreeEastGrid:B}=sites
const world=createCampus(Campus),survey=surveys['519'],hall=world.byNumber.get('519')
const batch=new mesh.Batch()
bioThree(batch)
const model=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
function close(a,b,tolerance=.001,where=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+where)
}
const free=(g,u,v,r=.3)=>world.free(...plan(g,u,v),r)
const owner=(g,u,v)=>world.obstacle(...plan(g,u,v))?.building.c

test('the two building grids share one origin and meet at 14.4 degrees',()=>{
  assert.deepEqual([A.x,A.z],[B.x,B.z])
  close((B.angle-A.angle)*180/Math.PI,14.381,.01)
  for(const p of [[12,-3],[-40,17],[46.65,18.05]]){
    const [u,v]=P.toMain(P.toEast(p))
    close(u,p[0]);close(v,p[1])
    const [x,z]=plan(A,...P.toMain(p)),[q,r]=plan(B,...p)
    close(x,q);close(z,r)
  }
})
test('registration carries the surveyed outline, roof, storeys and label',()=>{
  assert.equal(survey.axis,A)
  assert.deepEqual(hall.p,outlineAt(A,P.bioThreeOutline))
  close(hall.base+hall.h,20.9)
  assert.equal(hall.levels,3)
  const [u,v]=metric(A,hall.x,hall.z)
  close(u,survey.label[0]);close(v,survey.label[1])
  // The outline runs in one direction without crossing itself.
  const p=P.bioThreeOutline,cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  for(let i=0;i<p.length;i++)for(let j=i+2;j<p.length;j++){
    if(!i&&j===p.length-1)continue
    const [a,b,c,d]=[p[i],p[i+1],p[j],p[(j+1)%p.length]]
    assert.ok(!(cross(a,b,c)*cross(a,b,d)<-1e-9&&cross(c,d,a)*cross(c,d,b)<-1e-9),'edges '+i+' and '+j+' cross')
  }
})
test('the walking boundary follows the modelled walls',()=>{
  const ring=P.bioThreeWalls[0]
  const area=ring.reduce((s,[x,z],i)=>{const [a,b]=ring[(i+1)%ring.length];return s+x*b-z*a},0)
  let checked=0
  for(let i=0;i<ring.length;i++){
    const [a,b]=[ring[i],ring[(i+1)%ring.length]],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    if(l<1.1)continue
    const n=area>0?[(b[1]-a[1])/l,(a[0]-b[0])/l]:[(a[1]-b[1])/l,(b[0]-a[0])/l]
    for(const f of [.31,.69]){
      const u=a[0]+(b[0]-a[0])*f,v=a[1]+(b[1]-a[1])*f
      const [x,z]=plan(A,u+n[0]*.5,v+n[1]*.5)
      const d=new Vector3(-(A.c*n[0]-A.s*n[1]),0,-(A.s*n[0]+A.c*n[1]))
      const hit=new Raycaster(new Vector3(x,7.71,z),d,0,3).intersectObject(model,false)[0]
      assert.ok(hit,'no wall at edge '+i+' '+[u.toFixed(1),v.toFixed(1)])
      assert.ok(hit.distance>.3&&hit.distance<.92,'wall '+(hit.distance-.5).toFixed(2)+' m off edge '+i+' '+[u.toFixed(1),v.toFixed(1)])
      checked++
    }
  }
  assert.ok(checked>50,'edges checked: '+checked)
})
test('covered entrances are clear from the plaza to every door',()=>{
  const {hall:H,balcony:K,passage:Q,numberDoor:N,east:E}=P
  for(const [name,g,from,to] of [
    ['portico east door',B,[36.6,-43],[36.05,H.back-.45]],
    ['portico west door',B,[27.2,-43],[27.8,H.back-.45]],
    ['hall east door',B,[50,-28.2],[Q.back+.45,-28.2]],
    ['terrace door',B,[49.4,-2.4],[K.back+.45,-2.4]],
    ['door under the number',B,[49.5,15.74],[N.back+.45,15.74]],
    ['plaza porch',B,[34,25],[33.45,E.back+.45]],
    ['laboratory exit',B,[49,-21.7],[E.e+.45,-21.8]],
  ])for(let i=0;i<=40;i++){
    const u=from[0]+(to[0]-from[0])*i/40,v=from[1]+(to[1]-from[1])*i/40
    assert.ok(free(g,u,v),name+' blocked at '+u.toFixed(2)+', '+v.toFixed(2))
  }
})
test('piers, pergola posts and the porch column block walkers and overhangs do not',()=>{
  const {piers,hall:H,porchColumn:C,east:E,main:M}=P
  for(const [a,b] of piers)assert.equal(owner(B,(a+b)/2,H.front+.8),'519')
  for(const [u,v] of P.pergolaPosts){
    assert.equal(owner(B,u,v),'519')
    assert.ok(free(B,u+.75,v+.75),'space beside the post at '+u)
  }
  assert.equal(owner(B,C.u,C.v),'519')
  for(const [g,u,v] of [[B,E.e+.9,15],[B,40,E.s+.9],[A,5,M.s+.9],[B,32.2,-37.9],[B,31.2,16]])
    assert.ok(free(g,u,v),'overhang blocks '+[u,v])
  for(const [g,u,v] of [[A,0,0],[A,-47,3],[B,40,0],[B,30,-30]])assert.equal(owner(g,u,v),'519')
})
