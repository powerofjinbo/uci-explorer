import {type CourtGrade,profile} from './highBayGrade'
import type {XY} from './surveySites'

// The through walk lies between the two lines of trellis columns.
// The centreline elevations follow the joints beneath the foliage.
// A shallow crossfall drains away from the building.
export const frontEdge=-26.654,backEdge=-22.999,westEdge=-46.842,eastEdge=45.638
export const centreLine=(frontEdge+backEdge)*.5
const stations:XY[]=[
  [westEdge,16.174],[-43.63,16.196],[-40.196,16.25],[-36.55,16.322],[-32.38,16.342],
  [-27.45,16.339],[-23.87,16.329],[-21.336,16.327],[-18.288,16.339],[-15.24,16.345],
  [-12.192,16.374],[-9.144,16.386],[-6.096,16.405],[-4.16,16.414],[-3.048,16.421],
  [0,16.435],[3.048,16.426],[6.096,16.409],[9.144,16.383],[12.192,16.368],
  [15.24,16.351],[18.288,16.329],[21.336,16.297],[24.82,16.254],[27.45,16.222],
  [31.24,16.188],[35.16,16.17],[38.7,16.165],[41.62,16.169],[43.47,16.177],[eastEdge,16.189],
]
const traverse=profile(stations)
export const walkY=(u:number,v:number)=>traverse(u)+.0069*(v-centreLine)
export const blend=(a:number,b:number,t:number)=>a+Math.min(1,Math.max(0,t))*(b-a)

// A seat-height wall follows the diagonal path. It loses its height as
// the path climbs toward the entrance. The upland turf falls gently
// across the lawn towards the colonnade.
export const bankCorner=-4.16,westLawn=-40.196
const rear=-38.21
export const wallLine=(u:number)=>-27.793+.567*(u-bankCorner)
export const rampEdge=(u:number)=>-29.251+.567*(u-4.189)
const arrival=4.189+(frontEdge+29.251)/.567
const rampHeights=profile([[-18.86,16.158],[-15.76,16.208],[-11.94,16.274],[-8.87,16.33],
  [-6.107,16.367],[bankCorner,16.39],[-1.27,16.403],[1.973,16.411],[4.189,16.389],[arrival,16.37]])
const capProfile=profile([[-23.681,16.634],[-17.25,16.622],[-12.12,16.62],[-6.13,16.606],[bankCorner,16.576]])
const top=(u:number)=>capProfile(u)
const lawnY=(u:number,v:number)=>{
  const h=blend(16.487,16.515,(u-westLawn)/13)
  return blend(walkY(u,frontEdge)+.028,h,(frontEdge-v)/6.8)
}
const rampY=(u:number,v:number)=>{
  const y=rampHeights(u)+.003*(v+30.61)
  return blend(y,walkY(u,frontEdge),(v+28.24)/(28.24+frontEdge))
}
const turn=bankCorner+(rear+27.793)/.567
const shoulder=(u:number)=>wallLine(u)+.374
export const westTurf:XY[]=[[westLawn+.23,rear],[turn,rear],[turn,rear+.374],[bankCorner,shoulder(bankCorner)],
  [bankCorner,frontEdge],[westLawn+.23,frontEdge]]

function lawn(g:CourtGrade){
  const xs=[turn,-18.86,-15.76,-11.94,-8.87,-6.107,-4.541,bankCorner]
  const a=westLawn+.23
  const line=[rear,rear+.374,-34.2,-30.6,-28.1,frontEdge]
  const cap=(_u:number,v:number)=>blend(16.538,16.444,(v-rear)/(frontEdge-rear))
  g.pad([westLawn,a],line,cap,'curb',.77)
  // The grade field reserves 'step' for faces drawn by a separate
  // finish. Here they receive the lawn material in mstbCourt.
  g.pad([a,-36.55,-32.38,-27.45,turn],line,lawnY,'step')
  g.run(xs,wallLine,shoulder,top,'curb',false,.75)
  const between=(t:number)=>(u:number)=>blend(shoulder(u),frontEdge,t)
  for(let j=0;j<3;j++)g.run(xs,between(j/3),between((j+1)/3),lawnY,'step',false,j===0?.31:0)
}

