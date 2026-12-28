import {CourtGrade,profile} from './highBayGrade'
import type {Finish,Ground} from './studentGradeField'
import type {XYZ} from './mesh'
import {artStudioGrid,contemporaryGrid,metric,plan,type XY} from './surveySites'
import {north,west} from './artStudioGrade'
import {studioField} from './artStudioSite'
import {gardenGrade} from './trevorCourtSite'
import {atU,cuts,mix,prop,sections} from './trevorCourtPlan'

// U and V are the studio's east and south axes. 727 and 728 differ from
// this bearing by less than .07 degrees. Their door sills use their own
// wall frames. The court follows the crossfall measured in the open lane.
const stations=[-57.901,-52,-45,-38,-32,west,-22,-17,-12,-6,0,5,10,15,20,25,30,35,40,44,46.704,49]
const high=[
  -54,-78,-58,-54,-46,-44,-44,-43,-53,-81,-89,-95,-105,-115,-121,-134,-139,-146,-155,-162,-166,-168,
]
const apron=[
  -37,-34,-39,-42,-44,-46,-46,-44,-49,-76,-87,-93,-97,-104,-106,-113,-120,-125,-130,-131,-134,-139,
]
const grade=sections(stations,[-79.36,-77.81,-77.23,-76.35,-75.4,-74.48,-71.2,-66,-61.2,-59,-58,-56.5,-55,-54,-49,-45,-41,-38,-37,-35,-33],[
  [-276,-285,-264,-253,-237,-233,-235,-227,-220,-222,-219,-221,-216,-223,-222,-217,-214,-213,-212,-206,-200,-196],
  [-277,-284,-263,-253,-236,-232,-233,-226,-221,-221,-216,-221,-213,-219,-219,-215,-213,-212,-209,-205,-199,-196],
  [-118,-108,-111,-105,-108,-100,-101,-107,-112,-124,-129,-140,-145,-149,-160,-215,-214,-206,-204,-201,-197,-194],
  [-82,-73,-64,-70,-53,-41,-43,-44,-52,-80,-90,-98,-110,-116,-126,-212,-214,-202,-188,-181,-182,-184],
  high,high,
  [-43,-61,-53,-48,-44,-43,-43,-43,-53,-83,-89,-91,-103,-111,-116,-133,-139,-148,-156,-164,-166,-169],
  [-38,-41,-46,-44,-41,-43,-43,-45,-51,-81,-89,-92,-102,-110,-112,-130,-138,-140,-150,-154,-159,-166],
  [-36,-37,-41,-43,-42,-44,-45,-44,-49,-79,-88,-93,-101,-107,-110,-124,-128,-133,-139,-145,-149,-155],
  apron,apron,
  [-33,-36,-39,-49,-52,-48,-50,-52,-52,-77,-89,-94,-104,-107,-110,-111,-118,-120,-126,-129,-134,-141],
  [-35,-32,-40,-43,-46,-50,-49,-48,-51,-75,-85,-93,-103,-106,-105,-110,-114,-119,-124,-127,-134,-143],
  [-35,-35,-37,-42,-49,-51,-46,-44,-50,-77,-88,-90,-101,-102,-105,-108,-113,-118,-122,-131,-139,-142],
  [-37,-49,-54,-56,-56,-55,-43,-60,-66,-81,-88,-93,-101,-102,-107,-112,-116,-120,-125,-133,-143,-146],
  [-42,-58,-60,-56,-58,-53,-45,-56,-69,-80,-87,-93,-98,-105,-107,-111,-116,-119,-123,-131,-149,-153],
  [-39,-58,-56,-59,-56,-56,-49,-54,-67,-83,-87,-94,-99,-105,-108,-115,-114,-119,-128,-139,-153,-159],
  [-35,-51,-54,-55,-48,-60,-59,-60,-69,-78,-78,-89,-92,-102,-110,-111,-116,-123,-116,-134,-155,-159],
  [-39,-52,-54,-54,-47,-62,-64,-59,-69,-82,-84,-90,-94,-106,-113,-114,-119,-121,-131,-137,-157,-160],
  [-37,-49,-54,-57,-61,-65,-68,-67,-72,-86,-87,-93,-98,-110,-115,-116,-120,-124,-127,-134,-155,-164],
  [-40,-50,-54,-59,-64,-67,-70,-71,-78,-88,-90,-95,-98,-108,-118,-116,-122,-125,-128,-136,-152,-162],
])

