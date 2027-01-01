import { adminGrid, flagCourtLevel, officeDeck, officeEntrance, officeRibs, underAldrich } from './administrationGrade'
export { officeDeck, officeEntrance, officeRibs, officePath, officeStairs } from './administrationGrade'
import {mall} from './rowlandPlan'
import {vehicleLevel,underVehicle} from './vehicleSite'
import {pippinLevel,underPippin} from './pippinSite'
import {middleLevel,underMiddle} from './middleSite'
import {rowlandLevel,underRowland} from './rowlandSite'
import {phoenixLevel,underPhoenix} from './phoenixSite'
import {underScps} from './scpsSite'
import {educationLevel,underEducation} from './undergradSite'
import {bioCafeLevel,underBioCafe} from './bioCafeSite'
import {bioStairLevel,underBioStairs} from './bioStairPlan'
import {plantLevel,underPlant} from './centralPlantSite'
import {greenhouseLevel,underGreenhouse} from './greenhouseGrade'
import {crawfordFoot,underCrawford} from './crawfordGrade'
import {eventsLevel,underEvents} from './brenEventsSite'
import {barclayLevel,underBarclay} from './barclaySite'
import {airbLevel,underAirb} from './airbSite'
import {apronLevel,underApron} from './kuciApron'
import {kuciLevel,underKuci} from './kuciSite'
import {underSsps} from './sspsSite'
import {underAps} from './apsSite'
import {brandywineLevel,underBrandywine} from './brandywineSite'
import {icsTwoDeck,icsTwoSubstrate} from './icsTwoSite'
import {parkviewLevel,underParkview} from './parkviewSite'
import {steinhausLevel,underSteinhaus} from './steinhausSite'
import {bonneyLevel,underBonney} from './bonneySite'
import {naturalTwoLevel,underNaturalTwo} from './naturalTwoSite'
import {serviceLevel as scienceService,underService as underScienceService} from './naturalServiceSite'
import {dropLevel,underDrop} from './naturalDropSite'
import {bisonLevel,underBison} from './bisonSite'
import {naturalOneLevel,underNaturalOne} from './naturalOneSite'
import {mstbLevel,underMstb} from './mstbSite'
import {kriegerLevel,underKrieger} from './kriegerSite'
import {herklotzLevel,underHerklotz} from './herklotzSite'
import {humanitiesHallLevel,underHumanitiesHall} from './humanitiesHallSite'
import {rockwellLevel,underRockwell} from './rockwellSite'
import {engineeringLabLevel,underEngineeringLab} from './engineeringLabSite'
import {bioThreeLevel,underBioThree} from './bioThreeSite'
import {engineeringGatewayLevel,underEngineeringGateway} from './engineeringGatewaySite'
import {engineeringAnnexLevel,underEngineeringAnnex} from './engineeringAnnexSite'
import {beallLevel,underBeall} from './beallSite'
import {merageOneGround,merageOneLevel} from './merageOneGround'
import {lawLevel,underLaw} from './lawSite'
import {trailerLevel,underTrailers} from './socialTrailerSite'
import {servicesLevel,underServices} from './publicServicesSite'
import {healthTwoLevel,underHealthTwo} from './healthTwoSite'
import {continuingLevel,underContinuing} from './continuingSite'
import {mpaaLevel,underMpaa} from './mpaaSite'
import {merageCampusLevel,underMerageCampus} from './merageCampusSite'
import {musicMediaLevel,underMusicMedia} from './musicMediaSite'
import {cohenTheatreLevel,underCohenTheatre} from './cohenTheatreSite'
import {athleticsLevel,underAthletics} from './athleticsSite'
import {studioFourDeck,underStudioFour} from './studioFourSite'
import {trevorCourtLevel,underTrevorCourt} from './trevorCourtSite'
import {artStudioLevel,underArtStudio} from './artStudioSite'
import {humanitiesMallLevel,underHumanitiesMall} from './humanitiesMallSite'
import {athleticsGardenLevel,underAthleticsGarden} from './athleticsGardenSite'
import {artsServiceLevel,underArtsService} from './artsServiceSite'
import {highBayLevel,underHighBay} from './highBaySite'
import {belowYard,yardLevel} from './reinesYard'
import {onReinesPlaza} from './reinesSite'
import {serviceSubstrate,serviceSurface} from './servicesSite'
import {culturalLevel,culturalSubstrate} from './culturalSite'
import {artsLanding,underArtsLanding} from './artsBridgeSite'
import {mesaTerrain} from './mesaSite'
import {studentGround,studentSubstrate} from './studentSite'
import {behaviorGround,belowStreet} from './behaviorSite'
import {oneGround} from './ecologyOneSite'
import {ecologyGround} from './ecologySite'
import {lectureLevel,underLecture} from './pslhSite'
import {croulGround,croulLevel} from './croulSite'
import {nearPlaza,plazaGround,plazaSurface} from './plazaSite'
import { nearSocial,socialLevel,socialGround } from './socialSite'
import { nearAlp,apDeck,apGround } from './pavilionSite'
import { nearScience, scienceDeck, scienceGround } from './scienceSite'
import { isebDeck,isebGround,onIseb } from './isebSite'
import { atCalit,courtDeck,courtGround } from './calitSite'
import { hallLevel } from './engineeringHallSite'
import { inHall,ehTop,ehGround } from './ehSite'
import {underDCE} from './studentHealthBridgePlan'
import {healthLevel,underHealth} from './studentHealthSite'
import {clubLevel,underClub} from './universityClubSite'
import { inBren,brenDeck,brenGround } from './brenSite'
import { pavilionGrid,rowlandGrid,scienceGrid,isebGrid,calGrid,ehGrid,engineeringGrid,brenGrid,metric } from './surveySites'
import { inEngineering,quadTop,quadGround } from './engineeringSite'
import { pineLevel } from './pineCourt'
import {cartLevel,cartUnder} from './libraryCartPlan'
import {jaoBridgeLevel,underJaoBridge} from './jaoBridgeSite'
import {apronGrade, frontWalk, frontRails} from './barclayApron'
import {lowColumns} from './barclayPlan'
import {gatewayAngle as angle,gatewayRampLevel,underGatewayRamp} from './gatewayRampPlan'
import { libraryEntries, galleryY } from './libraryPlan'
import { roseHeight, roseMargin, roseU, roseV } from './roseLayout'
// Shared walking grades and geometry. The bare-earth grid underneath the
// pedestrian decks cannot resolve these stair treads or elevated landings.
export type Grade = [
  from: number,
  to: number,
  startY: number,
  endY: number,
  risers: number,
  halfWidth: number,
]
export type Terrace = { x: number; z: number; c: number; s: number; segments: Grade[] }
export const gateway: Terrace = {
  x: -Math.sin(angle) * 1.5,
  z: Math.cos(angle) * 1.5,
  c: Math.cos(angle),
  s: Math.sin(angle),
  segments: [
    [150.515, 162.49, 1.76, 1.76, 0, 15.112],
    [162.49, 175.8, 1.76, 1.76, 0, 16.8],
    [175.8, 179.45, 1.76, 3.04, 8, 16.8],
    [179.45, 181.85, 3.04, 3.04, 0, 16.8],
    [181.85, 185.7, 3.04, 4.36, 9, 16.8],
    [185.7, 227.5, 4.36, 4.3, 0, 17.7],
    [227.5, 229.5, 4.3, 3.6, 5, 17.7],
    [229.5, 232.3, 3.6, 3.6, 0, 17.7],
    [232.3, 234.5, 3.6, 2.8, 5, 17.7],
    [234.5, 273.9, 2.8, 3.02, 0, 24.5],
    [273.9, 280.5, 3.02, 0.75, 16, 24.5],
    [280.5, 297, 0.75, 0.56, 0, 18.8],
  ],
}
// The 3DEP returns along the 42 bays of Aldrich Hall drift by 0.25 m
// over 50 m relative to the promenade. Its two approaches meet the same
// 3.41 m deck, one from the flagpoles, one from Ring Mall.
export const officeAngle = adminGrid.angle
export const office: Terrace = {
  ...adminGrid,
  segments: [],
}

