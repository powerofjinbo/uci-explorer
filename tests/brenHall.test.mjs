import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,BufferAttribute,BufferGeometry,DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Sphere,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,{brenHall},p,mesh,{Inscriptions}]=await modules('world/surveySites','world/brenHall',
  'world/brenHallPlan','world/mesh','world/craft')
const grid=sites.brenGrid
const point=(u,y,v)=>{
  const [x,z]=sites.plan(grid,u,v)
  return new Vector3(x,y,z)
}
// Both faces are tested, so that a gap in the shell shows as a back face.
// Parts are modelled one after another, so short runs of triangles have small
// boxes and each ray can skip nearly all of them.
function caster(batch){
  const model=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
  const {index,attributes}=model.geometry,parts=[],q=new Vector3()
  for(let i=0;i<index.count;i+=360){
    const g=new BufferGeometry(),run=index.array.slice(i,i+360),box=new Box3()
    for(const k of run)box.expandByPoint(q.fromBufferAttribute(attributes.position,k))
    g.setAttribute('position',attributes.position)
    g.setIndex(new BufferAttribute(run,1))
    g.boundingBox=box
    g.boundingSphere=box.getBoundingSphere(new Sphere())
    parts.push(new Mesh(g,model.material))
  }
  return (start,aim)=>{
    const a=point(...start),d=point(...aim).sub(a).normalize()
    const hit=new Raycaster(a,d).intersectObjects(parts,false)[0]
    if(!hit)return
    const [u,v]=sites.metric(grid,hit.point.x,hit.point.z)
    return {u,v,y:hit.point.y,far:hit.distance,outside:hit.face.normal.dot(d)<0,
      finish:attributes.finish.getX(hit.face.a)}
  }
}
const batches={near:new mesh.Batch(),film:new mesh.Batch(),far:new mesh.Batch()}
const text=new Inscriptions()
brenHall(batches.near,text,batches.film)
brenHall(batches.far)
const near=caster(batches.near),far=caster(batches.far),film=caster(batches.film)
const levels=[['near',near],['far',far]]
const close=(actual,value,eps,note='')=>
  assert.ok(Math.abs(actual-value)<=eps,`${note} ${actual} is not ${value} within ${eps}`)

// Wall coordinates: distance along edge i, and distance in front of it.
const edges=p.facade.slice(0,-1).map(([x,z],i)=>{
  const [a,b]=p.facade[i+1],length=Math.hypot(a-x,b-z),c=(a-x)/length,s=(b-z)/length
  const at=(t,y,d)=>[x+t*c-d*s,y,z+t*s+d*c]
  const probe=(cast,t,y,from=2.4)=>{
    const h=cast(at(t,y,from),at(t,y,0))
    return h&&{...h,front:from-h.far}
  }
  return {length,at,probe}
})

test('314 has sound geometry and a restrained distant version',()=>{
  for(const g of Object.values(batches)){
    assert.ok(g.pos.every(Number.isFinite))
    const n=g.normals
    for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99)
  }
  assert.ok(batches.near.idx.length/3<56000)
  assert.ok(batches.far.idx.length/3<8200)
  assert.ok(batches.far.idx.length<.16*batches.near.idx.length)
})

test('five equal storeys stand on a taller one, and every half landing lies between them',()=>{
  const {floors,storey,northLandings,eastLandings}=p
  close(floors[1]-floors[0],4.949,.002)
  for(let j=1;j<5;j++)close(floors[j+1]-floors[j],storey,1e-6)
  for(const list of [northLandings,eastLandings])list.forEach((y,j)=>
    assert.ok(y>floors[j]+1.3&&y<floors[j+1]-1.4,'landing '+y))
  const [cornerU,cornerV]=p.facade[1],[eastU,eastV]=p.facade[8]
  for(const [name,cast] of levels){
    for(const y of northLandings)close(cast([cornerU-2.6,y+.8,cornerV+1.1],[cornerU-2.6,y,cornerV+1.1]).y,y,.002,name)
    for(const y of eastLandings)close(cast([eastU-2.6,y+.8,eastV+1.1],[eastU-2.6,y,eastV+1.1]).y,y,.002,name)
  }
})