// Meet the actual last triangles of the three adjoining courts instead of
// laying a second patch over them. One bed crosses the western seam.
const toStudio=(u:number,v:number)=>metric(artStudioGrid,...plan(contemporaryGrid,u,v))
const atGarden=(x:number,z:number)=>metric(contemporaryGrid,...plan(artStudioGrid,x,z))
const start=atGarden(west,-55)
const end=toStudio(start[0],8.74795)
const boundary=(x:number)=>atU(end,[west,-55],x)
const x0=end[0],x1=49
const leafL=toStudio(start[0],4.86)[0],leafR=toStudio(start[0],1.54)[0]
export const laneBed:XY[]=[[leafL,-55.99],[leafR,-55.99],[leafR,boundary(leafR)],[leafL,boundary(leafL)]]
const treeBand=profile([
  [x0,-.313],...([7.4,4.5,1,-5,-9.5,-13.25,-17.5,-20.5] as const).map((v,i):XY=>
    [toStudio(start[0],v)[0],[-.32,-.34,-.42,-.45,-.43,-.46,-.49,-.5][i]]),[west,-.5],
])
// Levelling strips finish just below the thresholds under the cantilever.
const westLanding=profile([[-54,-.46],[-52,-.45],[-47.5,-.44],[-46.2,-.46],[-43.6,-.46],[-42,-.47],[-39.55,-.52],[-38,-.6]])
const canopy=profile([[-21.25,-.60],[-17.4,-.61],[-15.2,-.66],[-12,-.66],[-9.82,-.79],[-6.54,-.79],[-4,-.77],[0,-.79],[3.48,-.887],[4.89,-.887],[9.11,-.927],[13.67,-1.017],[18.25,-1.117],[22.82,-1.127],[27.39,-1.147],[30.13,-1.147],[36.92,-1.21],[43.94,-1.34]])

// Read the actual mesh vertices where 721 and 722 abut the lane. This
// includes the short segments left by the charcoal bands on the plaza.
const left=new Set<number>(),right=new Set<number>()
const plazaBands:[number,number,Finish][]=[]
for(const {a,b,c,finish} of gardenGrade.faces){
  const edge=[a,b,c].map(([u,,v])=>toStudio(u,v)).filter(([x])=>Math.abs(x-west)<1e-6)
  if(edge.length!==2)continue
  const [lo,hi]=edge.map(([,z])=>z).sort((p,q)=>p-q)
  if(hi<=north+1e-6&&hi> -55)plazaBands.push([lo,hi,finish])
}
for(const {a,b,c} of gardenGrade.faces)for(const [u,,v] of [a,b,c]){
  const [x,z]=toStudio(u,v)
  if(Math.abs(x-west)<1e-6&&z> -54.999&&z<north-.001)left.add(+z.toFixed(7))
}
for(const {a,b,c} of studioField.faces)for(const [x,,z] of [a,b,c]){
  if(Math.abs(z-north)<1e-6)right.add(x)
}
const join=profile([-55,...cuts(...left),north].map(v=>[v,gardenGrade.level(...atGarden(west,v))!]))
// A screened utility compartment interrupts the slab at the NE corner.
const studioEdge=profile(cuts(...right).map(x=>[x,studioField.level(x,north)!]))
const along:Ground=(u,v)=>{
  if(v>=-33&&u>=west&&u<=46.704)
    return mix(grade(u,-33),studioEdge(u),prop(v,-33,north))
  if(v>=-55&&u>=west&&u<=-23.4)
    return mix(join(v),grade(-23.4,v),prop(u,west,-23.4))
  if(u<=west&&v>=-56.5)
    return mix(grade(u,-56.5),treeBand(u),prop(v,-56.5,boundary(u)))
  if(u>=-23.4&&u<=-21.1&&v>=-54&&v<=-37.58)
    return mix(grade(-23.4,v),westLanding(v),prop(u,-23.4,-21.1))
  if(v>=-38.17&&v<=-36.65&&u>=-21.1&&u<=43.94)
    return mix(canopy(u),grade(u,-36.65),prop(v,-37.71,-36.65))
  // North door of 727 and the blue doors and recesses on 728.
  if(v>=-75.4&&v<=-74.4&&u>=-17.4&&u<=-12)return -.419
  if(v>=-59.14&&v<=-58.38&&u>=-2.5&&u<=1.4)return -.887
  if(u>=3.25&&u<=6.65&&v>=-55&&v<=-53.9)return -.884
  if(u>=-33.25&&u<=-21.1&&v>=-59.1&&v<=-58.38)
    return mix(-.442,-.469,prop(u,-33.25,-21.1))
  return grade(u,v)
}

export const aprons=[
  // narrow beds and path through to the accessible bays
  [20.58,-61.18,24.32,-59.13],[26.56,-61.18,30.31,-59.13],
  [32.11,-61.18,40.57,-59.13],
  // mature trees on the drive
  [41.32,-68.91,47.87,-56.23],[44.45,-55.7,47.25,-40.05],
  // hedges and a path to the north service doors
  [20.16,-55.79,24.89,-54.14],[25.86,-55.79,38.46,-54.14],[40.12,-55.79,41.61,-54.14],
] as const
export const bayEdges=[18.97,21.65,23.28,26.28,27.91,30.94,33.77,36.63,39.46,42.28]
function hatching(x:number,v:number):Finish{
  if(x<west)return v> -56.05?'stone':'walk'
  if(x> -21.1||v< -55||v>=north)return 'walk'
  return plazaBands.find(([a,b])=>v>=a&&v<b)?.[2]??'walk'
}

