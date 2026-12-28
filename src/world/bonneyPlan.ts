import type {XY} from './surveySites'

// Local plan in metres, origin (-313, -50). The narrow north-south hall
// rises from two low roofs. Its eastern recess takes the glazed reading room.
export const floor=4.015, flat=8.52, parapet=8.89
export const west=-6.43, east=5.15, recess=3.73
export const lobby={back:7.4,front:17.08,end:20.2,ridge:18.72,northDoor:7.98,southDoor:7.49}
export const crown:XY[]=[[-2.01,flat],[7.8,12.49],[11.88,12.53],[16.99,12.46],[26.65,flat]]
export function hallY(v:number){
  for(let i=1;i<crown.length;i++){
    const [a,h]=crown[i-1],[b,k]=crown[i]
    if(v>=a&&v<=b)return h+(k-h)*(v-a)/(b-a)
  }
  return flat
}

export const labNorth:XY[]=[
  [-16.49,-46.72],[west,-46.72],[west,-35.04],[-4.14,-35.04],
  [-4.14,-36.7],[3.33,-36.7],[3.33,-35.04],[east,-35.04],
]
export const labSouth:XY[]=[
  [east,39.4],[-4.05,39.4],[-4.05,36.94],[-13.31,36.94],[-13.31,35.3],[-15.43,35.3],
  [-15.43,18.59],[-13.45,18.59],[-13.45,17.08],[-7.59,17.08],[-7.59,14.91],[west,14.91],
]
export const plantWest:XY[]=[
  [west,-9.76],[-15.39,-9.76],[-15.39,-12.72],[-16.49,-13.56],[-16.49,-15.52],
]
// The two chamfers at the ends of the lower wing face the Science Library lawn.
export const annex:XY[]=[
  [20.2,14.83],[30.06,14.83],[30.06,7.37],[39.65,7.37],
  [39.65,20.45],[37.81,22.29],[12.77,22.29],[10.93,20.45],[10.93,17.08],[20.2,17.08],
]
export const bonneyOutline:XY[]=[
  ...labNorth,[east,lobby.back],[lobby.end,lobby.back],...annex.slice(0,-1),
  [east,lobby.front],...labSouth,...plantWest,
]
export const equipmentPad:XY[]=[[-13.18,-51.48],[-10.2,-51.48],[-8.58,-49.86],[-8.58,-46.72],[-13.18,-46.72]]
export const bonneyWalls=[bonneyOutline,equipmentPad]
