import {mpsLinks,mesaWalk} from './mpsLinks'
import {mpsBridgeId,gallery} from '../world/mpsBridgeSite'
import {officeWalk} from '../world/mpsOfficeWalk'
import {gardenGrid,gardenSteps} from '../world/mpsGardenSite'
import {mesaEntry} from '../world/mpsAccessSite'
import {sspsId} from '../world/sspsPlan'
import {mpsGrid,sspsGrid} from '../world/surveySites'
import {phoenixLevel} from '../world/phoenixSite'
import {jaoLink,jaoRoute} from '../world/jaoBridgeRoute'
import {jaoGrid} from '../world/jaoBridgePlan'
import { bioCafeGrid, brandywineGrid, brenEventsGrid, crawfordHallGrid, kriegerGrid, mcgaughGrid, metric, phoenixGrid, plan, scienceGrid, steinhausGrid, universityClubGrid, type Axis } from '../world/surveySites'
import {dceGrid,dceBridgeID,approach,span} from '../world/studentHealthBridgePlan'
import {dceLinks,dceRoute} from '../world/studentHealthBridgeRoute'
import {onClubStairs} from '../world/universityClubSite'
import { beds } from '../world/pineCourt'
import {parkObstacles} from '../world/parkSite'
import {bankLines} from '../world/flowerBanks'
import { plazaLip } from '../world/parkApproach'
import { watsonRoute } from './watsonPath'
import { gateway, physical, onAxis, toAxis,via } from '../world/terraces'
import { type Campus, type Point, LIMIT, distance, clamp, nearestOnLine } from '../world/campus'

const { west, east, north, south } = LIMIT
const step = 1.6
const nx = Math.floor((east - west) / step) + 1,
  nz = Math.floor((south - north) / step) + 1
const size = nx * nz
const offsets = [-nx, 1, nx, -1, 1 - nx, 1 + nx, -1 + nx, -1 - nx]
const inverse = [2, 3, 0, 1, 6, 7, 4, 5]
const col = (x: number) => clamp(Math.round((x - west) / step), 0, nx - 1)
const row = (z: number) => clamp(Math.round((z - north) / step), 0, nz - 1)
const coords = (i: number) => ({ x: west + (i % nx) * step, z: north + Math.floor(i / nx) * step })
const index=(p:Point)=>row(p.z)*nx+col(p.x)
const railsBlock = (mask: number, i: number) => (mask & (1 << i)) !== 0
const minCosts: Record<string, number> = {
  ring: 10,
  inner: 10,
  walk: 10,
  bike: 11,
  road: 29,
  stairs: 19,
  street: 57,
  dirt: 16,
}

// Small binary heap. Duplicate entries are discarded as soon as a cell is settled.
export class Queue {
  keys: number[] = []
  ids: number[] = []
  put(id: number, priority: number) {
    const { keys, ids } = this
    let n = keys.length
    while (n) {
      const i = (n - 1) >> 1
      if (keys[i] <= priority) break
      keys[n] = keys[i]
      ids[n] = ids[i]
      n = i
    }
    keys[n] = priority
    ids[n] = id
  }
  pop() {
    const { keys, ids } = this
    const first = ids[0],
      key = keys.pop()!,
      last = ids.pop()!
    if (keys.length) {
      let i = 0
      while (i * 2 + 1 < keys.length) {
        let j = i * 2 + 1
        if (j + 1 < keys.length && keys[j + 1] < keys[j]) j++
        if (key <= keys[j]) break
        keys[i] = keys[j]
        ids[i] = ids[j]
        i = j
      }
      keys[i] = key
      ids[i] = last
    }
    return first
  }
}