function finishAt(x:number,v:number):Finish{
  // Leave actual floor slabs visible through the glazing. Each cut stops
  // a few centimetres within a wall or below the landing above it.
  if(x> -54.8&&x<18.53&&v> -74.4&&v< -59.14)return 'step'
  if(x> -20.99&&x<43.8&&v> -53.98&&v< -37.93)return 'step'
  if(v< -77.61){
    if(v> -80.83&&v< -77.93&&x<21.62&&x> -56.36)return 'earth'
    return 'road'
  }
  if(x>19.72&&x<21.37&&v> -74.49&&v< -60.78)return 'earth'
  if(v< -75.89&&x<21.62)return 'earth'
  if(v< -74.49&&x>=23.75&&x<48.16)return 'earth'
  if(x>45.02&&x<48.16&&v< -72.87)return 'earth'
  if(v< -74.49&&x>=21.62)return 'walk'
  if(v< -74.49&&x< -54.8)return 'earth'
  if(v>=-68.91&&v< -67.06&&x>=41.32&&x<43.12&&x-41.32< -v-67.06)return 'stall'
  if(aprons.some(([l,n,r,s])=>x>l&&x<r&&v>n&&v<s))return 'earth'
  if(x>18.53&&x<48.16&&v< -61.18&&v> -74.49)return 'stall'
  if(x>46.704&&v> -55.7)return 'stall'
  if(x>leafL&&x<leafR&&v> -55.99)return 'earth'
  return hatching(x,v)
}

// Stations local to each strip keep the sloping kerbs, tarmac service
// apron and threshold lines separate, without extruding a second lawn.
const crossfall=(x:number,v:number,kind:Finish)=>{
  if(kind==='step'){
    // Allow for the drop between the two studio floors and the deep slot
    // between the lift tower and the first stair.
    return v< -58?Math.min(along(x,v),x< -6.17?-.51:-.96):Math.min(along(x,v),-1.32)
  }
  let y=along(x,v)
  if(v===-77.61&&x<21.62)y=grade(x,kind==='earth'?-77.23:-77.81)
  if(kind==='earth'){
    if(x>19.7&&x<21.4&&v>=-74.49&&v<=-60.78)y+=.112
    else y-=v< -65?.042:.044
  }
  if(kind==='stall')y-=.009
  return y
}

const westCuts=[7.4,4.5,1,-5,-9.5,-13.25,-17.5,-20.5].map(v=>toStudio(start[0],v)[0])
const standard=cuts(...stations.slice(1),x0,x1,-56.36,19.72,21.37,...westCuts,leafL,leafR,
  -54.8,-33.25,-23.4,-21.1,-20.99,-17.4,-15.2,-9.82,-6.54,3.25,6.65,
  -2.5,1.4,18.53,21.62,23.75,43.12,43.8,45.02,48.16,...aprons.flatMap(([l,,r])=>[l,r]))
const lateral=cuts(...standard,...right,3.48,4.89,9.11,13.67,18.25,22.82,27.39,30.13,36.92,43.94)
const across=cuts(-82.27,-80.83,-79.36,-77.93,-77.61,-77.23,-76.35,-75.89,-75.4,-74.49,-74.4,-72.87,-71.2,-68.91,-67.06,-66,
  -64.26,-61.18,-60.78,-59.14,-59.13,-58.38,-56.5,-56.05,-55.99,-55,...aprons.flatMap(([,v,,b])=>[v,b]).filter(v=>v< -55))
const around=cuts(-55,-54.14,-54,-53.98,-53.9,-52,-49,-47.5,-46.2,-45,-43.6,-42,-41,-40.05,-39.55,
  -38.17,-37.93,-37.71,-36.65,-35,-33,north)
function rows(f:CourtGrade,xs:number[],vs:number[]){
  for(let j=1;j<vs.length;j++){
    const z=vs[j-1],v=vs[j],cz=(z+v)/2
    for(let i=1;i<xs.length;i++){
      const x=xs[i-1],u=xs[i]
      const kind=finishAt((x+u)/2,cz)
      // Only the last edge is slightly skew to the grid.
      const vertex=(p:number,q:number):XYZ=>{
        if(q===-55&&p<west)q=boundary(p)
        return [p,crossfall(p,q,kind),q]
      }
      f.patch(vertex(x,z),vertex(x,v),vertex(u,v),vertex(u,z),kind)
    }
  }
}

export const laneGrade=new CourtGrade()
rows(laneGrade,standard,across)
rows(laneGrade,lateral.filter(x=>x>=west&&x<=-21.1),cuts(...around,...left))
rows(laneGrade,lateral.filter(x=>x>=-21.1),around)
