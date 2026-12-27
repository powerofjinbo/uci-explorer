// Local axes shared by library geometry, the two outdoor galleries,
// step access and the collision volumes. Units are metres.
export const langson = {
  u: 198.662,
  v: 42.258,
  w: 63.808,
  d: 43.295,
  bw: 68.181,
  bd: 49.19,
  along: 36,
  across: 24,
  pitch: 1.729,
  soffit: 9.147,
  top: 17.682,
  glassOffset: 1.361,
}
export const studyHall = {
  u: 189.245,
  v: -30.302,
  w: 45.997,
  d: 27.834,
  bw: 48.942,
  bd: 30.5,
  along: 30,
  across: 18,
  pitch: 1.524,
  soffit: 13.188,
  top: 13.208,
  glassOffset: 1.499,
}

export function libraryLimits(big: boolean) {
  const q = big ? langson : studyHall
  const du = q.w / 2 - 0.22,
    dv = q.d / 2 - (big ? 0.267 : 1.212)
  return [q.u - du, q.u + du, q.v - dv, q.v + dv]
}

export function atGallery(u: number, v: number) {
  for (const q of [langson, studyHall]) {
    // Only the promenade side is reached from the stairs.
    if (Math.abs(u - q.u) > q.bw * 0.5 + 0.035) continue
    const d = q === langson ? q.v - v : v - q.v
    if (d <= q.bd * 0.5 + 0.076 && d >= q.d * 0.5 - 1.611) return true
  }
  return false
}
