import {apron,eastApron,eastLanding,northLimit,northPassage,stairStart,stairEnd,underApron} from './isebApron'
import {study,studyField,studyObstacle,studySoil,underStudy} from './isebStudy'
import type {Tree} from './campus'
import {mall,mallEdge,walkGrade} from './croulMall'
import {metric,isebGrid,croulGrid,plan} from './surveySites'
import {slab,levels,annexFace,north,entry,officeBase,links,eastExit} from './isebPlan'

export {eastApron,northPassage}

// ISEB is not quite square to the Croul Hall mall. Intersect each
// side of a crosswalk separately so the concrete shares one edge.
const fromIseb=(u:number,v:number)=>metric(croulGrid,...plan(isebGrid,u,v))
const atEdge=(v:number,d:number)=>(d-fromIseb(0,v)[1])/Math.sin(isebGrid.angle-croulGrid.angle)
// The planting on this side belongs to the four Croul bicycle pads.
export const byCroulPads=(u:number,v:number)=>v< -15&&u< -65&&u> -74
export const walkAxis=(v:number)=>atEdge(v,mall.centre)
export function mallJoint(v:number,far=false):[number,number,number]{
  const d=far?mall.south:mallEdge,u=atEdge(v,d)
  return [u,v,walkGrade(fromIseb(u,v)[0],d)]
}
export const westGrade=(u:number)=>u>=-64.77?14.936-.00562*(u+42.601):15.061+.0301*(u+64.77)
export const lotEdge=-76.814
export const lotLevel=(u:number,v:number)=>14.745+.0331*(u-lotEdge)+.00862*v
export const southGrade=(u:number)=>14.394+Math.min(.883,Math.max(0,-.0217*(u+8.906)))
const approach=(u:number,v:number,edge:number,height:number,far=false)=>{
  const [end,,y]=mallJoint(v,far)
  const t=(u-edge)/(end-edge)
  if(t>=0&&t<=1)return height+t*(y-height)
}
export const westLink=[-85.622,-42.709,-14.3006,-9.469]
export const stepEdge=[-14.631,-10.143]
// On the stair side the path necks down by 34 cm. Project a sample
// back to the crossing before interpolating along its length.
function stairPath(u:number,v:number){
  const [,end,a,b]=westLink
  const l=(end-u)/(end-atEdge(a,mall.south)),r=(end-u)/(end-atEdge(b,mall.south))
  const left=stepEdge[0]+l*(a-stepEdge[0]),right=stepEdge[1]+r*(b-stepEdge[1])
  if(v<left||v>right)return
  return approach(u,a+(b-a)*(v-left)/(right-left),end,westGrade(end),true)
}
export const southLink=-49.578
export const forecourt=14.347
export const hallSteps=[
  [-5.806,-4.297,forecourt,14.974,4],
  [-2.761,3.712,14.974,18.639,22],
]
export const westSteps=[-42.711,-41.256,14.936,forecourt,4]
export const porchEdge=(v:number)=>-48.195-.295*v
export const lowerPorch=(v:number)=>forecourt+.05*Math.max(0,v-3.979)
export const westSlope=(v:number)=>v<3.979
  ?forecourt+.0415*(3.979-v):lowerPorch(v)
export const onIseb=(x:number,z:number)=>x> -226&&x< -39&&z>238&&z<389

function tread(u:number,[left,right,lo,hi,n]:number[]){
  const p=Math.max(0,Math.min(n,n*(u-left)/(right-left)))
  return lo+(hi-lo)*(hi>lo?Math.ceil(p):Math.floor(p))/n
}
// At the outer corner each of the first four treads wraps around to
// the south. A second approach leads to the same intermediate landing.
function entrySteps(u:number,v:number){
  const [short,long]=hallSteps
  if(v<entry.low||u<short[0])return
  if(u<long[0]){
    if(v>entry.side+3*entry.returnRun)return
    const h=tread(u,short)
    const drop=Math.max(0,Math.ceil((v-entry.side)/entry.returnRun))
    return Math.min(h,short[3]-drop*(short[3]-forecourt)/short[4])
  }
  if(v<=entry.high&&u<entry.service)return tread(u,long)
}

