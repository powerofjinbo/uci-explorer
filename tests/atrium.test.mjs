import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [{Campus},site,{studentCenter},plan,finish,{maCloth,maSails}]=await modules(
  'world/campus','world/surveySites','world/studentCenter','world/studentMainPlan',
  'world/mesh','world/studentAtriumSails')
const grid=site.studentMainGrid,here=(x,z)=>site.plan(grid,x,z)
const {left,right,back,end,y}=plan.atrium
const w=createCampus(Campus)
const batch=new finish.Batch()
studentCenter(batch,{put(){}})
const mesh=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
const surfaces=mesh.geometry.attributes.finish.array

function cast(u,v,h,dir=[0,-1,0]){
  const [x,z]=here(u,v)
  const ray=new Raycaster(new Vector3(x,h,z),new Vector3(...dir))
  return ray.intersectObject(mesh,false).map(({point,face})=>({
    at:site.metric(grid,point.x,point.z),y:point.y,m:surfaces[face.a]}))
}
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`)

test('the full Ma courtyard continues under the upper floor without a terrain ridge',()=>{
  for(let u=left+.023;u<right;u+=.12){
    for(let v=back+.019;v<end;v+=.12){
      const p=here(u,v)
      close(w.deck(...p),y)
      assert.ok(w.surface(...p)<y-.1)
      assert.equal(w.obstacle(...p,0),undefined)
    }
  }
  for(const p of [[36.96,23.91],[41.51,26.242],[36.763,40.938],[38.29,38.74]]){
    const floor=cast(...p,y+.21)[0]
    close(floor.y,y,.009)
  }
  assert.equal(cast(36.12,24.87,7)[0].m,finish.SANDED)
  assert.ok(w.obstacle(...here(left-.1,30),0))
  assert.ok(w.obstacle(...here(right+.095,31),0))
})

test('the four hung surfaces clear the courtyard and overlap without crossing',()=>{
  assert.equal(maSails.length,4)
  for(const patch of maSails){
    for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){
      const [x,h,z]=maCloth(patch,i/10,j/10)
      assert.ok(x>35.348&&x<41.135&&z>24.19&&z<40.227)
      assert.ok(h>-.23&&h<4.158)
    }
  }
  for(const [x,z,h] of [[38.513,26.2,3.096],[38.256,30.24,1.693],
    [38.62,35.086,1.845],[38.7,38.81,3.491]]){
    const high=cast(x,z,8)[0]
    assert.equal(high.m,finish.SAIL)
    close(high.y,h,.052)
  }
  const layers=cast(38.084,36.464,8).filter(v=>v.m===finish.SAIL)
  close(layers[0].y,3.494,.039)
  close(layers.at(-1).y,1.558,.039)
  assert.ok(layers[0].y-layers.at(-1).y>1.85)
})

test('slotted teak tops stand clear of the paving and the study doors are recessed',()=>{
  for(const [x,z] of [[39.092,26.62],[40.282,34.38]]){
    const edge=cast(x+.524,z,y+1.4)[0]
    close(edge.y-y,.734)
    assert.equal(edge.m,finish.WOOD)
    assert.ok(cast(x,z,y+1.4)[0].y<y+.15)
  }
  for(const v of [30.12,31.11,35.021]){
    const door=cast(38.481,v,y+1.737,[-grid.c,0,-grid.s])[0]
    assert.equal(door.m,finish.STUDY_GLASS)
    assert.ok(door.at[0]<left-.129)
  }
  const lobby=cast(39.07,38.734,y+1.762,[-grid.s,0,grid.c])[0]
  assert.equal(lobby.m,finish.STUDY_GLASS)
  assert.ok(lobby.at[1]>end+.139)
})
