import {type CourtGrade,profile} from './highBayGrade'
import type {Ground} from './studentGradeField'
import {bridge,eaves,floorY,house,lower,southBlock,stairWell,upper} from './trevorTheatrePlan'
import {add,arts,atV,beall,cuts,flat,mix,rect,type Bed,plazaCorner,plazaSouth,plazaWest,
  prop,ribbon,seamEnd,seamHeight,seamX,sections,studioPoint,studioSeam,vertex} from './trevorCourtPlan'
import {courtReturn,eastGate} from './trevorCourtLane'
import type {XY} from './surveySites'

export const westReturn=arts(7.02,-3.49),walkTurn=arts(7.02,-14.9)
export const exitTurn=arts(6.98,-14.9),exitBack=arts(6.98,-21.2)
export const equipment={w:23.371,e:30.926,n:-39.216,s:upper.end,red:32.663,
  corner:36.406,front:-33.046,end:-37.924,cap:-41.104}
// Three almost collinear tree crowns run beside the brick wall. Open
// the two isolated wells and the return at the end of the longer bed.
export const alleyWells:XY[]=[[22.287,-29.715],[22.264,-23.74]]
export const alleyBeds:Bed[]=alleyWells.map(([x,z],i)=>({
  name:'East passage '+(i+1),ring:rect(x-.755,z-.755,x+.755,z+.755),
}))
const insideX=(z:number)=>atV(westReturn,courtReturn,z)
const doorLevel=sections([19.45,21.7,23.37,26.91,27.4],
  [-42.71,-39.216,-36.5,-33,-31.4,-28.5,-25.6,-22,-20.37],[
    [-48,-51,-49,-48,-50],[-51,-56,-54,-52,-51],[-54,-57,-52,-50,-50],
    [-54,-55,-53,-51,-49],[-55,-58,-53,-43,-46],[-53,-59,-53,-39,-43],
    [-48,-55,-54,-41,-42],[-51,-52,-50,-49,-50],[-53,-55,-53,-53,-49],
  ])

// The alley returns between the lower wing's two storeys and 722. The
// L-shaped utility rooms and their grilles are a separate roof cluster.
function alley(f:CourtGrade){
  const a=equipment
  const cx=insideX
  const right=(z:number)=>z<=upper.end?a.w:lower.leg
  const zs=[westReturn[1],a.cap,a.n,-36.5,-33,upper.end]
  ribbon(f,zs.map(z=>[vertex([cx(z),z],doorLevel(cx(z),z)),
    vertex([right(z),z],doorLevel(right(z),z))]))
  const cutsZ=cuts(upper.end,-28.5,-25.6,-22,courtReturn[1],...alleyWells.flatMap(([,v])=>[v-.755,v+.755]))
  for(let i=1;i<cutsZ.length;i++){
    const lo=cutsZ[i-1],hi=cutsZ[i]
    const tree=alleyWells.find(([,v])=>Math.abs(v-(lo+hi)*.5)<.75499)
    const band=(l:(z:number)=>number,r:(z:number)=>number)=>
      ribbon(f,[lo,hi].map(z=>[vertex([l(z),z],doorLevel(l(z),z)),vertex([r(z),z],doorLevel(r(z),z))]))
    if(tree){
      const x=tree[0]
      band(cx,()=>x-.755)
      add(f,[x-.755,x+.755],[lo,hi],(x,z)=>doorLevel(x,z)-.046,'earth')
      band(()=>x+.755,()=>lower.leg)
    }else band(cx,()=>lower.leg)
  }
  add(f,[courtReturn[0],21.7,23.37,26.91,lower.leg],[courtReturn[1],-20.37],doorLevel)
  add(f,[26.91,lower.leg],[-20.37,-18,eaves.n,upper.n],(_,z)=>mix(-.53,-.475,prop(z,-20.37,upper.n)))
  // Hold the actual offset at the stair enclosure instead of stretching
  // one plane from the long brick wall to the studio's west entrance.
  const k:XY=[seamX(exitBack[1]),exitBack[1]]
  const upperApron:XY[]=[
    [a.w,westReturn[1]],walkTurn,exitTurn,exitBack,k,[seamX(a.cap),a.cap],
    [a.corner,a.cap],[a.e,a.cap],[a.e,a.n],[a.w,a.n],
  ]
  const rear:Ground=(x,z)=>mix(-.497,seamHeight(z),prop(x,35.5,seamX(z)))
  f.polygon(upperApron,rear,'walk')
  // The skew at the corner leaves a millimetre-scale triangular strip.
  f.polygon([westReturn,walkTurn,[a.w,westReturn[1]]],flat(-.497),'walk')
  const eastY=profile([[a.cap,-.528],[-38.2,-.531],[-33,-.512],[upper.end,-.519],[-28.5,-.501],
    [-25,-.464],[-22,-.489],[-19,-.48],[plazaCorner[1],-.45]])
  const rows=studioSeam.map(([v])=>studioPoint(v)[1])
  const slice=(u:number,near:number,far:number,values:number[])=>{
    const heights=cuts(near,...rows.filter(z=>z>near&&z<far),...values,far)
    ribbon(f,heights.map(z=>[vertex([u,z],eastY(z)),vertex([seamX(z),z],seamHeight(z))]))
  }
  slice(a.corner,a.cap,upper.end,[-38.2,-33])
  const last=rows[rows.length-2]
  slice(lower.e,upper.end,last,[-28.5,-25,-22])
  // Turn the final panel at the three-site junction. The two outer
  // corners differ by just half a millimetre along the theatre axis.
  f.polygon([[lower.e,last],[seamX(last),last],seamEnd,plazaCorner,[lower.e,plazaCorner[1]]],
    (x,z)=>x>37?seamHeight(z):eastY(z),'walk')
  const zsDoor=[-12.51,-9.518,-8,-6.47,-6,-4.87,-3,-.904,-.764]
  const left=[-.45,-.48,-.50,-.58415,-.61,-.68,-.80,-.84,-.89]
  ribbon(f,zsDoor.map((v,i)=>{
    const p=beall(-37.04,v)
    return [vertex([lower.e,p[1]],v===-6.47?-.62:left[i]),vertex(p,left[i])]
  }))
}

