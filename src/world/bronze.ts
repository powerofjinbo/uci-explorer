import * as T from 'three'
import { clamp, TAU } from './campus'
import { roseU, roseV, plinthFloor } from './roseLayout'
import { gateway, via } from './terraces'
import { skyFunctions } from './atmosphere'
import { skyMaps } from './textures'
import type { SkyUniforms } from './materials'
import type { XYZ } from './mesh'

// A small interpretive study of the shape in the Wilkening garden.
// The drapery is a continuous surface. Raised folds fan out over the
// shoulders, with a separate pair of tapered, crossed forearms.
class Casting {
  private xyz: number[] = []
  private paint: number[] = []
  private indices: number[] = []
  private row(p: T.Vector3, color: T.Color, n: number) {
    const i = this.xyz.length / 3
    this.xyz.push(p.x, p.y, p.z)
    this.paint.push(color.r, color.g, color.b)
    if (i >= n && n > 0) {
      const j = i - n,
        k = i + (i % n === n - 1 ? 1 - n : 1)
      this.indices.push(j, i, k, j, k, k - n)
    }
  }
  robe() {
    const n = 122,
      m = 142
    for (let v = 0; v <= m; v++) {
      // Compress the final rows to avoid a crease at the crown.
      const h = Math.sin((v / m) * 1.5702)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          front = Math.sin(a),
          side = Math.cos(a)
        const light = 1 - 0.21 * (1 - h) ** 4
        const droop = (0.19 * front * front + 0.095 * front + 0.041 * side) * Math.pow(1 - h, 0.53)
        const wave = h + droop + 0.033 * Math.sin(4 * a + h * 9) + 0.024 * Math.sin(6 * a + h * 2.9)
        const phase = wave * TAU * 5.37 + 0.54 * Math.sin(5.1 * wave)
        const covered = 1 - clamp((wave - 0.771) * 14)
        const roll = Math.sin(phase) + 0.42 * Math.sin(phase * 2.1 - 1.4) + 0.16 * Math.sin(phase * 4.4)
        const ridge = covered * (0.018 * roll - 0.008 * Math.cos(phase * 2.93))
        const contour = Math.sqrt(Math.max(0.0, 1 - h ** 3.14))
        const radius = (1 - 0.164 * h + 0.052 * Math.cos(9.4 * h)) * contour
        const base = 1 + Math.cos(3 * a + 4 * h) * 0.089 + Math.cos(5 * a - 2 * h) * 0.034
        const x = (radius * 0.337 * base + ridge) * side + 0.024 * (1 - h)
        const z =
          (0.423 * radius * (0.96 - 0.029 * front) + ridge) * front -
          0.021 -
          0.14 * h +
          0.029 * Math.cos(4.41 * h)
        const y =
          h * 0.598 +
          0.027 * Math.cos(2 * a + 0.4) * h * contour +
          0.018 * Math.sin(4 * a - h) * contour * h +
          0.6 * ridge -
          0.022
        const p = new T.Vector3(x, y, z)
        const tone = new T.Color('#514139').lerp(
          new T.Color('#2b3b3b'),
          clamp(0.39 + 0.138 * Math.sin(4 * a + 5 * h) - 0.114 * roll * covered)
        )
        tone.multiplyScalar(light * (1 + covered * 0.268 * roll) * (0.54 + 0.48 * clamp(h * 4)))
        this.row(p, tone, n)
      }
    }
    const p = this.xyz.length / 3 - 1
    for (let i = 0; i < n - 2; i++) this.indices.push(p, p - 1 - i, p - 2 - i)
  }
  taper(points: [...XYZ, number][], tint: string, div = 24, n = 18, pleats = false) {
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
    const radii = new T.CatmullRomCurve3(points.map(([, , , r], i) => new T.Vector3(i, r, 0)))
    const frame = curve.computeFrenetFrames(div, false)
    const first = this.xyz.length / 3
    for (let j = 0; j <= div; j++) {
      const q = j / div
      const center = curve.getPointAt(q)
      const edge = radii.getPoint(q).y
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU
        const w = q * 22.621 + Math.sin(a * 2 + q * 4.2) * 0.731 + Math.cos(a * 4 - q * 4) * 0.292
        const t = pleats
          ? Math.sin(w) + 0.387 * Math.cos(2 * w + 1.71) + 0.163 * Math.cos(4 * w)
          : 0.083 * Math.cos(4 * a + q * 9.1)
        const delta = edge * (1 + 0.117 * t)
        const spot = center
          .clone()
          .addScaledVector(frame.normals[j], delta * Math.cos(a))
          .addScaledVector(frame.binormals[j], delta * Math.sin(a))
        const color = new T.Color(tint).multiplyScalar(
          (0.681 + 0.334 * clamp(spot.y * 6)) * (0.921 + 0.085 * Math.cos(3 * a + q * 7)) * (1 + 0.147 * t)
        )
        this.xyz.push(spot.x, spot.y, spot.z)
        this.paint.push(color.r, color.g, color.b)
        if (!j) continue
        const k = first + j * n + i,
          l = first + j * n + ((i + 1) % n)
        this.indices.push(k - n, l, k, k - n, l - n, l)
      }
    }
  }
  arms() {
    const cast = '#584837'
    // Overlapping rolls span the shoulder into the arm instead of ending
    // the tube with a visible cut at the front of the drapery.
    for (const s of [-1, 1]) {
      this.taper(
        [
          [0.107 * s, 0.319, -0.088, 0.036],
          [0.18 * s, 0.308, 0.061, 0.139],
          [0.229 * s, 0.241, 0.17, 0.126],
          [0.276 * s, 0.168, 0.23, 0.114],
          [0.31 * s, 0.108, 0.296, 0.092],
          [0.296 * s, 0.092, 0.326, 0.041],
        ],
        '#4a3d38',
        69,
        46,
        true
      )
    }
    this.taper(
      [
        [-0.149, 0.29, 0.059, 0.062],
        [-0.226, 0.215, 0.168, 0.078],
        [-0.309, 0.071, 0.322, 0.076],
        [-0.232, 0.059, 0.396, 0.062],
        [-0.081, 0.055, 0.488, 0.047],
        [0.093, 0.053, 0.564, 0.035],
        [0.146, 0.066, 0.603, 0.05],
        [0.182, 0.042, 0.649, 0.039],
        [0.19, 0.021, 0.655, 0.004],
      ],
      cast,
      36
    )
    this.taper(
      [
        [0.149, 0.272, 0.041, 0.061],
        [0.236, 0.218, 0.163, 0.077],
        [0.342, 0.089, 0.292, 0.081],
        [0.283, 0.064, 0.349, 0.073],
        [0.112, 0.086, 0.406, 0.061],
        [-0.029, 0.114, 0.464, 0.042],
        [-0.079, 0.113, 0.467, 0.045],
        [-0.104, 0.099, 0.484, 0.013],
      ],
      cast,
      32
    )
    for (let i = 0; i < 4; i++) {
      const x = -0.111 + i * 0.0235,
        z = 0.457 + 0.013 * i
      this.taper(
        [
          [x, 0.116, z - 0.029, 0.008],
          [x - 0.016, 0.137, z + 0.019, 0.014],
          [x - 0.029, 0.127, z + 0.053, 0.013],
          [x - 0.042, 0.091, z + 0.072, 0.011],
          [x - 0.044, 0.077, z + 0.072, 0.004],
        ],
        '#664933',
        12,
        10
      )
      const u = 0.128 + i * 0.021,
        r = 0.647 - i * 0.014
      this.taper(
        [
          [u - 0.012, 0.058, r - 0.055, 0.013],
          [u + 0.015, 0.077, r - 0.014, 0.017],
          [u + 0.026, 0.062, r + 0.013, 0.016],
          [u + 0.019, 0.022, r + 0.016, 0.012],
          [u + 0.009, 0.014, r + 0.01, 0.002],
        ],
        '#594537',
        13,
        10
      )
    }
    this.taper(
      [
        [0.115, 0.074, 0.578, 0.021],
        [0.143, 0.093, 0.608, 0.016],
        [0.169, 0.089, 0.632, 0.015],
        [0.19, 0.074, 0.639, 0.007],
      ],
      '#644e39',
      12,
      12
    )
  }
  finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.paint, 3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    return g
  }
}

