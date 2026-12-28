import {profile} from './highBayGrade'
import {arc,bearing,eastTurn,park,parkStair,plaza,porch,portico,wing} from './instructionalPlan'
import {passageStair,porchFloor} from './instructionalGallery'
import {arcadeLevel,streetFloor} from './instructionalBase'
import {instructionalGrid,type XY} from './surveySites'
import {aisle,bow,east,fromHIB,knot,line,mallGrid,offset,parkPier,plazaEdge,plazaStart,porchEdge,porchFloor as porchRing,
  portalStart,ringFront,west,type Station} from './humanitiesMallPlan'
import type {MallGrade} from './humanitiesMallGrade'

// Existing architectural meshes own these surfaces. Keep the same breaks,
// including the straight nosing at each end of the radial passage.
export const mid=(porch.passage[0]+porch.passage[1])/2
const fan=(porch.passage[1]-mid)*Math.PI/180
const theta=instructionalGrid.angle-mallGrid.angle+mid*Math.PI/180
const endRadius=arc.park+.33
export const mouth=[bow(endRadius,porch.passage[0]),bow(endRadius+.05,mid),bow(endRadius,porch.passage[1])]
function entrances(f:MallGrade){
  const {from,to,n,foot,top}=passageStair
  const end=(i:number,k:number)=>{
    const r=i===n?to*Math.cos(fan):from+(to-from)*i/n
    return offset(bow(r,mid),theta+Math.PI/2,k*r*Math.tan(fan))
  }
  for(let i=1;i<=n;i++){
    f.stair(end(i-1,-1),end(i-1,1),end(i,1),end(i,-1),foot+(top-foot)*i/n)
  }
  f.flat([end(0,1),end(0,-1),...mouth],park+.02,'step')
  f.flat(porchRing,porchFloor,'step')
  // Intersections of the arcade with the last facet of the porch.
  const outer:XY=[32.48997189,66.01678428],inner:XY=[34.32475128,64.74925968]
  f.flat([porchEdge[15],outer,east(-2.9,21)],porchFloor,'walk')
  f.flat([outer,porchRing[16],inner,east(2,18.7),east(2,21),east(-2.9,21)],porchFloor,'step')
  const edge=[2,9.5,12,14,16,17]
  const row=(v:number)=>edge.map(s=>knot(east(s,v),arcadeLevel(s)))
  f.strip(row(18.7),row(21),'step')
  const t=bearing(wing(eastTurn,41,20.3))
  const paving:XY[]=[east(17,20.3),east(17,18.7),east(17,16.9),east(18.8,16.9),east(18.8,11.7),
    east(33.1,10.2),east(33.13,9.62),fromHIB([32.95,-5.9]),fromHIB([33.3,-8.1]),
    ...line(portico.from,t,7).slice(0,4).map(a=>bow(portico.inner,a)),
    [74.32318,66.16005],[74.45587,66.97757],east(41,20.3)]
  f.flat(paving,streetFloor,'step')
  // Close the last centimetres between the modelled portico and the
  // outside walls. There is no kerb through these openings.
  f.flat([east(17,20.3),east(17,21),east(39.75,21),bow(arc.hall,portico.to),
    ...line(portico.to,portico.from,10).slice(1).map(a=>bow(arc.hall,a)),
    ...paving.slice(9)],streetFloor,'walk')
}

// West portal. The undersides of the two existing flights are open to
// the garden. A flat landing at -1.50 separates eight and fourteen risers.
const {from:a,to:b,top,landing,foot,level}=parkStair
export const topStep=west(a,top)
export const stairFoot=west(a,foot)
export const stairRight=west(b,foot)
export const stairEnd=west(b,top)
function gardenFlight(f:MallGrade){
  const plate=(v:number,d:number,y:number)=>f.stair(west(a,v),west(b,v),west(b,d),west(a,d),y)
  const steps=(v:number,d:number,n:number,lo:number,hi:number)=>{
    for(let i=1;i<=n;i++)plate(v+(d-v)*(i-1)/n,v+(d-v)*i/n,lo+(hi-lo)*i/n)
  }
  steps(foot,landing[1],14,park,level)
  steps(landing[0],top,8,level,plaza)
  plate(landing[0],landing[1],level)
  const inner=topStep[0]
  const garden=[portalStart[1],topStep[1],stairEnd[1],parkPier[1]]
  f.rows(garden.map(v=>[knot([8.009,v],plaza),knot([inner,v],plaza)]),'walk')
  for(const [v,w] of [[garden[0],garden[1]],[garden[2],garden[3]]]){
    f.pad([inner,stairFoot[0]],[v,w],()=>park-.027,'walk',0)
  }
}

