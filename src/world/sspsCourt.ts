import {CourtGrade,courtSurface} from './highBayGrade'
import type {XYZ} from './mesh'
import {pivot,sspsGrid,type XY} from './surveySites'
import {
  e,east,firstStep,flightX,footY,footZ,gateLeft,gateRight,gateZ,lastStep,left,level,mix,mouth,right,roadY,spanX,spanY,
  stairBase,steps,street,streetStep,w,west,
} from './sspsPlan'

// Two bridges over the same walk. Only the path below them cuts into the
// terrain. Keep the elevated road separate all the way to the curb return.
export const upper=new CourtGrade(),lower=new CourtGrade()
export const roadV=[mouth,35.5,39.42,40.98,42.56,43.92,44.65,45.25,46.15]
const flare=[0,0,0,.21,.88,2.16,3.4,5.19,5.34]
function returnEdge(v:number){
  const i=roadV.indexOf(v)
  return flare[i]
}
export const driver=(v:number)=>left-returnEdge(v),passenger=(v:number)=>right+returnEdge(v)
upper.run(roadV,driver,passenger,(_,v)=>roadY(v),'stone',true,.258)
export const spanHalf=1.242
// The narrow bridge skews across the path. Its two bearings have
// different x coordinates at the north and south abutments.
export const bearings=[
  {a:left,b:right,north:left,drive:true},
  {a:spanX(39.43)-spanHalf,b:spanX(39.43)+spanHalf,north:spanX(34)-spanHalf,drive:false},
]
export const supports=[[34.28,34.616],[39.336,39.74]]
const spanLo=(v:number)=>spanX(v)-spanHalf,spanHi=(v:number)=>spanX(v)+spanHalf
// The bridge meets the angled guard wall, not a nominal rectangular bay.
export const lip=(u:number)=>(w.south+Math.sin(w.turn)*u)/Math.cos(w.turn)
export const spanTail=43.88
const approach=(a:number):XYZ=>{
  const u=spanX(mouth)+a,v=lip(u)
  return [u,spanY(v),v]
}
const toe=(a:number):XYZ=>[spanX(mouth)+a,spanY(mouth),mouth]
upper.patch(approach(-spanHalf),toe(-spanHalf),toe(spanHalf),approach(spanHalf),'walk')
upper.run([mouth,38,spanTail],spanLo,spanHi,(_,v)=>spanY(v),'walk',true,.238)
export const spanEdge=spanHi(spanTail)
export const landing=(u:number)=>street+(spanY(spanTail)-street)*mix(u,flightX,spanLo(spanTail))
upper.pad([flightX-1.06,flightX,spanLo(spanTail),spanEdge],[spanTail,45.52],landing,'walk',.32)
upper.pad([flightX-1.06,flightX+1.06],[lastStep,spanTail],()=>street,'walk',.38)

lower.run([-25.5,flightX,-18,-13,-3.4,5.6,8.04],u=>footZ(u)-1.06,u=>footZ(u)+1.06,footY,'walk',false,.73)
const gate=(u:number):XYZ=>[u,level[1],gateZ(u)]
const corner=(u:number):XYZ=>[u,footY(u),footZ(u)-1.06]
lower.patch(gate(gateLeft),corner(gateLeft),corner(gateRight),gate(gateRight),'walk')
lower.side(gate(gateLeft),corner(gateLeft),3.72)
lower.side(gate(gateRight),corner(gateRight),3.72)
// MPAA's existing entrance ramp has its own grid. Join its two surveyed
// corners rather than extending a straight stroke across the retaining wall.
lower.patch(corner(8.04),[8.04,footY(8.04),footZ(8.04)+1.06],
  [8.377,4.427,37.281],[8.181,4.399,35.146],'walk')
lower.pad([flightX-1.06,flightX+1.06],[38.32,firstStep],()=>stairBase,'walk',.7)
for(let i=0;i<steps;i++){
  const l=(lastStep-firstStep)/steps,v=firstStep+i*l
  lower.pad([flightX-1.06,flightX+1.06],[v,v+l],()=>streetStep(v+l*.5),'step',0)
}
const low=courtSurface(lower,sspsGrid,47)
// Clip the substrate at the abutment only. A cut at the far end of the
// span would leave the upper surface draped over an empty trench.
const abutment=new CourtGrade()
for(const {a,b,c,finish} of upper.faces)if(Math.max(a[2],b[2],c[2])>39.52)abutment.patch(a,b,c,c,finish)
const lipCut=courtSurface(abutment,sspsGrid,55)
export const underPereira=(x:number,z:number,raw:number)=>lipCut.under(x,z,low.under(x,z,raw))

