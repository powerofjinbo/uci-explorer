import { via, onAxis, physical } from '../world/terraces'
import { distance, type Point } from '../world/campus'
import type { Weather } from '../world/sky'
import type { TFn } from './guide'

export interface Vista extends Point {
  id: string
  name: string
  cn: string
  yaw: number
  pitch: number
  time: number
  weather: Weather
}

function vista(
  id: string,
  name: string,
  cn: string,
  [x, z]: [number, number],
  yaw: number,
  pitch: number,
  time: number,
  weather: Weather = 'clear'
): Vista {
  return { id, name, cn, x, z, yaw, pitch, time, weather }
}

// All gallery thumbnails are frames rendered from these exact poses in
// the explorable campus. Keep the focal length and eye height in Motion.
export const vistas: Vista[] = [
  vista('gateway', 'Gateway Plaza', 'Gateway 广场', via(154.2, 0.18), 0.642, -0.08, 930),
  vista('promenade', 'Library Walk', '图书馆林荫道', via(189.1, 0.33), 0.64, 0.016, 920),
  vista('infinity', 'Infinity Fountain', '无穷喷泉', onAxis(physical, 7.4, 0.126), -2.635, 0.052, 930),
  vista('park', 'Aldrich Park', '奥德里奇公园', [-8, 71], -0.07, 0.015, 964),
  vista('langson', 'Langson Library', '兰森图书馆', via(205.1, 7.6), 2.16, -0.217, 885),
  vista('inner-ring', 'Inner Ring Road', '公园内环道', [32, -136], 1.84, 0.03, 910),
  vista('reines', 'Frederick Reines Hall', '莱因斯楼', onAxis(physical, -70.12, 19.09), 1.218, -0.296, 930),
  vista('study', 'Gateway Study Center', 'Gateway 自习中心', via(153.7, -15.61), -0.11, -0.23, 930),
  vista('rowland', 'Rowland Hall', '罗兰楼晨光', onAxis(physical, -38.2, -1.57), -2.17, -0.263, 586),
  vista('rain', 'Rain on Ring Mall', '雨中林荫道', via(189.1, 0.33), 0.64, 0.017, 895, 'rain'),
  vista('sunset', 'Gateway at Dusk', '广场暮色', via(154.2, 0.221), 0.642, -0.079, 1155),
  vista('lamps', 'Library Lights', '图书馆夜色', via(189.1, 0.33), 0.64, 0.017, 1280),
]
export function nearestVista(p: Point, limit = 32) {
  let current: Vista | undefined
  for (const v of vistas) {
    const d = distance(v, p)
    if (d < limit) {
      limit = d
      current = v
    }
  }
  return current
}
export function vistaName(v: Vista, t: TFn) {
  return t(v.cn, v.name)
}
export function campusImage(name: string) {
  const files = (globalThis as { uciLocalFiles?: Record<string, string> }).uciLocalFiles
  return files?.[name] ? 'data:image/webp;base64,' + files[name] : './data/' + name
}
