import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Scene,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},{Batch,GLASS,ALUMINUM},{Inscriptions},{rowland},sites,
  {physical,onAxis},{Walkway},{Motion,still},{WalkTo}]=await modules(
  'world/campus','world/mesh','world/craft','world/rowland','world/surveySites',
  'world/terraces','sim/walkway','sim/motion','sim/walkTo')
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const xy=(u,v)=>onAxis(physical,u,v)
const xyz=(u,y,v)=>{
  const [x,z]=xy(u,v)
  return new Vector3(x,y,z)
}
const point=(u,v,y)=>{
  const [x,z]=xy(u,v)
  return {x,z,y:y??world.deck(x,z)}
}
const close=(a,b,t=.004)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)
function build(detail){
  const g=new Batch(),text=detail?new Inscriptions():undefined
  rowland(g,text)
  const mesh=g.mesh(new MeshBasicMaterial()),both=g.mesh(new MeshBasicMaterial({side:DoubleSide}))
  const surfaces=g.surface
  function ray(a,b,object=mesh){
    const start=xyz(...a),dir=xyz(...b).sub(start)
    const hits=new Raycaster(start,dir.clone().normalize(),0,dir.length()).intersectObject(object)
    const hit=hits[0]
    if(hit)hit.finish=surfaces[hit.face.a]
    return hit
  }
  const down=(u,v,y=52)=>ray([u,y,v],[u,7,v])?.point.y
  return {g,text,down,ray,both}
}
const near=build(true),far=build(false)

test('Rowland shares the fountain axis and keeps the stepped lab outline in both views',()=>{
  const b=world.byNumber.get('400')
  const survey=sites.surveys['400']
  assert.deepEqual(b.p,sites.outlineAt(survey.axis,survey.outline))
  assert.equal(b.levels,6)
  close(b.base+b.h,36.93)
  const [x,z]=xy(-38.602,-37.13)
  close(b.x,x)
  close(b.z,z)
  assert.equal(b.rooftop,undefined)
  assert.equal(near.text.items.filter(a=>a.text==='ROWLAND HALL').length,3)
  assert.equal(near.text.items.filter(a=>a.text==='400').length,1)
  for(const {g} of [near,far]){
    assert.ok(g.idx instanceof Uint16Array)
    assert.ok(g.pos.every(Number.isFinite))
    const n=g.normals
    for(let i=0;i<n.length;i+=3)close(Math.hypot(n[i],n[i+1],n[i+2]),1)
  }
  assert.ok(far.g.idx.length<near.g.idx.length*.3)
  assert.ok(!world.data.trees.some(([x,z])=>x===-135&&z===121))
})

test('all seven four-sided caps, lateral vents and exhaust lips survive the distance switch',()=>{
  for(const {down} of [near,far]){
    for(let i=-3;i<=3;i++){
      const x=-38.602+i*8.098
      close(down(x,-37.13),40.784,.06)
      for(const sign of [-1,1]){
        close(down(x+sign*2.13,-37.13),40.239,.035)
        close(down(x,-37.13+sign*4),40.094,.035)
        close(down(x+sign*4.048,-37.13),39.747,.035)
      }
    }
    for(const v of [-18,-56.26])close(down(-41,v),37.1,.085)
    for(const v of [-6.31,-67.94])close(down(-45,v),36.15)
    for(const v of [-11,-63])close(down(-47,v),35.762,.044)
    close(down(-75.062,-30.6),36.93,.03)
    close(down(-75.2,-30.6),down===near.down?37.289:36.93,.03)
    // A separate plenum falls towards the rear edge. Both ends of
    // the perimeter return sit higher than its stretch along the court.
    close(down(-32,-52.82),38.47,.04)
    close(down(-32,-51.27),38.87,.04)
    close(down(-68.59,-37.22),38.13,.05)
    close(down(-8.53,-37.22),38.32,.05)
    close(down(-25.4,-21.65),37.5,.055)
    close(down(-17.29,-48.12),38.94,.08)
    for(const u of [-54.327,-38.241,-22.155]){
      close(down(u+.937,-47.89),43.91,.05)
      const opening=down(u,-47.89)
      assert.ok(opening>42.6&&opening<42.86)
    }
  }
})

