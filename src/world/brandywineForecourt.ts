import {towerAprons} from './brandywineApproach'
import {stations,triangulate} from './bonneyGrade'
import {CourtGrade,profile} from './highBayGrade'
import type {Ground} from './studentGradeField'
import type {XY} from './surveySites'
import {cheek,flights,front,frontage,gardenFront,hallPoint,oval,stairLeft,stairRight,westLanding,westNook,northWest} from './brandywinePlan'

export const lowerGrade=new CourtGrade()
const field=lowerGrade
export const shortFlight={left:-33.802,right:-30.209,run:1.087,lo:10.159,hi:10.592}
export const stepLine=(a:number)=>42.536+.092*(a+32.01)
export const entryStep=(i:number)=>shortFlight.lo+(shortFlight.hi-shortFlight.lo)*i/3

// Tree wells in the sunken patio and in the mouth of the south approach
// follow the existing campus tree survey. Keep the southernmost apron
// clear for the two pairs of doors and the accessible approach from east.
export const patioBed=oval(-34.82,17.443,.841,1.136)
export const cornerBed:XY[]=[[-32.452,28.44],[-30.136,29.712],[-28.935,30.732],[-28.36,32.081],
  [-28.592,34.142],[-29.326,35.327],[-30.658,35.463],[-31.369,34.927],[-31.793,33.791]]
export const outsideBed:XY[]=[hallPoint(5.618,2.095),[-12.077,34.96],[-9.47,35.316],
  [-9.151,36.473],[-9.806,37.088],[-14.541,37.467],[-14.805,38.423],
  [-15.742,39.063],[-17.188,39.136],hallPoint(5.674,6.194),hallPoint(5.493,4.51)]
const first=flights[0]
const ringEdge:XY[]=[[-46.762,40.645],[-46.281,36],[-45.851,32.911]]
const southRun=profile([[-44,10.466],[-41,10.313],[-38.11,10.205],[-35.484,10.135],[-32,10.143],[-21,10.116],[-12,10.141],[-9,10.286],[-6,10.566]])
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const shopSide=profile([[2.22,10.125],[7.566,10.103],[17.071,10.09],[27.431,10.133],[33.188,10.103],[38.334,10.137],[42.092,10.159]])
export const apronY:Ground=(a,b)=>{
  if(b>=42.05&&a>=shortFlight.left-.07&&a<=shortFlight.right+.07)return shortFlight.lo
  if(a> -10.874) {
    const mix=clamp((a+10.874)/4.659)
    const low=10.156+.018*clamp((b-34.96)/6.023)
    return low+mix*(10.858-low-.415*clamp((b-36.568)/4.736))
  }
  const base=shopSide(b)+clamp((a+34.488)/3.714)*.033*clamp((34.311-b)/3.536)
  return base+(southRun(a)-base)*clamp((b-32.172)/3.471)
}
const westSide:XY[]=[[shortFlight.left,stepLine(shortFlight.left)],[-34.851,41.927],[-36.558,41.139],
  [-39.603,41.018],[-41.287,41.488],[-43.103,42.317]]
const eastSide:XY[]=[[-16.716,42.273],[-23.473,41.964],[-29.482,41.897],[shortFlight.right,stepLine(shortFlight.right)]]
const forecourt:XY[]=[
  [-38.982,7.043],[-37.142,4.842],[-35.778,cheek],...frontage,
  [-6.215,front],[-6.215,36.568],[-6.215,41.304],[-6.215,42.389],[-10.17,42.246],...eastSide,...westSide,[-44.304,42.152],
  ...ringEdge,[-42.169,33.576],[-40.256,34.413],[-39.023,34.563],[-35.816,34.854],
  [-34.024,34.906],[-34.012,33.339],[-34.731,32.893],[-37.179,33.012],[-38.982,31.855],
]
export const lipBed:XY[]=[[-38.982,7.043],[-38.982,31.855],[-37.179,33.012],[-34.731,32.893],
  [-34.012,33.339],[-34.024,34.906],[-35.816,34.854],[-39.023,34.563],[-40.256,34.413],
  [-42.169,33.576],[-41.876,26.195],[-41.562,18.561],[-41.426,7.043]]
const ringY=profile([[2,10.934],[13,10.947],[21,10.827],[27,10.796],[30,10.728],[34.4,10.608]])
const planterY:Ground=(a,b)=>{
  const k=clamp((-a-37.893)/1.88)*clamp((34.79-b)/2.036)
  return apronY(a,b)+k*(ringY(b)-apronY(a,b))
}
const paving=(ring:XY[],beds:XY[][],grade:Ground)=>{
  const line=stations(ring)
  const wells=beds.map(stations)
  triangulate(field,line,wells,grade,'walk')
  field.skirt([...line,line[0]],grade,.755)
  for(const bed of wells)triangulate(field,bed,[],grade,'earth')
}
paving(forecourt,[patioBed,cornerBed,outsideBed],apronY)
triangulate(field,stations(lipBed),[],planterY,'earth')

// The ramp meets the general campus path at a higher datum than the
// restaurant. Constrain both sides at each station to a measured grade.
export const southEdge=profile([[-6.215,10.858],[-.893,10.961],[5.263,11.196],
  [10.112,11.383],[14.371,11.356],[18.06,11.539],[22.116,11.718],[28.097,11.886],[32.733,12.095]])
const southWidth=profile([[-6.215,42.389],[4.729,42.811],[12.459,42.315],[18.06,41.967],
  [22.116,40.564],[28.097,38.712],[32.733,36.679]])
const southLow=profile([[-6.215,10.443],[-.893,10.767],[5.263,10.989],[9,11.175],
  [14.371,11.096],[18.06,11.232],[22.116,11.148],[28.097,11.676],[32.733,11.839]])