const road=(u:number)=>-38.386+.3494*(u-4.189)
export const approachBeds:XY[][]=[
  [[-2.41,-37.44],[1.99,-37.44],[1.99,rampEdge(1.99)],[-2.41,rampEdge(-2.41)]],
  [[4.189,-38.386],[13.12,road(13.12)],[13.12,frontEdge],[arrival,frontEdge],[4.189,rampEdge(4.189)]],
  [[14.871,road(14.871)],[25.607,road(25.607)],[25.607,frontEdge],[14.871,frontEdge]],
  [[-15.76,-41.106],[-4.541,-37.44],[-4.541,rampEdge(-4.541)],[-15.76,rampEdge(-15.76)]],
]
const intoLot=(u:number,v:number)=>{
  const lip=16.252-.0075*(u-4.189)
  return blend(walkY(u,frontEdge),lip,(frontEdge-v)/(frontEdge-road(u)))
}

function diagonal(g:CourtGrade){
  const cols=[-18.86,-15.76,-11.94,-8.87,-6.107,-4.541,bankCorner]
  g.run(cols,rampEdge,wallLine,rampY,'walk',false,.87)
  const middle=[bankCorner,-2.41,0,1.99,4.189,6.096,arrival]
  g.run(middle,rampEdge,()=>frontEdge,rampY,'walk',false,.634)
  // The two central paths meet the diagonal. Two more run straight
  // between the trellis walk and the sidewalk beside the car park.
  for(const [l,r,lHeight,rHeight] of [[-4.541,-2.41,16.319,16.309],[1.99,4.189,16.24,16.27]]){
    const edge=(x:number)=>blend(lHeight,rHeight,(x-l)/(r-l))
    g.run([l,r],()=>-37.44,rampEdge,(u,v)=>blend(edge(u),rampY(u,rampEdge(u)),
      (v+37.44)/(37.44+rampEdge(u))),'walk',false,.76)
  }
  const outer=(x:number)=>blend(-41.106,-37.44,(x+15.76)/11.219)
  g.run([-15.76,-11.94,-8.87,-6.107,-4.541],outer,rampEdge,(u,v)=>
    rampHeights(u)+.037+.205*blend(0,1,(rampEdge(u)-v)/(rampEdge(u)-outer(u))),'earth',false,1.24)
  const island=(u:number,v:number)=>{
    const x=Math.min((u+2.41)/4.4,(1.99-u)/4.4)
    const y=blend(16.342,rampY(u,rampEdge(u)),(v+37.44)/(37.44+rampEdge(u)))
    return y+.234*Math.max(0,x)
  }
  g.run([-2.41,-.218,1.99],()=>-37.44,rampEdge,island,'earth',false,1.1)
  const toe=(u:number)=>Math.min(frontEdge,rampEdge(u))
  const field=(u:number,v:number)=>{
    const h=intoLot(u,v)
    return h+.159*Math.max(0,Math.min(1,(v-road(u))*.91,(toe(u)-v)*1.272))
  }
  for(const xs of [[4.189,5.937,arrival,10.554,13.12],[14.871,18.288,21.336,24.82,25.607]]){
    const at=(j:number)=>(u:number)=>blend(road(u),toe(u),j*.5)
    for(let j=0;j<2;j++)g.run(xs,at(j),at(j+1),field,'earth',false,1.345)
  }
  for(const xs of [[13.12,14.871],[25.607,27.467]])g.run(xs,road,()=>frontEdge,intoLot,'walk',false,1.343)
}

export function mstbApproach(g:CourtGrade){
  g.pad(stations.map(([x])=>x),[frontEdge,centreLine,backEdge],walkY,'walk')
  lawn(g)
  diagonal(g)
}
