import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deflateSync } from 'node:zlib'
import { modules } from './load.mjs'

const [{ daylightData }] = await modules('world/skylight')
const original = Buffer.from(Array.from({ length: 263177 }, (_, i) => i * (i >> 9) % 251))
const stream = deflateSync(original)
const cuts = [0, 1, 103, stream.length - 1, stream.length]
const chunks = cuts.slice(1).map((end, i) => stream.subarray(cuts[i], end))
const files = chunks.map((_, i) => 'daylight-' + i + '.bin')

test('a single deflate decoder reads ordered parts, even across header and checksum boundaries', async (t) => {
  const previous = globalThis.uciLocalFiles
  t.after(() => { globalThis.uciLocalFiles = previous })
  globalThis.uciLocalFiles = Object.fromEntries(files.map((key, i) => [key, chunks[i].toString('base64')]))
  globalThis.uciLocalFiles['skylight.bin'] = stream.toString('base64')
  assert.deepEqual(Buffer.from(await daylightData(files)), original)
  assert.deepEqual(Buffer.from(await daylightData()), original)
  await assert.rejects(daylightData(files.slice(0, -1)))
  await assert.rejects(daylightData([]), /Incomplete daylight/)
})

test('network parts stay in file order when the first response arrives last', async (t) => {
  const pending = []
  t.mock.method(globalThis, 'fetch', (name) => new Promise((resolve) => {
    pending.push(() => resolve(new Response(chunks[files.indexOf(name.slice(7))])))
  }))
  const data = daylightData(files)
  assert.equal(pending.length, files.length)
  pending.reverse().forEach((send) => send())
  assert.deepEqual(Buffer.from(await data), original)
})
