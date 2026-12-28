import type {XY} from './surveySites'
import {ecologyGrid,plan,metric} from './surveySites'
import {divisions,type Ground} from './studentGradeField'
import {profile,type CourtGrade} from './highBayGrade'
import {outer} from './ecologyWalk'
import {west,east,hall,north,south,terrace} from './merageTwoPlan'
import {campusGrid,southHead,southFoot,atV,interpolate,rect,type Bed} from './merageCampusPlan'

// Tie directly to the three flights already drawn by Social Ecology.
export const eco=(u:number,v:number)=>metric(campusGrid,...plan(ecologyGrid,u,v))
export const ecoToe=eco(outer.end,-13.319),ecoTop=eco(outer.end,outer.top)
export const westEdge=(v:number)=>atV(ecoToe,ecoTop,v)
export const mallEnd=23.078
export const turnX=(v:number)=>west-Math.max(0,v-7.319)**2*.0396
const mall=profile([[ecoTop[0],outer.upper],[-32.05,9.003],[-29.344,9.062],[-21.453,9.077],
  [-14.706,9.081],[-12.47,9.131],[-8.54,9.335],[.56,9.765],[8.82,10.191],
  [13.452,10.408],[16.845,10.623],[21.762,10.902],[hall.u,10.998]])
export const ringGrade:Ground=(x,z)=>mall(x)-(z-southFoot)*interpolate(.019,.001,(x+14.55)/19.5)
const landing=profile([[-30.31,10.286],[-24.508,10.321],[-18.45,10.365],[-10.611,10.303],
  [.86,10.34],[9.957,10.363],[13.452,10.408],[21.88,10.395],[hall.u,10.378]])
export const portico:Ground=(x,z)=>interpolate(terrace,landing(x),(z-south)/(southHead-south))
export const stairCount=9,stairEnd=13.452
export const stairZ=(i:number)=>southHead+(southFoot-southHead)*i/(stairCount-1)
export const stairY=(u:number,i:number)=>interpolate(landing(u),mall(u),i/stairCount)
export const stairBeds:Bed[]=[
  {name:'ring west',ring:rect(-25.692,12.733,-22.482,southFoot),height:()=>10.516},
  {name:'ring east',ring:rect(-17.067,12.733,-13.674,southFoot),height:()=>10.507},
]
export const stairBreaks=[[-25.692,-22.482],[-17.067,-13.674]] as const
export const stairZones=[[west,-25.692],[-22.482,-17.067],[-13.674,stairEnd]] as const

// The broad flight loses its last riser at the tree island. A shorter
// flight then climbs the other way. Five dark nosings on the 2024 aerial
// coincide with a 0.55 m rise across the 14.1–15.5 m laser section.
export const returnStart=16.861,returnCount=5
export const returnZ=(i:number)=>14.111+.352*i
export const ringLip=(x:number)=>southFoot+.005106*Math.max(0,x+6.532)**2
const innerFall=profile([[stairEnd,10.403],[returnStart,10.581],[18.228,10.723],[19.395,10.839],
  [20.578,10.916],[22.535,10.917],[24.155,10.923],[26.48,10.926],[hall.u,10.963]])
const outerFall=profile([[stairEnd,10.402],[returnStart,10.613],[18.228,10.672],[19.395,10.736],
  [20.578,10.803],[22.535,10.891],[24.155,10.996],[26.48,11.127],[hall.u,11.186]])
export const returnY=(x:number,i:number)=>interpolate(landing(x),innerFall(x),i/returnCount)
const upper:Ground=(x,z)=>interpolate(innerFall(x),outerFall(x),
  (z-returnZ(4))/(mallEnd-returnZ(4)))
const eastBorder:XY[]=[[19.226,16.943],[20.578,16.172],[22.535,16.318],[24.155,16.766],
  [25.642,17.456],[26.48,17.761],[hall.u,18.314]]
const mallBorder:XY[]=[[19.226,19.323],[20.578,19.922],[22.535,20.672],[24.155,21.361],
  [25.642,21.953],[26.48,22.122],[hall.u,22.948]]
const lawnStart=profile(eastBorder),lawnEnd=profile(mallBorder),firstEnd=17.821
const mulch:Ground=(x,z)=>upper(x,z)+.036
export const eastIsland:Bed={name:'terrace tree',ring:rect(stairEnd,returnZ(0),returnStart,firstEnd),
  height:(x,z)=>interpolate(10.431,mulch(x,z),(z-returnZ(0))/(firstEnd-returnZ(0)))}
