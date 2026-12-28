import type {Section} from './construction'
import type {Tint,XYZ} from './mesh'
import type {XY} from './surveySites'
import {
  arcPoints,corner,drum,halfPi,heel,nose,returnEnd,shoulder,slot,span,spine,stack,tau,
} from './sciencePlan'

// Levels read from wall returns and calibrated photographs. The visible wall
// head stands above the membrane. A square tiled kerb separates the pink base
// from the pale upper floors. In the court, the stone wall is a parapet: the
// ring of glass starts lower, behind a narrow gutter.
export const parapet=28.55,soffitLine=11.3,headLine=7.3,stoneTop=9.41
export const ledge={out:.27,foot:15.68,lip:16.2,top:16.27,colour:'#7c595d'}
export const gutter={y:8.55,inside:14.72}

// The circular wall is set out in 48 equal bays. Every seventh pair opens
// into one of three loggias, which face the three hanging rooms.
export const bay=tau/48
export const loggias=[0,tau/3,-tau/3]
export const loggia={half:.1135,back:24.1,gap:[15,17] as const}
export const drumBays=[4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]
export const openBay=(k:number)=>k>=loggia.gap[0]&&k<loggia.gap[1]
export const bayEdge=(k:number)=>Math.max(corner,Math.min(Math.PI-corner,k*bay))

// Punched windows, by row and by the 3.04 m bay of the long west block.
export const punch={w:.5,h:.52,deep:.29}
export const upperSills=[17.53,21.47,25.43],lowerSills=[9.36,13.3]
const module=3.04
export const stackPorts=Array.from({length:8},(_,k)=>15.2+module*k)
export const spinePorts=Array.from({length:9},(_,k)=>module*(k+2))
export const spanPorts=[-52.2,-49.14,-46.09,-43.05,-40.01]
export const stair={v:39.4,sills:[11.5,14.35,19.3,23.25]}
export const towerPorts=[28.28,30.89,32.39,35.07]
export const gatePorts=Array.from({length:8},(_,k)=>28.5+2.25*k)
export const gate={y:13.67,h:.56,w:.55}

// Folded lights touch both jambs at the front and fall back in three
// valleys, close to forty-five degrees in plan.
export const fold={front:-.12,valley:-1.55}

// The aisle walls converge towards the rotunda. Each carries five window
// facets that turn further inwards than the wall, so every one starts on the
// wall line and ends `step` in front of it with a solid fin.
export const aisle={front:8.895,slope:.167,end:27.35,first:41.92,pitch:2.645,step:.343,
  fin:.616,under:7.92,sill:8.55}
export const aisleWall=(u:number)=>aisle.front-aisle.slope*(nose-u)

// Court openings as angles from the east axis.
export const court={niche:.4835,door:tau/3,doorHalf:.1675,ports:[.658,.917,1.171],
  post:[14.85,4.05] as const,east:17.6,west:-20.2,side:6.86}
export const panes={wing:18,tall:6,row:1.97,datum:16.3}

export const bridgeX=Math.sqrt(drum*drum-slot*slot)

// Clockwise from the south face of the entrance slot to its north face.
export function perimeter(n:number):XY[]{
  const south:XY[]=[[bridgeX,slot],[nose,slot],[nose,shoulder],...arcPoints(drum,corner,Math.PI-corner,n),
    [stack,shoulder],[stack,span],[returnEnd,span],[returnEnd,heel],[spine,heel]]
  return [...south,...south.map(([u,v]):XY=>[u,-v]).reverse()]
}
const bridgeArc=(n:number)=>arcPoints(drum,-Math.asin(slot/drum),Math.asin(slot/drum),n)
export const roofPlan=[...perimeter(32),...bridgeArc(6).slice(1,-1)]

// Carry an (offset,height) section around a run of walls with true mitres.
export function trace(s:Section,line:XY[],section:XY[],colour:Tint,material=0){
  const normals=line.slice(1).map(([u,v],i):XY=>{
    const [a,b]=line[i],l=Math.hypot(u-a,v-b)
    return [(v-b)/l,(a-u)/l]
  })
  const frames=line.map((_,i):XY=>{
    const [a,b]=normals[Math.max(0,i-1)],[c,d]=normals[Math.min(i,normals.length-1)]
    const k=1+a*c+b*d
    return [(a+c)/k,(b+d)/k]
  })
  const place=(i:number,[out,y]:XY):XYZ=>s.at(line[i][0]+frames[i][0]*out,y,line[i][1]+frames[i][1]*out)
  for(let i=1;i<line.length;i++)for(let j=1;j<section.length;j++){
    const low=section[j-1],high=section[j]
    s.g.quad(place(i-1,low),place(i-1,high),place(i,high),place(i,low),colour,material)
  }
}

// A panel frame for the wall running from p to q, facing the outside.
// `along` projects a plan point onto it, measured from the left-hand edge.
export function facet(s:Section,[a,b]:XY,[u,v]:XY){
  const w=Math.hypot(a-u,b-v)
  return {q:s.turn(u,v,Math.atan2(b-v,a-u)),w,along:([x,z]:XY)=>((x-u)*(a-u)+(z-v)*(b-v))/w}
}

// Posts have no underside, so a round lamp needs a disc that faces the floor.
export function downlight(s:Section,u:number,y:number,v:number,r:number,colour:Tint,material=0,n=10){
  for(let i=0;i<n;i++){
    const [p,q]=[i,i+1].map(k=>s.at(u+r*Math.cos(k*tau/n),y,v+r*Math.sin(k*tau/n)))
    s.g.tri(s.at(u,y,v),p,q,colour,material)
  }
}

// Local (right, outwards) axes for anything facing a compass angle.
export const facing=(s:Section,a:number)=>s.turn(0,0,a-halfPi)
