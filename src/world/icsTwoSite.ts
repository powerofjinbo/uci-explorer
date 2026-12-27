import {metric} from './surveySites'
import {
  arcadeDepth,areaway,corner,courtCorner,courtEdge,courtLevel,courtMeets,eastWing,endStair,highFloor,icsTwoAngle,
  icsTwoOrigin,lowFloor,ring,rotate,stair,toRing,westWing,wings,type P,
} from './icsTwoPlan'
import {axis} from './surveySites'

// Walking levels that belong to the building, and the cut of the terrain
// they need. Nothing calls these functions yet. They are ready to be added
// to the shared list of terraces together with the surrounding site.
const grid=axis(...icsTwoOrigin,icsTwoAngle)
const within=(v:number,a:number,b:number,m=0)=>v>=Math.min(a,b)-m&&v<=Math.max(a,b)+m
const inRing=(path:P[],x:number,y:number)=>{
  let inside=false
  for(let i=0,j=path.length-1;i<path.length;j=i++){
    const [a,b]=path[i],[c,d]=path[j]
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside
  }
  return inside
}
const rim=(i:number)=>corner(i,ring.apothem+.85)
const floor:P[]=(()=>{
  const half=wings.map(w=>[[w.sign*courtCorner,courtEdge],toRing(w,[w.end,courtMeets(w)]),toRing(w,[w.end,w.deep])] as P[])
  return [...half[0],rim(0),rim(1),rim(2),rim(3),...half[1].reverse()]
})()
const climb=(d:number,[a,b]:P,y:number,top:number,n:number)=>
  y+(top-y)/n*Math.min(n,Math.max(0,Math.floor((d-a)/(b-a)*(n-1)+1)))

export const nearIcsTwo=(x:number,z:number)=>x>42&&x<150&&z>187&&z<247
export function icsTwoFrames(x:number,z:number){
  const [a,b]=metric(grid,x,z)
  return {east:[a,b] as P,west:rotate([a,b],-westWing.turn),court:rotate([a-ring.x,b-ring.z],-ring.turn)}
}

function level(x:number,z:number,m=0):number|undefined{
  const {east:[a,b],west:[u,v],court:[p,d]}=icsTwoFrames(x,z)
  const {half,wall,lower,upper,landing,counts}=stair
  if(Math.abs(p)<=half+(m?wall+m:0)&&d>=lower[0]-m&&d<upper[1]){
    if(d<lower[1])return climb(d,lower,lowFloor,landing,counts[0])
    return d<upper[0]?landing:climb(d,upper,landing,courtLevel(upper[1]),counts[1])
  }
  if(inRing(floor,p,d))return courtLevel(d)
  // Arcades run through at the lower level, below the upper storey.
  for(const [w,q,r] of [[eastWing,a,b],[westWing,u,v]] as const)
    if(within(q,w.end,w.far,m)&&within(r,w.north,w.north+arcadeDepth,m))return lowFloor
  const e=endStair,[da,db,de]=e.deck,far=westWing.far
  if(within(u,da,far)&&v>=db&&v<=e.short)return v<de?highFloor:climb(-v,[-e.short,-de],e.landing,highFloor,4)
  if(within(u,e.left,far)&&v>=e.short&&v<=e.south)return e.landing
  if(within(u,e.left,e.right,m)&&v>=e.foot&&v<=e.top)return climb(v,[e.foot,e.top],lowFloor,e.landing,e.steps)
  if(within(u,e.wall[1],far,m)&&within(v,e.north,e.south,m))return lowFloor
}
export const icsTwoDeck=(x:number,z:number)=>nearIcsTwo(x,z)?level(x,z):undefined

// Lower the one-metre terrain below floors and stairs. Heights outside the
// footprint pass through unchanged.
export function icsTwoSubstrate(x:number,z:number,raw:number){
  if(!nearIcsTwo(x,z))return raw
  const {east:[a,b],west:[u,v],court:[p,d]}=icsTwoFrames(x,z)
  const w=areaway
  if(within(a,w.a,w.b,.6)&&b>8.8&&b<w.slot+.5)return Math.min(raw,w.floor-.3)
  if(within(a,w.ledge[0],w.ledge[1],.5)&&b>=w.slot&&b<w.ledge[2]+.5)return Math.min(raw,w.ledge[3]-.3)
  // The passage stays below the retaining walls of the court.
  const cut=Math.abs(p)<stair.half+stair.wall+.6
  if(cut&&d>stair.lower[0]-1&&d<stair.upper[1]+.6)return Math.min(raw,lowFloor-.14)
  const h=level(x,z,.75)
  // Decks and landings stand clear of the ground, which remains at 7.2 m.
  if(within(u,endStair.wall[0],westWing.far,.6)&&within(v,endStair.north,endStair.south))return Math.min(raw,lowFloor-.14)
  if(h!==undefined)raw=Math.min(raw,h-.14)
  if(within(a,eastWing.end,eastWing.far)&&within(b,eastWing.north,eastWing.south))
    raw=Math.min(raw,b<eastWing.north+6.9?lowFloor-.14:highFloor-.2)
  if(within(u,westWing.end,westWing.far)&&within(v,westWing.north,westWing.south))raw=Math.min(raw,lowFloor-.14)
  return raw
}
