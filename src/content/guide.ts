import { bioCafeId } from '../world/bioCafePlan'
import { stopsById, parking, busMap } from './transit'
import { codes, chinese, extraTerms, nick, additionalPlaces } from './directory'
import { roomFor, roomTitle } from './rooms'
import stops from './stops.json'
import { type Building, Campus, distance, type Point, nearestOnLine, LIMIT, clamp } from '../world/campus'

export const categories = ['park', 'study', 'life', 'arts', 'housing', 'sport', 'transit'] as const
export type Kind = (typeof categories)[number] | 'other'
export type TFn = (cn: string, en: string) => string
export const kindLabel = (t: TFn, k: Kind) =>
  ({
    park: t('景点', 'Landmarks'),
    study: t('教学', 'Academics'),
    life: t('生活', 'Campus life'),
    arts: t('艺术', 'Arts'),
    housing: t('住宿', 'Housing'),
    sport: t('运动', 'Athletics'),
    transit: t('交通', 'Transit'),
    other: t('其他', 'More'),
  })[k]
export type Place = Point & {
  id: string
  name: string
  short: string
  no: string
  cn: string
  kind: Kind
  en: string
  zh: string
  source: string
  entry: Point
  y: number
  building?: Building
  lineIndex?: number
  featured: boolean
  search: string
  priority: number
}
export interface Tour {
  id: string
  cn: string
  en: string
  ids: string[]
}
export const tours: Tour[] = [
  {
    id: 'first',
    cn: '初访尔湾',
    en: 'First visit',
    ids: [
      'watson',
      'rose-garden',
      'barclay',
      'flagpoles',
      'gateway-plaza',
      'langson',
      'park',
      'infinity',
      'inner',
      'ring',
      'student-center',
    ],
  },
  {
    id: 'ics',
    cn: '理工科的一天',
    en: 'A day in STEM',
    ids: [
      'science-library',
      'mcgaugh',
      'rowland',
      'iseb',
      'bren-hall',
      'ics',
      'engineering',
      'engineering-hall',
      'calit2',
    ],
  },
  {
    id: 'life',
    cn: '下课以后',
    en: 'After class',
    ids: [
      'middle-earth',
      'brandywine',
      'esports',
      'hill',
      'utc',
      'mesa',
      'anteatery',
      'bren-events',
      'ballpark',
    ],
  },
  {
    id: 'design',
    cn: '建筑与艺术',
    en: 'Arts & architecture',
    ids: [
      'cac',
      'arts-plaza',
      'smith',
      'trevor',
      'humanities',
      'krieger',
      'jao',
      'gateway',
      'aldrich',
      'sst',
      'merage',
    ],
  },
  {
    id: 'east',
    cn: '穿过东校区',
    en: 'Across East Campus',
    ids: ['social-plaza', 'education', 'law', 'verano', 'plaza-verde', 'arroyo', 'arc'],
  },
]
const label: Record<string, string> = {
  ics: 'ICS',
  'bren-hall': 'Donald Bren Hall',
  iseb: 'ISEB',
  'engineering-hall': 'Engineering Hall',
  sst: 'Social Science Tower',
  merage: 'Merage School',
  rockwell: 'Rockwell Center',
  'student-center': 'Student Center',
  arc: 'Anteater Rec Center',
  sbsg: 'SBSG',
  'middle-earth': 'Middle Earth',
  gateway: 'Gateway',
  jao: 'Sculpture Garden',
  'social-plaza': 'Social Sciences Plaza',
  reines: 'Reines Hall',
  alp: 'Learning Pavilion',
  krieger: 'Krieger Hall',
  utc: 'University Center',
  bio3: 'Bio Sci III',
  smith: 'Smith Hall',
  trevor: 'Trevor Theatre',
  cac: 'Contemporary Arts',
  flagpoles: 'Flagpoles',
  'rose-garden': 'Rose Garden',
  crawford: 'Crawford Pool',
  tennis: 'Tennis Courts',
  'basic-needs': 'Basic Needs',
  'falling-leaves': 'Medical Innovation',
  hill: 'The Hill',
}
const major = [
  'park',
  'langson',
  'engineering',
  'student-center',
  'science-library',
  'middle-earth',
  'rowland',
  'aldrich',
  'ics',
  'bren-hall',
  'gateway-plaza',
  'arc',
  'mesa',
  'bren-events',
  'mcgaugh',
  'arts-plaza',
  'merage',
  'barclay',
  'sst',
  'ballpark',
  'utc',
  'stadium',
  'watson',
  'humanities',
  'verano',
  'ring',
  'infinity',
  'inner',
  'campus-village',
]
const normalize = (s: string) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9\u3400-\u9fff]/g, '')
const xy = ([x, z]: number[]) => ({ x, z })
const searchable = (s: string) => normalize(s)
export const metres = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1) + ' km' : Math.round(n) + ' m')

