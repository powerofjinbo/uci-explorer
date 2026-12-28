import test from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{productionStudio},p,{productionStudioPlant},{productionStudioTitle,productionStudioBanners},{cohenTheatre},{sign}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/productionStudio','world/productionStudioPlan','world/productionStudioRoof',
  'world/productionStudioSigns','world/cohenTheatre','world/cohenTheatrePlan')
const grid=sites.productionStudioGrid
function make(detail){
  const batch=new mesh.Batch(),film=new mesh.Batch()
  if(detail)productionStudio(batch,new Inscriptions(),film)
  else productionStudio(batch)
  return {solid:batch.mesh(new MeshBasicMaterial()),film:film.size?film.mesh(new MeshBasicMaterial()):undefined,size:batch.size}
}
const detailed=make(true),simple=make(false),near=detailed.solid,far=simple.solid
const close=(a,b,t=.004)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)
function ray(model,u,y,v,[du,dy,dv]){
  const [x,z]=sites.plan(grid,u,v),d=new Vector3(du*grid.c-dv*grid.s,dy,du*grid.s+dv*grid.c)
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
const down=(m,u,v,from=30)=>ray(m,u,from,v,[0,-1,0])?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const {west,east,north,south}=p.productionStudioHall,mid=p.productionStudioMid,red=p.productionStudioRed
const floor=p.productionStudioFloor
// A point on the street wall, s from its west corner and d outside it.
const turn=p.productionStudioTurn,street=(s,d)=>{
  const [u,v]=p.productionStudioCorner,c=Math.cos(turn),k=Math.sin(turn)
  return [u+s*c-d*k,v+s*k+d*c]
}
const into=[Math.sin(turn),0,-Math.cos(turn)]

test('723 is registered with its own frame, measured heights and four walls on the ground',()=>{
  const b={id:158053289,c:'723',rooftop:[[]]},survey=sites.registerBuilding(b)
  assert.equal(survey.axis,grid)
  assert.deepEqual(survey.groundWalls,p.productionStudioWalls)
  assert.deepEqual(b.p,sites.outlineAt(grid,p.productionStudioOutline))
  close(b.base,floor)
  close(b.h+b.base,6.77)
  for(const m of [near,far]){
    m.geometry.computeBoundingBox()
    close(m.geometry.boundingBox.max.y,survey.top)
  }
  close(Math.hypot(p.productionStudioStreetEnd[0]-p.productionStudioCorner[0],p.productionStudioStreetEnd[1]-p.productionStudioCorner[1]),p.productionStudioStreetLength)
})

test('the hall keeps its hipped field, measured crest, ledge and overhanging fascia',()=>{
  const {out,low,high}=p.productionStudioFascia,{inner,top}=p.productionStudioCrest
  for(const m of [near,far]){
    for(const [u,v] of [[-14,-3],[-9,-5.1],[0,-9],[3,-4],[12,-7],[15.5,-11.5]])close(down(m,u,v),p.productionStudioHallY(u,v))
    for(const [u,v] of [[0,south+(inner-.9)/2],[east+(inner-.9)/2,-7],[west-(inner-.9)/2,-7],[0,north-(inner-.9)/2]])close(down(m,u,v),top)
    for(const [u,v,d] of [[0,south+3,[0,0,-1]],[0,north-3,[0,0,1]],[west-3,-7,[1,0,0]],[east+3,-7,[-1,0,0]]]){
      close(ray(m,u,(low+high)/2-.03,v,d).distance,3-out)
      // The wall itself stands back below the cove.
      const wall=ray(m,u||-14,3.9,v,d)
      close(wall.distance,3)
      assert.equal(finish(wall),mesh.SANDED)
    }
    // The crown falls away towards every edge of the field.
    const crown=down(m,0,-7)
    for(const [u,v] of [[0,-2.5],[0,-11.9],[-16,-7],[16,-7]])assert.ok(crown-down(m,u,v)>.2)
  }
})

test('low, middle and red roofs keep their measured falls and parapets',()=>{
  for(const m of [near,far]){
    for(const [u,v] of [[-16,3],[-9,4],[0,6],[2,10],[8.7,3]])close(down(m,u,v),p.productionStudioLowY(u,v))
    for(const [u,v] of [[11,4],[15,6],[20.5,3]])close(down(m,u,v),p.productionStudioMidY(u,v))
    for(const u of [11,14,20])close(down(m,u,13.6),p.productionStudioRedY(u))
    close(down(m,-6,p.productionStudioStreetV(-6,.17)),p.productionStudioLowRim+.055,.03)
    close(down(m,14.2,mid.south-.17),mid.rim+.055,.03)
    close(down(m,14.2,red.south-.1),red.rim+.055)
    for(const q of [...productionStudioPlant.vents,...productionStudioPlant.condensers,productionStudioPlant.corner,productionStudioPlant.hatch])
      close(down(m,q.u+.4*q.w,q.v),q.top,.08)
  }
})

test('the street wall turns 8.7 degrees and every window is a real opening in the block',()=>{
  const q=p.productionStudioWindow,y=(q.sill+q.head)/2
  close(turn*180/Math.PI,8.734,.01)
  for(const m of [near,far]){
    for(const s of [.8,12,19.2]){
      const hit=ray(m,...(([u,v])=>[u,-3,v])(street(s,2)),into)
      assert.equal(finish(hit),mesh.PLINTH_BLOCK)
      close(hit.distance,2)
    }
  }
  const windows=[
    ...p.productionStudioStreetWindows.map(s=>[...street(s,2),into]),
    ...p.productionStudioWestWindows.map(v=>[west-2,v,[1,0,0]]),
    ...p.productionStudioRedWindows.map(u=>[u,red.south+2,[0,0,-1]]),
  ]
  assert.equal(windows.length,10)
  for(const [u,v,d] of windows){
    const plain=ray(far,u,y,v,d),glass=ray(detailed.film,u,y,v,d),room=ray(near,u,y,v,d)
    assert.equal(finish(plain),mesh.GLASS)
    close(plain.distance,2.065)
    assert.equal(finish(glass),mesh.GLASS)
    close(glass.distance,2.065)
    // Past the clear pane there is a room, not a painted panel.
    assert.ok(!room||room.distance>3)
  }
})

test('the louvre, loading doors, side door and lane entry stand back in their walls',()=>{
  const w=p.productionStudioWestDoor,e=p.productionStudioEastDoor,n=p.productionStudioSlotDoor,q=p.productionStudioEntry,o=p.productionStudioSideDoor
  const set=p.productionStudioCurtain,l=p.productionStudioLouvre
  for(const m of [near,far]){
    const doors=[
      ray(m,west-1,0,(w.a+w.b)/2,[1,0,0]),ray(m,east+1,0,(e.a+e.b)/2,[-1,0,0]),ray(m,(n.a+n.b)/2,0,mid.north-1,[0,0,1]),
    ]
    for(const hit of doors){
      assert.equal(finish(hit),mesh.ALUMINUM)
      assert.ok(hit.distance>1+set-.03&&hit.distance<=1+set+.001)
    }
    // Block stands on both sides and over the head of each opening.
    for(const v of [w.a-.15,w.b+.15])close(ray(m,west-1,1.2,v,[1,0,0]).distance,1,.02)
    close(ray(m,west-1,p.productionStudioDoorHead+.1,(w.a+w.b)/2,[1,0,0]).distance,1)
    close(ray(m,west-1,-2.7,(o.a+o.b)/2,[1,0,0]).distance,1.09)
    const leaf=ray(m,mid.east+1,-2.4,(q.a+q.b)/2+.5,[-1,0,0])
    assert.equal(finish(leaf),mesh.WOOD)
    assert.ok(leaf.distance>1.2)
    assert.ok(ray(m,west-1,(l.y+l.h)/2,(l.a+l.b)/2,[1,0,0]).distance>1.004)
  }
})

test('the slot beside the hall, the lane and the way past the column stay open',()=>{
  close(mid.north-south,2.36)
  for(const m of [near,far]){
    for(const u of [10,14,17])assert.equal(down(m,u,.6),undefined)
    // Walk in from the lane along the slot and pass beneath the canopy.
    for(const y of [floor+.4,floor+1.7]){
      close(ray(m,24,y,.6,[-1,0,0]).distance,24-mid.west)
      assert.equal(ray(m,22.5,y,30,[0,0,-1]),undefined)
    }
    assert.equal(ray(m,2.6,-2.2,13.05,[1,0,0]).distance>4,true)
    const under=ray(m,5,-2,13.1,[0,1,0])
    close(under.point.y,p.productionStudioCanopy.low)
    assert.ok(under.point.y-p.productionStudioFloor>4.8)
  }
})

test('walking obstacles follow the walls and leave the passages and door recesses free',()=>{
  const inside=(u,v)=>p.productionStudioWalls.some(ring=>{
    let odd=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j]
      if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))odd=!odd
    }
    return odd
  })
  const {a,b,depth}=p.productionStudioEntry,c=p.productionStudioColumn
  for(const [u,v] of [[0,-7],[-10,4],[15,7],[12,13.5],[c.u,c.v],[-17.3,3]])assert.ok(inside(u,v),[u,v]+' is a building')
  for(const [u,v] of [[14,.4],[20,.4],[23,5],[25,-7],[c.u,c.v+.6],[c.u,c.v-.6],[-19,-5],[-19,4],[-10,12],[0,-15],
    [mid.east-depth/2,(a+b)/2],[west+.1,-5],[19.5,mid.north+.1]])assert.ok(!inside(u,v),[u,v]+' is blocked')
})

