import {vehicleId,vehicleOutline,vehicleWalls,sill as vehicleFloor,high as vehicleRoof} from './vehiclePlan'
import {engineeringTowerGroundWalls} from './engineeringTowerPlan'
import {lectureHallOutline,lectureHallWalls} from './lectureHallPlan'
import {pippinOrigin,pippinId,pippinFloor,pippinOutline,pippinWalls} from './pippinPlan'
import * as middle from './middlePlan'
import {mabOutline,mabWalls,mobOutline} from './mpsOfficesPlan'
import {mpsAngle,mpsId,mpsOutline,mpsWalls} from './mpsPlan'
import {scpsId,scpsOutline,scpsWalls} from './scpsPlan'
import {phoenixAngle,phoenixOutline,phoenixWalls,floor as phoenixFloor} from './phoenixPlan'
import {aAngle,aCentre,aFloor,aOutline,aWalls,antAxis,antCourt,antFloor,antOutline,antWalls,
  bOutline,bWalls,bPass,ce3Angle,ce3Body,ce3Centre,ce3Outline,ce3Piers,ce4Angle,ce4Body,ce4Centre,
  ce4Outline,ce4Piers,ceBinWalls,ceFloor,ceWalls,educationAngle,educationIds,
  smallBody,smallCentre} from './undergradPlan'
import {bioCafeId,cafeOutline,cafeWalls,louverTop,towerTop} from './bioCafePlan'
// Local frames for structures surveyed against individual 3DEP returns.
// +u follows the building grid, +v is 90 degrees clockwise on the plan.
// Elevations throughout the architectural models use the terrain datum.
import {hallOutline as engineeringHallOutline,hallGroundWalls} from './engineeringHallBounds'
import {crown as hallCrown} from './engineeringHallPlan'
import {quresheyOutline,quresheyWalls,basement as quresheyBase,eave as quresheyEave} from './quresheyPlan'
import {mcgaughOutline,mcgaughWalls} from './mcgaughPlan'
import {bonneyOutline,bonneyWalls,floor as bonneyFloor,flat as bonneyRoof} from './bonneyPlan'
import {steinhausOutline,steinhausWalls,grade as steinhausBase,flat as steinhausRoof,tower as steinhausTower} from './steinhausPlan'
import {schneidermanOutline,schneidermanWalls,grade as schneidermanGrade,ridge as schneidermanRidge} from './schneidermanPlan'
import {parkviewOutline,parkviewWalls,highRim as parkviewRim} from './parkviewPlan'
import {highBayOutline,highBayWalls,sill as highBaySill} from './highBayPlan'
import {crestY as shadeCrest,hall as greenhouseHall,northGlass,northGlassOutline,northGlassWalls,northShade,northShadeOutline,
  southGlass,southGlassOutline,southGlassWalls,southShade,southShadeOutline,tiles as greenhouseTiles,
  uciGreenhouseAngle,uciGreenhouseIds,uciGreenhouseOutline,uciGreenhouseWalls} from './uciGreenhousePlan'
import {pscbOutline,pscbWalls,floor as pscbFloor,well as pscbRoof,crown as pscbTop} from './pscbPlan'
import {footprint as lecturePlan,walls as lectureColumns} from './pslhPlan'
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
import {lowGrade as n1Base,naturalAngle as n1Angle,naturalOutline as n1Outline,naturalWalls as n1Walls,roof as n1Roof} from './naturalOnePlan'
import {mstbOutline,mstbWalls,floor as mstbBase,cap as mstbCap,screenTop as mstbTop} from './mstbPlan'
import {instructionalOutline,instructionalWalls,northPlan as instructionalNorthPlan,northWalls as instructionalNorthWalls} from './instructionalPlan'
import {icsTwoOrigin,icsTwoAngle,icsTwoOutline,icsTwoCourt,icsTwoWalls,icsTwoLabel,lowFloor as icsTwoFloor} from './icsTwoPlan'
import {gatewayHumanitiesGroundWalls,gatewayHumanitiesOutline,wellNorth as humanitiesNorthWell,wellSouth as humanitiesSouthWell} from './gatewayHumanitiesPlan'
import {envelope as humanitiesOutline,groundWalls as humanitiesWalls,lower as humanitiesFloor} from './humanitiesHallPlan'
import {kriegerOutline,kriegerWalls} from './kriegerPlan'
import {audId,auditoriumOutline,auditoriumWalls,audFloor,towerTop as audTop,
  lobby as audFront,ridge as audRidge} from './rockwellAuditoriumPlan'
