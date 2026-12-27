// Local frames for structures surveyed against individual 3DEP returns.
// +u follows the building grid, +v is 90 degrees clockwise on the plan.
// Elevations throughout the architectural models use the terrain datum.
import {servicesOutline,servicesWalls,servicesTurn,westGrade,redTop} from './servicesPlan'
import {culturalOutline,culturalWalls,cultureAngle,lowFloor,screenTop} from './culturalPlan'
import {studentMainOutline,studentMainWalls,skylight,westFloor} from './studentMainPlan'
import {southOutline,southWalls,westY} from './studentSouthPlan'
import {gatewayPlan,gatewayWalls} from './behaviorPlan'
import {oneOutline,oneWalls} from './ecologyOnePlan'
import {ecologyOutline,ecologyWalls} from './ecologyPlan'
import {plazaAOutline,plazaBOutline,wallsA,wallsB,lectureOutline,lectureWalls,lectureBase} from './plazaPlan'
import {hallOutline,hallWalls,hallU,hallV,labOutline,labWalls,labU,labV,
  towerOutline,towerWalls} from './socialPlan'
import {outline as alpOutline,courtWalls as alpWalls} from './pavilionPlan'
import {reference as scienceOutline,ocular,lower as scienceWalls} from './sciencePlan'
import {croulOutline} from './croulPlan'
import {instructionalOutline,instructionalWalls,northPlan as instructionalNorthPlan,northWalls as instructionalNorthWalls} from './instructionalPlan'
import type { Building } from './campus'
import {outline as isebOutline,innerCourt,groundEnvelope} from './isebPlan'

export type Axis = { x:number; z:number; angle:number; c:number; s:number }
export type XY = [u:number,v:number]
export function axis(x:number,z:number,angle:number):Axis {
  return {x,z,angle,c:Math.cos(angle),s:Math.sin(angle)}
}
export function plan(a:Axis,u:number,v:number):XY {
  return [a.x+a.c*u-a.s*v,a.z+a.s*u+a.c*v]
}
export function metric(a:Axis,x:number,z:number):XY {
  return [(x-a.x)*a.c+(z-a.z)*a.s,(z-a.z)*a.c-(x-a.x)*a.s]
}
export function pivot(a:Axis,u:number,v:number,turn=0) {
  return axis(...plan(a,u,v),a.angle+turn)
}
export type Survey = {
  axis:Axis
  outline:XY[]
  plinth?:XY[]
  groundWalls?:XY[][]
  holes?:XY[][]
  base:number
  roof:number
  top:number
  levels:number
  // Irregular buildings sometimes need an off-centre map label.
  label?:XY
}

// Calit2 has two independent building grids. The projecting wing and
// its front corner define the other edge of the full-height atrium.
export const calGrid=axis(139.69,338.41,-.31684)
export const northTurn=-.31646
export const calWing=pivot(calGrid,0,0,northTurn)
const delta=axis(0,0,northTurn)
export const wingPoint=(x:number,z:number)=>plan(delta,x,z)
export const northStart=1.845,northEnd=23.929
export const northFace=-27.202,southFace=-13.611
export const entryPlane=16.967
export const lobbyBack=(v:number)=>(northStart-delta.s*v)/delta.c
export const lobbyFront=(u:number)=>(southFace+delta.s*u)/delta.c
export const atriumA=wingPoint(northStart,southFace)
export const atriumB:XY=[entryPlane,lobbyFront(entryPlane)]
export const atriumD:XY=[lobbyBack(-5.914),-5.914]
export const calHall:XY[]=[atriumA,atriumB,[entryPlane,-5.914],atriumD]
export const calLabs:XY[]=[
  [-35.306,-5.914],[-20.161,-5.914],[-20.161,-21.538],[-7.026,-21.538],
  [-7.026,-19.466],[lobbyBack(-19.466),-19.466],atriumD,[30.823,-5.914],
  [30.823,-2.911],[41.043,-2.911],[41.043,15.418],[40.11,15.418],
  [40.11,17.702],[32.19,17.702],[32.19,16.921],[30.594,16.921],
  [30.594,22.111],[-24.644,22.111],[-24.644,17.531],[-31.724,17.531],
  [-31.724,15.074],[-35.306,15.074],
]
export const calOutline:XY[]=[
  ...calLabs.slice(0,6),wingPoint(northStart,northFace),wingPoint(northEnd,northFace),
  wingPoint(northEnd,southFace),atriumB,[entryPlane,-5.914],...calLabs.slice(7),
]