// Counterclockwise edges in plan, broken at both pedestrian approaches.
// The guard caps and walking boundaries refer to these same vertices.
export const officeBalcony: [number, number, number, number][] = [
  [-24.12, 26.43, officeEntrance + officeRibs[0], 26.43],
  [officeEntrance + officeRibs[3], 26.43, 27.76, 26.43],
  [27.76, 26.43, 27.76, 16.197],
  [27.76, 16.197, 39.18, 16.197],
  [39.18, 16.197, 39.18, -13.93],
  [39.18, -13.93, 27.76, -13.93],
  [27.76, -13.93, 27.76, -23.75],
  [27.76, -23.75, -24.12, -23.75],
  [-24.12, -23.75, -24.12, -13.93],
  [-24.12, -13.93, -38.91, -13.93],
  [-38.91, -13.93, -38.91, -1.55],
  [-38.91, 3.95, -38.91, 16.197],
  [-38.91, 16.197, -24.12, 16.197],
  [-24.12, 16.197, -24.12, 26.43],
]
export const officePiers = [-6.02, -2.36, 1.3, 4.96, 8.62]
export const officeBridge: Grade = [-46.52, -38.91, 3.173, officeDeck, 0, 2.817]
export const offsite = (u: number, v: number) => onAxis(office, u, v)

