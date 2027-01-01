import type {Tree} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {registerTrees} from './registeredTrees'
import {metric,mpaaGrid,type XY} from './surveySites'
import {bar,elbow,end,entrance,first,firstFront,floor,last,lastFront,middle,west} from './mpaaPlan'

// The west walk comes out of the parking decks well below street level.
// Follow its low returns separately from the road and the planted bank.
export const edge=profile([[west,5.16],[-30,5.83],[-26,6.46],[-18.38,7.38],[-10.03,9.42],
  [middle,12.616],[8.34,16.108],[15.15,19.55],[19.46,20.98],[26.84,20.98]])
export const walkY=profile([[west,5.47],[-31,5.837],[-25,6.239],[-18.38,6.577],[-11,6.79],
  [-5,7.105],[middle,7.182],[2.8,7.19],[last,7.117],[11.42,7.066],[elbow,7.056],
  [19.46,6.971],[22.5,6.92],[26.84,6.741]])
// At the outer lip the planted bank rejoins the existing metre grid.
const verge=2.26,apronEnd=26.9
const gradeAtEdge=profile([[west,6.985],[-32,7.167],[-30,7.203],[-26,7.142],[-22,7.255],[-20,7.322],
  [-18.38,7.343],[-16.4,7.395],[-13,7.406],[-11,7.481],[-7,7.64],[-5,7.681],
  [0,7.832],[5,7.924],[last,7.83],[10,7.951],[13,8.103],[15.15,7.98],[elbow,7.9],
  [19.46,7.839],[21.3,7.73],[22.5,7.768],[25.638,7.715],[apronEnd,7.548]])
export const bend:XY[]=[[-38.24,-.71],[-38.14,1.15],[-37.89,2.67],[-37.371,3.888],
  [-36.31,4.739],[west,edge(west)]]
export const wall:XY[]=[...bend,...[-32,-30,-28,-26,-24,-22,-20,-18.38,-16.4].map((x):XY=>[x,edge(x)])]
// A separate high strip of flat returns wraps the east corner. The
// thinner trace above it is the guard rail, about a metre above the deck.
export const guard:XY[]=[[18.29,18.44],[19.46,18.604],[21.3,18.862],[25.638,18.862],[25.638,end]]
const terraceEdge=profile(guard.slice(0,-1))
const terraceY=profile([[18.29,7.088],[19.46,7.143],[21.3,7.17]])

export const pavement=new CourtGrade()
const driveTurn:XY[]=[[-39.876,-1.192],...bend,[west,bar-.12],[west,-2.084],[-39.876,-3.336]]
export const turn=(u:number,v:number)=>u< -39.8?4.416+.013*(v+2):
  walkY(west)+.145*(u-west)+.07*Math.min(0,v-bar)
pavement.slab(driveTurn,turn,'walk',.74)

// The low walk pulls down the metre posts beneath the upper verge. Carry
// the road side of the wall beyond those posts all the way around the bend.
const turnLip:XY[]=[[-40.54,-.18],[-40.48,1.93],[-40.151,3.48],[-39.248,5.344],
  [-37.33,6.755],[west,edge(west)+verge]]
const lipY=[4.593,5.539,6.278,6.812,6.924,gradeAtEdge(west)]
export const bendY=[4.83,5.36,6.11,6.79,6.934,gradeAtEdge(west)]
const outerTurn=(i:number):[number,number,number]=>[turnLip[i][0],lipY[i],turnLip[i][1]]
const innerTurn=(i:number):[number,number,number]=>[bend[i][0],bendY[i],bend[i][1]]
for(let i=1;i<bend.length;i++){
  pavement.patch(outerTurn(i-1),outerTurn(i),innerTurn(i),innerTurn(i-1),'earth')
  pavement.side(outerTurn(i-1),outerTurn(i),.56)
}
pavement.side(innerTurn(0),outerTurn(0),.62)

// Keep the walk continuous behind the raised curb. The leading edge of
// each step-up stays level with the wall at the head of the next bay.
function level(u:number,v:number){
  if(u>=middle&&u<=last&&v<=entrance+.38)return floor
  if(u>=18.29&&u<=25.638&&v<=terraceEdge(u))return terraceY(u)
  if(u>=elbow&&u<18.29&&v<=18.44)
    return walkY(u)+(terraceY(u)-walkY(u))*Math.min(1,(u-elbow)/(18.29-elbow))
  if(u>25.638)return walkY(u)+.11*Math.max(0,(19.82-v)/3.78)
  return walkY(u)
}
const curb=(u:number)=>edge(u)-2.38
const front=(a:number)=>a<first?bar:a<middle?firstFront:a<last?entrance:a<elbow?lastFront:end
const stations=[west,-32,-31,-30,-28,-26,-25,-24,-22,-20,-18.38,-16.4,-13,-11,first,-10.03,
  -7,-5,-3,middle,.29,2.8,5,7.63,last,8.34,10,11.42,12,14,15.15,elbow,18.29,19.46,21.3,22.5,24.5,25.638,apronEnd]