const apronWest:XY[]=[
  [-.764,-1.12],[2.108,-1.16],[3.9,-1.15],[7.9,-1.15],[11.2,-1.22],[14.17,-1.19],
  [14.728,-1.2],[15.74,-1.19],[16.695,-1.23990],[19.723,-1.21971],[20.56,-1.206],
]
export const screenEnd=11.2,bankV=24.4
export const apronEdge=profile(apronWest.map(([v,y])=>[beall(-61.45,v)[1],y]))
export const joinY=(u:number)=>mix(floorY,-1.206,prop(u,screenEnd,plazaSouth[0]))

function vestibule(f:CourtGrade){
  // The visible acreage of the slab, joints and flare columns belongs to
  // 711. Reserving the footprint keeps the cut and walking level exact.
  add(f,[eaves.w,house.e],[eaves.n,house.n],flat(floorY),'step')
  add(f,[house.e,5,eastGate],[eaves.n,-8,0,8,16,bankV],flat(floorY),'step')
  add(f,[eastGate,upper.w],[upper.n,-8,0,8,16,bankV],flat(floorY),'step')
  add(f,[upper.w,screenEnd],[lower.s,0,8,16,bankV],flat(floorY),'step')
  ribbon(f,apronWest.map(([v,y])=>{
    const p=beall(-61.45,v)
    return [vertex([screenEnd,p[1]],floorY),vertex(p,y)]
  }))
  // A narrow return beside Beall's northernmost square. The ticket
  // office and the southern part of the stair already sit over that slab.
  const z=plazaWest[1]
  const edge=(x:number)=>plazaWest[1]+(x-plazaWest[0])*
    (beall(-37.04,-.764)[1]-z)/(beall(-37.04,-.764)[0]-plazaWest[0])
  f.run([stairWell.a,24.75,30.84,stairWell.b],()=>stairWell.v,edge,flat(-1.09),'step')
}

function lowerGallery(f:CourtGrade){
  // Beneath the grating the six concrete steps are in the building
  // batch. Their exposed ends and the south path meet at v=27.54.
  const x=southBlock.e,z=26.1,stop=bridge.e-.2
  add(f,[x,stop],[house.s,z],flat(bridge.ground),'step')
  for(let i=0;i<6;i++)add(f,[x,stop],[z+i*.24,z+(i+1)*.24],
    flat(mix(bridge.ground,bridge.path,(i+1)/6)),'step')
}

export function theatreEntry(f:CourtGrade){
  alley(f)
  vestibule(f)
  lowerGallery(f)
}
