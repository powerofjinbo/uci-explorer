import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [{Batch,ALUMINUM,DISPLAY_GLASS},{Section},{axis},{studentHill},plan]=await modules(
  'world/mesh','world/construction','world/surveySites','world/studentHill','world/studentMainPlan')

function model(near){
  const g=new Batch(),labels=[]
  const t=new Section(g,axis(0,0,0))
  studentHill(t,t,near,near?{put:(...record)=>labels.push(record)}:undefined)
  const mesh=g.mesh(new MeshBasicMaterial({side:DoubleSide}))
  const cast=(x,y,z,angle=0)=>{
    const hits=new Raycaster(new Vector3(x,y,z),new Vector3(Math.sin(angle),0,-Math.cos(angle)))
      .intersectObject(mesh)
    return hits.map(hit=>({
      z:hit.point.z,d:hit.distance,
      finish:mesh.geometry.attributes.finish.getX(hit.face.a)
    }))
  }
  return {g,cast,labels}
}
const near=model(true),far=model(false)
const close=(a,b,d=.002)=>assert.ok(Math.abs(a-b)<d,`${a} vs ${b}`)

test('The Hill gateway has a single tapered girder, two round supports and six projecting rafters',()=>{
  for(const {cast} of [near,far]){
    const aisle=(x,y)=>cast(x,y,62).filter(h=>h.z>58.9)
    for(const [, ,x] of plan.hillPiers){
      const pier=aisle(x,3.081)
      close(pier[0].z,60.305)
      close(pier.at(-1).z,60.005)
      assert.equal(aisle(x+.161,3.081).length,0)
    }
    const web=aisle(44.431,3.449)
    close(web[0].z,60.179,.01)
    close(web.at(-1).z,60.131)
    for(const x of [41.23,47.48]){
      assert.equal(aisle(x,3.371).length,0)
      close(aisle(x,3.596)[0].z,60.179)
    }
    for(let i=0;i<6;i++){
      const x=44.374+(i-2.5)*.9144
      const rafter=aisle(x,3.742)
      close(rafter[0].z,61.2235)
      close(rafter.at(-1).z,59.0865)
      if(i<5)assert.equal(aisle(x+.4572,3.742).length,0)
    }
  }
})

test('The curved storefront has two narrow sidelights and a broad centre light on each chord',()=>{
  for(const [a,b] of plan.hillWindows){
    const z=plan.hillArc(a),v=plan.hillArc(b),angle=Math.atan2(v-z,b-a)
    const front=r=>near.cast(a+r*(b-a)-Math.sin(angle),1.239,z+r*(v-z)+Math.cos(angle),angle)[0]
    for(const r of [.277,.723])assert.equal(front(r).finish,ALUMINUM)
    for(const r of [.15,.36,.5,.65,.84]){
      const h=front(r)
      assert.equal(h.finish,DISPLAY_GLASS)
      close(h.d,1.207)
    }
  }
})

test('The parapet has a notch over the double door and the two sign faces stay legible from the stair',()=>{
  const x=48.6945,wall=plan.hillThreshold
  for(const {cast} of [near,far]){
    assert.equal(cast(x,4.208,wall+2).length,0)
    close(cast(x+.293,4.208,wall+2)[0].z,wall)
    close(cast(x,3.058,wall+2)[0].z,wall+.1915,.008)
    close(cast(x,2.6,wall+2)[0].z,wall+.1265)
    for(const k of [-1,1]){
      const h=cast(x+.69*k,.78,wall+2)[0]
      close(h.z,wall-.721)
    }
  }
  const {pos,normals}=near.g
  let count=0
  for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2]
    if((x>47&&x<51&&y>2.65&&Math.abs(z-wall-.197)<.0001)||
       (x>42&&x<47&&y>3.31&&Math.abs(z-60.186)<.0001)){
      assert.ok(normals[i+2]>.99)
      count++
    }
  }
  assert.ok(count>250)
  assert.deepEqual(near.labels.map(r=>r[2]),['T H E','EVERYTHING','the','books... EVERYTHING UCI + MORE.'])
  assert.equal(far.labels.length,0)
})
