import {divisions,type Ground} from './studentGradeField'
import {profile,type CourtGrade} from './highBayGrade'
import {triangulate,stations} from './bonneyGrade'
import type {XY} from './surveySites'
import {arch,left,right,rear,terraceY,courtWest,courtEast,west,towers,stairSize,
  southEast} from './engineeringGatewayPlan'
import {mainLip,porchAngle,roadEdge,south,upperWalk,vestibuleStart,vestibuleEnd,vestibuleBack,
  porch,porchLow,porchHigh,porchRamp,stairOne,stairTwo,rampStart,rampEnd,rampEdge,rampOuter} from './engineeringGatewayLevels'
import {westLimit} from './engineeringGatewayForecourt'

export const patioLeft=-86.105,patioRight=-75.4
export const palmEnd:XY=[patioRight,62.84-1.357/Math.cos(porchAngle)]
export const porchWall:XY[]=[porch(6.15,rampOuter),porch(rampStart,rampOuter),porch(rampEnd,rampOuter),
  [-58.245,77.877],[-54.48,77.877],[-54.48,southEast]]
export const southPalmBed:XY[]=[[patioRight,vestibuleBack],[courtEast,vestibuleBack],[courtEast,64.206],
  porch(stairOne[1],-1.357),porch(stairOne[0],-1.357),palmEnd]
export const southSlope:Ground=(u,v)=>south(Math.max(u,patioLeft),v)+.019*Math.max(0,patioLeft-u)
const roadside=profile([[-129.35,16.965],[-124,16.802],[-117,16.591],[-111.2,16.264],
  [-106,16.064],[-100,15.943],[-96,15.768],[-91,15.638],[patioLeft,15.414]])
export const nearRoad:Ground=(u,v)=>roadside(u)+.04*(roadEdge(u)-v)
export const palmBed:Ground=(u,v)=>{
  const edge=profile([[vestibuleBack,16.496],[47.964,16.043],[54.601,15.876],
    [58.151,15.849],[61.769,16.011],[64.206,16.494]])
  const high=profile([[vestibuleBack,16.576],[48.131,16.296],[57.751,16.351],[64.206,16.573]])
  return edge(v)+(high(v)-edge(v))*(u-patioRight)/(courtEast-patioRight)
}
function patio(field:CourtGrade){
  const back=vestibuleBack
  field.pad([left,arch,right],[mainLip,rear],()=>terraceY,'walk')
  field.pad(divisions(courtWest,vestibuleStart,2.866,[left,patioLeft,arch]),[rear,41.136,back],southSlope,'walk')
  field.pad([vestibuleEnd,-70.315,courtEast],[rear,41.136,back],upperWalk,'walk',.861)
  field.pad([vestibuleStart,patioRight],[back,roadEdge(vestibuleStart),roadEdge(patioRight)],south,'walk',.317)
  const xs=divisions(patioLeft,vestibuleStart,2.755,[arch])
  field.pad(xs,[back,53.47,60.22,63.31],south,'walk')
  field.run(xs,()=>63.31,roadEdge,south,'walk',false,.382)

  field.pad([patioRight,-71.93,-68.274,courtEast],[back,47.964,54.601,58.151,palmEnd[1]],palmBed,'earth',1.074)
  field.slab([[patioRight,palmEnd[1]],[courtEast,palmEnd[1]],[courtEast,64.206],
    porch(stairOne[1],-1.357),porch(stairOne[0],-1.357)],palmBed,'earth',1.18)
}

function westGround(field:CourtGrade){
  const sw=towers[2],z=sw.z+stairSize
  const y:Ground=(x,v)=>15.977+Math.max(0,(v-34.705)*.138)+.266*Math.max(0,west+.45-x)
  field.pad([westLimit,west,sw.x],[sw.z,z],y,'walk')
  field.pad([westLimit,sw.x,sw.x+stairSize],[z,35.419],y,'walk')
  const edge:Ground=(x,v)=>16.04+.038*Math.max(0,-105-x)+.0115*(v-37.91)
  field.pad(divisions(westLimit,courtWest,3.217),[35.419,rear],edge,'earth',.72)
  const start=-129.35+(vestibuleBack+2.398-42.49)*7.95/(46.201-42.49)
  const walk=(v:number)=>roadEdge(v)-2.398
  const lawn:Ground=(x,v)=>{
    const t=Math.max(0,Math.min(1,(v-vestibuleBack)/(walk(x)-vestibuleBack)))
    const y=profile([[start,16.861],[-112,16.466],[-106,15.898],[-101,15.805],
      [-94,15.841],[patioLeft,15.831]])(x)
    if(v<vestibuleBack)return .94*y+.06*edge(x,v)
    const swale=.347*Math.sin(t*Math.PI)*Math.max(0,Math.min(1,(x+113)/10))
    return y+t*(nearRoad(x,walk(x))-y)-swale
  }
  const cuts=[start,courtWest,-121.4,-111.3,-101.75,-95.27,-88.422]
  const first=divisions(westLimit,courtWest,2.831,cuts)
  field.run(first,()=>rear,x=>Math.min(walk(x),vestibuleBack),lawn,'earth',false,.623)
  const xs=divisions(start,patioLeft,2.486,cuts)
  field.run(xs,()=>vestibuleBack,walk,lawn,'earth',false,.769)
  field.run(divisions(westLimit,patioLeft,2.555,cuts),walk,roadEdge,nearRoad,'walk',false,.673)
}

function himac(field:CourtGrade){
  const [a,b]=stairOne,[c,d]=stairTwo,f=1.357,back=-2.066
  const sw=towers[3]
  const add=(outline:XY[],h:Ground,finish:'walk'|'earth',depth:number)=>{
    const edge=stations(outline)
    triangulate(field,edge,[],h,finish)
    field.skirt([...edge,edge[0]],h,depth)
  }
  const corner:XY=[patioRight,2*62.84-palmEnd[1]]
  add([palmEnd,porch(a,-f),porch(a,f),corner],south,'walk',.311)
  const rim:XY=[-65.803,sw.z],head:XY=[-64.382,sw.z]
  add([porch(b,-f),[courtEast,sw.z],rim,porch(c,back),porch(c,rampEdge),
    porch(rampStart,rampEdge),porch(rampStart,rampOuter),porch(6.15,rampOuter),
    porch(5.213,2.502),porch(b,f)],porchLow,'walk',1.561)
  add([rim,head,porch(d,back),porch(c,back)],(u,v)=>16.87-.011*(v-67)+.17*(u+65),'earth',.648)
  add([porch(d,back),head,[sw.x,sw.z],[sw.x,sw.z+stairSize],
    [sw.x+stairSize,sw.z+stairSize],[sw.x+stairSize,southEast],
    ...porchWall.slice(2).reverse(),porch(rampEnd,rampEdge),porch(d,rampEdge)],
    porchHigh,'walk',2.811)
  add([porch(rampStart,rampEdge),porch(rampEnd,rampEdge),porch(rampEnd,rampOuter),
    porch(rampStart,rampOuter)],porchRamp,'walk',1.721)
  const verge=[corner,porch(a,f),porch(b,f),porch(5.213,2.502),...porchWall.slice(0,4),
    [-58.245,79.468] as XY,[-69.85,72.427] as XY,[patioRight,69.368] as XY]
  add(verge,(x,z)=>15.283-.028*(z-69.8)-.009*(x+68),'earth',.774)
}

export function gatewayApron(field:CourtGrade){
  patio(field)
  himac(field)
  westGround(field)
}
