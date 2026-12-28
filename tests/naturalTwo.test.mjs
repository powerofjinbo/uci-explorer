import assert from 'node:assert/strict'
import {test} from 'node:test'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [site,p,mesh,craft,{naturalSciences},{Campus}]=await modules(
  'world/surveySites','world/naturalPlan','world/mesh','world/craft','world/naturalSciences','world/campus')
const near=new mesh.Batch(),film=new mesh.Batch(),far=new mesh.Batch()
const names=new craft.Inscriptions()
naturalSciences(near,names,film)
naturalSciences(far)
const material=new MeshBasicMaterial(),room=near.mesh(material),glass=film.mesh(material)
const world=createCampus(Campus),grid=site.naturalGrid
const portal=p.doorAngle
const close=(x,y,eps=.002)=>assert.ok(Math.abs(x-y)<eps,'got '+x+' expected '+y)
const plan=(q)=>site.plan(grid,...q)
const radial=(d,t)=>plan(p.polar(d,t))
function cast(m,at,y,dir){
  const [x,z]=at
  return new Raycaster(new Vector3(x,y,z),new Vector3(...dir).normalize())
    .intersectObject(m,false)[0]
}
const down=(d,t,y,m=room)=>cast(m,radial(d,t),y,[0,-1,0])?.point.y
const facing=(m,d,t,y,sign=-1)=>{
  const a=grid.angle+t*Math.PI/180
  return cast(m,radial(d,t),y,[sign*Math.cos(a),0,sign*Math.sin(a)])
}
const finish=h=>h.object.geometry.attributes.finish.getX(h.face.a)

test('the lobby follows the glass radius and module at the site and both ceiling plans',()=>{
  for(const r of [9.7755,9.7798,9.7834])close(p.drum,r,.005)
  close(p.moduleAngle,5.265)
  close(portal,-20.855)
  close(p.landingR,6.277)
  const [a,b]=p.entryPanes.map(i=>p.lobbyGlass[i])
  close(Math.hypot(a[0]-b[0],a[1]-b[1]),1.795,.002)
  assert.ok(names.items.find(w=>w.text==='NATURAL SCIENCES II'))
})

test('an open pair of entrance doors leads into the double-height lobby from Ring Road',()=>{
  for(const q of [-1.9,0,1.9]){
    const t=portal+q
    for(const d of [11.02,10.4,9.77,9.43,8.91,7.14,6.83]){
      assert.ok(!world.obstacle(...radial(d,t),.24))
    }
    for(const m of [room,glass])
      assert.ok((facing(m,11,t,p.ground+1)?.distance??Infinity)>2.86,'door blocked '+t)
    close(down(7.87,t,p.second+.54),p.ground,.005)
    close(down(5.86,t,p.second+.54),p.second,.005)
    close(down(7.87,t,p.third+.54),p.third,.005)
  }
  close(down(7.918,-50,p.second+.54),p.second,.005)
  close(down(7.918,-50,p.second-.66),p.ground,.005)
})

test('vision lights, lobby guard and awning read from either side',()=>{
  for(const y of [13.47,17.9,22.62,27.29]){
    const t=-9.03
    const a=facing(glass,10.2,t,y),b=facing(glass,9.09,t,y,1)
    close(a.distance+b.distance,1.11,.0001)
    assert.equal(finish(a),y<16?mesh.GLASS:mesh.COATED_GLASS)
    close(10.2-a.distance,p.drum,.026)
    assert.ok(a.face.normal.dot(b.face.normal)<-.999)
  }
  const guard=facing(glass,5.81,-14.7,p.second+.613,1)
  assert.equal(finish(guard),mesh.RAIL_GLASS)
  close(guard.distance+5.81,p.landingR,.012)
  const x=radial(12.513,-12.43)
  const top=cast(glass,x,17.2,[0,-1,0]),bottom=cast(glass,x,13.2,[0,1,0])
  close(top.point.y,16.405,.018)
  close(top.point.y,bottom.point.y)
  assert.ok(top.face.normal.dot(bottom.face.normal)<-.999)
})

test('the glazed and solid meshes have finite normals and no zero-area faces',()=>{
  for(const batch of [near,film,far]){
    const idx=batch.idx,xyz=batch.pos,n=batch.normals
    assert.ok(xyz.length&&xyz.every(Number.isFinite))
    for(let i=0;i<n.length;i+=3)
      assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.992)
    const a=new Vector3(),b=new Vector3(),c=new Vector3()
    for(let i=0;i<idx.length;i+=3){
      a.fromArray(xyz,3*idx[i])
      b.fromArray(xyz,3*idx[i+1]).sub(a)
      c.fromArray(xyz,3*idx[i+2]).sub(a)
      assert.ok(b.cross(c).lengthSq()>1e-16,'degenerate triangle '+i/3)
    }
  }
})
