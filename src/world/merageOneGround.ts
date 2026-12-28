import {merageOneGrid,metric} from './surveySites'
import {arcAngle,arcCentre,arcR,cafe,cafeGrade,court,drumArc,groundNorth,hallEnd,hallGrade,hallLine,mainStair,shopEnd,
  shopGrade,southWall,wingCourt,woodCore,type MeragePoint as P} from './merageOnePlan'
import {includes} from './plazaSite'

// Soil below the rooms that are seen through glass. The bare-earth survey
// runs through the building a few centimetres above their finished floors.
// Terrain posts are a metre apart, so each region also takes in one metre
// of closed rooms and of the paving outside the glass.
const reach=1.05
const drumEdge:P[]=[64,50,36,22,8,-6,-14].map(q=>{
  const a=q*Math.PI/180,r=drumArc.r-reach
  return [drumArc.centre[0]+r*Math.cos(a),drumArc.centre[1]+r*Math.sin(a)]
})
const west=mainStair.u[0]-.6-reach
const hall:P[]=[[west,groundNorth-reach],[woodCore.u[0]+reach,groundNorth-reach],[woodCore.u[0]+reach,-.1],[hallEnd+reach,-.1],
  [hallEnd+reach,hallLine(hallEnd+reach)+reach],[wingCourt-reach,hallLine(wingCourt-reach)+reach],...drumEdge]
const cafeRoom:P[]=[[hallEnd,cafe.back-reach],[cafe.u[1]+reach,cafe.back-reach],[cafe.u[1]+reach,court],[hallEnd,court]]

function inShop(u:number,v:number,margin=0){
  const [cu,cv]=arcCentre,r=Math.hypot(u-cu,v-cv),s=(arcAngle(0)-Math.atan2(v-cv,cu-u))*arcR
  return r>49.6-margin&&r<53.6+margin&&s>-margin&&s<shopEnd+margin&&v<southWall(u)+margin
}
const near=(x:number,z:number)=>x>395&&x<472&&z>-136&&z<-92

// Finished level of the ground-floor rooms, or undefined elsewhere.
export function merageOneLevel(x:number,z:number){
  if(!near(x,z))return
  const [u,v]=metric(merageOneGrid,x,z)
  if(inShop(u,v))return shopGrade
  if(u>hallEnd&&u<cafe.u[1]&&v>cafe.back&&v<cafe.v)return cafeGrade
  if(v>groundNorth&&v<hallLine(u)&&includes(hall,u,v)&&(u<woodCore.u[0]||v>woodCore.v[1]||u>woodCore.u[1]&&v>1&&u<hallEnd)
    &&Math.hypot(u-drumArc.centre[0],v-drumArc.centre[1])>drumArc.r)return hallGrade
}
// One line in underDeck applies this to the drawn terrain.
export function merageOneGround(x:number,z:number,raw:number){
  if(!near(x,z))return raw
  const [u,v]=metric(merageOneGrid,x,z)
  if(inShop(u,v,reach))return Math.min(raw,shopGrade-.08)
  if(includes(cafeRoom,u,v))return Math.min(raw,cafeGrade-.07)
  return includes(hall,u,v)?Math.min(raw,hallGrade-.15):raw
}
