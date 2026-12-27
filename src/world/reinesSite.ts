import {columnAt,columns,canopy,mainEnd,turnEnd,storefront} from './reinesPlan'
import {reinesGrid,plan,type XY} from './surveySites'

// These stations follow the Physical Sciences walk. At the back of the
// rotunda the slab turns twice, inside the two wings, leaving the open
// service court one storey down. The layer is also used by the walking mesh.
export const westEdge=-72.08
export const eastEdge:XY[]=[[-38.76,11.58],[-38.76,43.5],[-42.55,48],[-41.65,53.1]]
export function onReinesPlaza(u:number,v:number){
  if(u<westEdge||v<eastEdge[0][1]||v>eastEdge.at(-1)![1])return false
  for(let i=1;i<eastEdge.length;i++){
    const [a,b]=eastEdge[i-1],[c,d]=eastEdge[i]
    if(v<=d)return u<=a+(c-a)*(v-b)/(d-b)
  }
  return false
}

// Everything attached to the canopy rotates in the laboratory coordinate
// system, including the fixture pools and the short-range contact shadows.
const radial=(a:number,r:number)=>plan(reinesGrid,r*Math.cos(a),r*Math.sin(a))
export const lampRadii=[16.4,19.3]
export const lightCentres=columns.flatMap(k=>lampRadii.map(r=>radial(columnAt(k),r)))
export const columnFeet=columns.map(k=>radial(columnAt(k),21.825))
export const arcShadows=Array.from({length:32},(_,i)=>{
  const a=turnEnd(canopy.r),b=mainEnd(canopy.r)
  return radial(a+(b-a)*(i+.5)/32,storefront+1.306)
})
