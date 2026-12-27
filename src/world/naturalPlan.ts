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

// Photovoltaic rows run true east-west across the rotated plan. Each row
// lists the western end, eastern end and the elevation of its lower edge.
export const solarRows:[u:number,v:number,end:number,front:number,y:number][]=[
  ...([[1362,205,1597,428],[1300,245,1553,478],[1180,220,1512,510],[1135,268,1465,565],
    [1085,315,1415,608],[1105,420,1430,720],[1055,468,1385,768],[1095,590,1400,880],
    [1040,635,1370,940],[1060,745,1250,900],[1005,790,1180,960]] as const).map(([a,b,c,d])=>
      [a/30.83-49.6,b/30.83-23.9,c/30.83-49.6,d/30.83-23.9,labRoof+.57] as [number,number,number,number,number]),
  ...([[650,510,835,695],[595,560,780,745],[545,615,725,800],[490,665,672,855],
    [435,725,615,910]] as const).map(([a,b,c,d])=>
      [a/35.57-1.95,b/35.57-24.75,c/35.57-1.95,d/35.57-24.75,officeRoof+.57] as [number,number,number,number,number]),
  ...([[635,265,820,440],[580,315,765,490],[490,325,845,665],[440,380,795,715],
    [480,515,835,860],[425,565,785,895],[460,700,735,935],[405,755,685,1000]] as const).map(([a,b,c,d])=>
      [a/33.2+12.23,b/33.2-5.35,c/33.2+12.23,d/33.2-5.35,officeRoof+.57] as [number,number,number,number,number]),
]