test('the canopy is an open channel that slims in front of the red storey',()=>{
  const {web,crest,lip,low,top,slim}=p.productionStudioCanopy
  for(const m of [near,far]){
    close(down(m,4.4,crest-.05),top)
    close(down(m,4.4,lip-.05),low+.06)
    close(ray(m,4.4,(low+top)/2,15,[0,0,-1]).distance,15-web-.06)
    close(down(m,14.1,slim[1]-.02),top)
    close(down(m,14.1,slim[2]-.03),low+.06)
    // The red storey and the block behind it meet without a slit at the end
    // of the street wall.
    for(const y of [1.3,1.65,1.85,2.3])close(ray(m,mid.west-1,y,12.5,[1,0,0]).distance,1,.035)
    for(const v of [slim[0]-.05,slim[2]+.05,lip])close(down(m,14.1,v),p.productionStudioRedY(14.1))
  }
})

test('Claire Trevor lettering is continuous across the studio and theatre, with one beam in each bay',()=>{
  const b=new mesh.Batch()
  cohenTheatre(b,new Inscriptions(),new mesh.Batch())
  const theatre=b.mesh(new MeshBasicMaterial())
  const [joint,v]=sites.metric(sites.cohenTheatreGrid,...sites.plan(grid,p.productionStudioCanopy.to,13.03))
  close(joint,sign.splice,.001)
  close(v,sign.v,.01)
  // At eye level under the lettering, rays must hit only the thin web,
  // never a second red channel in front of or behind it.
  for(const u of [3,5.7,10,14.3,19.31,21.73,21.77,23.65,28.4,36]){
    const [a,c]=[near,theatre].map(m=>ray(m,u,1.78,14.6,[0,0,-1]))
    const [web,other]=u<21.75?[a,c]:[c,a]
    assert.ok(web&&web.distance>1.45&&web.distance<1.72,'no beam at '+u)
    assert.ok(!other||other.distance>1.95,'double beam at '+u)
  }
  for(const centre of [3.31,9.18,11.48,17.61]){
    let strokes=0
    for(let i=-9;i<=9;i++){
      const u=centre+i*.045
      const letter=ray(theatre,u,2.32,14.8,[0,0,-1])
      if(letter&&letter.distance<1.9)strokes++
      const behind=ray(near,u,2.32,14.8,[0,0,-1])
      assert.ok(!behind||behind.distance>2,'double letters')
    }
    assert.ok(strokes>0,'inscription missing at '+centre)
  }
})

