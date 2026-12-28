import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readDaylight } from '../scripts/daylight.mjs'
import { fileURLToPath } from 'node:url'
import { inflateSync } from 'node:zlib'
import { Group, MeshBasicMaterial, PerspectiveCamera, RGFormat, RGBAFormat, Vector3, Vector4 } from 'three'
import { modules, createCampus } from './load.mjs'

const [
  { Campus },
  { Batch, GLASS, SANDSTONE, FORMED, ALUMINUM, CONCRETE },
  { createBuildings },
  { plazas },
  { applyDaylight, ambientMap, hasSolarPaths, skyMoments, unpackSky },
  { distribution },
  { solarWeights },
  { FacadePlanes, reflectedCamera, cropMirror },
] = await modules(
  'world/campus',
  'world/mesh',
  'world/buildings',
  'world/plazas',
  'world/skylight',
  'world/skyDistribution',
  'world/solarExchange',
  'world/reflection'
)
const world = createCampus(Campus)
const mat = new MeshBasicMaterial()

test('the continuous solar transfer weights retain unit energy from sunrise to sunset',()=>{
  const a=new Vector4(),b=new Vector4()
  for(let i=0;i<=180;i++){
    const t=i*Math.PI/180
    const dir=new Vector3(Math.cos(t),Math.sin(t),.272).normalize()
    solarWeights(dir,a,b)
    const weights=a.toArray().concat(b.toArray())
    assert.ok(weights.every(w=>w>=0&&w<=1))
    assert.ok(Math.abs(weights.reduce((p,q)=>p+q)-1)<1e-7)
    if(i===0)assert.ok(a.x>.51)
    if(i===90)assert.ok(b.z>.7)
    if(i===180)assert.ok(b.x>.51)
  }
})

test('the signed sky moments are filtered about a neutral point in all four channels',()=>{
  const field=unpackSky(Uint8Array.of(0,0x97,0x79, 0,0x79,0x97),3,1)
  assert.deepEqual([...field.image.data], [128,128,128,128, 255,1,1,255, 1,255,255,1])
  assert.throws(()=>unpackSky(new Uint8Array(3),1,1),/Incomplete/)
  const sun=new Vector3(1,.09,0).normalize()
  const west=new Vector3(.23,0,0).applyMatrix3(distribution(sun,0,1))
  assert.ok(west.x>west.y && west.y>west.z && west.z>0)
  for(const cloud of [0,.29,.77,1]){
    const upward=new Vector3().applyMatrix3(distribution(sun,cloud,1))
    assert.ok(upward.lengthSq()===0)
  }
  assert.equal(new Vector3(1,1,1).applyMatrix3(distribution(sun,1,1)).length(),0)
  assert.equal(new Vector3(1,1,1).applyMatrix3(distribution(sun,0,0)).length(),0)
})

test('rounded members preserve positions, glass divisions and metre-scaled paving UVs', () => {
  function member(finish) {
    const m = new Batch()
    m.box(26.28, 15.393, -8.09, 7.62, .85, .25, '#ede5dc', -.135534, finish, 5, 2)
    return m
  }
  const glass = member(GLASS)
  for (const finish of [0, ALUMINUM, SANDSTONE, FORMED]) {
    const m = member(finish)
    assert.deepEqual(m.pos, glass.pos)
    assert.deepEqual(m.normals, glass.normals)
    for (let i = 0; i < 48; i += 8)
      assert.deepEqual(Array.from(m.uv.slice(i, i+8)), [0,0,0,-1,-1,-1,-1,0])
  }
  close(glass.uv[4] - glass.uv[0], 5)
  close(glass.uv[3] - glass.uv[1], 2)
  const pavement = member(CONCRETE)
  close(pavement.uv[36], 7.62)
  close(pavement.uv[35], .25)
  function close(a, b) {
    assert.ok(Math.abs(a - b) < .00001)
  }
})

