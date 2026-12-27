import type {XY} from './surveySites'

// Frederick Reines Hall, UCI 401. Both laboratory wings radiate from the
// centre of the entrance rotunda. The courtyard faces of the two wings meet
// that centre within a hand's width. `main` coordinates follow the long wing,
// `turned` ones the south wing, 10.0 degrees further round the same origin.
// Wall planes come from vertical 3DEP returns (rms 0.10 to 0.12 m).
export const D=Math.PI/180
export const turn=-.1748
const tc=Math.cos(turn),ts=Math.sin(turn)
export const turned=(u:number,v:number):XY=>[u*tc-v*ts,u*ts+v*tc]

export const court=.09,north=-22.32,west=4.4,step=42.12,east=52.13
export const tCourt=-.1,tNorth=4.32,tWest=-32.27,tStep=38.19,tSouth=44.9
export const nose={r:1.87,main:[48.4,-13.87] as XY,turned:[-13.97,44.43] as XY}

// The floors rise in equal steps of 4.28 m. The plaza is a storey above the
// service court, on the level of the second laboratory floor.
export const pitch=4.28
export const floors=[10.67,14.95,19.23,23.51,27.79,32.07]
export const footing=8.52,plaza=14.65,dock=9.95
export const head=3.2 // underside of every spandrel, above its floor
export const mainRoof=36.36,mainCap=36.6,screenTop=39.93
export const turnRoof=32.08,turnCap=32.38,turnScreen=36.78
export const annexRoof=18.64,annexCap=18.9
export const drumRoof=36.41,drumCap=36.73

// Open-topped equipment wells. The screens are flush with the walls below.
export const well={west:11.65,east:34.75,turned:24.35}

// The drum, canopy and storefront are concentric. The lantern is not. It
// sits 4.83 m along the bisector towards the front.
export const bisector=-139.99*D
export const bay=2*Math.PI/22
export const drum={r:13.95,glass:12.92,pier:1.36*D,mullion:.97*D,first:-4,last:4}
export const canopy={r:22.5,seat:22.05,low:19.13,high:22.06,soffit:18,ceiling:18.24}
export const storefront=14.2
export const lantern={u:-3.716,v:-3.083,r:5.65,cap:40.09,roof:39.82,chord:1.44}
// Azimuths at which a circle runs into the two wing walls.
export const mainEnd=(r:number)=>-Math.acos(west/r)
export const turnEnd=(r:number)=>turn-Math.PI-Math.asin(tNorth/r)
export const columns=[-3,-2,-1,0,1,2,3]

export const annex={west:29.59,east:51.38,south:25.52}

const arc=(c:XY,r:number,a:number,b:number,n:number)=>Array.from({length:n+1},(_,i):XY=>{
  const t=a+(b-a)*i/n
  return [c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)]
})
const T=(points:XY[])=>points.map(p=>turned(...p))
export const mainNose=arc(nose.main,nose.r,Math.PI/2,-Math.PI/2,10)
export const turnNose=arc(nose.turned,nose.r,Math.PI,0,10)

export const mainPlan:XY[]=[
  [west,court],[east,court],[east,-10.24],[48.1,-10.24],[48.1,-12],
  ...mainNose,[step,-15.74],[step,north],[west,north],
]
export const turnPlan:XY[]=[
  [tCourt,tNorth],[tWest,tNorth],[tWest,tStep],[-15.84,tStep],
  ...turnNose,[-12.1,41.1],[-10.35,41.1],[-10.35,tSouth],[tCourt,tSouth],
]
export const annexPlan:XY[]=[[annex.west,court],[annex.east,court],
  [annex.east,annex.south],[annex.west,annex.south]]
export const chamfer:[XY,XY]=[turned(tCourt,tNorth),[west,court]]

const ring=(r:number,n:number)=>arc([0,0],r,turnEnd(r),mainEnd(r),n)
export const drumPlan:XY[]=[...ring(drum.r,30),[west,court],turned(tCourt,tNorth)]
export const lobbyPlan:XY[]=[...ring(storefront,30),[west,court],turned(tCourt,tNorth)]

// Map outline including the covered portico.
export const reinesOutline:XY[]=[
  ...ring(canopy.r,24),[west,north],[step,north],[step,-15.74],...[...mainNose].reverse(),
  [48.1,-12],[48.1,-10.24],[east,-10.24],[east,court],[annex.east,court],
  [annex.east,annex.south],[annex.west,annex.south],[annex.west,court],[west,court],
  ...T([[tCourt,tNorth],[tCourt,tSouth],[-10.35,tSouth],[-10.35,41.1],[-12.1,41.1],
    ...[...turnNose].reverse(),[-15.84,tStep],[tWest,tStep],[tWest,tNorth]]),
]
export const columnAt=(k:number)=>bisector+k*bay
const post=(az:number):XY[]=>[[21.4,-.33],[22.25,-.33],[22.25,.33],[21.4,.33]].map(([r,t]):XY=>
  [r*Math.cos(az)-t*Math.sin(az),r*Math.sin(az)+t*Math.cos(az)])
export const reinesWalls:XY[][]=[
  mainPlan,T(turnPlan),lobbyPlan,annexPlan,...columns.map(k=>post(columnAt(k))),
]

// Punched windows, by distance along each wall. Runs of 3.345 m are centred
// on the long north face, and the raking photographs agree within 0.15 m.
export const unit=3.345
const series=(start:number,n:number,by=unit)=>Array.from({length:n},(_,i)=>start+by*i)
export const northWindows=series(2.06,11)
export const southWindows=series(45.67-13*unit,14)
export const endWindows=[1.74,5.16,8.59]
export const turnNorthWindows=series(3.85,5,3.31)
export const turnWestWindows=series(1.88,10)
export const turnEastWindows=series(2.06,12)
export const turnSouthWindows=series(2.28,4)

export const tan='#b7936b',cream='#e6d7bb',seam='#8d7051',grout='#b7a78c',deep='#cdbb9c'
export const red='#8c3b3a',redDark='#6d2d2e',clay='#97543f',glass='#33616c',frame='#46565a'
export const steel='#b4b9ba',casing='#cfcbbf',shadow='#5b4a3b',lamp='#fff1cf'
