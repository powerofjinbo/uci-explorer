import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [p,site,draw,axes,mesh,g,h,bay,walk,light,seats,south,grove,ring]=await modules(
  'world/humanitiesMallPlan','world/humanitiesMallSite','world/humanitiesMallCourt','world/surveySites',
  'world/mesh','world/humanitiesMallGateway','world/gatewayHumanitiesPlan','world/humanitiesMallBay',
  'world/humanitiesMallWalk','world/humanitiesMallLights','world/humanitiesMallSeats','world/humanitiesMallSouth','world/humanitiesMallGrovePlan','world/humanitiesMallRing')
const world=([u,v])=>axes.plan(p.mallGrid,u,v)
const floor=q=>site.humanitiesMallLevel(...world(q))
const field=site.mallGrade
const batch=new mesh.Batch()
draw.humanitiesMallCourt(batch)
const ground=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
function close(a,b,t=.00004,where=''){
  assert.ok(Math.abs(a-b)<t,where+' at '+a+' instead of '+b)
}
function height(q,y){
  const [x,z]=world(q)
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0),0,3.41)
  return ray.intersectObject(ground,false)[0]?.point.y
}
function join(path,tolerance=.00012){
  for(let j=1;j<path.length;j++)for(const f of [.019,.25,.59,.86,.987]){
    const q=p.at(path[j-1],path[j],f)
    close(field.level(q[0],q[1]),q[2],tolerance,'join '+q.slice(0,2))
  }
}

test('Ring Mall continues from the side doors to Humanities Hall and the bridge',()=>{
  // The narrow raised kerb separates the bed from the public way.
  const kerb=[-44.8,75.58]
  close(height(kerb,.32)-floor(kerb),.055,.004)
  join(g.westSeam)
  join(walk.westernPlaza)
  join(south.northRing)
  join(south.southRing.slice(4))
  for(const q of [[-74.3,85.8],[-62,80.1],[-55,91.22],[-44.8,76.684],[-30.41,76.8],[-27.4,84],[-21.1,90],[-14.77,84]]){
    const h=floor(q)
    assert.ok(Number.isFinite(h))
    close(height(q,h+.135),h,.018,'paving at '+q)
    assert.ok(site.underHumanitiesMall(...world(q),5)<h)
  }
})

test('the lecture doors, vestibule, gallery and southwest exit have paved thresholds',()=>{
  for(const [u,v] of [[9.89,-17.82],[-6.63,-5.71],[13.57,-4.8],[20.3,9.4],[22,22.9],
    [32.59,30.84],[30.16,31.15],[-22.6,12.47],[-22.6,1.49]]){
    const q=g.hg([u,v])
    close(floor(q),0,.072,'threshold '+[u,v])
    close(height(q,.12),floor(q),.017,'slab '+[u,v])
  }
})
test('the classroom passage, corner loggias and covered office walk remain open',()=>{
  for(const q of [h.plazaStation(20.4),[12,-11],[8,-3],[-21.3,-20],[-21.3,-6],[-21,7],
    [17,12],[17,20],h.plazaStation(14.2,-1)]){
    const a=g.hg(q),y=floor(a)
    close(y,0,.138,'covered walk '+q)
    close(height(a,1.64),y,.018,'overhead clearance '+q)
  }
  for(const [t,b] of [[18.6,[8.5,1.5]],[20.4,[7,1]],[22.2,[3.5,-1.5]],[23.4,[7,1]]]){
    const a=g.hg(h.plazaStation(t,2)),c=g.hg(b)
    for(let i=0;i<=64;i++){
      const q=p.at([...a,0],[...c,0],i/64)
      assert.ok(Number.isFinite(floor(q)),'through route '+q)
    }
    const [u,v]=world(a),[x,z]=world(c)
    const dir=new Vector3(x-u,0,z-v)
    const ray=new Raycaster(new Vector3(u,1.49,v),dir.clone().normalize(),0,dir.length())
    assert.equal(ray.intersectObject(ground,false).length,0,'blocked at '+t)
  }
})

