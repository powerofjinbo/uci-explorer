import {profile} from './highBayGrade'
import type {XY} from './surveySites'
import {annexFloor,detachedFloor,trailerFloor} from './engineeringAnnexPlan'

// The long west seam is oblique. These are the actual breakpoints of the
// Rockwell path expressed on the annex axes, including the short kerb return.
export const westStops:XY[]=[
  [-15.01913,10.2853],[-14.76413,10.24],[-12.59014,10.4161],
  [-11.14514,10.53314],[-9.80114,10.64154],[-8.18414,10.77195],
  [-7.66614,10.81372],[-5.39714,10.97349],[-2.24915,11.20271],
  [-.74315,11.21197],[1.86285,11.352],[5.22985,11.49055],
  [8.19584,11.60968],[12.89384,11.67164],[18.38383,11.74844],
  [24.59983,11.82],[29.69282,11.941],[30.68682,12.03338],
  [33.72782,12.316],[37.50182,12.293],[41.98881,12.545],
]
export const westU=(v:number)=>-13.77879+.00137651*(v+15.01913)
const west=profile(westStops)
export const southV=41.87581782,eastU=39.55
// The last four metres tie into Engineering Gateway. The long reach follows
// the north edge of the laboratory apron to the walk east of the white roof.
export const southStops:XY[]=[
  [-13.70032,12.545],[-13.39529,12.181],[-10.24029,12.123],[-7.08529,12.111],
  [-3.93029,12.15],[-.17562,12.07795],[.82971,12.0599],[7.51751,12.05048],
  [8.02411,12.04759],[12.91371,11.976],[16.51878,11.61513],[18.32131,11.54362],
  [20.12385,11.50326],[21.92638,11.46404],[25.53145,11.39345],
  [26.60971,11.36974],[34.54411,11.18866],[35.65571,11.18747],
  [38.14918,11.20825],[39.95171,11.19282],
]
export const south=profile(southStops)
export const roadV=profile([[-13.77879,-15.01913],[-6,-15.247],[.2,-15.551],[8,-16.176],
  [12,-16.5],[15,-16.817],[20,-17.281],[24,-17.78],[30,-18.722],[35,-19.66],[eastU,-20.454]])
const roadY=profile([[-13.77879,10.2853],[-8,10.424],[-2,10.578],[4,10.682],[10,10.761],
  [13.4,10.765],[16.5,10.782],[22,10.809],[28,10.835],[34.4,10.78],[eastU,10.743]])

