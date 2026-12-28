import {type CourtGrade,profile} from './highBayGrade'
import type {Finish,Ground} from './studentGradeField'
import type {XY} from './surveySites'
import {entrance,lower,middle,parkviewMainSteps as main,upper} from './parkviewPlan'

type Line=(x:number)=>number
export const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
export const approachEdge=profile([[-27.61,-4.11],[-25.93,-4.93],[-23.41,-6.03],[-20.33,-7.18],
  [-17.2,-8.31],[-15.82,-8.94],[-13.69,-9.88],[-10.2,-11.39],[-6.99,-12.91],[-4.64,-13.97],
  [-.43,-16.21],[2.48,-17.84],[5.9,-19.84],[9.32,-22.05],[13.48,-24.77]])
const road=profile([[-27.61,7.155],[-25.93,7.094],[-23.41,7.007],[-20.33,6.77],[-17.2,6.616],
  [-15.82,6.483],[-13.69,6.397],[-10.2,6.181],[-6.99,5.918],[-4.64,5.794],
  [-.43,5.698],[2.48,5.454],[5.9,5.123],[9.32,4.799],[13.48,4.571]])

// The pedestrian branch leaves the asphalt through lane, with a tapering
// planted island between the two. The three courts meet its inner edge.
const islandFront=profile([[-17.36,-10.381],[-15.82,-11.97],[-13.69,-13.49],
  [-11.5,-15.02],[-8.68,-16.436],[-5.19,-17.959],[-2.81,-18.77],[-1.02,-19.18],[.13,-18.89]])
const islandBack=(u:number)=>Math.max(islandFront(u),approachEdge(u)-2.077)
export const parkviewHedges:{line:XY[],width:number,h:number}[]=[
  {line:[[-.18,-16.22],[.48,-15.16],[10.94,-15.08],[10.85,-19.5],[9.05,-21.7]],width:1.03,h:1.16},
  {line:[[-6.32,-13.02],[-5.29,-11.21],[-5.3,-7.82],[-12.99,-7.79],[-13.23,-9.46]],width:1.04,h:1.12},
  {line:[[-16.42,-8.5],[-16.34,-5.73],[-13.6,-5.37],[-13.47,-3.92],
    [-24.18,-3.86],[-25.37,-4.67]],width:1.023,h:1.11},
  {line:[[-15.83,-11.529],[-13.69,-13.046],[-11.5,-14.448],[-8.68,-16.001],[-5.19,-17.468],
    [-2.81,-18.26],[-1.21,-18.621]],width:.747,h:.817},
]

function band(g:CourtGrade,xs:number[],a:Line,b:Line,y:Ground,finish:Finish,rows=1){
  const at=(j:number)=>(u:number)=>mix(a(u),b(u),j/rows)
  for(let i=0;i<rows;i++)g.run(xs,at(i),at(i+1),y,finish)
  for(const z of [a,b])g.skirt(xs.map(u=>[u,z(u)]),y,.41)
  for(const u of [xs[0],xs[xs.length-1]])
    g.skirt(Array.from({length:rows+1},(_,i)=>[u,at(i)(u)]),y,.48)
}
function fork(g:CourtGrade){
  const xs=[-17.36,-17.2,-15.82,-13.69,-11.5,-10.2,-8.68,-6.99,-5.19,-4.64,-2.81,-1.02,-.43,.13]
  const grade=(u:number,v:number)=>road(u)+.042*(v-approachEdge(u))
  band(g,xs,islandBack,approachEdge,grade,'stall')
  band(g,xs,islandFront,islandBack,(u,v)=>grade(u,v)+.016,'earth')
}

export const mainLeft=main.a-.178,mainRight=main.b+.178
export const topTread=main.d+(main.d-main.v)/(main.n-1)
const lowerEdge=-14.278,middleEdge=-7.199,upperEdge=-3.187

// Retain the changes of pitch from the walk into each doorway. All six
// measured thresholds are above the exterior finish by about 1–4 cm.
const lo=profile([[-13.112,5.769],[-11.38,5.792],[-8.82,5.832],[-7.2,5.892],[-5.521,5.952]])
const middleGrade=profile([[-15.82,6.589],[-13.69,6.548],[-12.85,6.551],[-9.704,6.591],
  [-8.86,6.529],[-6.48,6.324],[-4.64,6.216],[-2.61,6.037],[-1.16,5.951],[1.268,5.946]])
