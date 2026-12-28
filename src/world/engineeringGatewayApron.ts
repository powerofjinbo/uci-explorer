import {divisions,type Ground} from './studentGradeField'
import {profile,type CourtGrade} from './highBayGrade'
import {triangulate,stations} from './bonneyGrade'
import type {XY} from './surveySites'
import {arch,left,right,rear,terraceY,courtWest,courtEast,west,towers,stairSize,
  southEast} from './engineeringGatewayPlan'
import {mainLip,porchAngle,roadEdge,south,upperWalk,vestibuleStart,vestibuleEnd,vestibuleBack,
  porch,porchAt,porchLow,porchHigh,porchRamp,stairOne,stairTwo,rampStart,rampEnd,rampEdge,rampOuter} from './engineeringGatewayLevels'
import {westLimit} from './engineeringGatewayForecourt'

export const patioLeft=-86.105,patioRight=-75.4
export const palmEnd:XY=[patioRight,62.84-1.357/Math.cos(porchAngle)]
export const porchWall:XY[]=[porch(6.15,rampOuter),porch(rampStart,rampOuter),porch(rampEnd,rampOuter),
  [-58.245,77.877],[-54.48,77.877],[-54.48,southEast]]
export const southPalmBed:XY[]=[[patioRight,vestibuleBack],[courtEast,vestibuleBack],[courtEast,64.206],
  porch(stairOne[1],-1.357),porch(stairOne[0],-1.357),palmEnd]
export const southSlope:Ground=(u,v)=>south(Math.max(u,patioLeft),v)+.019*Math.max(0,patioLeft-u)
const roadside=profile([[-129.35,17.086],[-124,16.833],[-117,16.513],[-111.2,16.24],
  [-106,16.028],[-100,15.793],[-96,15.639],[-91,15.524],[patioLeft,15.393]])
export const nearRoad:Ground=(u,v)=>roadside(u)+.056*(roadEdge(u)-v)
// The planted bank rises at the lab wall and again at the upper landing.
// Keep those grade breaks off the adjacent benches and first flight.
const palmEdge=profile([[vestibuleBack,16.168],[46.208,15.91],[50.197,15.851],[54.601,15.714],
  [58.151,15.549],[61.204,15.491],[62.9,15.414]])
const palmMiddle=profile([[vestibuleBack,16.351],[46.208,16.127],[50.197,16.169],[52.681,15.897],
  [56.773,16.126],[59.831,16.114],[61.204,16.569],[64.206,16.567]])
const palmRear=profile([[vestibuleBack,16.526],[47.964,16.476],[52.681,16.588],[54.601,16.247],
  [56.773,16.367],[61.204,16.548],[64.206,16.524]])
export const palmBed:Ground=(u,v)=>{
  const edge=palmEdge(v),mid=palmMiddle(v),back=palmRear(v)
  return profile([[patioRight,edge],[-74.044,edge+.158],[-72.864,mid-.026],
    [-71.93,mid],[-68.274,back-.116],[courtEast,back]])(u)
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

  field.pad([patioRight,-74.044,-72.864,-71.93,-68.274,courtEast],
    [back,46.208,47.964,50.197,52.681,54.601,56.773,58.151,59.831,palmEnd[1]],palmBed,'earth',1.074)
  field.slab([[patioRight,palmEnd[1]],[courtEast,palmEnd[1]],[courtEast,64.206],
    porch(stairOne[1],-1.357),porch(stairOne[0],-1.357)],palmBed,'earth',1.18)
}

function westGround(field:CourtGrade){
  const sw=towers[2],z=sw.z+stairSize
  const y:Ground=(x,v)=>15.977+Math.max(0,(v-34.705)*.138)+.266*Math.max(0,west+.45-x)
  field.pad([westLimit,west,sw.x],[sw.z,z],y,'walk')
  field.pad([westLimit,sw.x,sw.x+stairSize],[z,35.419],y,'walk')
  const westReturn=profile([[westLimit,16.826],[-126.28,16.381],[-120.13,16.144],
    [-117.05,16.293],[-109.44,16.289],[courtWest,16.344]])
  const crest=profile([[westLimit,17.196],[-123.877,16.887],[-118.42,16.41],[-114.67,16.586],
    [-110.22,16.284],[-107.41,16.109],[courtWest,15.953]])
  const blend=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
  const edge:Ground=(x,v)=>blend(westReturn(x),crest(x),(v-35.419)/(rear-35.419))
  field.pad(divisions(westLimit,courtWest,3.217),[35.419,rear],edge,'earth',.724)
  const start=-129.35+(vestibuleBack+2.398-42.49)*7.95/(46.201-42.49)
  const walk=(u:number)=>roadEdge(u)-2.398
  const cross=profile([[westLimit,17.217],[-124,17.095],[-121.7,16.828],[-118.79,16.717],
    [-114.848,16.781],[-111.713,16.442],[-107.51,16.031],[-105.108,15.937],[-100.226,15.884],
    [-96.222,15.861],[-89.88,16.038],[patioLeft,15.857]])
  // Resurveyed diagonal swale between the roadside walk and the plaza.
  const low=profile([[start,16.784],[-114.24,16.742],[-111.875,16.48],[-107.431,16.252],
    [-103.762,16.121],[-100.48,15.948],[-97.83,15.797],[-93.82,15.626],[-90.964,15.499],
    [patioLeft,15.623]])
  const upper=profile([[start,16.781],[-114.53,16.571],[-111.87,16.442],[-107.023,16.324],
    [-105.178,16.249],[-100.16,15.997],[-93.323,15.737],[-89.763,15.822],[patioLeft,15.641]])
  const lawn:Ground=(x,v)=>{
    if(v<=vestibuleBack)return blend(crest(x),cross(x),(v-rear)/(Math.min(vestibuleBack,walk(x))-rear))
    const t=(v-vestibuleBack)/Math.max(.001,walk(x)-vestibuleBack)
    return t<.555?blend(cross(x),low(x),t/.555):blend(low(x),upper(x),(t-.555)/.445)
  }
  const cuts=[start,courtWest,-121.4,-111.3,-101.75,-95.27,-88.422]
  const first=divisions(westLimit,courtWest,2.831,cuts)
  field.run(first,()=>rear,x=>Math.min(walk(x),vestibuleBack),lawn,'earth',false,.623)
  const xs=divisions(start,patioLeft,2.486,cuts)
  const trough=(x:number)=>vestibuleBack+.555*(walk(x)-vestibuleBack)
  field.run(xs,()=>vestibuleBack,trough,lawn,'earth',false,.769)
  field.run(xs,trough,walk,lawn,'earth',false,.769)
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
  add(verge,(x,z)=>{
    const [r,w]=porchAt(x,z)
    const soil=15.641-.021*(r-4)-.025*(w-3)
    const foot=15.292-.013*(r-8)
    return Math.max(foot,soil-.122*Math.max(0,w-3.07)-.173*Math.max(0,3.279-r))
  },'earth',.774)
}

export function gatewayApron(field:CourtGrade){
  patio(field)
  himac(field)
  westGround(field)
}
