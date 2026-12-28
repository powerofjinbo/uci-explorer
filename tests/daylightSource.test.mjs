import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readDaylight, writeDaylight } from '../scripts/daylight.mjs'

test('checked-in daylight pieces preserve the full stream and replace only the previous bake', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'uci-parts-'))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  writeFileSync(join(folder, 'other.bin'), 'keep')
  const input = Buffer.alloc(16 * 1024 * 1024 + 7, 19)
  input[input.length - 1] = 213
  const parts = writeDaylight(folder, input)
  assert.equal(parts.length, 2)
  const { names, bytes } = readDaylight(folder)
  assert.deepEqual(names, parts)
  assert.ok(bytes.equals(input))
  writeFileSync(join(folder, names[0]), Buffer.from([1]))
  assert.throws(() => readDaylight(folder), /inconsistent/)
  rmSync(join(folder, names[0]))
  assert.throws(() => readDaylight(folder), /Incomplete/)
  const next = writeDaylight(folder, Buffer.from('replacement'))
  assert.deepEqual(readdirSync(folder).sort(), ['other.bin', next[0]])
  assert.equal(readDaylight(folder).bytes.toString(), 'replacement')
  assert.throws(() => writeDaylight(folder, Buffer.alloc(0)), /Empty/)
  assert.deepEqual(readDaylight(folder).names, next)
})
