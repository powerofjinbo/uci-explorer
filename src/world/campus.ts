import { lowerOffice, officeObstacle } from './administrationGrade'
import {mesaVerge} from './mpsAccessSite'
import {mpsBridgeId,surveyedMps} from './mpsBridgeSite'
import {barriers as barclayBarriers,barclayPaths} from './barclaySite'
import {loadingLevel,vehicleObstacle} from './vehicleSite'
import {vehicleId} from './vehiclePlan'
import {vehiclePaths} from './vehicleWalk'
import {barriers as airbBarriers,seatAirbTrees} from './airbSite'
import {stairBarrier as eventsBarrier,stairLevel as eventsStair} from './brenEventsAccess'
import {eventsMargins,eventsTrees} from './brenEventsSite'
import {barriers as crawfordMargins,crawfordLevel,crawfordObstacle,crawfordTrees} from './crawfordSite'
import {aquaticsId,outline as aquatics,water as poolY} from './aquaticsPlan'
import {airbGrid,barclayGrid,brenEventsGrid,crawfordHallGrid} from './surveySites'
import {scpsTrees} from './scpsTrees'
import {rowlandLevel,rowlandObstacle,rowlandTrees} from './rowlandSite'
import {mpsId} from './mpsPlan'
import {mpsTrees} from './mpsTrees'
import {mpsLevel,mpsObstacle,underMps} from './mpsSite'
import {scpsLevel,scpsObstacle} from './scpsSite'
import {educationLanding,educationObstacle} from './undergradLanding'
import {brandywineStems} from './brandywineStems'
import {pippinId,pippinCourtId} from './pippinPlan'
import {pippinBarriers,pippinPaths,strip as pippinStrip} from './pippinSite'
import {pippinGrid} from './surveySites'
import {middleBarriers,mirkwoodPaths,mirkwoodTrees} from './middleSite'
import {phoenixLevel,phoenixObstacle,phoenixPaths,phoenixTrees} from './phoenixSite'
import {bioCafeObstacle} from './bioCafeSite'
import {bioStairObstacle} from './bioStairPlan'
import {apsTrees} from './apsTrees'
import {sspsLevel,sspsObstacle} from './sspsSite'
import {reconcileSspsPaths,sspsSpan} from './sspsPaths'
import {sspsTrees} from './sspsTrees'
import {apsLevel,apsObstacle} from './apsSite'
import {brandywineLevel,brandywineObstacle} from './brandywineSite'
import {musicMediaLevel} from './musicMediaSite'
import {dceBridgeID,dceLevel,dceObstacle,dcePaths,dceTrees,surveyedDCE} from './studentHealthBridgePlan'
import {healthPaths,healthObstacle} from './studentHealthSite'
import {clubBarriers,reconcileClubPaths} from './universityClubSite'
import {reconcileJaoPaths} from './jaoCycleway'
import {jaoObstacles} from './jaoPlan'
import {beallObstacle} from './beallSite'
import {rockwellLevel,rockwellObstacle} from './rockwellSite'
import {biologyTrees} from './bioThreeGarden'
import {engineeringExitLevel} from './engineeringHallSite'
import {engineeringCourtTrees} from './engineeringTrees'
import {humanitiesTrees} from './humanitiesGarden'
import {mstbTrees} from './mstbGarden'
import {memoryTrees} from './memoryTrees'
import {naturalTwoLevel,naturalTwoObstacle} from './naturalTwoSite'
import {jaoBridgeLevel,jaoBridgeObstacle} from './jaoBridgeSite'
import {gatewayRampObstacle} from './gatewayRampPlan'
import {cartObstacle,cartLevel} from './libraryCartPlan'
import {naturalOneTrees} from './naturalOneSite'
import {humanitiesHallUpper,humanitiesHallObstacle} from './humanitiesHallSite'
import {humanitiesMallLevel} from './humanitiesMallSite'
import {kriegerLevel} from './kriegerSite'
import {steinhausLevel} from './steinhausSite'
import {cafeStems,parkviewTrees,steinhausTrees} from './scienceTrees'
import {rearBarriers,reinesTrees} from './reinesYard'
import {bedLip,bedTop,serviceTrees} from './servicesSite'
import {porchTrees,reconcilePorch} from './culturalSite'
import {plantObstacle,plantTrees} from './centralPlantSite'
import {greenhouseObstacle,greenhousePaths,greenhouseVerge} from './greenhouseGrade'
import {lawObstacle,lawPaths,towerLevel} from './lawSite'
import {lawTrees} from './lawTrees'
import {trailerObstacle,trailerPaths,trailerTrees} from './socialTrailerSite'
import {servicesPaths} from './publicServicesSite'
import {healthTwoPaths} from './healthTwoSite'
import {continuingDeck,continuingObstacle,continuingSite} from './continuingSite'
import {mpaaObstacle,mpaaTrees} from './mpaaSite'
import {meragePlanting} from './merageTrees'
import {mallTrees} from './mallTrees'
import {athleticsTrees} from './athleticsTrees'
import {artsTrees} from './artsTrees'
import {artsBridgeID,artsBridgeLevel,artsBridgeObstacle,surveyedArts} from './artsBridgeSite'
import {mesaID,mesaLevel,nearMesa,surveyedMesa} from './mesaSite'
import {patioTrees} from './studentDohenyGarden'
import {studentTrees} from './studentSite'
import {behaviorGround} from './behaviorSite'
import {oneGround,bedOutlines,terraceBeds,hedge} from './ecologyOneSite'
import {ecoBeds} from './ecologyWalk'
import {oneTrees} from './ecologyOneGarden'
import {lectureTrees,labCourtBeds} from './pslhSite'
import {croulTrees} from './croulGarden'
import {dropObstacle} from './naturalDropSite'
import {drakeRoad} from './naturalDrive'
import {dockTrees,dropTrees} from './naturalAccessTrees'
import {serviceObstacle as scienceServiceObstacle} from './naturalServiceSite'
import {bisonAccess,bisonObstacle} from './bisonSite'
import {bisonId} from './bisonPlan'
import {nixonId} from './artStudioPlan'
import {athleticsGardenObstacle} from './athleticsGardenSite'
import {athleticsBlocks,athleticsLevel,athleticsObstacle,nearAthletics} from './athleticsSite'
import {nearStudioFour,studioFourDeck,studioFourObstacle} from './studioFourSite'
import {trevorCourtLevel,trevorCourtObstacle} from './trevorCourtSite'
import {artsServiceLevel,artsServiceObstacle} from './artsServiceSite'
import {artStudioLevel,artStudioObstacle} from './artStudioSite'
import {cohenTheatreBlocks} from './cohenTheatreSite'
import {croulBlocks} from './croulSite'
import {behaviorTrees} from './behaviorGrove'
import {ecologyTrees} from './ecologyGrove'
import {ecologyGround,meadow,westEdges} from './ecologySite'
import {plazaTrees,plazaFixtures} from './plazaGrove'
import {plazaStairLevel,plazaStairObstacle} from './plazaStairPlan'
import {plazaWater,lectureBeds,lectureBenches,basin,nearPlaza,plazaSurface} from './plazaSite'
import { nearSocial,socialObstacle,socialLevel,socialTrees } from './socialSite'
import { pavilionTrees } from './pavilionSite'
import { onRotundaSeat, scienceTrees } from './scienceSite'
import { isebTrees, isebExtraLevel, isebObstacle } from './isebSite'
import { calitTrees } from './calitSite'
import { registerBuilding, outlineAt, universityClubGrid, servicesGrid, reinesGrid, pslhGrid, athleticsGrid, cohenTheatreGrid, croulGrid, ecologyOneGrid, ecologyGrid, plazaGrid, socialLectureGrid } from './surveySites'
import { decodeContours } from './contours'
import { approaches,edgeSite,smoothApproach } from './parkApproach'
import { libraryBarrier, libraryFootprint, libraryLevel } from './libraryPlan'
import { round, spans, onWatson, nearWatson, watsonLevel, onStructure } from './watsonSite'
import { roseU, roseV, plantings } from './roseLayout'
import { gateway,toAxis,barVia, barBorders, offsite, paved, underDeck, via, physical, onAxis, heightAt } from './terraces'
export type Point = { x: number; z: number }
export type Path = { k: string; w: number; p: number[]; n?: string; bridge?: boolean; id?: number; park?: boolean; widths?: number[] }
export type Area = { k: string; p: number[]; r?: number[]; id?: number }
export type Building = Point & {
  id: number
  n: string
  c: string
  p: number[]
  holes: number[][]
  levels: number
  base: number
  h: number
  style: 'academic' | 'residence' | 'utility' | 'store' | 'parking'
  source: string
  rooftop?: [x: number, z: number, w: number, d: number, angle: number, height: number, kind: number][]
}
export type Tree = [
  x:number, z:number, height:number,
  kind:'gum' | 'oak' | 'bloom' | 'pine' | 'palm',
  width?:number, depth?:number, axis?:number, habit?:number, diameterCm?:number,
  profile?:number, radii0?:number, radii1?:number,
]
export type Data = {
  origin: [number, number]
  extent: [number, number, number, number]
  buildings: Building[]
  paths: Path[]
  areas: Area[]
  trees: Tree[]
  benches: [number, number][]
  shuttle?: { stops: [number, number, number][]; loop: number[]; path: number[] }
}

