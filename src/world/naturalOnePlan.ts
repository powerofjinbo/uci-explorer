// Natural Sciences I in the grid of its long laboratory wing, in metres.
// Wall planes are joint fits to individual 3DEP returns. The entrance wing
// is turned eleven degrees, while the south pavilion follows the main grid.
export type P=[number,number]

export const naturalAngle=-.6307,wingTurn=.191
const c=Math.cos(wingTurn),s=Math.sin(wingTurn)
// Plan position of a point given along and across the turned north wing.
export const onWing=(a:number,b:number):P=>[a*c-b*s,a*s+b*c]
export const toWing=(u:number,v:number):P=>[u*c+v*s,v*c-u*s]

export const main={w:-41.485,e:6.671,n:-12.195,s:22.328}
export const pavilion={w:10.29,s:17.62,e:34.76}
export const wing={w:19.642,e:48.05,n:-32.177,s:-12.86}
// Tall slots separate the two gables at both ends of the main wing.
export const slot={n:4.1,s:6.05,back:-38.2}

// The site falls one full storey from the entrance to the car park.
export const lowGrade=6.8,entry=11.36,roof=25.3,parapet=26.2,mainParapet=26.93
export const floors=[6.8,11.38,15.95,20.53]
// Sill and head of the openings on each floor. Laser returns resolve the
// sills. The heads were resected from the 2011 entrance photograph.
export const sills=[8.08,12.35,16.92,21.47]
export const heads=[10.8,14.98,19.55,24.4]
export const ledge=12.17

// Shallow steel barrel over the plant floor, fitted to 7048 returns.
export const vault={v:5.107,R:50.68,crown:29.947,n:-6.1,s:16.25,w:-41.62,e:6.76}
export const vaultY=(v:number)=>vault.crown-vault.R+Math.sqrt(vault.R**2-(v-vault.v)**2)
export const plantWall={n:-4.5,s:14.75}
export const wells=[{w:-38.1,e:-21.1},{w:-14.05,e:3.3}],wellSide={n:3.1,s:7.05}

// Concentric entrance hall: concrete drum, lobby glass and sunshades.
export const divisions=24
export const hall={u:41.5,v:4.72,face:10.5,back:11.03,glass:7.7,upper:11.05,room:12.6}
export const round=(r:number,a:number):P=>[hall.u+r*Math.cos(a),hall.v+r*Math.sin(a)]
// The drum meets the pavilion and the end wall of the turned wing.
export const arcStart=Math.acos((pavilion.e-hall.u)/hall.face)
export const arcEnd=2*Math.PI+wingTurn+Math.asin((wing.s+hall.u*s-hall.v*c)/hall.face)
export const arc=(r:number,n:number,a=arcStart,b=arcEnd):P[]=>
  Array.from({length:n+1},(_,i)=>round(r,a+(b-a)*i/n))
export const shades=[{y:15.38,r:6.3,back:7.6},{y:19.97,r:6.2,back:7.6},{y:23.76,r:9.3,back:10.5}]
// Two pairs of doors on the axis of the photographed approach.
export const doorCells=[7,8]

// The glazed link crosses the open court between the two buildings. Its
// floor is one storey above the ground, and nothing divides the height.
export const link={n:3.61,s:6.33,e:16.2,beam:24.4,deck:11.38,landing:2.05}
export const undercroft={e:19,s:9.7,soffit:10.95}
// Assumed support below the overhanging corner. No image shows it.
export const pier:P[]=[[10.32,6.36],[10.92,6.36],[10.92,6.96],[10.32,6.96]]
export const wingSW=onWing(wing.w,(link.n-wing.w*s)/c)
export const wingNW=onWing(wing.w,wing.n),wingNE=onWing(wing.e,wing.n),wingSE=onWing(wing.e,wing.s)

// Open stair beside the north-east corner. The flat roof overhangs the
// screen wall on two sides.
export const stair={w:38.26,n:-36.283,eave:37.7,lip:-36.93,roof:24.69,coping:21.97}

// Single-storey plant room below the west terrace, with a half-round end.
export const annex={w:-46.18,e:-33,n:16.05,roof:13.46,rim:14.45,u:-39.59,v:25.62,r:6.59}
const bow=Array.from({length:19},(_,i):P=>{
  const a=Math.PI*(1-i/18)
  return [annex.u+annex.r*Math.cos(a),annex.v+annex.r*Math.sin(a)]
})
export const annexOutline:P[]=[
  [main.w,annex.n],[annex.w,annex.n],...bow,[annex.e,main.s],[main.w,main.s],
]

// Openings on the long fronts repeat on a 22-foot bay about the middle.
export const bay=6.72
export const mainOutline:P[]=[
  [main.w,main.n],[main.e,main.n],[main.e,main.s],[main.w,main.s],
  [main.w,slot.s],[slot.back,slot.s],[slot.back,slot.n],[main.w,slot.n],
]
const front=(r:number)=>arc(r,24).reverse()
const lobbyEnd=round(hall.face,arcEnd),lobbyStart=round(hall.face,arcStart)
const eastFront=[wingSE,lobbyEnd,...front(hall.glass),lobbyStart,[pavilion.e,pavilion.s],[pavilion.w,pavilion.s]] as P[]
// Walls that meet the ground. Visitors can walk under the link and the
// north-west corner of the pavilion at the lower level.
export const eastWalls:P[]=[
  [pavilion.w,undercroft.s],[undercroft.e,undercroft.s],[undercroft.e,link.n],wingSW,wingNW,wingNE,...eastFront,
]
export const stairWalls:P[]=[
  onWing(stair.w,wing.n),onWing(stair.w,stair.n),onWing(wing.e,stair.n),onWing(wing.e,wing.n),
]
export const naturalWalls:P[][]=[mainOutline,annexOutline,eastWalls,stairWalls,pier]
// One envelope for the map. The narrow link joins both parts.
export const naturalOutline:P[]=[
  [main.w,main.n],[main.e,main.n],[main.e,link.n],wingSW,wingNW,
  onWing(stair.w,wing.n),onWing(stair.w,stair.n),onWing(wing.e,stair.n),...eastFront,
  [pavilion.w,link.s],[main.e,link.s],[main.e,main.s],[annex.e,main.s],
  ...[...bow].reverse(),[annex.w,annex.n],[main.w,annex.n],
]
// Roof deck of the entrance building behind its parapets.
export const eastDeck:P[]=[
  [main.e,link.n],wingSW,wingNW,wingNE,wingSE,lobbyEnd,...front(hall.back),
  lobbyStart,[pavilion.e,pavilion.s],[pavilion.w,pavilion.s],[pavilion.w,link.s],[main.e,link.s],
]
