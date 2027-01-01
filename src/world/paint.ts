import { drawSocial } from './socialGarden'
import {drawJaoMap,supersededJaoArea} from './jaoMap'
import { drawPark } from './parkSite'
import {drawOval} from './studentOval'
import {driveMap} from './studentPereiraSite'
import { drawCentre } from './centreSite'
import { drawCourt } from './courtSites'
import { type Campus, type Area, type Path, random, pick, nearestOnLine, sampleLine, TAU } from './campus'

export function canvas(width: number, height = width) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  return c.getContext('2d')!
}
type Paint = CanvasRenderingContext2D
export function trace(c: Paint, p: number[], close = false) {
  c.beginPath()
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  if (close) c.closePath()
}
export function stroke(c: Paint, color: string, width: number, dash?: number[]) {
  c.lineWidth = width
  c.strokeStyle = color
  if (dash) {
    c.lineCap = 'butt'
    c.setLineDash(dash)
  }
  c.stroke()
  if (dash) {
    c.lineCap = 'round'
    c.setLineDash([])
  }
}
function fill(c: Paint, color: string) {
  c.fillStyle = color
  c.fill()
}

const groundPalette: Record<string, string> = {
  lawn: '#8eb455',
  rough: '#9ea75e',
  garden: '#658242',
  parking: '#787a77',
  plaza: '#dbccba',
  apron: '#bdb8ae',
  soccer: '#75a54b',
  baseball: '#76a249',
  stadium: '#83aa52',
  tennis: '#54928a',
  basketball: '#b57f5a',
  pool: '#4bbdd3',
  water: '#669498',
  fountain: '#53bad0',
  beachvolleyball: '#e6d3ad',
  athletics: '#b4644e',
  pickleball: '#689783',
  lacrosse: '#72a45b',
  volleyball: '#daa585',
  american_football: '#709653',
}
const mapPalette: Record<string, string> = {
  lawn: '#acd382',
  rough: '#a3bb88',
  garden: '#77a373',
  parking: '#cbd0cc',
  plaza: '#f7efd7',
  apron: '#ebe6dc',
  pool: '#5fbddd',
  water: '#78badb',
  fountain: '#418cce',
  soccer: '#85bf76',
  baseball: '#7bb979',
  stadium: '#85bf76',
  tennis: '#70aca5',
  basketball: '#e2ae81',
}

