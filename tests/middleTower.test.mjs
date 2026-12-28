import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{middleTower},tower]=await modules(
  'world/surveySites','world/mesh','world/craft','world/middleTower','world/middleTowerPlan')
const {plan,metric}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
const whole={pavilions:true,columns:[0,1,2]}
middleTower(solid,new Inscriptions(),film,whole)
middleTower(distant,undefined,undefined,whole)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
// The towers alone, as they join the podium model.
const bare=[near,far].map(m=>{
  const g=new mesh.Batch()
  middleTower(g,...m===near?[new Inscriptions(),new mesh.Batch()]:[])
  return g.mesh(mat)
})
const OUT={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}
function close(a,b,tolerance=.006,label=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+label)
}
// Wing coordinates (a, b) with an absolute height, and a wing direction.
function rays(name,a,b,y,[da,h,db],model=near){
  const g=name==='zero'?tower.towerOrigin:tower.towerGrids[name],[x,z]=plan(g,a,b)
  const d=new Vector3(g.c*da-g.s*db,h,g.s*da+g.c*db).normalize()
  const hits=new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false),hit=hits[0]
  // Two sheets may share a plane back to back; the renderer shows the front.
  if(hit)hit.inward=hits.some(q=>q.distance<hit.distance+.002&&q.face.normal.dot(d)<0)
  return hits
}
const ray=(...p)=>rays(...p)[0]
const down=(name,a,b,m=near,y=45)=>ray(name,a,b,y,[0,-1,0],m)
const up=(name,a,b,y,m=near)=>ray(name,a,b,y,[0,1,0],m)
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const count=m=>m.geometry.index.count/3
// Look straight at a wall from `off` metres outside its plane.
function at(w,q,y,m=near,off=1.2){
  const [a,b]=OUT[w.side],flat=w.side==='n'||w.side==='s'
  return ray(w.grid,flat?q:w.plane+a*off,flat?w.plane+b*off:q,y,[-a,0,-b],m)
}

