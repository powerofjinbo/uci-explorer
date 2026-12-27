import {croulGrid,highBayGrid as grid,metric,plan,type XY} from './surveySites'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {east,highBaySteps as stair,north,returnU,returnV,south,west,yard} from './highBayPlan'

export const highBayField=new CourtGrade()
const g=highBayField
const blend=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
const lane=-23.2,bank=14.96,trench=14.76,toe=-12.66,limit=24.62
const curb=13.33,wall=14.39,pen=yard.partition
export const apronEdge=-17.92
const slope=profile([[-23.2,11.42],[-20.5,11.45],[-17.54,11.49],[-13,11.69],
  [-10.68,11.767],[-5,11.792],[3,11.788],[12,11.746],[14.76,11.742]])
const drain=profile([[-23.2,11.617],[-17.54,11.546],[-14.6,11.542],[-8,11.61],
  [-4,11.62],[6,11.66],[11.5,11.64],[14.76,11.73]])
const edge=profile([[-23.2,11.697],[-17.54,11.635],[west,11.713],[-8.99,11.743],
  [-6.12,11.748],[-4.25,11.733],[1.3,11.729],[8.7,11.691],[returnU,11.701],[trench,11.74]])
export function apronLevel(u:number,v:number){
  if(v<toe)return blend(slope(u),drain(u),(v-apronEdge)/(toe-apronEdge))
  return blend(drain(u),edge(u),(v-toe)/(north-toe))
}

function approach(){
  const xs=[lane,-20.5,pen,-14.6,-13,west,-8.99,-6.12,-5,-4.25,1.3,3,6,8.7,11.5,12,returnU,trench]
  g.pad(xs,[apronEdge,-16.46,-15.14,-13.48,toe,-11.87,north],apronLevel,'road')
  // A channel below the bank continues behind the setback. The low
  // longitudinal point is distinct in the returns near v = -8.9.
  const channel=profile([[north,11.701],[-9.58,11.687],[-8.89,11.582],[-8.21,11.664],[returnV,11.708]])
  g.pad([returnU,trench],[north,-9.58,-8.89,-8.21,returnV],(u,v)=>
    channel(v)+.039*(u-returnU)/(trench-returnU)*Math.max(0,(-9.58-v)/1.46),'walk')
  // The two-metre rise immediately beside the channel needs an exposed
  // retaining face, even where the bare-earth grid rounds off the bank.
  const cols=[bank,16.2,17.42,19.35,20.7,21.58,east,limit]
  const rows=[toe,-11.2,-10.6,-10.1,-9.52,-8.51,-7.3,returnV]
  const heights=[
    [11.77,11.91,12.05,11.94,11.69,11.69,11.7,11.72],
    [11.82,12.15,12.39,12.45,12.32,12.17,11.89,11.77],
    [11.92,12.21,12.46,12.57,12.73,12.62,12.31,12.28],
    [12.02,12.35,12.58,12.73,12.89,12.85,12.73,12.7],
    [12.48,12.57,12.83,12.92,13.01,12.98,12.88,12.97],
    [12.91,13.19,13.16,13.46,13.5,13.52,13.53,13.41],
    [13.54,13.66,13.83,13.79,13.81,13.94,13.91,13.96],
    [13.97,14.01,14.03,14.07,14.1,14.07,14.067,14.074],
  ]
  g.pad([trench,bank],rows,(_u,v)=>heights[rows.indexOf(v)][0]+.097,'curb',2.84)
  g.pad(cols,rows,(u,v)=>heights[rows.indexOf(v)][cols.indexOf(u)],'earth')
  g.pad([east,limit],[returnV,-1,5,south],(u,v)=>14.067+.004*(u-east)+.002*(v-returnV),'earth')
}

// A second, much narrower change of level lies between the two west
// screens. The five risers interpolate the measured 0.74 m difference.
export const westRise={a:-19.097,b:pen,v:1.79,d:3.19,low:11.945,high:12.687,n:5}
const laneY=profile([[north,11.698],[-9.15,11.817],[-5.66,11.936],[-2,12.052],[3,12.286],
  [8,12.448],[yard.end,12.52]])
function enclosure(){
  const t=westRise
  const entry=profile([[north,11.635],[-8.83,11.726],[-5.67,11.857],[yard.start,11.92],[t.v,t.low]])
  const rise=profile([[t.d,t.high],[7.25,12.737],[south,12.748]])
  g.pad([pen+yard.thick,west],[north,-4,3,south],(_u,v)=>11.71+.0024*(v-north),'road')
  g.pad([lane,-23.04],[north,-9.15,-5.66,-2,3,8,south],(_u,v)=>laneY(v)+.052,'curb')
  g.pad([-23.04,yard.outer],[north,-9.15,-5.66,-2,3,8,south],(_u,v)=>laneY(v),'earth')
  g.pad([yard.outer,-21.36],[north,-9.15,-5.66,yard.start],(_u,v)=>laneY(v),'earth')
  g.pad([-21.36,pen],[north,-8.83,-5.67,yard.start],(u,v)=>entry(v)+.011*(pen-u),'walk')
  g.pad([yard.outer,t.a,pen],[yard.start,-.54,t.v],(_u,v)=>entry(v),'road')
  g.pad([yard.outer,t.a],[t.v,t.d],()=>t.high,'curb',1.12)
  for(let i=0;i<t.n;i++){
    const v=t.v+(t.d-t.v)*i/t.n
    g.pad([t.a,t.b],[v,v+(t.d-t.v)/t.n],()=>t.low+(t.high-t.low)*(i+1)/t.n,'stone',.27)
  }
  g.pad([yard.outer,-19.22,pen],[t.d,7.25,south],(_u,v)=>rise(v),'road')
}

