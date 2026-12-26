import * as T from 'three'
import { Campus, random, clamp, lerp, pick } from './campus'
import { atlas } from './paint'
import { Batch } from './mesh'

function groundMaterial(world: Campus, grain: T.Texture, small: boolean) {
  function asMap(c: HTMLCanvasElement) {
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return t
  }
  const map = asMap(atlas(world, false, small ? 2 / 3 : 4 / 3))
  const core = asMap(atlas(world, false, small ? 2 : 3, 1024))
  const mat = new T.MeshLambertMaterial({ map })
  mat.onBeforeCompile = (s) => {
    s.uniforms.core = { value: core }
    s.uniforms.noiseMap = { value: grain }
    s.vertexShader =
      'varying vec2 geoPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      geoPos=position.xz;
    `
      )
    s.fragmentShader =
      `
      varying vec2 geoPos;
      uniform sampler2D core;
      uniform sampler2D noiseMap;
    ` +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec2 p=geoPos;
      vec2 u=vec2(p.x,-p.y)/1024.+.5;
      float k=1.-smoothstep(497.,511.,max(abs(p.x),abs(p.y)));
      vec3 c=mix(diffuseColor.rgb,texture2D(core,u).rgb,k);
      // Grass blades and concrete aggregate at three spatial frequencies.
      vec3 a=texture2D(noiseMap,p*.00021).rgb-.5;
      vec3 b=texture2D(noiseMap,p*.0042).rgb-.5;
      vec3 v=texture2D(noiseMap,p*.067).rgb-.5;
      float grass=smoothstep(.018,.121,c.g-c.r);
      float walk=smoothstep(.29,.53,c.r)*(1.-grass);
      vec2 f=p*.67;
      vec2 line=abs(fract(f)-.5)/max(fwidth(f),vec2(.001));
      float grout=(1.-smoothstep(.05,.8,min(line.x,line.y)))*(1.-smoothstep(0.,.35,fwidth(f.x)));
      c*=1.+(.14+.21*grass)*v.x+(.05+.18*grass)*b.z+(.04+.22*grass)*a.x;
      c+=grass*(a.y*.05+b.x*.036)*vec3(.8,.66,.37);
      c*=1.-walk*grout*.17;
      diffuseColor.rgb=max(vec3(.002),c);
    `
      )
  }
  return mat
}

export function createGround(world: Campus, grain: T.Texture, small: boolean) {
  const group = new T.Group(),
    mat = groundMaterial(world, grain, small)
  group.name = 'University terrain'
  const simple = new T.MeshLambertMaterial({ map: mat.map })
  if (mat.map) mat.map.anisotropy = 1
  // Chunking keeps most of the grid outside the viewing frustum at ground level.
  const size = 256,
    step = 4,
    n = size / step
  const shared: number[] = []
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * (n + 1) + i
      shared.push(k, k + n + 1, k + 1, k + n + 1, k + n + 2, k + 1)
    }
  const index = new T.Uint16BufferAttribute(shared, 1)
  // Maintain the full one-sample border even on the reduced grid. This
  // stitches a distant tile to either of its neighbours without cracks.
  const far: number[] = [],
    stride = 8
  const ix = (x: number, z: number) => z * (n + 1) + x
  for (let z = 0; z < n; z += stride)
    for (let x = 0; x < n; x += stride) {
      const loop: number[] = []
      for (let j = 0; j < stride; j += x === 0 ? 1 : stride) loop.push(ix(x, z + j))
      for (let j = 0; j < stride; j += z + stride === n ? 1 : stride) loop.push(ix(x + j, z + stride))
      for (let j = 0; j < stride; j += x + stride === n ? 1 : stride)
        loop.push(ix(x + stride, z + stride - j))
      for (let j = 0; j < stride; j += z === 0 ? 1 : stride) loop.push(ix(x + stride - j, z))
      const middle = ix(x + stride / 2, z + stride / 2)
      for (let j = 0; j < loop.length; j++) far.push(middle, loop[j], loop[(j + 1) % loop.length])
    }
  const reduced = new T.Uint16BufferAttribute(far, 1)
  const { left, top, width, depth } = world
  for (let z = top; z < top + depth; z += size)
    for (let x = left; x < left + width; x += size) {
      const g = new T.BufferGeometry(),
        pos: number[] = [],
        uv: number[] = [],
        norm: number[] = []
      for (let j = 0; j <= n; j++)
        for (let i = 0; i <= n; i++) {
          const u = x + i * step,
            v = z + j * step
          pos.push(u, world.ground(u, v), v)
          uv.push((u - left) / width, 1 - (v - top) / depth)
          const dx = world.ground(u - step, v) - world.ground(u + step, v)
          const dz = world.ground(u, v - step) - world.ground(u, v + step)
          const l = Math.hypot(dx, step * 2, dz)
          norm.push(dx / l, (step * 2) / l, dz / l)
        }
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(index)
      const mesh = new T.Mesh(g, mat)
      mesh.userData.farIndex = reduced
      mesh.userData.lite = simple
      mesh.userData.main = mat
      mesh.userData.fullIndex = index
      mesh.receiveShadow = true
      group.add(mesh)
    }
  return group
}

