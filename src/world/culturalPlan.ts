import type {XY} from './surveySites'

// The Cross-Cultural Center and the north service lane share the
// Gateway axis. The shallow entrance wing turns another 15 degrees.
export const cultureAngle=Math.atan2(-.8009,.5988)+Math.PI/2
export const entryAngle=-Math.PI/12
export const entryOrigin:XY=[12.242,-17.827]
const c=Math.cos(entryAngle),s=Math.sin(entryAngle)
export function entryPoint(x:number,z:number):XY{
  return [entryOrigin[0]+c*x-s*z,entryOrigin[1]+s*x+c*z]
}
export function toEntrance(x:number,z:number):XY{
  const a=x-entryOrigin[0],b=z-entryOrigin[1]
  return [c*a+s*b,c*b-s*a]
}
export const entryFloor=2.206,lowFloor=.233
export const screenTop=10.934
// The terminal overhang repeats the entrance pergola at a shallower
// depth. The rounded noses of the bearing walls project past its beams.
export const portalStart=.196,entranceFace=3.892,portalEnd=20.024
export const finNose=-.168,exitFace=18.437
export const mainGlass=[-6.259,-2.565] as const
export const sideGlass=[.314,4.098] as const
export const studioNose=15.087,highNose=17.514
export const finWidth=.297,frontFin=-8.067,backFin=.032
export const portalNear=frontFin+finWidth/2,portalFar=backFin-finWidth/2
export const entryNorth=frontFin-finWidth/2,entrySouth=backFin+finWidth/2
export const eastWall=34.917,westWall=(z:number)=>19.044+.16422*z
export const studioZ=-14.217,rearZ=18.076,branchZ=-17.387
export const highZ=.264,crossWall=5.945,hingeX=29.176
export const porchEnd=entryPoint(18.902,entrySouth)
export const porchX=porchEnd[0]
export const porchSkin=entryPoint(3.862,entrySouth)
export const seamX=(z:number)=>porchSkin[0]-(z-porchSkin[1])*s/c
export const notch:XY=[hingeX,entryOrigin[1]+((hingeX-entryOrigin[0])*s+entrySouth)/c]
export const wingSouth=seamX(studioZ)
export const bentWest=westWall(studioZ)
export const southWall=westWall(rearZ)
export const entryReturn:XY=[wingSouth,studioZ]
export const tallWalls:XY[]=[
  [westWall(highZ),highZ],[eastWall,highZ],[eastWall,rearZ],[southWall,rearZ],
]
// The equipment yard cantilevers east of the lower wall only for the
// middle two bays. The lane continues under the overhang.
export const yardX=36.193,yardZ=14.388
export const tallRoof:XY[]=[
  ...tallWalls.slice(0,2),[eastWall,crossWall],[yardX,crossWall],
  [yardX,yardZ],[eastWall,yardZ],...tallWalls.slice(2),
]
export const lowRoof:XY[]=[
  [bentWest,studioZ],[hingeX,studioZ],[hingeX,branchZ],[eastWall,branchZ],
  [eastWall,highZ],[westWall(highZ),highZ],
]
export const hingeRoof:XY[]=[porchSkin,notch,[hingeX,studioZ],entryReturn]

// Keep the covered patio in the roof outline. At ground level the two
// bearing walls continue past the recessed dark frames and door leaves.
export const culturalOutline:XY[]=[
  entryPoint(portalStart,entryNorth),entryPoint(portalEnd,entryNorth),
  entryPoint(portalEnd,entrySouth),notch,[hingeX,branchZ],[eastWall,branchZ],
  ...tallRoof.slice(2),[bentWest,studioZ],entryReturn,
  porchSkin,entryPoint(portalStart,entrySouth),
]
export const culturalWalls:XY[][]=[
  [entryPoint(entranceFace,entryNorth),entryPoint(exitFace,entryNorth),
    entryPoint(exitFace,entrySouth),entryPoint(entranceFace,entrySouth)],
  hingeRoof,lowRoof,tallWalls,
  [[studioNose-.156,studioZ-.164],[bentWest,studioZ-.164],
    [bentWest,studioZ+.164],[studioNose-.156,studioZ+.164]],
  [[highNose-.146,crossWall-.146],[westWall(crossWall),crossWall-.146],
    [westWall(crossWall),crossWall+.146],[highNose-.146,crossWall+.146]],
  ...[frontFin,backFin].map(v=>[
    entryPoint(finNose-finWidth/2,v-finWidth/2),entryPoint(portalEnd,v-finWidth/2),
    entryPoint(portalEnd,v+finWidth/2),entryPoint(finNose-finWidth/2,v+finWidth/2)
  ]),
]
