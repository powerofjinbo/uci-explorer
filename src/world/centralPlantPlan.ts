import type {XY} from './surveySites'

// Five map records share the number 902. Their roof and yard levels are
// distinct. Coordinates are metres along the two original hall axes.
export const centralFrame=[-360,-217,.54044] as const
export const plantIds={
  high:219171644, gable:219171645, bank:219171646, hall:219171647, shed:219171648
}
export type Footprint=[left:number,right:number,back:number,front:number]
export const shed:Footprint=[-26.247,-5.066,-51.588,-31.06]
export const hall:Footprint=[-29.757,-1.052,-20.331,34.904]
export const gable:Footprint=[-13.238,13.067,33.86,56.308]
export const ridgeV=45.106
export const ridge=5.395
export const gableHeight=(v:number)=>ridge-Math.abs(v-ridgeV)*(v<ridgeV?.08312:.08343)
export const shedHeight=(u:number,v:number)=>1.714+.04211*(u+15.6)+.00096*(v+41.5)
export const flue={u:7.922,v:49.302,top:17.392}

export type Group={
  bounds:Footprint, deck:number, skirt:number, cap:number, centre:number
  x:number[],v:number[],r:number, count:number, blades:number, guard:boolean
}
// Three modules at the lower walk step successively towards the tank.
// The two on the opposite side of the road sit on the high terrace.
export const banks:Group[]=[
  {bounds:[10.445,26.937,-50.503,-31.347],deck:7.338,skirt:7.68,cap:9.12,centre:8.277,
    x:[14.89,22.537],v:[-45.228,-35.964],r:2.879,count:8,blades:7,guard:false},
  {bounds:[11.338,27.83,-31.347,-11.727],deck:7.219,skirt:7.56,cap:9.02,centre:8.272,
    x:[15.66,23.453],v:[-26.316,-16.533],r:2.79,count:8,blades:8,guard:true},
  {bounds:[11.338,27.83,-11.727,4.493],deck:7.228,skirt:7.57,cap:8.99,centre:8.324,
    x:[15.58,23.437],v:[-7.683,.275],r:2.525,count:7,blades:8,guard:true}
]
export const southBank:Group={
  bounds:[16.545,33.595,38.865,47.786],deck:9.021,skirt:9.393,cap:10.773,centre:10.177,
  x:[20.936,29.208],v:[43.312],r:2.861,count:4,blades:6,guard:false
}
const corners=([a,b,c,d]:Footprint):XY[]=>[[a,c],[b,c],[b,d],[a,d]]
const bankOutline:XY[]=[[10.445,-50.503],[26.937,-50.503],[26.937,-31.347],
  [27.83,-31.347],[27.83,4.493],[11.338,4.493],[11.338,-31.347],[10.445,-31.347]]
export type Wing={
  id:number,base:number,roof:number,top:number,label:XY,outline:XY[],groundWalls?:XY[][]
}
export const plantWings:Wing[]=[
  {id:plantIds.high,base:1.519,roof:9.021,top:10.938,label:[25.07,43.326],outline:corners(southBank.bounds)},
  {id:plantIds.gable,base:-5.786,roof:ridge,top:flue.top,label:[-.087,45.088],outline:corners(gable),
    groundWalls:[corners(gable),corners([-27.074,-22.57,45.732,52.868]),corners([-22.57,-13.238,47.657,51.34])]},
  {id:plantIds.bank,base:-1.588,roof:7.338,top:10.526,label:[19.122,-23.09],outline:bankOutline},
  {id:plantIds.hall,base:-5.839,roof:2.798,top:6.323,label:[-15.404,7.287],outline:corners(hall),
    groundWalls:[corners(hall)]},
  {id:plantIds.shed,base:-5.846,roof:2.172,top:2.284,label:[-15.656,-41.324],outline:corners(shed)},
]
