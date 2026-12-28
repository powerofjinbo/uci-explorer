import type {XYZ} from './mesh'
import {isebGrid} from './surveySites'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {annexFace,eastExit as e,links,north,officeBase as b,slab} from './isebPlan'

// The north service walk and the colonnade share a short four-riser
// transition. The adjoining two long paving runs have different falls.
export const northLimit=-41.699
export const stairStart=b.back[1][0],stairEnd=b.back[2][0]
export const northRisers=4
export const northNose=(i:number)=>stairStart+(stairEnd-stairStart)*i/northRisers
export const northTread=(i:number)=>b.back[1][1]+(b.back[2][1]-b.back[1][1])*i/northRisers
const fall=profile(b.back.map(([x,h])=>[x,h]))
export function northPassage(u:number) {
  if(u>stairStart&&u<stairEnd)return northTread(Math.ceil((u-stairStart)*northRisers/(stairEnd-stairStart)))
  return fall(u)
}
export const eastApron=(u:number)=>slab-.063*Math.max(0,u-e.lower)
export const officeEast=30.834
export const eastLanding=(v:number)=>13.087+1.277*Math.max(0,Math.min(1,(v+29.346)/7.973))

// Outer lip of the service drive. The short straight at the bend and
// the diagonal curb south of it are visible in both ortho passes.
export const driveEdge=(v:number)=>Math.max(31.583,30.951+.35851*(v+35.505))
export const driveY=profile([[northLimit,13.018],[-38.631,13.063],[-35.789,13.042],
  [-32.479,13.063],[-30.841,13.065],[-29.346,13.081],[-27.174,13.149],
  [-25.637,13.253],[-23.478,13.349],[-21.373,13.443],[-19.8,13.584],
  [b.east,13.674],[e.north,13.761],[-15.061,13.854],[e.south,13.889],[north,14.028]])
export const apron=new CourtGrade()
// A second field describes the actual ground-level architectural slabs.
// They are rendered with the building in both LODs, so only the earth
// undercut uses these faces.
const covered=new CourtGrade()
const inner=b.back[0][0]
for(let i=1;i<b.back.length;i++){
  const [a]=b.back[i-1],[end]=b.back[i]
  if(i!==2){
    covered.pad([a,end],[b.backZ,b.rear],northPassage,'walk',0)
    apron.pad([a,end],[northLimit,b.backZ],northPassage,'walk',0)
    apron.skirt([[a,northLimit],[end,northLimit]],northPassage,.426)
    if(i===1)apron.skirt([[end,northLimit],[end,b.backZ]],northPassage,.426)
    continue
  }
  for(let j=0;j<northRisers;j++){
    const x=[northNose(j),northNose(j+1)],h=()=>northTread(j+1)
    covered.pad(x,[b.backZ,b.rear],h,'walk',0)
    apron.pad(x,[northLimit,b.backZ],h,'step',0)
  }
}
covered.pad([inner,b.left],[b.rear,b.turn],()=>14.354,'walk',0)
covered.pad([b.right,officeEast],[b.rear,-29.346,-21.373,b.east],(_,v)=>eastLanding(v),'walk',0)
covered.pad([links[3],e.lower,e.end],[e.north,e.south],eastApron,'walk',0)

// The two specimen trees sit above the grade of the service drive.
// Model the intervening planted bank, including its turn to meet the
// upper landing at the south end of the office wing.
const bank=profile([[northLimit,13.051],[-35.789,13.061],[-32.479,13.113],
  [-30.841,13.351],[-29.346,13.392],[-27.174,13.516],[-25.637,13.696],
  [-23.478,14.097],[-21.373,14.251],[-19.8,14.261],[b.east,eastApron(e.end)]])
const cuts=[northLimit,-38.631,b.backZ,-32.479,-30.841,-29.346,-27.174,-25.637,-23.478,-21.373,-19.8,b.east]
const ridge=(v:number)=>v===b.east?e.end:officeEast+.64*(driveEdge(v)-officeEast)
const p=(u:number,h:number,v:number):XYZ=>[u,h,v]
const outer=(v:number)=>p(driveEdge(v),driveY(v),v)
const crown=(v:number)=>p(ridge(v),bank(v),v)
const innerEdge=(v:number)=>p(officeEast,eastLanding(v),v)
for(let i=1;i<cuts.length;i++){
  const n=cuts[i-1],v=cuts[i],surface=n< -32.479?'walk':'earth'
  apron.patch(innerEdge(n),innerEdge(v),crown(v),crown(n),surface)
  apron.patch(crown(n),crown(v),outer(v),outer(n),surface)
  apron.side(outer(v),outer(n),.529)
}
const landing=(u:number,v:number)=>p(u,eastApron(u),v)
const southCorner=p(officeEast,14.364,b.east)
const innerEnd=p(b.right,14.364,b.east)
const join=landing(b.right,annexFace)
const shoulder=landing(e.lower,annexFace)
const corner=landing(e.end,annexFace)
// Narrow neck to the west of the short landing, then the outer walk
// skirting both flights. All edges use the same vertex at each change.
apron.patch(innerEnd,join,shoulder,southCorner,'walk')
apron.patch(southCorner,shoulder,corner,crown(b.east),'walk')
apron.patch(crown(b.east),corner,outer(annexFace),outer(b.east),'walk')
apron.pad([links[3],b.right,e.lower,e.end],[annexFace,e.north],eastApron,'walk',0)
apron.pad([e.lower,e.end],[e.outer,e.south],eastApron,'walk',0)
apron.pad([links[3],e.lower,e.end],[e.south,north],(u,v)=>
  eastApron(u)+.061*(v-e.south)/(north-e.south)*Math.max(0,(u-e.lower)/(e.end-e.lower)),'walk',0)
const station=[b.east,annexFace,e.north,e.outer,e.south,-11.086,north]
const eastEnd=(v:number)=>p(e.end,eastApron(e.end)+.061*Math.max(0,(v-e.south)/(north-e.south)),v)
for(let i=1;i<station.length;i++) {
  const z=station[i-1],v=station[i]
  if(i>1)apron.patch(eastEnd(z),eastEnd(v),outer(v),outer(z),'walk')
  apron.side(outer(v),outer(z),.556)
}
apron.side(outer(north),eastEnd(north),.536)
apron.side(eastEnd(north),landing(e.lower,north),.531)
apron.side(outer(northLimit),crown(northLimit),.563)
apron.side(crown(northLimit),innerEdge(northLimit),.563)
const apronCut=courtSurface(apron,isebGrid,59)
const coveredCut=courtSurface(covered,isebGrid,59)
export function underApron(x:number,z:number,h:number) {
  return coveredCut.under(x,z,apronCut.under(x,z,h))
}
