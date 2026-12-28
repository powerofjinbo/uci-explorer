import type {MallGrade} from './humanitiesMallGrade'
import {profile} from './highBayGrade'
import {aisle,knot,line,type Station} from './humanitiesMallPlan'
import {mainStations} from './humanitiesMallWalk'
import {lecture,recess} from './humanitiesMallGateway'

export const aisleHeight=profile(mainStations.map(([v,h])=>[v,h]))
export const rampLip=-28.161
export const landing=12.312
export const dockEnd=-10.483
export const dockGrade=profile([[-23,-3.258],[-19,-2.93],[-14,-2.158],[-11,-1.823],
  [-7,-1.456],[-4,-1.274],[0,-1.18],[4,-1.116],[8,-1.036],[landing,-.942]])
export const serviceHeight=profile([[-12.081,-.916],[-10.1,-.874],[-6,-.787],[-3.5,-.716],
  [1.61,-.668],[4.504,-.491],[8.5,-.264],[10.94,-.103],[landing,.027]])
export const dockStair={x:-9.847,end:-8.485,v:10.817,z:landing,lo:-.923,hi:-.111,count:5}
export const dockDeck:Station[]=[
  [-30.22,landing,.032],[rampLip,landing,.027],[-24,landing,.026],[-20,landing,.008],
  [-16.037,landing,-.006],[-12.6,landing,-.067],[recess[0],landing,-.11],[aisle,landing,aisleHeight(landing)],
]
const apronY=(x:number,z:number)=>dockGrade(z)+.022*Math.abs(x+19)*.284
const drain=[-3.955,-2.81,.39,2.94,5.75,8.536,dockStair.v,landing]
const side=[rampLip,-24,-20,-16.037,-12.6,dockEnd]
const lip=(u:number,z:number):Station=>[u,z,apronY(u,z)]
const rampX=-30.22
const entrance=[[-19.48,-30.42,-24.39],[-17.297,-28.979,-22.381],[-14.32,-26.639,-20.166],
  [-10.61,-24.695,-18.36],[-7.54,-23.438,-17.337],[-3.955,-22.79,-16.49]]
export const driveway=entrance.map(([z,x,u])=>{
  const y=dockGrade(z)
  return [[x,z,y+.027],[(x+u)/2,z,y],[u,z,y+.036]] as Station[]
})
export const corridor=[-12.081,-10.101,-7.54,-3.955,-.06,1.61,4.504,8.5,10.94,landing]
function stair(f:MallGrade){
  const {x,end,v,z,lo,hi,count}=dockStair
  const a=[dockEnd,...line(x,end,count-1),aisle]
  for(let i=0;i<=count;i++){
    const h=lo+(hi-lo)*i/count
    f.pad([a[i],a[i+1]],[v,z],()=>h,'stone',0)
    if(i)f.side([a[i],h,v],[a[i],h,z],.178,'curb')
  }
}
export function delivery(f:MallGrade){
  const heights=(x:number)=>corridor.map((z,i):Station=>[x,z,serviceHeight(z)+(x===rampX&&i!==9?.024:0)])
  f.strip(heights(rampX),heights(rampLip),'walk')
  f.rows(driveway,'stall')
  const crest:Station[]=[[-43.1,-12.081,-1.016],[-37.6,-12.081,-1.001],[-33,-12.081,-.963],
    [rampX,-12.081,-.892],[rampLip,-12.081,-.916]]
  f.area([crest[4],[rampLip,-15.37,-1.989],...driveway.slice(2).map(p=>p[0]),
    lip(-24,drain[0]),lip(rampLip,drain[0]),[rampLip,-7.54,serviceHeight(-7.54)]],'road')
  const wall=[[-7.86,-14.43,-1.64],[dockEnd,-14.43,-1.807],[-14.6,-13.74,-1.931]] as Station[]
  f.area([...driveway.slice(2).map(p=>p[2]),lip(-16.037,drain[0]),lip(dockEnd,drain[0]),
    [aisle,-3.955,-1.085],...wall],'road')

  // The open service yard is about a metre below the covered passage.
  // On the west wall a separate inclined walk reaches the upper slab.
  f.rows(drain.map(z=>side.map(u=>lip(u,z))),'stall')
  f.rows(drain.slice(0,-1).map(z=>[lip(dockEnd,z),[aisle,z,dockGrade(z)+.127]]),'earth')
  stair(f)
  const row=(v:number,y:number):Station[]=>dockDeck.map(([x,,h],i)=>[x,v,i===7?aisleHeight(v):h+y])
  f.rows([dockDeck,row(13.083,.004)],'walk')
  const east=row(13.083,.004)
  f.strip(east,east.map(([x,,h],i)=>[x,recess[1],i===7?aisleHeight(recess[1]):h-.008]),'walk')

  // The service walk wraps around the lecture hall and joins the path
  // cut into the bank running alongside the bridge.
  const north:Station[]=[[-46.98,-10.096,-.956],[-43.1,-10.096,-.895],[-37.6,-10.096,-.874],[-33,-10.096,-.869],[rampX,-10.096,-.85]]
  f.strip([[-46.176,-12.081,-1.086],...crest.slice(0,4)],north,'walk')
  f.area([crest[4],crest[3],crest[2],[-33.45,-15.31,-1.426],driveway[0][0],driveway[1][0],
    driveway[2][0],[rampLip,-15.37,-1.989]],'road')
  const wallEnd=knot(lecture,.024)
  const west:Station[]=[[-53.385,10.12,-.023],wallEnd]
  const inside:Station[]=[north[0],[-47.154,-6.01,-.727],[-47.151,-2.117,-.565],[-50.593,-3.721,-.518],
    [-51.795,-.12,-.413],[-52.64,3.384,-.269],[-53.089,7.484,-.117],...west]
  const curve:Station[]=[[-49.089,-11.983,-1.123],[-50.751,-8.87,-.959],[-52.539,-5.383,-.734],[-53.266,-3.523,-.615],
    [-54.451,-.03,-.521],[-55.209,3.405,-.392],[-55.731,7.52,-.244],[-55.848,10.415,-.123],[-55.86,lecture[1],-.043]]
  f.strip(inside.slice(0,2),curve.slice(0,2),'walk')
  f.area([inside[1],inside[2],inside[3],curve[3],curve[2],curve[1]],'walk')
  f.strip(inside.slice(3),curve.slice(3),'walk')
  f.area([curve[0],[-46.176,-12.081,-1.086],north[0]],'walk')
  const rear:Station[]=[wallEnd,[-50.23,lecture[1],.031],[-44.42,lecture[1],.022],
    [-40,lecture[1],.016],[-36.746,lecture[1],.039],east[0]]
  const apron=rear.map(([u,,h],k):Station=>[u,16.655,k>3?.003:h-.047])
  apron[5][1]=recess[1]
  apron[4]=[-36.746,15.762,-.009]
  f.strip(rear,apron,'walk')
  // The face has a slight rotation in the mall frame. Return the two
  // lecture thresholds under the brickwork instead of stopping at a chord.
  f.strip(rear.slice(0,-1),rear.slice(0,-1).map(([x,z,y])=>[x,z-.086,y]),'walk')
}