const blend=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t))
// Bare earth between the buildings. Keep the crown of the transverse
// asphalt path separate from the steeper bank at the north trailer wall.
const cross=[-12.7,-8,-2,.44,4.82,10.77,14.66,19.18,25.72,30.73,35.41,37.72,eastU]
const row=(ys:number[])=>profile(cross.map((u,i)=>[u,ys[i]]))
const rows:[number,ReturnType<typeof row>][]=[
  [-14.56,row([10.383,10.565,10.73,10.79,10.833,10.79,10.813,10.827,10.883,10.851,10.801,10.776,10.734])],
  [-12.535,row([10.819,11.06,11.18,11.24,11.18,11.1,10.91,10.929,11.02,10.971,10.783,10.776,10.761])],
  [-9.286,row([11.044,11.275,11.375,11.47,11.38,11.24,10.99,11.018,11.03,10.97,10.788,10.773,10.75])],
  [-6.81,row([11.183,11.276,11.33,11.43,11.43,11.25,11.048,11.055,11.08,10.974,10.803,10.777,10.742])],
  [0,row([11.365,11.441,11.452,11.45,11.351,11.266,11.179,11.201,11.09,10.951,10.803,10.778,10.746])],
  [5.458,row([11.582,11.68,11.591,11.474,11.382,11.299,11.188,11.076,10.983,10.901,10.782,10.779,10.755])],
  [8.956,row([11.902,12.021,11.652,11.477,11.435,11.335,11.172,11.058,10.979,10.934,10.782,10.795,10.782])],
  [10.38,row([11.98,11.987,11.621,11.476,11.388,11.244,11.147,11.063,10.974,10.93,10.782,10.813,10.77])],
  [11.866,row([11.721,11.63,11.485,11.399,11.329,11.207,11.129,11.031,10.961,10.911,10.738,10.713,10.639])],
  [12.975,row([11.65,11.587,11.45,11.394,11.28,11.181,11.129,11.051,10.938,10.845,10.7,10.669,10.596])],
  [13.921,row([11.658,11.599,11.522,11.499,11.423,11.234,11.241,11.151,11.094,11.012,10.677,10.706,10.621])],
  [14.825,row([11.69,11.603,11.549,11.562,11.567,11.496,11.399,11.381,11.272,11.111,10.688,10.742,10.651])],
  [18.56,row([11.731,11.662,11.579,11.502,11.4,11.38,11.31,11.19,11.156,10.96,10.758,10.908,10.87])],
  [23.64,row([11.762,11.73,11.65,11.64,11.53,11.46,11.341,11.306,11.235,11.123,10.881,10.988,10.971])],
  [29.18,row([11.791,11.885,11.736,11.7,11.62,11.55,11.46,11.41,11.295,11.155,10.924,11.03,10.932])],
  [33.004,row([12.362,12.22,11.981,11.867,11.74,11.654,11.542,11.459,11.378,11.231,10.983,11.117,11.108])],
  [34.641,row([12.359,12.2,11.96,11.874,11.725,11.611,11.555,11.442,11.374,11.212,10.991,11.058,11.095])],
  [36.604,row([11.952,12.01,11.99,11.853,11.741,11.681,11.556,11.462,11.375,11.21,11.025,11.045,11.059])],
  [39.102,row([12.127,12.155,12.13,12.035,12.03,11.686,11.571,11.49,11.372,11.245,11.06,11.075,11.071])],
  [40.186,row([12.164,12.081,12.077,12.043,12.041,11.765,11.607,11.496,11.361,11.26,11.096,11.111,11.109])],
  [southV,south],
]
export function ground(u:number,v:number) {
  if(u< -13.694)return west(v)
  if(v>=southV)return south(u)
  const edge=roadV(u),base=roadY(u)
  if(v<edge+.255)return blend(base,base-.036,(v-edge)/.255)
  if(v< -14.56)return blend(base-.036,rows[0][1](u),(v-edge-.255)/(-14.815-edge))
  for(let j=1;j<rows.length;j++){
    const [end,h]=rows[j]
    if(v>end)continue
    const [a,start]=rows[j-1]
    return blend(start(u),h(u),(v-a)/(end-a))
  }
  return south(u)
}

export const lowRamp=profile([[1.876,11.462],[3.671,11.361],[8.642,10.979],[11.132,10.789]])
export const highRamp=profile([[1.876,11.462],[4.82,11.668],[10.881,12.055]])
export const apron=(v:number)=>blend(12.055,annexFloor,(v+11.59)/2.304)
export const sideRamp=profile([[26.941,11.514],[30.78,11.273],[34.763,10.799]])
export const southRamp=profile([[3.861,trailerFloor],[6.624,12.203],[8.739,12.038]])

export type Flight={
  along:'u'|'v'
  start:number
  end:number
  left:number
  right:number
  low:number
  high:number
  count:number
}
// start and end are the bottom and top risers. The first and last landings
// have their own triangulation. N risers leave N-1 treads inside the opening.
export const flights:Flight[]=[
  {along:'v',start:-15.24,end:-13.066,left:12.876,right:14.223,low:10.795,high:12.055,count:8},
  {along:'u',start:9.011,end:7.401,left:9.944,right:11.401,low:11.247,high:annexFloor,count:6},
  {along:'v',start:-16.155,end:-15.038,left:20.936,right:22.871,low:10.829,high:11.514,count:4},
  {along:'v',start:7.184,end:6.455,left:20.927,right:22.26,low:11.021,high:detachedFloor,count:3},
  {along:'v',start:7.399,end:6.455,left:29.013,right:30.347,low:10.909,high:detachedFloor,count:4},
  {along:'u',start:8.968,end:7.507,left:34.176,right:36.213,low:11.657,high:trailerFloor,count:5},
  {along:'u',start:34.321,end:31.919,left:33.124,right:34.996,low:11.088,high:trailerFloor,count:8},
  {along:'v',start:40.685,end:40.29,left:-1.081,right:1.007,low:12.064,high:trailerFloor,count:2},
]
export const nosing=(f:Flight,j:number)=>f.start+j*(f.end-f.start)/(f.count-1)
export const tread=(f:Flight,j:number)=>f.low+(j+1)*(f.high-f.low)/f.count
