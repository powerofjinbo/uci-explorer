// Regenerate the static skylight texture with node scripts/skylight.mjs.
// Node loads the same batches as the browser, excluding DOM text. Run in a
// Python environment with numpy and embreex. The shipped app needs neither.
import { modules, createCampus } from '../tests/load.mjs'
import { MeshBasicMaterial } from 'three'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const [{ Campus }, { createBuildings }, { plazas }, { Batch }, { meshStamp }, { paved }] =
  await modules(
    'world/campus',
    'world/buildings',
    'world/plazas',
    'world/mesh',
    'world/skylight',
    'world/terraces'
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
  writeFileSync(join(dir, 'ground.bin'), Buffer.from(field.buffer))
  writeFileSync(join(dir, 'substrate.bin'), Buffer.from(substrate.buffer))
  if (process.env.EXPORT_SCENE !== '1' || !process.env.BAKE_DIR)
    execFileSync(process.env.PYTHON || 'python3', ['scripts/skylight.py', dir, 'public/data/skylight.bin'], {
    stdio: 'inherit',
  })
} finally {
  if (!process.env.BAKE_DIR) rmSync(dir, { recursive: true, force: true })
}
