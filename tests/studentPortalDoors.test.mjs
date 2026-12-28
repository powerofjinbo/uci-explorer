import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [{Batch,ALUMINUM,CHECK_TILE,GLASS,SMOKED_GLASS},{Section},{axis},{portalDoors}]=await modules(
  'world/mesh','world/construction','world/surveySites','world/studentPortalDoors')

const close=(a,b)=>assert.ok(Math.abs(a-b)<.002,`${a} vs ${b}`)
function entrance(near,clear=false){
  const g=new Batch(),labels=[]
  const film=clear?new Batch():undefined
  const t=new Section(g,axis(0,0,0))
  portalDoors(t,near,near?{put:(...r)=>labels.push(r)}:undefined,film)
  const sampler=batch=>{
    const mesh=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
    return (v,y)=>{
      const first=new Raycaster(new Vector3(2,y,-v),new Vector3(-1,0,0)).intersectObject(mesh)[0]
      return !first?undefined:{depth:first.point.x-.089,finish:mesh.geometry.attributes.finish.getX(first.face.a)}
    }
  }
  return {solid:sampler(g),pane:film&&sampler(film),labels}
}

test('the Terrace Lobby has four blue doors, two sidelights and a three-part transom',()=>{
  const {solid,labels}=entrance(true)
  for(const k of [-1,1]){
    for(const x of [.531,1.566,2.293])assert.equal(solid(k*x,.86).finish,GLASS)
    for(const x of [.913,1.168,2.063])assert.equal(solid(k*x,.86).finish,ALUMINUM)
    for(const x of [.531,1.663])assert.equal(solid(k*x,1.614).finish,GLASS)
    assert.equal(solid(k*1.041,1.614).finish,ALUMINUM)
    assert.equal(solid(k*.523,-.386).finish,ALUMINUM)
    assert.equal(solid(k*2.144,2.126).finish,CHECK_TILE)
  }
  assert.deepEqual(labels.map(r=>r[2]),['WEST FOOD COURT','TERRACE LOBBY','CRYSTAL COVE AUDITORIUM'])
  for(const [p] of labels)assert.ok(p[0]-.089>solid(-p[2],p[1]).depth)
})

test('clear glass looks into the lobby recess and the distant surface occupies the same plane',()=>{
  const {solid,pane}=entrance(true,true)
  const far=entrance(false)
  for(const v of [-2.274,-1.536,-.537,.54,1.524,2.268]){
    const h=pane(v,.91)
    assert.equal(h.finish,SMOKED_GLASS)
    close(h.depth,-.31)
    close(solid(v,.91).depth,-3.84)
    close(far.solid(v,.91).depth,h.depth)
  }
})
