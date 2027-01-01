import * as T from 'three'
import type { Batch } from './mesh'
import { placement, type Inscriptions } from './craft'
import { Section } from './construction'
import { office, officeAngle as theta } from './terraces'
import { adminClock, adminGrid } from './administrationPlan'
import { adminDeck, adminLetters } from './administrationDeck'
import { adminLower, adminPodiumBody } from './administrationPodium'
import { adminCrown, adminTowerBody } from './administrationRoof'

const at = placement(office.x, 0, office.z, theta)
const graphite = '#28292b'
const [clockX, clockY] = adminClock.dial,
  clockZ = adminClock.plan[3]

// The concrete clock housing is offset toward the short end of the slab.
// Keep its couple of moving parts independent from the static facade batch.
export class CampusClock {
  readonly group = new T.Group()
  private readonly hands: T.Mesh[] = []
  constructor() {
    this.group.name = 'Aldrich Hall clock'
    this.group.position.set(...at(clockX, clockY, clockZ + 0.067))
    this.group.rotation.y = -theta
    const metal = new T.MeshStandardMaterial({ color: '#1e1c1e', metalness: 0.28, roughness: 0.46 })
    for (const [length, width, off] of [
      [0.72, 0.102, 0.034],
      [1.056, 0.076, 0.104],
    ]) {
      const g = new T.BoxGeometry(width, length + 0.225, 0.041)
      g.translate(0, (length - 0.225) * 0.5, off)
      const hand = new T.Mesh(g, metal)
      hand.castShadow = hand.receiveShadow = true
      this.hands.push(hand)
      this.group.add(hand)
    }
  }
  update(minutes: number) {
    this.hands[0].rotation.z = (-minutes * Math.PI) / 360
    this.hands[1].rotation.z = (-minutes * Math.PI) / 30
  }
}
// Twelve bar markers and the hub stand off the cast panels of the housing.
function dial(g: Batch) {
  for (let i = 0; i < 12; i++) {
    const r = (i * Math.PI) / 6,
      major = i % 3 === 0
    const p = (d: number) => at(clockX + d * Math.sin(r), clockY + d * Math.cos(r), clockZ + 0.059)
    g.rod(p(major ? 0.913 : 0.986), p(adminClock.dial[2]), major ? 0.051 : 0.039, graphite, 6)
  }
  g.rod(at(clockX, clockY, clockZ), at(clockX, clockY, clockZ + 0.23), 0.115, graphite, 16)
}
function building(g: Batch, detail: boolean, film?: Batch) {
  const s = new Section(g, adminGrid)
  adminLower(s, detail, film)
  adminDeck(s, detail)
  adminPodiumBody(s, detail, film)
  adminTowerBody(s, detail)
  adminCrown(s, detail)
  dial(g)
  return s
}
// The name is cast in relief on the parapets, so no painted text is needed.
export function administration(g: Batch, _text: Inscriptions, film?: Batch) {
  adminLetters(building(g, true, film))
}
export function officeSilhouette(g: Batch) {
  building(g, false)
}
