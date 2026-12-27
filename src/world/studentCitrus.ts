import type {Tree} from './campus'
import {plan,studentMainGrid} from './surveySites'
import {bookstoreSurface} from './studentLaneGrade'
import {bedX,lemonSoil} from './studentCafeReturn'

// Around the outside of the trellis, the automated canopy survey
// combined several small Citrus trees into just two crowns. Keep both
// source slots and insert the remaining stems in inventory order.
// Upper levels use the high returns, with small offsets where the mapped
// trunk would otherwise be in the curb or a steel support.
type Crown=[x:number,z:number,top:number,w:number,d:number,dbh:number,dx:number,dz:number,u?:number,v?:number]
export const grove:Crown[]=[
  [71.815,51.718,3.201,2.278,2.117,6,23,52],
  [69.554,54.563,5.698,4.515,3.684,9,-62,75],
  [70.059,57.213,5.996,3.876,4.038,10,-24,-86,69.57,56.88],
  [67.947,59.774,4.692,3.128,2.788,8,-48,-64],
  [67.645,57.877,6.428,4.458,4.479,11,47,-51],
  [65.674,58.058,5.03,3.114,2.834,12,68,-68,65.16,57.39],
  [65.557,60.462,4.171,2.986,3.278,12,42,-71],
  [64.412,61.467,5.588,3.811,3.496,8,-91,82],
]
export function citrusTrees(trees:Tree[]){
  const local=trees.filter(([x,z])=>x>63&&x<84&&z> -263&&z< -247)
  function on(a:number,b:number){
    const [x,z]=plan(studentMainGrid,a,b)
    return local.find(t=>Math.hypot(t[0]-x,t[1]-z)<.037)
  }
  for(const [i,[x,z,top,w,d,dbh,dx,dz,u,v]] of grove.entries()){
    if(on(x,z))continue
    const y=x<bedX?lemonSoil(x,z):bookstoreSurface(x,z)
    if(y===undefined)throw Error('Citrus root outside the planting bed')
    const profile=((i%3===0?137:121)<<24|(82+i%3*9)<<16|(128+dz)<<8|(128+dx))>>>0
    const t:Tree=[...plan(studentMainGrid,x,z),top-y,'oak',w,d,studentMainGrid.angle,11,dbh,profile,
      0x7f8d8785,0x757b8872]
    const old=u===undefined||v===undefined?undefined:on(u,v)
    if(old)old.splice(0,old.length,...t)
    else trees.push(t)
  }
}
