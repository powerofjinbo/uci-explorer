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
export const hub:XY=[18.93,-4.812]
export const drum=9.78,storefront=8.627,awning=13.065,eave=11.79,rim=17.19
export const blade=[16.085,16.813] as const,bladeTop=31.7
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
  start:-36.795,step:-46.89,edge:-55.32,spring:-57.85,far:-75.36,end:-87.47,
  split:14.894,outer:16.775,inner:13.372,
}
export const halfLandings=levels.slice(0,4).map(y=>y+2.286)

// Notched top storey over the north-east corner.
export const notchU=37.63,notchV=2.96
export const notch:XY[]=[[notchU,northEast(notchU)],[notchU,notchV],[east,notchV]]

// The second, open stair fills the south-west corner of the office wing.
export const annexU=23.9,annexV=25.35
export const annex:XY[]=[[18.707,25.35],[annexU,25.35],[annexU,33.965],[18.707,35.479]]
export const southEast:XY=[east,southFace(east)]

export const penthouse={a:-46,b:-25.592,v:-14.659,front:5.022,top:35.18}
export const screen={a:-40.277,b:-26.908,v:-13.3,front:3.472,top:36.33,gap:[-7.196,-1.785]}

// Full-height service bay in the western wall, below the penthouse.
export const serviceBay=[-12.5,-2.3] as const,serviceDepth=1.65

// The reflected ceiling plans independently resolve 9.78 m to the glass.
// The extruded wall stops at the backs of the visible lobbies. A thin
// curved curtain and its openings are checked per floor by naturalTwoSite.
export const moduleAngle=5.265
export const curtainAngles=[arcStart,...Array.from({length:17},(_,i)=>.205+moduleAngle*(1-i)),arcEnd]
export const lobbyGlass=curtainAngles.map(t=>polar(drum,t))
export const entryPanes=[5,7] as const,landingPanes=[10,12] as const
export const paneMid=([a,b]:readonly [number,number])=>(curtainAngles[a]+curtainAngles[b])/2
export const doorAngle=paneMid(entryPanes),landingAngle=paneMid(landingPanes)
export const landingR=6.277
export const stepBackAngle=curtainAngles[9]
export const interiorPoint=(u:number,v:number):XY=>[hub[0]+u,hub[1]+v]
export const lobbyColumns:[XY,XY]=[interiorPoint(4.696,-3.691),interiorPoint(7.473,-5.874)]
// Short returns down the adjacent corridors keep the circulation visible
// through the west and south openings. Their blind ends are inferred.
export const lobbyReturn:XY[]=[
  interiorPoint(1.19,-7.36),interiorPoint(.9,-7.36),interiorPoint(.9,-8.58),
  interiorPoint(-.63,-8.58),interiorPoint(-.63,-4.88),interiorPoint(-4.42,-4.88),
  interiorPoint(-4.42,-2.82),interiorPoint(-2.16,-2.82),...arc(3.42,-137,-201,8),
  interiorPoint(-2.92,2.21),interiorPoint(-1.41,3.03),interiorPoint(-1.41,4.72),
  interiorPoint(.96,4.72),interiorPoint(.96,3.21),interiorPoint(2.85,3.21),
  interiorPoint(2.85,1.34),interiorPoint(4.86,1.34),interiorPoint(4.86,.709),
]
export const overlook=arc(landingR,arcStart,stepBackAngle,12)
export const lobbyFloors:XY[][]=levels.slice(0,4).map((_,i)=>[
  ...lobbyReturn,...(i===1?[...overlook,...lobbyGlass.slice(9)]:lobbyGlass),
])
export const labWalls:XY[]=[[west,north],[labEast,north],[labEast,south],[west,south]]
const labEdge:XY=[labEast,linkFace(labEast)]
const reverseArc=lobbyGlass.slice().reverse()
const officeEdge:XY[]=[
  [east,northEast(east)],southEast,[annexU,southFace(annexU)],[annexU,annexV],
  [officeWest,annexV],[officeWest,court],[labEast,court],
]
export const lobbyWalls:XY[]=[labEdge,linkCorner,...reverseArc,...officeEdge]
export const naturalOutline:XY[]=[
  [west,north],[labEast,north],labEdge,linkCorner,...reverseArc,
  ...officeEdge.slice(0,3),[officeWest,southFace(officeWest)],
  [officeWest,court],[labEast,court],[labEast,south],[west,south],
]
export const naturalWalls:XY[][]=[
  [[west,north],[labEast,north],[labEast,south],[west,south],
    [west,serviceBay[1]],[west+serviceDepth,serviceBay[1]],[west+serviceDepth,serviceBay[0]],[west,serviceBay[0]]],
  [labEdge,linkCorner,drumWest,...lobbyReturn,joint,...officeEdge.slice(0,6),
    [18.31,court],[18.31,court-.62],[5.31,court-.62],[5.31,court],[labEast,court]],
]

// The tread origins and the collision profile share a single survey in
// both stair towers. Thirteen runs plus the landing make fourteen rises.
export const runs=13,halfRise=storey/2,riser=halfRise/(runs+1)
export const stairLane=blade[0]-.08
export const annexStairPlan={l:officeWest+.12,r:annexU,mid:21.62,near:27.62,far:31.72}
export const annexEdge=(u:number)=>southFace(u)-.12
export const entryStation=polar(drum+.214,curtainAngles[7]-.86)
export const headerPosts=[polar(stair.split,stair.spring-.2),polar(stair.split,stair.far-.9)]
export const landingTable=polar(14.054,-40.9)
export const jambPier=polar(drum+.32,stair.start-1.3)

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