export class Pathfinder {
  private cost = new Uint8Array(size)
  private rails = new Uint8Array(size)
  private g = new Float32Array(size)
  private prev = new Int32Array(size)
  private passages = new Map<number,ReturnType<typeof jaoLink>>()
  constructor(readonly world: Campus) {
    // Rasterize paths once, using the same footprint and bridge data as the scene.
    this.cost.fill(38)
    for (const a of world.data.areas) {
      if (a.k === 'plaza' || a.k === 'apron') this.fill(a.p, [], 14)
      if (a.k === 'garden' || a.k === 'rough') this.fill(a.p, [], 65)
    }
    for (const p of world.data.paths) {
      const price = minCosts[p.k] ?? 30
      if(p.widths) {
        for(let i=1;i<p.widths.length;i++){
          this.stroke(p.p.slice(2*i-2,2*i+2),(p.widths[i-1]+p.widths[i])*.25+.1,price,false)
        }
      } else this.stroke(p.p, p.w * 0.5 + 0.1, price, false)
    }
    for (const b of world.structures) {
      this.fill(b.p, b.holes, 255)
      for (const p of [b.p, ...b.holes]) this.stroke(p, 1.3, 255, true)
    }
    for (const [x, z] of world.data.trees) {
      const i = row(z) * nx + col(x)
      if (this.cost[i] < 255) this.cost[i] = Math.max(this.cost[i], 55)
    }
    parkObstacles((a,b,r,c,d)=>this.stroke([a,b,c,d],r+.331,255,false))
    for(const {r,line} of bankLines)this.stroke(line.flat(),r+.379,255,false)
    this.stroke(plazaLip.flatMap(([u,v])=>via(u,v)),1.147,255,false)
    for(const b of beds)for(const sign of [-1,1]){
      const a=b.u[0],d=b.u.at(-1)!
      const l=b.v0*sign,r=b.v1*sign
      this.fill([...via(a,l),...via(a,r),...via(d,r),...via(d,l)],[],255)
    }
    const east=world.bridges.some(b=>b.id===dceBridgeID)?dceLinks(world,index):[]
    for(const link of [jaoLink(index),...east,...mpsLinks(world,index)]){
      this.passages.set(link.a,link)
      this.passages.set(link.b,link)
    }
    this.bridgeEdges()
  }
  private bridgeEdges() {
    // A 2D search otherwise treats the street below a bridge as an exit
    // halfway across the deck. Reject edges that would leave over a rail.
    const { world, rails, cost } = this
    const cells = new Set<number>()
    for (const b of world.bridges) {
      const pad = b.w / 2 + 3.5
      const xs = b.p.filter((_, i) => i % 2 === 0),
        zs = b.p.filter((_, i) => i % 2 === 1)
      for (let j = row(Math.min(...zs) - pad); j <= row(Math.max(...zs) + pad); j++) {
        for (let i = col(Math.min(...xs) - pad); i <= col(Math.max(...xs) + pad); i++) {
          const k = j * nx + i
          const { x, z } = coords(k),
            d = nearestOnLine(x, z, b.p).distance
          if (d > pad) continue
          cells.add(k)
          if (cost[k] === 255 || d > b.w / 2 + 0.12) continue
          // Keep a buffer at the sides to allow rounded turns by the walker.
          const edge = d / (b.w / 2)
          cost[k] = Math.min(cost[k], 10) + Math.round(31 * edge ** 3)
        }
      }
    }
    // Surveyed elevated plazas have real stairways. Only paths crossing a
    // ramp or a flight of steps can connect the lower and upper landings.
    for (const t of [gateway, physical]) {
      for (const [a, b, , , n, width] of t.segments) {
        const corners = [onAxis(t, a, -width), onAxis(t, b, width), onAxis(t, a, width), onAxis(t, b, -width)]
        const xs = corners.map((p) => p[0]),
          zs = corners.map((p) => p[1])
        for (let j = row(Math.min(...zs) - 3); j <= row(Math.max(...zs) + 3); j++) {
          for (let i = col(Math.min(...xs) - 3); i <= col(Math.max(...xs) + 3); i++) {
            const k = j * nx + i
            cells.add(k)
            if (cost[k] === 255) continue
            const pos = coords(k),
              [u, v] = toAxis(t, pos.x, pos.z)
            if (u < a || u > b || Math.abs(v) > width) continue
            if (Math.abs(v) < 3.3) cost[k] = 10
            else if (n > 0 && Math.abs(v) > 6.3) cost[k] = 79
          }
        }
      }
    }
    // The new Aldrich podium is several metres above the service road.
    // Test incident edges as well as their end points, so its rear wall
    // cannot be used to step onto the upper balcony from below.
    for (let i = col(79); i <= col(262); i++)
      for (let j = row(-344); j <= row(-205); j++) cells.add(j * nx + i)
    // Engineering and ICS share an elevated slab above the lower walk.
    // Only the actual flights and ramps connect it to ground level.
    for (let i = col(43); i <= col(209); i++)
      for (let j = row(98); j <= row(239); j++) cells.add(j * nx + i)
    // Account for the guard walls, transverse hall ramps and the
    // three gaps in the east parapet of the Social Science promenade.
    for (let i = col(186); i <= col(290); i++)
      for (let j = row(-81); j <= row(36); j++) cells.add(j * nx + i)
    // Follow the rising paths flanking the Science Library dais. Its
    // semicircular seat wall cuts through the centre of a few grid cells.
    for (let i = col(scienceGrid.x - 17); i <= col(scienceGrid.x + 17); i++)
      for (let j = row(scienceGrid.z - 17); j <= row(scienceGrid.z + 17); j++) cells.add(j * nx + i)
    // Along the loading dock and the split-level Humanities court
    // the old path centre lines cut across the new retaining walls.
    // Include both sides of each edge in the same rise and rail test.
    const court=(grid:Axis,u:number,v:number,x:number,z:number,aisle?:(a:number,b:number)=>boolean)=>{
      const corners=[plan(grid,u,v),plan(grid,u,z),plan(grid,x,v),plan(grid,x,z)]
      const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
      const right=col(Math.max(...xs)),bottom=row(Math.max(...zs))
      for(let j=row(Math.min(...zs));j<=bottom;j++)for(let i=col(Math.min(...xs));i<=right;i++){
        const k=j*nx+i,p=coords(k),[a,b]=metric(grid,p.x,p.z)
        if(a>=u&&a<=x&&b>=v&&b<=z){
          cells.add(k)
          if(aisle?.(a,b)&&world.free(p.x,p.z,.482))cost[k]=minCosts.walk
        }
      }
    }
    // The two wells, terrace seats and curved bench split the kiosk
    // approach into several narrow lanes across the old path centreline.
    court(bioCafeGrid,-14,-17,13,5)
    // The two Phoenix flights pass either side of the projecting masonry pier.
    court(phoenixGrid,-49,-12,-3,17)
    court(phoenixGrid,-35,-44,-18,-12)
    // The 1.3 m allowance around each handrail closes the 801 stair on
    // the coarse routing grid. Restore cells with physical clearance and
    // still reject edges that would cross the drop at the side of the deck.
    if(world.byNumber.has('801'))court(universityClubGrid,-31,-20,-5,-2,onClubStairs)
    // Traverse the actual stair landings at the Bio Sci terrace and the
    // dining hall. The older map trace cuts directly across their walls.
    court(mcgaughGrid,-56,-108,62,-31)
    court(brandywineGrid,-54,-53,54,55)
    court(steinhausGrid,-38,-43,43,39)
    court(kriegerGrid,-54,-24,42,88)
    court(jaoGrid,-24,-19,31,19)
    // The pool approach makes a right turn below the rail. The original
    // path crosses the retaining wall halfway up the new steps. Test both
    // ends of the promenade and the two flights at the arena in the same way.
    if(world.byNumber.has('903')){
      court(crawfordHallGrid,27,-66,52,35,(u,v)=>
        (u<32.94&&u>29.28&&v>=-46&&v<=-19)||
        (v> -20.847&&v< -18.234&&u<41&&u>29.96))
      court(crawfordHallGrid,-41,-25,29,61)
    }
    if(world.byNumber.has('901')){
      court(brenEventsGrid,-43,30,-29,49)
      court(brenEventsGrid,0,-50,12,-34)
    }
    // The east stair from the SSPS half landing projects across the
    // former footpath. Test the cheeks and treads between grid cells.
    if(world.byId.has(sspsId))court(sspsGrid,70,12,84,25)
    if(world.bridges.some(b=>b.id===mpsBridgeId)){
      court(mpsGrid,68,-25,110,11,(u,v)=>officeWalk.level(u,v)!==undefined)
      court(gardenGrid,-8,-3.79,18.3,5,(u,v)=>gardenSteps.level(u,v)!==undefined)
      court(mpsGrid,-46,25,21,63,(u,v)=>gallery.level(u,v)!==undefined||mesaEntry.level(u,v)!==undefined)
    }
    // The switchback and both end flights lie beyond the main span's
    // rail buffer. Test their actual drops and clear the inflated corner
    // of CE6 only for cells that fall on the surveyed approach.
    if(world.bridges.some(b=>b.id===dceBridgeID)){
      const path=(x:number,z:number)=>span.level(x,z)!==undefined||approach.level(x,z)!==undefined
      court(dceGrid,-6.7,-12.8,4.2,14.1,path)
      court(dceGrid,41.4,-14.3,48.1,11.7,path)
    }
    for (const k of cells) {
      const from = coords(k)
      // The map buffer closes the walk between the glass corner and
      // Phoenix's projecting pier. Use the actual faces and test the
      // clearance between cells so that the level approach stays open.
      const phoenix=phoenixLevel(from.x,from.z)
      if(phoenix!==undefined&&world.free(from.x,from.z,.424))
        cost[k]=Math.min(cost[k],phoenix>4.1?14:19)
      for (const i of [1, 2, 4, 5]) {
        const j = k + offsets[i],
          to = coords(j)
        let y = world.deck(from.x, from.z)
        for (let n = 1; n <= 7; n++) {
          const x = from.x + ((to.x - from.x) * n) / 7,
            z = from.z + ((to.z - from.z) * n) / 7
          const next = world.deck(x, z)
          if (Math.abs(next - y) > 0.34 || world.blockedAt(x, z, next, 0.304) ||
              (phoenix!==undefined&&!world.free(x,z,.334))) {
            rails[k] |= 1 << i
            rails[j] |= 1 << inverse[i]
            break
          }
          y = next
        }
      }
    }
  }
  private fill(outline: number[], holes: number[][], value: number) {
    let z0 = Infinity,
      z1 = -Infinity
    for (let i = 1; i < outline.length; i += 2) {
      z0 = Math.min(z0, outline[i])
      z1 = Math.max(z1, outline[i])
    }
    const rings = [outline, ...holes]
    for (let r = row(z0); r <= row(z1); r++) {
      const z = north + r * step,
        xs: number[] = []
      for (const p of rings)
        for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) {
          if (p[a + 1] > z !== p[b + 1] > z)
            xs.push(p[a] + ((p[b] - p[a]) * (z - p[a + 1])) / (p[b + 1] - p[a + 1]))
        }
      xs.sort((a, b) => a - b)
      for (let e = 0; e + 1 < xs.length; e += 2)
        this.cost.fill(value, r * nx + col(xs[e]), r * nx + col(xs[e + 1]) + 1)
    }
  }
  private stroke(p: number[], r: number, price: number, closed: boolean) {
    const cost = this.cost
    for (let a = 0; a < (closed ? p.length : p.length - 2); a += 2) {
      const b = (a + 2) % p.length,
        x = p[a],
        z = p[a + 1],
        u = p[b],
        v = p[b + 1]
      if (
        Math.min(x, u) > east + r ||
        Math.max(x, u) < west - r ||
        Math.min(z, v) > south + r ||
        Math.max(z, v) < north - r
      )
        continue
      const dx = u - x,
        dz = v - z,
        l2 = dx * dx + dz * dz || 1
      const c0 = col(Math.min(x, u) - r),
        c1 = col(Math.max(x, u) + r),
        z1 = row(Math.max(z, v) + r)
      for (let j = row(Math.min(z, v) - r); j <= z1; j++)
        for (let i = c0; i <= c1; i++) {
          const k = j * nx + i
          const px = west + i * step - x,
            pz = north + j * step - z
          const t = clamp((px * dx + pz * dz) / l2)
          if ((px - dx * t) ** 2 + (pz - dz * t) ** 2 > r * r) continue
          if (price === 255 || price < cost[k] || (price > 42 && cost[k] === 38)) cost[k] = price
        }
    }
  }
  private nearest(p: Point) {
    const x = col(p.x),
      z = row(p.z)
    if (this.cost[z * nx + x] < 255) return z * nx + x
    let best = -1,
      score = Infinity
    for (let r = 1; r <= 60; r++) {
      for (let j = Math.max(0, z - r); j <= Math.min(nz - 1, z + r); j++)
        for (let i = Math.max(0, x - r); i <= Math.min(nx - 1, x + r); i++) {
          if (Math.max(Math.abs(j - z), Math.abs(i - x)) !== r) continue
          const k = j * nx + i
          if (this.cost[k] === 255) continue
          const s = distance(coords(k), p) + this.cost[k] * 0.012
          if (s < score) {
            best = k
            score = s
          }
        }
      if (best >= 0) return best
    }
    return best
  }
  find(start: Point, end: Point, parked: readonly Point[] = []): Point[] | undefined {
    // Carts can be moved between searches. Temporarily block only the occupied
    // cells, leaving the much larger campus grid untouched after the search.
    const regular = (a:Point,b:Point) => jaoRoute(a,b,(p,q)=>this.search(p,q)) ?? this.search(a,b)
    const grid = (a:Point,b:Point) => dceRoute(this.world,a,b,regular) ?? regular(a,b)
    const solve = () => watsonRoute(start, end, grid) ?? grid(start,end)
    const mesa=mesaWalk(this.world,start,end)
    if(mesa&&!parked.some(p=>nearestOnLine(p.x,p.z,mesa.flatMap(q=>[q.x,q.z])).distance<2.3))return mesa
    if (!parked.length) return solve()
    const saved = new Map<number, number>()
    try {
      for (const cart of parked) {
        for (let z = row(cart.z - 2.5); z <= row(cart.z + 2.5); z++) {
          for (let x = col(cart.x - 2.5); x <= col(cart.x + 2.5); x++) {
            const k = z * nx + x
            if (distance(coords(k), cart) > 2.3 || this.cost[k] === 255) continue
            saved.set(k, this.cost[k])
            this.cost[k] = 255
          }
        }
      }
      return solve()
    } finally {
      for (const [k, v] of saved) this.cost[k] = v
    }
  }
  private search(start: Point, end: Point): Point[] | undefined {
    const src = this.nearest(start),
      dst = this.nearest(end)
    if (src < 0 || dst < 0) return
    const { prev, g, cost } = this
    const tx = dst % nx,
      tz = Math.floor(dst / nx)
    g.fill(Infinity)
    g[src] = 0
    const open = new Queue()
    open.put(src, 0)
    while (open.ids.length) {
      const i = open.pop()
      if (i === dst) {
        const pts: (Point & {y?:number})[] = [end]
        for (let k = i; k !== src; k = prev[k]) {
          pts.push(coords(k))
          const tunnel=this.passages.get(k)
          if(tunnel&&prev[k]===(k===tunnel.a?tunnel.b:tunnel.a))pts.push(...tunnel.trace(k))
        }
        pts.push(start)
        const simple: Point[] = []
        for (let j = pts.length - 1; j >= 0; j--) {
          const q = pts[j],
            n = simple.length
          if (n && distance(simple[n - 1], q) < 0.001) continue
          if (n > 1) {
            const a = simple[n - 2],
              b = simple[n - 1]
            if (Math.abs((b.x - a.x) * (q.z - a.z) - (b.z - a.z) * (q.x - a.x)) < 1e-5) simple.pop()
          }
          simple.push(j>0 && j<pts.length-1 && q.y!==undefined ? q : { x:q.x, z:q.z })
        }
        if (simple.length === 1) simple.push({ ...end })
        return simple
      }
      const base = g[i]
      if (base < 0) continue
      g[i] = -1
      const x = i % nx,
        z = Math.floor(i / nx)
      const tunnel=this.passages.get(i)
      if (tunnel) {
        const j=i===tunnel.a?tunnel.b:tunnel.a
        const next=base+tunnel.length/step*minCosts.bike
        if (cost[j]!==255 && next<g[j]-.001) {
          prev[j]=i
          g[j]=next
          open.put(j,next+10*Math.hypot((j%nx)-tx,Math.floor(j/nx)-tz))
        }
      }
      for (let k = 0; k < 8; k++) {
        const j = i + offsets[k]
        if (
          railsBlock(this.rails[i], k) ||
          j < 0 ||
          j >= size ||
          g[j] < 0 ||
          cost[j] === 255 ||
          Math.abs((j % nx) - x) > 1
        )
          continue
        if (k > 3 && (cost[z * nx + (j % nx)] === 255 || cost[Math.floor(j / nx) * nx + x] === 255)) continue
        const next = base + (cost[i] + cost[j]) * (k < 4 ? 0.5 : Math.SQRT1_2)
        if (next >= g[j] - 0.001) continue
        prev[j] = i
        g[j] = next
        const dx = Math.abs((j % nx) - tx),
          dz = Math.abs(Math.floor(j / nx) - tz)
        const h = Math.max(dx, dz) + 0.41421356 * Math.min(dx, dz)
        open.put(j, next + 10 * h)
      }
    }
  }
}

export function line(pts: Point[]) {
  return pts.flatMap((p) => [p.x, p.z])
}
