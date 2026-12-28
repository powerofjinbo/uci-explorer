// The edge of the classroom wing stands on the axis of the bridge.
// From the lounge onwards the plaza slopes back to Ring Mall. The
// break in crossfall in front of the gateway is visible in the survey.
import type {MallGrade} from './humanitiesMallGrade'
import {aisle,at,knot,type Station} from './humanitiesMallPlan'
import {plazaStation} from './gatewayHumanitiesPlan'
import {aisleHeight} from './humanitiesMallBay'
import {core,hg,lounge,lowerRing,recess,westSeam} from './humanitiesMallGateway'
import {mainStations,westernPlaza} from './humanitiesMallWalk'

export const wingBed=-9.698
export const wingFoot=lounge[5][1]
export const mallBend:Station[]=[
  [-31.199,70.381,.112],[-31.793,73.417,.216],[-32.036,77.773,.272],
  [-31.474,83.818,.34],[-30.168,88.329,.383],
]
export const frontBed=lowerRing.map((p,i)=>{
  if(i===0)return at(knot(p,-.027),mallBend[0],.542)
  const d=1.508+.204*Math.sin(i*Math.PI/(lowerRing.length-1))
  const q=hg(plazaStation(i*9.35/(lowerRing.length-1),d))
  return knot(q,-.027-.053*Math.sin(Math.PI*i/(lowerRing.length-1))+.034)
})
const apron:Station[]=[
  [-28.118,70.113,.183],[-26.183,73.618,.242],[-24.277,77.841,.312],
  [-21.553,83.809,.408],[-20.733,88.62,.474],
]

function lecturePlanting(f:MallGrade){
  const cross=(z:number):Station[]=>{
    const h=aisleHeight(z),t=(z-recess[1])/(wingFoot-recess[1])
    const x=recess[0]+(lounge[5][0]-recess[0])*t
    return [[x,z,-.114+.085*t],[wingBed,z,h+.015],[aisle,z,h]]
  }
  const garden=[recess[1],...mainStations.map(p=>p[0]).filter(z=>z>recess[1]&&z<wingFoot),wingFoot].map(cross)
  f.rows(garden.map(r=>r.slice(0,2)),'earth')
  f.rows(garden.map(r=>r.slice(1)),'red')
  return cross(wingFoot)
}

function arcade(f:MallGrade){
  const last=lecturePlanting(f)
  const side=westernPlaza
  const lobby=lounge.slice(0,5).map((p,i)=>knot(p,[-.009,-.041,-.058,-.044,-.042][i]))
  const threshold=knot(core[2],-.014)
  const landing:Station[]=[[-25.08,51.926,-.051],[-21.44,51.926,-.114],[-17.532,51.926,-.198],[-12.54,51.926,-.208],side[7]]
  const channel:Station[]=[[-25.07,56.429,-.071],[-21.33,56.429,-.113],[-17.08,56.429,-.091],[-12.54,56.429,-.018],side[11]]
  const walk:Station[]=[[-25.334,59.885,-.052],[-21.59,59.885,-.032],[-17.09,59.885,.017],[-12.54,59.885,.032],side[13]]
  const bins:Station[]=[[-25.343,62.953,.034],[-21.59,62.953,.062],[-17.09,62.953,.094],[-12.54,62.953,.111],side[15]]
  const paving:Station[]=[[-26.045,66.598,.104],[-21.59,66.598,.168],[-17.09,66.598,.148],[-12.54,66.598,.172],side[17]]
  const crossing:Station[]=[apron[0],[-21.59,70.113,.205],[-17.09,70.113,.212],[-12.54,70.113,.227],side[19]]
  f.area([...lobby,...last,...side.slice(0,8),...landing.slice(0,4).reverse()],'red')
  f.area([lobby[0],landing[0],channel[0],walk[0],knot(core[0],-.012),knot(core[1],-.009),threshold],'red')
  const rows=[landing,channel,walk,bins,paving,crossing]
  f.rows(rows.map(row=>row.slice(0,4)),'red')
  const ends=[7,11,13,15,17,19]
  for(let i=1;i<rows.length;i++){
    f.area([rows[i-1][3],...side.slice(ends[i-1],ends[i]+1),rows[i][3]],'red')
  }
  const edge=lowerRing.map((p,i)=>knot(p,-.027-.053*Math.sin(Math.PI*i/(lowerRing.length-1))))
  f.strip(edge,frontBed,'earth')
  f.area([knot(core[0],-.012),walk[0],bins[0],paving[0],apron[0],mallBend[0],
    ...frontBed,edge[edge.length-1]],'red')
  return crossing
}

export const bankPath:Station[]=[
  mallBend[4],[-28.697,92.316,.462],[-26.096,97.194,.615],[-20.765,97.523,.654],[-16.737,97.348,.697],at(westSeam[2],westSeam[3],.494),
]
export function gatewayApproach(f:MallGrade){
  const last=arcade(f)
  const p=westernPlaza
  const a:Station[]=[apron[1],[-21.59,73.909,.245],[-17.09,74.05,.253],[-12.54,74.362,.281],p[20]]
  const b:Station[]=[apron[2],[-21.59,77.841,.315],[-17.09,77.841,.325],[-12.54,77.74,.351],p[21]]
  f.rows([last,a,b],'red')
  const c:Station[]=[apron[3],[-17.09,82.614,.382],[-12.54,82.053,.395],p[22]]
  f.area([...b,...c.slice().reverse()],'red')
  f.strip(apron,mallBend,'red')
  f.area([...c,...westSeam.slice(0,3),[-16.777,93.617,.561],[-21.22,93.614,.556],apron[4]],'red')
  f.area([mallBend[4],apron[4],[-21.22,93.614,.556],[-16.777,93.617,.561],westSeam[2],
    ...bankPath.slice(1).reverse()],'red')
  f.area([...bankPath.slice(2),...westSeam.slice(3,6)],'earth')
}
