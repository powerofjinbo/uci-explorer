import type {XY} from './surveySites'
import {rect} from './plazaPlan'

// Social and Behavioral Sciences Gateway, UCI 214. The two long elevations
// are parallel. The tower, its stairs, and the glazed lobby have other axes.
// All elevations refer to the campus datum, including the low service court.
export const west=-45.959,east=43.873,meet=-6.022,corner=-4.732
export const nw=-8.26,ne=-12.582,sw=14.289,se=8.915
export const court=5.908,service=1.996,head=9.589,bridge=14.201
export const slab=[10.677,14.791,18.904,23.018]
export const sills=slab.map(y=>y+.782)
export const shoulder=23.779,roofY=27.383,cap=27.649
export const westHigh=-42.477,eastHigh=40.963
export const westUpper=westHigh-.754,eastUpper=eastHigh+.762
// On the dining side the spandrels sweep out by 88 cm to meet the
// stair. A fit to the sill bands and a separate fit to the glazing give
// essentially the same curvature. Individual panes follow straight chords.
export const diningEnd=-5.935
export const eastSteps={front:ne,landing:4.494,end:diningEnd-ne,half:.822}
export const westSteps={front:8.614,landing:4.996,end:7.341,half:.822}
export const diningX=(v:number)=>east+.006172*Math.min(0,v-6.028)**2
export const diningPier=[-5.399,1.966]
export const gatewayPlan:XY[]=[
  [west,nw],[meet,nw],[meet,ne],[east,ne],[east,diningEnd],
  ...[diningEnd,-3.525,-.802,1.97,4.573,6.028].map((v):XY=>[diningX(v),v]),[east,se],[corner,se],[corner,sw],[west,sw]
]
export const crownPlan:XY[]=[
  [westUpper,nw-.732],[meet-.752,nw-.732],[meet-.752,ne-.779],
  [eastUpper,ne-.779],[eastUpper,se+.818],[corner+.723,se+.818],
  [corner+.723,sw+.851],[westUpper,sw+.851],
]
export const highPlan:XY[]=[
  [westHigh,nw],[meet,nw],[meet,ne],[eastHigh,ne],[eastHigh,se],
  [corner,se],[corner,sw],[westHigh,sw]
]
export const eastReturn=40.406
export const arcadeFront=5.677,arcadeBack=-9.867
export const glassStart=5.325,post=6.021
export const moduleWidth=9.144
export const piers=[12.974,17.546,22.118,26.69,31.262,35.834,40.406]
export const front=[post,...piers,43.213]
export const back=[-5.314,-.742,3.83,8.402,...piers,43.213]
export const jamb=(u:number)=>u===43.213?.66:u===post?.696:.795
export const rearLedge=-14.783
// Void on the south is two levels high. The north entry is beneath
// the western bar. Ground walls stop at the actual occupied spaces.
export const lobbyPlan:XY[]=[
  [-13.857,-5.768],[meet,-5.768],[meet,arcadeBack],[glassStart,arcadeBack],
  [glassStart,se],[1.414,5.401],[-3.392,8.067],[corner,8.067],[corner,sw],
  [-13.857,sw],
]
export const gatewayWalls:XY[][]=[
  rect(west,nw,rearLedge,sw),rect(rearLedge,-5.768,-13.857,sw),
  lobbyPlan,rect(glassStart,arcadeBack,eastReturn,arcadeFront),
  ...diningPier.map(v=>rect(diningX(v)-1.17,v-.562,diningX(v),v+.562)),
  rect(west-3.708,-1.896,west+.152,8.533),rect(43.842,ne,48.418,-5.966),
  rect(corner,13.413,corner+.638,14.179),
]
for(const sign of [1,-1]){
  const start=sign>0?se:ne
  for(const x of sign>0?front:back){
    const r=jamb(x)
    gatewayWalls.push(rect(x-r,Math.min(start,start-sign*1.086),x+r,Math.max(start,start-sign*1.086)))
  }
}
export const plantRooms=[
  {a:-28.569,b:-11.038,v:.336,d:8.979,top:31.069},
  {a:5.352,b:22.039,v:-6.914,d:-.368,top:31.15},
]
export const canopyPlan:XY[]=[[-5.699,2.965],[3.625,15.594],[-5.699,22.221]]
export const southSlope=(x:number,z:number)=>30.093+.009212*x+.016863*z
export const towerT=-.613
export const gold='#cc9b71',honey='#d7a879',clay='#c48d64',sienna='#a85038'
export const shadow='#574337',rust='#85432f',reveal='#72503a',almond='#ecd6b7'
export const ivory='#efe7d6',pearl='#dfdbd0',white='#e6e2d6'
export const zinc='#b8b9b5',rail='#afb4b3',bronze='#54453d'
export const dark='#24353d',navy='#263745',glazing='#36505a'

