import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, FrontSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{icsTwo},hall,site,letters]=await modules(
  'world/surveySites','world/mesh','world/craft','world/icsTwo','world/icsTwoPlan',
  'world/icsTwoSite','world/icsTwoLetters')
const {icsTwoGrid:grid,plan}=sites
const {eastWing,westWing,wings}=hall
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
icsTwo(solid,new Inscriptions(),film)
icsTwo(distant)
// One-sided surfaces catch panels whose corners run the wrong way.
const single=new MeshBasicMaterial({side:FrontSide}),both=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(single),far=distant.mesh(single),panes=film.mesh(single)
const nearAll=solid.mesh(both)
function close(a,b,tolerance=.006,label=''){
  assert.ok(Math.abs(a-b)<tolerance,label+' '+a+' differs from '+b)
}
const inWing=w=>([a,b])=>plan(grid,...hall.common(w,[a,b]))
const inCourt=([p,d])=>plan(grid,...hall.ringPoint(p,d))
function ray(at,from,y,to,h,model=near){
  const [x,z]=at(from),[a,b]=at(to)
  const start=new Vector3(x,y,z),end=new Vector3(a,h,b)
  return new Raycaster(start,end.sub(start).normalize()).intersectObject(model,false)[0]
}
function down(at,p,top=40,model=near){
  const [x,z]=at(p)
  const hit=new Raycaster(new Vector3(x,top,z),new Vector3(0,-1,0)).intersectObject(model,false)[0]
  assert.ok(hit,'nothing below '+p)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const contains=(path,[x,y])=>path.reduce((s,[a,b],i)=>{
  const [c,d]=path[(i+1)%path.length]
  return (b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a?!s:s
},false)

test('two wings keep separate roofs, both falling to the north in near and far meshes',()=>{
  for(const w of wings)for(const model of [near,far]){
    const at=inWing(w),a=w.screen+w.sign*9.3
    for(const b of [w.north+1.2,hall.middle(w),w.south-1.2])close(down(at,[a,b],40,model),hall.roofAt(w,b),.012,w.id)
    assert.ok(hall.roofAt(w,w.south)-hall.roofAt(w,w.north)>.15)
    const inner=(w.end+w.screen)/2
    close(down(at,[inner,w.deep-3],40,model),hall.terraceAt(w,w.deep-3),.012,w.id+' plant deck')
    close(down(at,[a,w.north+.15],40,model),hall.coping,.01)
    close(down(at,[inner,w.deep-.15],40,model),hall.screenTop,.01)
  }
})
test('a gate in each plant screen reaches the long roof',()=>{
  for(const w of wings)for(const model of [near,far]){
    const at=inWing(w),b=(w.gate[0]+w.gate[1])/2
    assert.ok(down(at,[w.screen,b],40,model)<15)
    close(down(at,[w.screen,w.gate[0]-1],40,model),hall.screenTop,.01)
    assert.ok(w.gate[1]-w.gate[0]>2.5)
  }
})
test('windows are real openings with rooms nearby and tinted panes in the distance',()=>{
  for(const w of wings)for(const [face,out] of [[w.north,-1],[w.south,1]])for(const i of [0,2,w.bays-1]){
    const at=inWing(w),a=hall.bay(w,i)+.12,y=12.77
    const from=[a,face+out*3],to=[a,face]
    const pane=ray(at,from,y,to,y,panes)
    close(pane.distance,3+hall.glassBack,.004)
    assert.equal(finish(pane),mesh.SMOKED_GLASS)
    const room=ray(at,from,y,to,y)
    assert.ok(room.distance>3+hall.glassBack+.05,'solid surface in front of the glass')
    const flat=ray(at,from,y,to,y,far)
    close(flat.distance,3+hall.glassBack,.004)
    assert.equal(finish(flat),mesh.GLASS)
    for(const model of [near,far]){
      const pier=a+w.sign*hall.pitch/2-.12*w.sign
      const wall=ray(at,[pier,face+out*3],y,[pier,face],y,model)
      close(wall.distance,3,.004)
      assert.equal(finish(wall),mesh.PLINTH_BLOCK)
    }
  }
})
test('rows of six and fourteen windows share one grid of eight blocks',()=>{
  close(hall.pitch,8*.4064,1e-6)
  assert.deepEqual(wings.map(w=>w.bays),[14,6])
  for(const w of wings){
    const last=hall.bay(w,w.bays-1)+w.sign*hall.glassWidth/2
    assert.ok(w.sign*(w.far-last)>.5,'the last window crosses the corner')
    const first=hall.bay(w,0)-w.sign*hall.glassWidth/2
    assert.ok(w.sign*(first-w.screen)>.3)
  }
  assert.ok(hall.head-hall.sill>1.6&&hall.head<hall.bands[1][0]&&hall.sill>hall.bands[0][1])
})
test('the lower storey is an open arcade with six hooded doors and slim piers',()=>{
  for(const w of wings)for(const model of [near,far]){
    const at=inWing(w)
    for(let i=0;i<w.bays;i++){
      const a=hall.bay(w,i)+.95,hit=ray(at,[a,w.north-3],9.1,[a,w.north],9.1,model)
      const door=w.doors.includes(i)
      close(hit.distance,3+(door?.2:hall.arcadeDepth),.006,w.id+i)
    }
    const pier=hall.bay(w,2)+w.sign*hall.pitch/2
    close(ray(at,[pier,w.north-3],8.5,[pier,w.north],8.5,model).distance,3,.004)
    close(down(at,[hall.bay(w,2),w.north+1.2],9,model),hall.lowFloor,.004)
    const [x,z]=at([hall.bay(w,2)+.6,w.north+1.2])
    const up=new Raycaster(new Vector3(x,8,z),new Vector3(0,1,0)).intersectObject(model,false)[0]
    close(up.point.y,hall.soffit,.01)
    // The covered walk leaves at both ends of the wing.
    const end=w.far+w.sign*2,b=w.north+1.4
    const clear=ray(at,[end,b],8.6,[w.far,b],8.6,model)
    assert.ok(!clear||clear.distance>3,'the end of the arcade is closed')
  }
})
test('the octagon stays open to the sky while two small roofs reach the wings',()=>{
  for(const model of [near,far]){
    for(const p of [[0,0],[2.4,-.9],[-3,1.3],[0,3.8]])close(down(inCourt,p,40,model),hall.courtLevel(p[1]),.015)
    for(let i=0;i<8;i++){
      const t=Math.PI*(i+1)/4,r=hall.ring.apothem+.2
      close(down(inCourt,[r*Math.cos(t),r*Math.sin(t)],40,model),hall.ring.top,.02,'beam '+i)
    }
    for(const w of wings)close(down(inWing(w),[w.end-w.sign*.9,hall.middle(w)+1.9],40,model),hall.link.roof,.01)
    // Nothing spans the passage between the wings. Its ground is terrain.
    for(const p of [[2.2,-7.5],[-2.4,-9],[0,-12]]){
      const [x,z]=inCourt(p)
      assert.equal(new Raycaster(new Vector3(x,40,z),new Vector3(0,-1,0)).intersectObject(model,false).length,0)
    }
  }
})
test('the central stair climbs in equal steps to the level of both end doors',()=>{
  const {lower,upper,landing}=hall.stair
  for(const model of [near,far]){
    let last=0
    for(let d=lower[0]+.05;d<upper[1]+.5;d+=.05){
      const y=down(inCourt,[.31,d],13.5,model)
      assert.ok(y>=last-.02&&y-Math.max(last,hall.lowFloor)<.17,'step of '+(y-last)+' at '+d)
      last=y
    }
    close(down(inCourt,[.3,(lower[1]+upper[0])/2],13.5,model),landing)
    for(const w of wings){
      const b=hall.middle(w),y=down(inWing(w),[w.end-w.sign*.6,b+.3],13,model)
      assert.ok(Math.abs(y-hall.highFloor)<.03,'threshold '+(y-hall.highFloor))
    }
  }
})
test('landing and deck of the west stair are slabs with open ground below',()=>{
  const at=inWing(westWing),e=hall.endStair
  for(const model of [near,far]){
    close(down(at,[-41.2,16.6],13,model),e.landing)
    close(down(at,[-39.4,12.6],13,model),hall.highFloor)
    close(down(at,[-39.4,16.6],e.landing-.5,model),hall.lowFloor)
    close(down(at,[-39.4,12.6],hall.highFloor-.5,model),hall.lowFloor)
    close(down(at,[(e.wall[0]+e.wall[1])/2,13],14,model),e.wallTop+.06,.01)
  }
})
test('the light well can be seen through its grating',()=>{
  const at=inWing(eastWing),{a,slot,floor,top,ledge}=hall.areaway
  const b=(eastWing.south+slot)/2+.1
  const levels=Array.from({length:60},(_,i)=>down(at,[a+1.7+i*.031,b],11.6))
  assert.ok(levels.filter(y=>Math.abs(y-floor)<.01).length>30)
  assert.ok(levels.some(y=>y>top-.05))
  const step=Array.from({length:20},(_,i)=>down(at,[ledge[0]+.2+i*.03,(slot+ledge[2])/2+.1],11.6))
  assert.ok(step.some(y=>Math.abs(y-ledge[3])<.01))
})
test('collision leaves the arcades, the court and the passage clear',()=>{
  const survey=sites.surveys['304'],rings=survey.groundWalls
  assert.equal(survey.axis,grid)
  assert.ok(survey.top>=hall.screenTop&&survey.top<hall.screenTop+.03)
  assert.equal(survey.holes.length,1)
  const hit=p=>rings.some(r=>contains(r,p))
  for(const w of wings){
    const clear=hall.bay(w,2)+w.sign*.4
    assert.ok(!hit(hall.common(w,[clear,w.north+1.4])),'arcade')
    assert.ok(hit(hall.common(w,[clear,hall.middle(w)])),'wing')
    assert.ok(!hit(hall.common(w,[w.end-w.sign*.7,hall.middle(w)])),'door landing')
  }
  for(const p of [[0,0],[0,-3],[0,-7.6],[0,-12],[0,8]])assert.ok(!hit(hall.ringPoint(...p)),'court '+p)
  assert.ok(contains(survey.holes[0],hall.ringPoint(0,0)))
})
test('site functions return the modelled treads and only lower the terrain',()=>{
  const spots=[
    ...[[0,0],[2.9,2.2],[0,-5.7],[.4,-8.13],[.4,-3.02]].map(inCourt),
    ...[[-39.4,12.6],[-41.2,16.6],[-41.1,13.17]].map(inWing(westWing)),
    ...wings.map(w=>inWing(w)([hall.bay(w,2),w.north+1.4])),
  ]
  for(const p of spots){
    const y=site.icsTwoDeck(...p)
    assert.ok(y!==undefined,'no level at '+p)
    close(down(q=>q,p,y+1.2),y,.012,'level at '+p)
    assert.ok(site.icsTwoSubstrate(...p,20)<y-.08)
  }
  for(let x=40;x<152;x+=3.7)for(let z=185;z<249;z+=2.9){
    assert.ok(site.icsTwoSubstrate(x,z,2)<=2)
    if(!site.nearIcsTwo(x,z))assert.equal(site.icsTwoSubstrate(x,z,9),9)
  }
  const lawn=inWing(eastWing)([34,16])
  assert.equal(site.icsTwoDeck(...lawn),undefined)
  assert.equal(site.icsTwoSubstrate(...lawn,11.4),11.4)
})
test('raised letters stand on the blank south face of the east block, in the near mesh only',()=>{
  const at=inWing(eastWing),w=eastWing,width=w.screen+.18-w.end
  assert.equal(letters.nameRows.join(' '),'INFORMATION AND COMPUTER SCIENCE II')
  const row=letters.nameLength('II')*.003,x=w.end+(width-row)/2+.02,y=12.5
  const letter=ray(at,[x,w.deep+2],y,[x,w.deep],y),wall=ray(at,[x,w.deep+2],y,[x,w.deep],y,far)
  close(letter.distance,2-.053,.003)
  assert.equal(finish(letter),mesh.ALUMINUM)
  close(wall.distance,2,.003)
  for(const r of letters.nameRows)assert.ok(letters.nameLength(r)*.003<width-.3,r+' is wider than the wall')
})
test('both meshes are finite and the distant model is much lighter',()=>{
  const n=near.geometry.index.count/3,f=far.geometry.index.count/3
  assert.ok(n<45000&&f<n/4,'near '+n+', far '+f)
  for(const m of [near,far,panes])for(const key of ['position','normal','color'])
    assert.ok(m.geometry.getAttribute(key).array.every(Number.isFinite),key)
  const box=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox}
  close(box(near).max.y,box(far).max.y,.12)
  assert.ok(box(near).min.y>2.5)
  assert.ok(nearAll.geometry.index.count===near.geometry.index.count)
})
