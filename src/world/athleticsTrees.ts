import type {Tree} from './campus'
import {athleticsGrid,type XY} from './surveySites'
import {registerTrees,type CrownFit} from './registeredTrees'

// The other return on the south elevation is inside a concrete wall.
const athleticsRemoved:XY[]=[
  [-262.43,-259.78],
]
const athletics:CrownFit[]=[
  // The umbrella tables sit in a gap in the courtyard canopy.
  [[-240.18,-242.22],[18.50,1.15,11.92,'oak',13.46,11.8,-2.806,3,41,2235460000,3688593818,1714084781]],
  // The three stems rising beside the same stair resolve into one broad crown from above.
  [[-227.75,-215.77],[42.34,18.12,7,'oak',5.5122,4.6743,2.4946,0,20,0x9971adb3,0x747f522f,0x8791dbae]],
  [null,[43.15,18.4,6.2,'oak',3.8487,3.0052,2.1425,0,16,0x998117b2,0x18181818,0x181f1818]],
  [null,[44.73,17.94,5,'oak',3.6,3.1,.4699,0,14,0x984f8080,0x80808080,0x80808080]],
  // Behind the utility box at the other end of the hedge.
  [null,[21.05,17.83,6.5,'oak',6.0037,4.3216,.4699,0,19,0xb8527c72,0x7775604b,0x4e606c6c]],
]

export function athleticsTrees(trees:Tree[]){
  registerTrees(trees,athleticsGrid,athletics,athleticsRemoved)
}