function atOffice(u:number,v:number){
  const b=officeBase
  if(v<b.backZ||v>b.east||u<3.054||u>30.834)return
  if(v<=b.rear)return northPassage(u)
  if(u<=b.left&&v<=b.turn)return 14.354
  if(u>=b.right){
    return eastLanding(v)
  }
}

// Upper and lower flights overlap in plan with the route to the
// service wing. Resolve the gallery independently of the plaza.
const eastBox=(x:number,z:number)=>x> -76&&x< -65&&z>327&&z<341
function eastSteps(u:number,v:number,previous?:number,limit=Infinity){
  const e=eastExit
  if(v<e.north||v>e.south||u<links[3]||u>e.end)return
  const upper=v<=e.inner,lower=v>=e.outer
  if(upper){
    if(previous!==undefined&&(previous<15.6||limit<e.mid))return eastApron(u)
    return tread(u,[e.upper,e.hiTurn,levels[1],e.mid,12])
  }
  if(lower)return tread(u,[e.lower,e.loTurn,slab,e.mid,14])
  if(u>=e.hiTurn)return e.mid
  return eastApron(u)
}

function eastObstacle(u:number,v:number,y:number,r:number){
  const e=eastExit
  if(v<e.north-r||v>e.south+r||u<links[3]||u>e.end+r)return false
  if(y<slab+.41&&v<=e.inner)return false
  if(u>e.end-.058-r)return true
  if(u>=e.join-r&&v<e.north+.093+r)return true
  if(u>e.lower-.233-r&&v>e.south-.073-r)return true
  if(u<e.loTurn+r&&v>e.inner-.041-r&&v<e.outer+.042+r)return true
  return false
}

// The unqualified grade query retains the historic stair profile.
// A walker approaching underneath stays at plaza level. At the top
// the floor continues sideways to the glazed upper vestibule.
const atEntry=(x:number,z:number)=>x> -108&&x< -83&&z>304&&z<329
export function isebExtraLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(previous===undefined)return
  if(eastBox(x,z))return eastSteps(...metric(isebGrid,x,z),previous,ceiling)
  if(!atEntry(x,z))return
  const [u,v]=metric(isebGrid,x,z)
  if(u<hallSteps[1][0]||u>entry.door||v<annexFace||v>north)return
  const match=(h:number)=>h<=ceiling&&Math.abs(h-previous)<.558
  const rise=entrySteps(u,v)
  if(rise!==undefined&&match(rise))return rise
  const gallery=v<=entry.high?hallSteps[1][1]:entry.cantilever
  if(u>=gallery&&u<=entry.upper&&match(levels[1]))return levels[1]
  if(match(forecourt))return forecourt
}

export function isebObstacle(x:number,z:number,y:number,r=.24){
  if(eastBox(x,z))return eastObstacle(...metric(isebGrid,x,z),y,r)
  if(x> -111&&x< -56&&z>285&&z<331){
    const [u,v]=metric(isebGrid,x,z)
    if(u<study.east&&u>study.west&&v<study.south&&studyObstacle(u,v,r))return true
    if(u>stairStart-.252-r&&u<stairEnd+.252+r&&
      (Math.abs(v-northLimit-.116)<r+.032||Math.abs(v-officeBase.backZ+.152)<r+.032))return true
    const onPier=(a:number,b:number)=>Math.abs(u-a)<r+.244&&Math.abs(v-b)<r+.244
    if(officeBase.columns.some(a=>onPier(a,-35.178)))return true
    if(onPier(3.268,-28.382)||onPier(30.411,-28.382)||onPier(30.411,-21.556))return true
  }
  if(!atEntry(x,z))return false
  const [u,v]=metric(isebGrid,x,z)
  if(u< -7||u>12.4||v< -22||v> -8.34)return false
  const hit=(a:number,b:number,c:number,d:number)=>u>a-r&&u<b+r&&v>c-r&&v<d+r
  const [short,long]=hallSteps
  if(y<forecourt+.45){
    // Under the inclined soffit, check the available height at the
    // downhill edge of a 0.24 m walking radius.
    const underside=long[2]-.291+(u-r-long[0])*(long[3]-long[2])/(long[1]-long[0])
    if(hit(long[0],long[1],entry.low,entry.high)&&underside<y+1.92)return true
    if(hit(long[0],-.683,-15.142,-14.616))return true
    if(hit(entry.service,entry.door,annexFace,entry.high))return true
    if(hit(entry.door-.33,entry.door+.07,entry.doorLeft-.13,entry.doorLeft+.06))return true
    if(hit(entry.door,entry.door+.946,entry.doorLeft,entry.doorLeft+.291))return true
    if(hit(entry.door,entry.door+.946,entry.doorRight-.291,entry.doorRight))return true
    if(hit(-.233,.113,-21.153,-20.761)||hit(2.983,3.512,-21.832,-21.325))return true
  }
  if(y>forecourt+.43){
    if(hit(long[0]-.308,long[1],entry.low,entry.low+.104))return true
    if(hit(long[0]-.21,long[1],entry.high-.106,entry.high))return true
    if(hit(short[0]-.297,short[1]+.129,entry.low+.035,entry.low+.09))return true
  }
  if(y>levels[1]-.543){
    if(hit(entry.cantilever,entry.cantilever+.079,entry.high,north))return true
    if(hit(entry.cantilever,entry.upper,north-.167,north))return true
    if(hit(long[1],entry.upper,annexFace,entry.low+.096))return true
    if(hit(entry.upper-.024,entry.door,annexFace,north))return true
  }
  return false
}

