import {vehicleId} from './vehiclePlan'
import {vehicleLab} from './vehicleLab'
import {pippin} from './pippin'
import {pippinId} from './pippinPlan'
import {middleModels} from './middleHalls'
import {phoenix} from './phoenix'
import {educationOutbuilding,educationThree} from './undergradCE3'
import {educationFour} from './undergradCE4'
import {educationA} from './undergradA'
import {educationB} from './undergradB'
import {antrepreneur} from './undergradAnt'
import {educationIds} from './undergradPlan'
import {bioCafe} from './bioCafe'
import {bioCafeId} from './bioCafePlan'
import {middleTower} from './middleTower'
import {studentServices} from './studentServices'
import {culturalCenter} from './culturalCenter'
import {studentCenter} from './studentCenter'
import {studentSouth} from './studentSouth'
import {bisonId} from './bisonPlan'
import {bisonModular} from './bisonModular'
import {naturalOne} from './naturalOne'
import {mstb} from './mstb'
import {instructional,instructionalNorth} from './instructional'
import {airb} from './airb'
import {mesaParking} from './mps'
import {mesaArts,mesaOffice} from './mpsOffices'
import {mpsId} from './mpsPlan'
import {studentParking} from './scps'
import {scpsId} from './scpsPlan'
import {kuciModels} from './kuci'
import {icsTwo} from './icsTwo'
import {gatewayHumanities} from './gatewayHumanities'
import {humanitiesHall} from './humanitiesHall'
import {krieger} from './krieger'
import {aquatics} from './aquatics'
import {crawfordYard} from './crawfordYard'
import {crawfordHall,crawfordLink,crawfordSantora} from './crawfordHall'
import {rockwellAuditorium} from './rockwellAuditorium'
import {audId} from './rockwellAuditoriumPlan'
import {rockwellCenter} from './rockwell'
import {recId} from './rockwellPlan'
import {engineeringGateway} from './engineeringGateway'
import {engineeringLab} from './engineeringLab'
import {brenEvents} from './brenEvents'
import {merageTwo} from './merageTwo'
import {education} from './education'
import {law} from './law'
import {publicServices,policeWing} from './publicServices'
import {policeID} from './publicServicesPlan'
import {healthTwo} from './healthTwo'
import {continuing} from './continuing'
import {mpaa} from './mpaa'
import {merageOne} from './merageOne'
import {engineeringAnnex,engineeringTrailer} from './engineeringAnnex'
import {beall} from './beall'
import {contemporary} from './contemporary'
import {trevorTheatre} from './trevorTheatre'
import {musicMedia} from './musicMedia'
import {cohenTheatre} from './cohenTheatre'
import {athletics} from './athletics'
import {productionStudio} from './productionStudio'
import {gillespie} from './gillespie'
import {artStudio} from './artStudio'
import {artStudioNixon} from './artStudioNixon'
import {nixonId} from './artStudioPlan'
import {studioFour} from './studioFour'
import {artTechnology} from './artTechnology'
import {bioThree} from './bioThree'
import {qureshey} from './qureshey'
import {mcgaugh} from './mcgaugh'
import {bonney} from './bonney'
import {steinhaus} from './steinhaus'
import {schneiderman} from './schneiderman'
import {parkview} from './parkview'
import {highBay} from './highBay'
import {centralPlantModels} from './centralPlant'
import {chillerTank} from './chillerTank'
import {uciGreenhouse,uciGreenhouseNorth,uciGreenhouseNorthShade,uciGreenhouseSouth,uciGreenhouseSouthShade} from './uciGreenhouse'
import {uciGreenhouseIds} from './uciGreenhousePlan'
import {pscb} from './pscb'
import {physicalLecture} from './pslh'
import {croul} from './croul'
import {behavior} from './behavior'
import {ecologyOne} from './ecologyOne'
import {ecologyII} from './ecologyII'
import {trailerModels} from './socialTrailer'
import {socialLecture} from './socialLecture'
import {plazaA,plazaB} from './plazaWings'
import {socialTower} from './socialTower'
import {socialSigns} from './socialGarden'
import {socialText} from './socialDeck'
import {socialLab} from './socialLab'
import {socialHall} from './socialHall'
import { pavilion } from './pavilion'
import { scienceLibrary } from './scienceLibrary'
import {socialParking} from './ssps'
import {sspsId} from './sspsPlan'
import {apsId} from './apsPlan'
import {anteaterParking} from './aps'
import {brandywine} from './brandywine'
import { iseb } from './iseb'
import {naturalSciences} from './naturalSciences'
import { calit } from './calit'
import { engineeringHall } from './engineeringHall'
import { brenHall } from './brenHall'
import {continuingFive,continuingSix} from './studentHealthClassrooms'
import {studentHealth} from './studentHealth'
import {universityClub} from './universityClub'
import { lectureHall } from './lectureHall'
import { informatics } from './informatics'
import { engineeringTower } from './engineeringTower'
import { marqueeText } from './theatreCourt'
import { barclay } from './barclay'
import { clearGlazing } from './clearGlass'
import type { SkyUniforms } from './materials'
import { shops, shop } from './shopping'
import { centreText } from './forecourt'
import { rowland } from './rowland'
import { reines } from './reines'
import { library } from './libraries'
import { towerID, universityTower } from './university'
import { bridgeText } from './watson'
import { roseLettering } from './roseCourt'
import { Inscriptions } from './craft'
import * as T from 'three'
import { type Building, type Campus, random, pick, clamp } from './campus'
import { Batch, GLASS, WINDOWS, WALL, CLAD, LOUVER, SOLAR, RIBS, shade, local } from './mesh'
import { administration, officeSilhouette } from './administration'