const middle=(a:number)=>gardenFront(a)+2.188
const roadY:Ground=(a,b)=>{
  const v=clamp((b-middle(a))/(southWidth(a)-middle(a)-1.085))
  return southEdge(a)+(southLow(a)-southEdge(a))*v
}
export const southPlanter={start:-5.921,end:9.37,back:front,edge:36.568,top:11.842}
const run=[-6.215,southPlanter.start,-.893,2.84,5.263,8.254,southPlanter.end,10.112,14.371,16.162,18.06,22.116,25.046,28.097,30.526,32.733]
field.run(run.slice(0,2),gardenFront,middle,roadY,'earth',false,.78)
field.run(run.slice(1,7),gardenFront,middle,()=>southPlanter.top-.093,'earth')
field.run(run.slice(6),gardenFront,middle,roadY,'earth',false,.732)
field.run(run,middle,a=>southWidth(a)-1.085,roadY,'walk',false,.735)
field.run(run,a=>southWidth(a)-1.085,southWidth,roadY,'walk',false,.735)

const {left,right,run:short,hi}=shortFlight
const sections=[left,(left+right)/2,right]
for(let i=0;i<3;i++){
  const end=short*(i+1)/3,y=entryStep(i+1)
  field.run(sections,a=>stepLine(a)+short*i/3,a=>stepLine(a)+end,()=>y,'step')
}
const sidewalk:Ground=(a,b)=>hi+.014*(b-stepLine(a)-short)
field.run(sections,a=>stepLine(a)+short,()=>46.066,sidewalk,'walk',false,.741)

// The bottom stair is flanked by two sloped islands. Their rounded noses
// are also the edge of the upper path, so share its exact breaklines.
const stairWing=(west:boolean)=>{
  const x=west?left:right,side=west?westSide:[...eastSide].reverse()
  const nose=stepLine(x)+short
  const edge:XY[]=west?[
    [x,nose],[-33.803,44.146],[-33.877,44.382],[-34.091,44.695],[-34.473,44.912],[-35.02,44.963],
    [-37.481,44.853],[-39.719,44.517],[-41.309,43.882],[-42.287,43.162],side[side.length-1],
  ]:[
    [x,nose],[-30.195,44.089],[-30.089,44.318],[-29.832,44.568],[-29.469,44.671],
    [-26.819,44.706],[-20.774,44.997],[-18.19,45.035],[-17.581,44.837],[-17.155,44.358],
    [-16.994,43.697],side[side.length-1],
  ]
  const roadY:Ground=(a,b)=>{
    const h=sidewalk(x,b),flat=west?10.414:10.634
    return h+(flat-h)*clamp(west?(-a-38.107)/4.996:(a+30.095)/8.329)
  }
  const curve=profile(side.slice().reverse().sort((p,q)=>p[0]-q[0]))
  const wingY:Ground=(a,b)=>{
    const t=clamp((b-curve(a))/(1.098+clamp((Math.abs(a-x)-.009)/.795)*.162))
    return apronY(a,b)*(1-t)+t*roadY(a,b)
  }
  const bed=side.concat(edge.slice(0,-1).reverse())
  const path=edge.concat([[edge[edge.length-1][0],46.066],[x,46.066]])
  const rim=stations(bed),walk=stations(path)
  triangulate(field,rim,[],wingY,'earth')
  // Constrain the crown along a stepped profile, avoiding a single
  // triangular fill between the low edge and the far landing.
  const height:Ground=(a,b)=>b<45.039&&Math.abs(a-x)>.001?wingY(a,b):roadY(a,b)
  triangulate(field,walk,[],height,'walk')
  field.skirt([...walk,walk[0]],height,.741)
  return bed
}
export const stairBeds=[stairWing(true),stairWing(false)]

// Main stairs. Each tread has an independent horizontal surface. Landings
// lengthen the last tread and reach into the seating wall on the north.
export const landings:XY[]=[]
flights.forEach(({a,end,steps,lo,hi},i)=>{
  const width=(end-a)/steps
  for(let j=0;j<steps;j++){
    const top=lo+(hi-lo)*(j+1)/steps
    field.pad([a+width*j,a+width*(j+1)],[stairLeft,stairRight],()=>top,'step',0)
  }
  const start=flights[i+1]?.a
  if(start!==undefined) {
    landings.push([end,start])
    field.pad([end,start],[stairLeft,stairRight],()=>hi,'step',0)
  }
})
const topApron:XY[]=[[-44.288,northWest[1]],northWest,westNook,[westLanding,-8.127],[-35.421,-8.127],
  [-35.421,-7.12],[first.a,-7.12],[first.a,stairLeft],[first.a,stairRight],[-44.322,stairRight]]
const crossing:Ground=(a,b)=>{
  const fall=clamp((-b-2.21)/6.532)*.262
  return first.lo-fall+.012*clamp((-a-39.121)/4)
}
paving(topApron,[],crossing)
export const sideBed:XY[]=[[-41.426,7.043],[-38.982,7.043],[-37.142,4.842],[-35.778,cheek],
  [-35.778,stairRight],[first.a,stairRight],[-41.426,stairRight]]
const sideY:Ground=(a,b)=>{
  const f=clamp((a+39.453)/1.101)*clamp((b-stairRight)/1.51)
  return first.lo+f*(apronY(a,b)-first.lo)
}
triangulate(field,stations(sideBed),[],sideY,'earth')
field.slab([[-35.778,cheek],[frontage[0][0],cheek],[frontage[0][0],stairRight],[-35.778,stairRight]],
  ()=>apronY(-35.778,cheek),'curb',.92)
towerAprons(field)