import {recId,recOutline,recWalls,floor as recBase,parapet as recCap} from './rockwellPlan'
import {engineeringGatewayOutline,engineeringGatewayWalls} from './engineeringGatewayPlan'
import {labPlan as elfOutline,labWalls as elfWalls} from './engineeringLabPlan'
import {merageTwoOutline,merageTwoWalls} from './merageTwoPlan'
import {educationOutline,educationWalls,educationRoof,lawOutline,lawWalls,lawRoof,floor as courtFloor} from './lawPlan'
import * as publicServices from './publicServicesPlan'
import * as healthTwo from './healthTwoPlan'
import * as continuing from './continuingPlan'
import {mpaaOutline,mpaaWalls,mpaaAngle,floor as mpaaFloor,mainRoof as mpaaRoof,crown as mpaaCrown} from './mpaaPlan'
import {merageOneOutline,merageOneWalls} from './merageOnePlan'
import {annexPlan,annexShell,detachedShell,annexFloor,trailerPlan,trailerShell,trailerFloor} from './engineeringAnnexPlan'
import {beallOutline,red as beallHost} from './beallPlan'
import {contemporaryOutline,contemporaryWalls,plaza as artsPlaza,roof as artsRoof,tower as artsTower} from './contemporaryPlan'
import {trevorTheatreOutline,trevorTheatreWalls} from './trevorTheatrePlan'
import {artsOutline,artsWalls,artsLightwell,smithFloor} from './musicMediaPlan'
import {cohenTheatreOutline,cohenTheatreWalls,floor as cohenTheatreFloor,theatreRim} from './cohenTheatrePlan'
import {athleticsAngle,athleticsOutline,lower as athleticsFloor,tower as athleticsTower} from './athleticsPlan'
import {productionStudioAngle,productionStudioCrest,productionStudioFloor,productionStudioOutline,productionStudioWalls} from './productionStudioPlan'
import {gillespieOutline,gillespieWalls,copingHigh as gillespieTop,highRoof as gillespieRoof} from './gillespiePlan'
import {studioOutline,studioWalls,nixonId,nixonOutline,nixonWalls,floor as studioFloor,
  edge as studioEave,theatreEdge} from './artStudioPlan'
import {studioFourMain,studioFourOutline,studioFourWalls,lowerFloor as studioFourBase} from './studioFourPlan'
import {artTechnologyOrigin,artTechnologyOutline,artTechnologyWalls,floors as artFloors,rim as artRim,tower as artTower} from './artTechnologyPlan'
import {bioThreeOutline,bioThreeWalls,mainAngle as bioAngle,eastAngle as bioEastAngle} from './bioThreePlan'
import {bisonId,bisonOutline,bisonWalls,floor as bisonFloor} from './bisonPlan'
import {naturalOutline,naturalWalls} from './naturalPlan'
import {origin as rowlandOrigin,outline as rowlandOutline,walls as rowlandWalls,
  cx as rowlandX,cz as rowlandZ,parapet as rowlandRim,stackTop as rowlandTop} from './rowlandPlan'
import {reinesOutline,reinesWalls,mainRoof as reinesRoof,screenTop as reinesTop} from './reinesPlan'
import {croulOutline} from './croulPlan'
import {crawfordHallOutline,crawfordHallWalls,crawfordLinkOutline,crawfordLinkWalls,crawfordSantoraOutline,
  crawfordSantoraWalls,lower as crawfordBase,deck as crawfordDeck,gymRoof as crawfordRoof,hallRoof as santoraRoof,
  linkRoof as crawfordLinkRoof,linkTop as crawfordLinkTop,hallAt as santoraAt,arch as crawfordArch} from './crawfordHallPlan'
import {brenEventsAngle,brenEventsGroundWalls,brenEventsLevels,brenEventsOrigin,brenEventsOutline} from './brenEventsPlan'
import {centralFrame,plantWings} from './centralPlantPlan'
import {chillerTankOutline,chillerTankWalls,crown as tankCrown,eave as tankEave,kerb as tankKerb} from './chillerTankPlan'
import {airbAngle,airbOutline,airbWalls,lift as airbLift,floor as airbFloor} from './airbPlan'
import {trailers,trailerOutline,floor as sstrFloor} from './socialTrailerPlan'
import {kuciSites} from './kuciPlan'
import type { Building } from './campus'
import {clinicFloor,clinicOutline,clinicWalls,ceSixFloor,ceFiveFloor,sixOutline,sixWalls,fiveOutline,fiveWalls} from './studentHealthPlan'
import {clubOutline,clubWalls,clubFloor,clubEave,clubPeak} from './universityClubPlan'
import {barclayOutline,barclayWalls,entryOrigin,houseAngle} from './barclayPlan'
import {sspsId,sspsOutline,sspsWalls,angle as sspsAngle} from './sspsPlan'
import {apsId,apsOutline,apsWalls} from './apsPlan'
import {brandywineOutline,brandywineWalls} from './brandywinePlan'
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
export {hallShell as ehShell} from './engineeringHallPlan'
export {glassBox} from './engineeringHallBounds'
export const clinicGrid=axis(633.19,41.04,-1.28*Math.PI/180)
export const ceSixGrid=axis(624.73,96.53,-1.958*Math.PI/180)
export const ceFiveGrid=axis(592.33,79.8,-.55*Math.PI/180)
export const universityClubGrid=axis(19.39,331.55,-.1888)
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
  [-18.288,s*13.716],[18.288,s*13.716],[18.288,s*icsPassage],[12.164,s*icsPassage],
  [12.164,s*9.469],[-12.164,s*9.469],[-12.164,s*icsPassage],[-18.288,s*icsPassage],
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

