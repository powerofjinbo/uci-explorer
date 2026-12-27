import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Matrix4 } from 'three'
import { modules, createCampus } from './load.mjs'

const [{ Campus }, { plan, metric, croulGrid }, { BunchGrass }, { hallLevel }, { encodeSubsoil, bladeStrength }] =
  await modules('world/campus', 'world/surveySites', 'world/bunchgrass', 'world/croulSite', 'world/soilLayers')

test('filtered lawn colour is separated from paving before compressing the ground map', () => {
  // Supersampled contact between #98aa62 lawn and #dbccba concrete.
  // A pink ribbon forms if the dry-season tint multiplies mixed concrete.
  const row = new Uint8ClampedArray(101 * 4)
  for (let i = 0; i <= 100; i++) {
    const t = i / 100
    row.set([219 - 67 * t, 204 - 34 * t, 186 - 88 * t, 255], i * 4)
  }
  encodeSubsoil(row)
  assert.equal(row[3], 255)
  assert.equal(row[403], 128)
  for (let i = 0; i <= 100; i++) {
    const [r, g, b, alpha] = row.slice(4 * i, 4 * i + 4)
    assert.ok(r / g < 1.12 && b / g > .84 && b / g < .97, 'cast at ' + i + '%')
    assert.ok(Math.abs((255 - alpha) / 127 - i / 100) < .15, 'coverage at ' + i + '%')
  }
})

test('the grass setback uses the same bilinear cut even when the compressed RGB is warm', () => {
  const pixels = new Uint8ClampedArray(4 * 4 * 4)
  for (let i = 0; i < 16; i++) pixels.set([218, 202, 183, i % 4 < 2 ? 128 : 255], 4 * i)
  const under = (x, z) => bladeStrength(pixels, 4, x, z)
  for (const z of [.5, 1.5, 2.1, 3.2]) {
    assert.ok(under(1.5, z) > .9)
    assert.ok(under(1.81, z) > .9)
    assert.equal(under(1.99, z), 0)
    assert.equal(under(2.49, z), 0)
    assert.equal(under(2.8, z), 0)
  }
  assert.equal(under(-.05, 1), 0)
  assert.equal(under(4, 1), 0)
})

test('purple fountain grass has arched plumes rooted in both beds and no stems on the terrace', () => {
  const beds = new BunchGrass(createCampus(Campus), {})
  const plumes = beds.group.children.filter(m => m.name === 'Fountain grass plumes')
  assert.equal(plumes.length, 2)
  const mat = new Matrix4()
  for (const [x, z, check] of [
    [-25.84, 20.29, (u, v) => u < -23 && v < 20 && v > 13.9],
    [32, 6.7, (u, v) => u > 26 && v < 5.5],
  ]) {
    const [a, b] = plan(croulGrid, x, z)
    beds.update(new Vector3(a, 15.34, b), 4)
    const close = plumes.find(m => m.geometry.index.count > 10000)
    assert.ok(close && close.count > 1)
    const geo = close.geometry
    geo.computeBoundingBox()
    assert.ok(geo.boundingBox.max.y > 1.35 && geo.boundingBox.max.y < 2)
    for (const mesh of plumes) {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, mat)
        const root = new Vector3().setFromMatrixPosition(mat)
        const [u, v] = metric(croulGrid, root.x, root.z)
        assert.ok(check(u, v), 'unexpected root at ' + [u, v])
        assert.ok(Math.abs(root.y - hallLevel(u, v)) < .025, 'floating root at ' + [u, v])
      }
    }
  }
  beds.update(new Vector3(70, 22, -250), 4)
  assert.ok(plumes.every(m => !m.visible && m.count === 0))
})
