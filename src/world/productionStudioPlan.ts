import {sign} from './cohenTheatrePlan'
import type {XY} from './surveySites'

// Production Studio (723). +u runs along the tall hall, +v towards Campus
// Drive. The angle comes from a joint fit of six wall planes. All heights
// use the terrain datum. The street photograph was resected on ten of these
// corners, so openings on the photographed walls share the same frame.
export const productionStudioAngle=1.1016
export const productionStudioFloor=-3.56
export const productionStudioFoot=-5

export const productionStudioHall={west:-17.72,east:17.66,north:-13.39,south:-.81}
export const productionStudioMid={west:9.33,east:21.51,north:1.55,south:12.66,rim:5.6}
export const productionStudioRed={south:13.96,rim:1.5}
export const productionStudioLowRim=3.36

// The street wall turns 8.7 degrees out of the grid.
const slope=.15362,offset=10.802
export const productionStudioTurn=Math.atan(slope)
export const productionStudioStreetV=(u:number,inside=0)=>slope*u+offset-inside*Math.hypot(1,slope)
const {west,east,north,south}=productionStudioHall,mid=productionStudioMid,red=productionStudioRed
export const productionStudioCorner:XY=[west,productionStudioStreetV(west)]
export const productionStudioStreetEnd:XY=[mid.west,productionStudioStreetV(mid.west)]
export const productionStudioStreetLength=Math.hypot(mid.west-west,productionStudioStreetEnd[1]-productionStudioCorner[1])

// Section of the hall's crown as [outward offset, height]. The wall flares
// below the fascia: laser returns stop at 4.2 and resume on the fascia, and
// the stains in the photograph bend with the cove.
export const productionStudioCove:XY[]=Array.from({length:7},(_,i):XY=>[.68*(i/6)**1.8,4.15+1.35*i/6])
export const productionStudioFascia={out:.74,low:5.5,high:6.17}
export const productionStudioMansard:XY[]=[
  [.74,6.17],[.65,6.27],[.52,6.37],[.3,6.43],[.05,6.51],[-.15,6.64],[-.35,6.82],[-.55,7.06],[-.75,7.28],[-.87,7.44],[-.9,7.46],
]
export const productionStudioCrest={inner:-1.02,top:7.46}

// Control heights of the coated hall roof, a least-squares fit to 4500
// returns with a median residual of 13 mm.
export const productionStudioRoofU=[west+1.02,-15,-9.3,9,15,east-1.02]
export const productionStudioRoofV=[north+1.02,-11.2,-9.15,-5.1,-2.9,south-1.02]
export const productionStudioRoofHeights=[
  [6.395,6.326,6.473,6.444,6.336,6.396],[6.312,6.304,6.405,6.392,6.283,6.337],
  [6.477,6.498,6.78,6.773,6.487,6.519],[6.473,6.469,6.752,6.739,6.452,6.505],
  [6.305,6.272,6.375,6.377,6.273,6.302],[6.374,6.301,6.441,6.46,6.309,6.355],
]
// Diagonals fall away from the crown in every quadrant.
export const productionStudioDiagonal=(i:number,j:number)=>(i<2)===(j<2)
export function productionStudioHallY(u:number,v:number){
  const U=productionStudioRoofU,V=productionStudioRoofV,H=productionStudioRoofHeights
  const cell=(a:number[],x:number)=>{
    let i=0
    while(i<a.length-2&&x>a[i+1])i++
    return i
  }
  const i=cell(U,u),j=cell(V,v),a=(u-U[i])/(U[i+1]-U[i]),b=(v-V[j])/(V[j+1]-V[j])
  const p=H[i][j],q=H[i+1][j],r=H[i+1][j+1],t=H[i][j+1]
  if(productionStudioDiagonal(i,j))return a>=b?p+a*(q-p)+b*(r-q):p+b*(t-p)+a*(r-t)
  return a+b<1?p+a*(q-p)+b*(t-p):r+(1-a)*(t-r)+(1-b)*(q-r)
}
export const productionStudioLowY=(u:number,v:number)=>2.4157-.00065*u-.01582*v
export const productionStudioMidY=(u:number,v:number)=>4.8186+.00088*u-.01658*v
export const productionStudioRedY=(u:number)=>1.107+.01573*u

// Openings. Heights of the windows fall on the 8 inch courses.
export const productionStudioWindow={w:.77,sill:-1.97,head:-.215,foot:-2.04}
export const productionStudioStreetWindows=[0,1,2,3,4].map(i=>2.09+1.622*i)
export const productionStudioWestWindows=[5.175,6.83]
export const productionStudioRedWindows=[14.5,16.1,17.7]
export const productionStudioLouvre={a:4.76,b:6.34,y:1.02,h:1.53}
// Loading doors. The west one is photographed. The other two are gaps in
// the wall returns with floor returns behind them; their heads follow it.
export const productionStudioDoorHead=2.47
export const productionStudioWestDoor={a:-7.84,b:-2.25}
export const productionStudioEastDoor={a:-10.2,b:-2.45}
export const productionStudioSlotDoor={a:17.95,b:21.15}
export const productionStudioCurtain=.26
export const productionStudioSideDoor={a:-9.26,b:-8.16,head:-1.44}
// Entry on the lane, also from floor returns behind the wall plane.
export const productionStudioEntry={a:10.1,b:11.85,sill:-3.66,head:-.215,depth:.3}

export const productionStudioDock={a:-24.6,b:west,from:-10.6,edge:-.8,top:-3.53,well:-4.77}
// The entry canopy continues over the lane to u 40.15, beyond this site.
// It is an open channel: top flange, web and a longer lower flange towards
// the street. Over the red storey the flanges are short, because the laser
// sees the roof below on both sides of the web.
export const productionStudioCanopy={from:2.74,to:21.75,back:12.9,web:12.98,crest:13.33,lip:13.62,low:sign.low,top:sign.top,slim:[12.95,13.1,13.2]}
export const productionStudioColumn={u:7.3,v:13.05,w:.16,d:.24}
export const productionStudioLadder={a:7.45,b:7.95,top:6.8}

const out=productionStudioFascia.out
export const productionStudioOutline:XY[]=[
  [west-out,north-out],[east+out,north-out],[east+out,south+out],[mid.west,south+out],
  [mid.west,mid.north],[mid.east,mid.north],[mid.east,red.south],[mid.west,red.south],
  productionStudioStreetEnd,productionStudioCorner,[west,south+out],[west-out,south+out],
]
const w=productionStudioWestDoor,e=productionStudioEastDoor,n=productionStudioSlotDoor,q=productionStudioEntry
const set=productionStudioCurtain,c=productionStudioColumn
export const productionStudioWalls:XY[][]=[
  [
    [west,north],[east,north],[east,e.a],[east-set,e.a],[east-set,e.b],[east,e.b],[east,south],
    [west,south],[west,w.b],[west+set,w.b],[west+set,w.a],[west,w.a],
  ],
  [[west,south],[mid.west,south],productionStudioStreetEnd,productionStudioCorner],
  [
    [mid.west,mid.north],[n.a,mid.north],[n.a,mid.north+set],[n.b,mid.north+set],[n.b,mid.north],
    [mid.east,mid.north],[mid.east,q.a],[mid.east-q.depth,q.a],[mid.east-q.depth,q.b],[mid.east,q.b],
    [mid.east,red.south],[mid.west,red.south],
  ],
  [[c.u-c.w/2,c.v-c.d/2],[c.u+c.w/2,c.v-c.d/2],[c.u+c.w/2,c.v+c.d/2],[c.u-c.w/2,c.v+c.d/2]],
]
