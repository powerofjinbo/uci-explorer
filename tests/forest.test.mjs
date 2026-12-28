import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DirectionalLight, PerspectiveCamera, Vector3, Scene } from 'three'
import { modules, createCampus } from './load.mjs'
const [
 { Campus },
 { species, Habit, unpack, forestTint },
 { treeTemplate },
 { treeGround,Groves },
 { gateway,toAxis,via },
 { Sky },
 { aimSun }
]=await modules('world/campus','world/species','world/botany','world/trees','world/terraces','world/sky','world/sunlight')
const world=createCampus(Campus)

test('crown measurements stay registered when the growth model turns around',()=>{
 const out=new Float32Array(24)
 const types=new Set()
 let shifted=0
 for(const t of world.data.trees) {
   const h=t[2],form=t[7]
   types.add(form)
   assert.ok(h>2&&h<40&&t[4]>1&&t[5]>1&&t[8]>0)
   assert.equal(t.length,12)
   unpack(t,false,out)
   unpack(t,true,out,12)
   assert.ok(out[0]===-out[12]&&out[1]===-out[13])
   assert.equal(out[2],out[14])
   assert.equal(out[3],out[15])
   assert.ok(Math.abs(out[0])<.24&&Math.abs(out[1])<.24&&out[3]>=.35&&out[3]<2.17)
   if(Math.abs(out[0])+Math.abs(out[1])>.024)shifted++
   for(let i=0;i<8;i++){
     assert.equal(out[4+i],out[16+((i+4)&7)])
     assert.ok(out[4+i]>=.71&&out[4+i]<=1.25)
   }
   assert.ok(forestTint(t).every(k=>k>.51&&k<1.71))
 }
 assert.equal(types.size,species.length)
 assert.ok(shifted>10000)
})
test('the two gateway staircases carry four stone pines above grade',()=>{
 const stairs=[0,0]
 let carob=0,others=0
 for(const t of world.data.trees){
   const [u,v]=toAxis(gateway,t[0],t[1])
   if(t[7]===Habit.Carob&&u>197&&u<217&&Math.abs(v)<11)carob++
   if(t[7]!==Habit.StonePine)continue
   const y=treeGround(t,world)
   if(u>181&&u<232&&Math.abs(v)<13){
     // The two upper pines stand on different banks. A side ramp and
     // the Langson cart walk replaced the old mirrored planting boxes.
     const top=u<200?(v<0?3.373:3.398):(v<0?4.519:4.494)
     assert.ok(Math.abs(y-top)<.012,'tree base at '+[u,v,y])
     stairs[+(u>200)]++
   }else if(y!==4.393)others++
 }
 assert.deepEqual(stairs,[2,2])
 assert.equal(carob,14)
 assert.ok(others>100)
})
test('each growth form has a grounded, outward-facing trunk and four levels of detail',()=>{
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
 for(let form=0;form<species.length;form++){
   let last=20000
   for(let lod=0;lod<4;lod++){
    const {wood,leaves}=treeTemplate(form,lod)
    const tris=(wood.index.count+leaves.index.count)/3
    assert.ok(tris>10&&tris<last,Habit[form]+' / '+lod)
    last=tris
    const {normal,position}=wood.attributes
    const ids=wood.index.array
    let flipped=0
    for(let i=0;i<ids.length;i+=3){
      a.fromBufferAttribute(position,ids[i])
      b.fromBufferAttribute(position,ids[i+1])
      c.fromBufferAttribute(position,ids[i+2])
      n.fromBufferAttribute(normal,ids[i])
      const dir=b.sub(a).cross(c.sub(a)).normalize().dot(n)
      if(dir<=0)flipped++
    }
    assert.ok(flipped<.003*ids.length)
    wood.computeBoundingBox()
    assert.ok(wood.boundingBox.min.y<0)
    for(const geometry of [wood,leaves]){
      const p=geometry.attributes
      assert.ok(p.normal.array.every(Number.isFinite))
      assert.ok(p.position.array.every(Number.isFinite))
      assert.equal(p.weightA.count,p.position.count)
      assert.equal(p.weightB.count,p.position.count)
      for(let i=0;i<p.position.count;i++){
        let weight=0
        for(let j=4*i;j<4*i+4;j++)weight+=p.weightA.array[j]+p.weightB.array[j]
        assert.equal(weight,255)
      }
    }
    assert.ok(leaves.attributes.uv.array.every(v=>v>0&&v<1))
    assert.equal(wood.attributes.stemDelta.count,position.count)
   }
 }
})
test('the inner sun only draws the nearby subset, independent of lens crops',()=>{
 const sky=new Sky(new Scene())
 sky.quality(2048,true)
 const trees=new Groves(world,sky.uniforms)
 const camera=new PerspectiveCamera(56,1.65,.08,2000)
 const [x,z]=via(188,0)
 camera.position.set(x,6,z)
 camera.lookAt(x+gateway.c,6,z+gateway.s)
 sky.update(0,camera,camera.position,0,true)
 assert.ok(trees.update(camera,3))
 assert.equal(trees.update(camera,3),false)
 const measure=()=>{
   trees.prepare(camera,sky.light,sky.closeSun,sky.detailSun)
   let eye=0,far=0,near=0,detail=0
   const outside=new Set(),visible=new Set()
   const ids=(mesh,set)=>{
     const a=mesh.instanceMatrix.array
     for(let i=0;i<mesh.count;i++)set.add(a[i*16+12]+' '+a[i*16+14])
   }
   for(const mesh of trees.group.children){
     if(!mesh.visible)continue
     if(!mesh.castShadow){
       if(mesh.name.startsWith('Canopy')){
         ids(mesh,visible)
         eye+=mesh.count
       }
       continue
     }
     assert.equal(mesh.count,0)
     mesh.onBeforeShadow(null,null,null,sky.detailSun.shadow.camera)
     const first=mesh.count
     mesh.onAfterShadow()
     assert.equal(mesh.count,0)
     mesh.onBeforeShadow(null,null,null,sky.closeSun.shadow.camera)
     const n=mesh.count
     assert.ok(first<=n)
     if(mesh.name.includes('Canopy'))detail+=first
     mesh.onAfterShadow()
     assert.equal(mesh.count,0)
     mesh.onBeforeShadow(null,null,null,sky.light.shadow.camera)
     assert.ok(mesh.count>=n)
     if(mesh.name.includes('Canopy')){
       near+=n
       far+=mesh.count
       ids(mesh,outside)
     }
     mesh.onAfterShadow()
     assert.equal(mesh.count,0)
   }
   for(const k of visible)outside.delete(k)
   assert.ok(outside.size>50)
   return {eye,near,far,detail}
 }
 const main=measure()
 assert.ok(main.eye>100&&main.eye<world.data.trees.length*.5)
 assert.ok(main.near>1&&main.near<main.far*.4)
 camera.setViewOffset(3840,2160,0,0,1122,938)
 const tile=measure()
 assert.ok(main.detail<main.near)
 assert.equal(main.detail,tile.detail)
 assert.equal(main.near,tile.near)
 assert.equal(main.far,tile.far)
 assert.ok(tile.eye<main.eye)
 sky.light.shadow.needsUpdate=sky.closeSun.shadow.needsUpdate=sky.detailSun.shadow.needsUpdate=false
 trees.prepare(camera,sky.light,sky.closeSun,sky.detailSun)
 for(const mesh of trees.group.children)assert.equal(mesh.castShadow,false)
})