test('raised lettering and the four banners stand at their measured places',()=>{
  const text=productionStudioTitle.map(q=>q.text)
  assert.deepEqual(text,['LEO FREEDMAN FOUNDATION','PRODUCTION STUDIO','723'])
  for(const {a,b,y,h} of productionStudioTitle){
    let raised=0,plain=0
    for(let i=0;i<60;i++){
      const [u,v]=street(a+(b-a)*(i+.5)/60,1),hit=ray(near,u,y+h*.5,v,into)
      if(hit.distance<.98)raised++
      else{
        close(hit.distance,1,.02)
        plain++
      }
    }
    assert.ok(raised>8&&plain>8,`${raised} raised, ${plain} plain`)
  }
  const {first,pitch,w,y,h}=productionStudioBanners
  for(const m of [near,far])for(let i=0;i<4;i++){
    const at=s=>ray(m,...(([u,v])=>[u,(y+h)/2,v])(street(s,1)),into).distance
    assert.ok(at(first+i*pitch)<.95)
    if(i<3)close(at(first+(i+.5)*pitch),1)
    assert.ok(at(first+i*pitch-w/2+.02)<.95)
  }
})

test('the ladder climbs from the low roof over the parapet of the middle block',()=>{
  const {a,b,top}=p.productionStudioLadder,v=(a+b)/2
  let rungs=0
  for(let y=2.4,last;y<mid.rim;y+=.01){
    const hit=ray(near,mid.west-1,y,v,[1,0,0])
    if(hit.distance<.9&&!last)rungs++
    last=hit.distance<.9
  }
  assert.ok(rungs>=9&&rungs<=12,rungs+' rungs')
  close(down(near,mid.west+.05,a),top,.06)
})

test('both meshes are finite and stay within their budgets',()=>{
  for(const m of [near,detailed.film,far]){
    for(const name of ['position','normal','color'])assert.ok(m.geometry.getAttribute(name).array.every(Number.isFinite))
    const q=m.geometry.getAttribute('normal')
    for(let i=0;i<q.count;i++)close(Math.hypot(q.getX(i),q.getY(i),q.getZ(i)),1,.02)
  }
  const count=m=>m.geometry.index.count/3
  assert.ok(count(near)>9000&&count(near)<20000,count(near)+' near triangles')
  assert.ok(count(far)<1300,count(far)+' far triangles')
  assert.ok(count(detailed.film)<=30)
})
