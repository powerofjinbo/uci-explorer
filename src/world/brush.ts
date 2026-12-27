import * as T from 'three'
import { bankPlants } from './flowerBanks'
import { random, type Campus, TAU, pick } from './campus'
import { Geometry, vec, at, along } from './branch'
import type { SkyUniforms } from './materials'
import { atlas } from './textures'

type V=T.Vector3
type Color=T.Color
const goldenAngle=2.3999632297
// Stem tips are reused at all levels of detail. A shoot either grows
// beyond a branch fork, or droops over the side facing the path.
function crown(i:number,low:boolean) {
  const rng=random(93116^Math.imul(i+246,0x9e3779b9)^(low?518587:0))
  const a=i*goldenAngle, t=((.341086132*i+.174)+.229*rng())%1
  const z=1.-1.926*t
  const d=Math.sqrt(1.-z*z)
  const h=.529+.471*z+.124*(rng()-.5)
  const spread=.441+.083*rng()+.032*Math.sin(a*3.1)
  const end=at(a,spread*d,h)
  const fork=end.clone().multiply(vec(.446,.774,.446))
  fork.y+=.118-.122*h
  return {a,end,fork}
}
function foliage(low:boolean,lod:number) {
  const g=new Geometry(.14)
  const rng=random(69120+(low?419:0))
  for(let i=0;i<[20,51,97][lod];i++){
    const {a,end,fork}=crown(i,low)
    const width=[.716,.509,.438][lod]
    const base=at(a+.218,.087,.161+i%5*.052)
    const c=(low?new T.Color(1.223,1.316,1.758):new T.Color(1.013,1.034,.893))
      .multiplyScalar(.611+.415*rng())
    g.spray(base,end,width,rng()*2-.94,low?10:9,c,1,.021)
    if(!lod)continue
    const count=lod===1?1:4
    for(let j=0;j<count;j++){
      const tip=along(end,a+(rng()-.5)*2.463,rng()*.152-.046,.123*rng()-.039)
      const tile=low?pick(rng,[19,21,26,18]):pick(rng,[16,17,24,16])
      const clr=c.clone().multiplyScalar(1.016+.578*rng())
      const w=(lod===2?.197:.313)*(.79+.497*rng())
      g.spray(fork,tip,w,rng()*3.-1.59,tile,clr,lod,.094*(rng()-.262))
      if(lod===2){
        const side=along(tip,a+(rng()>.5?-1:1)*1.138,.068+.05*rng(),.053*(rng()-.4))
        g.spray(fork.clone().lerp(tip,.52),side,w*.641,1.63-rng()*3.2,low?26:24,clr,1,.0373)
      }
    }
  }
  return g.finish(false)
}

// Plants clipped against a support need foliage along all four sides,
// including at branch height. Bias the lower sprays outwards and let
// the tips turn up into the much finer shoots at the silhouette.
function trainedFoliage(lod:number){
  const g=new Geometry(.06),rnd=random(317082)
  for(let j=0;j<4;j++){
    const a=j*Math.PI*.5,d=a+Math.PI*.5
    const p=(x:number,y:number,z:number)=>along(at(a,z,y),d,x,0)
    for(let k=0;k<3;k++){
      for(const sign of [-1,1]){
        const x=sign*(.184+rnd()*.115)
        const bottom=-.092+k*.276
        const c=new T.Color(1.111,1.234,.872).multiplyScalar(.784+.273*rnd())
        const u=p(x,bottom,.281)
        const v=p(x+.061*(rnd()-.5),Math.min(1.029,bottom+.781),.512)
        g.spray(u,v,.904,rnd()*.31-.145,k%2?8:9,c,1,.027)
      }
    }
    // A distinct cap keeps the top continuous in views from the bridge.
    for(const side of [-1,1]){
      const x=.197*side
      g.spray(p(x,.873,-.216),p(x,.984,.574),.757,.223*side,8,
        new T.Color(1.441,1.397,1.153),1,.043)
    }
    if(!lod)continue
    const count=lod===1?13:26
    for(let i=0;i<count;i++){
      const x=(i+.29)%4*.217-.391+rnd()*.111
      const top=Math.min(1.054,.241+.859*(i+.5)/count)
      const u=p(x,top-.292,.334),v=p(x+.124*(rnd()-.5),top,.519+rnd()*.063)
      const c=new T.Color(1.263,1.289,1.069).multiplyScalar(.764+.537*rnd())
      g.spray(u,v,.227+rnd()*.223,.742*(rnd()-.5),i%3?16:19,c,1,.013)
      if(lod===2){
        const q=p(x,Math.min(.967,top-.108),.463)
        g.spray(q,p(x+.082*(rnd()-.5),top,.594),.161,rnd()*1.77-.88,i%4?24:25,c,2,.017)
      }
    }
  }
  return g.finish(false)
}