const bone = '#ede3cf',
  limestone = '#e2d4b8',
  glass = '#49839c',
  metal = '#596876',
  zinc = '#aba9a1',
  dark = '#263849'
const peach = '#dfad86'
const palettes = {
  academic: ['#e3cfad', '#d8c4a9', '#e9dac1', '#e6bb93', '#dccbae', '#c9bfb4', '#d3ad91'],
  residence: ['#dbc1a0', '#dec9a7', '#ddae86', '#e5d1ad', '#d9af97', '#bba38e'],
  parking: ['#bcb4a1', '#b3aba1'],
  store: ['#d1ad88', '#d9c3a5', '#caab8d'],
  utility: ['#adaaa0', '#c0b5a1'],
}
const facade: Record<string, [string, number, number?]> = {
  '1': ['#e9b188', WALL],
  '210': ['#cea083', WINDOWS],
  '211': ['#daa780', WINDOWS],
  '212': ['#dcb48b', WALL],
  '213': ['#dcad84', WINDOWS],
  '214': ['#e2b592', CLAD],
  '215': ['#dcad84', WINDOWS],
  '221': ['#d9a883', WINDOWS],
  '222': ['#b7c5bf', CLAD],
  '302': ['#dcd3c5', RIBS],
  '304': ['#c28d6e', WINDOWS],
  '305': ['#d6c5a4', WALL],
  '308': ['#d9ac88', CLAD],
  '311': ['#cfae8f', RIBS],
  '314': ['#c58359', WINDOWS, 2.8],
  '321': ['#d7a97f', CLAD],
  '323': ['#d8cbb4', WINDOWS],
  '325': ['#c59064', CLAD],
  '403': ['#b2cdca', CLAD],
  '417': ['#d3aa83', WINDOWS],
  '419': ['#78adb7', GLASS, 2.1],
  '502': ['#ddceae', RIBS, 2.15],
  '503': ['#e2b483', RIBS],
  '517': ['#cea07d', WINDOWS],
  '519': ['#e8cba8', CLAD],
  '600': [bone, RIBS],
  '601': ['#e8d9bb', RIBS],
  '610': ['#daa984', WINDOWS],
  '611': ['#c3d9c9', CLAD, 2.3],
  '680': ['#d5ac89', WINDOWS],
  '711': ['#dcc8aa', WALL],
  '721': ['#81afbc', GLASS],
  '847': ['#a9c2cb', CLAD],
  '854': ['#bb9d88', CLAD],
  '856': ['#bec3bc', CLAD],
}