export function isebDeck(u:number,v:number){

  if(u< -100.08||u>42.38||v< -41.7||v>36.183)return
  if(u>=-100.044&&u<lotEdge&&v>=(u< -84.413?-6.041:-3.648)&&v<36.158)return lotLevel(u,v)
  if(u< -85.68)return
  if(u>=-49.72&&u< -41.272&&v>=19.843&&v<21.791)return southGrade(u)
  if(v>31.56)return
  const office=atOffice(u,v)??eastSteps(u,v)??apron.level(u,v)
  if(office!==undefined)return office
  const entrance=entrySteps(u,v)
  if(entrance!==undefined)return entrance
  if(v>=entry.doorLeft&&v<=entry.doorRight&&u>=entry.door&&u<=entry.vestibule)return slab
  if(u>=-41.26&&u<=10.064&&v>=-18.221&&v<=-5.761)return forecourt
  if(u>10.064&&u<28.146&&v>=-9.784&&v<=-5.77)return forecourt
  if(u>=-42.724&&u< -41.26&&v>=-14.625&&v<=-10.142)return tread(u,westSteps)
  if(u>=westLink[0]&&u<westLink[1]&&v>=stepEdge[0]&&v<=westLink[3]){
    if(u>walkAxis(v))return stairPath(u,v)
    if(v>=westLink[2])return approach(u,v,westLink[0],westGrade(westLink[0]))
  }
  if(v> -10.142&&v<22.239){
    if(u>porchEdge(v)-1.987&&u<porchEdge(v))return westSlope(v)
    if(u>=porchEdge(v)&&u< -41.026&&v<14.372&&
       (v<4.021||u> -49.25))return forecourt
  }
  if(u>=study.west&&u<=study.east&&v< -17.927)return studyField.level(u,v)??study.y
  if(u>=lotEdge&&u<southLink&&(v>=21.79&&v<=29.411||v>=3.59&&v<=6.63)){
    if(u<walkAxis(v))return approach(u,v,lotEdge,lotLevel(lotEdge,v))
    if(v>=21.79)return approach(u,v,southLink,southGrade(southLink),true)
  }
  if(u>=southLink&&v>=21.79&&v<=29.411&&u<39.193)return southGrade(u)
}
export function isebSoil(x:number,z:number){
  if(!onIseb(x,z))return
  const [u,v]=metric(isebGrid,x,z)
  if(u>study.west&&u<study.east&&v<study.south)return studySoil(u,v)
  if(u> -46.162&&u< -41.254&&v> -18.229&&v< -14.625)return westGrade(u)
  if(u> -40.065&&u< -13.586&&v> -22.14&&v< -18.323)return 14.519
}
export function isebGround(x:number,z:number,y:number){
  y=underStudy(x,z,underApron(x,z,y))
  const [u,v]=metric(isebGrid,x,z)
  if(u> -46.398&&u< -41.256&&v> -18.527&&v< -14.349)return Math.min(y,westGrade(u)-.271)
  if(u> -50.369&&u< -41.026&&v>19.552&&v<22.593)return Math.min(y,southGrade(u)-.193)
  if(u> -40.971&&u< -12.794&&v> -22.627&&v< -17.905)return Math.min(y,14.29)
  if(u>=-100.296&&u<lotEdge+.32&&v>(u< -84.32?-6.233:-3.88)&&v<36.37)return Math.min(y,lotLevel(u,v)-.14)
  if(u>27.88&&u<35.42&&v> -16.836&&v< -12.817)return Math.min(y,eastApron(u)-.161)
  const deck=isebDeck(u,v)
  if(deck!==undefined){
    const h=u> -7&&u<9&&v>=-18.228&&v<=-13.882?forecourt:deck
    return Math.min(y,h-.127)
  }
  if(u> -46.284&&u<6.45&&v> -18.556&&v< -5.13)return Math.min(y,forecourt-.114)
  if(u> -44.539&&u<38.477&&v> -9.89&&v<19.53)return Math.min(y,slab-.113)
  if(u> -58.6&&u< -40.294&&v> -10.19&&v<21.935){
    if(u>porchEdge(v)-2.429&&u<porchEdge(v))return Math.min(y,westSlope(v)-.143)
    if(v<14.696&&u>porchEdge(v)-.263&&(v<4.27||u> -49.519))return Math.min(y,forecourt-.174)
  }
  return y
}