export const eastWalkBed:Bed={name:'mall edge',ring:[...eastBorder,...mallBorder.slice().reverse()],height:mulch}
export const riseKnots=[returnStart,18.228,...eastBorder.map(p=>p[0])]
function ring(field:CourtGrade){
  const z=returnZ(0),top=returnZ(4)
  const entry:Ground=(x,v)=>interpolate(terrace,landing(x),Math.min(1,1.458*(v-south)/(z-south)))
  field.pad([stairEnd,...riseKnots],[south,10.902,11.714,12.754,z],entry,'walk',.433)
  field.slab(eastIsland.ring,eastIsland.height,'earth',.539)
  for(let i=0;i<returnCount;i++){
    const v=returnZ(i)
    field.skirt(riseKnots.map(x=>[x,v]),x=>returnY(x,i+1),.142)
    if(i+1<returnCount)field.run(riseKnots,()=>v,()=>returnZ(i+1),x=>returnY(x,i+1),'curb')
  }
  field.run([stairEnd,returnStart],()=>firstEnd,ringLip,upper,'walk')
  field.run(riseKnots.slice(0,3),()=>top,ringLip,upper,'walk')
  const stations=riseKnots.slice(2)
  field.run(stations,()=>top,lawnStart,upper,'walk')
  field.run(stations,lawnStart,lawnEnd,mulch,'earth',false,.295)
  field.run(stations,lawnEnd,ringLip,upper,'walk')
  field.run([stairEnd,...riseKnots],ringLip,()=>mallEnd,upper,'stone',false,.541)
  field.skirt([[returnStart,z],[returnStart,top],[returnStart,firstEnd]],upper,.333)
  const xs=divisions(ecoTop[0],stairEnd,2.475,
    [turnX(southFoot),-21.453,-14.706,-12.47,-8.54,-6.532,.56,8.82])
  field.run(xs,()=>southFoot,ringLip,ringGrade,'walk')
  field.run(xs,ringLip,()=>mallEnd,ringGrade,'stone',false,.707)
}

function stairs(field:CourtGrade){
  for(const [u,end] of stairZones){
    const left=(v:number)=>u===west?turnX(v):u
    const strips=divisions(u,end,2.076,[-12.47,-8.54,.56,8.82])
    for(let k=1;k<strips.length;k++){
      const edge=k===1?left:()=>strips[k-1],right=()=>strips[k]
      field.run([south,10.84,12.733,southHead],edge,right,portico,'walk',true,.491)
      for(let i=1;i<stairCount;i++){
        const low=stairZ(i-1),high=stairZ(i)
        field.run([low,high],edge,right,x=>stairY(x,i),'curb',true)
      }
      for(let i=0;i<stairCount;i++){
        const z=stairZ(i),a=edge(z),b=right()
        field.side([a,stairY(a,i),z],[b,stairY(b,i),z],
          Math.max(stairY(a,i)-stairY(a,i+1),stairY(b,i)-stairY(b,i+1))+.028)
      }
    }
  }
  for(const bed of stairBeds){
    const [a,,b]=bed.ring
    field.pad([a[0],b[0]],[south,a[1]],portico,'walk',.407)
    field.slab(bed.ring,bed.height,'earth',1.791)
  }
  field.pad([east,hall.u],[hall.v,south],()=>terrace,'walk',.827)
  ring(field)
}

const stairBank=profile([[-10,6.435],[-8.915,6.802],[-7.289,7.244],[-5.155,7.837],[-3.26,8.234],
  [-2.658,8.401],[-1.648,8.822],[.02,9.17],[1.779,9.498],[3.448,9.873],
  [5.637,10.231],[8.721,10.384],[10.84,10.125],[13.223,9.802],[15.2,9.628],[southFoot,9.278]])
const outerBank=profile([[north,6.444],[-9.741,7.004],[-2.143,7.172],[1.61,6.723],
  [3.421,6.76],[5.31,7.092],[8.31,7.633],[11.24,8.107],[13.713,8.982],[southFoot,9.063]])
const lowBank=profile([[north,6.444],[-9.719,6.834],[-8.87,7.094],[-4.399,7.191],[-1.321,7.371],
  [.92,7.724],[2.55,8.119],[4.338,7.98],[6.164,8.137],[8.982,8.44],[11.243,8.648],[14.39,9.144],[southFoot,9.104]])
const middleBank=profile([[north,6.418],[-9.376,6.991],[-6.451,8.061],[-3.874,8.264],[-1.21,8.761],
  [.41,9.046],[2.71,9.099],[5.358,8.896],[9.659,9.621],[12.373,9.532],[southFoot,9.124]])
const edgeBank=profile([[north,6.408],[-8.853,6.816],[-5.727,7.492],[-3.426,8.153],
  [-1.432,8.894],[.2,9.306],[3.623,9.897],[6.163,10.334],[8.04,10.531],[12.204,10.36],[southFoot,9.144]])
export const bankStations=[north,-9.741,-8.915,-7.289,-5.155,-3.874,-2.143,-1.21,.02,1.779,
  3.448,5.637,7.319,8.721,south,10.84,12.733,southHead,...Array.from({length:stairCount-1},(_,i)=>stairZ(i+1))]
export const bankGrade:Ground=(x,v)=>profile([[westEdge(v),outerBank(v)],[-34.879,lowBank(v)],[-33.153,middleBank(v)],
  [Math.min(-30.874,turnX(v)-.71),stairBank(v)],[turnX(v),edgeBank(v)]])(x)
export const sideBank:Bed={name:'west of 221',height:bankGrade,
  ring:[...bankStations.map((v):XY=>[westEdge(v),v]),...bankStations.map((v):XY=>[turnX(v),v]).reverse()]}

export function southCourt(field:CourtGrade){
  stairs(field)
  field.run([7.319,8.721,south],turnX,()=>west,()=>terrace,'walk',true,.53)
  const boundaries=[westEdge,()=>-34.879,()=>-33.153,(v:number)=>Math.min(-30.874,turnX(v)-.71),turnX]
  for(let k=1;k<boundaries.length;k++)
    field.run(bankStations,boundaries[k-1],boundaries[k],bankGrade,'earth',true,1.362)
}
