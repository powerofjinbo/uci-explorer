import {type GradeField,divisions,type Ground} from './studentGradeField'
import {elevation,through} from './studentDockGrade'
import {cafeBound,hillFloor,hillThreshold} from './studentMainPlan'
import type {XY} from './surveySites'

// The lower seat wall wraps a cut-out in the café slab. Its short
// return meets the long planter under the final bay of the trellis.
export const turnIn=65.967,turnV=53.568,bedJoin=57.425
export const bedX=67.336,bedEnd=64.573-(bedX-63.342)*.732
const elbow:XY[]=[
  [hillThreshold,69.401],[52.396,68.729],[52.624,68.526],[turnV,68.526],
]
const kerb:XY[]=[
  [hillThreshold,73.013],[53.641,72.871],[55.943,72.694],[56.494,72.547],
  [57.136,72.213],[57.774,71.694],[58.254,71.043],[58.789,70.074],
  [59.605,68.703],[60.331,67.994],[bedEnd,bedX+.17],
]
export const rimLine=(z:number)=>through(kerb,z)
export const seatLine=(z:number)=>through(elbow,z)
export const turnWall:XY[]=[...elbow.map(([v,x]):XY=>[x+.016,v]),
  [turnIn,turnV],[turnIn,55.264],[turnIn,bedJoin]]
export const farLane=(z:number)=>81.091-(z-40.498)*.191
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))

// x and z are metres in the bookstore grid. The bend at z=56.62 is
// also the crest of the walk, which falls in both directions.
const apron={
  x:[67.316,68,69,70,71,72,73,74,75,76,77,78,79],
  z:[52.436,53.5,55.1,56.62,57.79,59.24,60.39,bedEnd],
  h:[
    [.87,.91,.98,1.04,1.13,1.21,1.33,1.34,1.34,1.38,1.41,1.46,1.58],
    [.88,.92,.98,1.06,1.16,1.25,1.42,1.39,1.42,1.46,1.52,1.59,1.68],
    [.92,.95,.99,1.09,1.17,1.27,1.43,1.41,1.42,1.47,1.56,1.687,1.78],
    [.92,.95,.99,1.08,1.17,1.27,1.39,1.35,1.409,1.46,1.55,1.68,1.74],
    [.92,.95,.99,1.08,1.18,1.34,1.29,1.32,1.391,1.465,1.55,1.62,1.72],
    [.9,.947,1.055,1.102,1.132,1.171,1.237,1.285,1.39,1.45,1.53,1.59,1.66],
    [.884,.931,.976,1.025,1.081,1.12,1.201,1.287,1.36,1.411,1.53,1.59,1.65],
    [.858,.884,.928,1.003,1.044,1.105,1.156,1.254,1.32,1.438,1.51,1.58,1.64],
  ],
}
export const apronY=(x:number,z:number)=>elevation(apron,x,z)
export function lemonSoil(x:number,z:number){
  return mix(.127,.325+(x-51.465)*.0334,(z-bedJoin)/(2.423+.008*(x-51.465)))
}

const loam={
  x:[turnIn,bedX,68.427,69.601,70.781,72.126,73],
  z:[turnV,54.573,55.598,56.556,bedJoin,58.522,59.711,bedEnd],
  h:[
    [-.113,-.087,-.061,-.03,.346,.51,.618],
    [-.087,-.033,.021,.176,.449,.612,.694],
    [.018,.108,.243,.367,.53,.643,.767],
    [.029,.205,.372,.518,.643,.812,.917],
    [.013,.127,.526,.688,.773,.916,.978],
    [.56,.433,.735,.858,.933,1.027,1.09],
    [.75,.783,.931,.972,1.04,1.093,1.218],
    [.767,.855,.933,.985,1.055,1.138,1.22],
  ],
}
export const cornerFinish=(x:number,z:number)=>
  z>=bedJoin&&x<bedX+.819?mix(lemonSoil(bedX,z),elevation(loam,x,z),(x-bedX)/.819):elevation(loam,x,z)
export const turnHeight=(x:number,z:number)=>mix(.149,.212,(z-turnV)/(bedJoin-turnV))-.004*Math.max(0,x-turnIn)

export const cornerStations=divisions(hillThreshold,bedEnd,.513,[...kerb.map(a=>a[0]),...elbow.map(a=>a[0]),
    ...apron.z,...loam.z,turnV,bedJoin])

export function cornerGrade(g:GradeField,entry:Ground,soil:Ground,road:Ground,curb:Ground){
  const start=hillThreshold,stations=cornerStations
  const arc=(a:number,b:number)=>[a,...stations.filter(v=>v>a&&v<b),b]
  const paving=(x:number,z:number)=>mix(entry(x,start),hillFloor,(z-start)/(turnV-start))
  g.run(arc(start,turnV),()=>cafeBound,seatLine,paving,'red',true,.461)
  const edge=(z:number)=>rimLine(z)-.17
  const grade=(x:number,z:number)=>mix(road(x,start),apronY(x,z),(z-start)/.402)
  const kerbY=(x:number,z:number)=>mix(curb(x,start),grade(x,z)+.043,(z-start)/.677)
  const bank=(x:number,z:number)=>{
    // Keep the mitred outside edge close to the sidewalk. Under the
    // clipped hedge the grade is hidden from the aerial survey.
    const fill=mix(cornerFinish(x,z),kerbY(x,z)-.061,(x-edge(z)+.733)/.733)
    return mix(soil(x,start),fill,(z-start)/.934)
  }
  const bed=(a:number,b:number,left:(z:number)=>number)=>{
    const sample=arc(a,b)
    const split=(f:number)=>(z:number)=>mix(left(z),edge(z),f)
    for(const [f,j] of [[0,.22],[.22,.457],[.457,.69],[.69,.866],[.866,1]])
      g.run(sample,split(f),split(j),bank,'earth',true)
    if(a===start)g.skirt(sample.map(v=>[left(v),v]),bank,1.036,'earth')
  }
  bed(start,turnV,seatLine)
  // The inner edge changes at both right angles. The shared ribbon
  // retains exactly the same vertices on each side of the two joins.
  const fold=(z:number)=>mix(seatLine(turnV),bedX,(z-turnV)/(bedJoin-turnV))
  bed(turnV,bedJoin,fold)
  const fill=arc(turnV,bedJoin)
  for(let j=0;j<4;j++)
    g.run(fill,z=>mix(turnIn,fold(z),j/4),z=>mix(turnIn,fold(z),(j+1)/4),bank,'earth',true)
  g.skirt(fill.map(v=>[turnIn,v]),bank,.967,'earth')
  bed(bedJoin,bedEnd,()=>bedX)
  g.run(stations,edge,rimLine,kerbY,'curb',true,.611)
  // Keep the two halves of the street, splitting the inside lane
  // again as it fans out across the plaza at the end of the curve.
  const split=(f:number)=>(z:number)=>mix(rimLine(z),farLane(z),f)
  for(let i=0;i<8;i++)g.run(stations,split(i/8),split((i+1)/8),grade,'road',true)
  g.skirt(stations.map(v=>[farLane(v),v]),grade,.331,'road')
}

export function cornerCut(x:number,z:number,raw:number){
  if(z<hillThreshold-.132||z>bedEnd+.932||x<64.933||x>farLane(z)+1.073)return raw
  if(z<=bedJoin+1.141&&x<69.558)return Math.min(raw,hillFloor-.267)
  if(x<bedX-.997)return raw
  if(x<rimLine(z)+.847)return Math.min(raw,cornerFinish(x,z)-.513,apronY(x,z)-.342)
  return Math.min(raw,apronY(x,z)-.236)
}
