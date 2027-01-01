import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {arc,athleticsDoor,bren,brenDoor,levels,office,radius,split} from './mpsPlan'
import {metric,mpsGrid,pivot,plan} from './surveySites'

export const brenGrid=pivot(mpsGrid,...arc(bren,0),-bren/radius)
export const athleticsGrid=pivot(mpsGrid,...arc(office,0),-office/radius)
export const brenApproach=new CourtGrade(),athletics=new CourtGrade(),mesaEntry=new CourtGrade()
export const mpsArrival=plan(mpsGrid,8.738,43.36)
export const mabArrival=plan(mpsGrid,-16.084,44.394)
export const mobArrival=plan(mpsGrid,82.183,-16.428)

// A short concrete link crosses a cut, rising to meet the existing Bren
// walk. Stop at its edge, without changing the arena or its entry court.
const left=[-12.97,-11.15,-9.485,-7.57,-5.446,-2.65,-.62,.08]
export const brenGrade=profile([[-12.97,-2.56],[-11.15,-2.715],[-9.485,-2.772],[-7.57,-2.86],
  [-5.446,-3.049],[-2.65,-3.299],[-.62,-3.437],[.08,levels[1]]])
export const brenNear=(u:number)=>brenDoor[0]-.058*Math.max(0,-u-8.4)
export const brenFar=(u:number)=>brenDoor[1]+.114*Math.min(9.67,Math.max(-u,0))
brenApproach.run(left,brenNear,brenFar,brenGrade,'walk',false,.221)
const through=profile([[0,levels[0]-split],[1.73,-8.518],[8.38,-8.556],[13.419,-8.618],
  [19.814,-8.682],[26.885,-8.771],[29.613,-8.725]])
export const booth={u:17.546,v:-23.544,w:3.256,d:1.72}
const end=[-.079,1.73,8.38,13.419,19.814,26.885,29.613]
export const driveway=(u:number,v:number)=>through(u)-.0063*(v+20.524)
athletics.pad(end,[athleticsDoor[0],-22.25,-18.54,-15.834],driveway,'stall')
athletics.pad(end,[-15.834,-15.607],(u,v)=>driveway(u,v)+.059,'curb')
athletics.pad(end,[-15.607,-13.778],(u,v)=>driveway(u,v)+.113,'walk')

// The sidewalk is carried by a retaining wall beside the sunken garden.
// A smoothed metre grid lowered the path here by as much as three metres.
const curve=[-46,-41,-35,-31.874,-29.896,-27.292,-24,-20,-16,-12,-8,-4,1,4.784,7.459]
export const edge=profile([[-46,56.154],[-41,57.58],[-35,58.256],[-31.874,58.375],[-29.896,58.326],
  [-27.292,58.02],[-24,58.155],[-20,57.954],[-16,57.131],[-12,56.296],[-8,55.786],
  [-4,54.97],[1,55.817],[4.784,55.754],[7.459,54.617]])
export const streetLine=profile([[-46,59.511],[-41,60.436],[-35,60.896],[-30,60.978],
  [-23,60.827],[-13,60.148],[-6,59.862],[4.784,59.44],[7.459,58.964]])
const verge=profile([[-46,-3.386],[-41,-3.488],[-35,-3.557],[-30,-3.513],[-27,-3.47],[-23,-3.454],
  [-18,-3.439],[-12,-3.333],[-6,-3.245],[0,-3.171],[7.459,-3.115]])
export const pavement=(x:number,z:number)=>verge(x)-.022*(z-edge(x))
mesaEntry.run(curve,edge,streetLine,pavement,'walk',false,.257)
mesaEntry.skirt(curve.map(x=>[x,edge(x)]),pavement,4.269,'stone')
mesaEntry.slab([[-31.874,58.375],[-29.481,55.459],[-27.292,58.02],[-29.896,58.326]],()=>levels[1],'walk',.214)

export function mesaVerge(x:number,z:number,raw:number){
  const [u,v]=metric(mpsGrid,x,z)
  if(u< -46.1||u> -6.56||v>65.814||v<edge(u)+.135)return raw
  return Math.max(raw,pavement(u,v)-.082)
}
const driveStations=[30.82,34.164,38.081,42.178,46.56,51.435,54.845,59.61]
export const mainGrade=profile([[30.82,levels[1]],[34.164,-3.49],[38.081,-3.534],[42.178,-3.611],
  [46.56,-3.51],[51.435,-3.388],[54.845,-3.302],[59.61,-3.174]])
export const crossingX=(v:number)=>10.807+.029*(v-31)
export const outerX=profile([[30.82,19.041],[42.178,19.544],[46.56,19.877],[51.435,21.03],
  [54.845,22.364],[59.61,25.624]])
export const mainRoad=(u:number,v:number)=>mainGrade(v)+.008*(u-15)
export const mainWalk=(u:number,v:number)=>mainGrade(v)+.135+.009*(u-10)
mesaEntry.run(driveStations,crossingX,outerX,mainRoad,'stall',true,.48)
mesaEntry.run(driveStations,v=>crossingX(v)-.217,crossingX,(x,z)=>mainRoad(x,z)+.085,'curb',true,.279)
mesaEntry.run(driveStations,()=>7.459,v=>crossingX(v)-.217,mainWalk,'walk',true,.61)
mesaEntry.run(driveStations,v=>outerX(v),v=>outerX(v)+.215,(x,z)=>mainRoad(x,z)+.086,'curb',true,.47)
mesaEntry.run(driveStations,v=>outerX(v)+.215,v=>outerX(v)+2.37,mainWalk,'walk',true,.58)
mesaEntry.skirt(driveStations.map(z=>[7.459,z]),mainWalk,4.27,'stone')

const link=courtSurface(brenApproach,brenGrid,23),drive=courtSurface(athletics,athleticsGrid,39)
const front=courtSurface(mesaEntry,mpsGrid,68)
export const underEntry=(x:number,z:number,h:number)=>Math.min(h,
  link.under(x,z,drive.under(x,z,front.under(x,z,Infinity)))-.105)
export function approach(x:number,z:number,previous:number|undefined,ceiling:number){
  const h=link.level(x,z)??drive.level(x,z)??front.level(x,z)
  if(h===undefined||h>ceiling||previous!==undefined&&Math.abs(h-previous)>.49)return
  return h
}
export function entryBarrier(x:number,z:number,u:number,v:number,y:number,r:number){
  if(u< -65&&u> -84&&v>8&&v<19){
    const [a,b]=metric(brenGrid,x,z)
    if(a> -9.454-r&&a<.19+r&&y> -4.1&&
      (Math.abs(b-brenNear(a))<r+.099||Math.abs(b-brenFar(a))<r+.099))return true
  }
  if(u>61&&v< -16){
    const [a,b]=metric(athleticsGrid,x,z)
    if(Math.abs(a-booth.u)<booth.w/2+r+.103&&Math.abs(b-booth.v)<booth.d/2+r+.127)return true
  }
  if(y> -4.187&&y< -2.316){
    if(u> -46&&u<7.71&&(u< -31.92||u> -27.26)&&Math.abs(v-edge(u))<r+.122)return true
    if(v>31.377&&v<54.58&&Math.abs(u-7.459)<r+.129)return true
  }
  return false
}