// Joint fit of six roof planes and 260 metres of podium guard.
export const crawfordHallGrid=axis(-490.643,-235.022,.543807)
export const scienceGrid=axis(-352.53,7.589,-.01446)
export const bioCafeGrid=axis(-262.4,106.89,-.4397)
export const sspsGrid=axis(498.47,-175.37,sspsAngle)
export const apsGrid=axis(439.17,340.08,.2691)
export const brandywineGrid=axis(335.18,44.62,0)
export const isebGrid=axis(-105.98,330.49,.47801)
// The axis passes through the centre of the Reines rotunda, parallel to the main wing.
export const reinesGrid=axis(-60.707,201.053,-1.0622)
export const rowlandGrid=axis(...rowlandOrigin)
export const naturalOneGrid=axis(-277.06,164.39,n1Angle)
export const mstbGrid=axis(-156.58,431.074,-.0152)
export const instructionalGrid=axis(-95.28,-274.93,.07698922182612744)
export const icsTwoGrid=axis(...icsTwoOrigin,icsTwoAngle)
export const gatewayHumanitiesGrid=axis(-170.31,-249.09,1.1014306)
export const humanitiesHallGrid=axis(-70.314,-187.726,1.1021)
export const brenEventsGrid=axis(...brenEventsOrigin,brenEventsAngle)
export const auditoriumGrid=axis(184.974,218.292,.99742)
export const rockwellGrid=axis(206.384,224.635,.90766)
export const engineeringLabGrid=axis(287.913,238.311,-.66176)
export const engineeringGatewayGrid=engineeringLabGrid
export const merageTwoGrid=axis(432.602,-81.069,-.1352)
export const lawGrid=axis(631.95,-94.21,-.01545)
export const publicServicesGrid=axis(728.2,-64.48,publicServices.axisAngle)
export const policeGrid=pivot(publicServicesGrid,0,0,publicServices.turn)
export const healthTwoGrid=axis(724.66,33.67,1.55526757)
export const continuingGrid=axis(733.72,113.83,1.55526757)
export const mpaaGrid=axis(534.99,-128.45,mpaaAngle)
export const merageOneGrid=axis(434.23,-118.31,.336391)
export const engineeringAnnexGrid=axis(216.46,197.79,-.66176)
export const beallGrid=axis(-159.62,-437.52,-.469212)
export const contemporaryGrid=axis(-231.64,-453.28,1.1)
export const trevorTheatreGrid=axis(-223.37,-401.72,-.46899719495754355)
export const musicMediaGrid=axis(-159.62,-437.52,-.469212)
export const cohenTheatreGrid=axis(-260.03,-374.4,1.101985)
export const athleticsGrid=axis(-256.15,-251.62,athleticsAngle)
export const productionStudioGrid=axis(-280.57,-420,productionStudioAngle)
export const gillespieGrid=axis(-230.66,-517.63,-.46803)
export const artStudioGrid=axis(-183.13,-466.14,-.469212)
export const studioFourGrid=axis(-273.4588,-466.985,-.47027)
export const artTechnologyGrid=axis(...artTechnologyOrigin)
export const kriegerGrid=axis(-70.314,-187.726,1.1021)
export const bioThreeGrid=axis(-311.44,63.42,bioAngle)
export const bioThreeEastGrid=axis(-311.44,63.42,bioEastAngle)
export const bisonGrid=axis(-334.39,241.62,-.744)
export const naturalGrid=axis(-234.67,213.44,-.7786)
export const croulGrid=axis(-178.68,247.15,-1.0633)
export const quresheyGrid=axis(-280.68,-72.68,.771)
export const mcgaughGrid=axis(-191.35,75.41,-.0163)
export const bonneyGrid=axis(-313,-50,-.0144)
export const steinhausGrid=axis(-195.105,-33.421,-.01467)
export const schneidermanGrid=axis(-177.98058,39.44796,-.014332)
export const parkviewGrid=axis(-6.93,158.24,.51435)
export const highBayGrid=axis(-235.37,256.92,-.77773)
export const uciGreenhouseGrid=axis(-245.55,-153.2,uciGreenhouseAngle)
export const pscbGrid=axis(-68.97,279.89,-1.2363)
export const pslhGrid=pivot(croulGrid,2.1,73.1)
export const airbGrid=axis(439.17,340.08,airbAngle)
export const kuciGrid=axis(-413.19,-63.01,-Math.PI/2)

export const pavilionGrid=axis(-163.81,-127.50,1.10731)

export const socialLectureGrid=axis(269.88234,-131.55829,.64627716)
export const behaviorGrid=axis(340.94,-160.59,.49093358)
export const ecologyOneGrid=axis(339.197467,-70.79068,-.13580885)
export const ecologyGrid=axis(339.1244,-70.74773,-.13743877)
export const plazaGrid=axis(294.9431,-123.1082,-.137581)
export const phoenixGrid=axis(197.67,40.43,phoenixAngle)
export const trailerGrid=axis(230.39,-117.96,-.5071)
export const socialGrid=axis(229.689,-58.718,-.135534)
export const socialHallGrid=pivot(socialGrid,hallU,hallV)
export const labGrid=pivot(socialGrid,labU,labV)