test('five lights per bay sit behind the projected and rounded precast openings',()=>{
  // Sample the major elevations and each single return independently.
  const {ray}=near
  for(const sign of [-1,1]){
    const u=-38.602+sign*36.441
    for(let k=0;k<4;k++){
      const y=20.79+4.129*k
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
        const v=-37.13+7.925*i+j*1.4022
        const pane=ray([u+sign*3,y,v],[u,y,v])
        assert.equal(pane?.finish,GLASS)
        close(pane.distance,2.751)
      }
      for(const d of [-1,1])for(let j=-2;j<=2;j++){
        const x=-38.602+sign*32.392+j*1.437
        const v=-37.13+d*19.8125
        assert.equal(ray([x,y,v+3*d],[x,y,v])?.finish,GLASS)
      }
    }
  }
  const front=(v,y)=>ray([-78,y,v],[-74,y,v])
  const jamb=front(-36.5,20.79),pane=front(-37.13,20.79)
  close(pane.distance-jamb.distance,.735)
  assert.ok(front(-37.13,22.48).distance<front(-37.13,23.02).distance)
  assert.ok(front(-36.67,21.365).distance<front(-37.13,21.365).distance)
  // A one-sided ray must see the soffit from inside the reveal.
  const head=ray([-75.793,21,-37.13],[-75.793,21.9,-37.13])
  close(head?.point.y,21.399)
  assert.ok(head.face.normal.y<-.99)
})

test('the shaded court wraps the corner pier and steps back behind rooms 190 and 192',()=>{
  for(const [u,v] of [[-73.65,-51.5],[-65.84,-14.5],[-63.47,-13.5],[-56,-15],
      [-39.06,-15.8],[-31.22,-7.93],[-16.21,-59.12]]){
    const p=xy(u,v)
    assert.ok(world.free(...p,.33),[u,v]+' obstructed')
    close(world.deck(...p),14.65,.016)
  }
  for(const [u,v] of [[-64.59,-13.07],[-38.47,-18.27],[-31.22,-10.93],[-21.37,-7.38],[-75.04,-25.24]])
    assert.equal(world.obstacle(...xy(u,v))?.building.c,'400')
  const {ray,both}=near
  for(const [a,b] of [[[-73.52,16.49,-55.81],[-73.52,16.49,-14.64]],
      [[-66.62,16.52,-15.42],[-37.47,16.52,-15.42]],
      [[-37.93,16.29,-3.85],[-37.93,16.29,-16.38]]])
    assert.equal(ray(a,b,both),undefined)
  const door=ray([-38.07,16.14,-4],[-38.07,16.14,-18])
  assert.equal(door.finish,GLASS)
  close(door.distance,13.284)
  const service=ray([-14,11.51,-10.36],[-18,11.51,-10.36])
  assert.equal(service?.finish,ALUMINUM)
  close(service.distance,3.67,.025)
})

test('the 30 steel and 9 tiled treads coincide with the walkable surface',()=>{
  const foot=10.1-(15.6-5.622)*.28/27.9
  for(const [a,b,y,h,n] of [
    [[-5.622,-11.971],[-10.57,-11.971],foot,12.826,18],
    [[-11.385,-12.861],[-11.385,-15.924],12.826,14.65,12],
    [[-79.182,-53.982],[-76.155,-53.982],13.267,14.65,9]
  ]){
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
      const actual=y+(h-y)*(i+1)/n
      close(world.deck(...xy(u,v)),actual)
      close(near.down(u,v,actual+.12),actual)
      close(far.down(u,v,actual+.12),actual)
    }
  }
  for(const [u,v,y] of [[-10.67,-11.18,10.1],[-7.27,-11.08,11.2],[-10.57,-14.97,14.1],
    [-4.1,-13.58,14.65],[-78,-53.15,13.8]])assert.ok(world.blockedAt(...xy(u,v),y,.24))
})