function towers(g: Batch, b: Building) {
  const middle = b.id === 781126068
  const h = middle ? 25.7 : 26.1
  const blocks = middle
    ? [
        [329, 22.5, 49, 16.4, 0.215],
        [331, 55.2, 53, 15.8, -0.127],
        [361, 26, 20, 15, -0.13],
        [357, 56, 19, 16, 0.22],
      ]
    : [
        [-244, -604, 74, 16, -0.455],
        [-244, -575, 78, 15, -0.35],
        [-281, -595, 50, 15, 1.18],
      ]
  for (const [x, z, w, d, a] of blocks) {
    const f = g.frame(x, b.base, z, a)
    f(
      0,
      (b.h + h) * 0.5,
      0,
      w,
      h - b.h,
      d,
      middle ? '#386584' : '#6693a1',
      GLASS,
      Math.round(w / 1.9),
      middle ? 6 : 5
    )
    f(0, h + 0.16, 0, w + 1.3, 0.5, d + 1.2, bone)
    f(0, h + 0.58, 0, w - 1, 0.32, d - 1, zinc)
    for (const sign of [-1, 1]) {
      f(
        w * 0.39 * sign,
        (h + b.h) / 2,
        0,
        w * 0.19,
        h - b.h + 0.5,
        d + 0.9,
        middle ? peach : limestone,
        WINDOWS,
        Math.round(w * 0.053),
        5
      )
      for (let i = 0; i < 5; i++) {
        f(0, b.h + (i * (h - b.h)) / 5, sign * d * 0.5, w - 0.2, 0.3, 0.9, middle ? dark : bone)
      }
      for (let i = -w * 0.25; i < w * 0.3; i += 6.4)
        f(i, (h + b.h) / 2, sign * (d / 2 + 0.09), 0.36, h - b.h, 0.35, middle ? '#a9b757' : bone)
    }
  }
  if (middle) {
    const q = g.frame(344, b.base, 39, 0.05)
    q(0, 16, 0, 10, 19, 19, glass, GLASS, 5, 6)
    q(0, 25.7, 0, 11, 0.4, 20, bone)
    q(-32, 5.2, 33, 29, 0.55, 8, dark, WALL, 1, 1, 0.17)
  }
}