test('paired windows, sills and masonry keep their measured places in both versions',()=>{
  const rows=[[1,18.6],[2,22.6],[3,26.6],[4,30.6]]
  for(const [name,cast] of levels)for(const [i,{bays}] of p.sides.entries())for(const u of bays)for(const [j,y] of rows){
    const note=`${name} wall ${i} bay ${u} floor ${j}`
    const glass=edges[i].probe(cast,u+.7,y)
    assert.equal(glass.finish,mesh.GLASS,note)
    close(glass.front,name==='near'?-.16:-.09,.002,note)
    // Masonry returns just outside both jambs.
    for(const side of [-1,1]){
      const wall=edges[i].probe(cast,u+side*(p.halfBay+.17),y)
      assert.ok(wall.front>-.05&&wall.front<.03,note+' jamb '+wall.front)
    }
    const sill=j===2?p.sillThree:j===4?p.sillFive:0
    if(sill)close(edges[i].probe(cast,u,sill-.05).front,.1,.002,note+' sill')
  }
})

test('near frames, bands and spandrels project by separate depths',()=>{
  const {probe}=edges[8],u=p.sides[8].bays[1]
  close(probe(near,u,22.6).front,-.075,.002,'central mullion')
  close(probe(near,u-p.halfBay+.03,22.6).front,-.04,.002,'jamb frame')
  close(probe(near,u+.6,24.6).front,-.06,.002,'metal spandrel')
  close(probe(near,10.9,p.floors[2]-.3).front,.06,.002,'fascia')
  close(probe(near,10.9,p.floors[2]-.01).front,.1,.002,'drip course')
  for(const [name,cast] of levels)close(probe(cast,10.9,17.45).front,name==='near'?.017:.02,.002,'soldier course')
})

test('the corner stairs open through the walls in both versions',()=>{
  const heights={1:17.6,2:23.65,3:27.65,4:30.5}
  for(const [name,cast] of levels)for(const i of [0,1,7,8]){
    const {slot}=p.sides[i]
    for(const j of slot.floors){
      const hit=edges[i].probe(cast,(slot.from+slot.to)/2,heights[j])
      assert.ok(hit.front<-.6,`${name} wall ${i} floor ${j} is closed at ${hit.front}`)
      assert.ok(hit.outside,`${name} wall ${i} floor ${j} shows a back face`)
    }
  }
  // The last flight comes up through the terrace. Elsewhere the deck is whole.
  const {west,east,north,south}=p.stairwell
  for(const [name,cast] of levels){
    assert.ok(cast([(west+east)/2,33.1,north+1.2],[(west+east)/2,30,north+1.2]).y<p.terraceY-.3,name)
    for(const [u,v] of [[0,-22],[west-1,(north+south)/2],[4.7,south+2]])
      close(cast([u,33.1,v],[u,30,v]).y,p.terraceY,.002,name)
  }
})