export function rectangle(r: number[]) {
  let a = r[2] - r[0],
    b = r[3] - r[1],
    u = r[4] - r[2],
    v = r[5] - r[3]
  if (a * a + b * b < u * u + v * v) [a, b, u, v] = [u, v, a, b]
  return {
    x: (r[4] + r[0]) / 2,
    z: (r[5] + r[1]) / 2,
    theta: Math.atan2(b, a),
    w: Math.hypot(a, b),
    d: Math.hypot(u, v),
  }
}
function sport(c: Paint, a: Area) {
  if (!a.r) return
  c.save()
  const { x, z, theta, w, d } = rectangle(a.r)
  c.translate(x, z)
  c.rotate(theta)
  c.strokeStyle = '#faf5dc'
  c.lineWidth = 0.14
  if (a.k === 'tennis' || a.k === 'basketball' || a.k === 'soccer') {
    const tennis = a.k === 'tennis',
      ball = a.k === 'basketball'
    const l = tennis ? Math.min(w - 0.7, 23.77) : w - 0.9,
      h = tennis ? Math.min(d - 0.7, 10.97) : d - 0.9
    if (tennis) {
      c.fillStyle = '#477a9a'
      c.fillRect(-l / 2, -h / 2, l, h)
    }
    if (!tennis && !ball) {
      c.fillStyle = '#62914c'
      for (let i = 0; i < 16; i += 2) c.fillRect(-l / 2 + (i * l) / 16, -h / 2, l / 16, h)
    }
    c.strokeRect(-l / 2, -h / 2, l, h)
    c.beginPath()
    c.moveTo(0, -h / 2)
    c.lineTo(0, h / 2)
    c.stroke()
    if (tennis) {
      c.lineWidth = 0.07
      c.strokeRect(-l / 2, -h * 0.375, l, h * 0.75)
      c.strokeRect(-l * 0.27, -h * 0.375, l * 0.54, h * 0.75)
      c.beginPath()
      c.moveTo(-l * 0.27, 0)
      c.lineTo(l * 0.27, 0)
      c.stroke()
    } else {
      c.beginPath()
      c.arc(0, 0, ball ? 1.8 : 9.15, 0, TAU)
      c.stroke()
      for (let i = 0; i < 2; i++) {
        c.rotate(Math.PI)
        if (ball) {
          c.fillStyle = '#7e5a46'
          c.fillRect(l / 2 - 5.8, -2.44, 5.8, 4.88)
          c.strokeRect(l / 2 - 5.8, -2.44, 5.8, 4.88)
          c.beginPath()
          c.arc(l / 2 - 5.8, 0, 1.8, 0, TAU)
          c.stroke()
          c.beginPath()
          c.arc(l / 2 - 1.1, 0, Math.min(6.25, h * 0.47), Math.PI * 0.5, Math.PI * 1.5)
          c.stroke()
        } else {
          c.strokeRect(l / 2 - 16.5, -20.1, 16.5, 40.2)
          c.strokeRect(l / 2 - 5.5, -9, 5.5, 18)
        }
      }
    }
  } else if (a.k === 'stadium') {
    c.fillStyle = '#ae604c'
    c.beginPath()
    c.roundRect(-w * 0.44, -d * 0.405, w * 0.88, d * 0.81, d / 2)
    c.fill()
    for (let i = 1; i <= 8; i++) {
      c.beginPath()
      c.roundRect(-w * 0.44 + 1.1 * i, -d * 0.405 + 1.1 * i, w * 0.88 - 2.2 * i, d * 0.81 - 2.2 * i, d / 2)
      c.stroke()
    }
    c.fillStyle = '#75a454'
    c.beginPath()
    c.roundRect(-w * 0.44 + 10, -d * 0.405 + 10, w * 0.88 - 20, d * 0.81 - 20, d / 2)
    c.fill()
    c.strokeRect(-52.5, -32, 105, 64)
    c.beginPath()
    c.arc(0, 0, 9.15, 0, TAU)
    c.stroke()
  } else if (a.k === 'pool' && w > 18) {
    c.strokeRect(-w / 2, -d / 2, w, d)
    for (let i = -d / 2 + 1.5; i < d / 2; i += 2.8) {
      c.beginPath()
      c.moveTo(-w / 2 + 1, i)
      c.lineTo(w / 2 - 1, i)
      stroke(c, '#187594', 0.21)
    }
  } else if (a.k === 'baseball' && w > 70) {
    c.rotate(-Math.PI / 4)
    c.fillStyle = '#bd8355'
    c.beginPath()
    c.moveTo(0, 38)
    c.arc(0, 38, 46, -0.75 * Math.PI, -0.25 * Math.PI)
    c.fill()
    c.translate(0, 34)
    c.rotate(Math.PI / 4)
    c.fillStyle = '#689747'
    c.fillRect(-24, -24, 21, 21)
    c.strokeRect(-27.4, -27.4, 27.4, 27.4)
    c.beginPath()
    c.arc(-13, -13, 3, 0, TAU)
    c.fillStyle = '#bc8155'
    c.fill()
  }
  c.restore()
}