export function distanceScene(world: Campus, sky: { fogTint: { value: T.Color } }) {
  const group = new T.Group()
  group.name = 'Orange County horizon'
  const { left, top, width, depth } = world
  // Coarse public terrain surrounding the one-metre survey. Mesh resolution
  // increases at the transition to campus. The coast is clipped at sea level.
  const bands = [
    ...Array.from({ length: 32 }, (_, i) => i * 96),
    ...Array.from({ length: 43 }, (_, i) => 3072 + i * 180 + i * i * 11.55),
  ]
  const grid = [
    ...bands
      .slice(1)
      .reverse()
      .map((a) => -a),
    ...bands,
  ]
  const n = grid.length,
    rng = random(1789)
  const pos: number[] = [],
    col: number[] = [],
    indices: number[] = []
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = grid[i] + 256,
        z = grid[j],
        d = Math.max(Math.abs(x - 256) - width / 2, Math.abs(z) - depth / 2)
      const h = world.farHeight(x, z),
        mix = clamp((d - 50) / 220)
      const y = lerp(
        world.ground(x, z) - 3.5,
        Math.max(-24, h) * (1.06 + clamp((d - 3300) / 4400) * 0.48),
        mix
      )
      pos.push(x, y, z)
      const color = new T.Color(
        h < -24.8
          ? '#4a88a4'
          : h > 90
            ? pick(rng, ['#a99877', '#9e976c', '#96896a'])
            : pick(rng, ['#ada48b', '#9fa48a', '#b6ad97', '#9ba088'])
      )
      if (d < 150) color.lerp(new T.Color('#9baf64'), 0.67)
      col.push(color.r, color.g, color.b)
      if (
        i < n - 1 &&
        j < n - 1 &&
        !(x > left + 112 && x < left + width - 194 && z > top + 112 && z < top + depth - 194)
      ) {
        const k = j * n + i
        indices.push(k, k + n, k + 1, k + n, k + n + 1, k + 1)
      }
    }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geom.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  const terrain = new T.MeshLambertMaterial({ vertexColors: true, fog: false })
  terrain.onBeforeCompile = (s) => {
    s.uniforms.haze = sky.fogTint
    s.fragmentShader =
      'uniform vec3 haze;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float dist=length(vViewPosition);
      float air=mix(.22,.845,1.-exp(-dist*.00028));
      vec3 farTint=mix(haze,vec3(.155,.245,.347)*(.16+haze.b),smoothstep(2900.,13500.,dist)*.81);
      outgoingLight=mix(outgoingLight,farTint,air);
      #include <opaque_fragment>
    `
      )
  }
  const hills = new T.Mesh(geom, terrain)
  const reduced: number[] = []
  // Only a few pixels separate the mountains on compact framebuffers.
  // Retain the campus boundary while coarsening the outer grid.
  const nodes = grid
    .map((_, i) => i)
    .filter((i) => i % 4 === 0 || Math.abs(grid[i]) === 1536 || Math.abs(grid[i]) === 1152)
  for (let y = 0; y < nodes.length - 1; y++)
    for (let x = 0; x < nodes.length - 1; x++) {
      const j = nodes[y],
        i = nodes[x],
        a = nodes[x + 1],
        b = nodes[y + 1]
      if (grid[i] >= -width / 2 && grid[a] <= width / 2 && grid[j] >= -depth / 2 && grid[b] <= depth / 2)
        continue
      reduced.push(j * n + i, b * n + i, j * n + a, j * n + a, b * n + i, b * n + a)
    }
  hills.name = 'Surrounding terrain'
  hills.userData.fullIndex = geom.index
  hills.userData.farIndex = new T.Uint16BufferAttribute(reduced, 1)
  group.add(hills)
  const out = new Batch()
  for (let i = 0; i < 7600; i++) {
    const x = rng() * 7700 - 3850,
      z = rng() * 7400 - 3850
    if (x >= left - 6 && x < left + width + 6 && z >= top - 6 && z < top + depth + 6) continue
    if ((z > 700 && x > -630) || z > 2600 || (x < -1000 && z < -470 && z > -2100 && x > -2050)) continue
    const y = world.farHeight(x, z)
    if (y < -22 || y > 99) continue
    const h = (rng() < 0.012 && z < -1600 ? 48 : 1) + rng() * 9
    out.box(
      x,
      y + h / 2 - 5,
      z,
      17 + rng() * 27,
      h + 10,
      12 + rng() * 16,
      pick(rng, ['#c7c0af', '#d4c6ad', '#bdac9e', '#dfd1c1', '#aa8e7a']),
      0.64,
      0,
      1,
      1,
      false
    )
  }
  const town = out.mesh(terrain, false, false)
  town.name = 'Distant town'
  group.add(town)
  return group
}