test('the glazed stair has clear film, a white column and flights behind it',()=>{
  const {stairEast,stairNorth,stairTop,courtFace,wingFace}=p,y=24.88
  const front=film([8.2,y,-9],[8.2,y,0]),side=film([15,y,-2.2],[0,y,-2.2])
  close(front.v,stairNorth,.002)
  close(side.u,stairEast,.002)
  close(stairEast-wingFace,4.63,.05)
  close(courtFace-stairNorth,4.48,.05)
  close(near([10.08,y,-9],[10.08,y,0]).v,-3.77,.002,'column')
  // From eye level on the walk the panes show treads and soffits, not a
  // backdrop: hits must lie inside the shaft, clear of glass and back wall.
  let inside=0
  for(let j=0;j<80;j++){
    const h=near([12,13.1,-13],[7+j%8*.35,14.2+Math.floor(j/8)*1.9,-2.2])
    if(h.v>stairNorth+.3&&h.v<courtFace-.05&&h.u>wingFace+.1&&h.u<stairEast-.6)inside++
  }
  assert.ok(inside>35,inside+' of 80 rays meet the stair')
  // Clear leaves stand between metal stiles below the head.
  const x=(p.northMullions[1]+p.northMullions[2])/2+.45
  assert.ok(near([x,13.1,-9],[x,13.1,0]).v>stairNorth+.5)
  close(film([x,13.1,-9],[x,13.1,0]).v,stairNorth-.03,.002,'door glass')
  assert.ok(near([x,p.doorHead-.05,-9],[x,p.doorHead-.05,0]).v<stairNorth-.05)
  // The distant shaft keeps its size and its top.
  close(far([8.2,y,-9],[8.2,y,0]).v,stairNorth,.002)
  close(far([15,y,-2.2],[0,y,-2.2]).u,stairEast,.002)
  for(const [name,cast] of levels){
    close(cast([8.2,stairTop-.4,-4.6],[8.2,45,-4.6]).y,stairTop,.002,name+' soffit')
  }
})

test('eaves meet in every corner, including the re-entrant ones',()=>{
  const samples=[[-20.994,2.689,-1,1,36.08],[10.437,5.127,1,-1,40.08],
    [37.916,.426,1,-1,36.08],[-20.994,24.125,-1,1,36.08],[18.494,19.123,1,1,40.08],[-24.108,-29.061,-1,-1,36.06]]
  for(const [u,v,a,b,y] of samples){
    const down=(cast,d,e=d)=>cast([u+a*d,46,v+b*e],[u+a*d,0,v+b*e])
    for(const d of [.5,1.2,2])close(down(far,d).y,y,.002,`far corner ${u},${v}`)
    let blades=0
    for(let j=0;j<24;j++){
      const h=down(near,.3+j*.08,.5+j*.07)
      if(h&&Math.abs(h.y-y)<.1)blades++
    }
    assert.ok(blades>12,`near corner ${u},${v}: ${blades} of 24`)
  }
  // Blades let light through, and stop at the measured reach.
  let open=0
  for(let j=0;j<40;j++)if((near([5+j*.004,46,24.6+j*.05],[5+j*.004,0,24.6+j*.05])?.y??0)<35.7)open++
  assert.ok(open>5&&open<25,open+' of 40 gaps')
  for(const [,cast] of levels)assert.equal(cast([5,46,26.9],[5,0,26.9]),undefined)
})

test('roof levels, service well and overrun agree with the scan in both versions',()=>{
  for(const [name,cast] of levels){
    const down=(u,v)=>cast([u,46,v],[u,0,v]).y
    for(const [u,v,y] of [[25,10,36.546],[-22,-8,36.546],[-10,-10,36.546],[12,12,40.537],[-6,1,40.537],
      [2,7.3,40.537],[-.3,4,36.546],[2.6,5,37.52]])close(down(u,v),y,.002,`${name} ${u},${v}`)
    close(down(6,5.2),name==='near'?41.47:41.44,.002,name+' overrun')
  }
})

test('the terrace is open above its parapet and no screen stands in the view',()=>{
  for(const [name,cast] of levels){
    const h=cast([-8.6,35.2,-32],[-8.6,35.2,0])
    close(h.v,-17.268,.12,name)
    close(cast([-8.6,33.25,-32],[-8.6,33.25,0]).v,-29.19,.02,name+' coping')
  }
})

