import { office, officeAngle } from './terraces'
import { axis, type XY } from './surveySites'

// Aldrich Hall (111). Metres in the office frame: +u runs toward the rose
// garden, -u is the Ring Mall portico, +v is the clock and flag court front.
// Heights are NAVD88 less 24 m, fitted to 154,212 lidar returns and checked
// against resected photographs. Entries marked (i) are inferred.
export const adminGrid = axis(office.x, office.z, officeAngle)
export type Span = [from: number, to: number]
export type Rect = [u0: number, u1: number, v0: number, v1: number]
export const spaced = (middle: number, pitch: number, n: number) =>
  Array.from({ length: n }, (_, i) => middle + pitch * (i - (n - 1) / 2))

export const adminTower = {
  plan: [-24.55, 28.31, -10.43, 13.12] as Rect,
  bays: [42, 18],
  corner: 0.47,
  soffit: 10.28,
  foot: 10.45,
  trayFoot: 10.72,
  sills: [11.72, 15.88, 20.04],
  glass: 1.8,
  arch: 0.06,
  joints: [14.8, 18.96],
  trayHead: 22.76,
  band: 23.15,
  crest: 23.46,
  roof: 23.32,
  recess: 0.46,
}
// The storey below the slab: concrete columns with glass on their line.
export const adminNeck = {
  u: spaced(1.88, 7.404, 7),
  v: [-7.91, -2.36, 5.05, 10.6],
  size: 0.5,
  sill: 7.75,
  head: 9.65,
}
// A cross in plan. Only its three outer faces are glazed; the eight
// returns are blank panels, and the west arm is the open portico.
export const adminPodium = {
  north: -20.7,
  south: 23.4,
  east: 35.78,
  west: -35.2,
  wing: [-20.33, 24.15] as Span,
  arm: [-9.92, 12.54] as Span,
  roof: 7.7,
  crest: 7.88,
  chamfer: 0.3,
  foot: 3.45,
  face: 7.62,
  sill: 4.12,
  glass: 6.9,
  trayHead: 7.1,
  recess: 0.46,
  module: 1.2307,
}
export const adminOutline: XY[] = [
  [-20.33, 23.4],
  [24.15, 23.4],
  [24.15, 12.54],
  [35.78, 12.54],
  [35.78, -9.92],
  [24.15, -9.92],
  [24.15, -20.7],
  [-20.33, -20.7],
  [-20.33, -9.92],
  [-35.2, -9.92],
  [-35.2, 12.54],
  [-20.33, 12.54],
]
export const adminPortico = {
  columns: spaced(1.3, 3.66, 5),
  width: 0.41,
  depth: 0.42,
  beam: 7.2,
  soffit: 6.2,
  slope: -34.05,
  glass: -31.95,
  counter: -34.2,
  doors: [-1.82, 1.82],
  door: [1.83, 2.13],
}
export const adminPortal = {
  middle: 1.88,
  opening: [-1.4, 5.17] as Span,
  outer: [-1.81, 5.57] as Span,
  inner: [-0.45, 4.2] as Span,
  lintel: 7.2,
  soffit: 6.2,
  slope: 21.9,
  back: 19.75,
}
export const adminGuard = {
  rail: 4.47,
  wall: 4.16,
  post: 3.85,
  deck: 3.413,
  fold: 3.05,
  foot: 3,
  flare: 0.24,
  pitch: 1.851,
}
export const adminPenthouse = {
  eave: [-20.65, 24.32, -6.48, 9.23] as Rect,
  curb: [-17.5, 21.12, -3.28, 6] as Rect,
  glass: [-20.05, 23.72, -5.88, 8.63] as Rect,
  edge: 25.39,
  slope: 26.38,
  crest: 26.63,
  roof: 26.47,
  fascia: 25.03,
  column: 0.38,
  bays: [12, 4],
  solid: [1, 2, 9, 10],
}
export const adminClock = {
  plan: [-16.6, -8.88, 4.84, 8.18] as Rect,
  top: 30.3,
  roof: 30.1,
  panels: 6,
  dial: [-12.82, 28.43, 1.207],
  louvre: [-15.4, -14.23, 28.75, 29.63] as Rect,
}
export const adminSkylights = { u: spaced(1.84, 3.69, 10), v: [-0.34, 3.1], size: 1.25, top: 26.71, guard: 26.87 }
export const adminUndercroft = { u: spaced(1.88, 7.384, 7), v: spaced(1.31, 7.384, 4), size: 0.5, foot: -3.65 }