const bedStart=-17.54,bedEnd=9.84
const roadY=profile([[-23.2,12.611],[-20,12.618],[-17.54,12.636],[-13,12.719],[-9,12.733],
  [-4,12.748],[0,12.793],[4.5,12.793],[8.26,12.808],[12.73,12.828],[wall,12.851]])
const soil=profile([[bedStart,12.693],[-13,12.76],[-9,12.818],[-4,12.831],
  [0,12.874],[4.5,12.917],[8.26,12.96],[bedEnd,12.982]])
const southY=(u:number,v:number)=>blend(soil(u)+.094,roadY(u)+.088,(v-south)/(curb-south))
export const highBayBeds:XY[][]=[
  [[bedStart,11.17],[bedEnd,11.17],[bedEnd,stair.d],[bedStart,stair.d]],
  [[-23.04,north],[-21.36,north],[-21.36,yard.start],[yard.outer,yard.start],[yard.outer,south],[-23.04,south]],
  [[bank,toe],[limit,toe],[limit,south],[east,south],[east,returnV],[bank,returnV]],
]
function verge(){
  const xs=[bedStart,-13,-9,-4,0,4.5,8.26,bedEnd]
  const {a,b,v,d,low,high,n}=stair,run=(b-a)/(n-1)
  // The hedge ends just short of the lower landing.
  g.pad(xs,[v,11.17],southY,'curb')
  g.pad(xs,[11.17,d],(u,z)=>southY(u,z)-.085,'earth')
  g.pad([bedEnd,a],[v,d],(u,z)=>blend(southY(u,z),low,(u-bedEnd)/(a-bedEnd)),'stone')
  g.pad([...xs,a,wall],[d,curb],(u,z)=>blend(southY(u,d),roadY(u)+.084,(z-d)/(curb-d)),'curb')
  g.slab([[lane,south],[bedStart,south],[bedStart,curb],[-21.48,curb]],(u,z)=>
    blend(12.52+.04*(u-lane),roadY(u)+.048,(z-south)/(curb-south)),'walk')
  const end=profile([[-21.48,12.757],[-13,12.81],[-9,12.852],[-4,12.862],[0,12.84],
    [8.26,12.844],[12.73,12.925],[wall,12.969]])
  g.pad([-21.48,...xs,a,wall],[curb,15.13,17.66],(u,z)=>
    blend(roadY(u),end(u),(z-curb)/(17.66-curb)),'stall')
  for(let i=0;i<n;i++)g.pad([a+i*run,a+(i+1)*run],[v,d],()=>low+(i+1)*(high-low)/n,'step',0)
}

function landing(){
  const {a,b,d,n,high}=stair,start=b+(b-a)/(n-1)
  const lip=profile([[wall,13.97],[start,13.97],[15.44,13.965],[17.82,14.01],[20.31,14.068],[limit,14.092]])
  const level=(u:number,v:number)=>blend(lip(u)+.044,lip(u),(v-south)/(d-south))
  const xs=[start,15.44,17.82,20.31,east,limit]
  g.pad(xs,[south,d],(u,v)=>u===start?high:level(u,v),'stone',1.55)
  // Meet the service slab in the Croul grid. The enclosure projects
  // 0.9 m beyond that slab and remains entirely outside this pavement.
  const corner=(u:number,v:number)=>metric(grid,...plan(croulGrid,u,v))
  const l=corner(-25.75,-23),r=corner(-21.4,-23),outer=corner(-21.4,-23.9)
  const end=corner(-16.6,-23.9)
  const edge:XY[]=[[wall,17.66],l,r,outer,end,[limit,end[1]]]
  const padY=(u:number,v:number)=>{
    const [x,z]=metric(croulGrid,...plan(grid,u,v))
    const y=14.13+.005*(x+21)+.02*(z+20)
    return blend(lip(u),y,Math.min((v-d)/2.2,(u-wall)/1.622))
  }
  g.slab([[wall,d],...xs.map((u):XY=>[u,d]),...edge.reverse()],padY,'walk',1.56)
}
approach()
enclosure()
verge()
landing()
export const {level:highBayLevel,under:underHighBay}=courtSurface(g,grid,36)
