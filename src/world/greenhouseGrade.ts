import type {Path} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {uciGreenhouseGrid as grid,metric,plan,type XY} from './surveySites'
import {hall,landing,yard,northGlass,southGlass,northShade,southShade,kiosk} from './uciGreenhousePlan'

// Two passages cross from the Ring to the lower parking aisle. The
// original south line bisected the porch of the glasshouse. The walk
// turns at the pair of tanks before it becomes a straight concrete ramp.
const southLine:XY[]=[[18.691,10.873],[12.856,10.735],[5.811,10.727],[2.805,10.74],
  [1.035,12.587],[-.148,13.251],[-4.225,13.303],[-10.756,13.303],[-15.825,13.43]]
const northLine:XY[]=[[18.593,-10.667],[11.124,-10.576],[5.766,-10.576],[.613,-10.576],
  [-2.031,-10.607],[-2.991,-11.605],[-3.398,-12.305],[-5.954,-12.562],
  [-6.866,-12.716],[-6.866,-16.041]]
const shadeLine:XY[]=[[-5.046,19.321],[-4.982,18.273],[-.148,13.251]]
const line=(q:XY[])=>q.flatMap(p=>plan(grid,...p))
export function greenhousePaths(paths:Path[]){
  for(const p of paths){
    if(p.k!=='walk')continue
    const [x,z]=p.p
    if(x===-232.75&&z===-131.3&&p.p.length===4){
      p.p=[x,z,...line(southLine),...p.p.slice(-2)]
      p.widths=[1.914,1.91,1.936,2.024,1.991,1.898,1.378,1.366,1.32,1.315,1.315]
    }else if(x===-261.79&&z===-140.14){
      p.p=line(shadeLine)
      p.w=1.16
    }else if(x===-220.41&&z===-150.9&&p.p.length===18){
      p.p=[x,z,...line(northLine)]
      p.widths=[1.401,1.432,1.926,2.071,1.942,1.923,1.844,1.231,1.225,1.686,1.689]
    }
  }
}

const f=new CourtGrade()
export const ghApron=f
const {west,foot,steps,north,south}=landing
export const pitch=(west-foot)/(steps-1),rise=(landing.y-yard.ground)/steps
const low=()=>yard.ground
// The roof breaks at a door a metre above the rest of the gallery.
// Keep the lower walk continuous around the outside of these six risers.
const edges=[-10.569,foot,west,yard.west]
f.pad(edges,[-9.148,north],low,'walk',.26)
f.pad(edges,[south,1.13,6.414,9.373],low,'walk',.26)
f.pad(edges.slice(0,2),[north,south],low,'walk',0)
f.pad(edges.slice(2),[north,south],()=>landing.y,'step',0)
for(let j=1;j<steps;j++){
  const a=west-j*pitch
  f.pad([a,a+pitch],[north,south],()=>landing.y-j*rise,'step',0)
}
const bay=profile([[-14.816,-1.683],[-9.148,-1.592],[-4.345,-1.5],
  [1.13,-1.387],[6.414,-1.296],[9.373,-1.238],[12.563,-1.172],[17.01,-1.113],[20.504,-1.046]])
export const access=profile([[-15.817,-1.179],[-12.446,-1.084],[-10.569,-1.01],
  [-8.402,-.896],[-6.07,-.695],[-3.115,-.468],[-.148,-.254],[1.272,-.189]])
const asphalt=(u:number,v:number)=>{
  const d=Math.max(0,Math.min(1,(u+18.16)/7.591))
  const curb=v< -9.148?-1.25-.133*(v+9.148):v>9.373?-1.25+.071*(v-9.373):-1.25
  return bay(v)+(curb-bay(v))*d
}
f.pad([-18.16,-15.817,-12.446,-10.569],[-9.148,north,south,1.13,6.414,9.373],asphalt,'stall',.367)
f.pad([-18.16,-15.817,-12.446,-10.569],[9.373,12.563],asphalt,'stall',.347)
f.pad([-18.16,-15.817,-12.446,-10.569],[-14.816,-11.14,-9.148],
  (u,v)=>asphalt(u,Math.max(v,-11.14))-.026*Math.max(0,-11.14-v),'stall',.334)
f.pad([-10.569,kiosk.west,yard.west],[9.373,12.563],(u,v)=>asphalt(u,v),'walk',.3)

// A narrow ramp north of the hall folds back on itself beside the
// shade house, with a clear space between the two retaining walls.
const lane=profile([[-3.773,-.371],[-2.286,-.309],[-1.376,-.194],[.7,-.143],
  [4.77,-.163],[6.81,-.145],[11.38,-.187],[14.59,-.136],[19.881,.271]])