// Overlap shoots across the joins. With no horizontal cap between
// layers, the ivy reads as one climbing plant on a rounded column.
function climbingFoliage(lod:number){
  const g=new Geometry(.08),rnd=random(91703)
  const n=[12,16,19][lod]
  for(let j=0;j<n;j++){
    const a=j*TAU/n,phase=.092*rnd()
    for(let k=0;k<3;k++){
      const u=a+phase+.121*k
      const start=at(u-.033,.392,-.154+k*.271)
      const v=at(u,.491+.026*rnd(),.545+k*.31)
      const tint=new T.Color(1.143,1.394,.867).multiplyScalar(1.147-.169*k+.176*rnd())
      g.spray(start,v,.615-.048*lod,(rnd()-.5)*.41,k%2?9:8,tint,1,.011)
    }
    if(!lod)continue
    for(let k=0;k<lod*5;k++){
      const u=a+(rnd()-.5)*.42
      const y=.142+.91*rnd(),p=at(u,.45,y-.192)
      const q=at(u+.043,.527+.042*rnd(),y)
      const tint=new T.Color(1.424,1.368,.831).multiplyScalar(.931+.512*rnd())
      g.spray(p,q,.146+.146*rnd(),(rnd()-.5)*1.32,k%4?16:24,tint,lod,.041)
    }
  }
  return g.finish(false)
}

function canes() {
  const g=new Geometry(.14)
  const rng=random(777)
  const bark=new T.Color('#63513f')
  for(let k=0;k<18;k++){
    const a=k*goldenAngle
    const base=at(a,.062*rng(),-.012)
    const mid=at(a-.128,.127*rng(),.176)
    const fork=at(a,.106+.123*rng(),.354+.151*rng())
    const head=at(a,.337+.072*rng(),Math.min(.782,fork.y+.279*rng()))
    g.limb([base,mid,fork,head],[.0084,.0062,.0046,.0019],4,bark,rng())
    for(const s of [-1,1]){
      g.limb([fork,along(head,a+s*1.463,.127,.142*rng())],[.003,.0016],3,bark,rng())
    }
  }
  return g.finish(false)
}