const zGate=portalStart[1],zStair=topStep[1],zFoot=stairEnd[1],zWing=parkPier[1]
export const mainStations=[
  [0,-.165,-.165,-.165,-.165,-.165],
  [zGate,-.134,-.151,-.172,-.194,plaza],
  [zStair,-.142,-.15,-.167,-.199,plaza],
  [zFoot,-.132,-.126,-.158,-.18,plaza],
  [zWing,-.111,-.126,-.146,-.17,plaza],
  [18,-.11,-.134,-.14,-.166,-.116],
  [24,-.134,-.157,-.143,-.174,-.153],
  [30,-.139,-.152,-.135,-.167,-.161],
  [36,-.132,-.149,-.143,-.166,-.151],
  [42,-.144,-.156,-.143,-.154,-.149],
  [plazaStart[1],-.181,-.152,-.158,-.172,-.183],
]
export const shoulder:Station[]=[
  knot(east(-2.9,21),porchFloor),knot(east(-2.15,23.98),-.152),knot(east(.2,28.46),-.155),
  [34.232,77.62,-.102],[34.044,81.81,.045],ringFront[ringFront.length-1],
]
const levelAt=(obs:XY[])=>profile(obs)
const plazaWest=levelAt([[plazaStart[1],-.181],[49,-.162],[53,-.063],[57,-.015],[60,.039],[63,.104],[66,.152],[70,.224],[75,.299],[80,.36],[83,.413],[86,.45]])
const plazaMiddle=levelAt([[plazaStart[1],-.158],[49,-.14],[53,-.07],[57,-.025],[60,.031],[63,.104],[66,.156],[70,.23],[75,.296],[80,.36],[83,.42],[86,.47]])
const plazaEast=levelAt([[plazaStart[1],-.183],[49,-.164],[52,-.17],[58,-.173],[64,-.147],[66.74,porchFloor]])
const eastBed=levelAt([[46,-.172],[50,-.146],[55,-.07],[60,.016],[66,.132],[70,.17],[75,.235],[80,.31],[83,.391],[86,.45]])
export const westernPlaza:Station[]=[]
function plazaRows(){
  const rows:Station[][]=[]
  for(const [u,v] of plazaEdge.slice(0,-1)){
    const east=Math.min(7.63,u*.69),inner=plazaEast(v)
    const lip=v>porchEdge[0][1]-.001?porchFloor:v>plazaStart[1]+.01?-.157:inner
    const at=levelAt([[east,eastBed(v)],[Math.max(east+(u-east)*.33,u-4),inner-.02],[u,lip]])
    const step:Station[]=[[aisle,v,plazaWest(v)],[-4.66,v,plazaWest(v)],[0,v,plazaMiddle(v)],
      [east*.58,v,plazaMiddle(v)*.42+eastBed(v)*.58]]
    for(const k of line(0,1,5))step.push([east+(u-east)*k,v,at(east+(u-east)*k)])
    step[9][2]=lip
    rows.push(step)
  }
  const heights=[
    [.148,.141,.167,.143,.102,.014,-.032,-.092,-.13],
    [.204,.2,.218,.182,.118,.066,.004,-.061,-.118],
    [.29,.292,.301,.258,.212,.17,.123,.055,-.043],
    [.33,.335,.342,.301,.264,.23,.182,.113,.029],
    [.392,.405,.419,.39,.354,.318,.279,.203,.104],
  ]
  for(const [i,[u,v,y]] of shoulder.slice(0,5).entries()){
    const xs=[aisle,-4.66,0,7.49,10.73,16.73,19.78,24.014,28.73,u]
    rows.push(xs.map((x,j)=>[x,v,j===9?y:heights[i][j]]))
  }
  rows.push(ringFront)
  for(const row of rows)westernPlaza.push(row[0])
  return rows
}
export function instructionalWalk(f:MallGrade){
  entrances(f)
  gardenFlight(f)
  const slabs=mainStations.map(([v,a,b,c,d,e],j):Station[]=>[
    [aisle,v,a],[-4.66,v,b],[0,v,c],[4.66,v,d],[j?8.009:7.86,v,e],
  ])
  f.rows(slabs,'red')
  f.rows(plazaRows(),'red')
}
