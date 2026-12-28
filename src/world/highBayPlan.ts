// Physical Sciences High Bay. The service enclosure west of the hall has a
// separate wall top and open sky above it. It is outside the high roof.
import type {XY} from './surveySites'

export const west=-10.68,east=22.84,north=-11.04,south=11.04
export const returnU=13.31,returnV=-5.96
export const sill=11.78,upperSill=14.04,rim=20.38
export const highBayOutline:XY[]=[
  [west,north],[returnU,north],[returnU,returnV],[east,returnV],[east,south],[west,south],
]
export const highBaySteps={a:12.73,b:14.39,v:south,d:12.94,low:13.02,high:13.97,n:6}
export const yard={partition:-17.54,outer:-22.18,start:-3.84,end:10.99,top:16.32,thick:.34}
export const highBayWalls:XY[][]=[
  highBayOutline,
  [[yard.partition,north],[west,north],[west,south],[yard.partition,south]],
  [[yard.outer,yard.start],[yard.outer+yard.thick,yard.start],
    [yard.outer+yard.thick,yard.end],[yard.outer,yard.end]],
  [[-20.98,-3.68],[-19.15,-3.68],[-19.15,1.5],[-20.98,1.5]],
  [[-20.98,4.34],[-19.12,4.34],[-19.12,10.57],[-20.98,10.57]],
]

// Limits of the two groups of recessed returns on the north-west wall.
export const manDoors={left:-8.49,right:-6.45,head:14.02,depth:.38}
export const rollingDoor={left:-3.9,right:.98,head:16.66,depth:.39}