// These rectangular groups come from contiguous elevated laser returns or
// blue-grey panel runs in the corresponding orthophoto.
// These rectangular groups come from contiguous elevated laser returns or
// blue-grey panel runs in the corresponding orthophoto.
// These rectangular groups come from contiguous elevated laser returns or
// blue-grey panel runs in the corresponding orthophoto.
function roofscape(g:Batch,b:Building) {
  if(!b.rooftop)return
  const y=b.base+b.h
  for(const [x,z,w,d,angle,height,kind] of b.rooftop){
    const o=g.frame(x,y,z,angle)
    const h=Math.max(.31,height)
    o(0,.016,0,w+.33,.054,d+.33,'#777671')
    if(kind===2){
      o(0,h*.47,0,w-.22,h*.91,d-.22,'#495763',LOUVER)
      o(0,h,0,w,.14,d,'#193055',SOLAR,Math.max(1,Math.round(w/1.2)),Math.max(1,Math.round(d/1.65)))
      continue
    }
    o(0,.11,0,w,.18,d,metal)
    const wall=kind===0?'#c6c5ba':'#c3bcae'
    o(0,h*.5+.083,0,w,h-.165,d,wall,kind===0?LOUVER:WALL)
    o(0,h,0,w+.115,.107,d+.115,'#ced0ca')
    if(kind===0){
      const count=clamp(Math.round(w/2.25),1,4),r=Math.min(w/count,d)*.34
      for(let i=0;i<count;i++){
        const sx=(i+.5)*w/count-w*.5
        const [cx,cz]=local(x,z,angle)(sx,0)
        g.cylinder(cx,y+h+.045,cz,r,.08,'#7c8385',10)
        g.cylinder(cx,y+h+.118,cz,r*.914,.045,'#354046',10)
        g.cylinder(cx,y+h+.16,cz,r*.215,.038,'#788283',7)
      }
    }else{
      for(const sign of [-1,1]){
        o(0,h+.132,sign*(d*.5-.083),w,.185,.18,'#eeeadf')
        o(sign*(w*.5-.09),h+.132,0,.18,.185,d,'#eeeadf')
        o(0,h*.55,sign*(d*.5+.02),w*.7,h*.54,.081,'#848680',LOUVER)
      }
    }
  }
}
function ordinary(g: Batch, b: Building, detail: boolean) {
  const rng = random(b.id)
  const res = b.style === 'residence',
    parking = b.style === 'parking'
  const [wall, mat, bay = 3.4] = facade[b.c] || [
    pick(rng, palettes[b.style]),
    parking ? RIBS : b.style === 'utility' ? WALL : WINDOWS,
    res ? 3.45 : 2.95,
  ]
  const rooftop = res
    ? pick(rng, ['#9b6553', '#a06e58', '#b57d5e', '#857267', '#9f755c', '#918476'])
    : pick(rng, ['#c5bbae', '#c4bfb4', '#c2baac', '#b2afa4', '#c9c4b8', '#b7b3b0'])
  const bot = b.base - 0.26,
    top = b.base + b.h
  const level = b.h / b.levels
  const ground = detail && b.h > 10 && !res && b.style !== 'utility'
  g.shell(b.p, b.holes, b.base - 10, bot, shade(wall, 0.74), wall)
  g.shell(b.p, b.holes, bot, top, wall, rooftop, mat, b.levels, bay)
  const p = b.p
  if (!detail) {
    roofscape(g, b)
    return
  }
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length
    const dx = p[j] - p[i],
      dz = p[j + 1] - p[i + 1],
      w = Math.hypot(dx, dz)
    if (w < 0.7) continue
    const a = Math.atan2(dz, dx),
      x = p[i] + 0.5 * dx,
      z = p[i + 1] + 0.5 * dz
    // Local -z is the outside of a positively wound footprint.
    const f = g.frame(x, b.base, z, a)
    if (w >= 1.8) f(0, b.h + 0.11, 0, w + 0.22, 0.31, 0.43, res ? '#885844' : limestone)
    if (w < 4) continue
    if (ground && w >= 6) {
      f(
        0,
        level * 0.47,
        -0.07,
        w - 0.18,
        level * 0.98,
        0.17,
        parking ? dark : glass,
        GLASS,
        Math.round(w / 2.7)
      )
      f(0, level, -0.3, w, 0.42, 1.11, bone)
      if (w > 11) {
        const spacing = w / Math.ceil(w / 5.6)
        for (let u = -w / 2 + 0.24; u < w / 2; u += spacing)
          f(u, level / 2 - 0.38, -0.48, 0.48, level + 0.8, 0.56, wall)
      }
    }
    if (
      parking ||
      b.c === '314' ||
      b.c === '419' ||
      b.c === '503'
    ) {
      for (let j = ground ? 2 : 1; j <= b.levels; j++) {
        f(
          0,
          j * level - 0.2,
          -0.18,
          w + 0.15,
          0.32,
          0.48,
          parking ? zinc : bone
        )
      }
    }
    if (res && b.h > 6 && w > 6 && w < 34) {
      f(0, b.h - 0.4, 0, w + 0.5, 0.22, 1, '#664e42')
    }
    if ([RIBS, CLAD].includes(mat) && !parking && w > 8) {
      const count = Math.round(w / bay)
      for (let k = 0; k <= count; k++) {
        const u = w * (k / count - 0.5)
        f(
          u,
          (b.h + level) / 2,
          -0.17,
          mat === CLAD ? 0.32 : 0.235,
          b.h - level,
          0.55,
          b.c === '611' ? pick(rng, ['#7da6a0', '#6ba5a0', '#becbb2', bone]) : bone
        )
      }
    }
  }
  if (b.id !== 781126068 && b.id !== 781125197) roofscape(g, b)
}
// Keep both levels of detail on each surveyed plan. A missing distant
// branch used to replace a detailed roof with a generic extrusion.
type Builder=(g:Batch,text?:Inscriptions,film?:Batch)=>void
const models:Partial<Record<string,Builder>>={
  ...middleModels,
  [pippinId]:pippin,
  [educationIds.ce3]:educationThree,[educationIds.ce4]:educationFour,[educationIds.small]:educationOutbuilding,
  [educationIds.ant]:antrepreneur,[educationIds.b]:educationB,[educationIds.a]:educationA,
  [bioCafeId]:bioCafe,
  [sspsId]:socialParking,
  [apsId]:anteaterParking,
  '781126068':(g,text,film)=>{
    brandywine(g,text,film)
    middleTower(g,text,film)
  },
  [audId]:rockwellAuditorium,[recId]:rockwellCenter,
  '321':engineeringGateway,'323':engineeringLab,
  '221':merageTwo,
  '7':publicServices,[policeID]:policeWing,
  '6':healthTwo,
  '8':continuing,
  '2':mpaa,
  '3':education,
  '4':law,
  '222':merageOne,
  '313':engineeringAnnex,'317':engineeringTrailer,
  '712':beall,
  '721':contemporary,
  '711':trevorTheatre,
  '726':musicMedia,
  '713':cohenTheatre,
  '625':athletics,
  '723':productionStudio,
  '728':gillespie,
  '722':artStudio,[nixonId]:artStudioNixon,
  '725':studioFour,
  '727':artTechnology,
  '103':culturalCenter,
  '105':studentServices,
  '157979894':studentCenter,'157979900':studentSouth,
  '210':ecologyOne,'214':behavior,'215':ecologyII,'211':plazaA,'212':socialLecture,'213':plazaB,
  '200':socialHall,'201':socialTower,'202':socialLab,'204':phoenix,
  '1':barclay,'302':informatics,'303':engineeringTower,[vehicleId]:vehicleLab,'304':icsTwo,'305':lectureHall,
  '308':engineeringHall,'314':brenHall,'325':calit,
  '400':rowland,'401':reines,'402':naturalSciences,'403':parkview,'404':highBay,
  '5':studentHealth,'236':continuingSix,'238':continuingFive,
  '801':universityClub,
  '411':physicalLecture,'413':pscb,'415':mstb,'417':croul,'419':iseb,
  '501':schneiderman,'502':steinhaus,'503':mcgaugh,'506':qureshey,'512':bonney,'514':uciGreenhouse,
  [uciGreenhouseIds.northGlass]:uciGreenhouseNorth,[uciGreenhouseIds.southGlass]:uciGreenhouseSouth,
  [uciGreenhouseIds.northShade]:uciGreenhouseNorthShade,[uciGreenhouseIds.southShade]:uciGreenhouseSouthShade,
  [bisonId]:bisonModular,'517':naturalOne,'519':bioThree,'520':scienceLibrary,
  '600':krieger,'601':humanitiesHall,'605':pavilion,'611':gatewayHumanities,
  '610':instructional,'157979896':instructionalNorth,
  '653':airb,
  '58':mesaArts,'59':mesaOffice,[mpsId]:mesaParking,[scpsId]:studentParking,
  ...kuciModels,
  ...trailerModels,
  ...centralPlantModels,
  '900':chillerTank,
  '901':brenEvents,
  '903':(g,text,film)=>{
    crawfordHall(g,text,film)
    aquatics(g,text)
  },
  '171170901':(g,text)=>{
    crawfordLink(g,text)
    crawfordYard(g,!!text)
  },
  '171170903':crawfordSantora,
}
export function createBuildings(world: Campus, material: T.Material, labels = true, sky?: SkyUniforms) {
  const group = new T.Group()
  group.name = 'Architecture'
  const text = new Inscriptions()
  roseLettering(text)
  bridgeText(text)
  socialText(text)
  socialSigns(text)
  centreText(world, text)
  marqueeText(text)
  const cells = new Map<string, Building[]>()
  for (const b of world.data.buildings) {
    const mid = b.x * b.x + b.z * b.z < 385 * 385
    const size = mid ? 84 : 190
    const separate =
      !!(models[b.id]??models[b.c]) || shop(b.id) ||
      b.id === towerID ||
      [
        '1',
        '101',
        '102',
        '111',
        '302',
        '303',
        '305',
        '314',
        '308',
        '325',
        '611',
        '605',
        '419',
        '520',
      ].includes(b.c)
    const key = separate
      ? 'building' + b.id
      : [size, Math.floor(b.x / size), Math.floor(b.z / size)].join(',')
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key)!.push(b)
  }
  for (const buildings of cells.values()) {
    const g = new Batch()
    const film = new Batch()
    for (const b of buildings) {
      const authored=(models[b.id]??models[b.c])
      if (authored) {
        authored(g, text, film)
        continue
      }
      if (b.c === '101' || b.c === '102') library(g, b.c === '102', text, film)
      else if (b.c === '111') administration(g, text, film)
      else if (b.id === towerID) universityTower(g, b, text)
      else if (shop(b.id)) shops(g, b, text)
      else {
        ordinary(g, b, Math.hypot(b.x, b.z) < 490 || !!b.c || b.id === 781125197)
        if (b.id === 781125197) towers(g, b)
      }
    }
    const m = g.mesh(material)
    m.name = 'Buildings'
    m.userData.precise =
      buildings.length === 1 && (!!buildings[0].c || buildings[0].id === vehicleId || buildings[0].id === bioCafeId || buildings[0].id === 781126068 || buildings[0].id === towerID || shop(buildings[0].id))
    const far = new Batch()
    for (const b of buildings) {
      const authored=(models[b.id]??models[b.c])
      if (authored) {
        authored(far)
        continue
      }
      if (b.id === towerID) {
        universityTower(far, b)
        continue
      }
      if (shop(b.id)) {
        shops(far, b)
        continue
      }
      if (b.c === '101' || b.c === '102') {
        library(far, b.c === '102')
        continue
      }
      if (b.c === '111') {
        officeSilhouette(far)
        continue
      }
      const material = facade[b.c]
      const color = material?.[0] ?? palettes[b.style][0]
      far.shell(
        b.p,
        b.holes,
        b.base - 2.45,
        b.base + b.h,
        color,
        limestone,
        material?.[1] ?? WINDOWS,
        b.levels
      )
    }
    m.userData.full = m.geometry
    m.userData.far = far.geo()
    group.add(m)
    if (sky && film.pos.length) {
      const glass = film.mesh(clearGlazing(sky), false, false)
      glass.name = 'Clear glazing'
      glass.userData.facade = m
      group.add(glass)
    }
  }
  if (labels) group.add(text.mesh())
  return group
}