// Clusters of three translucent, folded bracts. The centres in the near
// model are pale florets, just a few millimetres across at walking scale.
function blossom(lod:number) {
  const xyz:number[]=[],rgb:number[]=[],idx:number[]=[]
  const vertex=(v:V,c:Color,k:number)=>{
    xyz.push(v.x,v.y,v.z)
    rgb.push(c.r*k,c.g*k,c.b*k)
    return xyz.length/3-1
  }
  const rng=random(4311023)
  const scarlet=['#ac1530','#de2435','#fb3751','#8d1224','#d52542','#bf0f2a','#f0444e','#c11530'].map(s=>new T.Color(s))
  const white=new T.Color('#ffde92')
  for(let i=0;i<81;i++){
    const {a,end}=crown(i,false)
    if(end.y<.261||Math.sin(a*1.271+end.y*6.1)<(end.y<.52?-.13:-.93))continue
    const count=[2,8,19][lod]
    const tint=pick(rng,scarlet)
    for(let j=0;j<count;j++){
      const r=Math.sqrt((j+.41)/count)
      const az=j*goldenAngle+a
      const h=(.036+rng()*.025)*(1-r)+.029*rng()
      const p=along(end,az,r*.085,h)
      const c=tint.clone().lerp(pick(rng,scarlet),.237+.527*rng())
      c.multiplyScalar((.44+.829*end.y)*(.463+.881*rng()))
      const scale=[.0372,.0189,.0128][lod]*(.653+rng()*.61)
      const phase=rng()*TAU
      for(let l=0;l<(lod?3:2);l++){
        const u=phase+TAU*l/3
        const v=along(p,u,.771*scale,(rng()*.932+.177)*scale)
        const w=along(v,u,.381*scale,(rng()-.08)*scale*.584)
        const z=at(u+Math.PI*.5,.476*scale,0.)
        z.y=(rng()-.5)*scale
        const lft=vertex(v.clone().sub(z),c,.821)
        const right=vertex(v.clone().add(z),c,.976)
        const top=vertex(w,c,1.382)
        const bottom=vertex(p,c,.513)
        if(lod===2){
          const fold=vertex(along(v,u,-.176*scale,-.177*scale),c,.742)
          const mid=p.clone().lerp(v,.572)
          const a=vertex(mid.clone().addScaledVector(z,-.824),c,.796)
          const b=vertex(mid.clone().addScaledVector(z,.824),c,.874)
          idx.push(bottom,a,fold,a,lft,fold,fold,lft,top,fold,top,right,fold,right,b,bottom,fold,b)
        }else idx.push(bottom,lft,right,lft,top,right)
      }
      if(lod===2&&rng()<.681){
        const t=along(p,az,.004,.013)
        const s=vertex(t,white,1.12)
        for(let k=0;k<3;k++)vertex(along(t,TAU*k/3,.00185,.002),white,.711+rng()*.839)
        idx.push(s,s+1,s+2,s,s+2,s+3,s,s+3,s+1)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

// A low, open flower with a dark disc, eight narrow ray petals and
// a thin stalk. Its stem shares the actual tip of a low foliage spray.
// In the distance each corolla reduces to a four-sided patch.
function rayFlowers(near:boolean){
  const pos:number[]=[],rgb:number[]=[],indices:number[]=[]
  const rng=random(328705)
  const vertex=(v:V,t:Color)=>{
    pos.push(v.x,v.y,v.z)
    rgb.push(t.r,t.g,t.b)
    return pos.length/3-1
  }
  const stem=new T.Color('#697037'),disc=new T.Color('#b1550c')
  const yellow=new T.Color('#ffdb30'),cream=new T.Color('#fff1a7')
  for(let j=0;j<94;j++){
    const {a,end}=crown(j,true)
    if(end.y<.49||j%3===0)continue
    const c=along(end,a,.029+.058*rng(),.112+.133*rng())
    const r=.017+.011*rng()
    const tint=yellow.clone().lerp(cream,rng()*.433).multiplyScalar(.91+.452*rng())
    const axis=at(a,.52*rng()+.05,1).normalize()
    const u=vec(-axis.z,0,axis.x).normalize()
    const v=axis.clone().cross(u)
    const pt=(b:number,d:number,h=0)=>c.clone().addScaledVector(u,r*d*Math.cos(b))
      .addScaledVector(v,r*d*Math.sin(b)).addScaledVector(axis,r*h)
    if(!near){
      const k=vertex(pt(0,1.174),tint)
      for(let i=1;i<4;i++)vertex(pt(i*Math.PI/2,1.174),tint)
      indices.push(k,k+1,k+2,k,k+2,k+3)
      continue
    }
    const root=vertex(end.clone().addScaledVector(u,-.002),stem)
    vertex(end.clone().addScaledVector(u,.002),stem)
    vertex(pt(0,.058),stem)
    vertex(pt(Math.PI,.058),stem)
    indices.push(root,root+1,root+2,root+2,root+3,root)
    const m=vertex(pt(0,0,.139),disc)
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4
      const k=vertex(pt(t,.298),disc)
      vertex(pt(t+.152,.946,.153),tint)
      vertex(pt(t+.413,1.044,.243),tint)
      vertex(pt(t+.68,.949,.142),tint)
      vertex(pt(t+Math.PI/4,.298),disc)
      indices.push(m,k,k+4,k,k+1,k+2,k,k+2,k+4,k+4,k+2,k+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function leafLighting(sky:SkyUniforms,flower=false){
  const m=new T.MeshLambertMaterial({
    side:T.DoubleSide,shadowSide:T.DoubleSide,vertexColors:true,
    map:flower?null:atlas.leaves,alphaTest:flower?0.:.429
  })
  m.customProgramCacheKey=()=>flower?'bract':'banks'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,sky)
    s.vertexShader=`uniform float windTime;
      varying vec3 toEye;
      `+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 w=(instanceMatrix*vec4(position,1.)).xyz;
        toEye=cameraPosition-w;
        float wind=sin(windTime*1.715+w.x*1.285+w.z*1.189);
        transformed.x+=position.y*position.y*.0043*wind;
        transformed.y+=sin(windTime*2.79+w.y*3.899+w.z*4.31)*.0021;
      `)
    s.fragmentShader=(flower?'#define RED_BRACT\n':'')+`
      varying vec3 toEye;
      uniform vec3 sunDir;
      uniform float cloud,daylight;
    `+s.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      #ifndef RED_BRACT
        normal*=faceDirection;
      #endif
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(toEye);
      float trans=pow(max(0.,dot(-eye,sunDir)),3.);
      float beam=daylight*(1.-cloud);
      #ifdef RED_BRACT
        outgoingLight+=(.084+.638*trans)*diffuseColor.rgb*vec3(1.,1.37,1.09)*beam;
      #else
        vec3 H=normalize(mat3(viewMatrix)*(sunDir+eye));
        float spec=pow(max(0.,dot(H,normal)),13.);
        float glint=dot(vec3(.39,.53,.27),reflectedLight.directDiffuse);
        outgoingLight+=(.572*trans*diffuseColor.rgb+.545*spec*glint)*beam;
      #endif
      #include <opaque_fragment>
    `)
  }
  return m
}

export class Brush{
  readonly group=new T.Group()
  private readonly pieces:T.InstancedMesh[]=[]
  private readonly last=vec(2e6)
  private season=-1
  private tier=-1
  private readonly plants
  constructor(world:Campus,private sky:SkyUniforms){
    this.group.name='Campus planting'
    const mat=leafLighting(sky),red=leafLighting(sky,true)
    const wood=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    this.plants=bankPlants.map(p=>{
      const ground=p.base??world.surface(p.x,p.z)
      const h=(p.low||p.relative)?p.top:Math.max(.677,p.top-ground)
      const o=new T.Object3D()
      o.rotation.y=-p.yaw
      o.position.set(p.x,ground-.116,p.z)
      o.scale.set(p.w,(h+.108)*.992,p.d)
      o.updateMatrix()
      const green=new T.Color(p.ivy?'#bed59c':p.hedge?'#cbe687':'#f3ffed').multiplyScalar(p.light)
      const red=new T.Color('#ffe0da').multiplyScalar((.162+.711*p.flower*p.flower)*p.light)
      return {o,green,red,low:p.low,flower:p.flower,gold:p.gold,trained:p.trained,climber:p.climber}
    })
    const add=(geo:T.BufferGeometry,material:T.Material,label:string,shadow=true,capacity=this.plants.length)=>{
      const mesh=new T.InstancedMesh(geo,material,capacity)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.castShadow=shadow
      mesh.receiveShadow=true
      mesh.name=label
      mesh.count=0
      this.pieces.push(mesh)
      this.group.add(mesh)
    }
    for(let k=0;k<3;k++){
      add(foliage(false,k),mat,'Flowering climbers')
      add(foliage(true,k),mat,'Silver foliage')
      add(blossom(k),red,'Crimson bracts',false)
    }
    add(canes(),wood,'Cane')
    for(let k=0;k<3;k++)add(trainedFoliage(k),mat,'Trained foliage')
    for(let k=0;k<3;k++)add(climbingFoliage(k),mat,'Climbing foliage')
    const blooms=this.plants.filter(p=>p.gold).length
    for(const near of [false,true])add(rayFlowers(near),red,'Yellow flowers',false,blooms)
  }
  update(position:V,tier:number){
    const season=this.sky.bloomCycle.value.z
    if(this.season===season&&this.tier===tier&&this.last.distanceToSquared(position)<.51)return
    this.season=season
    this.tier=tier
    this.last.copy(position)
    const sets=this.pieces
    for(const m of sets)m.count=0
    const put=(i:number,o:T.Object3D,color:Color)=>{
      const m=sets[i]
      m.setMatrixAt(m.count,o.matrix)
      m.setColorAt(m.count++,color)
    }
    for(const {o,green,red,low,flower,gold,trained,climber} of this.plants){
      const d=position.distanceToSquared(o.position)
      if(d>[67,114,167,214,271][tier]**2)continue
      const lod=d<[0,0,3.8,7.2,9.6][tier]**2?2:d<[0,5,11,19.4,29][tier]**2?1:0
      if(trained){put((climber?13:10)+lod,o,green);continue}
      put(lod*3+Number(low),o,green)
      if(lod&&d<343)put(9,o,green)
      if(gold&&flower*season>.311&&d<28*28)put(lod===2?17:16,o,green)
      if(!low&&flower*season>.32&&d<[39,71,85,140,181][tier]**2)put(lod*3+2,o,red)
    }
    for(const m of sets){
      m.visible=m.count!==0
      if(m.visible){
        m.instanceMatrix.needsUpdate=m.instanceColor!.needsUpdate=true
        m.computeBoundingSphere()
      }
    }
  }
}
