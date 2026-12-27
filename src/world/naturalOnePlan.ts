// Natural Sciences I in the grid of its long laboratory wing, in metres.
// Wall planes are joint fits to individual 3DEP returns. The entrance wing
// is turned eleven degrees, while the south pavilion follows the main grid.
export type P=[number,number]

export const naturalAngle=-.6307,wingTurn=.191
const c=Math.cos(wingTurn),s=Math.sin(wingTurn)
// Plan position of a point given along and across the turned north wing.
export const onWing=(a:number,b:number):P=>[a*c-b*s,a*s+b*c]

export const main={w:-41.485,e:6.671,n:-12.195,s:22.328}
export const pavilion={w:10.29,s:17.62,e:34.76}
export const wing={w:19.642,e:48.08,n:-32.177,s:-12.86}
// Tall slots separate the two gables at both ends of the main wing.
export const slot={n:4.1,s:6.05,back:-38.1}

// The site falls one full storey from the entrance to the car park.
export const lowGrade=6.8,entry=11.36,roof=25.3,parapet=26.2
export const floors=[6.8,11.38,15.95,20.53]
// Sill and head of the openings on each floor. Laser returns resolve the
// sills. The heads were resected from the entrance photograph.
export const sills=[8.08,12.35,16.92,21.47]
export const heads=[10.8,14.98,19.55,24.4]
export const ledge=12.17

// Concentric entrance hall: concrete drum, terrace edge and sunshades.
export const hall={u:41.5,v:4.72,face:10.55,back:11.02,glass:7.68,upper:11.05}
export const round=(r:number,a:number):P=>[hall.u+r*Math.cos(a),hall.v+r*Math.sin(a)]
// The drum meets the pavilion and the end wall of the turned wing.
export const arcStart=Math.acos((pavilion.e-hall.u)/hall.face)
export const arcEnd=(()=>{
  // Intersection with the line at wing.s, on the entrance side.
  const h=wing.s+hall.u*s-hall.v*c
  return 2*Math.PI+Math.asin(h/hall.face)+wingTurn
})()
export const sweep=arcEnd-arcStart
export const arc=(r:number,n:number,a=arcStart,b=arcEnd):P[]=>
  Array.from({length:n+1},(_,i)=>round(r,a+(b-a)*i/n))

// The glazed link crosses the open court between the two buildings.
export const link={n:3.61,s:6.33,e:16.2,beam:24.4,deck:11.38}
export const wingSW:P=(()=>{
  // West face of the turned wing at the north face of the link.
  const b=(link.n-wing.w*s)/c
  return onWing(wing.w,b)
})()
export const wingNW=onWing(wing.w,wing.n),wingNE=onWing(wing.e,wing.n),wingSE=onWing(wing.e,wing.s)

// Open stair beside the north-east corner. Its flat roof overhangs to the
// west beyond the outer screen wall.
export const stair={w:38.26,n:-36.283,eave:37.7,roof:24.69,coping:21.97}

// Low plant space under the west terrace.
export const annex={w:-46.02,n:16.05,roof:13.46,rim:14.45,u:-39.6,v:25.35,r:6.85}
export const annexOutline:P[]=[
  [main.w,annex.n],[annex.w,annex.n],[annex.w,annex.v],
  ...Array.from({length:19},(_,i):P=>{
    // A half ellipse closes the west wall and the shorter east return.
    const a=Math.PI*(1-i/18)
    const mid=(annex.w-32.75)/2,rx=(-32.75-annex.w)/2
    return [mid+rx*Math.cos(a),annex.v+annex.r*Math.sin(a)]
  }).slice(1),
  [-32.75,main.s],[main.w,main.s],
]

export const mainOutline:P[]=[[main.w,main.n],[main.e,main.n],[main.e,main.s],[main.w,main.s]]
const drum=arc(hall.face,28)
export const eastOutline:P[]=[
  [pavilion.w,link.s],[link.e,link.n],wingSW,wingNW,wingNE,wingSE,
  ...[...drum].reverse(),[pavilion.e,pavilion.s],[pavilion.w,pavilion.s],
]
// One envelope for the map. The narrow link joins both parts.
export const naturalOutline:P[]=[
  [main.w,main.n],[main.e,main.n],[main.e,link.n],[link.e,link.n],wingSW,wingNW,
  onWing(stair.w,wing.n),onWing(stair.w,stair.n),onWing(wing.e,stair.n),wingSE,
  ...[...drum].reverse(),[pavilion.e,pavilion.s],[pavilion.w,pavilion.s],[pavilion.w,link.s],
  [main.e,link.s],[main.e,main.s],[-32.75,main.s],...annexOutline.slice(3,-2).reverse(),
  [annex.w,annex.v],[annex.w,annex.n],[main.w,annex.n],
]
