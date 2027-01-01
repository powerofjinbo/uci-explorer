// Building 2 shares the north wall with the Social Science Parking Structure.
// The UCI Physical Design Framework, p. 46, shows the west and south faces.
// 3DEP jamb and sill returns distinguish the three middle bays from the
// two tall brick ends. Their projections are absent from the garage plan.
import type {XY} from './surveySites'

export const mpaaAngle=.19214
export const floor=7.17,mainRoof=23.64,crown=27.19
export const west=-34.88,east=27.24,back=-8.88
export const first=-10.49,middle=-1.34,last=7.81,elbow=16.96
export const bar=2.83,firstFront=5.79,entrance=8.8,lastFront=11.82,end=16.04
export const rim=24.745,lowRim=24.045,rearRim=24.39
export const opening:[number,number][]=[[7.225,10.13],[12.205,14.39],[16.285,18.42],[20.315,22.455]]
export const transom=[9.49,13.72,17.755,21.79]
export const threshold:XY=[.29,7.63]
export const doorInset=.355
export const mpaaOutline:XY[]=[
  [west,back],[east,back],[east,end],[elbow,end],[elbow,lastFront],[last,lastFront],
  [last,entrance],[middle,entrance],[middle,firstFront],[first,firstFront],[first,bar],[west,bar],
]
export const mpaaWalls:XY[][]=[[
  ...mpaaOutline.slice(0,7),
  [threshold[1],entrance],[threshold[1],entrance-doorInset],[threshold[0],entrance-doorInset],
  [threshold[0],entrance],...mpaaOutline.slice(7),
]]

// Changes in the fall towards the back drains are small but visible at
// the inside of the parapet. The west run is 140 mm higher at the break.
export function roofY(u:number,v:number){
  const fall=.029*Math.min(2,v)+.0206*Math.max(0,v-2)
  return 23.539+fall+.142*Math.max(0,Math.min(1,(-17.4-u)/2.15))
}
