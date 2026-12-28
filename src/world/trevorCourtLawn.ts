import {type CourtGrade} from './highBayGrade'
import type {XY} from './surveySites'
import {annex,garden,gardenStair,sidePath,sideStair,terrace,tower} from './contemporaryPlan'
import {add,arts,atU,atV,cuts,flat,gardenUV,mix,prop,rect,ribbon,sections,vertex,type Bed} from './trevorCourtPlan'
import {edgeGrade,gardenJoin,laneStart,shortInside,sideToeX,wingZ} from './trevorCourtLane'
import {fourth} from './trevorCourtEntry'

// Survey lines run across the slope from the Studio Four terrace, past
// the lawn's low spot below the stair, to the theatre service lane.
export const backWalk=43.75
const south=26.97,cross=31.44,lip=16.69,cheek=-20.36
const us=[-22.6,-21.4,cheek,-19,-17,-14,-9,-6,0,5,10,15,20,24,25.5]
const lowY=sections(us,[13.55,lip,19.5,21,24,south,29.12,cross,34.47,36.23,39.5,41.5,backWalk],[
  [-342,-367,-429,-429,-442,-442,-442,-442,-444,-446,-438,-430,-422,-412,-409],
  [-342,-367,-418,-424,-442,-446,-449,-442,-450,-449,-441,-435,-422,-414,-410],
  [-335,-381,-390,-414,-441,-441,-448,-438,-439,-441,-439,-431,-418,-408,-401],
  [-341,-352,-394,-415,-437,-433,-444,-439,-436,-439,-431,-423,-415,-409,-405],
  [-346,-359,-392,-413,-432,-432,-426,-429,-428,-427,-427,-412,-406,-403,-403],
  [-378,-386,-402,-406,-426,-425,-423,-423,-419,-414,-416,-412,-402,-396,-397],
  [-383,-384,-390,-408,-422,-420,-418,-416,-414,-411,-408,-406,-399,-390,-387],
  [-385,-389,-403,-415,-419,-418,-408,-411,-408,-402,-400,-396,-390,-381,-376],
  [-386,-386,-390,-396,-413,-394,-393,-400,-403,-392,-388,-386,-372,-368,-363],
  [-385,-388,-384,-389,-406,-377,-392,-395,-396,-392,-382,-381,-371,-358,-354],
  [-375,-382,-378,-380,-391,-379,-370,-379,-379,-377,-374,-368,-364,-357,-359],
  [-366,-379,-363,-374,-386,-369,-369,-373,-373,-361,-356,-361,-353,-349,-355],
  [-362,-374,-363,-355,-377,-357,-358,-363,-360,-354,-354,-358,-362,-353,-352],
])

export const laneCorner=gardenUV(-35.00612,gardenJoin)
const toe=gardenUV(sideToeX(gardenJoin),gardenJoin)
export const laneU=(v:number)=>atV(toe,laneCorner,v)
export const laneV=gardenUV(laneStart,gardenJoin)[1]
export function gardenY(u:number,v:number){
  const h=lowY(u,v)
  if(u<=24||v<laneV-.00001)return h
  return mix(h,edgeGrade(arts(laneU(v),v)[0]),prop(u,24,laneU(v)))
}

const rampTop=fourth(17.05,8.5),edge=fourth(17.05,8.52)
const bend=fourth(6.2,8.52),bay=fourth(6.2,9.76),exit=fourth(-7.9,9.76),notch=fourth(-7.9,8.52)
const end=fourth(-15.62,8.52),nose=fourth(19.88,8.5)
export const fourthU=(v:number)=>atV(notch,end,v)
const corner:XY=[atV(nose,rampTop,terrace.v),terrace.v]
const highBed:XY[]=[corner,rampTop,edge,[atV(edge,bend,19.5),19.5],[cheek,19.5],[cheek,terrace.v]]
export const lawnBeds:Bed[]=[
  {name:'Upper garden planter',ring:highBed},
  {name:'Studio Four bank',ring:[highBed[3],bend,bay,exit,notch,[fourthU(backWalk),backWalk],
    [-15.37,backWalk],[-15.37,lip],[cheek,lip],[cheek,19.5]]},
  {name:'Gallery lower grass',grass:true,ring:rect(-15.37,cross,24.59,backWalk)},
]
export const gardenLamps:XY[]=[[-8.77,32.48],[7.81,32.48],[24.36,32.48]]

function bank(f:CourtGrade){
  f.polygon(highBed,(x,z)=>mix(-1.78,-1.853,prop(z,terrace.v,19.5))+.038*(cheek-x),'earth')
  // Project the grade break of both cheeks onto their own axes. The
  // bay offsets by 1.24 m, and turns 0.03 degrees relative to the lawn.
  for(const [a,b,lo,hi] of [[edge,bend,19.5,bend[1]],[bay,exit,bay[1],exit[1]],
    [notch,end,notch[1],backWalk]] as [XY,XY,number,number][]){
    const zs=[lo,...[21,24,south,29.12,cross,34.47,36.23,39.5,41.5].filter(x=>x>lo&&x<hi),hi]
    ribbon(f,zs.map(v=>{
      const w=v===bay[1]||v===bend[1]?atU(bend,bay,cheek):
        v===notch[1]||v===exit[1]?atU(notch,exit,cheek):v
      const x=atV(a,b,v)
      return [vertex([x,v],gardenY(x,v)),vertex([cheek,w],gardenY(cheek,w))]
    }),'earth')
  }
}

