import * as T from 'three'
import { type Campus, TAU } from './campus'
import { Batch, LIGHT } from './mesh'
import type { Luminaire } from './siteField'

type XY = { x: number; z: number }
export class Neighbours {
  private blocks = new Map<number, XY[]>()
  insert(x: number, z: number) {
    const id = Math.floor(x / 16) * 1000 + Math.floor(z / 16)
    let found = this.blocks.get(id)
    if (!found) this.blocks.set(id, (found = []))
    found.push({ x, z })
  }
  nearby(x: number, z: number, r: number, square = false) {
    for (let i = Math.floor((x - r) / 16); i <= Math.floor((x + r) / 16); i++) {
      for (let j = Math.floor((z - r) / 16); j <= Math.floor((z + r) / 16); j++) {
        const set = this.blocks.get(i * 1000 + j)
        if (!set) continue
        for (const p of set) {
          const dx = p.x - x,
            dz = p.z - z
          if (square ? Math.abs(dx) < r && Math.abs(dz) < r : dx * dx + dz * dz < r * r) return true
        }
      }
    }
    return false
  }
}

function post(small: boolean, tall: boolean, near: boolean) {
  const h = tall ? 4.82 : small ? 2.74 : 3.32
  const g = new Batch()
  const pole = small ? '#a9a69c' : '#384047',
    rim = '#28313a'
  if (near) {
    g.cylinder(0, -0.18, 0, 0.142, 0.42, pole, 10, 0.108)
    g.cylinder(0, 0.22, 0, 0.106, h - 0.22, pole, 10, small ? 0.082 : 0.063)
    g.cylinder(0, h - 0.07, 0, 0.084, 0.09, rim, 10, 0.147)
    g.cylinder(0, h + 0.02, 0, 0.147, 0.049, rim, 12)
    g.cylinder(0, h + 0.07, 0, 0.124, 0.537, '#f1efe1', 12, 0.125, LIGHT)
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5
      g.box(Math.sin(a) * 0.126, h + 0.34, Math.cos(a) * 0.126, 0.016, 0.554, 0.018, rim, -a)
    }
    g.cylinder(0, h + 0.601, 0, 0.152, 0.071, rim, 12, 0.144)
    g.cylinder(0, h + 0.67, 0, 0.134, 0.025, '#465159', 12, 0.034)
    g.cylinder(0, 0.054, 0, 0.144, 0.036, rim, 12)
    g.box(0, 0.46, 0.093, 0.089, 0.154, 0.023, '#767972')
    g.box(0, 0.46, 0.106, 0.041, 0.066, 0.01, '#b1b1a6')
  } else {
    g.cylinder(0, -0.09, 0, 0.146, h + 0.136, pole, 4, 0.105)
    g.cylinder(0, h + 0.031, 0, 0.163, 0.565, '#e6e1d3', 4, 0.173, LIGHT)
    g.cylinder(0, h + 0.573, 0, 0.185, 0.105, rim, 4)
  }
  return g.geo()
}

// A few shared meshes replace thousands of independent copies of each pole.
export class LampPosts {
  readonly root = new T.Group()
  private groups: T.InstancedMesh[] = []
  private actors: { x: number; z: number; index: number; pose: T.Matrix4 }[] = []
  private x = 1e6
  private z = 1e6
  private tier = -1
  constructor(world: Campus, lights: Luminaire[], material: T.Material) {
    this.root.name = 'Street lighting'
    const counts = [0, 0, 0]
    for (const l of lights) {
      const index = l.reach === 13.6 ? 2 : l.reach === 8.35 ? 1 : 0
      const { x, z } = l
      counts[index]++
      this.actors.push({ x, z, index, pose: new T.Matrix4().makeTranslation(x, world.deck(x, z), z) })
    }
    for (let i = 0; i < 6; i++) {
      const m = new T.InstancedMesh(post(i % 3 === 1, i % 3 === 2, i < 3), material, counts[i % 3])
      m.name = 'Lamp posts'
      m.castShadow = i < 3
      m.receiveShadow = i < 3
      m.count = 0
      m.frustumCulled = false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      this.groups.push(m)
      this.root.add(m)
    }
  }
  update(x: number, z: number, tier: number) {
    if (Math.abs(this.x - x) < 5 && Math.abs(this.z - z) < 5 && this.tier === tier) return
    this.x = x
    this.z = z
    this.tier = tier
    const near = [0, 29, 47, 74, 97][tier] ** 2,
      far = [76, 171, 223, 342, 444][tier] ** 2
    for (const m of this.groups) m.count = 0
    for (const a of this.actors) {
      const d = (a.x - x) ** 2 + (a.z - z) ** 2
      if (d > far) continue
      const m = this.groups[a.index + (d <= near ? 0 : 3)]
      m.setMatrixAt(m.count++, a.pose)
    }
    for (const m of this.groups) {
      m.visible = m.count > 0
      if (m.visible) m.instanceMatrix.needsUpdate = true
    }
  }
}