const upperGrade=profile([[-25.93,7.186],[-23.41,7.227],[-20.62,7.26],[-19.5,7.136],[-17.1,6.971],
  [-14.06,6.762],[-12.85,6.619],[-11.4654,6.614],[-9.704,6.631]])
const hallY=(u:number,v:number)=>mix(5.71,5.786,(v-topTread)/(entrance.v-topTread))-.004*Math.max(0,2-u)
const midY=(u:number,v:number)=>middleGrade(u)+.023*(v-middle.front)
const highY=(u:number,v:number)=>upperGrade(u)+.012*(v-upper.front)

function lowCourt(g:CourtGrade){
  const {a,b,v,d,low,high,n}=main,run=(d-v)/(n-1)
  // The building batch already draws these treads and both sloped cheeks.
  for(let i=0;i<n;i++)
    g.pad([a,b],[v+i*run,v+(i+1)*run],()=>low+(i+1)*(high-low)/n,'step',0)
  for(const cols of [[mainLeft,a],[b,mainRight]]){
    g.pad(cols,[v,d+.055],(_x,z)=>mix(low+(high-low)/n,high,(z-v+.055)/(d-v+.11))+.144,'step',0)
    g.pad(cols,[d+.055,topTread],()=>high,'stone')
  }
  const approach:XY[]=[[9.32,approachEdge(9.32)],[13.48,approachEdge(13.48)],[mainRight,-20.766],
    [mainRight,v],[b,v],[a,v],[mainLeft,v],[mainLeft,-19.54]]
  g.slab(approach,(u,z)=>low+.037*(z-v)+.052*Math.max(0,mainLeft-u),'walk')
  g.pad([mainLeft,a,13.73,15.99,b,mainRight],[topTread,-14.278,lower.front],hallY,'stone')
  g.pad([entrance.a,entrance.b],[lower.front,entrance.v],hallY,'stone')
  g.pad([entrance.b,mainRight],[lower.front,lower.v],hallY,'stone')
  g.pad([-.43,lower.right,4.93,8.17,mainLeft],[lowerEdge,lower.front],hallY,'walk')

  // The front planting teardrop is broad at the foot of the stairs.
  // Its crest is behind the lamp and slightly above the pavement.
  const front=profile([[-.43,approachEdge(-.43)],[2.48,approachEdge(2.48)],[5.9,approachEdge(5.9)],
    [9.32,approachEdge(9.32)],[mainLeft,-19.54]])
  const foot=(u:number)=>low+.037*(front(u)-v)+.052*(mainLeft-u)
  const bedY=(u:number,z:number)=>{
    const start=u<9.32?road(u):foot(u)
    const t=(z-front(u))/(lowerEdge-front(u))
    const mound=mix(.03,.297,(u-1)/3)*mix(1,.14,(u-10.21)/1.14)
    const y=mix(start,hallY(u,lowerEdge)-.028,t)+mound*Math.max(0,Math.min(1,(t-.22)*2.04,(1-t)*4))
    const stairEdge=mix(low,high,(z-v)/(d-v))
    return mix(y,stairEdge-.032,(u-10.59)/(mainLeft-10.59))
  }
  band(g,[-.43,.52,2.48,4.93,5.9,7.66,9.32,10.49,mainLeft],front,()=>lowerEdge,bedY,'earth',5)
  // Soil wraps the uphill side of the stair. Its edge is retained
  // independently of the low end of the accessible entry.
  const east=profile([[-20.766,4.711],[v,4.958],[d,5.721],[lower.v,5.853]])
  const outer=profile([[-20.766,4.99],[v,5.461],[d,5.813],[lower.v,6.069]])
  g.pad([mainRight,18.64,20.24],[-20.766,v,d,lower.v],(u,z)=>
    mix(east(z),outer(z),(u-mainRight)/.802),'earth')
}