export class Guide {
  readonly stops: Place[] = []
  readonly places: Place[] = []
  readonly lookup = new Map<string, Place>()
  private readonly tokens = new Map<string, string[]>()
  readonly indexed = new Map<number, Place>()
  constructor(readonly world: Campus) {
    for (const s of stops) {
      const b = typeof s.ref === 'string' ? world.byNumber.get(s.ref) : undefined
      if (!b && typeof s.ref === 'string') throw Error('Missing map entry ' + s.id)
      const p = b ?? xy(s.ref as number[])
      const entry = world.landing(s.entry[0], s.entry[1], 1.3)
      const y = b ? b.base + b.h + 2.1 : world.deck(p.x, p.z) + 2
      const priority = major.indexOf(s.id)
      const short = label[s.id] ?? s.name
      const item: Place = {
        ...s,
        x: p.x,
        z: p.z,
        y,
        kind: s.kind as Kind,
        entry,
        short,
        building: b,
        featured: true,
        priority: priority < 0 ? major.length : priority,
        search: searchable([s.name, s.cn, short, s.no, s.alias, s.id, b?.n].join(' ')),
      }
      this.stops.push(item)
      this.add(item)
    }
    for (const [id, name, cn, kind, alias, x, z, u, v] of additionalPlaces) {
      this.add({
        id,
        name,
        cn,
        short: name,
        kind,
        x,
        z,
        y: world.deck(x, z) + 2,
        no: /^\d+$/.test(alias) ? alias : '',
        en: '',
        zh: '',
        source: 'https://map.uci.edu/',
        entry: world.landing(u, v, 1.45),
        priority: 55,
        featured: false,
        search: searchable([name, cn, alias].join(' ')),
      })
    }
    for (const b of world.data.buildings) {
      if ((!b.n && !b.c) || this.indexed.has(b.id)) continue
      if (b.x < LIMIT.west || b.x > LIMIT.east || b.z < LIMIT.north || b.z > LIMIT.south) continue
      const same =
        b.c && b.n && this.places.find((p) => p.no === b.c && p.name === b.n && distance(p, b) < 125)
      const dup =
        same ||
        this.stops.find(
          (p) =>
            (b.c && p.no === b.c && distance(p, b) < 75) ||
            (normalize(b.n) === normalize(p.name) && distance(p, b) < 65)
        )
      if (dup) {
        this.indexed.set(b.id, dup)
        continue
      }
      // The nearest campus path faces the screened plant, behind the kiosk.
      // The number is on the wall at the end of the serving windows.
      if (b.id === bioCafeId) {
        const name = 'Starbucks at Biological Sciences'
        const cn = '生科广场星巴克'
        const no = '518'
        this.add({
          id: 'b-' + b.id, name, short: 'Starbucks', cn, no,
          x: b.x, z: b.z, y: b.base + b.h + 2, building: b,
          kind: 'life', priority: 55, featured: false,
          entry: world.landing(-266.95, 100.51, 1.3),
          en: 'The walk-up coffee counter faces the curved bench across from Biological Sciences III.',
          zh: '点餐窗口朝向弧形长凳，在生物科学三号楼对面。',
          source: 'https://www.sternarchitects.com/uci.html',
          search: searchable([name, cn, no, 'Bio Sci BioSci coffee kiosk 咖啡 生物科学'].join(' ')),
        })
        continue
      }
      // For general directory entries, aim for the facade nearest a mapped walkway.
      let best = Infinity,
        entry: Point | undefined
      for (const v of world.data.paths) {
        if (Math.abs(v.p[0] - b.x) > 145 || Math.abs(v.p[1] - b.z) > 145) continue
        const q = nearestOnLine(b.x, b.z, v.p)
        if (q.distance > best + 10 || q.distance > 100) continue
        const wall = nearestOnLine(q.x, q.z, b.p, true)
        const score = Math.abs(wall.distance - 14) + q.distance * 0.19 + (v.k === 'street' ? 24 : 0)
        if (score < best && world.free(q.x, q.z, 2.4)) {
          best = score
          entry = { x: q.x, z: q.z }
        }
      }
      const name = b.n || 'Building ' + b.c
      const lot = parking[b.id]
      this.add({
        x: b.x,
        z: b.z,
        y: b.base + b.h + 2,
        id: 'b-' + b.id,
        name,
        cn: lot?.[1] || chinese[b.c] || '',
        short: name,
        no: b.c,
        featured: false,
        kind: lot
          ? 'transit'
          : b.style === 'residence'
            ? 'housing'
            : b.style === 'store'
              ? 'life'
              : b.style === 'academic'
                ? 'study'
                : 'other',
        en: '',
        zh: '',
        source: 'https://www.openstreetmap.org/way/' + b.id,
        building: b,
        entry: entry ?? world.landing(b.x, b.z, 3),
        priority: 90,
        search: searchable(
          [name, b.c, lot && lot[0], lot && lot[1], lot ? '车库 停车场 visitor parking 车位' : ''].join(' ')
        ),
      })
    }
    const shuttle = world.data.shuttle
    if (shuttle)
      for (const [id, x, z] of shuttle.stops) {
        const names = stopsById[id]
        if (!names) continue
        const [short, cn] = names,
          name = short + ' · Bus stop'
        const i = shuttle.loop.indexOf(id),
          ride = i >= 0
        const point = { x, z }
        let entry = world.landing(x, z, 1.5)
        for (let r = 1; r <= 12 && world.deck(entry.x, entry.z) > world.ground(entry.x, entry.z) + 0.4; r++) {
          for (let a = 0; a < 6.28; a += 0.5) {
            const u = x + Math.cos(a) * r,
              v = z + Math.sin(a) * r
            if (world.free(u, v, 1.55) && world.deck(u, v) <= world.ground(u, v) + 0.4) {
              entry = { x: u, z: v }
              break
            }
          }
        }
        this.add({
          ...point,
          y: world.ground(x, z) + 3,
          id: 'stop-' + id,
          name,
          cn,
          short,
          no: '',
          kind: 'transit',
          zh: ride
            ? '这里可以搭乘游戏里的环校巴士。站点和行程为模拟，实际服务请查阅校方信息。'
            : '这是地图标出的校车站。游戏环线不经停本站。',
          en: ride
            ? 'Board the simulated campus loop here. Stops and journeys are approximate. Check UC Irvine for real service.'
            : 'This mapped shuttle stop is outside the game’s loop.',
          lineIndex: ride ? i : undefined,
          source: id === 137 ? busMap : 'https://www.openstreetmap.org/node/' + id,
          entry,
          priority: 80,
          featured: false,
          search: searchable(
            [name, cn, 'Anteater Express shuttle 校车 公交 巴士 车站', ride ? '环校车 环线 M line' : ''].join(
              ' '
            )
          ),
        })
      }
  }
  private add(item: Place) {
    const { id, no } = item
    const room = roomFor(id)
    const title = room ? roomTitle((zh) => zh, room) + ' ' + roomTitle((_, en) => en, room) : ''
    const lot = item.building && parking[item.building.id]?.[0]
    const extra = [codes[no], chinese[no], extraTerms[no], nick[id], title].filter(Boolean).join(' ')
    item.search += searchable(extra)
    const exact = [lot, codes[no], nick[id], item.name, item.short, stops.find((s) => s.id === id)?.alias]
      .filter(Boolean)
      .join(' ')
      .split(/[^a-zA-Z0-9]+/)
      .filter(Boolean)
      .map(normalize)
    this.tokens.set(id, exact)
    this.places.push(item)
    this.lookup.set(item.id, item)
    if (item.building) this.indexed.set(item.building.id, item)
  }
  get(id: string) {
    return this.lookup.get(id)
  }
  query(term: string, kind: Kind | 'all' | 'seen' | 'indoor' = 'all', seen?: Set<string>) {
    const q = term.trim().replace(/^uci\s+(?=.)/i, '')
    const text = normalize(q)
    const bits = q.split(/\s+/).map(normalize).filter(Boolean)
    const numeric = /^\d+$/.test(text)
    const token = (p: Place) => this.tokens.get(p.id)!.includes(text)
    const official = (p: Place) => !!codes[p.no]?.split(' ').some((k) => normalize(k) === text)
    const rank = (p: Place) =>
      p.no === text
        ? 0
        : official(p)
          ? 1
          : normalize(p.short) === text || normalize(p.name) === text
            ? 2
            : token(p)
              ? 3
              : p.search.startsWith(text) || normalize(p.cn).includes(text)
                ? 4
                : p.featured
                  ? 5
                  : 6
    const group = (p: Place) =>
      kind === 'all' ||
      (kind === 'seen' ? seen?.has(p.id) : kind === 'indoor' ? roomFor(p.id) : p.kind === kind)
    const list = this.places.filter(
      (p) => group(p) && (!text || p.search.includes(text) || bits.every((t) => p.search.includes(t)))
    )
    if (!text) return list
    const exact = list.filter((p) => (numeric ? p.no === text : official(p) || token(p)))
    const short = /^[a-z]{1,3}$/.test(text) || numeric
    return (short && exact.length ? exact : list).sort((a, b) => rank(a) - rank(b))
  }
  nearest(pos: Point, range: number, all = false) {
    let found: Place | undefined
    for (const p of all ? this.places : this.stops) {
      const d = distance(p.entry, pos)
      if (d < range) {
        found = p
        range = d
      }
    }
    return found
  }
  nearbyInfo(pos: Point) {
    // A named storefront can be closer than the academic stop opposite it.
    // Keep the tour and its stamps independent of the local information card.
    const here = this.nearest(pos, 8.5, true)
    return here?.building && here.en && here.zh ? here : this.nearest(pos, 25)
  }
  pin(p: Point): Place {
    const x = clamp(p.x, LIMIT.west, LIMIT.east),
      z = clamp(p.z, LIMIT.north, LIMIT.south)
    const b = this.world.obstacle(x, z, 0)?.building
    const place = b && this.indexed.get(b.id)
    if (place) return place
    return {
      x,
      z,
      y: this.world.deck(x, z) + 2,
      id: 'pin',
      name: 'Dropped pin',
      cn: '自定义地点',
      short: 'Pin',
      no: '',
      featured: false,
      kind: 'other',
      en: '',
      zh: '',
      source: '',
      entry: this.world.landing(x, z, 1.5),
      priority: 1,
      search: '',
    }
  }
}
