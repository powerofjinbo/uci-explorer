import type {Tree} from './campus'
import {registerTrees} from './registeredTrees'
import {naturalGrid,naturalOneGrid} from './surveySites'
import {dropGrid} from './naturalDropSite'

// Individual 3DEP profiles in the two laboratory frames. The 2025 and
// 2026 crowns resolve four small trees between the road and the landings.
// The shortest has only 19 high returns, so its spread follows the ortho.
export function dropTrees(trees:Tree[]){
  registerTrees(trees,naturalGrid,[
    [null,[-47.993,-16.577,5.641,'oak',3.217,2.816,1.776,18,11,2841204644,2302110034,1380470940]],
    [null,[-48.148,-6.163,3.481,'oak',2.819,2.574,-.779,18,9,3377365120,2155905152,2155905152]],
    [null,[-47.732,1.41,6.238,'oak',3.564,3.294,-.779,18,14,3127156862,1820159357,2678560088]],
    [null,[-47.708,9.066,6.128,'oak',3.562,3.178,-2.628,18,14,2823645268,1839647106,2067414101]],
  ])
  // The two planters each hold one tree. The western crown was still
  // much lower at the date of the survey. Use its height in the photo.
  registerTrees(trees,dropGrid,[
    [[-209.4,172.8],[28.483,7.236,5.627,'oak',7.636,5.181,-2.441,13,25,1951581071,2052876411,2084669588]],
    [[-220.08,169.44],[27.927,-4.148,6.477,'oak',6.64,6.031,-1.201,18,35,2790890842,1855888747,2610599531]],
    [[-197.22,153.38],[51.378,11.281,9.55,'oak',8.789,6.435,2.461,3,48,2252824957,3066793092,2798889092]],
    [[-226,176],[18.189,-10.322,11.63,'oak',8.436,5.409,3.072,3,42,2824498042,2393940351,2863505776]],
    [[-205.02,144.1],[57.911,-2.561,9.65,'oak',8.514,6.255,-2.587,3,27,2823118152,3336289243,2721210172]],
  ])
}

// Move both stems out of the retaining wall and the plant enclosure.
export function dockTrees(trees:Tree[]){
  registerTrees(trees,naturalOneGrid,[
    [[-308.7,207.25],[-52.427,17.438,5.462,'oak',3.996,3.171,-2.602,18,13,3110977862,995704421,2049457725]],
    [[-315.92,201.09],[-53.632,6.988,9.041,'oak',6.093,4.769,-3.101,1,16,2840910150,1162655893,1916942112]],
  ])
}