// All of the treads here are already visible in the building mesh.
// Reserve exactly the same number and rise for the walking field.
function mainSteps(f:CourtGrade){
  const {v,d,run:[a,b,c,e],levels:[lo,mid,hi]}=gardenStair
  const flight=(from:number,to:number,y:number,top:number)=>{
    const n=Math.round((top-y)/.168)
    for(let i=1;i<=n;i++)add(f,[mix(from,to,i/n),mix(from,to,(i-1)/n)],
      [v,d],flat(mix(y,top,i/n)),'step')
  }
  flight(a,b,lo,mid)
  add(f,[c,b],[v,d],flat(mid),'step')
  flight(c,e,mid,hi)
  const {u,wall,end}=terrace
  add(f,[u+.30,wall],[tower.d+.02,terrace.v],flat(garden),'step')
  add(f,[cheek,-19,-17,-14,end],[terrace.v,d],(x,z)=>
    x<=-19||z===d?gardenY(x,z):garden)
  const apron=[cheek,-19,-17,-14,end,-9,-6,a]
  add(f,apron,[d,15.32,lip],gardenY)
  const {v:start,d:far,run:[side,head]}=sideStair
  const floor=(x:number,z:number)=>mix(x<=5?garden:mix(garden,-4.2,prop(x,5,side)),gardenY(x,z),prop(z,start,13.55))
  const strip=[a,-2.65,0,5,10,15,20,side]
  add(f,strip,[v,start,far,13.55,d,15.32,lip],floor)
  // Lower floor under the open flight. Its landing, by contrast,
  // rests on solid concrete and should never admit a visitor below it.
  const middle=[v,start,far]
  const eave=(x:number,z:number)=>mix(-4.20,-4.08,prop(x,side,head))-.004*(z-start)
  add(f,[side,24,head],middle,eave)
  add(f,[head,annex.end],[v,start],flat(sidePath))
  add(f,[head,annex.end+.4],[start,far],flat(sidePath),'step')
  const point=gardenUV(shortInside[0],wingZ(shortInside[0]))
  f.polygon([[annex.end,v],[annex.end,start],[annex.end+.4,start],point],
    flat(sidePath),'walk')
  f.run([far,13.55,d,15.32,lip],()=>side,laneU,(x,z)=>
    mix(eave(x,z),gardenY(x,z),prop(z,far,13.55)),'walk',true)
}

// Sawtooth ends of the poured concrete panels through the grass. Each
// row is independent, including the detached slabs in the lawn.
type Strip=[number,number]
export const fingers:Strip[][]=[
  [[.06,5.85]],[[.22,1.13],[2.37,5.94],[6.95,9.37],[10.06,11.12]],
  [[1.12,5.75]],[[-.14,5.13]],[[-2.12,4.20]],[[-.93,4.71]],
  [[-1.58,4.32]],[[-.64,4.41],[5.15,8.23]],[[-1.78,5.1]],
  [[-3.73,1.43],[2.76,5.23]],[[-3.31,4.59]],[[-7.68,-6.52],[-4.23,3.28]],
  [[-5.85,-4.58],[-3.32,4.16],[4.87,5.73]],[[-5.21,1.88],[2.34,3.55]],
]
export const rowV=(i:number)=>mix(lip,south,i/fingers.length)
export const arcU=(v:number)=>2.95+Math.sqrt(18.42**2-(27.16-v)**2)
function grass(f:CourtGrade){
  // Broad west end, the planted strip down the gallery wall and the
  // end walk stay continuous across the fingers of the central path.
  const zones=[lip,19.5,21,24,south,29.12,cross,34.47,36.23,39.5,41.5,backWalk]
  add(f,[cheek,-19,-17,-15.37],zones,gardenY,'earth')
  for(const [j,run] of fingers.entries()){
    const z=rowV(j),d=rowV(j+1)
    const xs=cuts(-15.37,-14,-9,-6,0,5,10,15,...run.flat())
    for(let i=1;i<xs.length;i++){
      const x=(xs[i]+xs[i-1])/2
      const paved=run.some(([a,b])=>x>a&&x<b)
      add(f,xs.slice(i-1,i+1),[z,d],gardenY,paved?'walk':'stall')
    }
    f.run([z,d],()=>15,arcU,gardenY,'stall',true)
    f.run([z,d],arcU,()=>24,gardenY,'walk',true)
    f.run([z,d],()=>24,laneU,gardenY,'walk',true)
  }
  const xs=[-15.37,-14,-9,-6,0,5,10,15,20,24]
  add(f,xs,[south,29.12,cross],gardenY)
  const ls=zones.slice(zones.indexOf(cross))
  add(f,[...xs,24.59],ls,gardenY,'stall')
  f.run([south,29.12,cross],()=>24,laneU,gardenY,'walk',true)
  f.run(ls,()=>24.59,laneU,gardenY,'walk',true)
}

export function galleryLawn(f:CourtGrade){
  mainSteps(f)
  bank(f)
  grass(f)
}
