import type {Tree} from './campus'
import {bookstoreSurface} from './studentLaneGrade'
import {studentMainGrid as grid,plan} from './surveySites'

// Register inventory trees to the planted strips, preserving a cluster's
// index when the canopy was detected from the air. Species here describe
// the source inventory. Render groups approximate the habit and foliage.
// Each top is an elevation, so regrading the planter never raises its crown.
type Stem=[x:number,z:number,top:number,width:number,depth:number,dbh:number,oldX?:number,oldZ?:number]
const brushBox:Stem[]=[
  [70.456,-30.361,6.962,6.38,5.432,25,69.81,-30.85],
  [70.738,-25.649,7.474,6.259,5.548,28,70.9,-25.66],
  [70.422,-21.154,7.674,7.208,5.923,29,69.96,-21.14],
  [70.731,-16.866,8.367,7.517,6.654,33,70.95,-17.06],
  [73.092,33.308,5.597,4.319,3.912,18],
  [72.658,35.813,7.201,6.421,5.217,28,72.5,35.58],
  [72.458,39.072,8.195,7.378,6.336,32,72.21,38.95],
]
const strawberry:Stem[]=[
  [70.279,-33.831,3.329,3.195,3.886,11,71.66,-35.8],
  [71.771,-9.891,2.773,3.666,3.907,14,71.93,-10.11],
  [71.432,-6.59,2.408,3.183,3.622,10],
  [71.503,-2.689,2.397,3.583,3.636,11,70.50,-2.56],
  [71.436,.652,2.938,3.647,4.022,13,70.71,.71],
  [71.665,4.548,3.491,3.787,4.364,15,70.57,5.04],
  [71.287,8.864,2.247,2.673,3.038,10],
  [71.751,14.788,4.206,4.427,4.698,15,70.7,14.45],
  [84.427,-35.873,2.342,2.838,2.497,10],
]
const citrus:Stem[]=[
  [72.948,45.396,5.264,4.165,3.714,13],
  [72.514,47.662,4.946,3.846,3.315,11,72.67,47.35],
  [72.05,49.832,4.733,3.433,3.398,10],
]
const figs:Stem[]=[
  [44.442,-39.802,3.87,6.691,5.721,24,44.45,-39.81],
  [49.812,-39.448,6.661,9.227,6.123,29,49.85,-39.47],
  [56.963,-39.94,9.238,14.752,11.214,49,57,-40.35],
]
export const streetPlanting=[brushBox,strawberry,citrus,figs]
export function laneTrees(trees:Tree[]){
  const stock=trees.filter(([x,z])=>x>73&&x<149&&z>-353&&z< -247)
  const find=(a:number,b:number)=>stock.find(([x,z])=>Math.abs(x-a)<.027&&Math.abs(z-b)<.027)
  for(const row of streetPlanting){
    const fig=row===figs,box=row===brushBox
    for(const [i,[x,z,top,w,d,dbh,u,v]] of row.entries()){
      const p=plan(grid,x,z)
      const src=u!==undefined&&v!==undefined?find(...plan(grid,u,v)):undefined
      if(!src&&find(...p))continue
      const ground=bookstoreSurface(x,z)!
      const shade=fig?122:box?142:row===citrus?137:121
      const lift=fig?97:box?124:row===citrus?82:106
      const offset=box?176:row===strawberry?165:fig?135:137
      const profile=((shade<<24)|(lift<<16)|((128+Math.round(13*Math.sin(i*5.522)))<<8)|offset)>>>0
      const tree:Tree=[...p,top-ground,'oak',w,d,grid.angle,fig?10:box?1:11,
        dbh,profile,0x818b8885,0x75777f73]
      if(src)src.splice(0,src.length,...tree)
      else trees.push(tree)
    }
  }
}
