// Murray Krieger Hall. +u runs from Ring Mall to Aldrich Park,
// +v crosses Humanities Plaza to Humanities Hall. All heights are
// expressed in campus metres (NAVD88 minus 24 m).
import type { XY } from './surveySites'

export const unit=1.524
export const length=21*unit,span=4.5*unit
export const lower=-1.612,upper=2.193,walk=13.594
export const floors=[lower,upper,5.996,9.796,walk]
export const landing={x:35.433,z:9.906,entryTop:35.148,cut:-10.363,entry:1.944}
export const bridge={left:-17.069,right:landing.cut,v:33.832,y:2.204,
  piers:[13.716,21.336,28.956]}
export const parkSteps={left:25.849,right:29.021}
export const ivory='#efe9df',shell='#ded5c6',ash='#c2b8aa',sill='#e3dcce'
export const bronze='#433d37',iron='#343638',pane='#453f3b'

function rect(u:number,v:number,x:number,z:number):XY[]{
  return [[u,v],[x,v],[x,z],[u,z]]
}
// Clear the recessed landing at the bridge and the lower colonnade.
// The two deck heights share the ground plan under the bridge.
export const kriegerOutline=rect(-32.93,-7.56,32.93,7.56)
export const kriegerWalls:XY[][]=[
  [[-32.79,-7.414],[32.79,-7.414],[32.79,7.414],[-10.784,7.414],
    [-10.784,6.244],[-13.6,6.244],[-13.6,7.414],[-32.79,7.414]],
  ...bridge.piers.map(v=>rect(-14.213,v-.433,-13.219,v+.433)),
]