test('the four wings fold about one 20 degree bend in the zero-rotation frame',()=>{
  close(tower.gridA.angle-tower.gridB.angle,Math.PI/9,1e-9)
  close(tower.gridA.angle,.2133,1e-9)
  assert.deepEqual([tower.towerOrigin.x,tower.towerOrigin.z,tower.towerOrigin.angle],[335.18,44.62,0])
  for(const [a,b] of [[0,0],[-32.9,-19.2],[38,8.7]])for(const g of ['a','b']){
    const p=tower.towerPlan(g,a,b),q=tower.towerWing(g,...p),r=tower.towerSwap(g,a,b)
    close(q[0],a,1e-9);close(q[1],b,1e-9)
    const s=tower.towerPlan(g==='a'?'b':'a',...r)
    close(s[0],p[0],1e-9);close(s[1],p[1],1e-9)
    const [x,z]=plan(tower.towerGrids[g],a,b),m=metric(tower.towerOrigin,x,z)
    close(m[0],p[0],1e-9);close(m[1],p[1],1e-9)
  }
})
test('both meshes are finite, start at the terrace and stay inside the surveyed outline',()=>{
  for(const m of [near,far,glazing]){
    for(const key of ['position','normal','color'])
      assert.ok(Array.from(m.geometry.getAttribute(key).array).every(Number.isFinite),key)
    const box=new Box3().setFromBufferAttribute(m.geometry.getAttribute('position'))
    assert.ok(box.min.y>=tower.terrace-.001,'starts at '+box.min.y)
    assert.ok(box.max.y<40.65,'ends at '+box.max.y)
    assert.ok(box.min.x>335.18-41&&box.max.x<335.18+42&&box.min.z>44.62-37&&box.max.z<44.62+30)
  }
})
test('decks, parapets and the lower link roof keep their laser levels',()=>{
  for(const m of [near,far]){
    for(const [g,a,b] of [['a',-28,-17],['a',12,-14],['b',32,-15.8],['b',-27.9,8],['b',0,18.4],['a',30,13],['a',36,6.6]]){
      const hit=down(g,a,b,m)
      close(hit.point.y,tower.deck,.001,'deck at '+[g,a,b])
      assert.equal(finish(hit),mesh.MEMBRANE)
    }
    for(const r of tower.rims){
      const [a,b]=OUT[r.side],q=(r.span[0]+r.span[1])/2,d=tower.parapetDepth/2,flat=r.side==='n'||r.side==='s'
      close(down(r.grid,flat?q:r.plane-a*d,flat?r.plane-b*d:q,m).point.y,tower.parapet,.001,'rim '+[r.grid,r.side,r.plane])
    }
    // No upstand crosses the link between the two roofs.
    for(const b of [-6,-4,-2,0,2])close(down('b',14.5,b,m).point.y,tower.linkRoof,.001)
  }
  assert.ok(tower.linkRoof<tower.deck&&tower.deck<tower.parapet)
})
test('all precast walls stand on their fitted planes from the terrace to the parapet',()=>{
  for(const m of [near,far])for(const w of tower.walls){
    const [lo,hi]=w.span
    if(!w.top){
      // Parapet height is clear of every bay, canopy and strip window.
      const q=w.name==='ne-south'?35:w.name==='se-north'?31:(lo+hi)/2,hit=at(w,q,37.1,m)
      close(1.2-hit.distance,0,.002,w.name)
      assert.equal(finish(hit),mesh.SANDED)
      assert.ok(hit.inward,w.name+' faces inwards')
    }
  }
  assert.equal(tower.walls.filter(w=>!w.top).length,20)
})
test('every exported support is a real wall end at its stated foot',()=>{
  for(const w of tower.walls){
    const list=tower.towerSupports.filter(s=>s.name===w.name)
    close(list.reduce((l,s)=>l+Math.hypot(s.a[0]-s.b[0],s.a[1]-s.b[1]),0),w.span[1]-w.span[0],1e-9)
    for(const s of list){
      const [a,b]=tower.towerWing(w.grid,...s.b),q=(w.side==='n'||w.side==='s'?a:b)-.25
      for(const m of bare){
        close(at(w,q,s.y+.04,m,.3).distance,.3,.04,'foot of '+w.name)
        // Nothing hangs below the walls that start at the cantilever.
        if(s.y>tower.terrace)assert.ok(!(at(w,q,s.y-.3,m,.3)?.distance<.35),w.name)
      }
    }
  }
  assert.deepEqual([...new Set(tower.towerSupports.filter(s=>s.y>tower.terrace).map(s=>s.name))],['se-north','se-end','se-notch'])
})
test('bays, glass boxes, corners and stairs overhang the terrace at the exported undersides',()=>{
  for(const m of [near,far])for(const o of tower.towerOverhangs){
    if(o.name==='link')continue
    const u=o.ring.reduce((s,p)=>s+p[0],0)/o.ring.length,v=o.ring.reduce((s,p)=>s+p[1],0)/o.ring.length
    // Terrace lounges reach just below some of the bays.
    const hit=up('zero',u,v,19.6,m)
    close(hit.point.y,o.y,.05,o.name)
    assert.ok(hit.inward,o.name+' underside is reversed')
  }
  for(const b of tower.bays)assert.ok(tower.towerOverhangs.some(o=>o.name===b.name))
})
test('the passage below the link is open and three columns carry its beams',()=>{
  const middle=[[12.5,-1.5],[14.2,-3.2],[14.5,1.5]]
  for(const m of [near,far]){
    for(const [a,b] of middle){
      const hit=up('b',a,b,tower.terrace+.05,m)
      close(hit.point.y,tower.towerUnder,.01)
      assert.equal(down('b',a,b,m,19.6),undefined,'something stands in the passage')
    }
    // A walker crosses from court to court between the columns.
    const walk=ray('b',2,-2.5,17,[1,0,0],m)
    assert.ok(!walk||walk.distance>18,'passage blocked at '+walk?.distance)
    for(const c of tower.towerColumns)for(const y of [15.6,17.4,19.1]){
      const side=ray('zero',c.u-1.2,c.v,y,[1,0,0],m)
      close(side.distance,1.2-c.r,.02,'column at '+[c.u,c.v])
    }
    for(const c of tower.towerColumns)for(const [u,v] of [[-.33,0],[.33,0],[0,-.33],[0,.33]])
      close(up('zero',c.u+u,c.v+v,18.6,m).point.y,tower.linkBeam,.01,'beam over column')
  }
  assert.equal(tower.towerColumns.length,3)
})
test('the south-east end cantilevers over the street lobby and the north-east end does not',()=>{
  for(const m of [near,far]){
    for(const [a,b] of [[36,4],[37.5,8.2],[35,6]]){
      close(up('a',a,b,tower.terrace+.1,m).point.y,tower.cantilever,.002)
      assert.equal(down('a',a,b,m,tower.cantilever-.05),undefined)
    }
    // Lobby glass stands in the step wall behind the clear corner.
    const pane=ray('a',45,4.78,17,[-1,0,0],m===near?glazing:far)
    close(45-pane.distance,34.489-.25,.002)
    const wall=ray('b',50,-18,16,[-1,0,0],m)
    close(50-wall.distance,42.688,.002)
  }
})
test('the lounges and the two court columns are left to the podium model by default',()=>{
  for(const [i,full] of [near,far].entries()){
    assert.ok(count(bare[i])<count(full))
    for(const [k,c] of tower.towerColumns.entries()){
      const hit=ray('zero',c.u-.5,c.v,17,[1,0,0],bare[i])
      assert.equal(!!hit&&hit.distance<1,k===2,'column '+k)
      close(up('zero',c.u,c.v,18.6,bare[i]).point.y,k===2?tower.terrace:tower.linkBeam,k===2?4:.01)
    }
    for(const p of tower.pavilions){
      const a=p.ring.reduce((s,q)=>s+q[0],0)/4,b=p.ring.reduce((s,q)=>s+q[1],0)/4
      close(down(p.grid,a,b,full).point.y,tower.pavilionTop,.001)
      assert.equal(down(p.grid,a,b,bare[i]),undefined)
    }
    // Their raised rims stop short of the bays overhead.
    for(const o of tower.towerOverhangs)if(/^[nk]\d$/.test(o.name))for(const t of [.02,.25,.5,.75,.98])for(const d of [.03,.5,.97]){
      const [a,b,c,e]=o.ring,[p,q]=[0,1].map(j=>(a[j]+(b[j]-a[j])*t)*(1-d)+(e[j]+(c[j]-e[j])*t)*d)
      const above=ray('zero',p,q,tower.terrace+3.6,[0,1,0],full)
      assert.ok(above.point.y<=tower.towerUnder+.01,'open underside at '+o.name)
      const rim=rays('zero',p,q,45,[0,-1,0],full).filter(h=>h.point.y>tower.towerUnder+.003&&h.point.y<tower.bands[0]+.1)
      assert.equal(rim.length,0,'a lounge rim runs into '+o.name)
    }
    close(down('a',12,-14,bare[i]).point.y,tower.deck,.001)
  }
})
test('faces seen from outside point outwards in both meshes',()=>{
  // Three heights cross the terrace glazing, a residence floor and the top floor.
  const reversed=[]
  for(const m of [near,far])for(let k=0;k<72;k++){
    const t=k*Math.PI/36+.02,u=70*Math.cos(t),v=70*Math.sin(t)
    for(const y of [17.1,22.1,28.3,35.2,37.2])for(const off of [-9,3.3]){
      const hit=ray('zero',u-off*Math.sin(t),v+off*Math.cos(t),y,[-Math.cos(t),0,-Math.sin(t)],m)
      if(hit&&!hit.inward)reversed.push([m===near?'near':'far',k,y,off,hit.point.toArray().map(q=>+q.toFixed(2))])
    }
  }
  assert.deepEqual(reversed,[])
})
test('mesh sizes suit five glazed floors on four wings',()=>{
  assert.ok(count(near)>40000&&count(near)<90000,count(near)+' near triangles')
  assert.ok(count(glazing)<8000,count(glazing)+' panes nearby')
  assert.ok(count(far)<count(near)*.4,count(far)+' far triangles')
})
