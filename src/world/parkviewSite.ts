import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {mix,parkviewFront} from './parkviewFront'
import {lower,parkviewWestSteps as west,rear,upper} from './parkviewPlan'
import {axis,metric,parkviewGrid as grid,plan,type XY} from './surveySites'

export {parkviewHedges,approachEdge} from './parkviewFront'
export const parkviewField=new CourtGrade()
const g=parkviewField
const run=(west.d-west.v)/(west.n-1)
export const westTop=west.d+run
const cheek=west.a-.173
const reines=axis(-60.707,201.053,-1.0622)
const endpoint=(v:number)=>metric(grid,...plan(reines,51.654,v))
export const reinesJoint=[endpoint(25.52),endpoint(40.32)]
const [[a,v],[b,d]]=reinesJoint
const wingEnd=-25.966
const endZ=(u:number)=>mix(v,d,(u-a)/(b-a))
const annexZ=(u:number)=>12.23-.005754*(u+.532)
const wingZ=(u:number)=>11.625-.005754*(u-wingEnd)
const rearY=profile([[cheek,9.958],[-20.62,9.91],[-18,9.867],[-16,9.823],[-14,9.787],[-11,9.74],
  [-7,9.711],[-3,9.648],[a,9.58],[3,9.55],[7,9.457],[11,9.287],[b,9.243],[17.71,9.218],[20.24,9.233]])
function laneY(u:number,z:number){
  const fall=rearY(u)-.009*(11.85-z)
  if(u<a||u>b)return fall
  const seam=mix(9.58,9.2544,(u-a)/(b-a))
  return mix(fall,seam,(z-10.25)/(endZ(u)-10.25))
}

function narrowStair(){
  const {a,b,v,d,n,low,high}=west
  const bottom=(u:number,z:number)=>mix(7.264+.0121*(u-upper.a),7.34,(z-upper.v)/.74)+.03*Math.max(0,(z+.94)/(v+.94))
  g.pad([cheek,a,b],[upper.v,-.94,1.61,v],bottom,'stone')
  for(let i=0;i<n;i++)
    g.pad([a,b],[v+i*run,v+(i+1)*run],()=>low+(i+1)*(high-low)/n,'step',0)
  const start=low+(high-low)/n
  g.pad([cheek,a],[v,d+.055],(_u,z)=>mix(start,high,(z-v+.055)/(d-v+.11))+.144,'step',0)
  g.pad([cheek,a],[d+.055,westTop],()=>high,'stone')
  g.pad([cheek,a,b],[westTop,rear],(u,z)=>mix(high,laneY(u,rear),(z-westTop)/(rear-westTop)),'stone',1.44)
}

// The west ivy bank rises abruptly outside the stair cheek. Ground
// classification is intermittent here. The ordinary returns continue
// on the bank and resolve the top nearly a metre above the base grid.
function westBank(){
  const cols=[-30.5,-27.61,wingEnd,-24.62,-23.41,cheek]
  const rows=[upper.front,upper.v,0,1.53,west.v,4.78,6,westTop,rear]
  const heights=[
    [7.676,7.577,7.322,7.20,7.206,7.21],
    [7.773,7.441,7.294,7.276,7.24,7.234],
    [8.08,7.921,7.68,7.689,7.565,7.336],
    [8.231,8.239,8.043,7.902,7.614,7.43],
    [8.377,8.693,8.612,8.33,8.071,7.621],
    [8.47,9.363,9.281,9.101,9.046,8.512],
    [8.502,10.03,9.993,9.864,9.606,9.261],
    [8.553,10.339,10.312,10.297,10.053,9.873],
    [8.917,10.704,10.781,10.517,10.256,laneY(cheek,rear)+.034],
  ]
  const h=(u:number,v:number)=>heights[rows.indexOf(v)][cols.indexOf(u)]
  g.pad(cols.slice(0,-1),rows,h,'earth',1.36)
  const rim=cheek-.118
  const lip=(u:number,v:number)=>mix(h(-23.41,v),h(cheek,v),(u+23.41)/(cheek+23.41))
  g.pad([-23.41,rim],rows.slice(1,5),lip,'earth')
  g.pad([rim,cheek],rows.slice(1,5),(u,v)=>lip(u,v)+.042,'curb')
  g.pad(cols.slice(-2),rows.slice(4),h,'earth',1.13)
  const top=profile([[-30.5,9.183],[-27.61,10.817],[wingEnd,10.816],[-24.62,10.475],[-23.41,10.224],[cheek,9.975]])
  for(const [xs,back] of [[cols.slice(0,3),wingZ],[cols.slice(2),annexZ]] as const){
    g.run(xs,()=>rear,back,(u,z)=>z===rear?h(u,z):top(u),'earth',false,1.62)
  }
}

function eastBank(){
  const ledge=profile([[lower.v,5.853],[-10.2,6.368],[-7.46,6.883],[-5,7.361],[-1.2,7.986],
    [2.16,8.493],[5.58,8.987],[rear,9.248]])
  const outer=profile([[lower.v,6.069],[-10.2,6.44],[-7.46,6.798],[-5,7.201],[-1.2,7.787],
    [2.16,8.379],[5.58,8.951],[rear,9.318]])
  g.pad([lower.b,18.77,20.24],[lower.v,-10.2,-7.46,-5,-1.2,2.16,5.58,rear],(u,v)=>
    mix(ledge(v),outer(v),(u-lower.b)/(20.24-lower.b)),'earth')
}

// The rear passage has a short dogleg in plan at the concrete apron
// of Reines. Use both surveyed frames at this one shared edge.
function passage(){
  const westCols=[cheek,-20.62,-18,-16,-14,-11,-7,-3,a]
  const eastCols=[a,3,7,11,b]
  // The annex projects beyond the start of the common edge. Split
  // that last section at its corner so both sides share the same vertex.
  g.pad(westCols,[rear,10.25,v],laneY,'road',1.08)
  g.run(westCols,()=>v,annexZ,laneY,'road',false,1.08)
  g.pad(eastCols,[rear,10.25],laneY,'road',1.08)
  g.run(eastCols,()=>10.25,endZ,laneY,'road',false,1.08)
  g.pad([b,lower.b,20.24],[rear,10.25],laneY,'road')
  g.pad([b,lower.b,20.24],[10.25,d],(u,z)=>laneY(u,z)-.034,'earth')
}

export const parkviewBanks:XY[][]=[
  [[-30.5,upper.front],[-23.41,upper.front],[-23.41,upper.v],[cheek,upper.v],
    [cheek,annexZ(cheek)],[wingEnd,annexZ(wingEnd)],[wingEnd,wingZ(wingEnd)],[-30.5,wingZ(-30.5)]],
  [[17.838,-20.766],[20.24,-20.766],[20.24,rear],[lower.b,rear],[lower.b,lower.v],[17.838,lower.v]],
]

parkviewFront(g)
narrowStair()
westBank()
eastBank()
passage()
export const {level:parkviewLevel,under:underParkview}=courtSurface(g,grid,38)
