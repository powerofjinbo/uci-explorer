import type {CourtGrade} from './highBayGrade'
import {divisions,type Ground} from './studentGradeField'
import {east,horiba,utility,southEast} from './engineeringGatewayPlan'
import {dockEdge,dockLand,dockSeam,dockSide,dockY,seamEnd,seamLine,serviceY,sharedX} from './engineeringGatewayLevels'

export const apronEnd=-17.3,utilityBack=74.07
const fence=-17.571
export const yardGrade:Ground=(u,v)=>14.401-.0081*(u+37.253)-.0261*(v-71.502)
export const southLawn:Ground=(u,v)=>14.537-.016*(u+49.216)-.033*(v-75.93)
export function serviceCourt(field:CourtGrade){
  const vs=seamLine.filter(([v])=>v>utility.south).map(([v])=>v)
  const strip=[east,-40.787,dockSide,sharedX]
  field.pad(strip,[utility.south,...vs],serviceY,'road',.381)
  // There is a full-height dock on three sides of the depressed approach.
  // Its east edge shares the ramp section used by Engineering Lab Facility.
  const ramp=[dockSide,...dockSeam.map(([x])=>x)]
  field.pad([east,-40.787,dockSide],[42.16,45.11,49.862,dockEdge],serviceY,'road',1.496)
  field.skirt([[dockSide,42.16],[sharedX,42.16]],serviceY,1.453)
  field.pad([dockSide,sharedX],[42.16,seamEnd],dockY,'road',.226)
  field.pad(ramp,[seamEnd,44.11,47.825,51.629,dockEdge],dockY,'road',.315)
  field.pad(divisions(east,apronEnd,3.123,[dockSide]),[dockEdge,horiba.north],dockLand,'road',1.627)
  field.pad(divisions(east,fence,2.967),[horiba.south,71.301,utilityBack],yardGrade,'curb',1.94)
  field.pad(divisions(east,fence,3.552),[utilityBack,76.298],southLawn,'earth',.832)
  field.pad(divisions(-54.48,east,2.399),[southEast,76.921,78.679],southLawn,'earth',.621)
}
