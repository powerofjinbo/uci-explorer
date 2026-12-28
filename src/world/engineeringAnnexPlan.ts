import type { XY } from './surveySites'

// Dimensions in the Engineering Gateway grid. Roof edges and wall planes
// differ by almost a metre at the covered walks. The short return of 313
// and the three staggered roof ridges of 317 are visible in both surveys.
export const annexFloor=12.102, detachedFloor=11.54, trailerFloor=12.365
export const annexPlan:XY[]=[
  [-12.567,-7.182],[-8.855,-7.182],[-8.855,-10.237],
  [13.082,-10.237],[13.082,9.769],[-12.567,9.769],
]
export const annexShell:XY[]=[
  [-12.474,-6.81],[-8.842,-6.81],[-8.842,-9.286],
  [12.96,-9.286],[12.96,8.956],[-12.474,8.956],
]
// Independent red-roofed structure, absent from the vector inventory.
// Keep its ring distinct so the path between the two buildings stays open.
export const detachedPlan:XY[]=[[16.835,-12.729],[35.344,-12.729],[35.344,5.562],[16.835,5.562]]
export const detachedShell:XY[]=[[16.905,-12.535],[35.251,-12.535],[35.251,5.458],[16.905,5.458]]
export const trailerPlan:XY[]=[
  [-13.169,21.146],[-5.846,21.146],[-5.846,17.56],[1.449,17.56],
  [1.449,13.809],[34.449,13.809],[34.449,33.982],[2.129,33.982],
  [2.129,37.63],[-5.257,37.63],[-5.257,41.342],[-13.169,41.342],
]
export const trailerShell:XY[]=[
  [-13.063,22.16],[-5.769,22.16],[-5.769,18.56],[1.539,18.56],
  [1.539,14.825],[34.333,14.825],[34.333,33.004],[1.539,33.004],
  [1.539,36.604],[-5.769,36.604],[-5.769,39.102],[-13.063,39.102],
]

// Piecewise planar surfaces fitted to the point returns between penetrations.
export const annexHeight=(u:number,v:number)=>15.369906+.000553*u-.000239*v
  -.00229*Math.abs(u-.032)-.021378*Math.abs(v+.22)
export const detachedHeight=(u:number,v:number)=>14.855568+.001111*u-.002371*v
  -.010382*Math.abs(u-26.1455)-.003646*Math.abs(v+3.544)
export function trailerHeight(u:number,v:number) {
  const strip=(ridge:number)=>15.664-.0108*Math.abs(v-ridge)
  const fade=(x:number)=>Math.min(1,Math.max(0,x))
  const a=fade((u+5.846)/.589),b=fade((u-1.449)/.68)
  return (1-a)*strip(30.78)+(a-b)*strip(27.43)+b*strip(23.966)
    -.0016*Math.max(0,Math.abs(u-10)-18)
}

export const roofHatches:XY[]=[
  [-8.10,34.11],[-3.21,34.21],[9.918,17.796],
  [9.918,24.854],[17.797,24.854],[25.149,24.854],
]
