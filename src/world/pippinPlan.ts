import type { XY } from './surveySites'

// Pippin Community Center. +u runs from Gandalf's Courtyard towards
// the service road and +v from the loading dock to the basketball court.
export const pippinId = 624107479
export const pippinOrigin = [548.3, 127.9, -0.1022] as const
export const pippinFloor = 13.128
export const pippinLobby = { left: -4.187, right: 6.112, glass: -8.809, x: -11.215, centre: 0.962 }
export const pippinCourtId = 967675385
export const court = { u: 0.728, v: 43.834, half: 13.447, side: 7.638, end: 14.376, edge: 8.532 }
export const courtSlope = (u: number, v: number) => 12.92391 + u * 0.00679 + v * 0.00686

// Roof planes fitted independently to the tilted deck returns. Keep
// both sides of each hip on the exact intersection of the two planes.
export type Plane = (u: number, v: number) => number
export const northDeck: Plane = (u, v) => 17.114 - 0.03128 * u - 0.0001 * v
export const mainDeck: Plane = (u, v) => 18.121 - 0.03176 * u - 0.00009 * v
export const lobbyPitch: Plane = (u, v) => 22.54 + 0.49318 * u + 0.00074 * v
export const northPitch: Plane = (u, v) => 28.942 + 0.49941 * v - 0.00279 * u
export const southPitch: Plane = (u, v) => 33.091 + 0.00186 * u - 0.49589 * v
export const eastPitch: Plane = (u, v) => 28.35 - 0.49816 * u + 0.00253 * v
export const lanternPitch: Plane = (u, v) => 30.09 + 0.00041 * u - 0.49582 * v
export const galleryPitch: Plane = (u, v) => 15.389 - 0.1473 * u - 0.00066 * v
export const joinDeck: Plane = (u, v) => 18.864 - 0.00274 * u + 0.16355 * v
export const endDeck: Plane = (u, v) => 22.377 - 0.17461 * u + 0.00206 * v

export const pippinOutline: XY[] = [
  [-11.537, -24.442], [-0.184, -24.442], [-0.184, -30.94], [-9.076, -30.94],
  [-9.076, -34.339], [2.292, -34.339], [2.292, -36.215], [9.211, -36.215],
  [9.211, -31.587], [14.372, -31.587], [13.151, -29.361], [13.151, -19.486],
  [16.138, -19.486], [16.138, 6.772], [14.125, 11.62], [14.125, 17.861],
  [15.603, 17.861], [15.603, 25.015], [9.114, 25.015], [9.114, 31.085],
  [-16.179, 31.085], [-16.179, 11.773], [-11.537, 11.773],
]
// On the west the field measurements carry through the covered porch
// to the back of the sliding doors. Keep the north patio open as well.
export const pippinWalls: XY[] = [
  [-11.197, -24.087], [-0.252, -24.087], [-0.252, -31.118], [-8.836, -31.118],
  [-8.836, -34.013], [2.476, -34.013], [2.476, -35.913], [8.918, -35.913],
  [8.918, -31.348], [14.034, -31.348], [12.94, -29.447], [12.94, -19.284],
  [15.922, -19.284], [15.922, 6.682], [13.835, 11.53], [13.835, 18.061],
  [15.267, 18.061], [15.267, 24.782], [8.952, 24.782], [8.952, 30.751],
  [-15.782, 30.751], [-15.782, 12.051], [-11.215, 12.051],
  [-11.215, pippinLobby.right], [pippinLobby.glass, pippinLobby.right],
  [pippinLobby.glass, pippinLobby.left], [-11.215, pippinLobby.left],
  [-11.215, -7.58], [-8.896, -7.58], [-8.896, -16.242], [-11.197, -16.242],
]
export const patio = { left: -11.208, right: -0.252, back: -31.118, front: -24.087, floor: 13.081 }
export const apronEdge = { left: -15.782, west: -19.087, back: 20.967, front: 27.845 }
export const mainApron = -15.802
export const bleachers: XY[] = [[-10.617, -5.995], [-4.477, 0.174], [1.312, 5.928], [7.182, 11.801]]
export const firstSeat = 54.086, rowDepth = 0.674
export const stands = (u: number, row: number) => courtSlope(u, firstSeat) + 0.404 + row * 0.232
export const goals = [-13.237, 14.681]
export const shortFlights = [
  { a: 17.974, width: 0.386, n: 2, y: 13.176, h: -0.088, v: 32.317, end: 34.716 },
  { a: 17.827, width: 0.341, n: 4, y: 13.431, h: 0.127, v: 51.191, end: 53.507 },
]
