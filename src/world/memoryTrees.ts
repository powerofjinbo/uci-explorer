import type {Tree} from './campus'
import {plan,quresheyGrid,bonneyGrid} from './surveySites'
import {setTrunk} from './trunkSurvey'

// The older canopy survey catches crowns overhanging both sloping
// parapets. The two orthophotos resolve the strip of open soil on
// the east side of the laboratory. Retain the measured overhang.
const labRoots=[
  [-306.84,-23.07,7.603,27.077],[-307.52,-26.23,6.706,23.583],
  [-308.64,-83.6,6.872,-33.524],[-308.5,-87.35,5.862,-37.65],
  [-308.16,-72.51,6.774,-22.668],[-307.76,-61.84,6.738,-11.949],
  [-307.13,-66.57,6.847,-16.491],[-299.07,-67.21,14.672,-17.558],
  [-292.12,-39.39,21.765,10.917],
]
export function memoryTrees(trees:Tree[]){
  for(const t of trees){
    const [x,z]=t
    if(x< -310||x> -254||z< -89||z> -20)continue
    // In both 2024 and 2026 there are two separate, much smaller
    // pale crowns at the curb. The old high conifer is gone. Widths
    // follow the later orthophoto, heights and branching are estimates.
    if(x===-267.03&&z===-59.7){
      t.splice(0,t.length,...plan(quresheyGrid,19.627,-3.811),7.74,'oak',
        6.257,4.325,quresheyGrid.angle-.236,12,19,undefined,undefined,undefined)
    }else if(x===-260.52&&z===-61.89){
      t.splice(0,t.length,...plan(quresheyGrid,23.536,-.997),5.516,'oak',
        3.706,3.251,quresheyGrid.angle+.759,12,11,undefined,undefined,undefined)
    }else{
      const b=labRoots.find(([a,c])=>x===a&&z===c)
      if(b)setTrunk(t,...plan(bonneyGrid,b[2],b[3]))
      // Branches adjoining the narrow cloth walk are trained above
      // its 6.41 m ridge. Preserve the measured radii and offsets.
      if(t[9]!==undefined&&((x===-294.81&&z===-48.48)||(x===-300.6&&z===-58.53)||
        (x===-295.45&&z===-64.02))){
        const base=Math.round(255*Math.min(.67,3.64/t[2]))
        t[9]=((t[9]&0xff00ffff)|(base<<16))>>>0
      }
    }
  }
}