test('awnings shade the three court-side walls only and let daylight pass',()=>{
  for(const [i,count] of [[0,3],[1,3],[8,3]])for(const u of p.sides[i].bays.slice(0,count)){
    const at=d=>[edges[i].at(u+.13,17.2,d),edges[i].at(u+.13,9,d)]
    close(far(...at(.9)).y,p.awningTop,.002)
    let blades=0
    for(let j=0;j<30;j++){
      const h=near(...at(.2+j*.045))
      if(h&&h.y>15.5)blades++
    }
    assert.ok(blades>12&&blades<29,`wall ${i} bay ${u}: ${blades} of 30`)
    close(near(...at(p.awningReach-.03)).y,p.awningTop,.002)
    for(const cast of [near,far])assert.ok((cast(...at(p.awningReach+.15))?.y??0)<13)
  }
  for(const i of [2,4,5,6])for(const u of p.sides[i].bays)for(const cast of [near,far])
    assert.ok((cast(edges[i].at(u,17.2,.9),edges[i].at(u,9,.9))?.y??0)<13)
})

test('the arcade is a clear covered walk with closed ends',()=>{
  for(const [name,cast] of levels){
    const north=cast([3.8,12.6,-10],[3.8,12.6,-40]),south=cast([3.8,12.6,-10],[3.8,12.6,5])
    // The walk ends at the escape stair, whose flights it must not cut.
    close(north.v,p.facade[1][1]+p.stairDepth+.12,.002,name)
    close(south.v,-4.13,.02,name)
    assert.ok(north.outside&&south.outside)
    close(cast([5,12.9,-13.7],[0,12.9,-13.7]).u,p.wingFace-3.1,.1,name)
  }
  // Fittings by the entrance: door leaf, wall light and dedication plaque.
  const side=edges[0].probe
  close(side(near,3.75,13.95).front,-3.1+.17,.002,'wall light')
  close(side(near,.9,13.1).front,.041,.002,'plaque')
})

test('the building name stands in relief on the court and the Ring Road wall',()=>{
  const face=p.courtFace,end=p.facade[1][1]
  for(const [u,v,y] of [[13.24,face,21.53],[-.25,end,18.57]]){
    const {pos,surface}=batches.near,across=[],up=[]
    for(let i=0;i<surface.length;i++)if(surface[i]===mesh.BRONZE){
      const [a,b]=sites.metric(grid,pos[3*i],pos[3*i+2])
      if(Math.abs(b-v+.062)>.002||Math.abs(a-u)>3)continue
      across.push(a)
      up.push(pos[3*i+1])
    }
    close(Math.min(...across),u-4.53/2,.02,'start of name')
    close(Math.max(...across),u+4.53/2,.02,'end of name')
    close(Math.min(...up),y,.01,'foot of name')
    close(Math.max(...up),y+.335,.01,'head of name')
    // One fine row through the letters, below their bars, counts the strokes.
    let strokes=0,last=false
    for(let j=0;j<=490;j++){
      const x=u-2.45+j*.01,raised=v-near([x,y+.1,v-1.4],[x,y+.1,v]).v>.035
      if(raised&&!last)strokes++
      last=raised
    }
    assert.ok(strokes>=22&&strokes<=32,strokes+' strokes')
    // Nothing is painted on the wall in place of the letters.
    for(const x of [-2,-1,.2,1.4])assert.ok(v-far([u+x,y+.1,v-1.4],[u+x,y+.1,v]).v<.03)
  }
  assert.equal(text.items.filter(t=>/BREN HALL/.test(JSON.stringify(t))).length,0)
})

test('no gaps show in the shell from the ground or from above',()=>{
  for(const [name,cast] of levels){
    let seen=0,holes=0
    for(let j=0;j<360;j++){
      const a=j*2.399963,r=48+j%7*4,y=j%5===4?70:13+j%4*3
      const aim=[-20+(j*7.31)%52,12.5+(j*3.77)%26,-26+(j*5.13)%46]
      const h=cast([6+r*Math.cos(a),y,-2+r*Math.sin(a)],aim)
      if(!h)continue
      seen++
      if(!h.outside)holes++
    }
    assert.ok(seen>300)
    assert.ok(holes<=2,`${name}: ${holes} back faces in ${seen} rays`)
  }
})
