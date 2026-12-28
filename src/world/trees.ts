import * as T from 'three'
import { shrubs, figRow } from './gardenSites'
import { isebSoil } from './isebSite'
import { paved } from './terraces'
import { type Campus, random, TAU, clamp, type Tree } from './campus'
import { type SkyUniforms } from './materials'
import { treeTemplate } from './botany'
import { Habit, forestTint, profiles, species, treeForm, unpack } from './species'
import { foliageMaterial, trunkMaterial } from './treeMaterials'

const flowerKind=(form:Habit)=>form===Habit.CrapeMyrtle?5:form===Habit.PinkTrumpet?1:form===Habit.GoldenTrumpet?2:form===Habit.Coral?3:form===Habit.Redbud?4:0
export function treeGround(t:Tree,world:Campus){
  const [x,z]=t
  return isebSoil(x,z)??paved(x,z)??world.surface(x,z)
}

type Plant={
  bounds:T.Sphere
  form:number
  matrix:T.Matrix4
  color:T.Color
  shape:Float32Array
  size:number
  lod:number
}
type Shading=ReturnType<typeof trunkMaterial>
function upload(a:T.BufferAttribute|T.InstancedInterleavedBuffer,floats:number){
  a.clearUpdateRanges()
  a.addUpdateRange(0,floats)
  a.needsUpdate=true
}

// The lens and each sun projection see different subsets. Share one
// shadow instance stream in order of increasing projection size. Each
// tighter map draws a prefix without uploading any more transforms.
class GroveDraw {
  wood:T.InstancedMesh
  leaves:T.InstancedMesh
  data:T.InstancedInterleavedBuffer
  count=0
  near=0
  detail=0
  detailEye:T.Camera|undefined
  localEye:T.Camera|undefined
  constructor(group:T.Group,geometry:ReturnType<typeof treeTemplate>,tag:string,n:number,bark:Shading,leaf:Shading,readonly sun:boolean) {
    const buffer=this.data=new T.InstancedInterleavedBuffer(new Float32Array(12*n),12).setUsage(T.DynamicDrawUsage)
    const layout=['treeFit','radiiA','radiiB'].map((name,k)=>({
      name,attr:new T.InterleavedBufferAttribute(buffer,4,k*4)
    }))
    const plant=(shape:T.BufferGeometry,shade:Shading,name:string)=>{
      const geo=new T.BufferGeometry()
      geo.setIndex(shape.index)
      for(const [name,attr] of Object.entries(shape.attributes))geo.setAttribute(name,attr)
      for(const {name,attr} of layout)geo.setAttribute(name,attr)
      const mesh=new T.InstancedMesh(geo,shade.material,n)
      mesh.name=(sun?'Shadow ':'')+name+' / '+tag
      mesh.frustumCulled=false
      mesh.count=0
      mesh.visible=false
      if(sun){
        mesh.customDepthMaterial=shade.depth
        mesh.onBeforeShadow=(_r,_s,_c,eye)=>{
          mesh.count=eye===this.detailEye?this.detail:eye===this.localEye?this.near:this.count
        }
        mesh.onAfterShadow=()=>{mesh.count=0}
      }
      group.add(mesh)
      return mesh
    }
    this.leaves=plant(geometry.leaves,leaf,'Canopy')
    this.wood=plant(geometry.wood,bark,'Bark')
    this.wood.instanceMatrix=this.leaves.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if(!sun)this.leaves.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage)
  }
  add(p:Plant){
    const i=this.count++
    this.leaves.setMatrixAt(i,p.matrix)
    if(!this.sun)this.leaves.setColorAt(i,p.color)
    this.data.array.set(p.shape,12*i)
  }
  finish(shadows:boolean){
    const n=this.count
    const {wood,leaves}=this
    leaves.visible=wood.visible=n>0
    leaves.count=wood.count=this.sun?0:n
    leaves.castShadow=wood.castShadow=this.sun&&n>0
    leaves.receiveShadow=wood.receiveShadow=shadows&&!this.sun
    if(!n)return
    upload(this.data,12*n)
    upload(leaves.instanceMatrix,16*n)
    if(!this.sun)upload(leaves.instanceColor!,3*n)
  }
}

class Grove {
  view:GroveDraw
  shadow:GroveDraw
  constructor(group:T.Group,form:Habit,lod:number,n:number,bark:Shading,leaf:Shading){
    const template=treeTemplate(form,lod)
    const name=Habit[form]+' '+lod
    this.view=new GroveDraw(group,template,name,n,bark,leaf,false)
    this.shadow=new GroveDraw(group,template,name,n,bark,leaf,true)
  }
}

// One trunk and one crown draw per growth form and level. Both passes
// share the plant transforms, angular profile and measured crown offsets.
export class Groves {
  readonly group=new T.Group()
  private batches:Grove[]=[]
  private plants:Plant[]=[]
  private local:Plant[]=[]
  private occluders:Plant[]=[]
  private nearby:Plant[]=[]
  private last=new T.Vector3(1e5,1e5,1e5)
  private lastTier=-1
  private clip=new T.Matrix4()
  private lens=new T.Frustum()
  private nearSun=new T.Frustum()
  private detailSun=new T.Frustum()
  private sun=new T.Frustum()