test('five risers lead from the marked service yard to the main spine',()=>{
  const {x,end,v,z,lo,hi,count}=bay.dockStair
  const run=(end-x)/(count-1)
  for(let j=0;j<=count;j++){
    const q=[x+(j-.5)*run,(v+z)/2],y=lo+(hi-lo)*j/count
    close(floor(q),y)
    close(height(q,y+.193),y,.011)
    assert.ok(site.underHumanitiesMall(...world(q),5)<y)
  }
  let y=bay.serviceHeight(bay.corridor[0])
  for(const v of bay.corridor){
    const u=bay.rampLip-.97,h=floor([u,v])
    assert.ok(h>y-.003)
    close(h,bay.serviceHeight(v),.026)
    y=h
  }
})
test('separate lawn arcs, wall caps and curved planter rings keep their surveyed heights',()=>{
  for(const w of g.gatewayBeds){
    const q=[w.u,w.v]
    close(floor(q),w.soil)
    close(height(q,w.top+.13),w.soil,.01)
    const rim=[w.u+(w.inner+w.outer)/2,w.v]
    close(floor(rim),w.top)
    close(height(rim,w.top+.157),w.top,.01)
  }
  for(const [j,b] of g.plazaBeds.entries()){
    const q=p.polarPoint(b.c,b.r,b.a+(b.b-b.a)*.27)
    close(floor(q),g.arcs[j])
    close(height(q,.57),g.arcs[j],.006)
  }
  for(const t of [-86,-61,-34,-16.6,2]){
    const q=p.polarPoint(g.lightCentre,g.wallRadius,t)
    close(floor(q),g.cap(t))
    close(height(q,.48),g.cap(t),.006)
  }
  assert.equal(seats.spans.length,5)
  const lamps=light.humanitiesMallLights()
  for(const t of seats.gatewayLights()){
    assert.ok(lamps.some(k=>k.x===t.x&&k.z===t.z))
    const y=site.humanitiesMallLevel(t.x,t.z)
    assert.ok(t.y-y>3.02&&t.y-y<3.34)
  }
})

test('the west racks, path lights and grove seating all touch the finished grade',()=>{
  for(const u of grove.bikeRows)for(const v of grove.bikeStands){
    const q=grove.bikePoint(u,v),h=floor(q)
    assert.ok(h> -1.07&&h<-.62)
    close(height(q,h+1.17),h+.978,.012)
  }
  for(const [a,b,h] of grove.groveArcs){
    const q=p.polarPoint(grove.groveCentre,grove.groveRadius,(a+b)/2)
    close(floor(q),h)
    close(height(q,h+.284),h+.004,.009)
  }
  for(const q of grove.groveLamps){
    const h=floor(q)
    assert.ok(Number.isFinite(h))
    close(height(q,h+3.62),h+3.351,.016)
  }
})

test('the HIB 100 stepped sign is visible from the surveyed approach and rests on its seat',()=>{
  for(const [u,v] of [[17.952,26.091],[19.526,27.254]]){
    const q=p.east(u,v)
    close(floor(q),ring.signPad.top)
    close(height(q,.052),ring.signPad.top,.012)
  }
  const eye=new Vector3(-62.684,.848,-248.531)
  for(const [v,y] of [[27.68,.078],[26.72,-.173],[26.53,-.428]]){
    const [x,z]=world(p.east(18.548,v))
    const d=new Vector3(x,y,z).sub(eye),l=d.length()
    const ray=new Raycaster(eye,d.normalize(),0,l+.023)
    close(ray.intersectObject(ground,false)[0]?.distance,l,.077)
  }
  for(let v=21.481;v<30;v+=.1){
    const q=p.east(20.394,v)
    const y=floor(q)
    assert.ok(y<-.9&&y>-1.13)
    close(height(q,.8),y,.013)
  }
})

test('no triangulation spikes remain in the sloping walks and curved entry aprons',()=>{
  for(const {a,b,c,det,finish} of field.faces){
    if(!['walk','stone','red','gutter'].includes(finish))continue
    const dy=b[1]-a[1],dh=c[1]-a[1]
    const dx=(dy*(c[2]-a[2])-dh*(b[2]-a[2]))/det
    const dz=(dh*(b[0]-a[0])-dy*(c[0]-a[0]))/det
    assert.ok(Math.hypot(dx,dz)<.158,'crossfall '+[finish,a,b,c])
  }
})