f.pad([-3.773,-2.286,-1.376,.7,4.77,6.81,11.38],[northGlass.porchEnd,hall.north],lane,'walk',.559)
const northReturn=profile([[-6.891,-.232],[-5.435,-.227],[-4.311,-.335],[-3.773,lane(-3.773)]])
f.pad([-6.891,-5.435,-4.311,-3.773],[northGlass.porchEnd,hall.north,yard.north],northReturn,'walk',.782)
f.pad([-3.773,hall.west],[hall.north,yard.north],lane,'walk',.437)
const westFall=profile([[-7.941,-.811],[-7.538,-.699],[-6.211,-.62],[-4.205,-.505],[-3.773,-.454]])
const highEdge=profile([[-7.941,-13.48],[-6.211,-13.364],[-4.205,-13.159],[-3.773,-12.986]])
f.run([-7.941,-7.538,-6.211,-4.205,-3.773],highEdge,()=>northGlass.porchEnd,westFall,'walk',false,.43)
f.pad([-3.773,-2.284,.45],[-13.017,northGlass.porchEnd],(u,v)=>lane(u)+.029*(v-northGlass.porchEnd),'walk',.34)
f.pad([-7.941,-6.211],[northShade.end,-14.938,-13.364],(u,v)=>v< -14.5?-.828:westFall(u),'walk',.442)
const northApron=profile([[-11.87,-.813],[-11.14,-.997],[-9.148,-1.25]])
f.pad([-10.569,-8.907,-7.941,yard.west],[-11.87,-11.14,-9.148],(_,v)=>northApron(v),'walk',.223)
const service=profile([[-3.87,-.835],[-3.468,-.662],[-2.645,-.397],[-.71,-.271],[.45,-.206]])
f.pad([northShade.east,-3.468,-2.645,-.71,.45],[northGlass.end,-42.261,-31.41,-18.1,-16.6],
  (u,v)=>service(u)-Math.max(0,-41-v)*.072,'earth',.334)
f.pad([-3.059,-2.112,-.71,.45],[-16.6,-13.017],service,'earth',.348)

// The short leg to the southern shade house joins the lower ramp at
// an angle. Its floor drops to the side door, without an invented stair.
const southCourt=profile([[-2.548,-.21],[-.148,-.202],[1.272,-.188],[3.4,-.17],
  [5.82,-.152],[7.034,-.18],[11.38,-.173],[14.475,-.145],[19.556,.458]])
f.pad([-2.548,-.148,1.272,3.4,5.82,7.034,11.38],[hall.south,southGlass.porchEnd],southCourt,'walk',.285)
f.pad([-6.936,-5.334,-3.59,-2.548],[9.193,11.543],()=>-.215,'stone',.89)
const ramp=[-15.817,-12.446,-10.569,-8.402,-6.07,-3.115,-.148,1.272]
f.pad(ramp,[12.563,13.957],access,'walk',.332)
f.pad([-.148,1.272,3.4],[southGlass.porchEnd,12.563],(u,v)=>v>12.5&&u<=1.272?access(u):southCourt(u),'walk',.289)
f.pad([1.272,3.4],[12.563,13.957],southCourt,'walk',.34)
f.pad([-.148,.45],[13.957,16.468,18.273],()=>-.211,'walk',.24)
f.slab([[-1.591,13.957],[.006,13.957],[-4.159,18.474],[-5.804,18.474]],
  (_,v)=>-.268-.026*(v-13.957),'walk',.266)
f.pad([-5.804,-4.159],[18.474,southShade.start],(_,v)=>-.385+.086*(v-18.474),'walk',.244)
f.pad([southShade.east,-1.44,.45],[18.303,23.43,36.51,southGlass.end],u=>-.25+.031*(u-.45),'earth',.326)

// Separate the low passage beneath each metal cover from the path that
// climbs to the loop. The lawn-side doors face onto service pads.
f.pad([11.38,14.59,17.887,19.881],[-11.396,-9.942],lane,'walk',.306)
f.pad([11.38,14.475,17.6,19.556],[9.929,11.792],southCourt,'walk',.276)
f.pad([11.12,11.38,12.532],[-17.577,-14.88,-11.87],()=>-.163,'stone',.212)
f.pad([11.38,12.398,13.577,14.667,15.243],[-9.249,-6.1,-1.158,3.361,6.687,9.425],
  u=>-.27+.036*(u-11.38),'earth',.276)
f.pad([11.12,11.38,12.556],[11.93,15.142,17.882],()=>-.161,'stone',.211)
export const greenhouseArrival=plan(grid,17.446,-10.524)
const ground=courtSurface(f,grid,55)
export const greenhouseLevel=ground.level
export const underGreenhouse=ground.under

const local=(x:number,z:number)=>metric(grid,x,z)
export function greenhouseObstacle(x:number,z:number,r:number){
  if(Math.abs(x-grid.x)>26||Math.abs(z-grid.z)>28)return false
  const [u,v]=local(x,z)
  if(u>foot-r&&u<yard.west+r&&Math.min(Math.abs(v-north-.05),Math.abs(v-south+.05))<r+.048)return true
  if(u>13.202-r&&u<14.901+r&&v> -9.17-r&&v<8.89+r)return true
  if(v>12.612-r&&v<12.667+r&&u> -9.812-r&&u<.091+r)return true
  if(u> -7.06-r&&u< -6.892+r&&v> -11.97-r&&v< -9.054+r)return true
  if(v>11.431-r&&v<11.637+r&&u> -6.934-r&&u< -2.655+r)return true
  return false
}

// A few canopy returns over the road shoulder had been interpolated
// into the paved surface. Blend only the edges of the path into the
// fitted longitudinal grade, leaving the bank behind it intact.
export const ringU=profile([[-49.11,27.36],[-42.02,25.26],[-11.34,22.55],[11.82,22.45],[40.68,26.22],[52.22,29.57]])
const ringY=profile([[-48.08,-.204],[-42.02,-.115],[-36.3,-.044],[-30.6,.027],[-20,.138],
  [-11.3,.224],[-1,.318],[11.82,.439],[21.915,.458],[34,.411],[41,.379],[49,.346]])
export function greenhouseVerge(x:number,z:number,y:number){
  const [u,v]=local(x,z)
  const dx=Math.abs(u-ringU(v))
  if(dx>7.875||Math.abs(v)>50)return y
  const w=Math.max(0,Math.min(1,(7.875-dx)/4.45,(50-Math.abs(v))*.202))
  return y+(ringY(v)-.009*(u-ringU(v))-y)*w*w*(3-2*w)
}
