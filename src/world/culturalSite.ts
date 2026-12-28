import {bankEnd,bankLevel,reconcileLane} from './culturalBank'
import type {Path,Tree} from './campus'
import {
  entryAngle,entryOrigin,entryFloor,entranceFace,exitFace,entryReturn,entryPoint,toEntrance,
  westWall,crossWall,lowFloor,studioZ,rearZ,
} from './culturalPlan'
import {cultureGrid,metric,pivot,plan,type XY} from './surveySites'

export const porchGrid=pivot(cultureGrid,...entryOrigin,entryAngle)
export const [,porchZ]=toEntrance(...entryReturn)
export const patioX=-3.617
export const signX=-8.281,signZ=-10.424,signW=2.203,signTop=2.669
export const lowerPatio=.302
export const pathEdge=-7.921,inner=-6.89,lawnEdge=-5.484
export const crosswalk=[-13.691,-11.775] as const
export const pathStart=-16.794
export const patioEnd=entranceFace+.036,patioKnee=3.437
export const terraceZ=(x:number)=>3.141+(porchZ-.107-3.141)*Math.min(1,(x-patioX)/(1.562-patioX))
export function patioY(x:number){
  return entryFloor-.0132*Math.max(0,patioKnee-x)-.053*Math.max(0,patioX-x)
}
// Clip the small return against both edges of the diagonal porch. A
// change in grade near the sill needs an extra vertex on each boundary.
const from=studioZ-.413,to=studioZ+.204,edge=terraceZ(patioEnd)
const fixedU=(u:number,z:number):XY=>entryPoint(u,(z-entryOrigin[1]-Math.sin(entryAngle)*u)/Math.cos(entryAngle))
const join=entryPoint((to-entryOrigin[1]-Math.cos(entryAngle)*edge)/Math.sin(entryAngle),edge)
export const sideLanding:XY[][]=[
  [join,entryPoint(patioKnee,edge),fixedU(patioKnee,to)],
  [fixedU(patioEnd,from),[17.622,from],[17.622,to],fixedU(patioKnee,to),
    entryPoint(patioKnee,edge),entryPoint(patioEnd,edge)],
]
export const landingY=(x:number,z:number)=>patioY(toEntrance(x,z)[0])
export const rearSeam=rearZ-.146,rearEnd=20.039,rearRight=35.329
export const alongCourt=(v:number)=>lowerPatio+(v-crossWall)*.0008
export const rearGrade=(v:number)=>alongCourt(rearSeam)+(.27-alongCourt(rearSeam))*(v-rearSeam)/(rearEnd-rearSeam)
// The upper branch comes in from Ring Road near the name monument.
// Its last joint coincides exactly with the crossfall at the patio.
export function approachY(u:number,v:number){
  return patioY(u)-.0257*Math.max(0,-5.512-v)
}
export function approachSurface(u:number,v:number,tol=0){
  if(v>=pathStart-tol&&v<=-5.512+tol&&u>=pathEdge-tol&&u<=lawnEdge+tol)return approachY(u,v)
  if(v>=-5.512-tol&&v<=-2.44+tol&&u>=pathEdge-tol&&u<=inner+tol)return approachY(u,v)
  if(v>=crosswalk[0]-tol&&v<=crosswalk[1]+tol&&u>=-11.364-tol&&u<=pathEdge+tol)return approachY(u,v)
}
export function porchTrees(trees:Tree[]){
  // The old ellipse joined two crowns over the projecting wall. Returns
  // on the porch side of the first tree span 7.9 m across its long axis.
  const crown=trees.find(([x,z])=>Math.abs(x-81.11)<.017&&Math.abs(z+233.41)<.017)
  if(crown){
    crown[4]=7.96
    crown[5]=6.393
    crown[6]=porchGrid.angle-.218
  }
  // The smaller crown over the approach has its own stem in the narrow
  // strip of soil beyond the sign. Fit it separately from the taller
  // tree on the slope (444 and 762 upper returns respectively).
  const west=trees.find(([x,z])=>Math.abs(x-66.92)<.017&&Math.abs(z+233.53)<.017)
  if(west){
    west[2]=7.188
    west[4]=9.729
    west[5]=6.485
    west[6]=2.001
    west[9]=1617760570
    west[10]=1803715726
    west[11]=3679753619
  }
  const [x,z]=plan(porchGrid,-8.583,-5.771)
  if(!trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<.9))
    trees.push([x,z,5.54,'oak',5.79,5.095,1.88,1,14,1349063070,3562913438,3350835133])
}
export const courtEdge=(z:number)=>z<=crossWall
  ?15.965+.0721*(z-bankEnd):16.318+.12*(z-crossWall)