// Stanford splits around the planted median, then turns east beneath
// the booth. Surveyed cross sections keep the far curb below the entry.
export const apron=new CourtGrade()
export const lanes=[
  [[-91.15,-17.98,-.37],[-83.55,-17.98,.12],[-79.67,-17.98,.12],[-73.29,-17.98,.18]],
  [[-91.57,-12.05,.088],[-83.86,-12.05,.41],[-80.38,-12.05,.637],[-73.61,-12.05,.8]],
  [[-91.82,-8.43,.362],[-83.69,-8.43,.675],[-81.56,-8.43,.844],[-73.61,-8.43,1.004]],
  [[-91.69,-5.19,.533],[-83.55,-6.41,.759],[-81.48,-6.8,.894],[-73.07,-6.81,1.052]],
  [[-91.19,-1.97,.637],[-82.7,-3.46,.813],[-80.63,-4.12,.928],[-72.8,-6.57,1.05]],
  [[-90.05,1.96,.745],[-81.11,-1.13,.843],[-79.28,-2.12,.977],[-72.13,-6.64,1.065]],
  [[-88.29,5.25,.81],[-78.96,.54,.921],[-78.13,.92,.927],[-71.39,-6.65,1.082]],
  [[-85.28,8.64,.865],[-77.38,1.01,.97],[-76.76,1.32,.985],[-70.85,-6.65,1.099]],
  [[-81.89,11.39,.927],[-75.42,1.37,1.012],[-74.97,1.59,1.02],[-70.31,-6.65,1.113]],
  [[-78.31,13.34,.987],[-73.87,1.71,1.039],[-73.28,1.84,1.044],[-69.92,-6.65,1.142]],
  [[-74.27,14.85,1.045],[-71.54,1.98,1.08],[-71.08,2.06,1.1],[-69.66,-6.65,1.151]],
  [[west,15.66,level[0]],[west,2.2,level[0]],[west,2.22,level[0]],[west,-6.65,level[0]]],
]
export function station(i:number,j:number,offset=0):XYZ{
  const [u,v,y]=lanes[i][j]
  return [u,y+offset,v]
}
for(let i=1;i<lanes.length;i++){
  for(let j=0;j<3;j++){
    const rise=j===1&&i<4?.127:0
    const a=station(i-1,j,rise),b=station(i,j,rise),c=station(i,j+1,rise),d=station(i-1,j+1,rise)
    apron.patch(a,b,c,d,rise?'earth':'road')
    if(!j||rise)apron.side(a,b,rise||.48)
    if(j===2||rise)apron.side(c,d,rise||.54)
    if(rise&&i===3)apron.side(b,c,rise)
  }
}
// A sidewalk off the accessible spaces reaches the first west half landing.
export const westWalk=new CourtGrade()
export const westHalf=(level[0]+level[1])*.5,eastHalf=(level[1]+level[2])*.5
export const westLip=(u:number)=>3.132+(westHalf-3.132)*mix(u,-76.9,-70.56)
westWalk.pad([-77.7,-76.9,-70.56,-68.27],[24.82,26.53],westLip,'walk',.22)
westWalk.pad([-70.56,-68.27],[26.53,29.93],westLip,'walk',.22)
const wGrid=pivot(sspsGrid,0,0,w.turn)
const driveway=courtSurface(apron,wGrid,100),sidewalk=courtSurface(westWalk,wGrid,83)
export const underStanford=(x:number,z:number,raw:number)=>sidewalk.under(x,z,driveway.under(x,z,raw))

// MPAA's east walk is lower than the second half landing.
export const eastWalk=new CourtGrade()
export const eastLanding=73.42,eastEnd=75.34,eastSteps=6
export const eastStep=(u:number)=>eastHalf-(eastHalf-5.176)*Math.floor(mix(u,eastLanding,eastEnd)*eastSteps)/eastSteps
export const eastLip:XY=[24.12,26.54]
eastWalk.pad([east,eastLanding],eastLip,()=>eastHalf,'walk',.42)
for(let i=0;i<eastSteps;i++){
  const l=(eastEnd-eastLanding)/eastSteps,u=eastLanding+i*l
  eastWalk.pad([u,u+l],eastLip,()=>eastStep(u+l*.5),'step',0)
}
// The curb projects slightly beyond the mapped walk into the edge of
// the parking apron, which falls toward the north-east.
eastWalk.pad([eastEnd,eastEnd+.79],eastLip,(u,v)=>5.256+.046*(v-25.33)-.071*(u-eastEnd),'walk',.22)
export const underEast=courtSurface(eastWalk,pivot(sspsGrid,0,0,e.turn),84).under
