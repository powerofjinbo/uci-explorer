import type { Path } from './campus'
import { CourtGrade, courtSurface, profile } from './highBayGrade'
import { outlineAt, pippinGrid, plan, type XY } from './surveySites'
import { apronEdge, bleachers, court, courtSlope, firstSeat, goals, mainApron, patio, pippinFloor,
  pippinLobby, rowDepth, shortFlights, stands } from './pippinPlan'

const { u, v, end, edge } = court
const left = u - end, right = u + end, back = v - edge, front = v + edge
const west = -16.354, east = 16.794, north = 32.318, south = 53.727
export const strip: XY[] = [[left, back], [right, back], [right, front], [left, front]]
export const apron = (x: number, z: number) => Math.min(pippinFloor, 13.29823 + x * 0.01993 + z * 0.00531)
const sidewalk = (x: number, z: number) => 13.05673 + 0.01625 * x + 0.00609 * z
const yard = profile([[-43.186, 11.638], [-39.2, 11.772], [-36.746, 11.892], [-35.911, 11.947], [-33.986, 11.959]])
const landing = (x: number) => patio.floor + 0.00509 * (x + 5.445)

function westCourt(f: CourtGrade) {
  // The light inset of the old dining entrance is still legible in 2026.
  const { left: a, right: b, glass, x } = pippinLobby
  f.pad([mainApron, x, glass], [a, b], apron, 'walk')
  f.pad([-22.297, mainApron], [a, b], (u, v) =>
    apron(mainApron,v) - 0.0051 * (mainApron - u), 'stall')
  // A continuous return from the main porch to the second entrance.
  const side = (u: number, v: number) => {
    const k = Math.min(1, (v - b) / (apronEdge.back - b))
    return (1 - k) * apron(Math.min(u, x), b) + k * sidewalk(u, v)
  }
  const main = (u: number, v: number) => {
    const k = Math.max(0, Math.min(1, (v - b) / (apronEdge.back - b)))
    return side(Math.max(u, mainApron), v) + Math.min(0, u - mainApron) * (0.0051 * (1 - k) + 0.01625 * k)
  }
  f.pad([-22.297, mainApron], [b, 11.64], main, 'stall')
  f.pad([mainApron, x], [b, 11.64], main, 'earth')
  f.pad([-15.782, x], [11.64, 12.055], main, 'earth')
  const { left, west, back, front } = apronEdge
  const bed = west
  f.pad([-22.297, bed], [11.64, back], main, 'stall')
  f.pad([bed, left], [11.64, back], main, 'earth')
  f.pad([-22.297, west], [back, front], main, 'stall')
  f.pad([west, left], [back, front], sidewalk, 'walk')
  f.pad([-22.297, west], [front, 30.771], main, 'stall')
  f.pad([west, left], [front, 30.771], sidewalk, 'earth')
  // One low asphalt threshold wraps the corner to the north touchline.
  const wrap = (u: number, v: number) => {
    const k = (v - 30.771) / (32.318 - 30.771)
    const h0 = main(u, 30.771)
    const h1 = courtSlope(-16.354, v) + (u + 16.354) * 0.021
    return h0 + k * (h1 - h0)
  }
  f.pad([-22.297, west, -16.354], [30.771, 32.318], wrap, 'stall')
  // Cover the recess between the two projecting wings.
  const recess = (u: number, v: number) => 13.023 + 0.023 * (u + 11.215) + 0.005 * (v + 7.58)
  f.pad([-11.215, -8.896], [-16.242, -7.58], recess, 'stone')
}

function northService(f: CourtGrade) {
  f.pad([patio.left, patio.right], [patio.back, patio.front], landing, 'stone', 1.88)
  // Below-floor deliveries arrive at the back wall from the asphalt
  // drive. The sheltered multipurpose patio sits on its own plinth.
  const height = (_x: number, z: number) => yard(z)
  const vs = [-42.461, -39.2, -36.746, -35.913]
  f.pad([-10.164, 8.934], vs, height, 'road', 2.293)
  f.pad([-10.164, 2.476], [-35.913, -34.013], height, 'road', 1.025)
  f.pad([-16.819, -10.164], [...vs, -34.013], height, 'stall')
}

// The bike path bends towards the bleachers. The taper at the two
// aprons lets the lower step run out to the asphalt without a shelf.
const bikeLevel = profile([[28, 12.784], [32, 12.929], [34, 13.006], [36, 13.14], [39, 13.285],
  [43, 13.502], [48, 13.747], [52, 13.934], [54, 14.043], [57, 14.233]])
export const bikeEdge = profile([[28, 21.522], [32.317, 21.129], [34.716, 20.751], [40.65, 20.264],
  [49.34, 19.381], [51.191, 19.251], [53.507, 19.041], [57, 18.595]])
const rideHeight = (x: number, z: number) => bikeLevel(z) + (x - bikeEdge(z)) * 0.005
const bench = (x: number, z: number) => {
  const k = (x - east) / (bikeEdge(z) - east)
  return (1 - k) * courtSlope(east, z) + k * bikeLevel(z) + 0.043 * Math.sin(Math.PI * k)
}
function bicycleSide(f: CourtGrade) {
  const vs = [28, 30.521, 32.317, 33.549, 34.716, 36.9, 38.263, 39.304, 40.65, 43, 46, 49.34, 51.191,
    52.349, 53.507, 54.231, 57]
  f.run(vs, bikeEdge, z => bikeEdge(z) + 5.656, rideHeight, 'stall', true, 0.896)
  f.run([34.716, 35.385, 36.648, 38.263], () => east, bikeEdge, bench, 'earth', true, 0.613)
  f.run([38.263, 39.304], () => east, bikeEdge, bench, 'walk', true, 0.413)
  f.run([39.304, 40.65, 42.1, 44.3, 46, 49.34, 51.191], () => east, bikeEdge, bench, 'earth', true, 0.697)
}

