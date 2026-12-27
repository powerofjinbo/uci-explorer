import { onAxis, physical } from './terraces'
import type { Tree } from './campus'

// Seats and planting share the same surveyed axes as the Reines portico.
// Positions are expressed as (along the Physics walk, across toward Reines).
export const roses = { u: -67.1, v: 21.78, r: 2.634 }
export const canopies = [
  [-54.03, 19.49],
  [-59.59, 22.76],
  [-65.05, 27.88],
  [-68.55, 36.5],
]
export const planters = [-43, -51, -59, -67]
export const shrubs: Tree[] = planters.map((u, i) => [
  ...onAxis(physical, u, -4.12),
  3.82 + i * 0.058,
  'oak',
  2.48 + i * 0.046,
  2.37,
  i * 2.43,
])

export function patioBounds(add: (x: number, z: number, r: number) => void) {
  for (const [u, v] of canopies) add(...onAxis(physical, u, v), 1.196)
  for (const u of planters) add(...onAxis(physical, u, -4.12), 1.295)
  add(...onAxis(physical, roses.u, roses.v), roses.r)
}