export const engineeringGrid = axis(151.14,135.18,-.66118)

export const ehGrid=axis(143.54,250.5,-.66193)
// The two concrete bars of Engineering Hall meet over a tall portal.
// The glass tower to the north-east projects past both wall planes.
export const ehShell:XY[]=[
  [8.72,-20.063],[-45.341,-20.063],[-45.341,-10.204],[-39.829,-10.204],
  [-39.829,1.668],[2.89,1.668],[2.89,35.473],[23.973,35.473],
  [23.973,26.878],[29.704,26.878],[29.704,-7.895],[15.772,-7.895],
  [15.772,-10.663],[8.72,-10.663],
]
export const glassBox:XY[]=[[8.72,-21.448],[19.517,-21.448],[19.517,-10.663],[8.72,-10.663]]
export const brenGrid=axis(75.08,296.18,-.21942)
export const brenOutline:XY[]=[
  [5.871,-4.748],[5.871,-29.061],[-24.108,-29.061],[-24.108,2.689],
  [-20.994,2.689],[-20.994,24.125],[26.632,24.125],[37.916,19.35],
  [37.916,.426],[10.858,.426],[10.858,-4.748],
]
export const icsGrid=pivot(engineeringGrid,-77.11,.086)
export const rect=(x0:number,v0:number,x1:number,v1:number):XY[]=>[[x0,v0],[x1,v0],[x1,v1],[x0,v1]]
export const icsPassage=3.107
export const icsWalls:XY[][]=[-1,1].map(s=>[
  [-20.985,s*16.012],[20.985,s*16.012],[20.985,s*icsPassage],[12.164,s*icsPassage],
  [12.164,s*9.469],[-12.164,s*9.469],[-12.164,s*icsPassage],[-20.985,s*icsPassage],
])

function cruciform(du:number,dv:number,half:number,corner:number) {
  const points:XY[]=[]
  for (let i=0;i<4;i++) {
    const d=i%2===0?dv:du
    const next=i%2===0?du:dv
    for(const [u,v] of [[half,d],[-half,d],[-half,corner],[-corner,corner],[-corner,half],[-next,half]]) {
      points.push(i===0?[u,v]:i===1?[-v,u]:i===2?[-u,-v]:[v,-u])
    }
  }
  return points.filter(([x,z],i)=>x!==points[(i+1)%points.length][0]||z!==points[(i+1)%points.length][1])
}

export const scienceGrid=axis(-352.53,7.589,-.01446)
export const isebGrid=axis(-105.98,330.49,.47801)
export const croulGrid=axis(-178.68,247.15,-1.0633)
// The measuring frame of the 610 survey. Its two wings turn within it.
export const instructionalGrid=axis(-95.28,-274.93,.07698922182612744)

export const pavilionGrid=axis(-163.81,-127.50,1.10731)

export const socialLectureGrid=axis(269.88234,-131.55829,.64627716)
export const behaviorGrid=axis(340.94,-160.59,.49093358)
export const ecologyOneGrid=axis(339.197467,-70.79068,-.13580885)
export const ecologyGrid=axis(339.1244,-70.74773,-.13743877)
export const plazaGrid=axis(294.9431,-123.1082,-.137581)
export const socialGrid=axis(229.689,-58.718,-.135534)
export const socialHallGrid=pivot(socialGrid,hallU,hallV)
export const labGrid=pivot(socialGrid,labU,labV)