test('the daylight bake matches all static architecture and plaza positions', () => {
  const raw = inflateSync(readDaylight(fileURLToPath(new URL('../public/data/', import.meta.url))).bytes)
  const data = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)
  const group = createBuildings(world, mat, false),
    b = new Batch()
  plazas(world, b, [])
  const floor = b.mesh(mat)
  floor.name = 'Plaza'
  group.add(floor)
  assert.equal(
    applyDaylight(data, [group]),
    group.children.length,
    'Regenerate with node scripts/skylight.mjs'
  )
  assert.equal(ambientMap.value.image.width, 4096)
  assert.equal(ambientMap.value.image.height, 4096)
  let mapped = 0
  for (const m of group.children) {
    const { position, dayTexel } = m.geometry.attributes
    assert.equal(dayTexel.count, position.count)
    const a = dayTexel.array
    for (let i = 0; i < a.length; i += 2) {
      if (!a[i]) continue
      mapped++
      if (a[i] > 4096 || a[i + 1] < 1 || a[i + 1] > 4096) assert.fail('invalid daylight coordinates')
    }
  }
  assert.ok(mapped > 850000)
  const field = ambientMap.value.image.data
  const channels = ambientMap.value.format === RGBAFormat ? 4 : ambientMap.value.format === RGFormat ? 2 : 1
  const at = (x, z) => field[channels * ((z + 512) * 4096 + x + 512)]
  if (channels >= 2) {
    let lit = 0, bounced = 0
    for (const m of group.children) {
      const { position, bounceTexel } = m.geometry.attributes
      assert.equal(position.count, bounceTexel.count)
      const uv = bounceTexel.array
      for (let i = 0; i < uv.length; i += 2) {
        if (!uv[i]) continue
        const x = uv[i] - 1, z = uv[i + 1] - 1
        if (x > 2047 || z > 2047 || z < 0) assert.fail('invalid transfer coordinates')
        const offset = channels * (4096 * z + x) + 1
        if (field[offset + channels * (2048 * 4096 + 2048)] > 32) lit++
        if (field[offset] > 16) bounced++
      }
    }
    assert.ok(lit > 40000)
    assert.ok(bounced > 40000)
  }
  assert.ok(at(-2, 23) > at(140, -275) + 57)
  if(new Uint32Array(data,0,1)[0]===0x37494355){
    const {width,height,data:aperture}=skyMoments.value.image
    assert.equal(width,2048)
    assert.equal(height,2048)
    let west=0, east=0, low=0, high=0
    for(let i=0;i<aperture.length;i+=4*19){
      if(aperture[i]<97)west++
      if(aperture[i]>159)east++
      if(aperture[i+2]<106)high++
      if(aperture[i+2]>150)low++
    }
    for(const n of [west,east,high,low])assert.ok(n>1800)
  }
  if(channels===4){
    assert.equal(hasSolarPaths.value,1)
    let east=0, west=0, independent=0
    for(let i=0;i<2048*2048;i+=11){
      const p=4*(4096*(i>>11)+(i&2047))
      const e=field[p+2],w=field[p+3]
      if(e>34)east++
      if(w>34)west++
      if(Math.abs(e-w)>17)independent++
      assert.equal(e%17,0)
      assert.equal(w%17,0)
    }
    assert.ok(east>1600 && west>1600 && independent>1600)
  }
})
test('opaque walls occlude panes when choosing a surface for reflections', () => {
  const make = (solid) => {
    const g = new Batch()
    g.box(0, 1, 0, 14, 11, 0.3, 'white', 0, GLASS, 5)
    if (solid) g.box(0, 1, 2, 14, 11, 0.3, 'white')
    const m = g.mesh(mat)
    m.name = 'Buildings'
    const group = new Group()
    group.add(m)
    const f = new FacadePlanes()
    f.survey(group)
    return f
  }
  const c = new PerspectiveCamera(45, 1, 0.08, 4000)
  c.position.set(0, 1, 5)
  assert.ok(make(false).choose(c, 40))
  assert.equal(make(true).choose(c, 40), undefined)
  c.rotateY(Math.PI)
  assert.equal(make(false).choose(c, 40), undefined)
})
test('a glazed court allocates distinct projections to its visible wings', () => {
  const g=new Batch()
  // One reflected wall with a narrow reveal, and two side walls.
  g.box(-1.51,2,0,3,6,.15,'white',0,GLASS,2)
  g.box(1.51,2,.08,3,6,.15,'white',0,GLASS,2)
  for (const sign of [-1,1]) g.box(sign*3.18,2,3.2,.15,6,6.35,'white',0,GLASS,3)
  const m=g.mesh(mat)
  m.name='Buildings'
  const f=new FacadePlanes()
  f.survey(new Group().add(m))
  const c=new PerspectiveCamera(65,1.78,.08,400)
  c.position.set(.18,1.62,7.1)
  const list=f.rank(c,60)
  assert.equal(list.length,3)
  assert.deepEqual(list.map(w=>Math.round(w.nx)||0).sort((a,b)=>a-b),[-1,0,1])
  assert.equal(f.rank(c,.6).length,0)
})
test('a single mirror projection covers all UHD tiles and clips the space behind the pane', () => {
  for (const normal of [new Vector3(0, 1, 0), new Vector3(0.8, 0, 0.6)]) {
    const eye = new Vector3(7, 5, 7)
    const d = 1.74
    const focus = eye
      .clone()
      .addScaledVector(normal, d - normal.dot(eye))
      .add(new Vector3(0.02, 0.01, -1))
    const a = new PerspectiveCamera(67, 16 / 9, 0.08, 42000),
      b = new PerspectiveCamera()
    a.position.copy(eye)
    a.lookAt(focus)
    a.updateMatrixWorld()
    const projections = []
    for (const x of [-112, 1168, 2448]) {
      a.setViewOffset(3840, 2160, x, -112, 1504, 1304)
      assert.ok(reflectedCamera(a, normal, d, b))
      assert.ok(Math.abs(b.position.dot(normal) + eye.dot(normal) - 2 * d) < 1e-7)
      const p = eye.clone().addScaledVector(normal, d - normal.dot(eye))
      assert.ok(p.clone().addScaledVector(normal, 0.1).project(b).z > -1)
      assert.ok(p.clone().addScaledVector(normal, -0.1).project(b).z < -1)
      projections.push(b.projectionMatrix.clone())
    }
    assert.ok(projections.every((m) => m.equals(projections[0])))
  }
})