test('a click to either floor follows both flights, including the change of direction',()=>{
  const lo=point(-4.18,-11.95),hi=point(-10.47,-18.68,14.65)
  for(const [a,b] of [[lo,hi],[hi,lo]]){
    const m=new Motion(world),nav=new WalkTo(walk,new Scene())
    m.walkway=walk
    m.immersive=true
    m.lookAt(a,b)
    assert.ok(nav.start(m,b))
    let count=0
    for(let i=0;i<840&&nav.active;i++){
      const keys=still(),h=m.y
      assert.notEqual(nav.steer(m,keys,1/60,false),'stalled')
      m.step(keys,1/60)
      if(Math.abs(m.y-h)>.07)count++
      assert.ok(Math.abs(m.y-h)<.174)
    }
    assert.equal(count,30)
    assert.equal(nav.active,false)
    close(m.y,b.y,.01)
    assert.ok(Math.hypot(m.x-b.x,m.z-b.z)<.18)
  }
})

test('walking below the elbow and park gallery stays on the lower level in both directions',()=>{
  for(const [u,v,w] of [[-11.385,-8.75,-18.31],[-3.72,-17.7,-53.4]]){
    for(const [a,b] of [[v,w],[w,v]]){
      let y=10.03
      for(let i=0;i<=130;i++){
        const p=xy(u,a+(b-a)*i/130)
        const h=world.deck(...p,y)
        assert.ok(Math.abs(y-h)<.27&&h<10.43)
        assert.ok(world.free(...p,.28)&&!world.blockedAt(...p,h,.26))
        y=h
      }
      for(const h of [10.86,11.72,12.08])
        assert.equal(near.ray([u,h,a],[u,h,b],near.both),undefined)
    }
  }
  const p=xy(-11.385,-11.971)
  close(world.deck(...p),12.826)
  close(world.deck(...p,10.06),10.058,.01)
  close(world.deck(...p,undefined,11),10.058,.01)
})

test('the brick run, west arcade and rack approach are flush and leave the portal open',async()=>{
  const [{rowlandEntry},{stands,mall,arcade},{shrubs},{Hedges}]=await modules(
    'world/rowlandEntry','world/rowlandPlan','world/gardenSites','world/hedges')
  const g=new Batch()
  rowlandEntry(g)
  const m=g.mesh(new MeshBasicMaterial())
  for(const [u,v,y] of [[-73,-11,14.666],[-53,-9,14.666],[-70,1,14.661],[-41,3,14.661]]){
    const ray=new Raycaster(xyz(u,15.59,v),new Vector3(0,-1,0))
    close(ray.intersectObject(m)[0]?.point.y,y)
    close(world.deck(...xy(u,v)),arcade)
  }
  for(const stand of stands){
    const p=xy(stand.u,stand.v)
    assert.ok(world.blockedAt(...p,stand.y,.1))
    close(world.surface(...p),stand.y,.033)
  }
  for(let v=-11.38;v<=3.081;v+=.198){
    const p=xy(mall.edge-.03,v)
    close(world.deck(...p),world.surface(...p),.045)
    assert.ok(!world.blockedAt(...p,arcade,.18))
  }
  const h=new Hedges(world,{})
  h.update(xyz(-53,16.38,-2),4)
  assert.equal(h.group.children.slice(3).reduce((n,m)=>n+m.count,0),2*shrubs.length)
  for(const m of h.group.children){
    assert.ok(m.count<=m.instanceMatrix.count)
    assert.ok(m.geometry.getAttribute('normal').array.every(Number.isFinite))
  }
})

test('all four arcade downlights attach to a soffit, including the recessed return',()=>{
  for(const [u,v] of [[-62.906,-15.331],[-57.443,-11.157],[-49.36,-11.157],[-41.081,-11.157]]){
    const soffit=far.ray([u,17.8,v],[u,19,v],far.both)
    close(soffit?.point.y,18.047,.024)
  }
  assert.equal(near.ray([-62.906,17.9,-10],[-62.906,17.9,-12.28]),undefined)
})
