import * as T from 'three'
import {pippinGrid} from './surveySites'
import {pippinField} from './pippinSite'
import {jaoGrasses} from './jaoPlanting'
import {plazaGrasses} from './humanitiesGarden'
import {mstbGrasses} from './mstbGarden'
import {northGrasses} from './northGrasses'
import {type Campus,random,TAU} from './campus'
import {meadow,lantern,grassLevel} from './ecologySite'
import {fountainHeads} from './fountainGrass'
import {croulTufts,purple} from './croulGarden'
import {type Axis,plan,croulGrid,ecologyGrid,socialGrid,pavilionGrid,isebGrid,calGrid,calWing,ehGrid} from './surveySites'
import {pygmySites} from './socialSite'
import {pavement} from './socialPlan'
import {bank} from './pavilionSite'
import {byCroulPads,walkAxis,porchEdge,southGrade} from './isebSite'
import type {SkyUniforms} from './materials'

type Clump={center:T.Vector3,matrix:T.Matrix4,tint:T.Color,fountain?:boolean,detailRadius?:number}

// Arching blades and wiry flowering culms. As the clump gets smaller
// on screen, retain its longest leaves and broaden the remaining blades.
function grass(lod:number){
  const rng=random(22863)
  const p:number[]=[],colors:number[]=[],normals:number[]=[],index:number[]=[]
  const vec=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
  const count=[19,63,216][lod],steps=[2,4,7][lod]
  const vertex=(q:T.Vector3,n:T.Vector3,t:T.Color)=>{
    p.push(q.x,q.y,q.z)
    normals.push(n.x,n.y,n.z)
    colors.push(t.r,t.g,t.b)
  }
  for(let j=0;j<count;j++){
    const a=j*2.39996+rng()*.488
    const wind=vec(Math.sin(a),0,Math.cos(a)),cross=vec(-wind.z,0,wind.x)
    const outer=(rng()*.147+((j*.58933)%1)*.853)
    const seed=j%19===2
    const radius=.043+.083*rng()
    const length=(seed?.991:.909)*(.78+rng()*.349)
    const sweep=seed?.125+outer*.234:.161+.561*Math.pow(outer,.934)
    const lift=length*(seed?1.145:1.49-.092*outer)
    const sag=seed?.136:.571+.76*outer
    const width=(.0028+.0043*rng())*[5.63,2.116,1][lod]
    // Lengthwise ridges catch a narrow band of sun as each blade twists.
    // Vary both azimuth and droop to avoid radial spokes in the foreground.
    const tint=new T.Color().lerpColors(new T.Color('#526531'),new T.Color('#acaa59'),rng()*.676+.252*outer)
    const lean=(rng()-.5)*.207,twist=(rng()-.5)*1.504,flute=.142+.109*rng()
    const point=(t:number)=>wind.clone().multiplyScalar(radius*outer+sweep*(t*.341+.659*t*t))
      .addScaledVector(cross,lean*Math.sin(2.851*t)).setY(lift*t-sag*t*t-.034)
    for(let k=0;k<=steps;k++){
      const f=k/steps,e=point(f)
      const tangent=wind.clone().multiplyScalar(sweep*(.341+1.318*f))
        .addScaledVector(cross,lean*2.851*Math.cos(2.851*f)).setY(lift-2*sag*f).normalize()
      const across=cross.clone().applyAxisAngle(tangent,twist*(f-.38))
      const normal=across.clone().cross(tangent).normalize()
      const i=p.length/3
      const span=width*(.07+Math.pow(1.-f,.567))*(seed?.353:1.)
      const t=tint.clone().multiplyScalar(.151+1.11*Math.sin(Math.PI*.54*f)**1.3)
      for(const s of [-1,1]){
        const n=normal.clone().addScaledVector(across,s*flute).normalize()
        vertex(e.clone().addScaledVector(across,s*span),n,t.clone().multiplyScalar(1.+s*.117))
      }
      if(k>0)index.push(i-2,i,i+1,i-2,i+1,i-1)
    }
    if(seed&&lod>0){
      const t=new T.Color('#af9c64')
      const n=wind.clone().setY(.72).normalize()
      const tip=new T.Color('#d1bb7c')
      for(const dir of [cross,wind]){
        const i=p.length/3
        vertex(point(.919),n,t)
        vertex(point(.965).addScaledVector(dir,-.006),n,t)
        vertex(point(1.047),n,tip)
        vertex(point(.965).addScaledVector(dir,.006),n,t)
        index.push(i,i+1,i+2,i,i+2,i+3)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(index)
  return g
}
function scatter(world:Campus){
  const rnd=random(3718),list:Clump[]=[]
  const place=(a:Axis,u:number,v:number,size:number,base?:number,limit=Infinity)=>{
    const [x,z]=plan(a,u,v)
    const center=new T.Vector3(x,base??world.surface(x,z),z)
    const w=Math.min(limit,size*(.734+.537*rnd()))
    const h=size*(.77+.446*rnd())
    const matrix=new T.Matrix4().makeRotationY(rnd()*TAU).scale(new T.Vector3(w,h,w)).setPosition(center)
    const tint=new T.Color(.851+rnd()*.358,.863+rnd()*.311,.689+rnd()*.422).multiplyScalar(.812+rnd()*.407)
    if(a===isebGrid&&byCroulPads(u,v))return
    if(a===ecologyGrid)tint.multiply(new T.Color(.677,.974,.449))
    list.push({center,matrix,tint})
  }
  for(let j=0;j<78;j++){
    const v=-36.973+j*.756
    if((v> -15.047&&v< -9.679)||Math.abs(v-5.012)<1.922)continue
    for(const sign of [-1,1]){
      place(isebGrid,walkAxis(v)+sign*(3.435+rnd()*.476),v+rnd()*.29,.714)
      if(j%3===1)place(isebGrid,walkAxis(v)+sign*4.264,v,.814)
    }
  }
  for(const [a,b]of [[-8.851,3.001],[7.227,21.322]]){
    for(let v=a;v<b;v+=.469)place(isebGrid,-76.167+rnd()*.473,v,.716+rnd()*.259)
  }
  for(let i=0;i<41;i++){
    const v=-9.052+i*.728
    place(isebGrid,porchEdge(v)-2.357-rnd()*.18,v,.718)
    if(v>14.798){
      place(isebGrid,porchEdge(v)+.499,v,.796)
      if(v<19.096)place(isebGrid,porchEdge(v)+1.458,v,.767)
    }
  }
  for(let i=0;i<39;i++){
    const u=-37.281+i*.615
    place(isebGrid,u,-18.873-rnd()*.296,.621,14.506)
  }
  for(let i=0;i<92;i++){
    const u=-39.879+i*.827
    if(u<4.25||u>11.84)place(isebGrid,u,21.469-rnd()*.321,.612,southGrade(u))
  }
  for(let i=0;i<23;i++){
    place(calWing,25.67+rnd()*.222,-14.876-i*.545,.592,14.89)
  }
  for(let j=0;j<3;j++){
    for(let i=0;i<11;i++)place(calGrid,37.256+j*1.018,-30.615+.74*i,.648,14.768)
  }
  for(const [a,b] of [[-1.952,-1.19],[-.654,1.773],[2.398,3.594]]){
    for(let t=a;t<b;t+=.102)
      place(ehGrid,-17.036+7.754*Math.cos(t),25.575+7.754*Math.sin(t),.629,14.164)
  }
  // Wild grasses come down to within a hand's breadth of the top
  // of the undulating seat wall at the Learning Pavilion.
  for(let i=1;i<bank.length;i++){
    const a=bank[i-1],b=bank[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.519)
    for(let j=0;j<count;j++){
      const t=(j+.12+.65*rnd())/count
      const u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
      for(const k of [.574,1.442,2.827,3.445]){
        const d=k+rnd()*.381
        place(pavilionGrid,u+.621*d,v+.792*d,.476+rnd()*.421)
      }
    }
  }
  for(const [,,u,v] of pygmySites)for(let i=0;i<14;i++){
    const theta=i*2.3999,r=.752+rnd()*.179
    place(socialGrid,u+Math.cos(theta)*r,v+Math.sin(theta)*1.629*r,.292+rnd()*.268,pavement+.051)
  }
  for(let i=0;i<8;i++)for(const z of [18.63,34.021])place(socialGrid,39.821+rnd()*1.51,z+i*.264,.473+rnd()*.372)
  // Separate soil heights keep the root collars clear of both copings.
  for(const [i,{x,z,w,d}] of meadow.entries()){
    const nx=Math.max(2,Math.round((2*w-1.24)/.481)+1)
    const nz=Math.max(2,Math.round((2*d-1.24)/.493)+1)
    for(let j=0;j<nz;++j){
      for(let l=0;l<nx;++l){
        const u=x+(w-.669)*(2*l/(nx-1)-1)+(rnd()-.5)*.168
        const v=z+(d-.669)*(2*j/(nz-1)-1)+(rnd()-.5)*.166
        if(Math.hypot(u-lantern[0],v-lantern[1])<.332)continue
        const k=.734+.095*Math.cos(v*1.72+u*.31)+rnd()*.197
        const edge=Math.min(w-Math.abs(u-x),d-Math.abs(v-z))
        place(ecologyGrid,u,v,k,grassLevel(u,v,i)-.017,(edge-.114)/.866)
      }
    }
  }
  for(const {u,v,size,base,tint} of croulTufts(rnd)){
    place(croulGrid,u,v,size,base-.012)
    const clump=list[list.length-1]
    clump.tint.multiply(new T.Color(...tint))
    clump.fountain=tint===purple
  }
  const dry=new T.Color(1.46,1.142,.741)
  for(const [g,x,z,h,blond,base] of northGrasses(rnd)){
    place(g,x,z,h,base)
    if(blond)list[list.length-1].tint.multiply(dry)
  }
  const summer=new T.Color(.875,1.044,.667)
  for(const {grid,u,v,size,base,width} of [...mstbGrasses(random(415)),...plazaGrasses(random(601))]){
    place(grid,u,v,size,base,width)
    list[list.length-1].tint.multiply(summer)
  }
  for(const {x,z,width,height,angle,tint} of jaoGrasses()){
    const center=new T.Vector3(x,world.ground(x,z)+.025,z)
    const matrix=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(width,height,width)).setPosition(center)
    // These low sedges only need individual leaf ridges at walking distance.
    list.push({center,matrix,tint:new T.Color(...tint),detailRadius:3.8})
  }
  // Low bronze plantings visible beside Pippin's west porch. Keep
  // the wider gaps at the bench, side door and paved court corner.
  const leaf=random(479), copper=new T.Color(1.28,.665,.517)
  for(const [x,z,n,dx,dz] of [[-11.862,6.674,8,0,.611],[-16.43,12.694,12,0,.635],
    [-16.576,28.275,4,0,.606],[-14.762,31.567,20,1.143,0]]) {
    for(let j=0;j<n;j++){
      const u=x+dx*j+.214*(leaf()-.5),v=z+dz*j+.264*(leaf()-.5)
      const y=pippinField.level(u,v)
      if(y===undefined)continue
      place(pippinGrid,u,v,.361+leaf()*.246,y-.016)
      const clump=list[list.length-1]
      clump.detailRadius=5.2
      if(z<13||j%3===2)clump.tint.multiply(copper)
    }
  }
  return list
}

export class BunchGrass {
  readonly group=new T.Group()
  private clumps:Clump[]
  private lod:T.InstancedMesh[]=[]
  private heads:T.InstancedMesh[]=[]
  private last=new T.Vector3(1e6,1e6,1e6)
  private tier=-1
  constructor(world:Campus,sky:SkyUniforms){
    this.clumps=scatter(world)
    const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,shadowSide:T.DoubleSide})
    m.customProgramCacheKey=()=>'feather-grass'
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,sky)
      s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 p=instanceMatrix[3].xz;
        transformed.x+=position.y*position.y*.041*sin(dot(p,vec2(.438,.908))+windTime*2.081);
      `)
      s.fragmentShader='#define CAMPUS_FOLIAGE\nuniform vec3 directLightColor;\n'+s.fragmentShader
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;')
        .replace('#include <lights_fragment_begin>','vec3 leafIrradiance=directLightColor;\n #include <lights_fragment_begin>')
        .replace('#include <opaque_fragment>',`
          float gleam=pow(max(.0,dot(-normalize(vViewPosition),directionalLights[0].direction)),5.);
          outgoingLight+=leafIrradiance*diffuseColor.rgb*vec3(1.1,1.,.54)*(.168+.596*gleam);
          #include <opaque_fragment>
        `)
    }
    const spikes=this.clumps.filter(c=>c.fountain).length
    for(const near of [false,true]){
      const mesh=new T.InstancedMesh(fountainHeads(near),m,spikes)
      mesh.name='Fountain grass plumes'
      mesh.castShadow=near
      mesh.receiveShadow=true
      mesh.count=0
      this.heads.push(mesh)
      this.group.add(mesh)
    }
    for(let i=0;i<3;i++){
      const mesh=new T.InstancedMesh(grass(i),m,this.clumps.length)
      mesh.name='Ornamental grasses'
      mesh.castShadow=i>0
      mesh.receiveShadow=true
      mesh.count=0
      this.lod.push(mesh)
      this.group.add(mesh)
    }
  }
  update(position:T.Vector3,tier:number){
    if(this.last.distanceToSquared(position)<1.5&&this.tier===tier)return
    this.tier=tier
    this.last.copy(position)
    const meshes=this.lod.concat(this.heads)
    for(const m of meshes)m.count=0
    for(const c of this.clumps){
      const d=position.distanceToSquared(c.center)
      if(d>[27,47,78,111,149][tier]**2)continue
      const index=d<Math.min(c.detailRadius??16,[0,0,5,9,16][tier])**2?2:d<[0,7,14,23,39][tier]**2?1:0
      const m=this.lod[index]
      m.setMatrixAt(m.count,c.matrix)
      m.setColorAt(m.count++,c.tint)
      if(c.fountain&&d<[0,9,13,19,25][tier]**2){
        const heads=this.heads[d<[0,0,2.5,3.75,5][tier]**2?1:0]
        heads.setMatrixAt(heads.count++,c.matrix)
      }
    }
    for(const m of meshes){
      m.visible=!!m.count
      if(m.count){
        m.instanceMatrix.needsUpdate=true
        if(m.instanceColor)m.instanceColor.needsUpdate=true
        m.computeBoundingSphere()
      }
    }
  }
}
