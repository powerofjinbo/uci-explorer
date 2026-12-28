import {between,join,moved,type Garden,type Stake} from './athleticsGardenGrade'
import {atPlaza,southLine} from './athleticsGardenWalks'
import {plazaLevel} from './athleticsSite'

// Each curb station gives the planting edge, paint, foot of the reveal,
// and outside lip of the dished concrete gutter. Normals turn through
// both corners instead of meeting at the old angular road footprint.
type Section={soil:Stake,paint:Stake,toe:Stake,channel:Stake}
function curb(soil:Stake,angle:number,h=.143,miter=1):Section{
  const c=miter*Math.cos(angle),s=miter*Math.sin(angle)
  const paint=moved(soil,.156*c,.156*s,-.007),toe=moved(paint,0,0,-h)
  return {soil,paint,toe,channel:moved(toe,.282*c,.282*s,.011)}
}
function edging(g:Garden,line:Section[]){
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i]
    g.panel('red',a.soil,b.soil,b.paint,a.paint)
    g.lip('red',.18,a.paint,b.paint)
    g.panel('gutter',a.toe,b.toe,b.channel,a.channel)
  }
}
const half=Math.PI/2
// Fire lane in front of the long office wing. Keep the far half of the
// road free for the water tank site. The last column is its crown.
const front=[
  [-29.45,19.31,-1.25,-1.19],[-27.68,19.21,-1.208,-1.157],[-25.65,19.13,-1.14,-1.139],
  [-22,19.06,-1.132,-1.184],[-19,18.98,-1.195,-1.261],[-15,18.88,-1.31,-1.375],
  [-11,18.81,-1.441,-1.478],[-7,18.77,-1.552,-1.582],[-3,18.8,-1.652,-1.701],
  [-.589,18.82,-1.723,-1.78],[3.4,18.87,-1.851,-1.91],[7.6,18.96,-1.974,-2.024],
  [11.6,19.1,-2.071,-2.12],[15.4,19.27,-2.141,-2.20],[18.8,19.57,-2.209,-2.29],
  [21.58,19.81,-2.279,-2.33],[24.44,19.95,-2.335,-2.386],[26.65,20.02,-2.349,-2.428],
]
export const verge:Stake[]=front.map(([u,v,h])=>[u,v,h])
const corner=Array.from({length:5},(_,i)=>{
  const a=half*(1-(i+1)/5),r=.86
  return curb([26.65+r*Math.cos(a),19.16+r*Math.sin(a),-2.349],a)
})
const cabinetMouth=join('verge 3',3)
const west=[...verge.map(p=>curb(p,half)),...corner,
  curb([27.55,18.01,-2.349],0),curb(cabinetMouth,.65,.143,1.25)]
const final=west[west.length-1]
const northEnd=join('plaza',8)
const atRoad=(u:number):Stake=>[u,17,plazaLevel(u,17)]
const westEdge:Stake[]=[[26.65,25.5,-2.428],[28.54,25.86,-2.457],[31.1,26.35,-2.494],
  [33.02,26.35,-2.491],[34.32,26.35,-2.495],[35.83,26.35,-2.501]]
const atTurn=front.length-1
const lane=front.map(([u,,,h],i):Stake=>i===atTurn?westEdge[0]:[u,u<=15.4?24:24+(u-15.4)*.108,h])