export function gardenBronze(sky: SkyUniforms) {
  const cast = new Casting()
  cast.robe()
  cast.arms()
  const g = cast.finish()
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    shadowSide: T.DoubleSide,
  })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, sky, skyMaps)
    s.fragmentShader =
      skyFunctions +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
       vec3 eye=normalize(vViewPosition);
       vec3 reflection=reflect(-eye,normal)*mat3(viewMatrix);
       vec3 light=lightSky(reflection,4.83);
       vec3 bounce=mix(vec3(.016,.024,.019)*daylight,light,smoothstep(.016,.38,reflection.y));
       float facing=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
       float sun=pow(max(dot(reflection,sunDir),0.),109.);
       float open=smoothstep(.12,.54,length(outgoingLight)/max(.004,length(diffuseColor.rgb)));
       vec3 gilding=mix(vec3(.99,.721,.432),vec3(.97,1.,.93),.289+.691*facing);
       outgoingLight=outgoingLight*.697+gilding*bounce*(.15+.312*facing);
       outgoingLight+=gilding*sun*open*daylight*(1.-.936*cloud)*1.73;
       #include <opaque_fragment>
    `
      )
  }
  const m = new T.Mesh(g, material)
  const [x, z] = via(roseU, roseV)
  m.position.set(x, plinthFloor + 0.395, z)
  m.rotation.y = -(Math.atan2(gateway.s, gateway.c) + Math.PI - 0.124)
  m.name = 'Garden bronze study'
  m.castShadow = m.receiveShadow = true
  return m
}