export const pippinGrid=axis(...pippinOrigin)
export const centralPlantGrid=axis(...centralFrame)
export const chillerTankGrid=axis(-317.7618,-273.5698,.2840589)

export const barclayGrid=axis(-1.5*Math.sin(houseAngle),1.5*Math.cos(houseAngle),houseAngle)
export const foyerGrid=pivot(barclayGrid,...entryOrigin,Math.PI/4)
export const cultureGrid=axis(57,-216,cultureAngle)
export const servicesGrid=pivot(cultureGrid,0,0,servicesTurn)
export const mpsGrid=axis(-360.67,-512.84,mpsAngle)
export const scpsGrid=axis(80.71,-461.93,.82983)
export const studentGrid=axis(25.6316,-354.4192,1.43347)
export const studentMainGrid=axis(53.25,-342.13,studentGrid.angle-Math.PI/4)

export const undergradGrid=axis(488.72,-36.07,educationAngle)
export const antGrid=pivot(undergradGrid,...antAxis)
export const educationAGrid=pivot(undergradGrid,...aCentre,aAngle)

export const ce3Grid=pivot(undergradGrid,...ce3Centre,ce3Angle)
export const ce4Grid=pivot(undergradGrid,...ce4Centre,ce4Angle)
export const smallEducationGrid=pivot(undergradGrid,...smallCentre,ce4Angle)

