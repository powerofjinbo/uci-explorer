import * as T from 'three'
import { AGGREGATE, BRONZE, Batch, LIGHT } from './mesh'
import { placement } from './craft'
import { TAU } from './campus'
import { physical, heightAt } from './terraces'
import { flowingWater, waterSurface } from './water'
import type { SkyUniforms } from './materials'
import { canvas } from './paint'

const theta = Math.atan2(physical.s, physical.c)
const level = heightAt(physical, 0) + 0.089
const surface = level + 0.283
export const infinityRadius = 3.67

export function infinityFountain(g: Batch) {
  const { x, z } = physical
  const b = g.frame(x, level, z, theta)
  const at = placement(x, surface, z, theta)
  const sand = '#baa88c',
    brass = '#745238',
    bronze = '#66452f'
  // Raised concrete coping in individually jointed sections. The lower,
  // wet inside edge catches glints from the neighbouring water.
  b(0, -0.22, 0, 7.265, 0.574, 7.265, '#597683')
  for (const k of [-1, 1]) {
    b(0, 0.13, k * 3.356, 7.29, 0.36, 0.608, sand, AGGREGATE)
    b(k * 3.356, 0.13, 0, 0.608, 0.36, 6.153, sand, AGGREGATE)
    b(0, 0.232, k * 3.053, 6.103, 0.211, 0.018, '#3a88a0')
    b(k * 3.053, 0.232, 0, 0.018, 0.211, 6.103, '#3a88a0')
    for (let i = 0; i < 12; i++) {
      const f = (i - 5.5) * 0.611
      b(f, 0.353, k * 3.358, 0.606, 0.091, 0.619, '#d5c5ac', AGGREGATE)
      if (i > 0 && i < 11) b(k * 3.358, 0.353, f, 0.621, 0.091, 0.607, '#d5c5ac', AGGREGATE)
    }
    b(0, 0.395, k * 3.101, 6.195, 0.012, 0.122, '#8c7861', BRONZE)
    b(k * 3.101, 0.395, 0, 0.122, 0.012, 6.195, '#8c7861', BRONZE)
    for (const v of [-1.86, 1.86]) {
      b(v, 0.142, k * 3.67, 0.142, 0.045, 0.012, '#534c3e')
      b(k * 3.67, 0.142, v, 0.012, 0.045, 0.142, '#534c3e')
    }
  }
  // A single oval and a cylindrical central axis meet in a shared nozzle.
  const count = 88
  const ring = (u: number, i: number, d: number) =>
    at(u, 0.825 + (0.751 + d) * Math.sin((TAU * i) / count), (0.519 + d) * Math.cos((TAU * i) / count))
  for (let i = 0; i < count; i++) {
    const j = i + 1,
      h = 0.104,
      w = 0.024
    g.quad(ring(-h, i, w), ring(h, i, w), ring(h, j, w), ring(-h, j, w), brass, BRONZE)
    g.quad(ring(h, i, -w), ring(-h, i, -w), ring(-h, j, -w), ring(h, j, -w), bronze, BRONZE)
    for (const s of [-1, 1]) {
      const a = s > 0 ? i : j,
        d = s > 0 ? j : i
      g.quad(ring(s * h, a, -w), ring(s * h, d, -w), ring(s * h, d, w), ring(s * h, a, w), brass, BRONZE)
      g.quad(
        ring(s * h, a, w),
        ring(s * (h - 0.013), a, w + 0.008),
        ring(s * (h - 0.013), d, w + 0.008),
        ring(s * h, d, w),
        '#b58a58',
        BRONZE
      )
    }
  }
  g.cylinder(x, surface - 0.09, z, 0.075, 0.176, bronze, 24, 0.071, BRONZE)
  g.cylinder(x, surface + 0.06, z, 0.045, 1.495, '#59716b', 20, 0.038, BRONZE)
  g.cylinder(x, surface + 1.538, z, 0.101, 0.048, '#796752', 18, 0.092, BRONZE)
  b(0, 0.394, -3.323, 0.824, 0.026, 0.377, '#554232', BRONZE)
  b(0, 0.411, -3.323, 0.791, 0.012, 0.344, '#886744', BRONZE)
  for (const u of [-0.359, 0.359])
    for (const v of [-0.134, 0.134]) {
      const [px, , pz] = at(u, 0, -3.323 + v)
      g.cylinder(px, level + 0.416, pz, 0.01, 0.004, '#d7bf90', 8)
    }
  for (const i of [-1, 1]) b(i * 2.352, 0.227, 2.997, 0.139, 0.086, 0.051, '#d5ffff', LIGHT)
}

export function fountainWater(sky: SkyUniforms, grain: T.Texture) {
  const group = new T.Group()
  group.position.set(physical.x, surface, physical.z)
  group.rotation.y = -theta
  group.add(waterSurface(sky, grain, 6.11, 6.11, theta, true), flowingWater(sky, grain))
  const c = canvas(1024, 448)
  c.fillStyle = '#6f5235'
  c.fillRect(0, 0, 1024, 448)
  c.strokeStyle = c.fillStyle = '#e0c99a'
  c.lineWidth = 4
  c.strokeRect(31, 32, 962, 384)
  c.textAlign = 'center'
  c.font = '600 65px Georgia, serif'
  c.fillText('McWilliams', 512, 167)
  c.font = '700 66px Georgia, serif'
  c.fillText('INFINITY FOUNTAIN', 512, 251, 867)
  c.font = '500 26px sans-serif'
  c.fillText('UNIVERSITY OF CALIFORNIA, IRVINE', 512, 328)
  const map = new T.CanvasTexture(c.canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const plaque = new T.Mesh(new T.PlaneGeometry(0.77, 0.328), new T.MeshLambertMaterial({ map }))
  plaque.rotation.order = 'YXZ'
  plaque.rotation.set(-Math.PI * 0.5, Math.PI, 0)
  plaque.position.set(0, 0.136, -3.323)
  plaque.receiveShadow = true
  group.add(plaque)
  return group
}
