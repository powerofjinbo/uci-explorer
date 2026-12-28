import type {Tree} from './campus'
import {setTrunk} from './trunkSurvey'

const stems=[
  [370.2,63.4,370.52,64.04,4.4],
  [368.8,70.1,369.18,70.17,4.6],
  [369.1,75.1,369.43,75.21,5.2],
  [371.77,40.66,372.69,40.78,4.9],
  [366,76,365.06,75.32,5.1],
]
const facade=[[357,43],[373,57],[376,18],[374,35],[366,37]]

// High returns fitted the bridge and the curtain walls. At ground level
// the two stairs run through these locations. Only the adjacent wells
// show a stem as well as a crown in the orthophotography.
export function brandywineStems(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const t=trees[i],[x,z,h]=t
    if(x<355||x>378||z<16||z>80)continue
    if(facade.some(([u,v])=>x===u&&z===v)&&h>14){
      trees.splice(i,1)
      continue
    }
    const well=stems.find(([u,v])=>x===u&&z===v)
    if(!well)continue
    setTrunk(t,well[2],well[3])
    const factor=Math.min(1,well[4]/h)
    t[2]=well[4]
    if(t[4])t[4]*=factor
    if(t[5])t[5]*=factor
  }
}