export const surveys:Record<string,Survey>={
  [educationIds.ce3]:{
    axis:ce3Grid,base:ceFloor,roof:18.21,top:21.74,levels:1,label:[-3.252,6.951],
    outline:ce3Outline,groundWalls:ceWalls(ce3Body,ce3Piers),
  },
  [educationIds.ce4]:{
    axis:ce4Grid,base:ceFloor,roof:19.14,top:21.91,levels:1,label:[.31,-4.454],
    outline:ce4Outline,groundWalls:[...ceWalls(ce4Body,ce4Piers),...ceBinWalls],
  },
  [educationIds.small]:{
    axis:smallEducationGrid,base:13.123,roof:16.81,top:16.84,levels:1,label:[.969,.132],
    outline:smallBody,groundWalls:[smallBody],
  },
  [educationIds.a]:{
    axis:educationAGrid,base:aFloor,roof:18.39,top:21.22,levels:2,label:[2.04,4.47],
    outline:aOutline,groundWalls:aWalls,
  },
  [educationIds.b]:{
    axis:undergradGrid,base:bPass,roof:17.07,top:21.24,levels:2,label:[4.41,2.766],
    outline:bOutline,groundWalls:bWalls,
  },
  [educationIds.ant]:{
    axis:antGrid,base:antFloor,roof:16.77,top:20.47,levels:1,label:[5.18,-9.561],
    outline:antOutline,holes:[antCourt],groundWalls:antWalls,
  },
  '1':{
    axis:barclayGrid,base:-3.086,roof:16.86,top:21.291,levels:3,label:[399.488,-68.914],
    outline:barclayOutline,groundWalls:barclayWalls,
  },
  '903':{
    axis:crawfordHallGrid,base:crawfordBase,roof:crawfordRoof.ridge,top:crawfordRoof.ridge,levels:3,
    outline:crawfordHallOutline,groundWalls:crawfordHallWalls,
  },
  '171170901':{
    axis:crawfordHallGrid,base:crawfordDeck,roof:crawfordLinkRoof,top:crawfordLinkTop,levels:1,label:[0,crawfordArch.v],
    outline:crawfordLinkOutline,groundWalls:crawfordLinkWalls,
  },
  '171170903':{
    axis:crawfordHallGrid,base:crawfordDeck,roof:santoraRoof.ridge,top:santoraRoof.ridge,levels:1,label:[0,santoraAt],
    outline:crawfordSantoraOutline,groundWalls:crawfordSantoraWalls,
  },
  '105':{
    axis:servicesGrid,base:westGrade,roof:10.705,top:redTop,levels:2,
    outline:servicesOutline,groundWalls:servicesWalls,label:[-20.539,6.993],
  },
  '103':{
    axis:cultureGrid,base:lowFloor,roof:9.69,top:screenTop,levels:2,
    outline:culturalOutline,groundWalls:culturalWalls,label:[25.661,-4.055],
  },
  '58':{axis:mpsGrid,base:-7.012,roof:3.663,top:6.337,levels:3,
    outline:mabOutline,groundWalls:mabWalls,label:[-29.98,38.19]},
  '59':{axis:mpsGrid,base:-7.012,roof:.188,top:3.09,levels:2,outline:mobOutline,label:[79.18,.73]},
  [mpsId]:{axis:mpsGrid,base:-8.556,roof:6.814,top:12.445,levels:5,outline:mpsOutline,groundWalls:mpsWalls},
  [scpsId]:{axis:scpsGrid,base:-8.664,roof:9.17,top:9.89,levels:5,
    outline:scpsOutline,groundWalls:scpsWalls,label:[0,0]},
  '157979894':{
    axis:studentMainGrid,base:westFloor,roof:7.623,top:14.13,levels:3,
    outline:studentMainOutline,groundWalls:studentMainWalls,label:[-28.2,-8.474],holes:[skylight],
  },
  '157979900':{
    axis:studentGrid,base:westY,roof:13.545,top:16.85,levels:4,
    outline:southOutline,groundWalls:southWalls,label:[47.01,22],
  },
  '200':{
    axis:socialHallGrid,base:5.014,roof:14.583,top:14.64,levels:1,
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
  [bisonId]:{
    axis:bisonGrid,base:bisonFloor,roof:12.825,top:14.35,levels:1,label:[.43,-4.071],
    outline:bisonOutline,groundWalls:[bisonWalls],
  },
  '517':{
    axis:naturalOneGrid,base:n1Base,roof:n1Roof,top:33.2,levels:4,label:[-17.4,5.1],
    outline:n1Outline,groundWalls:n1Walls,
  },
  '415':{
    axis:mstbGrid,base:mstbBase,roof:mstbCap,top:mstbTop,levels:2,
    outline:mstbOutline,groundWalls:[mstbWalls],
  },
  '610':{
    axis:instructionalGrid,base:-.16,roof:15.3,top:18.86,levels:4,
    outline:instructionalOutline,groundWalls:instructionalWalls,label:[-12,6],
  },
  // Across the garden stair a second polygon contains the two-storey pavilion.
  '157979896':{
    axis:instructionalGrid,base:-4.75,roof:3.8,top:4.17,levels:2,
    outline:instructionalNorthPlan,groundWalls:instructionalNorthWalls,label:[-46,-33],
  },
  '304':{
    axis:icsTwoGrid,base:icsTwoFloor,roof:14.889,top:16.565,levels:2,label:icsTwoLabel,
    outline:icsTwoOutline,holes:[icsTwoCourt],groundWalls:icsTwoWalls,
  },
  '611':{
    axis:gatewayHumanitiesGrid,base:.02,roof:15.37,top:18.3,levels:4,label:[-2,-14],
    outline:gatewayHumanitiesOutline,holes:[humanitiesNorthWell,humanitiesSouthWell],
    groundWalls:gatewayHumanitiesGroundWalls,
  },
  '601':{
    axis:humanitiesHallGrid,base:humanitiesFloor,roof:10.915,top:12.44,levels:3,label:[9.172,56.044],
    outline:humanitiesOutline,groundWalls:humanitiesWalls,
  },
  '901':{
    axis:brenEventsGrid,base:brenEventsLevels.yard,roof:12.28,top:13.2,levels:3,label:[-9,-2.5],
    outline:brenEventsOutline,groundWalls:brenEventsGroundWalls,
  },
  [audId]:{
    axis:auditoriumGrid,base:audFloor,roof:audRidge(audFront),top:audTop,levels:1,
    outline:auditoriumOutline,groundWalls:auditoriumWalls,
  },
  [recId]:{
    axis:rockwellGrid,base:recBase,roof:recCap,top:28.086,levels:3,
    outline:recOutline,groundWalls:recWalls,
  },
  '321':{
    axis:engineeringGatewayGrid,base:12.608,roof:31.297,top:33.932,levels:4,label:[-80.705,30.185],
    outline:engineeringGatewayOutline,groundWalls:engineeringGatewayWalls,
  },
  '323':{
    axis:engineeringLabGrid,base:11.932,roof:21.834,top:30.392,levels:2,
    outline:elfOutline,groundWalls:elfWalls,
  },
  '221':{
    axis:merageTwoGrid,base:6.42,roof:19.66,top:26.8,levels:4,
    outline:merageTwoOutline,groundWalls:merageTwoWalls,
  },
  '6':{
    axis:healthTwoGrid,base:healthTwo.ground,roof:12.81,top:healthTwo.top,levels:1,
    outline:healthTwo.outline,groundWalls:healthTwo.walls,
  },
  '7':{
    axis:publicServicesGrid,base:publicServices.foyer,roof:publicServices.roof,top:11.98,levels:2,
    outline:publicServices.hall,groundWalls:publicServices.hallWalls,
  },
  [publicServices.policeID]:{
    axis:policeGrid,base:publicServices.foyer,roof:publicServices.high,top:11.98,levels:2,label:[1.427,20.472],
    outline:publicServices.diagonal,groundWalls:publicServices.policeWalls,
  },
  '8':{
    axis:continuingGrid,base:continuing.low,roof:continuing.roof,top:33.81,levels:5,label:[-3,-7],
    outline:continuing.outline,groundWalls:continuing.walls,
  },
  '2':{
    axis:mpaaGrid,base:mpaaFloor,roof:mpaaRoof,top:mpaaCrown,levels:4,
    outline:mpaaOutline,groundWalls:mpaaWalls,
  },
  '3':{
    axis:lawGrid,base:courtFloor,roof:educationRoof,top:20.2,levels:3,label:[4,-53],
    outline:educationOutline,groundWalls:educationWalls,
  },
  '4':{
    axis:lawGrid,base:courtFloor,roof:lawRoof,top:24.47,levels:4,
    outline:lawOutline,groundWalls:lawWalls,
  },
  '222':{
    axis:merageOneGrid,base:6.36,roof:28.6,top:32.24,levels:5,label:[8,-4],
    outline:merageOneOutline,groundWalls:merageOneWalls,
  },
  '313':{axis:engineeringAnnexGrid,base:annexFloor,roof:15.37,top:15.55,levels:1,
    outline:annexPlan,groundWalls:[annexShell,detachedShell]},
  '317':{axis:engineeringAnnexGrid,base:trailerFloor,roof:15.664,top:15.99,levels:1,
    outline:trailerPlan,groundWalls:[trailerShell],label:[10.42,24.06]},
  '712':{
    axis:beallGrid,base:beallHost.floor,roof:beallHost.h,top:8.312,levels:1,label:[18.414,4.381],
    outline:beallOutline,groundWalls:[beallOutline],
  },
  '721':{
    axis:contemporaryGrid,base:artsPlaza,roof:artsRoof,top:artsTower.rim,levels:4,label:[-4.2,-4.6],
    outline:contemporaryOutline,groundWalls:contemporaryWalls,
  },
  '711':{
    axis:trevorTheatreGrid,base:-1.12,roof:19.127,top:19.75,levels:2,label:[-6,5],
    outline:trevorTheatreOutline,groundWalls:trevorTheatreWalls,
  },
  '726':{axis:musicMediaGrid,base:smithFloor,roof:6.19,top:10.04,levels:3,
    outline:artsOutline,groundWalls:artsWalls,holes:[artsLightwell],label:[-17.84,54.627]},
  '713':{
    axis:cohenTheatreGrid,base:cohenTheatreFloor,roof:theatreRim,top:5.8,levels:2,label:[-1,-2],
    outline:cohenTheatreOutline,groundWalls:cohenTheatreWalls,
  },
  '625':{
    axis:athleticsGrid,base:athleticsFloor,roof:3.43,top:athleticsTower.top,levels:2,label:[-4,1],
    outline:athleticsOutline,groundWalls:[athleticsOutline],
  },
  '723':{
    axis:productionStudioGrid,base:productionStudioFloor,roof:6.77,top:productionStudioCrest.top,levels:2,label:[0,-7.1],
    outline:productionStudioOutline,groundWalls:productionStudioWalls,
  },
  '728':{
    axis:gillespieGrid,base:-.46,roof:gillespieRoof(0),top:gillespieTop,levels:2,label:[.948,.713],
    outline:gillespieOutline,groundWalls:gillespieWalls,
  },
  '722':{
    axis:artStudioGrid,base:studioFloor,roof:studioEave,top:10.984,levels:2,
    label:[-8.262,-3.448],outline:studioOutline,groundWalls:studioWalls,
  },
  [nixonId]:{
    axis:artStudioGrid,base:studioFloor,roof:theatreEdge,top:9.193,levels:2,
    label:[21.268,3.419],outline:nixonOutline,groundWalls:nixonWalls,
  },
  '725':{
    axis:studioFourGrid,base:studioFourBase,roof:studioFourMain.ridge,top:9.83,levels:2,label:[1.945,0],
    outline:studioFourOutline,groundWalls:studioFourWalls,
  },
  '727':{
    axis:artTechnologyGrid,base:artFloors[0],roof:artRim.top,top:artTower.top,levels:3,
    outline:artTechnologyOutline,groundWalls:artTechnologyWalls,
  },
  '600':{
    axis:kriegerGrid,base:-1.612,roof:18.022,top:18.078,levels:4,
    outline:kriegerOutline,groundWalls:kriegerWalls,
  },
  '519':{
    axis:bioThreeGrid,base:5.32,roof:20.9,top:26.6,levels:3,label:[2.4,2.7],
    outline:bioThreeOutline,groundWalls:bioThreeWalls,
  },
  '520':{
    axis:scienceGrid,base:3.815,roof:30.434,top:36.044,levels:6,label:[4.112,0],
    outline:scienceOutline,holes:[ocular],groundWalls:scienceWalls,
  },
  '400':{
    axis:rowlandGrid,base:10.01,roof:rowlandRim,top:rowlandTop,levels:6,
    outline:rowlandOutline,groundWalls:rowlandWalls,label:[rowlandX,rowlandZ],
  },
  '401':{
    axis:reinesGrid,base:9.95,roof:reinesRoof,top:reinesTop,levels:6,
    outline:reinesOutline,groundWalls:reinesWalls,label:[8.4,-4.6],
  },
  '402':{
    axis:naturalGrid,base:11.712,roof:34.16,top:36.33,levels:5,label:[4,-4.5],
    outline:naturalOutline,groundWalls:naturalWalls,
  },
  '403':{
    axis:parkviewGrid,base:5.805,roof:12.136,top:parkviewRim+.024,levels:1,label:[.32,.74],
    outline:parkviewOutline,groundWalls:[parkviewWalls],
  },
  '404':{
    axis:highBayGrid,base:highBaySill,roof:19.96,top:21.22,levels:2,label:[5.04,.9],
    outline:highBayOutline,groundWalls:highBayWalls,
  },
  '514':{
    axis:uciGreenhouseGrid,base:greenhouseHall.floor,roof:greenhouseTiles.apex[2],top:greenhouseTiles.apex[2]+.08,levels:1,label:[4.42,.14],
    outline:uciGreenhouseOutline,groundWalls:uciGreenhouseWalls,
  },
  [uciGreenhouseIds.northGlass]:{
    axis:uciGreenhouseGrid,base:northGlass.floor,roof:northGlass.crest,top:northGlass.crest+.1,levels:1,label:[5.75,-32.2],
    outline:northGlassOutline,groundWalls:northGlassWalls,
  },
  [uciGreenhouseIds.southGlass]:{
    axis:uciGreenhouseGrid,base:southGlass.floor,roof:southGlass.crest,top:southGlass.crest+.1,levels:1,label:[5.77,34],
    outline:southGlassOutline,groundWalls:southGlassWalls,
  },
  [uciGreenhouseIds.northShade]:{
    axis:uciGreenhouseGrid,base:northShade.floor,roof:shadeCrest(northShade,northShade.end),top:3,levels:1,label:[-6.77,-31.5],
    outline:northShadeOutline,groundWalls:[northShadeOutline],
  },
  [uciGreenhouseIds.southShade]:{
    axis:uciGreenhouseGrid,base:southShade.floor,roof:shadeCrest(southShade,southShade.end),top:3.8,levels:1,label:[-5.05,34.9],
    outline:southShadeOutline,groundWalls:[southShadeOutline],
  },
  '411':{
    axis:pslhGrid,base:14.826,roof:25.53,top:26.552,levels:2,label:[-.608,1.894],
    outline:lecturePlan,groundWalls:lectureColumns,
  },
  '506':{
    axis:quresheyGrid,base:quresheyBase,roof:quresheyEave,top:15.54,levels:3,label:[1.42,-1.205],
    outline:quresheyOutline,groundWalls:quresheyWalls,
  },
  '503':{
    axis:mcgaughGrid,base:9.5,roof:32.35,top:37.35,levels:5,
    outline:mcgaughOutline,groundWalls:mcgaughWalls,
  },
  '512':{
    axis:bonneyGrid,base:bonneyFloor,roof:bonneyRoof,top:12.9,levels:1,label:[-1.25,11.85],
    outline:bonneyOutline,groundWalls:bonneyWalls,
  },
  '502':{
    axis:steinhausGrid,base:steinhausBase,roof:steinhausRoof,top:steinhausTower.top,levels:5,
    outline:steinhausOutline,groundWalls:steinhausWalls,
  },
  '501':{
    axis:schneidermanGrid,base:schneidermanGrade,roof:schneidermanRidge,top:schneidermanRidge+.103,levels:1,
    outline:schneidermanOutline,groundWalls:schneidermanWalls,
  },
  '413':{
    axis:pscbGrid,base:pscbFloor,roof:pscbRoof,top:pscbTop,levels:2,label:[-.73,1.098],
    outline:pscbOutline,groundWalls:pscbWalls,
  },
  '417':{
    axis:croulGrid,base:14.62,roof:26.97,top:33.4,levels:3,label:[1.7,2.65],
    outline:croulOutline,groundWalls:[croulOutline],
  },
  '204':{
    axis:phoenixGrid,base:phoenixFloor,roof:9.044,top:14.223,levels:1,
    outline:phoenixOutline,groundWalls:phoenixWalls,
  },
  [bioCafeId]:{
    axis:bioCafeGrid,base:7.245,roof:towerTop,top:louverTop,levels:1,
    outline:cafeOutline,groundWalls:cafeWalls,
  },
  [sspsId]:{axis:sspsGrid,base:1.17,roof:21.288,top:27.34,levels:7,label:[1.2,1],
    outline:sspsOutline,groundWalls:sspsWalls},
  [apsId]:{
    axis:apsGrid,base:13.94,roof:33.39,top:41.84,levels:7,label:[17.4,-37.02],
    outline:apsOutline,groundWalls:apsWalls,
  },
  '781126068':{
    axis:brandywineGrid,base:10.108,roof:36.33,top:40.25,levels:7,
    outline:brandywineOutline,groundWalls:brandywineWalls,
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
    axis:ehGrid,base:10.386,roof:33.842,top:hallCrown.rim,levels:5,label:[2.73,-6.102],
    outline:engineeringHallOutline,groundWalls:hallGroundWalls,
  },
  '5':{
    axis:clinicGrid,base:clinicFloor,roof:11.711,top:13.874,levels:1,
    outline:clinicOutline,groundWalls:clinicWalls,label:[3.29,.924],
  },
  '236':{
    axis:ceSixGrid,base:ceSixFloor,roof:15.559,top:16.663,levels:1,
    outline:sixOutline,groundWalls:sixWalls,label:[1.25,1.182],
  },
  '238':{
    axis:ceFiveGrid,base:ceFiveFloor,roof:13.669,top:14.832,levels:1,
    outline:fiveOutline,groundWalls:fiveWalls,label:[-.48,-.16],
  },
  '801':{
    axis:universityClubGrid,base:clubFloor,roof:clubEave,top:clubPeak,levels:1,
    outline:clubOutline,groundWalls:clubWalls,label:[-1.4,2.53],
  },
  '314':{
    axis:brenGrid,base:11.521,roof:36.535,top:41.208,levels:6,outline:brenOutline,
    plinth:[[5.871,-4.748],[5.871,-6.261],[2.752,-6.261],[2.752,-24.949],
      [5.871,-24.949],[5.871,-29.061],[-24.108,-29.061],[-24.108,2.689],
      [-20.994,2.689],[-20.994,24.125],[26.632,24.125],[37.916,19.35],
      [37.916,.426],[10.858,.426],[10.858,-4.748]],
  },
  [vehicleId]:{
    axis:engineeringGrid,base:vehicleFloor,roof:vehicleRoof,top:6.461,levels:1,label:[31.85,8.336],
    outline:vehicleOutline,groundWalls:vehicleWalls,
  },
  '305':{
    axis:engineeringGrid,base:10.41,roof:17.116,top:17.731,levels:1,label:[17.539,44.19],
    outline:lectureHallOutline,groundWalls:lectureHallWalls,
  },
  '302':{
    axis:icsGrid,base:7.225,roof:21.966,top:22.253,levels:4,
    outline:rect(-23.666,-19.056,23.666,19.056),
    holes:[rect(-8.885,-7.655,8.885,7.655).reverse()],
    groundWalls:icsWalls,
  },
  ...Object.fromEntries(plantWings.map(({id,...plan})=>[id,{
    ...plan,axis:centralPlantGrid,levels:1,
  } satisfies Survey])),
  '900':{
    axis:chillerTankGrid,base:tankKerb.grade,roof:tankEave.y,top:tankCrown+.4,levels:1,
    outline:chillerTankOutline,groundWalls:chillerTankWalls,
  },
  '303':{
    axis:engineeringGrid, base:7.23,roof:44.58,top:48.43,levels:9,
    outline:cruciform(22.98,20.53,11.24,13.76),
    groundWalls:engineeringTowerGroundWalls,
  },
  // KUCI, the Arts Annex and their neighbours each keep their own OSM id.
  '653':{
    axis:airbGrid,base:airbFloor,roof:34.89,top:airbLift.top,levels:4,label:[3.5,1.02],
    outline:airbOutline,groundWalls:airbWalls,
  },
  ...Object.fromEntries(trailers.map(t=>[t.id,{
    axis:trailerGrid,base:sstrFloor,roof:t.peak,top:t.top,
    levels:1,label:[.905,(t.a+t.b)/2],outline:trailerOutline(t),
  } satisfies Survey])),
  [pippinId]:{
    axis:pippinGrid,base:pippinFloor,roof:24.081,top:24.25,levels:1,
    outline:pippinOutline,groundWalls:[pippinWalls],label:[1,1],
  },
  ...Object.fromEntries(middle.middleHalls.map(h=>[h.id,{
    axis:axis(h.x,h.z,h.angle),base:middle.hallBase(h),roof:middle.hallRoof(h),top:middle.middleCrown(h),levels:h===middle.southCape?1:2,
    outline:middle.hallOutline(h),groundWalls:middle.hallWalls(h),label:h===middle.southCape?[-19.3,-9.75]:[0,0],
  } satisfies Survey])),
  ...Object.fromEntries(kuciSites.map(t=>[t.id,{
    axis:pivot(kuciGrid,t.u,t.v,t.turn),base:t.base,roof:t.roof,top:t.top,levels:1,
    outline:t.outline,groundWalls:t.walls,
  }])),
}

export const outlineAt=(a:Axis,p:XY[])=>p.flatMap(([u,v])=>plan(a,u,v))

// The directory, aerial map, terrain, collision envelopes and generated
// geometry must agree. Preserve the unadjusted source data on disk.
export function registerBuilding(b:Building) {
  // Multiple independently surveyed wings can share the campus number.
  const s=surveys[b.id]??surveys[b.c]
  if(!s)return
  const hall=middle.middleById.get(b.id)
  if(hall){b.c=hall.code;b.style='residence'}
  ;[b.x,b.z]=plan(s.axis,...(s.label??[0,0]))
  b.p=outlineAt(s.axis,s.outline)
  if(s.holes)b.holes=s.holes.map(p=>outlineAt(s.axis,p))
  b.base=s.base
  b.h=s.roof-s.base
  b.levels=s.levels
  delete b.rooftop
  return s
}
