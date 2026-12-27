import * as T from 'three'
import { type Campus } from './campus'
import { type SkyUniforms } from './materials'
import { atlas } from './textures'
import { Batch } from './mesh'
import { placement } from './craft'
import { flagSites } from './terraces'

const axis = 0.368,
  collar = 13.384,
  fall = 1.746,
  anchor = 0.144
const cols = 54,
  rows = 26

// Rounded spun base, cleat, two halyard lines and cast finial at each of
// the OSM flagpole nodes. The centre of the court remains walkable.
export function standards(g: Batch, world: Campus) {
  for (const [x, z] of flagSites) {
    const y = world.deck(x, z)
    const f = placement(x, y, z, axis)
    const b = g.frame(x, y, z, axis)
    const iron = '#514944',
      bronze = '#766653',
      cord = '#9b9385'
    g.cylinder(...f(0, -0.08, 0), 0.343, 0.133, '#aea394', 20, 0.328)
    g.cylinder(...f(0, 0.054, 0), 0.239, 0.039, bronze, 18, 0.202)
    g.cylinder(...f(0, 0.089, 0), 0.187, 0.136, iron, 18, 0.118)
    g.cylinder(...f(0, 0.16, 0), 0.11, 13.344, iron, 16, 0.051)
    g.cylinder(...f(0, 13.493, 0), 0.083, 0.071, bronze, 16, 0.088)
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 0.25
      g.cylinder(...f(Math.cos(a) * 0.209, 0.084, Math.sin(a) * 0.209), 0.015, 0.023, '#89806f', 6)
    }
    b(0.119, 1.279, 0, 0.069, 0.237, 0.067, bronze)
    for (const k of [-1, 1]) {
      const a = f(0.119, 1.269, k * 0.021),
        c = f(0.136, 13.448, k * 0.012)
      g.rod(a, c, 0.0056, cord, 5)
      g.rod(f(0.07, 13.486, k * 0.01), c, 0.017, bronze, 6)
      g.rod(f(0.13, 1.29 + k * 0.085, 0), f(0.19, 1.29 + k * 0.162, 0), 0.018, bronze, 7)
      const v = collar - (k < 0 ? fall - 0.03 : 0.03)
      g.rod(f(0.097, v, 0), f(0.188, v, 0), 0.009, '#c2ac7d', 6)
    }
    for (let j = 0; j < 10; j++) {
      const a = j * 0.31415927
      g.cylinder(
        ...f(0, 13.672 - 0.118 * Math.cos(a), 0),
        Math.sin(a) * 0.118,
        0.118 * (Math.cos(a) - Math.cos(a + 0.31415927)),
        '#e8b350',
        16,
        0.118 * Math.max(0, Math.sin(a + 0.31415927))
      )
    }
  }
}

function fabric(map: T.Texture, sky: SkyUniforms) {
  const m = new T.MeshLambertMaterial({ map, color: '#f4f0e9', side: T.DoubleSide, shadowSide: T.DoubleSide })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sky)
    s.fragmentShader =
      `
    uniform vec3 sunDir;
    uniform float daylight,cloud;
   ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
       vec2 thread = vMapUv*vec2(810.,540.);
       float detail=1.-smoothstep(.106,.578,max(fwidth(thread.x),fwidth(thread.y)));
       float weave=cos(thread.x*6.283)*sin(thread.y*6.283);
       vec3 eye=normalize(vViewPosition);
       vec3 sun=mat3(viewMatrix)*sunDir;
       float opposite=max(.0,-dot(normal,sun));
       float lit=(.12+.72*opposite)*daylight*(1.-cloud*.74);
       outgoingLight+=diffuseColor.rgb*lit*.67;
       outgoingLight+=vec3(.046,.037,.021)*pow(1.-max(.0,dot(eye,normal)),3.)*daylight;
       outgoingLight*=1.+detail*weave*.112;
       #include <opaque_fragment>
   `
      )
  }
  return m
}

