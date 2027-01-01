import type {Tree} from './campus'
import {registerTrees,type CrownFit} from './registeredTrees'
import {mpsGrid} from './surveySites'

// Inclined panels directly above the Athletics driveway and opposite
// corner, the lift roof, and the three-storey edge over the gallery were
// classified as tree crowns. The stems in the sunken garden are separate.
// Refine the growth below the elevated walks separately. The measured
// upper returns here belong to the bridge, not to the two low crowns.
const garden:CrownFit[]=[
  [[-323.54,-498.78],[-.52,39.7,5.34,'bloom',4.04,3.73,-2.49,5,15,2286752132,1683628897,2393016520]],
  [[-316.87,-487.7],[-9.82,49.75,4.14,'bloom',4.38,3.51,-2.633,5,23,2287267712,3532370395,2743310714]],
  [[-290.91,-477.36],[-10.365,78.264,10.962,'pine',9.11,8.21,.919,14,38,2506119224,3062127469,1434864293]],
  // The adjacent 12.2 m plane is a solar panel. Both trunks are on the
  // planting strip beyond the inbound lane and below the array.
  [[-367.07,-582.16],[61.724,-31.073,9.93,'pine',6.439,5.43,-3.001,6,40,2553688484,706229621,2888201357]],
  [[-366.39,-590.45],[70.898,-32.855,5.13,'pine',3.87,3.45,1.538,6,21,2254761927,1435536794,1869636977]],
  // Returns in the bend leave open space to y=3.3 beneath the oak.
  [[-273.83,-493.83],[11.81,88.11,13.354,'pine',10.85,9.63,1.242,14,42,2522699242,2291165769,1583714458]],
  [[-350.82,-444.12],[-61.22,32.74,8.604,'bloom',10.32,9.89,2.096,4,27,2254197404,3682756448,1366115992]],
  [[-273,-480],[-1.383,94.225,10.516,'oak',11.379,8.64,2.872,1,37,2793459868,2760467793,893334456]],
]
export function mpsTrees(trees:Tree[]){
  registerTrees(trees,mpsGrid,garden,[
    [-322,-521],[-321,-527],
    [-359,-581],[-313,-568],[-324.42,-502.62],
    [-318,-468],[-321,-475],[-326,-486],[-323,-482],
  ])
}
