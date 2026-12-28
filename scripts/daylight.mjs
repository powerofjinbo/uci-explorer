// The source checkout and static build use exactly the same deflate
// stream. Each file fits both the source host and the static asset limit.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const limit = 16 * 1024 * 1024
const part = /^skylight-([0-9a-f]{16})-(\d+)\.bin$/
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 16)
const filename = (hash, i) => `skylight-${hash}-${i}.bin`
const partsIn = (dir) => readdirSync(dir).filter((name) => part.test(name))

export function readDaylight(dir) {
  const names = partsIn(dir).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  if (!names.length) throw Error('Missing daylight bake')
  const chunks = names.map((name) => readFileSync(join(dir, name)))
  const bytes = Buffer.concat(chunks)
  const hash = digest(bytes)
  if (names.some((name, i) => name !== filename(hash, i) || !chunks[i].length || chunks[i].length > limit))
    throw Error('Incomplete or inconsistent daylight bake')
  return { names, bytes }
}

// Stage a complete bake before retiring the previous one. A failed
// write leaves the previous stream available for the next build.
export function writeDaylight(dir, bytes) {
  if (!bytes.length) throw Error('Empty daylight bake')
  const previous = partsIn(dir)
  const hash = digest(bytes)
  const count = Math.ceil(bytes.length / limit)
  const stride = Math.ceil(bytes.length / count)
  const names = Array.from({ length: count }, (_, i) => filename(hash, i))
  const staged = names.map((name) => join(dir, name + '.' + process.pid + '.tmp'))
  try {
    staged.forEach((file, i) => writeFileSync(file, bytes.subarray(i * stride, (i + 1) * stride)))
    staged.forEach((file, i) => renameSync(file, join(dir, names[i])))
    for (const name of previous) if (!names.includes(name)) rmSync(join(dir, name))
  } finally {
    for (const file of staged) rmSync(file, { force: true })
  }
  return names
}
