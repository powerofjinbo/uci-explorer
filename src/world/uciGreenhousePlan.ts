// UCI Greenhouse, building 514, and the four long houses beside it.
// +u runs from the car park towards the lawn, +v from the north houses to the
// south houses. Heights are absolute. Roof planes come from a fit to the first
// laser returns (2-3 cm rms), door and bay sizes from the one outdoor photo.
import type {XY} from './surveySites'

export const uciGreenhouseAngle=.5572313687
export const uciGreenhouseIds={
  southGlass:'1220445554',southShade:'1220445555',
  northGlass:'1220445556',northShade:'1220445557',
} as const
const box=(a:number,v:number,b:number,d:number):XY[]=>[[a,v],[b,v],[b,d],[a,d]]

// The tiled hall. All four hips meet in one point, there is no level ridge.
export const tiles={west:-2.22,east:11.06,north:-8.94,south:9.22,eave:4,apex:[4.42,.14,5.475]} as const
export const hall={west:-2.54,east:11.38,north:-9.32,south:9.5,band:3.45,rim:3.95,foot:-.6,floor:-.2}
export const tileY=(u:number,v:number)=>{
  const [x,z,top]=tiles.apex
  const run=Math.max((u-x)/(tiles.east-x),(x-u)/(x-tiles.west),(v-z)/(tiles.south-z),(z-v)/(z-tiles.north))
  return top-(top-tiles.eave)*run
}
// Three projecting window bays on the lawn side, each with two hoods.
export const hoods={centers:[-6.08,.16,6.4],half:1.37,inner:.18,outer:1.27,
  front:11.75,lip:12.43,lipY:2.26,foot:-.18}

// The covered yard and the low gallery between the hall and the car park.
export const yard={west:-6.9,edge:-7.08,north:-9.05,south:9.2,roof:3.43,mesh:5.5,ground:-1.25}
export const gallery={outer:-8.5,low:1.17,high:1.3,north:-8.95,south:9.1,gap:[-5.35,-3.55]} as const
export const landing={west:-8.7,east:-6.9,north:-5.1,south:-3.7,y:-.2,foot:-10.1,steps:6}
export const kiosk={west:-10.17,east:-6.96,north:9.65,south:12.5,ridge:-8.6,eave:1.45,crest:1.88}
export const tanks={r:.82,top:1.56,floor:-.2,v:10.32,u:[-5.32,-3.58]} as const
// Two flat covers across the lanes on either side of the hall. Ground returns
// beneath them and the absence of wall returns indicate open sides.
export const links=[
  {west:4.65,east:6.86,from:-11.87,to:-9.32,top:2.53,lip:-1},
  {west:4.72,east:6.86,from:9.5,to:11.93,top:2.55,lip:1},
] as const

// Straight double-pitched glasshouses, not vaults. The lower porch at the
// inner end shares its east wall and east roof plane with the main span.
export type GlassHouse={
  west:number,east:number,eaveW:number,eaveE:number,ridge:number,crest:number,
  porch:{west:number,eave:number,ridge:number,crest:number},
  // dir is the direction away from the hall. All stations are in v.
  dir:1|-1,porchEnd:number,step:number,end:number,bays:number,vent:number,
  foot:number,floor:number,drip:number
}
export const paneColumns=5,porchColumns=11
export const sill=.93,curb=.06,threshold=-.12
export const northGlass:GlassHouse={
  west:.45,east:11.12,eaveW:2.03,eaveE:2.04,ridge:5.75,crest:4.775,
  porch:{west:3.4,eave:1.995,ridge:7.207,crest:4.067},
  dir:-1,porchEnd:-11.87,step:-18.1,end:-46.4,bays:10,vent:.1,foot:-.95,floor:-.2,drip:.12,
}
export const southGlass:GlassHouse={
  west:.45,east:11.12,eaveW:2.108,eaveE:2.112,ridge:5.766,crest:4.891,
  porch:{west:3.4,eave:2.105,ridge:7.202,crest:4.172},
  dir:1,porchEnd:11.93,step:18.2,end:49.75,bays:11,vent:.035,foot:-.7,floor:-.2,drip:.12,
}
// Paired leaves on the lawn side of the porches. Distances are from the
// porch end. Only the north pair is visible in a photo.
export const porchDoor={from:1.83,to:4.33,head:2,rail:.75}
export const linkDoor={west:5,east:6.6,head:1.93}
export const coolers={
  north:{west:-2.15,east:-.85,top:1.02,low:.12,v:[-41.6,-32.3,-22.95]},
  south:{west:-1.68,east:-.36,top:1.17,low:.27,v:[21.6,29.25,38.65,46.4]},
} as const