// Integrate the tangent of the cloth across each row. The segment length is
// fixed even when the free edge sags and several ripples travel along the fly.
// No history is needed, so frozen time or a tiled photo has identical folds.
export function drape(g: T.PlaneGeometry, width: number, t: number, cloud: number) {
  const p = g.attributes.position
  const gust = 0.43 + 0.36 * Math.sin(0.627 * t + 0.4) + 0.144 * Math.cos(1.913 * t) + 0.072 * cloud
  const pull = 0.289 + 0.315 * (1 - gust)
  const tail = 0.76 * Math.sin(0.827 * t) + 0.26 * Math.sin(2.18 * t)
  for (let j = 0; j <= rows; j++) {
    const v = j / rows
    let x = anchor,
      y = -v * fall,
      z = 0
    p.setXYZ(j * (cols + 1), x, y, z)
    const sag = pull + 0.145 * v
    const dx = width / cols
    for (let i = 1; i <= cols; i++) {
      const s = (i - 0.5) / cols
      const distance = s * width
      const a = distance * 4.77 - 4.258 * t + 0.91 * v + 0.36 * Math.sin(v * 5.7 + 0.87 * t)
      const b = distance * 8.96 - 8.66 * t - 1.349 * v
      const crest = Math.sin(a)
      const turn =
        0.132 * tail +
        (0.439 + 0.36 * s) * crest +
        (0.098 + 0.162 * s) * Math.sin(b) +
        0.192 * Math.cos(2.573 * distance - 3.5 * t + v * 1.6)
      const tilt =
        -sag * Math.sqrt(s) +
        0.069 * Math.sin(a + 0.57) +
        0.043 * Math.sin(b + 0.49) +
        0.153 * s * Math.cos(t * 2.24 + v)
      x += dx * Math.cos(turn) * Math.cos(tilt)
      y += dx * Math.sin(tilt)
      z += dx * Math.sin(turn) * Math.cos(tilt)
      p.setXYZ(j * (cols + 1) + i, x, y, z)
    }
  }
  p.needsUpdate = true
  g.computeVertexNormals()
}
export function newCloth() {
  const geo = new T.PlaneGeometry(1, 1, cols, rows)
  geo.boundingSphere = new T.Sphere(new T.Vector3(1.535, -1.31, 0), 3.48)
  ;(geo.attributes.position as T.BufferAttribute).setUsage(T.DynamicDrawUsage)
  ;(geo.attributes.normal as T.BufferAttribute).setUsage(T.DynamicDrawUsage)
  return geo
}
export class FlagCourt {
  readonly group = new T.Group()
  private flags: T.PlaneGeometry[] = []
  private time = NaN
  private cloud = NaN
  constructor(
    world: Campus,
    private sky: SkyUniforms
  ) {
    this.group.name = 'Flagpoles'
    for (const [x, z, code] of flagSites) {
      const geo = newCloth(),
        flag = new T.Mesh(geo, fabric(atlas[code], sky))
      flag.name = code === 'bear' ? 'California' : 'United States'
      flag.position.set(x, world.deck(x, z) + collar, z)
      flag.rotation.y = -axis
      flag.castShadow = flag.receiveShadow = true
      this.group.add(flag)
      this.flags.push(geo)
    }
  }
  update(eye: T.Vector3) {
    const u = this.sky
    const t = u.windTime.value
    this.group.visible = (eye.x - 174) ** 2 + (eye.z + 232) ** 2 < 450 ** 2
    if (!this.group.visible || (t === this.time && this.cloud === u.cloud.value)) return
    this.time = t
    this.cloud = u.cloud.value
    for (let i = 0; i < this.flags.length; i++)
      drape(this.flags[i], fall * (flagSites[i][2] === 'union' ? 1.9 : 1.5), t + i * 0.95, this.cloud)
  }
}
