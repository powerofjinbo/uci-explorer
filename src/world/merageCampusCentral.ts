import type {XY} from './surveySites'
import type {Ground} from './studentGradeField'
import {divisions} from './studentGradeField'
import {profile,type CourtGrade} from './highBayGrade'
import {court,chequer,east,hall,north,recessN,recessS,south,terrace,west} from './merageTwoPlan'
import {auditorium,mainStair,woodCore,hallEnd,wingCourt,hallLine,groundNorth,hallBack,
  court as cafeFront,grade} from './merageOnePlan'
import {fromOne,SW,back,hallL,hallR,cafeS,shopL,shopR,eastCorner,
  innerEdge,rect,interpolate,type Bed} from './merageCampusPlan'

export const rows=[-20.148,-13.495],grove=[-12.345,-6.216,-.004,6.214]
export const cross=1.133,along=.933
const trough=profile([[SW[0],6.341],[-27.327,6.307],[-23.972,6.211],[-20.472,6.256],[-16.211,6.294],
  [-12.44,6.31],[-7.711,6.305],[.741,6.321],[8.345,6.322],[14.113,6.345],
  [19.82,6.353],[23.81,6.315],[28.941,6.346],[33.2,6.383],[eastCorner[0],6.399]])
const northFall=profile([[SW[0],6.379],[back[0],6.402],[hallL[0],6.404],[hallR[0],6.405],
  [cafeS[0],6.392],[eastCorner[0],6.396]])
const southFall=profile([[SW[0],6.4],[west,6.402],[chequer.u,court],[east,court],[28.78,6.391],[eastCorner[0],6.407]])
// Water runs away from both door lines. The valley bends towards the
// large drain just beyond the west stair rather than continuing straight.
export const quadGrade:Ground=(u,v)=>{
  const edge=innerEdge(u),low=trough(u)
  const pivot=interpolate(-14.341,-16.293,(u+21.238)/6.16)
  return v<pivot?interpolate(northFall(u),low,(v-edge)/(pivot-edge))
    :interpolate(low,southFall(u),(v-pivot)/(north-pivot))
}
export const courtBeds:Bed[]=[]
for(const v of rows)for(const u of grove){
  courtBeds.push({name:'paved grove',ring:rect(u-cross,v-along,u+cross,v+along),height:()=>quadGrade(u,v)+.041})
}
export const eastBed:Bed={name:'east stair',ring:rect(29.735,-17.075,31.978,-11.498),height:()=>6.808}
const westBed:Bed={name:'west stair',ring:rect(-28.934,-18.424,-17.914,-17.205),height:()=>6.465}
courtBeds.push(eastBed,westBed)

function covered(field:CourtGrade){
  // These floors are already visible in the two architectural batches.
  // Give them a walking height and cut the terrain without laying a second slab.
  field.pad([chequer.u+.01,east],[north,recessN],()=>court,'step',0)
  field.pad([west,east],[recessS,south],()=>terrace,'step',0)
  field.pad([east,hall.u],[recessS,hall.v],()=>terrace,'step',0)
  const l=mainStair.u[0]-.4,[a,b]=woodCore.u,v=groundNorth-.36
  const points:XY[]=[[l,v],[a,v],[a,woodCore.v[1]],[b,woodCore.v[1]],
    [b,hallBack],[hallEnd,hallBack],[hallEnd,cafeFront],[wingCourt+.05,hallLine(wingCourt+.05)],
    ...auditorium,[l,3]]
  field.slab(points.map(p=>fromOne(...p)),()=>grade+.015,'step',0)
}

export function centralCourt(field:CourtGrade){
  covered(field)
  const corners=[SW,back,hallL,hallR,cafeS,eastCorner].map(p=>p[0])
  const edges=courtBeds.flatMap(b=>b.ring.map(([x])=>x))
  // The stripe at -16.29 is the low joint. Split the surface around all
  // eight planter beds, maintaining the crossfall up to the bench returns.
  const cuts=[-23.746,-22.092,-16.293,-11.361,...courtBeds.flatMap(b=>b.ring.map(([,z])=>z))]
  const stations=Array.from(new Set(cuts)).sort((a,b)=>a-b)
  const intersections:number[]=[]
  for(const z of stations)for(let i=1;i<corners.length;i++){
    const a=corners[i-1],b=corners[i],p=innerEdge(a),q=innerEdge(b)
    if(z>Math.min(p,q)&&z<Math.max(p,q))intersections.push(a+(b-a)*(z-p)/(q-p))
  }
  const xs=divisions(SW[0],eastCorner[0],2.275,
    [...edges,...corners,...intersections,-23.972,-20.472,-16.211,west,east])
  for(let i=1;i<xs.length;i++){
    const x=xs[i-1],r=xs[i],m=(x+r)/2
    const at=(u:number)=>innerEdge(u)
    const steps=[...stations.filter(z=>z>Math.min(at(x),at(r))),north]
    let prev=at
    for(const stop of steps){
      const next=(u:number)=>Math.max(at(u),stop)
      const v=(prev(m)+next(m))/2
      if(next(m)>prev(m)+.000001){
        const bed=courtBeds.find(({ring:[a,,b]})=>m>a[0]&&m<b[0]&&v>a[1]&&v<b[1])
        if(bed)field.run([x,r],prev,next,bed.height,'earth')
        else field.run([x,r],prev,next,quadGrade,'walk')
      }
      prev=next
    }
  }
  for(const {height,ring} of courtBeds)field.skirt([...ring,ring[0]],height,.521)
  field.skirt(xs.map(u=>[u,north]),quadGrade,.36)
  field.skirt(xs.map(u=>[u,innerEdge(u)]),quadGrade,.42)
  field.slab([hallR,shopL,shopR,cafeS],()=>grade,'walk',.41)
}
