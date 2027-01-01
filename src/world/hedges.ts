import {shrubs} from './gardenSites'
import {arcade,westBorder} from './rowlandPlan'
import {clubHedges} from './universityClubSite'
import { plan, pippinGrid, rowlandGrid, airbGrid, brenEventsGrid, brenGrid, crawfordHallGrid, uciGreenhouseGrid, universityClubGrid } from './surveySites'
import * as T from 'three'
import { type Campus, pick, random, TAU } from './campus'
import { hedged } from './centreSite'
import { plantedEnds } from './courtSites'
import { roseU, roseV, clipped } from './roseLayout'
import { via } from './terraces'
import type { SkyUniforms } from './materials'

type V = T.Vector3

// Each section has a shaped dark interior surrounded by individual shoots.
// Close leaves curve about their central vein. The LODs keep the same crown.
function branchSection(tier: number, rounded=false) {
  const rng = random(4402 + tier)
  const pos: number[] = [],
    tint: number[] = [],
    indices: number[] = []
  const vertex = (p: V, c: T.Color, a: number) => {
    pos.push(p.x, p.y, p.z)
    tint.push(c.r * a, c.g * a, c.b * a)
    return pos.length / 3 - 1
  }
  const tri = (a: number, b: number, c: number) => {
    indices.push(a, b, c)
  }
  const core = new T.Color('#354d19')
  const arr = [
    [-0.29, 0.04],
    [-0.426, 0.217],
    [-0.462, 0.812],
    [-0.411, 0.925],
    [-0.313, 0.961],
    [0.304, 0.961],
    [0.418, 0.924],
    [0.46, 0.814],
    [0.426, 0.217],
    [0.29, 0.04],
  ]
  let last: number[] = []
  // The Rowland columns have a cylindrical side and a shallow dome.
  // The foliage and the dark underskin follow the very same lathe.
  const radius=(y:number)=>y<.74?.426+.041*y:.457*Math.sqrt(Math.max(.007,1-((y-.74)/.26)**2))
  if(rounded){
    const sides=tier===2?24:16
    for(const y of [.016,.193,.603,.741,.832,.908,.984,1]){
      const ids:number[]=[]
      for(let i=0;i<sides;i++){
        const a=TAU*i/sides,r=radius(y)+rng()*.017
        ids.push(vertex(new T.Vector3(r*Math.cos(a),y,r*Math.sin(a)),core,(.667+.715*y)*(.694+.409*rng())))
      }
      if(last.length)for(let i=0;i<sides;i++){
        const j=(i+1)%sides
        tri(last[i],ids[i],ids[j])
        tri(last[i],ids[j],last[j])
      }
      last=ids
    }
    const center=vertex(new T.Vector3(0,1,0),core,1.3)
    for(let i=0;i<sides;i++)tri(last[i],center,last[(i+1)%sides])
  }else for (let j = 0; j < 6; j++) {
    const x = j * 0.2015 - 0.50375
    const ids: number[] = []
    for (const [z, y] of arr) {
      const q = vertex(
        new T.Vector3(x, y + rng() * 0.026, z + (rng() - 0.5) * 0.022),
        core,
        (0.28 + 1.158 * y * y) * (0.74 + 0.45 * rng())
      )
      if (j > 0 && ids.length) {
        const k = ids.length
        tri(last[k - 1], ids[k - 1], q)
        tri(q, last[k], last[k - 1])
      }
      ids.push(q)
    }
    if (j === 0 || j === 5) {
      const center = vertex(new T.Vector3(x, 0.52, 0), core, 0.41)
      for (let k = 1; k < ids.length; k++) {
        if (j === 0) tri(center, ids[k], ids[k - 1])
        else tri(center, ids[k - 1], ids[k])
      }
    }
    last = ids
  }
  const green = ['#58722c', '#44651f', '#5a7728', '#587b2f', '#69832b', '#3a5e1b', '#729532', '#779733']
  const count=rounded?[316,1328,2500][tier]:[48,471,1860][tier]
  for (let k = 0; k < count; k++) {
    const top = rng() < 0.368,
      end = !top && rng() < 0.292
    const sign = rng() < 0.5 ? 1 : -1
    const a0=rounded?rng()*TAU:0
    const x0 = end ? 0.484 * sign : rng() - 0.5
    const y = rounded?.034+.964*rng():top ? 0.974 + (rng() - 0.45) * 0.055 : 0.112 + 0.811 * rng()
    const z0 = top || end ? (rng() - 0.5) * 0.904 : (0.425 + 0.052 * rng()) * sign
    const r0=rounded?radius(y)+.018*rng():0
    const x=rounded?r0*Math.cos(a0):x0,z=rounded?r0*Math.sin(a0):z0
    const color = new T.Color(pick(rng, green)).multiplyScalar((0.279 + 0.921 * y) * (0.703 + 0.54 * rng()))
    const angle = rounded?a0+(rng()-.5)*2.7:top
      ? rng() * TAU
      : (end ? (sign > 0 ? 0 : Math.PI) : (sign * Math.PI) / 2) + (rng() - 0.5) * 2.961
    const size = (rounded?[.114,.079,.052]:[.172,.108,.073])[tier] * (0.772 + 0.526 * rng())
    const up = 0.135 + rng() * 0.747
    const across = new T.Vector3(-Math.sin(angle), 0.31 * (rng() - 0.5), Math.cos(angle)).multiplyScalar(
      size * 0.344
    )
    const front = new T.Vector3(Math.cos(angle), up, Math.sin(angle)).multiplyScalar(size)
    const a = new T.Vector3(x, y, z).addScaledVector(front, -0.372)
    const b = a.clone().addScaledVector(front, 0.46)
    const c = a.clone().add(front)
    c.y -= size * (0.024 + 0.22 * rng())
    const l = b.clone().sub(across),
      r = b.clone().add(across)
    l.y += size * 0.087
    r.y += size * 0.087
    const i = vertex(a, color, 0.446),
      j = vertex(l, color, 0.833),
      m = vertex(c, color, 1.32),
      n = vertex(r, color, 0.959)
    if (tier === 2) {
      const o = vertex(b, color, 1.158)
      const outer = across.clone().multiplyScalar(0.765)
      const tip = a.clone().lerp(c, 0.779)
      tip.y += 0.121 * size
      const u = vertex(tip.clone().sub(outer), color, 1.119)
      const v = vertex(tip.add(outer), color, 1.208)
      tri(i, o, j)
      tri(j, o, u)
      tri(u, o, m)
      tri(m, o, v)
      tri(v, o, n)
      tri(n, o, i)
    } else {
      tri(i, m, j)
      tri(i, n, m)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

type Section = { center: V; matrix: T.Matrix4; color: T.Color; rounded?:boolean }
export class Hedges {
  readonly group = new T.Group()
  private rows: Section[] = []
  private sets: T.InstancedMesh[] = []
  private last = new T.Vector3(1e6, 1e6, 1e6)
  private tier = -1
  constructor(world: Campus, sky: SkyUniforms) {
    this.group.name = 'Clipped hedges'
    // The clipped planting ends before the ROWLAND HALL lettering and
    // resumes on the curved approach to the bike stands.
    for(const [a,b,top] of westBorder){
      const count=Math.ceil((b-a)/.91)
      for(let i=0;i<count;i++){
        const v=a+(b-a)*(i+.5)/count
        const [x,z]=plan(rowlandGrid,-77.098,v)
        const h=world.ground(x,z)-.098
        this.section(x,z,h,rowlandGrid.angle+Math.PI*.5,(b-a)/count+.016,top-h,1.831,new T.Color('#ebdabe'))
      }
    }
    for(const [x,z,h] of shrubs){
      const a=rowlandGrid.angle+x
      this.section(x,z,arcade+.37,a,2.061,h-.369,2.14,new T.Color(1.581,1.473,.806),true)
      this.section(x,z,arcade+.035,a+.27,3.019,.712,2.985,new T.Color(2.813,1.001,1.497),true)
    }
    // Pippin. The hedge follows the rising bicycle path, with the
    // lower bleacher end open to the four transverse steps.
    this.row(world,plan(pippinGrid,19.267,40.823),plan(pippinGrid,18.707,50.448),1.327,.938,undefined,true)
    for(const [u,v,x,z,d,h] of clubHedges)
      this.row(world,plan(universityClubGrid,u,v),plan(universityClubGrid,x,z),d,h,undefined,true,true)
    this.row(world,plan(airbGrid,-50.396,-3.818),plan(airbGrid,-50.396,-.051),.831,1.652,16.706)
    this.row(world,plan(airbGrid,-50.425,.095),plan(airbGrid,-47.923,.095),.592,1.643,16.68)
    // Behind the concrete seats the hedges turn the rounded east
    // corner. Leave the approaches to the three door banks open.
    for(const [u,v,x,z,d,h] of [
      [31.6,50.354,40.2,50.354,.858,.986],[40.2,50.354,42.54,49.18,.84,.981],
      [42.54,49.18,43.78,46.52,.884,.989],[43.78,46.52,43.78,31.427,.891,.988],
      [43.78,31.427,42.796,29.402,.899,.956],[42.796,29.402,41.296,29.12,.905,.926],
      [41.122,19.885,42.98,19.244,.893,.927],[42.98,19.244,43.78,17.58,.874,.98],
      [43.78,17.58,43.78,10.802,.873,.98],
    ])this.row(world,plan(brenEventsGrid,u,v),plan(brenEventsGrid,x,z),d,h,undefined,true)
    // The narrow strip in front of the three greenhouse hoods is
    // 1.2 metres above the sills. Leave both door aprons clear.
    this.row(world,plan(uciGreenhouseGrid,14.051,-9.174),plan(uciGreenhouseGrid,14.051,8.872),1.908,1.409,-.264)
    // Clipped groundcover follows the bank behind the west curb.
    for(const [a,b,u,v,d,h] of [
      [-43.181,-60.723,-43.181,-28.88,1.92,.531],[-45.089,-61.269,-45.089,-28.88,2.369,.521],
      [-47.165,-61.234,-47.165,-28.76,2.216,.68],[-43.741,-62.087,-37.797,-62.087,2.36,1.077],
      [-40.774,-65.39,9.543,-65.39,2.486,1.098],
    ])this.row(world,plan(crawfordHallGrid,a,b),plan(crawfordHallGrid,u,v),d,h,undefined,true,true)
    for(const [a,b,u,v,d,h] of [
      [-21.627,19.312,-7.572,19.312,2.414,1.486],[-19.625,21.014,-7.58,21.014,1.856,.88],
      [-13.96,21.777,-7.584,24.124,1.506,.983],[-17.472,36.473,-7.661,33.949,1.336,1.19],
      [-17.495,38.579,-7.639,38.579,1.475,.935],
    ])this.row(world,plan(crawfordHallGrid,a,b),plan(crawfordHallGrid,u,v),d,h,b<30?1.429:1.378,false,true)
    // The entrance walk at Bren Hall is lined by a rising hedge.
    for(const [u,v,x,z,d,h] of [
      [11.41,-33.792,11.41,-20.86,1.048,1.195],
      [11.417,-20.86,11.42,-11.347,1.049,1.242],
      [11.398,-33.603,24.62,-33.739,.983,.921],
      [18.32,-6.153,33.642,-6.147,1.432,1.195],
      [4.721,-40.872,5.633,-47.034,1.412,.807],
      [11.249,-40.376,11.116,-47.836,1.491,.826],
      [-6.52,-39.678,5.423,-40.463,1.41,.905],
      [11.233,-40.436,22.714,-41.254,1.294,.85]
    ])this.row(world,plan(brenGrid,u,v),plan(brenGrid,x,z),d,h,undefined,true)
    this.row(world,via(149.432,-13.917),via(149.432,13.92),.966,.63,undefined,true)
    for (const [u, a, b] of plantedEnds) {
      this.row(world, via(u + 0.668, a), via(u + 0.668, b), 1.522, 0.891, 3.146)
    }
    for (const [u, v, x, z, w, h] of hedged) {
      this.row(world, via(u, v), via(x, z), w, h, undefined, true)
    }
    for (const edge of clipped) {
      for (let i = 1; i < edge.length; i++) {
        const [a, b] = edge[i - 1],
          [u, v] = edge[i]
        const east = a > 0 || u > 0
        const depth = Math.abs(a - u) > Math.abs(b - v) ? 1.547 : east ? 1.412 : 0.948
        const du = Math.abs(a - u) > Math.abs(b - v) ? 0 : -Math.sign(a) * depth * 0.432
        const dv = du === 0 ? -Math.sign(b) * depth * 0.418 : 0
        this.row(
          world,
          via(roseU + a + du, roseV + b + dv),
          via(roseU + u + du, roseV + v + dv),
          depth,
          east ? 0.97 : 0.898
        )
      }
    }
    const leaves = new T.MeshLambertMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      shadowSide: T.DoubleSide,
    })
    leaves.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, sky)
      s.vertexShader =
        `uniform float windTime;
     varying vec3 shrubPos;
     ` +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
       #include <begin_vertex>
       shrubPos=(instanceMatrix*vec4(position,1.)).xyz;
       float wind=sin(2.3*windTime+shrubPos.z*2.81+shrubPos.x*.611);
       transformed.z+=.009*wind*position.y*position.y;
     `
        )
      s.fragmentShader =
        `uniform float daylight,cloud;
       uniform vec3 sunDir;
       varying vec3 shrubPos;
     ` +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        float forward=pow(max(.0,dot(sunDir,normalize(shrubPos-cameraPosition))),2.1);
        vec3 H=normalize(mat3(viewMatrix)*sunDir+normalize(vViewPosition));
        float wax=pow(max(0.,dot(normal,H)),21.);
        wax*=smoothstep(.026,.41,length(outgoingLight)/(.001+length(diffuseColor.rgb)));
        outgoingLight+=(.32*forward*diffuseColor.rgb+.248*wax)*daylight*(1.-.86*cloud);
        #include <opaque_fragment>
     `
        )
    }
    for(const rounded of [false,true])for (let i = 0; i < 3; i++) {
      const m = new T.InstancedMesh(branchSection(i,rounded), leaves, rounded?shrubs.length*2:this.rows.length)
      m.name = 'Boxwood'
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.castShadow = m.receiveShadow = true
      m.count = 0
      this.group.add(m)
      this.sets.push(m)
    }
  }
  private section(x:number,z:number,y:number,a:number,w:number,h:number,d:number,color:T.Color,rounded=false){
    const matrix=new T.Matrix4().makeRotationY(-a).scale(new T.Vector3(w,h,d))
    const center=new T.Vector3(x,y,z)
    this.rows.push({matrix:matrix.setPosition(center),center,color,rounded})
  }
  private row(
    world: Campus,
    a: [number, number],
    b: [number, number],
    depth: number,
    height: number,
    base?: number,
    under = false,
    loose = false
  ) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1]
    const length = Math.hypot(dx, dz)
    const rng = random(2069 + Math.round(a[0] * 1000))
    const count = Math.ceil(length / 0.92)
    for (let i = 0; i < count; i++) {
      const x = a[0] + dx * ((i + 0.5) / count),
        z = a[1] + dz * ((i + 0.5) / count)
      const p = new T.Object3D()
      p.position.set(x, base ?? (under ? world.ground(x, z) - 0.053 : world.deck(x, z) - 0.08), z)
      p.rotation.y = -Math.atan2(dz, dx) + (rng() < 0.5 ? Math.PI : 0)
      p.scale.set(length / count, height * (0.987 + 0.053 * rng()), depth)
      if(loose){
        // Overlap the irregular crowns. The taller shrubs at the south
        // windows have open stems below the first branches.
        const lift=height>1.28&&height<2?height*(.233+.143*rng()):0
        p.position.x+=(rng()-.5)*.169
        p.position.z+=(rng()-.5)*.164
        p.position.y+=lift-.033
        p.rotation.y+=(rng()-.5)*1.181
        p.scale.x*=1.119+.331*rng()
        p.scale.y=(p.scale.y-lift)*(.881+.193*rng())
        p.scale.z*=.842+.295*rng()
      }
      p.updateMatrix()
      this.rows.push({
        matrix: p.matrix,
        center: p.position,
        color: new T.Color('#f7ffeb').multiplyScalar(0.932 + 0.124 * rng()),
      })
    }
  }
  update(position: V, tier: number) {
    if (tier === this.tier && this.last.distanceToSquared(position) < 0.55) return
    this.last.copy(position)
    this.tier = tier
    for (const m of this.sets) m.count = 0
    for (const { center, matrix, color, rounded } of this.rows) {
      const d = position.distanceToSquared(center)
      if (d > (tier ? 205 : 72) ** 2) continue
      const k = d < [0, 1.5, 3.1, 7.3, 11][tier] ** 2 ? 2 : d < [0, 9, 13, 21, 32][tier] ** 2 ? 1 : 0
      const m = this.sets[rounded?k+3:k]
      m.setMatrixAt(m.count, matrix)
      m.setColorAt(m.count++, color)
    }
    for (const m of this.sets) {
      m.visible = m.count > 0
      if (!m.visible) continue
      m.instanceMatrix.needsUpdate = m.instanceColor!.needsUpdate = true
      m.computeBoundingSphere()
    }
  }
}