for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i],span=[a,b],z=front(a)
  if(a<middle){
    const bed=(u:number)=>Math.max(z+.022,curb(u))
    pavement.run(span,()=>z-.08,bed,level,'earth')
    pavement.run(span,bed,edge,level,'walk')
  }else if(a<last){
    pavement.run(span,()=>z-.08,()=>z+.38,level,'walk')
    pavement.run(span,()=>z+.38,()=>z+1.46,level,'walk')
    pavement.run(span,()=>z+1.46,edge,level,'walk')
  }else if(a>=18.29&&b<=25.638){
    pavement.run(span,()=>z-.08,terraceEdge,terraceY,'stone')
    pavement.run(span,terraceEdge,edge,walkY,'walk')
  }else if(a===elbow){
    pavement.run(span,()=>z-.08,()=>18.44,level,'walk')
    pavement.run(span,()=>18.44,edge,walkY,'walk')
  }else if(a>=25.638){
    pavement.run(span,()=>z-.08,()=>19.82,(u,v)=>walkY(u)+.11*(19.82-v)/3.78,'walk')
    pavement.run(span,()=>19.82,edge,walkY,'walk')
  }else{
    pavement.run(span,()=>z-.08,edge,level,'walk')
  }
  // Taper the upper verge down into the bank where the high wall ends.
  pavement.run(span,edge,u=>edge(u)+verge,(x,v)=>{
    const f=Math.min(1,Math.max(0,(-16.4-x)/2)+(v-edge(x))/verge)
    return walkY(x)+(gradeAtEdge(x)-walkY(x))*f
  },'earth')
}
const outer:XY[]=stations.map(x=>[x,edge(x)+verge])
pavement.skirt(outer,gradeAtEdge,.75)
pavement.skirt([[apronEnd,20.98],[apronEnd,19.82],[apronEnd,end-.08]],level,.68)
pavement.skirt([[apronEnd,20.98],[apronEnd,20.98+verge]],(x,v)=>
  walkY(x)+(gradeAtEdge(x)-walkY(x))*(v-20.98)/verge,.68)
pavement.skirt(guard,terraceY,.68)

const surface=courtSurface(pavement,mpaaGrid,44)
export const mpaaLevel=surface.level,underMpaa=surface.under

export function mpaaObstacle(x:number,z:number,r:number){
  if(Math.abs(x-mpaaGrid.x)>44||Math.abs(z-mpaaGrid.z)>26)return false
  const [u,v]=metric(mpaaGrid,x,z)
  const line=u>18-r?guard:wall
  if(line===wall&&(u> -16.18+r||u< -38.5-r))return false
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],du=line[i][0]-a,dv=line[i][1]-b
    const t=Math.max(0,Math.min(1,((u-a)*du+(v-b)*dv)/(du*du+dv*dv)))
    if(Math.hypot(u-a-t*du,v-b-t*dv)<.103+r)return true
  }
  return false
}

// The original canopy fit combined the two crowns above the entrance
// and put a second stem next to the west window. Separate the five
// clusters using the orthophotos and 3DEP, then refit with crowns.py.
export function mpaaTrees(trees:Tree[]){
  registerTrees(trees,mpaaGrid,[
    [[504.41,-127.47],[-29.76,7.06,9.828,'oak',9.821,7.724,-2.95,10,45,0x856e6e6f,0xa991a980,0x966b807f]],
    [[516.43,-123.5],[-16.92,8.67,6.7,'oak',8.621,5.654,-2.933,10,29,0x8579af84,0x78817687,0x6e676b80]],
    [[519.48,-127.14],[-5.04,11.75,8.533,'oak',8.396,7.004,-3.107,0,32,0x857c7b89,0x81897577,0x687c6d82]],
    [[535.19,-113.32],[3.18,15.18,10.847,'oak',11.143,8.819,-2.825,10,45,0x85657262,0x8b87a28c,0x917d5c6d]],
    [[544.75,-104.97],[14.31,21.2,10.058,'oak',11.065,8.561,-2.849,10,43,0x85647d75,0x75848681,0x9f807b76]],
  ])
}
