import type {XY} from './surveySites'

// Rectangular stone slabs on the gravel court, stored as u, v0, v1.
// Opposite ends of the seven seats are deliberately staggered.
export const graniteSeats=[
  [-53.221,7.6,10.54],[-51.421,7.62,10.76],[-45.661,8.04,10.522],[-44.322,7.46,9.929],
  [-43.01,7.97,10.47],[-41.498,7.35,10.702],[-40.15,7.61,10.106],
]
export const table={a:-49.52,b:-47.64,c:7.145,d:11.055,h:-.714}
export const lawnSeats=[22.26,25.12,28.01]
export const lights=[
  // u, v, elevation of the disc, and banner
  [-15.107,14.015,4.417,1],[-4.957,14.015,4.349,1],[5.129,14.015,4.298,1],[15.185,14.015,4.208,1],
  [36.018,9.015,3.652,0],[40.035,-.843,3.59,0],
]
export const bins:XY[]=[[-16.071,14.036],[-16.797,14.036],[31.641,15.135],[32.393,15.135]]
export const outdoorTables=[
  [-24.164,4.263,.052],[-20.792,3.957,.092],[-26.367,9.217,.17],
  [-23.711,8.561,-.314],[-22.748,11.734,-.319],[-24.945,11.879,.24],
]
export const sail={x:-26.439,z:8.052,a:-.215,w:5.15}
export const anchors:XY[]=[[-.186,-.184],[sail.w+.184,-.186],[sail.w+.196,sail.w+.19],[-.198,sail.w+.201]]
export const curvedSeat:XY[]=[
  [-29.368,8.014],[-29.452,8.947],[-29.344,10.152],[-28.991,11.176],[-28.281,12.259],
  [-27.382,13.102],[-26.307,13.734],[-25.224,14.049],[-24.114,14.164],[-22.39,14.157],
]
export const cycleStand:XY=[-29.178,1.082]
export const menuBoard:XY=[-30.162,-2.366]
