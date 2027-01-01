import type {Tree} from './campus'
import {registerTrees} from './registeredTrees'
import {mpsGrid} from './surveySites'

// Inclined panels directly above the Athletics driveway and opposite
// corner, the lift roof, and the three-storey edge over the gallery were
// classified as tree crowns. The stems in the sunken garden are separate.
export function mpsTrees(trees:Tree[]){
  registerTrees(trees,mpsGrid,[],[
    [-359,-581],[-313,-568],[-324.42,-502.62],
    [-318,-468],[-321,-475],[-326,-486],[-323,-482],
  ])
}