  constructor(world:Campus,sky:SkyUniforms) {
    this.group.name='Aldrich Park and campus trees'
    const rand=random(1933)
    const counts=Array<number>(profiles).fill(0)
    const temp=new T.Object3D()
    for(const t of [...world.data.trees,...shrubs,...figRow]){
      const [x,z,h,,,,angle]=t
      const form=treeForm(t)
      const y=treeGround(t,world)
      const height=clamp(h,2.6,37)
      const width=t[4]??height*.928,depth=t[5]??width*.919
      const reverse=rand()>.5
      temp.position.set(x,y,z)
      temp.rotation.set(0,angle==null?TAU*rand():-angle+(reverse?Math.PI:0),0)
      temp.scale.set(width,height,depth)
      temp.updateMatrix()
      const [r,g,b]=forestTint(t)
      const color=new T.Color(species[form].hue).multiply(new T.Color(r,g,b))
      const shape=new Float32Array(12)
      unpack(t,reverse,shape)
      const span=Math.max(width,depth)
      const shift=Math.hypot(shape[0],shape[1])
      const radius=Math.hypot(span*(.657+shift),height*.552)+.84
      const bounds=new T.Sphere(new T.Vector3(x,y+height*.506,z),radius)
      const size=clamp(Math.sqrt((span+.36*height)*.083),.71,1.531)
      this.plants.push({bounds,form,matrix:temp.matrix.clone(),color,shape,size,lod:3})
      counts[form]++
    }
    const foliage=[0,1,2,3,4,5].map(i=>foliageMaterial(sky,i))
    const bark=[0,1,2,3,4].map(i=>trunkMaterial(sky,i))
    for(let lod=0;lod<4;lod++)for(let form=0;form<profiles;form++){
      this.batches.push(new Grove(this.group,form,lod,counts[form],bark[species[form].bark],foliage[flowerKind(form)]))
    }
  }
  update(camera:T.Camera,tier:number){
    const pos=camera.position
    if(this.last.distanceToSquared(pos)<2.7&&this.lastTier===tier)return false
    this.last.copy(pos)
    this.lastTier=tier
    const near=[0,16,24,35,52][tier]**2
    const mid=[15,46,65,96,137][tier]**2
    const far=[45,112,175,247,367][tier]**2
    const reach=(tier===0?(pos.y>60?824:322):tier===1?840:tier===2?1240:2110)**2
    this.local.length=0
    for(const tree of this.plants){
      const distance=tree.bounds.center.distanceToSquared(pos)
      if(distance>reach)continue
      const d=distance/(tree.size*tree.size)
      tree.lod=d<near?0:d<mid?1:d<far?2:3
      this.local.push(tree)
    }
    return true
  }
  private solarClip(light:T.DirectionalLight,frustum:T.Frustum) {
    light.updateMatrixWorld()
    light.target.updateMatrixWorld()
    light.shadow.updateMatrices(light)
    const eye=light.shadow.camera
    frustum.setFromProjectionMatrix(this.clip.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
  }

  // A planar reflection and each tile of the 4K camera get their own
  // visible set. Every shadow projection follows the full walking camera.
  prepare(cam:T.Camera,light:T.DirectionalLight,closeSun:T.DirectionalLight,detail?:T.DirectionalLight){
    cam.updateMatrixWorld()
    this.lens.setFromProjectionMatrix(this.clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    const shadows=this.lastTier>0
    const casting=shadows&&(light.shadow.needsUpdate||closeSun.shadow.needsUpdate||detail?.visible&&detail.shadow.needsUpdate)
    if(casting){
      this.solarClip(light,this.sun)
      this.solarClip(closeSun,this.nearSun)
      if(detail?.visible)this.solarClip(detail,this.detailSun)
    }
    const {batches,occluders,nearby}=this
    occluders.length=nearby.length=0
    for(const b of batches)b.view.count=b.shadow.count=0
    for(const p of this.local){
      const batch=batches[p.lod*profiles+p.form]
      if(this.lens.intersectsSphere(p.bounds))batch.view.add(p)
      if(!casting)continue
      if(detail?.visible&&this.detailSun.intersectsSphere(p.bounds))batch.shadow.add(p)
      else if(this.nearSun.intersectsSphere(p.bounds))nearby.push(p)
      else if(this.sun.intersectsSphere(p.bounds))occluders.push(p)
    }
    for(const b of batches){
      b.shadow.detail=b.shadow.count
      b.shadow.detailEye=detail?.shadow.camera
    }
    for(const p of nearby)batches[p.lod*profiles+p.form].shadow.add(p)
    for(const b of batches){
      b.shadow.near=b.shadow.count
      b.shadow.localEye=closeSun.shadow.camera
    }
    for(const p of occluders)batches[p.lod*profiles+p.form].shadow.add(p)
    for(const b of batches){
      b.view.finish(shadows)
      b.shadow.finish(shadows)
    }
  }
}
