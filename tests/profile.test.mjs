import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules } from './load.mjs'

const [{ Profile }] = await modules('sim/profile')

function storage(t, initial) {
  for (const name of ['localStorage', 'matchMedia']) {
    const before = Object.getOwnPropertyDescriptor(globalThis, name)
    t.after(() => {
      if (before) Object.defineProperty(globalThis, name, before)
      else delete globalThis[name]
    })
  }
  const name = 'irvine.explorer.v1'
  const db = new Map([[name, initial]])
  const store = { getItem: (key) => db.get(key), setItem: (key, data) => db.set(key, data) }
  Object.defineProperties(globalThis, {
    localStorage: { value: store, configurable: true },
    matchMedia: { value: () => ({ matches: false }), configurable: true },
  })
  return () => JSON.parse(db.get(name))
}

test('a returning player keeps progress and settings without restoring the previous language', (t) => {
  const read = storage(
    t,
    JSON.stringify({
      english: false,
      quality: 'medium',
      first: true,
      volume: 0.25,
      labels: false,
      motion: false,
      students: false,
      seen: ['arc'],
      tours: ['first'],
      best: { quiz: 4 },
    })
  )
  const profile = new Profile()
  assert.equal('english' in profile, false)
  assert.equal(profile.quality, 'medium')
  assert.deepEqual([...profile.seen], ['arc'])
  assert.equal(profile.visit('park'), true)
  assert.deepEqual(read(), {
    quality: 'medium',
    first: true,
    volume: 0.25,
    labels: false,
    motion: false,
    students: false,
    seen: ['arc', 'park'],
    tours: ['first'],
    best: { quiz: 4 },
  })
  const again = new Profile()
  assert.equal(again.storage, true)
  assert.equal(again.best.quiz, 4)
  assert.equal(again.tours.has('first'), true)
})

test('an unreadable profile still allows play with default settings', (t) => {
  storage(t, 'invalid')
  const profile = new Profile()
  assert.equal(profile.storage, false)
  assert.equal(profile.quality, 'auto')
  assert.equal(profile.seen.size, 0)
})