function ballCourt(f: CourtGrade) {
  // The court slopes diagonally. Extend the very same plane through
  // the apron so neither a sideline nor a path can make a tiny kerb.
  f.pad([left, right], [back, front], courtSlope, 'stall', 0)
  f.pad([west, left, right, east], [north, back], courtSlope, 'walk', 0)
  f.pad([west, left, right, east], [front, south], courtSlope, 'walk', 0)
  for (const xs of [[west, left], [right, east]])
    f.pad(xs, [back, front], courtSlope, 'walk', 0)
  f.skirt([[west, north], [east, north], [east, south], [west, south], [west, north]], courtSlope, 0.873)
  const transition = (x: number, z: number) => {
    const k = Math.max(0, (west - x) / (west + 21.936))
    return courtSlope(west, z) * (1 - k) + 12.914 * k
  }
  for (const [a, b] of [[north, 34.9], [51.142, south]])
    f.pad([-21.936, west], [a, b], transition, 'walk')
  f.pad([-21.936, west], [34.9, 51.142], transition, 'stall')
  f.pad([-16.354, -11.38, 1, 9.488, 14.612], [30.751, north], courtSlope, 'earth')
  // Two short transverse connections. The north one steps down to
  // the bike path. At the bleacher end the bike path is higher.
  for (const { a, width, n, y, h, v, end } of shortFlights) {
    const mid = (v + end) / 2
    const grade = (x: number, z: number) => {
      const k = (x - east) / (a - east)
      return courtSlope(east, z) * (1 - k) + y * k
    }
    f.pad([east, a], [v, end], grade, 'walk')
    for (let i = 1; i < n; i++)
      f.pad([a + width * (i - 1), a + width * i], [v, end], () => y + h * i, 'walk')
    const stop = a + width * (n - 1)
    const toRide = (x: number, z: number) => {
      const k = Math.max(0, Math.min(1, (x - stop) / (bikeEdge(z) - stop)))
      return (1 - k) * (y + h * n) + k * bikeLevel(z)
    }
    f.run([v, mid, end], () => stop, bikeEdge, toRide, 'walk', true, 0.525)
  }
  bicycleSide(f)
  // Five widths of passage between the four sets of seats.
  const edges = [-11.52, ...bleachers.flat(), 12.354]
  for (let j = 0; j < 3; j++) {
    const z = firstSeat + rowDepth * j
    f.pad(edges, [z - rowDepth / 2, z + rowDepth / 2], (x) => courtSlope(x, firstSeat) + 0.045 + 0.229 * j, 'stone')
  }
  f.pad(edges, [south, firstSeat - rowDepth / 2], courtSlope, 'walk')
}

export const pippinField = new CourtGrade()
westCourt(pippinField)
northService(pippinField)
ballCourt(pippinField)
export const { level: pippinLevel, under: underPippin } = courtSurface(pippinField, pippinGrid, 59)

function barrier(x: number, p: number, z: number, q: number, top: number) {
  return { p: outlineAt(pippinGrid, [[x, z], [p, z], [p, q], [x, q]]), holes: [], top }
}
const { centre, glass, x: door } = pippinLobby
export const pippinBarriers = [
  ...goals.map(x => barrier(x - 0.105, x + 0.105, v - 0.105, v + 0.105, 16.45)),
  ...bleachers.map(([a, b]) => barrier(a, b, firstSeat - 0.184, firstSeat + 2 * rowDepth + 0.18, stands(b, 2))),
  ...[-1, 1].map(d => barrier(door - 0.483, glass, centre + d * 4.062 - 1.105, centre + d * 4.062 + 1.105, 16.349)),
  barrier(18.462, 19.956, 40.761, 46.013, 14.534),
  barrier(18.017, 19.453, 46.013, 50.536, 14.657),
  barrier(-13.231, -12.642, 7.381, 9.279, 13.97),
  barrier(-11.186, -11.019, -31.134, -24.154, 14.202),
  ...[51.188, 53.497].map(z => barrier(17.468, 19.294, z - 0.052, z + 0.052, 14.94)),
]

export function pippinPaths(paths: Path[]) {
  if (paths.some(p => p.id === -624107479)) return
  const local = (x: number, z: number) => plan(pippinGrid, x, z)
  const route = (x: number, z: number, a: number, b: number) => [...local(x, z), ...local(a, b)]
  for (const path of paths) {
    const [x, z, p, q] = path.p
    if (path.p.length !== 4) continue
    const i = x === 566.57 && z === 159.53 ? 0 : x === 568.2 && z === 178.34 ? 1 : -1
    if (path.k === 'stairs' && i >= 0) {
      const { a, width, n, v, end } = shortFlights[i]
      const at = (v + end) / 2
      path.p = [x, z, ...route(a, at, a + width * (n - 1), at), p, q]
      path.w = end - v - 0.12
    }
  }
  paths.push({ id: -624107479, k: 'walk', p: [526.27, 129.06, ...local(-14.38, 0.962), ...local(-9.681, 0.962)], w: 3.171 })
  paths.push({ k: 'walk', p: route(-21.97, 24.405, -16.551, 24.405), w: 2.417 })
}