// The current map centreline crosses the name monument. Preserve both
// network endpoints, steering the walk along the uphill side of the sign.
export function reconcilePorch(paths:Path[]){
  reconcileLane(paths)
  const a=paths.find(({k,p})=>k==='walk'&&p.length===12&&p[0]===77.51&&p[1]===-245.18&&p[10]===75.8&&p[11]===-221.56)
  if(!a)return
  const mid:XY[]=[[-7.543,-16.661],[-6.893,-13.451],[-6.729,-11.983],[-6.758,-8.667],
    [-6.946,-5.25],[-6.884,-3.348],[-6.397,-.67],[-5.621,.276],[-4.727,.991]]
  a.p=[...a.p.slice(0,2),...mid.flatMap(p=>plan(porchGrid,...p)),...a.p.slice(-2)]
}

// The opposite end of the room opens onto a second level recess.
// Three low strips bound its walk. Keep the centre clear to the footpath.
export const eastPad={start:exitFace-.042,end:22.185,front:-7.94,back:-.082}
export const eastPadY=(u:number)=>entryFloor-.0107*(u-exitFace)
export function eastPadLevel(u:number,v:number,tol=0){
  if(u<eastPad.start-tol||u>eastPad.end+tol)return
  if(v>=eastPad.front-tol&&v<=eastPad.back+tol)return eastPadY(u)
}

export function portalSurface(u:number,v:number,tol=0){
  if(u>15)return eastPadLevel(u,v,tol)
  if(u>=patioX-tol&&u<=patioEnd+tol&&v>=-7.956-tol&&v<=terraceZ(u)+tol)
    return patioY(u)
  if(u>=-6.89-tol&&u<=patioX+tol&&v>=-5.512-tol&&v<=-2.44+tol)return patioY(u)
}
export function terraceSurface(u:number,v:number,tol=0){
  if(v>bankEnd-tol&&v<rearSeam+tol&&u>courtEdge(v)-tol&&u<westWall(v)+.081+tol)return alongCourt(v)
  if(v>=rearSeam-tol&&v<rearEnd+tol&&u>=courtEdge(rearSeam)-tol&&u<=rearRight+tol)
    return rearGrade(v)
  if(v<to+tol&&v>from-tol&&u>=15.081-tol&&u<=17.622+tol)return landingY(u,v)
  if(v>crossWall&&v<rearSeam&&u>22&&u<34.8)return lowFloor
}

function localLevel(x:number,z:number,tol:number){
  if(x<53||x>108||z< -248||z> -171)return
  const [u,v]=metric(porchGrid,x,z)
  const [a,b]=metric(cultureGrid,x,z)
  return portalSurface(u,v,tol)??approachSurface(u,v,tol)??terraceSurface(a,b,tol)??bankLevel(a,b,tol)
}
export function culturalLevel(x:number,z:number){
  return localLevel(x,z,0)
}
export function culturalSubstrate(x:number,z:number,raw:number){
  if(x<53||x>108||z< -248||z> -171)return raw
  const [u,v]=metric(cultureGrid,x,z)
  // Cut the substrate under the sloping turf. In the last metre,
  // the lower sill must still be visible at the bottom of the slope.
  if(v>=bankEnd-1.42&&v<2.384&&u>courtEdge(v)-1.17&&u<westWall(v)+1.62)
    return Math.min(raw,alongCourt(v)-.12)
  const bank=bankLevel(u,v,1.109)
  if(bank!==undefined){
    const toe=bankLevel(u-.61,v,1.109)
    return Math.min(raw,Math.min(bank,toe??bank)-.169)
  }
  const h=localLevel(x,z,.713)
  return h===undefined?raw:Math.min(raw,h-.131)
}