export const TAU = Math.PI * 2
export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(v, max))
export const lerp = (a: number, b: number, f: number) => a + (b - a) * f
export const approach = (a: number, b: number, rate: number, dt: number) =>
  lerp(a, b, 1 - Math.exp(-rate * dt))
export const deltaAngle = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const fromAngle = (a: number) => ({ x: Math.sin(a), z: -Math.cos(a) })
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export const bearing = (a: Point, b: Point) => Math.atan2(b.x - a.x, a.z - b.z)
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export const pick = <T>(rng: () => number, list: T[]) => list[Math.floor(rng() * list.length)]
export const pathPoints = (p: number[]) =>
  Array.from({ length: p.length / 2 }, (_, i) => ({ x: p[i * 2], z: p[i * 2 + 1] }))
export const coord = (p: number[], i: number): Point => ({ x: p[i], z: p[i + 1] })
export function inside(x: number, z: number, p: number[]) {
  let odd = false
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    if (p[i + 1] > z !== p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i])
      odd = !odd
  }
  return odd
}
export function nearestOnLine(x: number, z: number, p: number[], close = false, levels?: number[], foot = 0) {
  let dist2 = Infinity,
    nx = 0,
    nz = 0,
    along = 0,
    len = 0,
    edge = 0
  const end = close ? p.length : p.length - 2
  for (let i = 0; i < end; i += 2) {
    const j = (i + 2) % p.length,
      dx = p[j] - p[i],
      dz = p[j + 1] - p[i + 1]
    const d = dx * dx + dz * dz
    if (!d) continue
    const t = clamp(((x - p[i]) * dx + (z - p[i + 1]) * dz) / d)
    const a = p[i] + dx * t,
      b = p[i + 1] + dz * t
    // The same point in plan can be more than one full turn apart on a
    // ramp. Ignore normal stair rise, then prefer the current elevation.
    const dh = levels ? Math.max(0, Math.abs(lerp(levels[i / 2], levels[j / 2], t) - foot) - 0.207) : 0
    const q = (x - a) ** 2 + (z - b) ** 2 + dh * dh * 1.868
    if (q < dist2) {
      dist2 = q
      nx = a
      nz = b
      along = len + t * Math.sqrt(d)
      edge = i
    }
    len += Math.sqrt(d)
  }
  return { distance: Math.sqrt(dist2), x: nx, z: nz, along, len, edge }
}
export function sampleLine(p: number[], at: number) {
  for (let i = 0; i < p.length - 2; i += 2) {
    const dx = p[i + 2] - p[i],
      dz = p[i + 3] - p[i + 1],
      l = Math.hypot(dx, dz)
    if (!l) continue
    if (at <= l || i === p.length - 4) {
      const f = clamp(at / l)
      return { x: p[i] + dx * f, z: p[i + 1] + dz * f, theta: Math.atan2(dz, dx) }
    }
    at -= l
  }
  return { x: p[0], z: p[1], theta: 0 }
}

