// Berkeley Place, surveyed on a single grid through Law and Education.
// The curved wall returns in 3DEP fit one inner and four outer radii.
// The tower is common to the buildings, even though only Law has level 4.
// UCI Facilities Management project 5112938 identifies buildings 3 and 4.
// Plaza, bridge and entrance photos in the UCI School of Law collection
// on Commons resolve the tile returns, sign positions and open galleries.
// The newer Education street sign and blue shades follow UCI Education
// and the City of Irvine 2026 aerial. Window divisions along the less
// photographed elevations are interpolated between the sill returns.
import type {XY} from './surveySites'

export const floor=3.505,levels=[floor,8.305,12.565,16.825]
export const halfLevels=[5.98,10.285,14.55]
export const sill=[4.29,9.01,13.27,17.53],head=[7.02,11.265,15.525,19.785]
export const lawRoof=21.49,educationRoof=17.31,lawRim=21.9,educationRim=17.625
export const west=-27.65,east=34.406,north=-10.835,south=12.76
export const end1=28.268,end2=22.178,return1=2.339,return2=7.472
export const lobbyW=10.56,lobbyE=20.35,doorDepth=3.18,school=-22.94
export const lawOutline:XY[]=[
  [west,north],[east,north],[east,return1],[end1,return1],
  [end1,return2],[end2,return2],[end2,south],[west,south],
]

export const arcX=-49.601,arcZ=-23.461,inner=48.099
export const radii=[80.887,78.457,76.013,73.537]
export const breaks=[.256,.5075,.7585,1.0099]
export function radial(r:number,a:number):XY{return [arcX+r*Math.cos(a),arcZ-r*Math.sin(a)]}
export function start(r:number){return Math.asin((arcZ-school)/r)}
function curve(r:number,a:number,b:number,n:number){
  return Array.from({length:n+1},(_,i)=>radial(r,a+(b-a)*i/n))
}
export const insideArc=curve(inner,start(inner),breaks[3],16)
export const outsideArcs=radii.map((r,i)=>curve(r,i?breaks[i-1]:start(r),breaks[i],i<2?7:6))
export const educationOutline:XY[]=[...insideArc].reverse().concat(...outsideArcs)
export const educationWalls:XY[][]=[[
  ...[...insideArc].reverse(),[lobbyW,school],[lobbyW,school-doorDepth],
  [lobbyE,school-doorDepth],[lobbyE,school],...outsideArcs.flat(),
]]

export const towerX=15.427,towerZ=-16.892,radius=6.808,tip=5.14
export const opening=1.73,tileDepth=.356
export const lawWalls:XY[][]=[[
  [west,north],[lobbyW,north],[lobbyW,north+doorDepth],[lobbyE,north+doorDepth],
  [lobbyE,north],...lawOutline.slice(1),
]]
// Only the four diagonal piers are continuous through the tower. Both
// exposed corners and the gaps under the link bridges remain accessible.
export const piers:XY[][]=[]
for(const i of [-1,1])for(const j of [-1,1]){
  const corner=(x:number,z:number):XY=>[towerX+x*i,towerZ+z*j]
  const d=tileDepth*Math.SQRT2
  piers.push([corner(radius-opening,opening),corner(radius-tip,tip),
    corner(radius-tip-d,tip),corner(radius-opening-d,opening)])
}
lawWalls.push(...piers)
