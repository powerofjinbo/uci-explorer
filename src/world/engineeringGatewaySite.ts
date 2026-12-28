import {CourtGrade,courtSurface} from './highBayGrade'
import {engineeringGatewayGrid as grid,metric,type XY} from './surveySites'
import {gatewayForecourt,bank,palmY,entryEnd,bankTop,bypassLeft,bypassRight} from './engineeringGatewayForecourt'
import {serviceCourt,southLawn} from './engineeringGatewayService'
import {gatewayApron,southPalmBed,palmBed} from './engineeringGatewayApron'
import {treadSurface,flights,walkRight} from './engineeringGatewayLevels'
import {courtWest,courtEast,west} from './engineeringGatewayPlan'

export const gatewayGrades=new CourtGrade()
treadSurface(gatewayGrades,flights)
gatewayForecourt(gatewayGrades)
gatewayApron(gatewayGrades)
serviceCourt(gatewayGrades)
const {level,under}=courtSurface(gatewayGrades,grid,177)
// Round trips through the rotated survey frame can put v = -34 a few
// ulps below that bucket's lower boundary. Retry just the shared seam.
export function engineeringGatewayLevel(x:number,z:number){
  const h=level(x,z)
  if(h!==undefined||Math.abs(x-grid.x)>115||Math.abs(z-grid.z)>115)return h
  const [u,v]=metric(grid,x,z)
  if(Math.abs(v+34)<1e-9)return gatewayGrades.level(u,-34)
}
export const underEngineeringGateway=under

const stations=[-33.856,-20.456,-12.483,-4.474,5.761,11.873,18.306]
const margin=(side:(v:number)=>number)=>stations.map((v):XY=>[side(v),v])
export const engineeringGatewayBeds:{name:string,ring:XY[],height:(u:number,v:number)=>number}[]=[
  {name:'palm court',ring:[[walkRight,-25.883],[-62.675,-25.883],[-62.675,-13.748],
    [courtEast,-13.748],[courtEast,entryEnd],[walkRight,entryEnd]],height:palmY},
  {name:'west slope',ring:[[courtWest,-33.856],...margin(bypassLeft),[-102.776,18.229],
    [-102.776,-20.456],[courtWest,-20.456]],height:bankTop},
  {name:'terraced bank',ring:[...margin(bypassRight).reverse(),[bank[0][1],-33.856],
    ...bank.slice(0,-1).map(([v,x]):XY=>[x,v])],height:bankTop},
  {name:'south palms',ring:southPalmBed,height:palmBed},
  {name:'annex lawn',ring:[[-54.48,74.322],[-43.348,74.322],[-43.348,78.679],
    [-54.48,78.679]],height:southLawn},
  {name:'north bank',ring:[[west,-33.856],[-104.752,-33.856],[-104.752,-26.552],
    [-114.81,-26.552],[-114.81,-30.555],[west,-30.555]],height:(x,z)=>gatewayGrades.level(x,z)??13.92},
]
