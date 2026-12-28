// Regenerate the static skylight texture with node scripts/skylight.mjs.
// Node loads the same batches as the browser, excluding DOM text. Run in a
// Python environment with numpy and embreex. The shipped app needs neither.
import { modules, createCampus } from '../tests/load.mjs'
import { MeshBasicMaterial } from 'three'
import { writeDaylight } from './daylight.mjs'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const [{ Campus }, { createBuildings }, { plazas }, { Batch }, { meshStamp }, { paved },
  { species, treeForm, unpack }, { treeGround }, { shrubs, figRow }] =
  await modules(
    'world/campus',
    'world/buildings',
    'world/plazas',
    'world/mesh',
    'world/skylight',
    'world/terraces',
    'world/species',
    'world/trees',
    'world/gardenSites'
  )
const w = createCampus(Campus)
const material = new MeshBasicMaterial()
const arch = createBuildings(w, material, false)
const batch = new Batch()
plazas(w, batch, [])
const plaza = batch.mesh(material)
plaza.name = 'Plaza'
arch.add(plaza)
const dir = process.env.BAKE_DIR || mkdtempSync(join(tmpdir(), 'skylight-'))
try {
  // The ray bake has only opaque geometry. Keep the water level available
  // for separate measurements of the cascade and the open pool.
  const [{pool,waterline},{outlineAt,plazaGrid},{basin}]=await modules(
    'world/plazaBasin','world/surveySites','world/plazaSite')
  writeFileSync(join(dir,'schonfeld.json'),JSON.stringify({
    basin:outlineAt(plazaGrid,basin),pool:outlineAt(plazaGrid,pool),waterline
  }))
  // Re-use one measured perimeter when comparing a new export with
  // an older one. Outline-constrained results supplement the fixed,
  // campus-wide check which deliberately keeps the OSM footprints.
  const [{studentMainGrid,surveys},{mainRoofOutline,steppedRoof,westHigh,skylight}]=await modules(
    'world/surveySites','world/studentMainPlan')
  const outline={}
  for(const id of ['157979894','157979900']){
    const site=surveys[id]
    outline[id]={
      outer:outlineAt(site.axis,site.outline),
      holes:(site.holes??[]).map(hole=>outlineAt(site.axis,hole)),
    }
  }
  writeFileSync(join(dir,'student.json'),JSON.stringify({
    grid:studentMainGrid,outline,roof:mainRoofOutline,steppedRoof,westHigh,skylight
  }))
  const entries = []
  for (const m of arch.children) {
    if (!['Plaza', 'Buildings'].includes(m.name)) continue
    const g = m.geometry,
      id = entries.length
    const { position, normal, finish, color } = g.attributes
    const pos = position.array,
      n = normal.array,
      j = new Uint32Array(g.index.array)
    const r = g.boundingSphere.center
    const distance = Math.hypot(r.x, r.z)
    const group =
      m.name === 'Plaza'
        ? 'plaza'
        : m.userData.precise
          ? 'landmark'
          : distance < 440
            ? 'inner'
            : distance < 790
              ? 'outer'
              : 'periphery'
    for (const [key, arr] of Object.entries({ pos, n, j, f: finish.array, color: color.array })) {
      writeFileSync(join(dir, id + '.' + key), Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength))
    }
    entries.push({ id, stamp: meshStamp(g), group, size: position.count, nFaces: j.length / 3 })
  }
  writeFileSync(join(dir, 'meshes.json'), JSON.stringify(entries))
  // Local one-metre vertices for checking the ramps and low thresholds
  // at 113. The coarser lighting field samples different half-metre sites.
  const studentGround = new Float32Array(256 * 256)
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 256; i++)
      studentGround[j * 256 + i] = w.surface(i - 64, j - 464)
  writeFileSync(join(dir, 'studentGround.f32'), Buffer.from(studentGround.buffer))
  const field = new Float32Array(1024 * 1024)
  const substrate = new Float32Array(1024 * 1024)
  for (let j = 0; j < 1024; j++)
    for (let i = 0; i < 1024; i++) {
      const x = i - 511.5,
        z = j - 511.5
      const level = w.surface(x, z)
      substrate[i + 1024 * j] = level
      field[i + 1024 * j] = paved(x, z) ?? level
    }
  // The approximate leaf envelopes only affect diffuse exchange.
  // Keep the visual model and its detailed direct shadows independent.
  const crowns = []
  for (const tree of [...w.data.trees, ...shrubs, ...figRow]) {
    const [x,z,h,,,,angle=0] = tree
    if (Math.hypot(x,z)>876) continue
    const form=treeForm(tree), shape=new Float32Array(12)
    unpack(tree,false,shape)
    const height=Math.max(2.6,Math.min(37,h))
    const width=tree[4]??height*.928, depth=tree[5]??width*.919
    const c=Math.cos(angle), s=Math.sin(angle)
    const b=Math.min(.918,Math.max(.11,species[form].base+shape[2]))
    const u=shape[0]*width, v=shape[1]*depth
    crowns.push(x+u*c-v*s,treeGround(tree,w)+height*b,z+u*s+v*c,width,height*(1-b),
      depth,angle,form,...shape.subarray(4))
  }
  writeFileSync(join(dir,'crowns.bin'),Buffer.from(new Float32Array(crowns).buffer))
  writeFileSync(join(dir, 'ground.bin'), Buffer.from(field.buffer))
  writeFileSync(join(dir, 'substrate.bin'), Buffer.from(substrate.buffer))
  if (process.env.EXPORT_SCENE !== '1' || !process.env.BAKE_DIR) {
    const stream = join(dir, 'skylight.bin')
    execFileSync(process.env.PYTHON || 'python3', ['scripts/skylight.py', dir, stream], { stdio: 'inherit' })
    writeDaylight('public/data', readFileSync(stream))
  }
} finally {
  if (!process.env.BAKE_DIR) rmSync(dir, { recursive: true, force: true })
}
