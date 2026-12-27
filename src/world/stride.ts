import { clamp, TAU } from './campus'

// The foot is planted for 58% of each cycle. While planted, its motion
// relative to the hips cancels the forward displacement of the root.
// A Hermite return curve preserves that velocity at heel strike and toe off.
const support = 0.58
const femur = 0.439
const tibia = 0.432
export function footfall(phase: number, stride: number) {
  const f = phase - Math.floor(phase)
  const swing = clamp((f - support) / (1 - support))
  const returnArc = swing * swing * (3 - 2 * swing)
  const step = (f - support * 0.5 - returnArc) * stride
  const up = Math.sin(Math.PI * swing)
  const angle =
    f < support
      ? 0.163 * Math.max(0, 1 - f / 0.071) - 0.249 * clamp((f - 0.494) / 0.086)
      : -0.249 + 0.412 * returnArc - 0.28 * Math.sin(TAU * swing)
  // Roll on the ball of the foot and balance on the heel at contact.
  const reach = Math.max(0.071 * Math.sin(angle), -0.183 * Math.sin(angle))
  const y = 0.086 * Math.cos(angle) + reach + 0.091 * up * up
  return { z: step, y, angle }
}
export type FootTarget = ReturnType<typeof footfall>
export function pelvisHeight(a: FootTarget, b: FootTarget, phase: number) {
  const extension = (f: FootTarget) =>
    f.y + Math.sqrt(Math.max(0.32, (femur + tibia - 0.004) ** 2 - f.z * f.z))
  const bounce = 0.904 - 0.019 * Math.cos(TAU * 2 * (phase - 0.031))
  return Math.min(bounce, extension(a), extension(b))
}

// Solve the hip–knee–ankle triangle in the walking plane. On steps the
// ankles can rest on two independent elevations without stretching limbs.
export function kneePose(hip: number, target: FootTarget) {
  const dy = hip - target.y
  const r = Math.hypot(dy, target.z)
  const bend = Math.acos(clamp((r * r + femur * femur - tibia * tibia) / (2 * femur * r), -1, 1))
  const pitch = Math.atan2(-target.z, dy) + bend
  const y = hip - femur * Math.cos(pitch)
  const z = -femur * Math.sin(pitch)
  const shin = Math.atan2(z - target.z, y - target.y)
  return { pitch, shin, y, z }
}