// A shade frame leans on the lawn side of the south glasshouse. The first
// part is covered, the rest is an open grid in both aerial surveys.
export const leanTo={west:11.12,east:14.5,north:17.95,cloth:33.2,south:49.6,top:2.36,open:2.27}

export type ShadeHouse={
  west:number,east:number,ridge:number,start:number,end:number,
  crest:number,rise:number,dropW:number,dropE:number,over:number,
  foot:number,floor:number,flap:[u:number,y:number],bays:number,vents:readonly number[],box:[u:number,v:number,y:number]
}
// Both ridges climb about 5 mm per metre towards +v.
export const crestY=(h:ShadeHouse,v:number)=>h.crest+h.rise*(v-h.start)
export const northShade:ShadeHouse={
  west:-9.68,east:-3.87,ridge:-6.77,start:-46.42,end:-16.6,crest:2.757,rise:.00532,dropW:1.465,dropE:1.418,over:.09,
  foot:-1.95,floor:-1.05,flap:[-10.18,.27],bays:8,vents:[-42.2,-35.8,-27.7,-21.4],box:[-10.35,-31.6,.02],
}
export const southShade:ShadeHouse={
  west:-7.98,east:-2.14,ridge:-5.045,start:19.88,end:49.95,crest:3.573,rise:.00529,dropW:1.47,dropE:1.455,over:.1,
  foot:-1.25,floor:-.25,flap:[-8.46,.88],bays:8,vents:[24.1,31.5,36.9,44.4],box:[-8.95,34.6,.72],
}

const glassPlan=({west,east,porch,porchEnd,step,end}:GlassHouse):XY[]=>[
  [porch.west,porchEnd],[east,porchEnd],[east,end],[west,end],[west,step],[porch.west,step],
]
export const uciGreenhouseOutline:XY[]=[
  [gallery.outer,yard.north],[hall.west,yard.north],[hall.west,hall.north],[hall.east,hall.north],
  ...hoods.centers.flatMap((c):XY[]=>[[hall.east,c-hoods.half],[hoods.lip,c-hoods.half],
    [hoods.lip,c+hoods.half],[hall.east,c+hoods.half]]),
  [hall.east,hall.south],[hall.west,hall.south],[hall.west,yard.south],[gallery.outer,yard.south],
]
// The gallery, the landing and both lanes stay walkable.
export const uciGreenhouseWalls:XY[][]=[
  [[yard.west,yard.north],[hall.west,yard.north],[hall.west,hall.north],[hall.east,hall.north],
    ...hoods.centers.flatMap((c):XY[]=>[[hall.east,c-hoods.half],[hoods.lip,c-hoods.half],
      [hoods.lip,c+hoods.half],[hall.east,c+hoods.half]]),
    [hall.east,hall.south],[hall.west,hall.south],[hall.west,yard.south],[yard.west,yard.south]],
  box(kiosk.west,kiosk.north,kiosk.east,kiosk.south),
  ...tanks.u.map(u=>Array.from({length:10},(_,i):XY=>
    [u+tanks.r*Math.cos(i*Math.PI/5),tanks.v+tanks.r*Math.sin(i*Math.PI/5)])),
]
export const northGlassOutline=glassPlan(northGlass)
export const northGlassWalls:XY[][]=[northGlassOutline,
  ...coolers.north.v.map(v=>box(coolers.north.west,v-.65,northGlass.west,v+.65)),
  box(.92,-16.05,3.4,-14.2),
]
// The shade frame belongs to the same mapped building.
export const southGlassOutline:XY[]=[
  [3.4,southGlass.porchEnd],[leanTo.west,southGlass.porchEnd],[leanTo.west,leanTo.north],[leanTo.east,leanTo.north],
  [leanTo.east,leanTo.south],[leanTo.west,leanTo.south],[leanTo.west,southGlass.end],
  [southGlass.west,southGlass.end],[southGlass.west,southGlass.step],[3.4,southGlass.step],
]
export const southGlassWalls:XY[][]=[southGlassOutline,
  ...coolers.south.v.map(v=>box(coolers.south.west,v-.65,southGlass.west,v+.65)),
  box(.8,14.5,3.4,15.7),box(.5,16.87,3.4,18.2),
]
const shadePlan=({west,east,start,end}:ShadeHouse)=>box(west,start,east,end)
export const northShadeOutline=shadePlan(northShade),southShadeOutline=shadePlan(southShade)