// The Barclay house is square to the promenade. The public lobby and the
// incised forecourt are turned 45 degrees to it. The handrails divide the
// broad stair into four open runs. Coordinates are measured at the fascia.
export const barAngle = angle + Math.PI * 0.25
export const theatre: Terrace = {
  x: 204.045637,
  z: -333.328643,
  c: Math.cos(barAngle),
  s: Math.sin(barAngle),
  segments: [],
}
export const barVia = (u: number, v: number) => onAxis(theatre, u, v)
export const barGrade: Grade = apronGrade
export const barWalk = frontWalk
export const barRails = frontRails
export const barColumns = lowColumns
export const barBorders = [
  [
    [-21.489, 8.584],
    [-19.136, 5.843],
    [-15.396, 7.456],
    [-10.516, 7.486],
    [-10.516, 15.803],
    [-13.442, 17.616],
  ],
  [
    [4.444, 7.683],
    [11.941, 7.683],
    [14.954, 5.618],
    [14.954, 10.977],
    [7.917, 18.328],
    [4.444, 15.803],
  ],
]
export function theatreMargin(u: number, v: number) {
  return Math.min(
    u + 19.528,
    15.962 - u,
    v + 4.725,
    16.22 - v,
    Math.max(7.929 - v, 4.444 - u),
    Math.max(7.766 - v, u + 10.516)
  )
}
export function lobbyGrade(u: number, v: number) {
  return u >= barWalk[0] && u <= barWalk[1] ? heightOn(barGrade, v) : barGrade[2]
}

export const physical: Terrace = {
  ...rowlandGrid,
  segments: [
    [mall.edge, mall.top, 14.65, 14.65, 0, 11.7],
    [mall.top, mall.mid, 14.65, 12.443, 15, 6.2],
    [mall.mid, mall.turn, 12.443, 12.359, 0, 6.2],
    [mall.turn, mall.toe, 12.359, 10.1, 15, 6.2],
    [mall.toe, 12.3, 10.1, 9.82, 0, 12.0],
  ],
}

export function onAxis(t: Terrace, u: number, v: number): [number, number] {
  return [t.x + u * t.c - v * t.s, t.z + u * t.s + v * t.c]
}
export function toAxis(t: Terrace, x: number, z: number): [number, number] {
  return [(x - t.x) * t.c + (z - t.z) * t.s, (z - t.z) * t.c - (x - t.x) * t.s]
}
export const via = (u: number, v: number) => onAxis(gateway, u, v)
export function heightOn(grade: Grade, u: number) {
  const [a, b, y, h, n] = grade
  let f = Math.min(1, Math.max(0, (u - a) / (b - a)))
  if (n > 0) f = Math.min(1, Math.max(0, (h > y ? Math.ceil(f * n) : Math.floor(f * n)) / n))
  return y + (h - y) * f
}
export function heightAt(t: Terrace, u: number) {
  for (const grade of t.segments) if (u <= grade[1]) return heightOn(grade, u)
  return t.segments[t.segments.length - 1][3]
}

export const entries = libraryEntries
export const flagSites = [
  [180.29, -227.98, 'union'],
  [167.7, -237.2, 'bear'],
] as const
export const balcony = galleryY
export const approachGrade = (entry: (typeof entries)[number]): Grade => [
  entry.start,
  entry.end,
  heightAt(gateway, entry.u),
  balcony,
  10,
  entry.width * 0.5,
]