function pathPaint(c: Paint, path: Path, chart: boolean) {
  const { k, p, w } = path
  trace(c, p)
  if (chart) {
    if (k === 'ring' || k === 'inner' || path.bridge) stroke(c, '#b6a487', w + 1.1)
    stroke(
      c,
      k === 'street'
        ? '#f5f4f1'
        : k === 'inner'
          ? '#fff1ab'
          : k === 'ring'
            ? '#fff6d7'
            : k === 'bike'
              ? '#e8eadb'
              : '#fffdf3',
      w + 0.45
    )
    return
  }
  if(path.park) {
    // Keep the low-resolution, distant path mask aligned with the near
    // field, including the widening at the southeastern part of the loop.
    const color = k==='inner'?'#626364':k==='dirt'?'#d5b692':'#88807c'
    if(!path.widths) stroke(c,color,w)
    else for(let i=2;i<p.length;i+=2){
      c.beginPath()
      c.moveTo(p[i-2],p[i-1]);c.lineTo(p[i],p[i+1])
      stroke(c,color,(path.widths[i/2-1]+path.widths[i/2])*.5)
    }
    return
  }
  if (k === 'street' || k === 'road') {
    stroke(c, '#bdb4a1', w + 1)
    stroke(c, k === 'street' ? '#565962' : '#686b6b', w)
    if (k === 'street' && w > 7.5) stroke(c, '#f5e3ae', 0.17, [3.8, 5.2])
  } else if (k === 'inner' || k === 'bike') {
    stroke(c, '#d0c1a5', w + 0.68)
    stroke(c, k === 'inner' ? '#717476' : '#91918a', w)
  } else if (k === 'ring') {
    stroke(c, '#a86d51', w + 0.62)
    stroke(c, '#d7ae88', w)
    stroke(c, '#e1d1bf', w - 0.85)
    stroke(c, '#bd8059', w - 0.9, [0.32, 6.5])
  } else if (k === 'dirt') stroke(c, '#bc9f75', w)
  else {
    stroke(c, '#b7ac96', w + 0.24)
    stroke(c, k === 'stairs' ? '#c7baaa' : '#ded4be', w)
    if (k === 'stairs') stroke(c, '#938270', w, [0.12, 0.35])
  }
}

