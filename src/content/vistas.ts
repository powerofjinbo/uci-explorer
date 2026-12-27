import { barVia, via, onAxis, physical } from '../world/terraces'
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
  vista('roses', 'Wilkening Rose Garden', '玫瑰园', via(365.269, 1.276), 0.656, 0.031, 740),
  vista('barclay', 'Barclay Theatre', '剧院灯火', barVia(-0.8, 22.432), -0.154, -0.245, 1210),
  vista('infinity', 'Infinity Fountain', '无穷喷泉', onAxis(physical, 7.4, 0.126), -2.635, 0.052, 930),
  vista('promenade', 'Library Walk', '图书馆林荫道', via(189.1, 0.33), 0.64, 0.016, 920),
  vista('aldrich', 'Aldrich Hall', '奥德里奇行政楼', via(303.96, -1.178), -0.924, -0.28, 615),
  vista('robots', 'Delivery Robots', '配送机器人', via(271.42, 24.68), -0.626, 0.094, 504),
  vista('watson', 'Watson Bridge', '沃森天桥', via(410.64, 1.548), 0.658, 0.018, 576),
  vista('langson', 'Langson Library', '兰森图书馆', via(205.1, 7.6), 2.16, -0.217, 885),
  vista('study', 'Gateway Study Center', 'Gateway 自习中心', via(153.7, -15.61), -0.11, -0.23, 930),
  vista('park', 'Aldrich Park', '奥德里奇公园', [-8, 71], -0.07, 0.015, 964),
  vista('inner-ring', 'Inner Ring Road', '公园内环道', [32, -136], 1.84, 0.03, 910),
  vista('rowland', 'Rowland Hall', '罗兰楼晨光', onAxis(physical, -38.2, -1.57), -2.17, -0.263, 586),
  vista('reines', 'Frederick Reines Hall', '莱因斯楼', onAxis(physical, -70.12, 19.09), 1.218, -0.296, 930),
  vista('spiral', 'Spiral Ramp', '螺旋坡道', via(499, 8.414), -3.035, -0.069, 693),
  vista('utc', 'University Center', '大学城商业区', via(491.32, 19.911), 2.015, -0.089, 770),
  vista('rain', 'Rain on Ring Mall', '雨中林荫道', via(189.1, 0.33), 0.64, 0.017, 895, 'rain'),
  vista('sunset', 'Gateway at Dusk', '广场暮色', via(154.2, 0.221), 0.642, -0.079, 1155),
  vista('twilight', 'Bridge at Twilight', '晚霞与天桥', via(442.36, 1.67), -2.444, 0.024, 1176),
  vista('lamps', 'Library Lights', '图书馆夜色', via(189.1, 0.33), 0.64, 0.017, 1280),
]
export const collections = [
  { id: 'all', cn: '全部', name: 'All', tiny: 'All', compact: '全部' },
  { id: 'landmarks', cn: '建筑', name: 'Landmarks', tiny: 'Landmarks', compact: '建筑' },
  { id: 'gardens', cn: '花园与步道', name: 'Gardens & walks', tiny: 'Gardens', compact: '花园' },
  { id: 'life', cn: '校园生活', name: 'Campus life', tiny: 'Life', compact: '生活' },
  { id: 'light', cn: '光影与天气', name: 'Light & weather', tiny: 'Light', compact: '光影' },
] as const
export function collectionOf(id: string) {
  if (['promenade', 'park', 'roses', 'infinity', 'inner-ring'].includes(id)) return 'gardens'
  if (['robots', 'watson', 'spiral', 'utc'].includes(id)) return 'life'
  if (['barclay', 'rain', 'sunset', 'twilight', 'lamps'].includes(id)) return 'light'
  return 'landmarks'
}
// Several scenes share an identical camera location. Use time and
// weather to disambiguate, without changing the physical search radius.
export function nearestVista(p: Point, limit = 32, minutes?: number, weather?: Weather) {
  let current: Vista | undefined
  let score = Infinity
  for (const v of vistas) {
    const d = distance(v, p)
    if (d >= limit) continue
    const t = minutes == null ? 0 : Math.abs(v.time - minutes)
    const q = d + (weather != null && v.weather !== weather ? 1.01 : 0) + Math.min(t, 1440 - t) * 0.0015
    if (q < score) {
      score = q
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
