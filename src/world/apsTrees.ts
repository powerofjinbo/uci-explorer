import type { Tree } from './campus'
import { apsGrid } from './surveySites'
import { registerTrees,type CrownFit } from './registeredTrees'

// Refit after masking the projecting screens and the entry bridge. The
// single wide crown at the outside stair had absorbed a second pine five
// metres away. The low return cluster by the north drive is on its verge.
const crowns:CrownFit[]=[
  [[391.16,309.94],[-54.04,-18.04,19.62,'pine',4.89,3.72,2.543,9,42,3109834133,1806669140,2404470686]],
  [null,[-54.04,-23.06,19.91,'pine',4.74,4.88,3.411,9,42,3109515102,2375908018,2372234829]],
  [[477.64,280.65],[20.24,-71.09,5.64,'oak',4.84,2.78,1.564,3,28,2289800581,1803319414,1954901635]],
  [[536.49,297.01],[81.95,-70.28,18.29,'pine',6.86,5.92,2.075,9,30,1936751461,2692390286,2692957552]],
  [[542.47,298.94],[90.41,-66.94,17.88,'pine',5.55,4.56,-2.747,9,42,2456533108,2343731825,2823920525]],
]
export function apsTrees(trees:Tree[]){
  registerTrees(trees,apsGrid,crowns)
}