function shade(c: Paint, world: Campus) {
  // Persistent contact shade under walls and canopy, independent of time of day.
  c.lineJoin = 'round'
  for (const b of world.data.buildings) {
    trace(c, b.p, true)
    stroke(c, '#151c3510', 10)
    stroke(c, '#20243d15', 5)
    stroke(c, '#1822392c', 2)
  }
  const shadow = canvas(64)
  const gradient = shadow.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#1325309e')
  gradient.addColorStop(0.44, '#0a283849')
  gradient.addColorStop(1, '#18263700')
  shadow.fillStyle = gradient
  shadow.fillRect(0, 0, 64, 64)
  for (const [x, z, h, kind] of world.data.trees) {
    const r = kind === 'palm' ? 2.2 : Math.max(2.1, h * 0.52)
    c.drawImage(shadow.canvas, x - r, z - r, r * 2, r * 2)
  }
}
export function drawSurface(c: Paint, world: Campus, chart: boolean, soil = false) {
  const { left, top, width, depth, data } = world
  const rng = random(451)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.fillStyle = chart ? '#dee4bf' : '#98aa62'
  c.fillRect(left, top, width, depth)
  const palette = chart ? mapPalette : groundPalette
  const order = [
    'rough',
    'parking',
    'apron',
    'plaza',
    'lawn',
    'garden',
    'stadium',
    'athletics',
    'soccer',
    'baseball',
    'beachvolleyball',
    'tennis',
    'basketball',
    'pool',
    'water',
    'fountain',
  ]
  const areas = [...data.areas].sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k))
  for (const a of areas) {
    if(supersededJaoArea(a))continue
    trace(c, a.p, true)
    if (!chart && a.k === 'pool') stroke(c, '#d4c7a5', 7)
    if (!chart && a.k === 'lawn') fill(c, pick(rng, ['#8bb454', '#91b752', '#91b157', '#8fb15a']))
    else fill(c, palette[a.k] || (chart ? '#b0c78b' : '#91a768'))
    if (a.k === 'parking' && !chart) {
      c.save()
      c.clip()
      const p = a.p
      let l = 0,
        t = 0,
        minX = Infinity,
        maxX = -Infinity,
        minZ = Infinity,
        maxZ = -Infinity
      for (let i = 0; i < p.length; i += 2) {
        minX = Math.min(minX, p[i])
        minZ = Math.min(minZ, p[i + 1])
        maxX = Math.max(maxX, p[i])
        maxZ = Math.max(maxZ, p[i + 1])
        const j = (i + 2) % p.length,
          dx = p[j] - p[i],
          dz = p[j + 1] - p[i + 1]
        if (dx * dx + dz * dz > l) {
          l = dx * dx + dz * dz
          t = Math.atan2(dz, dx)
        }
      }
      c.translate((minX + maxX) / 2, (minZ + maxZ) / 2)
      c.rotate(t)
      const r = Math.hypot(maxX - minX, maxZ - minZ) * 0.5
      c.beginPath()
      for (let z = -r; z < r; z += 16.6) {
        c.moveTo(-r, z)
        c.lineTo(r, z)
        for (let x = -r; x < r; x += 2.75) {
          c.moveTo(x, z - 5)
          c.lineTo(x, z + 5)
        }
      }
      stroke(c, '#eee6cf', 0.14)
      c.restore()
    }
    if (!chart) sport(c, a)
  }
  drawJaoMap(c,chart,soil)
  if (!chart) {
    for (const b of data.buildings) {
      // The club lawn reaches the planted walls on both sides of the entry.
      if(b.c==='801')continue
      trace(c, b.p, true)
      stroke(c, b.style === 'residence' ? '#cfbf9e' : '#d2c2ac', b.style === 'academic' ? 5 : 2.3)
    }
  }
  const priority = ['street', 'road', 'walk', 'dirt', 'bike', 'stairs', 'ring', 'inner']
  for (const k of priority)
    for (const p of data.paths)
      if (p.k === k && (!p.bridge || chart) && (!soil || (k === 'dirt'&&!p.park) || k === 'stairs'))
        pathPaint(c, p, chart)
  if(!soil)drawPark(c,chart)
  drawCourt(c, chart)
  drawCentre(c, chart)
  driveMap(c,chart)
  drawOval(c,chart)
  drawSocial(c, chart)
  if (chart) {
    for (const [x, z, h] of data.trees) {
      c.beginPath()
      c.arc(x, z, Math.min(4, h * 0.23), 0, TAU)
      fill(c, '#50865367')
    }
    for (const b of data.buildings) {
      trace(c, b.p, true)
      stroke(c, '#9c9e91', 1.35)
      fill(c, b.style === 'residence' ? '#d4bc99' : b.style === 'parking' ? '#abb2b2' : '#f6ead3')
      for (const h of b.holes) {
        trace(c, h, true)
        fill(c, '#bdcb98')
      }
    }
  } else shade(c, world)
}
export function atlas(world: Campus, chart: boolean, scale: number, center?: number, soil = false) {
  const w = center || world.width,
    d = center || world.depth
  const c = canvas(Math.round(w * scale), Math.round(d * scale))
  c.scale(scale, scale)
  c.translate(center ? w / 2 : -world.left, center ? d / 2 : -world.top)
  drawSurface(c, world, chart, soil)
  return c.canvas
}
export function ringPath(world: Campus) {
  const inner = world.data.paths.find((p) => p.k === 'inner')!.p
  const ring = pathPointsLoop(inner)
  // Start closest to the library, clockwise.
  ring.sort(
    (a, b) => ((Math.atan2(a.x, -a.z) - 0.66 + TAU) % TAU) - ((Math.atan2(b.x, -b.z) - 0.66 + TAU) % TAU)
  )
  return ring
}
function pathPointsLoop(p: number[]) {
  const len = nearestOnLine(0, 0, p).len
  return Array.from({ length: Math.ceil(len / 4) }, (_, i) => sampleLine(p, (i * len) / Math.ceil(len / 4)))
}
