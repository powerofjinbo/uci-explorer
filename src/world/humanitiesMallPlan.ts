// Distances along the Humanities bridge axis, measured south from the
// apron joint. The centre of the fan is also the common centre of HIB's
// bowed walls. The two wings meet the mall at 90 and 10 degrees.
import {axis,instructionalGrid,kriegerGrid,metric,pivot,plan,type Axis,type XY} from './surveySites'
import {arc,bearing,corners,eastTurn,gallery,polar,porch,westTurn,wing} from './instructionalPlan'

export const mallGrid=pivot(axis(-159.62,-437.52,-.469212),-55,127.55)
const from=(grid:Axis)=>(p:XY)=>metric(mallGrid,...plan(grid,...p))
export const fromHIB=from(instructionalGrid),fromKrieger=from(kriegerGrid)
export const bow=(r:number,t:number)=>fromHIB(polar(r,t))
export const east=(s:number,v:number)=>fromHIB(wing(eastTurn,s,v))
export const west=(s:number,v:number)=>fromHIB(wing(westTurn,s,v))
export const eastAngle=instructionalGrid.angle+eastTurn-mallGrid.angle
export const hub=bow(0,0)
export const plazaStart=fromHIB(corners.plazaWest)
export const porchEdge=Array.from({length:16},(_,i)=>bow(arc.plaza,gallery.from+(-53.6-gallery.from)*i/15))
const [pa,pb]=porch.passage
export const porchFloor:XY[]=[
  ...porchEdge,...Array.from({length:8},(_,i)=>bow(porch.back,-54.1+(pb+54.1)*i/7)),
  bow(44.05,pb),bow(44.05,pa),bow(porch.inner,-90.5),bow(38,-91.4),bow(37.5,-99.3),
]
export const plazaEdge=[plazaStart,bow(arc.plaza,(bearing(corners.plazaWest)+gallery.from)/2),...porchEdge,east(-2.9,21)]
export const portalStart=west(-43.179,30.96)
export const parkPier=west(-35.021,19.344)
export const aisle=-7.86
export const line=(a:number,b:number,n:number)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
export const angleLine=(a:number,b:number,n:number)=>line(a*Math.PI/180,b*Math.PI/180,n)
export const offset=([x,z]:XY,angle:number,r:number):XY=>[x+r*Math.cos(angle),z+r*Math.sin(angle)]
export const polarPoint=([x,z]:XY,r:number,t:number):XY=>offset([x,z],t*Math.PI/180,r)

// The saw cuts and paired bands on the plaza are continuous with the
// measured 12-foot grid of Ring Mall, including its slight skew.
export const ringFront=[
  [29.6,.45],[22,.47],[14.24,.459],[11,.45],[5,.44],[1.944,.419],
  [0,.38],[-1.944,.332],[-7,.25],[-11.35,.15],
].map(([v,h])=>[...fromKrieger([-50,v]),h] as Station)
export const cornerJoint:Station=[...fromKrieger([-46.45,-10.62]),.314]
export type Station=[x:number,z:number,y:number]
export const knot=([u,v]:XY,y:number):Station=>[u,v,y]
export const at=(a:Station,b:Station,f:number):Station=>[
  a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,
]

// Raised beds and round stone tree surrounds on the Arts approach.
// The two benches at each end are between tree stations.
export type Well={u:number,v:number,outer:number,inner:number,top:number,soil:number}
export const mallWells:Well[]=[]
for(const [s,us] of [[-1,[-4.95,-4.84,-4.78,-4.74,-4.68,-4.63,-4.59,-4.49]],
  [1,[4.54,4.62,4.66,4.72,4.75,4.79,4.81,4.87]]] as const){
  for(const [i,v] of [2.94,11.97,17.98,24.04,30.08,36.15,42.19,51.27].entries()){
    if(s>0&&i===2)continue
    const base=v>49?-.102:s>0?-.166:-.14
    mallWells.push({u:us[i],v,outer:.934,inner:.798,top:base+.174,soil:base+.109})
  }
}
export const mallBowls:Well[]=[
  {u:7.09,v:59.08,outer:3.79,inner:3.166,top:.432,soil:.349},
  {u:18.687,v:69.22,outer:3.767,inner:3.14,top:.442,soil:.348},
]
export const star={u:-.34,v:79.397,outer:5.179,inner:4.296,top:.865,soil:.754}
export const starPlan=(side:number)=>Array.from({length:16},(_,i)=>
  offset([star.u,star.v],i*Math.PI/8,side*(i%2?1/Math.cos(Math.PI/8):Math.SQRT2)))
