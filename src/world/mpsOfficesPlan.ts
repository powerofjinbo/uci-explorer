import type {XY} from './surveySites'
import {arc,office,street} from './mpsPlan'

// Two separate campus addresses sit against the garage. A stair in the
// north wall and the approaches to both office levels fit in the reveal.
export const mabOutline:XY[]=[
  ...[-55.82,-55.42,-47.12,-38.83,-30.54,-22.24,-13.94,-9.42,-6.274].map(u=>arc(u,street)),
  [-29.086,55.763],
]
export const mabWalls:XY[][]=[[
  ...mabOutline.slice(1,-2),[-7.718,33.97],[-29.136,55.47],
]]

export const officeAngle=-.302
const c=Math.cos(officeAngle),d=Math.sin(officeAngle)
export const mob=(u:number,v:number):XY=>[71.49+c*u-d*v,-11.644+c*v+d*u]
export const mobOutline:XY[]=[
  arc(office,-12.071),[69.747,-17.41],mob(.086,.091),mob(15.336,.091),mob(15.336,26.944),
  mob(.086,26.944),[79.84,16.927],arc(office,23.641),
]