function middleCourt(g:CourtGrade){
  const mainApproach=(u:number,v:number)=>mix(road(u),lo(lower.front),
    (v-approachEdge(u))/(lower.front-approachEdge(u)))
  band(g,[-4.64,-2.6,-.43],approachEdge,()=>lower.front,mainApproach,'walk')
  // The cross slope at the landing dies out before the double door.
  const landing=(u:number,v:number)=>mix(lo(v),midY(u,v),(v+9.245)/(middleEdge+9.245))
  const cols=[-4.64,-2.61,-1.16,-.43,lower.right]
  g.pad(cols,[lower.front,-11.38,-8.82,-8.534,middleEdge],landing,'walk')
  g.pad([lower.right,lower.a],[lower.v,-11.38,-8.534,middleEdge],landing,'walk')
  g.pad([-13.69,-12.85,-9.704,-8.86,-6.48,...cols,lower.a],[middleEdge,middle.front],midY,'walk')
  g.pad([middle.left,lower.a],[middle.front,middle.v],midY,'stone')

  const bottom=(u:number)=>midY(u,middleEdge)-.032
  const crown=profile([[-13.69,.02],[-11.5,.064],[-8.86,.211],[-6.48,.175],[-4.64,0]])
  const soil=(u:number,v:number)=>{
    const t=(v-approachEdge(u))/(middleEdge-approachEdge(u))
    return mix(road(u),bottom(u),t)+crown(u)*Math.min(1,1.8*t,3.8*(1-t))
  }
  band(g,[-13.69,-11.5,-10.2,-8.86,-6.99,-6.48,-4.769],approachEdge,()=>middleEdge,soil,'earth',3)
  // Retain the high side of the bed where the pavement falls away.
  band(g,[-4.769,-4.64],approachEdge,()=>middleEdge,(u,v)=>soil(u,v)+.037,'curb',3)
  const bend=(u:number,v:number)=>mix(road(u),middleGrade(u),
    (v-approachEdge(u))/(middle.front-approachEdge(u)))
  band(g,[-15.82,-13.69],approachEdge,()=>middle.front,bend,'walk',2)
}

function highCourt(g:CourtGrade){
  const apron=(u:number,v:number)=>mix(middleGrade(u),upperGrade(u),(v-middle.front)/(upper.front-middle.front))
  g.pad([-12.85,-11.4654,-10.62,middle.right],[middle.front,-4.634,upperEdge,upper.front],apron,'stone')
  g.pad([middle.right,middle.a],[middle.v,-4.634,upperEdge,upper.front],apron,'stone')
  g.pad([upper.left,middle.a],[upper.front,upper.v],highY,'stone')
  g.pad([-25.93,-23.41,-20.62,-19.5,-17.1,-14.06,-12.85],[upperEdge,upper.front],highY,'walk')
  g.pad([-23.41,upper.right],[upper.front,upper.v],highY,'walk')
  const earth=(u:number,v:number)=>{
    const t=(v-approachEdge(u))/(upperEdge-approachEdge(u))
    return mix(road(u),highY(u,upperEdge)-.012,t)+
      Math.min(1,t*1.6,3.1*(1-t))*mix(.052,.239,1-Math.abs(u+18.81)/3.24)
  }
  band(g,[-25.93,-23.41,-20.33,-18.81,-17.2,-15.949],approachEdge,()=>upperEdge,earth,'earth',4)
  band(g,[-15.949,-15.82],approachEdge,()=>upperEdge,(u,v)=>earth(u,v)+.028,'curb',4)
  g.pad([-15.82,-14.06,-12.85],[middle.front,-4.634,upperEdge],(u,v)=>mix(
    middleGrade(u),highY(u,upperEdge),(v-middle.front)/(upperEdge-middle.front))-.041,'earth')
  const mouth=(u:number)=>mix(-3.525,-2.446,(u+27.61)/1.68)
  const entry=(u:number,v:number)=>mix(road(u),highY(u,upper.front),
    (v-approachEdge(u))/(mouth(u)-approachEdge(u)))
  band(g,[-27.61,-25.93],approachEdge,mouth,entry,'walk')
  band(g,[-27.61,-26.74,-25.93],mouth,()=>upper.front,(u,v)=>
    mix(highY(u,upper.front)+.045,mix(7.577,7.315,(u+27.61)/1.68),(v-mouth(u))/(upper.front-mouth(u))),'earth',2)
}

export function parkviewFront(g:CourtGrade){
  fork(g)
  lowCourt(g)
  middleCourt(g)
  highCourt(g)
}
