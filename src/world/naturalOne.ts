import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {naturalOneGrid} from './surveySites'
import {arcEnd,arcStart,bay,hall,link,main,mainParapet,parapet,pavilion,plantWall,roof,round,slot,stair,toWing,undercroft,
  wing,wingSW,wingTurn} from './naturalOnePlan'
import {coping,elevation,stack,type Bay} from './naturalOneWall'
import {entranceHall} from './naturalOneHall'
import {connections,curtain} from './naturalOneLink'
import {openStair} from './naturalOneStair'
import {naturalRoof} from './naturalOneRoof'

const quarter=Math.PI/2
const pair=(a:number,floors:number[],b=a+2.8):Bay=>({a,b,lights:2,floors})

// Six equal bays along both sides of the laboratory wing. The west room
// on the south side looks out over the roof of the plant room.
export const labBays=Array.from({length:6},(_,i)=>(main.e-main.w)/2+(i-2.5)*bay-1.42)
function laboratories(s:Section,detail:boolean){
  const w=main.e-main.w,d=main.s-main.n,o={detail,top:mainParapet}
  const south=s.turn(main.w,main.s),north=s.turn(main.e,main.n,Math.PI)
  elevation(south,w,labBays.map((a,i)=>pair(a,i?[1,2,3]:[2,3],a+2.84)),o)
  elevation(north,w,labBays.map(a=>pair(a,[0,1,2,3],a+2.84)),o)
  for(const t of [south,north])coping(t,w,mainParapet,.5)
  const a=slot.n-main.n,b=slot.s-main.n,west=s.turn(main.w,main.n,quarter)
  elevation(west,a,[pair(3.25,[0,1,2,3])],{...o,panels:[9.5,12.8]})
  elevation(west.turn(b),d-b,[pair(28.47-b,[2,3])],{...o,panels:[21.5-b,24.8-b]})
  const east=s.turn(main.e,main.s,-quarter)
  // Above the link the east slot opens to the roof well.
  elevation(east,main.s-slot.s,[],{...o,panels:[3.4,6.7,10]})
  elevation(east.turn(main.s-slot.s),slot.s-slot.n,[],{detail:false,top:25.28})
  elevation(east.turn(main.s-slot.n),slot.n-main.n,[pair(28.3-(main.s-slot.n),[0,1,2,3])],{...o,panels:[3.4,6.7]})
  // Parapets stop against the concrete gables.
  const n=plantWall.n-main.n,m=plantWall.s-main.n
  coping(west,n,mainParapet,.5)
  coping(west,d,mainParapet,.5,m)
  coping(east,d-m,mainParapet,.5)
  coping(east,d,mainParapet,.5,d-n)
}

export const glassStrip=[26.8,31.2]
function entranceWings(s:Section,w:Section,detail:boolean){
  const o={detail},front=s.turn(pavilion.w,pavilion.s),width=pavilion.e-pavilion.w
  const wall=(t:Section,length:number,bays:Bay[],foot?:number)=>{
    elevation(t,length,bays,{...o,foot})
    coping(t,length,parapet)
  }
  const all=[0,1,2,3]
  wall(front,width,[pair(2.35,all),{a:9.2,b:15,lights:4,floors:all},pair(19.2,all)])
  const corner=round(hall.face,arcStart),far=toWing(...round(hall.face,arcEnd))
  wall(s.turn(pavilion.e,pavilion.s,-quarter),pavilion.s-corner[1],[])
  wall(w.turn(far[0],wing.s),wing.e-far[0],[])
  wall(w.turn(wing.e,wing.s,-quarter),wing.s-wing.n,[2.2,8.3,14.45].map(a=>pair(a,[1,2,3])))
  // The open stair stands against the first part of the north wall.
  wall(w.turn(wing.e,wing.n,Math.PI),wing.e-stair.w,[])
  wall(w.turn(stair.w,wing.n,Math.PI),stair.w-wing.w,[1.75,7.6].map(a=>pair(a,all)))
  const inner=w.turn(wing.w,wing.n,quarter),length=toWing(...wingSW)[1]-wing.n
  // A tall green-framed window fills the end of the wall beside the link.
  const [a,b]=glassStrip,base=link.deck
  elevation(inner,a,[2.05,8.15,14.25].map(q=>pair(q,[1,2,3])),o)
  stack(inner,a,b,6.1,base)
  curtain(inner.turn(a),undefined,b-a,base,roof,4,9,detail)
  stack(inner,a,b,roof,parapet)
  elevation(inner.turn(b),length-b,[],o)
  coping(inner,length,parapet)
  // Two walls stand over the passage on their upper floors only.
  wall(s.turn(wingSW[0],link.n,Math.PI),wingSW[0]-link.e,[],undercroft.soffit)
  const court=s.turn(pavilion.w,link.s,quarter),open=undercroft.s-link.s
  elevation(court,open,[],{...o,foot:undercroft.soffit})
  elevation(court.turn(open),pavilion.s-undercroft.s,[],o)
  coping(court,pavilion.s-link.s,parapet)
}

export function naturalOne(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,naturalOneGrid),w=s.turn(0,0,wingTurn),detail=!!text
  const clear=film&&new Section(film,naturalOneGrid)
  laboratories(s,detail)
  entranceWings(s,w,detail)
  openStair(w,detail)
  connections(s,w,detail,clear,clear?.turn(0,0,wingTurn))
  entranceHall(s,detail,clear)
  naturalRoof(s,w,detail)
}