function site(x: number, z: number) {
  if (x > 66 && x < 206 && z < -92 && z > -258) return gateway
  if (x > -136 && x < -43 && z > 115 && z < 235) return physical
}
export function paved(x: number, z: number) {
  // The last metre of the two terrace stairs rises over the 321 crossing.
  if(inHall(x,z)){
    const [u,v]=metric(ehGrid,x,z)
    if(v>=36.74&&v<38.24&&u>13&&u<32){
      const platform=hallLevel(u,v)
      if(platform!==undefined)return platform
    }
  }
  const approach=servicesLevel(x,z)??healthTwoLevel(x,z)??continuingLevel(x,z)??plantLevel(x,z)??greenhouseLevel(x,z)??trailerLevel(x,z)??educationLevel(x,z)??lawLevel(x,z)??mpaaLevel(x,z)??eventsLevel(x,z)??crawfordFoot(x,z)
  if(approach!==undefined)return approach
  const student=barclayLevel(x,z)??airbLevel(x,z)??phoenixLevel(x,z)??bioCafeLevel(x,z)??bioStairLevel(x,z)??jaoBridgeLevel(x,z)??gatewayRampLevel(x,z)??cartLevel(x,z)??artsLanding(x,z)??studentGround(x,z)??culturalLevel(x,z)??serviceSurface(x,z)
  if(student!==undefined)return student
  const eco=ecologyGround(x,z)??oneGround(x,z)??behaviorGround(x,z)
  if(eco!==undefined)return eco
  const modular=bisonLevel(x,z)??scienceService(x,z)??dropLevel(x,z)
  if(modular!==undefined)return modular
  const hall=brandywineLevel(x,z)??middleLevel(x,z)??pippinLevel(x,z)??croulLevel(x,z)??lectureLevel(x,z)??yardLevel(x,z)??highBayLevel(x,z)??parkviewLevel(x,z)??steinhausLevel(x,z)??bonneyLevel(x,z)??herklotzLevel(x,z)??naturalOneLevel(x,z)??naturalTwoLevel(x,z)??bioThreeLevel(x,z)??mstbLevel(x,z)??icsTwoDeck(x,z)??humanitiesMallLevel(x,z)??kriegerLevel(x,z)??rockwellLevel(x,z)??engineeringLabLevel(x,z)??athleticsLevel(x,z)??athleticsGardenLevel(x,z)??musicMediaLevel(x,z)??engineeringGatewayLevel(x,z)??beallLevel(x,z)??artStudioLevel(x,z)??artsServiceLevel(x,z)??studioFourDeck(x,z)??trevorCourtLevel(x,z)??cohenTheatreLevel(x,z)??engineeringAnnexLevel(x,z)??merageCampusLevel(x,z)??merageOneLevel(x,z)??humanitiesHallLevel(x,z)??kuciLevel(x,z)??apronLevel(x,z)
  if(hall!==undefined)return hall
  if(nearPlaza(x,z)){
    const h=plazaSurface(x,z)
    if(h!==undefined)return h
  }
  if(nearSocial(x,z)){
    const h=socialLevel(x,z)
    if(h!==undefined)return h
  }
  if(nearAlp(x,z)){
    const h=apDeck(...metric(pavilionGrid,x,z))
    if(h!==undefined)return h
  }
  if(nearScience(x,z)){
    const h=scienceDeck(...metric(scienceGrid,x,z))
    if(h!==undefined)return h
  }
  if(onIseb(x,z)){
    const h=isebDeck(...metric(isebGrid,x,z))
    if(h!==undefined)return h
  }
  if(atCalit(x,z)){
    const h=courtDeck(...metric(calGrid,x,z))
    if(h!==undefined)return h
  }
  if(inHall(x,z)){
    const h=ehTop(...metric(ehGrid,x,z))
    if(h!==undefined)return h
  }
  const health=healthLevel(x,z)
  if(health!==undefined)return health
  const club=clubLevel(x,z)
  if(club!==undefined)return club
  if(inBren(x,z)){
    const h=brenDeck(...metric(brenGrid,x,z))
    if(h!==undefined)return h
  }
  if(inEngineering(x,z)){
    const h=quadTop(...metric(engineeringGrid,x,z))
    if(h!==undefined)return h
  }
  const vehicle=vehicleLevel(x,z)
  if(vehicle!==undefined)return vehicle
  if (x > 179 && x < 227 && z > -346 && z < -309) {
    const [u, v] = toAxis(theatre, x, z)
    if (theatreMargin(u, v) >= 0) return lobbyGrade(u, v)
  }
  if (x > 185 && x < 264 && z < -251 && z > -356) {
    const [a, b] = toAxis(gateway, x, z)
    if (roseMargin(a - roseU, b - roseV) >= 0) return roseHeight(a - roseU, b - roseV)
  }
  if (x > 83 && x < 201 && z < -211 && z > -335) {
    const [u, v] = toAxis(office, x, z)
    if (
      (u > -38.91 && u < 39.18 && v > -13.93 && v < 16.197) ||
      (u > -24.12 && u < 27.76 && v > -23.75 && v < 26.43)
    )
      return officeDeck
    if (u <= -38.91 && u >= officeBridge[0] && Math.abs(v - 1.2) < officeBridge[5])
      return heightOn(officeBridge, u)
    const h = flagCourtLevel(x, z)
    if (h !== undefined) return h
  }
  const walk=rowlandLevel(x,z)
  if(walk!=null)return walk
  const t = site(x, z)
  if (!t) return undefined
  const [u, v] = toAxis(t, x, z)
  if (t === physical) {
    if (onReinesPlaza(u,v)) return 14.65
  }
  if (t === gateway) {
    const bank=pineLevel(u,v)
    if(bank!=null)return bank
    for (const e of entries) {
      const a = e.sign * v
      if (Math.abs(u - e.u) < e.width * 0.5 + 0.2 && a >= e.start && a < e.landing)
        return heightOn(approachGrade(e), a)
    }
  }
  for (const grade of t.segments) {
    if (u >= grade[0] && u <= grade[1] && Math.abs(v) <= grade[5]) return heightOn(grade, u)
  }
  return undefined
}
// Undercut the terrain grid beneath the risers, so even the sloping
// diagonal of a terrain triangle cannot break through the tread.
export function underDeck(x: number, z: number, raw: number, spacing = 4) {
  raw=underRowland(x,z,raw)
  raw=serviceSubstrate(x,z,culturalSubstrate(x,z,raw))
  raw=underJaoBridge(x,z,raw)
  raw=underSsps(x,z,raw)
  raw=underAps(x,z,raw)
  raw=underBrandywine(x,z,raw)
  raw=underMiddle(x,z,raw)
  raw=underPippin(x,z,raw)
  raw=underScps(x,z,raw)
  raw=underPhoenix(x,z,raw)
  raw=underEducation(x,z,raw)
  raw=underBioCafe(x,z,raw)
  raw=underBioStairs(x,z,raw)
  raw=cartUnder(x,z,underGatewayRamp(x,z,raw))
  raw=underArtsLanding(x,z,raw)
  raw=mesaTerrain(x,z,studentSubstrate(x,z,belowStreet(x,z,raw)))
  const eco=ecologyGround(x,z)??oneGround(x,z)??behaviorGround(x,z)
  if(eco!==undefined)return Math.min(raw,eco-.276)
  raw=icsTwoSubstrate(x,z,raw)
  raw=underHighBay(x,z,raw)
  raw=underPlant(x,z,raw)
  raw=underGreenhouse(x,z,raw)
  raw=underCrawford(x,z,raw)
  raw=underEvents(x,z,raw)
  raw=underBarclay(x,z,raw)
  raw=underAirb(x,z,raw)
  raw=underKuci(x,z,underApron(x,z,raw))
  raw=underArtsService(x,z,raw)
  raw=underHumanitiesMall(x,z,raw)
  raw=underArtStudio(x,z,raw)
  raw=underTrevorCourt(x,z,raw)
  raw=underStudioFour(x,z,raw)
  raw=underAthletics(x,z,raw)
  raw=underAthleticsGarden(x,z,raw)
  raw=underCohenTheatre(x,z,raw)
  raw=underMusicMedia(x,z,raw)
  raw=underLaw(x,z,raw)
  raw=underTrailers(x,z,raw)
  raw=underServices(x,z,raw)
  raw=underHealthTwo(x,z,raw)
  raw=underContinuing(x,z,raw)
  raw=underMpaa(x,z,raw)
  raw=underMerageCampus(x,z,raw)
  raw=merageOneGround(x,z,raw)
  raw=underBeall(x,z,raw)
  raw=underEngineeringAnnex(x,z,raw)
  raw=underEngineeringGateway(x,z,raw)
  raw=underBioThree(x,z,raw)
  raw=underEngineeringLab(x,z,raw)
  raw=underRockwell(x,z,raw)
  raw=underHumanitiesHall(x,z,raw)
  raw=underHerklotz(x,z,raw)
  raw=underKrieger(x,z,raw)
  raw=underMstb(x,z,raw)
  raw=underNaturalTwo(x,z,raw)
  raw=underNaturalOne(x,z,raw)
  raw=underBison(x,z,raw)
  raw=underScienceService(x,z,raw)
  raw=underDrop(x,z,raw)
  raw=underBonney(x,z,raw)
  raw=underSteinhaus(x,z,raw)
  raw=underParkview(x,z,raw)
  raw=belowYard(x,z,croulGround(x,z,underLecture(x,z,raw)))
  if(nearPlaza(x,z))raw=plazaGround(x,z,raw)
  if(nearSocial(x,z))raw=socialGround(x,z,raw)
  if(nearAlp(x,z))raw=apGround(x,z,raw)
  if(nearScience(x,z))raw=scienceGround(x,z,raw)
  if(onIseb(x,z))raw=isebGround(x,z,raw)
  if(atCalit(x,z))raw=courtGround(x,z,raw)
  if(inHall(x,z))raw=ehGround(x,z,raw)
  raw=underDCE(x,z,underHealth(x,z,raw))
  raw=underClub(x,z,raw)
  if(inBren(x,z))raw=brenGround(x,z,raw)
  if(inEngineering(x,z))raw=quadGround(x,z,raw)
  raw=underVehicle(x,z,raw)
  // The metre grid is trimmed against the actual Barclay treads and
  // aprons above. Coarser grids need clearance for their longer diagonals.
  if (spacing > 1 && x > 178 && x < 228 && z > -371 && z < -309) {
    const [u, v] = toAxis(theatre, x, z)
    if (u > -13.14 && u < 13.552 && v < -0.66 && v > -31.05) raw = Math.min(raw, -2.376)
    const d = theatreMargin(u, v)
    if (d >= -3.359 && v < 15.7) raw = Math.min(raw, lobbyGrade(-3, v - 2.99) - 0.238)
    if (d > -2.02) {
      const h = heightOn(barGrade, Math.min(v - 1.67, v < 12 ? 10 : 16.2))
      raw = Math.min(raw, h - 0.169 - 0.023 * Math.min(d, 0))
    }
  }
  if (x > 185 && x < 264 && z < -251 && z > -356) {
    const [a, b] = toAxis(gateway, x, z)
    const m = roseMargin(a - roseU, b - roseV)
    if (a > 399.2 && a < 406 && Math.abs(b - 1.5) < 4.3) raw = Math.min(raw, -1.434 + (a - 402) * 0.043)
    if (m > -2.247) raw = Math.min(raw, roseHeight(a - roseU, b - roseV) - 0.154 - Math.min(m, 0) * 0.045)
  }
  if (x > 83 && x < 201 && z < -211 && z > -335) {
    const [u, v] = toAxis(office, x, z)
    raw = underAldrich(x, z, raw)
    if (u <= -38 && u >= -46.4 && Math.abs(v - 1.2) < 4.1) raw = Math.min(raw, 3.07)
  }
  const t = site(x, z)
  if (!t) return raw
  const [u, v] = toAxis(t, x, z)
  let y = raw
  if (t === physical) {
    // Feather the western arcade into the landing beside the racks.
    // The generic terrace cut used to leave a lip along this open edge.
    if(u<mall.edge+1.46&&u>mall.edge-2.19&&v> -15.8&&v<9.36){
      const f=Math.max(0,Math.min(1,(u-mall.edge+2.19)/1.5,(v+15.8)/1.74,(9.36-v)/1.85))
      return y+(14.63-y)*f
    }
    if (u <= -36 && u >= -74 && v >= 10 && v <= 55) y = Math.min(y, 14.515)
  }
  for (const g of t.segments) {
    if (u < g[0] - 3.8 || u > g[1] + 3.8 || Math.abs(v) > g[5] + 3.8) continue
    const edge = Math.max(0, g[0] - u, u - g[1], Math.abs(v) - g[5])
    if(t===gateway&&g[0]<175.8&&u<161.35){
      if(u<149.475||Math.abs(v)>15.668)continue
      y=Math.min(y,1.733)
      continue
    }
    if(t===gateway&&u>174.3&&u<181.48&&Math.abs(v)>7.11&&Math.abs(v)<18)
      y=Math.min(y,1.612+Math.max(0,u-180.21)*.421)
    const tread = Math.min(heightOn(g, u - 2.65), heightOn(g, u + 2.65))
    y = Math.min(y, tread - 0.086 + 0.05 * edge)
  }
  return y
}
