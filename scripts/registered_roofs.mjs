// Save the survey outlines once and pass the same file to check_roofs.py
// when comparing exports. Never substitute model-specific points per export.
import { readFileSync } from 'node:fs'
import { modules } from '../tests/load.mjs'

const [{ registerBuilding }] = await modules('world/surveySites')
const { buildings } = JSON.parse(readFileSync(new URL('../public/data/campus.json', import.meta.url)))
const records = {}
for (const b of buildings) {
  if (!registerBuilding(b)) continue
  const { id, c, n, p, holes, base, h } = b
  records[id] = { id, c, n, p, holes, base, h }
}
process.stdout.write(JSON.stringify(records) + '\n')
