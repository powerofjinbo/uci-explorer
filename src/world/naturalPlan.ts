import type {XY} from './surveySites'

// Natural Sciences II, 402. A four-storey laboratory bar and a five-storey
// office wing meet at a round lobby. All coordinates are finished faces in
// the building frame, fitted to individual wall returns of the 3DEP scan.
// Storeys are exactly 15 feet and repeat in every ledge, landing and roof.
export const storey=4.572
export const levels=[0,1,2,3,4].map(i=>11.712+i*storey)
export const [ground,second,third,fourth,terrace]=levels
export const sills=[12.5,17.07,21.63,26.2]
export const heads=[14.86,19.63,24.19,28.76]
export const plinth=14.78
export const coping=30.79
export const labRoof=30.21,labCap=30.82
export const officeRoof=34.16,officeCap=34.82
export const footing=9.6

export const west=-43.556,north=-21.767,south=12.7,labEast=4.26
export const court=6.02,officeWest=19.35,east=41.69

// Three slanted walls. Their directions differ from the main grid.
export const northEast=(u:number)=>-7.47+.14295*u
export const linkFace=(u:number)=>-21.339+.14921*u
export const southFace=(u:number)=>40.358-.29205*u

// Curtain wall, awning, terrace storefront, canopy and granite blade are
// all concentric. Angles are degrees, clockwise from +u.
export const hub:XY=[19.378,-4.847]
export const drum=9.3,storefront=8.18,awning=12.95,eave=11.15,rim=16.87
export const blade=[16.02,16.8] as const,bladeTop=31.7
export function polar(r:number,degrees:number):XY {
  const t=degrees*Math.PI/180
  return [hub[0]+r*Math.cos(t),hub[1]+r*Math.sin(t)]
}
export const bearing=(u:number,v:number)=>Math.atan2(v-hub[1],u-hub[0])*180/Math.PI
// The drum springs from the slanted office wall and ends at the return of
// the link. Solve both intersections rather than repeat rounded values.
export function onDrum(r:number,k:number,c:number) {
  const [x,z]=hub,q=c-z,a=1+k*k,b=2*(k*q-x),d=x*x+q*q-r*r
  return (-b+Math.sqrt(b*b-4*a*d))/(2*a)
}
export const jointU=onDrum(drum,.14295,-7.47)
export const joint:XY=[jointU,northEast(jointU)]
export const linkEast=20.4
export const linkCorner:XY=[linkEast,linkFace(linkEast)]
export const drumWest:XY=[linkEast,hub[1]-Math.sqrt(drum**2-(linkEast-hub[0])**2)]
export const arcStart=bearing(...joint),arcEnd=bearing(...drumWest)
export function arc(r:number,from:number,to:number,n:number):XY[] {
  return Array.from({length:n+1},(_,i)=>polar(r,from+(to-from)*i/n))
}

// Folded outdoor stair. Landings alternate between both ends of the drum.
export const stair={
  start:-37.6,step:-47.6,edge:-56,spring:-58.2,far:-75.6,end:-88.6,
  split:14.72,outer:16.68,inner:13.25,
}
export const halfLandings=levels.slice(0,4).map(y=>y+2.286)

// Notched top storey over the north-east corner.
export const notchU=37.63,notchV=2.96
export const notch:XY[]=[[notchU,northEast(notchU)],[notchU,notchV],[east,notchV]]

// The second, open stair fills the south-west corner of the office wing.
export const annexU=23.9,annexV=25.35
export const annex:XY[]=[[18.82,25.42],[annexU,25.42],[annexU,33.9],[18.82,35.36]]
export const southEast:XY=[east,southFace(east)]

export const penthouse={a:-46,b:-25.62,v:-14.5,front:5,top:35.18}
export const screen={a:-40.35,b:-26.92,v:-13.32,front:3.46,top:36.33,gap:[-7.55,-1.55]}

// Full-height service bay in the western wall, below the penthouse.
export const serviceBay=[-12.5,-2.3] as const,serviceDepth=1.65

export const labWalls:XY[]=[[west,north],[labEast,north],[labEast,south],[west,south]]
export const lobbyWalls:XY[]=[
  [labEast,linkFace(labEast)],linkCorner,...arc(drum,arcEnd,arcStart,16),
  [east,northEast(east)],southEast,[annexU,southFace(annexU)],[annexU,annexV],
  [officeWest,annexV],[officeWest,court],[labEast,court],
]
export const naturalOutline:XY[]=[
  [west,north],[labEast,north],...lobbyWalls.slice(0,-6),
  southEast,[annexU,southFace(annexU)],[officeWest,southFace(officeWest)],
  [officeWest,court],[labEast,court],[labEast,south],[west,south],
]
export const naturalWalls:XY[][]=[labWalls,lobbyWalls]

// Regular eleven-foot laboratory bays, centred on the bar.
export const labBay=3.353
export const labBays=Array.from({length:14},(_,i)=>(west+labEast)/2+(i-6.5)*labBay)

// Photovoltaic rows run true east-west across the rotated plan. The scan
// resolves each row separately: offset across the rows and both ends along
// them, in axes turned by the fitted angle of that array. The centres are
// kept and the direction is regularised to the common east-west bearing.
type Row=[u:number,v:number,end:number,front:number,y:number]
const eastWest=.7786
const array=(angle:number,roof:number,rows:[across:number,from:number,to:number][]):Row[]=>rows.map(([q,a,b])=>{
  const t=(a+b)/2,h=(b-a)/2,u=t*Math.cos(angle)-q*Math.sin(angle),v=t*Math.sin(angle)+q*Math.cos(angle)
  const x=h*Math.cos(eastWest),z=h*Math.sin(eastWest)
  return [u-x,v-z,u+x,v+z,roof+.52]
})
export const solarRows:Row[]=[
  ...array(.76,labRoof,[[-8.43,-16.4,-5.95],[-6.21,-16.5,-5.95],[-4.05,-20.1,-6.1],[-1.85,-19.9,-3.3],
    [.22,-19.6,-6],[2.44,-17.2,-3.35],[4.56,-17.2,-3.25],[6.72,-13.8,-.55],[8.92,-13.8,0],
    [10.99,-11,-3.1],[13.23,-10.5,-4.2]]),
  ...array(.761,officeRoof,[[-18.36,4.75,11.35],[-16.23,4.35,11.2],[-14.04,4.45,11.3],[-11.85,4.2,11.2],
    [-9.8,4.25,11.3]]),
  ...array(.796,officeRoof,[[-20.52,22.2,30.2],[-18.3,23.35,30.25],[-16.21,21.7,35.75],[-14,21.7,35.85],
    [-11.89,25.45,39.6],[-9.74,25.3,39.55],[-7.57,28.9,39.7],[-5.41,28.9,39.5]]),
]