test('the mirror crops to all compatible windows without moving reflected samples', () => {
  const group = new Group()
  const b = new Batch()
  b.box(-3, 2, 0, 2.2, 2, 0.16, 'white', 0, GLASS)
  b.box(0.75, 3.5, -0.7, 2.7, 2, 0.16, 'white', 0, GLASS)
  b.box(0, 3, 55, 55, 45, 0.2, 'white', 0, GLASS)
  const mesh = b.mesh(mat)
  mesh.name = 'Buildings'
  group.add(mesh)
  const f = new FacadePlanes()
  f.survey(group)
  const a = new PerspectiveCamera(61, 1.8, 0.08, 1e4),
    r = new PerspectiveCamera()
  a.position.set(0, 2, 15)
  const n = new Vector3(0, 0, 1)
  assert.ok(reflectedCamera(a, n, 0.08, r))
  const clip = r.projectionMatrix.clone().multiply(r.matrixWorldInverse)
  const width = 1374,
    height = 763
  const rect = f.aperture(a.position, n, 0.08, clip, width, height)
  assert.ok(rect.x > 0 && rect.y > 0 && rect.z < width * 0.44 && rect.w < height * 0.42)
  const eye = r.clone()
  cropMirror(r, rect, width, height)
  for (const [x, y, z] of [
    [-4.1, 1, 0.08],
    [-1.9, 3, 0.08],
    [-0.6, 2.5, -0.62],
    [2.1, 4.5, -0.62],
    [-1, 3, 9],
  ]) {
    const p = new Vector3(x, y, z <= 1 ? z - 1.86 * (z - 0.08) : z)
    const full = p.clone().project(eye)
    const partial = p.clone().project(r)
    assert.ok(Math.abs(partial.x) < 1 && Math.abs(partial.y) < 1)
    assert.ok(Math.abs(rect.x + (partial.x + 1) * 0.5 * rect.z - (full.x + 1) * width * 0.5) < 1e-8)
    assert.ok(Math.abs(rect.y + (partial.y + 1) * 0.5 * rect.w - (full.y + 1) * height * 0.5) < 1e-8)
    assert.ok(Math.abs(full.z - partial.z) < 1e-10)
  }
  assert.ok(reflectedCamera(a, n, 0.08, r))
  assert.ok(eye.projectionMatrix.equals(r.projectionMatrix))
  assert.deepEqual(f.aperture(a.position, new Vector3(0, 1, 0), 0.08, clip, width, height).toArray(), [
    0,
    0,
    width,
    height,
  ])
})