export type Bridge = Path & { height: (at: number) => number; len: number }
export const LIMIT = { west: -1160, east: 1670, north: -1040, south: 1010 }
type Obstacle = { p: number[]; holes: number[][]; top: number; building?: Building }
export class Campus {
  static decodeContours=decodeContours
  readonly index = new Map<number, Obstacle[]>()
  readonly bridges: Bridge[] = []
  readonly structures: Obstacle[] = []
  readonly byId = new Map<number, Building>()
  readonly byNumber = new Map<string, Building>()
  readonly left: number
  readonly top: number
  readonly spacing:1|4
  readonly width: number
  readonly depth: number
  constructor(
    readonly data: Data,
    readonly relief: Int16Array,
    readonly mountains: Int16Array
  ) {
    ;[this.left, this.top, this.width, this.depth] = data.extent
    this.spacing=relief.length===(this.width+1)*(this.depth+1)?1:4
    if (relief.length !== (this.width / this.spacing + 1) * (this.depth / this.spacing + 1))
      throw new Error('Invalid elevation grid')
    if(this.width>1400){
      reconcileJaoPaths(data.paths)
      if(data.buildings.some(b=>b.id===171194279)){
        reconcileSspsPaths(data.paths)
        sspsTrees(data.trees)
      }
      if(data.buildings.some(b=>b.c==='105'))serviceTrees(data.trees)
      if(data.buildings.some(b=>b.c==='103')){
        reconcilePorch(data.paths)
        porchTrees(data.trees)
      }
      if(data.buildings.some(b=>b.c==='325'))calitTrees(data.trees)
      if(data.buildings.some(b=>b.c==='419'))isebTrees(data.trees)
      if(data.buildings.some(b=>b.c==='903'))crawfordTrees(data.trees)
      if(data.buildings.some(b=>b.c==='901'))eventsTrees(data.trees)
      if(data.buildings.some(b=>b.id===171169299))apsTrees(data.trees)
      if(data.buildings.some(b=>b.id===781126068))brandywineStems(data.trees)
      if(data.buildings.some(b=>b.id===1051403930))cafeStems(data.trees)
      if(data.buildings.some(b=>b.c==='902'))plantTrees(data.trees)
      if(data.buildings.some(b=>b.c==='520'))scienceTrees(data.trees)
      if(data.buildings.some(b=>b.c==='605'))pavilionTrees(data.trees)
      if(data.buildings.some(b=>b.c==='204')){
        phoenixPaths(data.paths)
        phoenixTrees(data.trees)
      }
      if(data.buildings.some(b=>b.c==='203')){
        trailerPaths(data.paths)
        trailerTrees(data.trees)
      }
      if(data.buildings.some(b=>b.id===vehicleId))vehiclePaths(data.paths)
      if(data.buildings.some(b=>b.c==='201'))socialTrees(data.trees)
      if(data.buildings.some(b=>b.c==='211'))plazaTrees(data.trees)
      if(data.buildings.some(b=>b.c==='215'))ecologyTrees(data.trees)
      if(data.buildings.some(b=>b.c==='214'))behaviorTrees(data.trees)
      if(data.buildings.some(b=>b.c==='210'))oneTrees(data.trees)
      if(data.buildings.some(b=>b.c==='4')){
        lawTrees(data.trees)
        lawPaths(data.paths)
      }
      if(data.buildings.some(b=>b.c==='2'))mpaaTrees(data.trees)
      if(data.buildings.some(b=>b.c==='222'))meragePlanting(data.trees)
      if(data.buildings.some(b=>b.c==='610'))mallTrees(data.trees)
      if(data.buildings.some(b=>b.c==='712'))artsTrees(data.trees)
      if(data.buildings.some(b=>b.id===mpsId))mpsTrees(data.trees)
      if(data.buildings.some(b=>b.c==='625'))athleticsTrees(data.trees)
      if(data.buildings.some(b=>b.c==='417'))croulTrees(data.trees)
      if(data.buildings.some(b=>b.c==='653'))seatAirbTrees(data.trees)
      if(data.buildings.some(b=>b.c==='400'))rowlandTrees(data.trees)
      if(data.buildings.some(b=>b.c==='401'))reinesTrees(data.trees)
      if(data.buildings.some(b=>b.c==='403'))parkviewTrees(data.trees)
      if(data.buildings.some(b=>b.c==='502'))steinhausTrees(data.trees)
      if(data.buildings.some(b=>b.c==='600'))humanitiesTrees(data.trees)
      if(data.buildings.some(b=>b.id===158053291))engineeringCourtTrees(data.trees)
      if(data.buildings.some(b=>b.c==='415'))mstbTrees(data.trees)
      if(data.buildings.some(b=>b.id===bisonId))bisonAccess(data.paths,data.trees)
      if(data.buildings.some(b=>b.c==='402')){
        dropTrees(data.trees)
        drakeRoad(data.paths)
      }
      if(data.buildings.some(b=>b.c==='517')){
        naturalOneTrees(data.trees)
        dockTrees(data.trees)
      }
      if(data.buildings.some(b=>b.c==='519'))biologyTrees(data.trees)
      if(data.buildings.some(b=>b.c==='512'))memoryTrees(data.trees)
      if(data.buildings.some(b=>b.c==='411'))lectureTrees(data.trees)
      if(data.buildings.some(b=>b.id===171169300))scpsTrees(data.trees)
      if(data.buildings.some(b=>b.id===157979900)){
        studentTrees(data.trees)
        patioTrees(data.trees)
      }
      const w=this.width/this.spacing+1
      if(data.buildings.some(b=>b.c==='514')){
        greenhousePaths(data.paths)
        for(let j=Math.ceil((-194-this.top)/this.spacing);j<=Math.floor((-86-this.top)/this.spacing);j++){
          if(j<0||j>this.depth/this.spacing)continue
          for(let i=Math.max(0,Math.ceil((-257-this.left)/this.spacing));i<=Math.min(w-1,Math.floor((-186-this.left)/this.spacing));i++){
            const k=j*w+i
            relief[k]=Math.round(100*greenhouseVerge(this.left+i*this.spacing,this.top+j*this.spacing,relief[k]*.01))
          }
        }
      }
      if(data.buildings.some(b=>b.id===mpsId)){
        for(let j=Math.max(0,Math.ceil((-489-this.top)/this.spacing));j<=Math.min(this.depth/this.spacing,Math.floor((-442-this.top)/this.spacing));j++){
          for(let i=Math.max(0,Math.ceil((-327-this.left)/this.spacing));i<=Math.min(w-1,Math.floor((-299-this.left)/this.spacing));i++){
            const k=j*w+i
            relief[k]=Math.round(100*mesaVerge(this.left+i*this.spacing,this.top+j*this.spacing,relief[k]*.01))
          }
        }
      }
      for(let z=-170;z< -71;z+=this.spacing){
        for(let x=43;x<139;x+=this.spacing){
          const a=Math.round((x-this.left)/this.spacing),b=Math.round((z-this.top)/this.spacing)
          const [u,v]=toAxis(gateway,this.left+a*this.spacing,this.top+b*this.spacing)
          relief[b*w+a]=Math.round(100*smoothApproach(u,v,relief[b*w+a]*.01))
        }
      }
      // These asphalt arcs run below trees. Add them to both the road
      // material mask and the route graph, once per campus dataset.
      for(const b of approaches){
        const id=-40100-b.sign
        if(data.paths.some(p=>p.id===id))continue
        const p:number[]=[]
        for(let k=0;k<=41;k++)p.push(...via(...edgeSite(b,k/41)))
        data.paths.push({k:'bike',w:b.width,p,id})
      }
    }
    for (const b of data.buildings) {
      // The campus directory lists the eastern studios separately. The
      // source polygon for Nixon Theatre has no name or building number.
      if(b.id===nixonId){
        b.c='720'
        b.n='Sculpture and Ceramic Studios / Nixon Theatre'
      }
      if(b.id===vehicleId)b.style='academic'
      // The registrar now lists the former Bio Sci Admin trailer as BIMO.
      if(b.id===bisonId){
        b.c='515'
        b.n='Bison Modular'
      }
      const survey=registerBuilding(b)
      this.byId.set(b.id, b)
      if (b.c && !this.byNumber.has(b.c)) this.byNumber.set(b.c, b)
      const extra =
        b.id === 781126068 ? 24 : b.id === 781125197 ? 23 : b.c === '111' ? 7.2 : b.c === '113' ? 10 : 2.8
      const equipment = b.rooftop?.reduce((max, f) => Math.max(max, f[5] + 0.5), 0) ?? 0
      let footprint = survey?.plinth ? outlineAt(survey.axis,survey.plinth) : b.p
      // The original footprints include the open balconies. Keep the passage
      // between the door and parapet accessible to a first-person visitor.
      if (b.c === '102' || b.c === '101') {
        footprint = libraryFootprint(b.c === '102').flatMap(([u,v])=>via(u,v))
      }
      if (b.c === '111') {
        // The podium perimeter and two colonnades are open circulation space.
        footprint = [
          [-35.42, -10.055],
          [-20.47, -10.055],
          [-20.47, -20.61],
          [24.47, -20.61],
          [24.47, -10.03],
          [35.46, -10.03],
          [35.46, 12.916],
          [24.47, 12.916],
          [24.47, 23.4],
          [5.17, 23.4],
          [5.17, 22.98],
          [4.2, 21.9],
          [4.2, 19.75],
          [-0.45, 19.75],
          [-0.45, 21.9],
          [-1.4, 22.98],
          [-1.4, 23.4],
          [-20.47, 23.4],
          [-20.47, 12.916],
          [-35.42, 12.916],
          [-35.42, 9.844],
          [-32.08, 9.844],
          [-32.08, -7.242],
          [-35.42, -7.242],
        ].flatMap(([u, v]) => offsite(u, v))
      }
      if (survey?.groundWalls) {
        for (const ring of survey.groundWalls)
          this.block({p:outlineAt(survey.axis,ring),holes:[],top:survey.top+.24,building:b})
        continue
      }
      this.block({
        p: footprint,
        holes: b.holes,
        top: survey ? survey.top + .24 : b.base + b.h + Math.max(extra, equipment),
        building: b,
      })
    }
    this.block({
      p: Array.from({ length: 40 }, (_, i) =>
        via(round.u + 4.723 * Math.cos((i * TAU) / 40), round.v + 4.723 * Math.sin((i * TAU) / 40))
      ).flat(),
      holes: [],
      top: -3.51,
    })
    for (const outline of barBorders)
      this.block({ p: outline.flatMap(([u, v]) => barVia(u, v)), holes: [], top: -0.85 })
    for (const outline of plantings) {
      const p = outline.flatMap(([x, z]) => via(roseU + x, roseV + z))
      this.block({ p, holes: [], top: 1.174 })
    }
    this.block({
      p: Array.from({ length: 24 }, (_, i) =>
        via(roseU + 1.064 * Math.cos((i * TAU) / 24), roseV + 1.064 * Math.sin((i * TAU) / 24))
      ).flat(),
      holes: [],
      top: 0.465,
    })
    if(data.buildings.some(b=>b.id===pippinId)){
      pippinPaths(data.paths)
      for(const obstacle of pippinBarriers)this.block(obstacle)
    }
    if(data.buildings.some(b=>b.id===624107480)){
      mirkwoodPaths(data.paths)
      mirkwoodTrees(data.trees)
      for(const obstacle of middleBarriers)this.block(obstacle)
    }
    if(data.buildings.some(b=>b.c==='210')){
      bedOutlines.forEach((path,i)=>this.block({p:outlineAt(ecologyOneGrid,path),holes:[],top:terraceBeds[i].top}))
      this.block({p:outlineAt(ecologyOneGrid,hedge),holes:[],top:9.537})
    }
    if(data.buildings.some(b=>b.c==='903')){
      for(const {path,top} of crawfordMargins)this.block({p:outlineAt(crawfordHallGrid,path),holes:[],top})
    }
    if(data.buildings.some(b=>b.c==='901')){
      for(const path of eventsMargins)this.block({p:outlineAt(brenEventsGrid,path),holes:[],top:-.97})
    }
    if(data.buildings.some(b=>b.c==='1')){
      barclayPaths(data.paths)
      for(const ring of barclayBarriers)this.block({p:outlineAt(barclayGrid,ring),holes:[],top:-1.23})
    }
    if(data.buildings.some(b=>b.c==='653')){
      for(const {path,top} of airbBarriers)this.block({p:outlineAt(airbGrid,path),holes:[],top})
    }
    if(data.buildings.some(b=>b.c==='5'))healthPaths(data.paths)
    if(data.paths.some(p=>p.id===dceBridgeID)){
      dceTrees(data.trees)
      dcePaths(data.paths)
    }
    if(data.buildings.some(b=>b.c==='7'))servicesPaths(data.paths,data.trees)
    if(data.buildings.some(b=>b.c==='6'))healthTwoPaths(data.paths,data.trees)
    if(data.buildings.some(b=>b.c==='8'))continuingSite(data.trees,data.paths)
    if(data.buildings.some(b=>b.c==='801')){
      reconcileClubPaths(data.paths)
      for(const {path,top} of clubBarriers)this.block({p:outlineAt(universityClubGrid,path),holes:[],top})
    }
    if(data.buildings.some(b=>b.c==='401')){
      for(const {path,top} of rearBarriers)this.block({p:outlineAt(reinesGrid,path),holes:[],top})
    }
    if(data.buildings.some(b=>b.c==='411')){
      if(data.buildings.some(b=>b.id===171169300))scpsTrees(data.trees)
      for(const {path,top} of labCourtBeds)this.block({p:outlineAt(pslhGrid,path),holes:[],top})
    }
    if(data.buildings.some(b=>b.c==='417')){
      for(const {path,top} of athleticsBlocks)this.block({p:outlineAt(athleticsGrid,path),holes:[],top})
      for(const {path,top} of cohenTheatreBlocks)this.block({p:outlineAt(cohenTheatreGrid,path),holes:[],top})
      for(const {path,top} of croulBlocks)this.block({p:outlineAt(croulGrid,path),holes:[],top})
    }
    if(data.buildings.some(b=>b.c==='105')){
      this.block({p:outlineAt(servicesGrid,bedLip),holes:[],top:bedTop})
    }
    if(data.buildings.some(b=>b.c==='215')){
      for(const {rect,rim} of ecoBeds)this.block({p:outlineAt(ecologyGrid,rect),holes:[],top:rim})
      for(const {outer,top} of meadow)this.block({p:outlineAt(ecologyGrid,outer),holes:[],top})
      for(const edge of westEdges)this.block({p:outlineAt(ecologyGrid,edge),holes:[],top:9.977})
    }
    for (const a of data.areas) {
      if(a.id===pippinCourtId){
        a.r=a.p=outlineAt(pippinGrid,pippinStrip)
        continue
      }
      if(a.id===aquaticsId){
        a.r=a.p=outlineAt(crawfordHallGrid,aquatics)
        this.block({p:a.p,holes:[],top:poolY+.28})
        continue
      }
      if(a.id===plazaWater){
        a.p=outlineAt(plazaGrid,basin)
        this.block({p:a.p,holes:[],top:8.57})
        for(const {outer,top} of lectureBeds)
          this.block({p:outlineAt(socialLectureGrid,outer),holes:[],top})
        for(const outline of lectureBenches)
          this.block({p:outlineAt(socialLectureGrid,outline),holes:[],top:5.246})
        for(const {outline,top} of plazaFixtures)
          this.block({p:outlineAt(plazaGrid,outline),holes:[],top})
        continue
      }
      if (a.id === 469369161) {
        const w = 3.67
        this.block({
          p: [
            ...onAxis(physical, -w, -w),
            ...onAxis(physical, w, -w),
            ...onAxis(physical, w, w),
            ...onAxis(physical, -w, w),
          ],
          holes: [],
          top: heightAt(physical, 0) + 0.56,
        })
        continue
      }
      if (['water', 'pool', 'fountain'].includes(a.k))
        this.block({ p: a.p, holes: [], top: this.ground(a.p[0], a.p[1]) + 0.45 })
    }
    for(const o of jaoObstacles())this.block(o)
    this.bridges.push(...spans)
    for (const path of data.paths.filter((v) => v.bridge && !onWatson(v.id) && !sspsSpan(v))) {
      if(path.id===mpsBridgeId){
        this.bridges.push(surveyedMps(path,data.paths))
        continue
      }
      if(path.id===artsBridgeID){
        this.bridges.push(surveyedArts(path,data.paths))
        continue
      }
      if(path.id===dceBridgeID){
        this.bridges.push(surveyedDCE(path))
        continue
      }
      if(path.id===mesaID){
        this.bridges.push(surveyedMesa(path))
        continue
      }
      const p = path.p,
        len = nearestOnLine(0, 0, p).len
      // The bare-earth survey has no deck elevations. Restore clearance
      // where footbridges cross the shuttle road, preserving each endpoint.
      const crown = Math.min(1.1, len * 0.019)
      const start = this.ground(p[0], p[1]) + 0.08
      const end = this.ground(p[p.length - 2], p[p.length - 1]) + 0.08
      this.bridges.push({
        ...path,
        len,
        height: (at) => {
          const f = clamp(at / len)
          return lerp(start, end, f) + Math.sin(Math.PI * f) * crown
        },
      })
    }
  }
  private key(x: number, z: number) {
    return Math.floor(x / 24) * 1000 + Math.floor(z / 24)
  }
  block(o: Obstacle) {
    this.structures.push(o)
    let x = Infinity,
      z = Infinity,
      u = -Infinity,
      v = -Infinity
    for (let i = 0; i < o.p.length; i += 2) {
      x = Math.min(x, o.p[i])
      z = Math.min(z, o.p[i + 1])
      u = Math.max(u, o.p[i])
      v = Math.max(v, o.p[i + 1])
    }
    for (let i = x - 8; i <= u + 32; i += 24)
      for (let j = z - 8; j <= v + 32; j += 24) {
        const k = this.key(i, j)
        if (!this.index.has(k)) this.index.set(k, [])
        this.index.get(k)!.push(o)
      }
  }
  obstacle(x: number, z: number, r = 0.48, y = -Infinity): Obstacle | undefined {
    const group = this.index.get(this.key(x, z))
    if (!group) return
    for (const b of group) {
      if (b.top < y) continue
      if (inside(x, z, b.p)) {
        if (!b.holes.some((h) => inside(x, z, h) && (!r || nearestOnLine(x, z, h, true).distance > r)))
          return b
      } else if (r && nearestOnLine(x, z, b.p, true).distance < r) return b
    }
  }
  free(x: number, z: number, r = 0.65) {
    return (
      x >= LIMIT.west && x <= LIMIT.east && z >= LIMIT.north && z <= LIMIT.south && !this.obstacle(x, z, r)
    )
  }
  // Search outward in rings so switching out of flight never drops into a wall.
  landing(x: number, z: number, r = 0.9): Point {
    x = clamp(x, LIMIT.west, LIMIT.east)
    z = clamp(z, LIMIT.north, LIMIT.south)
    if (this.free(x, z, r)) return { x, z }
    for (let d = 1; d < 135; d += 1.2) {
      const count = Math.ceil(d * 2.1)
      for (let i = 0; i < count; i++) {
        const a = (i * TAU) / count,
          xx = x + d * Math.cos(a),
          zz = z + d * Math.sin(a)
        if (this.free(xx, zz, r)) return { x: xx, z: zz }
      }
    }
    return { x: 0, z: 0 }
  }
  private surveyedRelief?: Int16Array
  // The exposed substrate is cut back along landings and retaining walls.
  // Surface detail must use the same centimetre vertices and triangle
  // diagonal as the terrain renderer, even where several decks overlap.
  get substrate(){
    if(this.surveyedRelief)return this.surveyedRelief
    const {left,top,width,depth,spacing}=this
    const w=width/spacing+1
    const h=this.relief.slice()
    // MPAA east of the Merage loop and the studios north of -505 m
    // extend beyond the earlier humanities and engineering survey.
    const firstRow=Math.max(0,Math.ceil((-562-top)/spacing))
    const lastRow=Math.min(depth/spacing,Math.floor((454-top)/spacing))
    const firstCol=Math.max(0,Math.ceil((-441-left)/spacing))
    const lastCol=Math.min(width/spacing,Math.floor((566-left)/spacing))
    // Keep the extended survey limited to the rows around Athletics,
    // Law and Education, and the clinic and Continuing Education bridge.
    const athleticsCol=Math.max(0,Math.ceil((-581-left)/spacing))
    const eastCol=Math.min(width/spacing,Math.floor((581-left)/spacing))
    const lawCol=Math.min(width/spacing,Math.floor((685-left)/spacing))
    const healthCol=Math.min(width/spacing,Math.floor((761-left)/spacing))
    for(let j=firstRow;j<=lastRow;j++){
      const z=top+j*spacing
      const start=z>=-475&&z<=-145?athleticsCol:firstCol
      const end = z >= -93 && z <= 159 ? healthCol
        : z >= -166 && z < -93 ? lawCol
        : z >= -194 && z <= 189 ? eastCol : lastCol
      for(let i=start;i<=end;i++){
        const k=j*w+i
        h[k]=Math.round(underDeck(left+i*spacing,z,h[k]*.01,spacing)*100)
      }
    }
    // Mesa Parking and the Athletics Road entrance extend north of the
    // general terrain pass. Restrict their trim to the garage and walks.
    const mpsStart=Math.max(0,Math.ceil((-422-left)/spacing))
    const mpsEnd=Math.min(width/spacing,Math.floor((-243-left)/spacing))
    for(let j=Math.max(0,Math.ceil((-621-top)/spacing));j<=Math.min(depth/spacing,Math.floor((-416-top)/spacing));j++){
      for(let i=mpsStart;i<=mpsEnd;i++){
        const k=j*w+i
        h[k]=Math.round(underMps(left+i*spacing,top+j*spacing,h[k]*.01)*100)
      }
    }
    return this.surveyedRelief=h
  }
  surface(x:number,z:number){
    return this.ground(x,z,this.substrate)
  }
  ground(x: number, z: number, field=this.relief) {
    const w=this.width/this.spacing+1
    const i=clamp((x-this.left)/this.spacing,0,w-1.000001),
          j=clamp((z-this.top)/this.spacing,0,this.depth/this.spacing-.000001)
    const a = Math.floor(i),
      b = Math.floor(j),
      k = b * w + a,
      h = field
    const u = i - a,
      v = j - b
    // Matches the terrain triangle diagonal, including on embankments.
    return (
      0.01 *
      (u + v <= 1
        ? h[k] + (h[k + 1] - h[k]) * u + (h[k + w] - h[k]) * v
        : h[k + w + 1] + (h[k + w] - h[k + w + 1]) * (1 - u) + (h[k + 1] - h[k + w + 1]) * (1 - v))
    )
  }
  // The two levels of the spiral access ramp share horizontal positions.
  // Headroom, side rails and the through road depend on the current floor.
  blockedAt(x: number, z: number, y: number, r = 0.24) {
    if(officeObstacle(x,z,y,r))return true
    if(plantObstacle(x,z,r))return true
    if(greenhouseObstacle(x,z,r))return true
    if(vehicleObstacle(x,z,y,r))return true
    if(crawfordObstacle(x,z,y,r))return true
    if(eventsBarrier(x,z,y,r))return true
    if(lawObstacle(x,z,y,r))return true
    if(rowlandObstacle(x,z,y,r))return true
    if(plazaStairObstacle(x,z,y,r))return true
    if(sspsObstacle(x,z,y,r))return true
    if(apsObstacle(x,z,y,r))return true
    if(trailerObstacle(x,z,r))return true
    if(continuingObstacle(x,z,y,r))return true
    if(mpaaObstacle(x,z,r))return true
    if(educationObstacle(x,z,y,r))return true
    if(brandywineObstacle(x,z,y,r))return true
    if(mpsObstacle(x,z,y,r))return true
    if(scpsObstacle(x,z,y,r))return true
    if(dceObstacle(x,z,y,r))return true
    if(healthObstacle(x,z,r))return true
    if(phoenixObstacle(x,z,r))return true
    if(bisonObstacle(x,z,r)||scienceServiceObstacle(x,z,r)||dropObstacle(x,z,r))return true
    if(bioCafeObstacle(x,z,r))return true
    if(bioStairObstacle(x,z,r))return true
    if(jaoBridgeObstacle(x,z,y,r))return true
    if(x>80&&x<144&&z> -182&&z< -131&&libraryBarrier(...toAxis(gateway,x,z),y,r))return true
    return isebObstacle(x,z,y,r) || gatewayRampObstacle(x,z,r) || cartObstacle(x,z,y,r) || naturalTwoObstacle(x,z,y,r) || artsServiceObstacle(x,z,y,r) || athleticsGardenObstacle(x,z,y,r) || artsBridgeObstacle(x,z,y,r) || studioFourObstacle(x,z,y,r) || artStudioObstacle(x,z,y,r) || trevorCourtObstacle(x,z,y,r) || athleticsObstacle(x,z,y,r) || beallObstacle(x,z,y,r) || rockwellObstacle(x,z,y,r) || humanitiesHallObstacle(x,z,y,r) || (nearSocial(x,z)&&socialObstacle(x,z,y,r)) || onRotundaSeat(x, z, r) || (nearWatson(x, z) && onStructure(x, z, y, r))
  }
  deck(x: number, z: number, previous?: number, ceiling?: number) {
    const office=lowerOffice(x,z,previous,ceiling)
    if(office!==undefined)return office
    const dock=loadingLevel(x,z,previous,ceiling)
    if(dock!==undefined)return dock
    const gym=crawfordLevel(x,z,previous,ceiling)
    if(gym!==undefined)return gym
    const arena=eventsStair(x,z,previous,ceiling)
    if(arena!==undefined)return arena
    const ce=continuingDeck(x,z,previous,ceiling)
    if(ce!==undefined)return ce
    const dce=dceLevel(x,z,previous,ceiling)
    if(dce!==undefined)return dce
    const rowland=rowlandLevel(x,z,previous,ceiling)
    if(rowland!==undefined)return rowland??this.ground(x,z)
    const education=educationLanding(x,z,previous,ceiling)
    if(education!==undefined)return education
    const escapeStair=engineeringExitLevel(x,z,previous,ceiling)
    if(escapeStair!==undefined)return escapeStair
    const ssps=sspsLevel(x,z,previous,ceiling)
    if(ssps!==undefined)return ssps??this.surface(x,z)
    const parking=apsLevel(x,z,previous,ceiling)
    if(parking!==undefined)return parking
    const brandywine=brandywineLevel(x,z,previous,ceiling)
    if(brandywine!==undefined)return brandywine
    const mps=mpsLevel(x,z,previous,ceiling)
    if(mps!==undefined)return mps
    const scps=scpsLevel(x,z,previous,ceiling)
    if(scps!==undefined)return scps
    const jao=jaoBridgeLevel(x,z,previous,ceiling)
    if(jao!==undefined)return jao
    const gallery=isebExtraLevel(x,z,previous,ceiling)
    if(gallery!==undefined)return gallery
    const eco=ecologyGround(x,z)??oneGround(x,z)??behaviorGround(x,z)
    if(eco!==undefined)return eco
    if(nearPlaza(x,z)){
      const stair=plazaStairLevel(x,z,previous,ceiling)
      if(stair!==undefined)return stair
      const h=plazaSurface(x,z)
      if(h!==undefined)return h
    }
    if(nearSocial(x,z))return socialLevel(x,z,previous,ceiling)??phoenixLevel(x,z)??this.ground(x,z)
    const law=towerLevel(x,z,previous,ceiling)
    if(law!==undefined)return law
    const rockwell=rockwellLevel(x,z,previous,ceiling)
    if(rockwell!==undefined)return rockwell
    const balcony=steinhausLevel(x,z,previous,ceiling)??humanitiesMallLevel(x,z,previous,ceiling)??kriegerLevel(x,z,previous,ceiling)
    if(balcony!==undefined)return balcony
    const hall=humanitiesHallUpper(x,z,previous,ceiling)
    if(hall!==undefined)return hall
    if (x>55 && x<206 && z>-216 && z< -86) {
      const [u,v]=toAxis(gateway,x,z)
      const library=libraryLevel(u,v,previous,ceiling)
      if(library!==undefined)return library
      const path=cartLevel(x,z,previous)
      if(path!==undefined)return path
    }
    const arts=artsBridgeLevel(x,z,previous,ceiling)
    if(arts!==undefined)return arts
    if(nearAthletics(x,z)){
      const level=athleticsLevel(x,z,previous,ceiling)
      if(level!==undefined)return level
      if(athleticsLevel(x,z)!==undefined)return this.ground(x,z)
    }
    if(nearStudioFour(x,z)){
      const deck=studioFourDeck(x,z,previous,ceiling)
      if(deck!==undefined)return deck
      if(studioFourDeck(x,z)!==undefined)
        return trevorCourtLevel(x,z,previous,ceiling)??this.ground(x,z)
    }
    const trevorCourt=trevorCourtLevel(x,z,previous,ceiling)
    if(trevorCourt!==undefined)return trevorCourt
    const drum=naturalTwoLevel(x,z,previous,ceiling)
    if(drum!==undefined)return drum
    const service=artsServiceLevel(x,z,previous,ceiling)
    if(service!==undefined)return service
    const artStudio=artStudioLevel(x,z,previous,ceiling)
    if(artStudio!==undefined)return artStudio
    const nearMusic=Math.abs(x+159.62)<93&&Math.abs(z+437.52)<93
    if(nearMusic){
      const upper=musicMediaLevel(x,z,previous,ceiling)
      if(upper!==undefined)return upper
      if(musicMediaLevel(x,z)!==undefined)return this.ground(x,z)
    }
    const ground = paved(x, z) ?? this.ground(x, z)
    if(nearMesa(x,z)){
      const upper=mesaLevel(x,z,previous,ceiling)
      if(upper!==undefined)return upper
    }
    if (nearWatson(x, z)) return watsonLevel(x, z, previous, ceiling) ?? ground
    let y = ground,
      closest = Infinity
    for (const b of this.bridges) {
      if (onWatson(b.id)||b.id===dceBridgeID||b.id===mesaID||b.id===artsBridgeID||b.id===mpsBridgeId) continue
      if (Math.abs(x - b.p[0]) > b.len + 9 || Math.abs(z - b.p[1]) > b.len + 9) continue
      const loc = nearestOnLine(x, z, b.p)
      if (loc.distance > b.w * 0.5 + 0.12 || loc.distance >= closest) continue
      const level = b.height(loc.along)
      // At connected deck ends the two footprints overlap. Use the nearest
      // centerline so the higher end of the bridge does not cover the ramp.
      if (previous == null || previous > level - 0.42) {
        closest = loc.distance
        y = Math.max(ground + 0.06, level)
      }
    }
    return y
  }
  farHeight(x: number, z: number) {
    const u = clamp(x / 100 + 300, 0, 599.999),
      v = clamp(z / 100 + 300, 0, 599.999)
    const i = Math.floor(u),
      j = Math.floor(v),
      k = j * 601 + i,
      h = this.mountains
    return lerp(lerp(h[k], h[k + 1], u - i), lerp(h[k + 601], h[k + 602], u - i), v - j) - 24
  }
}

export async function readCampusFile(file: string) {
  const bundle = (globalThis as { uciLocalFiles?: Record<string, string> }).uciLocalFiles
  if (bundle?.[file]) {
    const raw = atob(bundle[file]),
      bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    return new Response(bytes)
  }
  const response = await fetch('./data/' + file)
  if (!response.ok) throw new Error(file + ' ' + response.status)
  return response
}
export async function loadCampus() {
  const read = readCampusFile
  const buffer = async (file: string) => new Int16Array(await (await read(file)).arrayBuffer())
  const fine=async()=>{
    if(typeof DecompressionStream==='undefined')return
    const file=await read('contours.bin')
    if(!file.ok||!file.body)return
    const inflated=file.body.pipeThrough(new DecompressionStream('deflate'))
    return new Uint8Array(await new Response(inflated).arrayBuffer())
  }
  const [data, grid, horizon] = await Promise.all([
    read('campus.json').then((res) => res.json() as Promise<Data>),
    fine().catch(()=>undefined),
    buffer('horizon.bin'),
  ])
  const relief=grid?decodeContours(grid,data.extent[2],data.extent[3]):await buffer('relief.bin')
  return new Campus(data, relief, horizon)
}
