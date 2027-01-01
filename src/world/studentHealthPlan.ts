import type {XY} from './surveySites'

// All three buildings use independent grids. Numbering follows UCI's
// directory (CE6 is 236, CE5 is 238), not the order along the hillside.
export const clinicFloor=7.68,lobbyFloor=7.753,ceSixFloor=12.164,ceFiveFloor=10.212
export const clinicOutline:XY[]=[
  [-16.84,-23.225],[19.057,-23.225],[19.057,29.26],[-2.088,29.26],[-2.088,7.186],
  [-10.427,7.186],[-10.427,10.643],[-12.472,10.643],[-12.472,14.37],[-18.46,14.37],
  [-18.46,10.643],[-23.286,10.643],[-23.286,-8.974],[-16.84,-8.974],
]
function rect(l:number,r:number,b:number,f:number):XY[]{
  return [[l,b],[r,b],[r,f],[l,f]]
}
export const clinicWalls:XY[][]=[
  [[-16.751,-23.142],[18.936,-23.142],[18.936,29.149],[-1.981,29.149],[-1.981,7.108],
    [-10.558,7.108],[-10.558,9.987],[-12.57,9.987],[-12.57,14.242],[-18.349,14.242],
    [-18.349,8.759],[-22.472,8.759],[-22.472,5.7],[-21.32,5.7],[-21.32,-3.499],
    [-22.472,-3.499],[-22.472,-6.991],[-16.751,-6.991]],
  // Pier centres, including those set outside the two end returns.
  ...[-8.215,-.051,2.758,9.773].map(v=>rect(-22.757,-22.273,v-.209,v+.209)),
  ...[-8.215,9.773].map(v=>rect(-18.48,-18.02,v-.209,v+.209)),
]

// CE6 has a series of steps on the two eaves, most easily seen in the
// strips of lower-intensity returns between the fascia and white membrane.
export const sixBays=[
  {l:-39.34,r:-20.786,b:-2.84,f:6.056,rooms:4},
  {l:-20.786,r:-1.54,b:-3.702,f:5.114,rooms:4},
  {l:-1.54,r:11.143,b:-2.223,f:6.624,rooms:2},
  {l:11.143,r:23.171,b:-3.198,f:6.624,rooms:2},
  {l:23.171,r:41.725,b:-3.108,f:5.739,rooms:4},
]
export const sixOutline:XY[]=[
  [-39.34,-2.84],[-20.786,-2.84],[-20.786,-3.702],[-1.54,-3.702],[-1.54,-2.223],
  [11.143,-2.223],[11.143,-3.198],[23.171,-3.198],[23.171,-3.108],[41.725,-3.108],
  [41.725,5.739],[23.171,5.739],[23.171,6.624],[-1.54,6.624],[-1.54,5.114],
  [-20.786,5.114],[-20.786,6.056],[-39.34,6.056],
]
export const sixWalls=sixBays.map(({l,r,b,f},i)=>rect(l+(i===0?.51:0),r-(i===4?.51:0),b+.91,f-.814))

// Both cut-outs give returns from two levels. The lower returns are
// continuous with the walking surface, almost 3 m below the light roofs.
export const fiveOutline=rect(-16.034,15.12,-6.673,6.11)
export const fiveWalls=[
  rect(-15.899,14.862,-6.373,-2.332),rect(-15.899,14.862,1.812,5.865),
  rect(-13.201,6.155,-2.332,1.812),
]
