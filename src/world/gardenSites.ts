import {plan,socialGrid} from './surveySites'
import { engineeringTrees } from './engineeringBeds'
import { streetTrees } from './centreSite'
import { via, offsite, onAxis, physical } from './terraces'
import type { Tree } from './campus'

// Seats and planting share the same surveyed axes as the Reines portico.
// Positions are expressed as (along the Physics walk, across toward Reines).
export const roses = { u: -67.1, v: 21.78, r: 2.634 }
// Centres of the four blue canopies on the 2026 orthophoto. The first
// three sit midway between the radial brick strips. The fourth is shaded.
export const canopies = [
  [-53.36,20.09],
  [-59.67,24.28],
  [-64.95,30],
  [-67.46,37.08],
]
export const planters = [-41.865,-50.088,-58.187,-66.395]
export const planterV=-3.941
// Irradiance and the site atlas use these crown envelopes. Hedges
// renders the clipped columns and low red skirts at the same stations.
export const shrubs: Tree[] = planters.map((u, i) => [
  ...onAxis(physical, u, planterV),
  [3.801,3.897,3.941,4.021][i],
  'oak',
  2.064,
  2.117,
  i * 2.43,1,12,
])

// Trunk locations sit under three joined high returns east of the stair.
export const figRow: Tree[] = [
  ...engineeringTrees,
  // The southwest Ring Mall bed is marked as a stump in the older
  // inventory. The newer returns delineate a small, separate crown.
  [...plan(socialGrid,50.557,39.328),3.597,'oak',2.943,2.656,.736,1,11],
  [...offsite(9.64, 31.16), 12.14, 'oak', 13.103, 12.14, 0.421,10,85],
  [...offsite(19.23, 31.25), 12.61, 'oak', 13.21, 12.03, -2.07,10,85],
  [...offsite(28.84, 31.34), 13.24, 'oak', 12.57, 11.65, 1.31,10,85],
  ...streetTrees.map(([u, v], i): Tree => [
    ...via(u, v),
    [6.12, 6.55, 6.4, 8.31, 8.6][i],
    'oak',
    [3.21, 3.36, 3.62, 4.35, 5.384][i],
    i < 3 ? 2.96 : 4.27,
    i * 1.742, i<3?1:4,i<3?17:22,
  ]),
]
export function patioBounds(add: (x: number, z: number, r: number) => void) {
  for (const [u, v] of canopies) add(...onAxis(physical, u, v), 1.196)
  for (const u of planters) add(...onAxis(physical, u, planterV), 1.295)
  add(...onAxis(physical, roses.u, roses.v), roses.r)
}