export const cultureGrid=axis(57,-216,cultureAngle)
export const servicesGrid=pivot(cultureGrid,0,0,servicesTurn)
export const studentGrid=axis(25.6316,-354.4192,1.43347)
export const studentMainGrid=axis(53.25,-342.13,studentGrid.angle-Math.PI/4)

export const surveys:Record<string,Survey>={
  '610':{
    axis:instructionalGrid,base:-.16,roof:15.3,top:18.86,levels:4,
    outline:instructionalOutline,groundWalls:instructionalWalls,label:[-12,6],
  },
  // The detached two-storey pavilion across the garden stair is part of
  // the same building, although the source map draws it separately.
  '157979896':{
    axis:instructionalGrid,base:-4.75,roof:3.8,top:4.17,levels:2,
    outline:instructionalNorthPlan,groundWalls:instructionalNorthWalls,label:[-46,-33],
  },
  '105':{
    axis:servicesGrid,base:westGrade,roof:10.705,top:redTop,levels:2,
    outline:servicesOutline,groundWalls:servicesWalls,label:[-20.539,6.993],
  },
  '103':{
    axis:cultureGrid,base:lowFloor,roof:9.69,top:screenTop,levels:2,
    outline:culturalOutline,groundWalls:culturalWalls,label:[25.661,-4.055],
  },
  '157979894':{
    axis:studentMainGrid,base:westFloor,roof:7.623,top:14.13,levels:3,
    outline:studentMainOutline,groundWalls:studentMainWalls,label:[-28.2,-8.474],holes:[skylight],
  },
  '157979900':{
    axis:studentGrid,base:westY,roof:13.545,top:16.85,levels:4,
    outline:southOutline,groundWalls:southWalls,label:[47.01,22],
  },
  '200':{
    axis:socialHallGrid,base:5.014,roof:14.488,top:14.586,levels:1,
    outline:hallOutline,groundWalls:[hallWalls],
  },
  '201':{
    axis:socialGrid,base:6.437,roof:38.398,top:38.853,levels:7,
    outline:towerOutline,groundWalls:[towerWalls],
  },
  '202':{
    axis:labGrid,base:6.475,roof:28.115,top:28.248,levels:4,
    outline:labOutline,groundWalls:[labWalls],
  },
  '210':{
    axis:ecologyOneGrid,base:8.62,roof:21.112,top:24.417,levels:3,
    outline:oneOutline,groundWalls:oneWalls,label:[17.2,45.04],
  },
  '214':{
    axis:behaviorGrid,base:5.908,roof:27.383,top:31.189,levels:5,
    outline:gatewayPlan,groundWalls:gatewayWalls,label:[2.768,-1.542],
  },
  '215':{
    axis:ecologyGrid,base:6.472,roof:24.121,top:26.628,levels:3,
    outline:ecologyOutline,groundWalls:ecologyWalls,
  },
  '211':{
    axis:plazaGrid,base:5.393,roof:32.263,top:32.537,levels:5,
    outline:plazaAOutline,groundWalls:wallsA,label:[0,12.19],
  },
  '212':{
    axis:socialLectureGrid,base:lectureBase,roof:13.757,top:14.069,levels:1,
    outline:lectureOutline,groundWalls:lectureWalls,label:[0,-15.84],
  },
  '213':{
    axis:plazaGrid,base:6.489,roof:32.264,top:32.538,levels:5,
    outline:plazaBOutline,groundWalls:wallsB,label:[45.72,15.24],
  },
  '605':{
    axis:pavilionGrid,base:1.913,roof:16.911,top:20.615,levels:3,label:[-1.175,-6.147],
    outline:alpOutline,groundWalls:[alpWalls],
  },
  '520':{
    axis:scienceGrid,base:3.815,roof:30.434,top:36.044,levels:6,label:[4.112,0],
    outline:scienceOutline,holes:[ocular],groundWalls:scienceWalls,
  },
  '417':{
    axis:croulGrid,base:14.62,roof:26.97,top:33.4,levels:3,label:[1.7,2.65],
    outline:croulOutline,groundWalls:[croulOutline],
  },
  '419':{
    axis:isebGrid,base:14.372,roof:40.314,top:46.46,levels:6,label:[-1.369,3.184],
    outline:isebOutline,holes:[innerCourt],
    groundWalls:[groundEnvelope, rect(-43.872,12.638,-41.399,19.95)],
  },
  '325':{
    axis:calGrid,base:15.172,roof:40.522,top:42.331,levels:4,label:[2.861,2.14],
    outline:calOutline,
  },
  '308':{
    axis:ehGrid,base:10.376,roof:33.842,top:39.416,levels:5,label:[2.73,-6.102],
    outline:[...ehShell.slice(0,13),[19.517,-10.663],[19.517,-21.448],[8.72,-21.448]],
    groundWalls:[
      [...ehShell.slice(0,5),[2.585,1.668],[3.45,-1.286],[8.814,-5.74],
        [15.772,-5.74],[15.772,-10.663],[8.72,-10.663]],
      [[2.89,6.843],...ehShell.slice(6,10),[29.704,-3.77],[23.77,-3.77],
        [23.77,.584],[15.114,.584],[10.427,3.247],[6.89,6.843]],
      glassBox,rect(28.224,-7.895,29.704,-6.147),
    ],
  },
  '314':{
    axis:brenGrid,base:11.521,roof:36.535,top:41.208,levels:6,outline:brenOutline,
    plinth:[[5.871,-4.748],[5.871,-6.261],[2.752,-6.261],[2.752,-24.949],
      [5.871,-24.949],[5.871,-29.061],[-24.108,-29.061],[-24.108,2.689],
      [-20.994,2.689],[-20.994,24.125],[26.632,24.125],[37.916,19.35],
      [37.916,.426],[10.858,.426],[10.858,-4.748]],
  },
  '305':{
    axis:engineeringGrid,base:10.41,roof:17.116,top:17.731,levels:1,label:[17.539,44.19],
    outline:[[-11.858,38.891],[5.158,38.891],[5.158,32.389],[18.731,32.389],
      [18.731,31.914],[29.858,31.914],[29.858,42.614],[29.254,42.614],
      [29.254,56.66],[12.256,56.66],[12.256,59.643],[1.886,59.643],[1.886,52.785],[-11.858,52.785]],
    groundWalls:[rect(-11.858,38.891,1.419,52.785),rect(2.001,39.57,5.399,48.871),
      [[5.158,32.389],[18.731,32.389],[18.731,31.914],[29.858,31.914],[29.858,42.614],
      [29.254,42.614],[29.254,56.66],[12.086,56.66],[5.158,49.733]]],
  },
  '302':{
    axis:icsGrid,base:7.225,roof:21.966,top:22.253,levels:4,
    outline:rect(-23.666,-19.056,23.666,19.056),
    holes:[rect(-8.885,-7.655,8.885,7.655).reverse()],
    groundWalls:icsWalls,
  },
  '303':{
    axis:engineeringGrid, base:7.23,roof:44.58,top:48.43,levels:9,
    outline:cruciform(22.98,20.53,11.24,13.76),
    plinth:cruciform(19.79,17.47,10.41,12.5),
  },
}

export const outlineAt=(a:Axis,p:XY[])=>p.flatMap(([u,v])=>plan(a,u,v))

// The directory, aerial map, terrain, collision envelopes and generated
// geometry must agree. Preserve the unadjusted source data on disk.
export function registerBuilding(b:Building) {
  // Multiple independently surveyed wings can share the campus number.
  const s=surveys[b.id]??surveys[b.c]
  if(!s)return
  ;[b.x,b.z]=plan(s.axis,...(s.label??[0,0]))
  b.p=outlineAt(s.axis,s.outline)
  if(s.holes)b.holes=s.holes.map(p=>outlineAt(s.axis,p))
  b.base=s.base
  b.h=s.roof-s.base
  b.levels=s.levels
  delete b.rooftop
  return s
}