// Seven false peaks lie along the parapets and stair screens, with
// returns at 18.63, 35.67 and 40.4 m. Do not allow a roof-edge return
// to generate the crown of an 18–26 m tree. Six imprecisely located trees
// are replaced below by the smaller crowns measured on the plaza.
const replaced=[
  [38.99,-9.49],[31.69,-19.22],[-31.25,-10.27],[11.77,-35.93],
  [24.3,-35.66],[-7.54,-10.16],[-.83,-10.26],
  [-29.67,-19.19],[-23.23,-18.93],[-.37,-29.53],[-.28,-33.95],
  [-6.21,-39.12],[-1.33,-39.05],
]
// Position, measured height above grade, crown dimensions, azimuth,
// and corresponding growth form from the tree survey.
const specimens=[
  [-51.66,18.69,3.512,2.671,2.33,1.658,22],[-54.18,6.51,3.931,3.218,2.967,2.842,22],
  [-54.43,-4.84,3.699,2.945,2.44,1.744,22],[-47.49,15.97,3.736,3.519,2.783,-1.45,22],
  [-50.49,-.1,3.823,2.971,2.476,-.11,22],[-42.79,-17.26,3.572,3.106,2.892,2.237,22],
  [-34.63,-20.18,3.813,3.735,3.442,.554,22],[-28.17,-19.93,3.994,3.883,3.661,-.573,22],
  [-21.71,-19.65,4.284,4.048,3.983,1.82,22],[-15.63,-19.66,4.135,3.908,3.636,.591,22],
  [-4.51,-28.28,3.698,2.697,2.268,1.926,1],[-4.63,-33.65,3.824,3.167,2.572,-1.265,1],
  [-4.45,-39.55,3.939,2.655,2.476,-2.768,1],[.46,-39.52,4.24,2.758,2.663,1.936,1],
  [.24,-34.36,3.682,2.826,2.296,-.685,3],[-.03,-28.4,4.395,4.011,3.566,1.438,1],
  [33.19,-26.471,4.623,3.738,3.11,-.62,22],[33.373,-21.635,4.44,3.597,3.141,.685,22],
]
export function isebTrees(trees:Tree[]){
  const nearby:Tree[]=[]
  for(let i=trees.length-1;i>=0;i--){
    const t=trees[i]
    if(!onIseb(t[0],t[1]))continue
    const [u,v]=metric(isebGrid,t[0],t[1])
    if(replaced.some(([x,z])=>Math.hypot(x-u,z-v)<.096))trees.splice(i,1)
    else nearby.push(t)
  }
  for(const [u,v,h,w,d,t,id] of specimens){
    const [x,z]=plan(isebGrid,u,v)
    if(nearby.some(a=>Math.hypot(a[0]-x,a[1]-z)<.312))continue
    trees.push([x,z,h,id===22?'bloom':'oak',w,d,t,id,11,id===22?0x89657e84:0x955b8188,0x88967669,0x7a927785])
  }
}