test('centimetre-scale casters share a stable sun across all three projections',()=>{
 const scene=new Scene(),sky=new Sky(scene)
 const camera=new PerspectiveCamera(34,1.5,.08,2000)
 camera.position.set(71.54,2.71,-239.51)
 camera.lookAt(80.509,3.79,-226.26)
 sky.live=false
 sky.date='2026-05-27'
 sky.minutes=862
 const aim=()=>sky.update(0,camera,camera.position,0,true,false)
 const energy=()=>scene.children.filter(l=>l.visible&&l.isDirectionalLight).reduce((s,l)=>s+l.intensity,0)
 sky.quality(1536,true)
 aim()
 assert.equal(sky.detailSun.visible,false)
 const baseline=energy()
 sky.quality(2048,true)
 aim()
 assert.equal(sky.detailSun.visible,true)
 assert.equal(energy(),baseline)
 const fine=sky.detailSun.shadow
 assert.ok((fine.camera.right-fine.camera.left)/fine.mapSize.width<.0051)
 assert.ok(fine.normalBias<.0025)
 const axes=[sky.light,sky.closeSun,sky.detailSun].map(l=>l.position.clone().sub(l.target.position).normalize())
 for(const dir of axes)assert.ok(dir.dot(axes[0])>1-1e-9)
 const p=sky.detailSun.target.position.clone()
 camera.setViewOffset(3840,2160,1100,120,1280,1080)
 aim()
 assert.ok(p.distanceTo(sky.detailSun.target.position)<1e-6)
 sky.quality(1024)
 aim()
 assert.equal(sky.detailSun.visible,false)
 assert.equal(energy(),baseline)
})

test('a small focus change moves the solar projection by an integer number of texels',()=>{
 const sun=new DirectionalLight(),d=new Vector3(-.52,.781,.412)
 sun.shadow.mapSize.set(4096,4096)
 const project=(x)=>{
   aimSun(sun,new Vector3(x,3,-153.16),d,53,true)
   sun.updateMatrixWorld()
   sun.target.updateMatrixWorld()
   sun.shadow.updateMatrices(sun)
   return new Vector3(97,6,-150).applyMatrix4(sun.shadow.matrix)
 }
 const delta=project(95.462).sub(project(94.133)).multiplyScalar(4096)
 for(const a of [delta.x,delta.y])assert.ok(Math.abs(a-Math.round(a))<1e-6)
})
