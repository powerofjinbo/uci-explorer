import type {XY} from './surveySites'
import {rect} from './plazaPlan'

// Exterior wall returns fitted to each setback independently in a
// common frame. The 90 ft square to the east rises one storey above
// its east entrance, but three above the service side to the south.
export const floor=8.62,lowRoof=12.862,loParapet=13.823
export const middle=12.876,midRoof=16.948,midCap=17.071
export const upper=16.976,highRoof=21.112,highLip=21.203
export const west=-14.164,front=34.122,back=62.15
export const east=54.914,notch=27.506,start=37.088,end=64.52
export const head=28.995,westLip=6.108
export const westCore=-7.336,eastCore=-2.003
export const north=32.022,northReturn=21.09,northFoot=39.207
export const south=63.304,inside=53.907,elbow=14.177
export const eastWing=63.176,entry=40.382,exit=59.173
export const westRear=-11.206,rear=69.743,tail=65.412
export const plinth=41.334,highWest=-4.807
export const octX=12.475,octZ=42.946,apothem=5.762,cut=2.389
export const room101:XY[]=[
  [octX-apothem,octZ-cut],[octX-cut,octZ-apothem],
  [octX+cut,octZ-apothem],[octX+apothem,octZ-cut],
  [octX+apothem,octZ+cut],[octX+cut,octZ+apothem],
  [octX-cut,octZ+apothem],[octX-apothem,octZ+cut]
]
// There is open space between the classroom and the other ground
// floor wings. The upper floor spans this area on deep transfer beams.
export const high:XY[]=[
  [highWest,plinth],[octX-apothem,plinth],...room101.slice(4).reverse(),
  [octX+apothem,plinth],[notch,plinth],[notch,start],[east,start],
  [east,end],[notch,end],[notch,inside],[elbow,inside],[elbow,61.114],
  [.128,61.114],[.128,60.119],[eastCore,60.119],[eastCore,tail],
  [westCore,tail],[westCore,61.918],[highWest,61.918]
]
export const mid:XY[]=[
  [westCore,north],[northReturn,north],[northReturn,northFoot],[notch,northFoot],
  ...high.slice(8,high.length-1)
]
export const low:XY[]=[
  [west,front],[-3.401,front],[-3.401,60.307],[-4.672,60.307],
  [-4.672,61.932],[westCore,61.932],[westCore,65.226],[eastCore,65.226],
  [eastCore,rear],[westRear,rear],[westRear,back],[west,back]
]
export const entryBar:XY[]=[
  [westLip,head],[notch,head],[notch,45.695],[19.931,45.695],[19.931,35.714],[westLip,35.714],
]
export const rearBar:XY[]=[
  [eastCore,56.461],[14.148,56.461],[14.148,47.529],[notch,47.529],
  [notch,south],[eastCore,south]
]
export const oneWalls=[
  low,room101,entryBar,rearBar,rect(notch,start,east,end),
  rect(east,entry,eastWing,exit),rect(-1.989,49.389,10.606,54.547),
  rect(10.606,51.317,14.156,54.547),rect(westCore,60.307,-4.672,61.932),
  rect(25.864,45.695,notch,47.529)
]
export const oneOutline:XY[]=[
  [west,front],[westCore,front],[westCore,north],[westLip,north],[westLip,head],
  [notch,head],[notch,start],[east,start],[east,entry],[eastWing,entry],
  [eastWing,exit],[east,exit],[east,end],[notch,end],[notch,south],[eastCore,south],
  [eastCore,rear],[westRear,rear],[westRear,back],[west,back]
]
export const umber='#bb876a',sand='#dfcfb3',chalk='#e7dcc9',shadow='#644d41'
export const brown='#79372b',trim='#b29b80',brass='#b58d5e',soffit='#b9a789'
export const module=3.048,quarter=Math.PI/2