function service(g:Garden){
  edging(g,west)
  const channel=west.map(p=>p.channel)
  g.stitch('road',lane,channel)
  g.lip('road',.21,...lane)
  g.lip('road',.32,lane[0],channel[0],west[0].toe)
  // Fold the pad edge around the two utility cabinets. Keep the pad almost
  // level, independent of the steeply falling bank beside the wall.
  const pocket:Stake=[24.63,17.53,-2.307]
  const pad=[padEnd,...verge.slice(15),...west.slice(front.length).map(p=>p.soil),padCorner,padEnd]
  g.fan('stall',pocket,...pad)

  // The red return across the narrow tip of the lamp bed dies flush into
  // the accessible route. No curb crosses the central strip.
  const p=join('verge 3',2),q=join('verge 2',2)
  const inner=moved(p,.046,.148,-.007),rim=moved(inner,0,0,-.143)
  const outer=moved(p,.127,.415,-.147)
  g.panel('red',p,cabinetMouth,final.paint,inner)
  g.lip('red',.155,inner,final.paint)
  // The old lamp bed uses two almost collinear segments along the
  // straight west edge of the plaza. Close the millimetre-wide wedges
  // at matching elevations without extrapolating a steep triangle.
  const align=([,v,y]:Stake):Stake=>{
    const a=join('plaza',0)
    return [between(a,northEnd,(v-a[1])/(17-a[1]))[0],v,y]
  }
  const j=align(q),k=align(p)
  g.panel('earth',join('verge 2',1),q,j)
  g.panel('earth',q,j,k,p)
  g.lip('earth',.325,j,k,northEnd)
  g.panel('red',p,k,northEnd)
  g.panel('red',p,inner,northEnd)
  g.lip('red',.162,inner,northEnd)
  g.panel('gutter',final.toe,final.channel,outer,rim)
  g.panel('gutter',rim,outer,northEnd)
  const roadKnee:Stake=[28.54,20.95,-2.488],northKnee:Stake=[28.54,17.51,-2.542]
  g.fan('road',roadKnee,...channel.slice(atTurn),northKnee)
  g.panel('road',roadKnee,channel[atTurn],lane[atTurn],westEdge[1])
  g.fan('road',northKnee,final.channel,outer,northEnd)
  g.panel('road',northKnee,northEnd,curbRows[0][1],roadKnee)
  g.panel('road',roadKnee,curbRows[0][1],westEdge[2],westEdge[1])
  g.lip('road',.21,westEdge[0],westEdge[1],westEdge[2])
}

// Flat concrete strip crossing the lane, with painted hatching alongside.
const curbRows:Stake[][]=[
  [northEnd,[31.1,20.95,-2.534],westEdge[2]],
  [atRoad(33.02),[33.02,20.95,-2.582],westEdge[3]],
  [atRoad(34.32),[34.32,20.95,-2.574],westEdge[4]],
  [atRoad(35.882),[35.882,20.95,-2.54],westEdge[5]],
]
export const padEnd:Stake=[21.58,15.43,-2.274],padCorner:Stake=[27.471,15.43,-2.477]
export const cabinet:Stake=[24.53,17.44,-2.302]
export const hydrant=[38.40,23.34] as const

// The east beds sit on a low knoll with a much longer radius at the
// hydrant than at the cabinet pad. Elevations are on the high curb edge.
const toe:Stake=[36.32,17,plazaLevel(36.32,17)]
const returnLine=[
  curb(toe,Math.PI,0),curb([36.32,17.92,-2.395],Math.PI),curb([36.32,20.95,-2.401],Math.PI),
  curb([36.32,22.62,-2.394],Math.PI),
  ...Array.from({length:6},(_,i)=>{
    const a=Math.PI-half*(i+1)/6
    return curb([37.63+1.31*Math.cos(a),22.62+1.31*Math.sin(a),-2.394+.006*i],a)
  }),
]
// Boundary between the two sites follows the centre of the curving lane.
const south=[
  [37.63,23.93,-2.364,0,26.34,-2.47],[39.76,23.86,-2.302,.091,26.25,-2.42],
  [41.5,23.59,-2.241,.19,25.97,-2.386],[43.8,23.01,-2.159,.325,25.47,-2.317],
  [46.55,21.95,-2.013,.397,24.32,-2.185],[48.37,21.12,-1.917,.409,23.54,-2.084],
  [50.68,20.12,-1.767,.409,22.56,-1.914],[52.61,19.29,-1.636,.409,21.74,-1.773],
  [53.67,18.84,-1.584,.409,21.29,-1.708],
]
const bend=south.map(([u,v,h,a])=>curb([u,v,h],half-a))
export const fireEdge=[...west,...returnLine,...bend.slice(1)]
export const hydrantRim=bend.map(p=>p.soil)
export const islandFoot=returnLine.map(p=>p.soil)
function forecourt(g:Garden){
  for(let i=0;i<3;i++)g.stitch(i===1?'walk':'road',curbRows[i],curbRows[i+1])
  g.lip('road',.22,...westEdge.slice(2))
  edging(g,returnLine)
  edging(g,bend)
  const channel=returnLine.map(p=>p.channel),h=curbRows[3]
  const turn=south.map(([u,,,,v,y]):Stake=>[u,v,y])
  g.fan('road',h[2],...channel.slice(2),turn[0])
  g.stitch('road',turn,bend.map(p=>p.channel))
  g.lip('road',.25,h[2],...turn)
  g.lip('road',.27,turn[turn.length-1],bend[bend.length-1].channel,bend[bend.length-1].toe)
}

export function driveway(g:Garden){
  service(g)
  forecourt(g)
  g.lip('curb',.12,atPlaza(17),southLine[0])
}
