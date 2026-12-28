import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules } from './load.mjs'

const [{ Profile }] = await modules('sim/profile')

test('English Pages defaults respect saved preferences and explicit language links', (t) => {
  for (const name of ['location', 'localStorage', 'matchMedia']) {
    const before = Object.getOwnPropertyDescriptor(globalThis, name)
    t.after(() => {
      if (before) Object.defineProperty(globalThis, name, before)
      else delete globalThis[name]
    })
  }
  let stored = null
  const location = { search: '' }
  Object.defineProperties(globalThis, {
    location: { value: location, configurable: true },
    localStorage: { value: { getItem: () => stored }, configurable: true },
    matchMedia: { value: () => ({ matches: false }), configurable: true },
  })
  assert.equal(new Profile().english, false)
  assert.equal(new Profile(true).english, true)
  stored = '{"quality":"medium"}'
  assert.equal(new Profile(true).english, true)
  stored = '{"english":false}'
  assert.equal(new Profile(true).english, false)
  location.search = '?en'
  assert.equal(new Profile(true).english, true)
  stored = '{"english":true}'
  location.search = '?zh'
  assert.equal(new Profile(true).english, false)
  location.search = ''
  stored = 'invalid'
  assert.equal(new Profile(true).english, true)
})
