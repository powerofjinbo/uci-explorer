import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{iseb},n]=await modules(
  'world/surveySites','world/mesh','world/craft','world/iseb','world/isebPlan')
const {isebGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch(),words=new Inscriptions()
iseb(solid,words,film)
iseb(distant)
const opaque=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(opaque),far=distant.mesh(opaque),glazing=film.mesh(new MeshBasicMaterial())
function close(a,b,tol=.006){
  assert.ok(Math.abs(a-b)<tol,a+' vs '+b+' ± '+tol)
}
function ray(m,u,v,y,[a,h,b],limit=Infinity){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d,0,limit).intersectObject(m,false)[0]
}
const roof=(m,u,v,top=50)=>ray(m,u,v,top,[0,-1,0])?.point.y
const material=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('surveyed west screen reveals, exposed underside and four piers survive distance changes',()=>{
  for(const m of [near,far])for(let j=0;j<4;j++){
    const v=n.foldStart+j*n.pitch
    for(const t of [.099,.484,.795]){
      const hit=ray(m,n.fold-2,v+t*n.pitch,25,[1,0,0])
      close(hit.distance,2+n.foldDepth*t)
      assert.equal(material(hit),mesh.SANDSTONE)
      const soffit=ray(m,n.fold+n.foldDepth*(t+.06),v+t*n.pitch,16,[0,1,0])
      close(soffit.point.y,18.623)
      assert.ok(soffit.face.normal.y<-.99)
    }
    const pier=ray(m,n.fold-1,v+.29*n.pitch,15.83,[1,0,0])
    close(pier.distance,n.west-2.354-.257-n.fold+1)
  }
})

test('the two office escape roofs have flat landings either side of a 2.03 m rake',()=>{
  for(const m of [near,far])for(const [start,z,dir] of [[-.074,-19.905,1],[33.52,-16.744,-1]]){
    for(const [x,y] of [[.613,37.158],[1.716,37.158],[3.4785,38.1745],[4.882,39.03],[5.203,39.191]]){
      close(roof(m,start+dir*x,z),y,.014)
    }
  }
  for(const m of [near,far])close(roof(m,-42.62,15.427),40.064)
})

test('six staggered two-sided panes leave an open gap above each west stair flight',()=>{
  for(const [v,rise] of [[.784,0],[1.969,.341],[2.87,.834],[3.77,1.322],[4.58,1.81],[5.83,2.1335]]){
    const y=n.levels[2]+rise
    for(const sign of [-1,1]){
      const hit=(m,h)=>ray(m,n.stairFront-.047-sign*.361,n.lastFold+v,h,[sign,0,0],.5)
      close(hit(glazing,y+.737).distance,.361)
      close(hit(far,y+.737).distance,.361)
      assert.equal(hit(glazing,y+3.501),undefined)
      assert.equal(hit(far,y+3.501),undefined)
      assert.equal(hit(glazing,y-1.981),undefined)
    }
  }
})

test('escape landings connect via cast steps with a continuous soffit',()=>{
  for(const m of [near,far]){
    close(roof(m,.73,-19.45,21.1),20.7725)
    close(roof(m,5.786,-19.45,23.15),22.906)
    // Rise of the flight returning to floor two over the recessed doors.
    const a=ray(m,2.34,-20.401,15.14,[0,1,0])
    close(a.point.y,20.7725-(2.34+.074-1.811)*2.1335/3.335-.246)
    assert.ok(a.face.normal.y<-.83)
  }
  for(let k=0;k<13;k++){
    const u=1.811-.074+3.335*(k+.55)/13
    close(roof(near,u,-18.86,23.16),20.7725+2.1335*(k+1)/13)
  }
})

test('cast letters and mixed-case second lines occur on both elevations',()=>{
  assert.deepEqual(words.items.filter(p=>p.text==='Interdisciplinary Science and Engineering')
    .map(p=>p.roll),[-Math.PI/2,0])
  assert.equal(words.items.filter(p=>p.text.length===1).map(p=>p.text).join(''),'EMERGENCY')
  const finish=solid.mesh(opaque).geometry.getAttribute('finish')
  const heights=[],pos=solid.pos
  for(let i=0;i<finish.count;i++)if(finish.getX(i)===mesh.BURNISHED)heights.push(pos[3*i+1])
  assert.ok(heights.length>500)
  close(Math.min(...heights),22.875,.024)
  close(Math.max(...heights),39.085,.019)
})
