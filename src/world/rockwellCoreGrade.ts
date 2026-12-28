import {CourtGrade,profile} from './highBayGrade'
import {axis,metric,plan,rockwellGrid as grid,auditoriumGrid,ehGrid,type Axis,type XY} from './surveySites'
import {doorSet,doorWidth,groundDoors,porch,recU,recV,recess} from './rockwellPlan'
import {audBack,auditoriumWalls,brickWidth,lobby,towerHeel} from './rockwellAuditoriumPlan'
import {stepIn} from './rockwellStairPlan'
import type {Ground} from './studentGradeField'

// All breaklines use the engineering centre's grid. Rotate the two
// slanting brick elevations and the edge of 308 into it, so that the
// pavers meet the walls and stairs even at the acute corners.
const inGrid=(other:Axis)=>axis(...metric(grid,other.x,other.z),other.angle-grid.angle)
const aud=inGrid(auditoriumGrid),hall=inGrid(ehGrid)
export const atAud=(x:number,z:number)=>plan(aud,x,z)
export const atHall=(x:number,z:number)=>plan(hall,x,z)
export const [backX,backZ]=atAud(audBack,brickWidth(audBack))
export const [farX,farZ]=atAud(audBack,-brickWidth(audBack))
const [frontX,frontZ]=atAud(lobby,brickWidth(lobby))
const [heelX,heelZ]=atAud(towerHeel,-brickWidth(towerHeel))
export const brick=(x:number)=>backZ+(frontZ-backZ)*(x-backX)/(frontX-backX)
const hidden=(x:number)=>farZ+(heelZ-farZ)*(x-farX)/(heelX-farX)
export const endX=(v:number)=>backX+(farX-backX)*(v-backZ)/(farZ-backZ)
export const east=27.017,west=-40.521,sill=22.679,kerb=-29.736
export const lowEdge=-8.107
export const backSteps=[-17.221,-recU,lowEdge,-5.334,11.251,12.528,8] as const
export const palm=[6.48,23.77,9.15,11.682] as const
export const dining=[14.13,25.97,16.76,20.071] as const
export const sign=[1.05,3.674,19.508,sill] as const

// Sections across the front court surveyed perpendicular to the
// building. A broad shallow valley drains the walk in front of the
// exterior staircase, then the ground rises again by the tables.
const us=[sign[0],3.674,6.48,10.061,14.13,17.359,21.587,23.77,25.97,east]
const vs=[recV,7.232,9.15,11.682,14.177,16.76,19.508,20.071,sill]
const rows=[
  [12.584,12.568,12.56,12.551,12.583,12.606,12.584,12.541,12.511,12.511],
  [12.538,12.537,stepIn,12.564,12.583,12.601,12.58,12.496,12.468,12.47],
  [12.514,12.504,12.554,12.595,12.616,12.66,12.603,12.53,12.48,12.481],
  [12.503,12.494,12.468,12.403,12.451,12.492,12.503,12.508,12.521,12.526],
  [12.52,12.504,12.45,12.453,12.506,12.524,12.543,12.55,12.55,12.557],
  [12.568,12.557,12.54,12.546,12.561,12.575,12.588,12.612,12.618,12.621],
  [12.645,12.634,12.613,12.64,12.686,12.723,12.741,12.752,12.741,12.72],
  [12.656,12.652,12.626,12.647,12.68,12.71,12.727,12.731,12.722,12.71],
  [12.698,12.702,12.651,12.667,12.719,12.745,12.742,12.718,12.701,12.689],
].map(row=>profile(us.map((u,i)=>[u,row[i]])))
export const tableGrade:Ground=(u,v)=>{
  for(let i=1;i<vs.length;i++)if(v<=vs[i]){
    const a=rows[i-1](u),b=rows[i](u)
    return a+(b-a)*(v-vs[i-1])/(vs[i]-vs[i-1])
  }
  return rows[rows.length-1](u)
}

function court(g:CourtGrade){
  const [left,right]=porch,upper=sign[0]
  const [joint,corner,shoulder,toe,gate,...reveal]=auditoriumWalls[0].slice(3,-1).map(([u,v])=>atAud(u,v))
  const first=(x:number)=>x>upper?tableGrade(x,recV):12.584
  g.pad([left,upper,3.674,6.48,right],[recess,recV],(x,z)=>12.591+(first(x)-12.591)*(z-recess)/(recV-recess),'walk')
  for(const u of groundDoors)
    g.pad([u-doorWidth/2,u+doorWidth/2],[recess-doorSet,recess],()=>12.591,'walk')
  // The back wall of the canopy has two small returns, and the door
  // leaves sit behind the glass line. Trace both returns in the paving.
  const level:Ground=(u,v)=>u>=upper-.0001?tableGrade(u,v):
    v<6.1?12.584:v<12.981?12.533:u< -5.96?12.591:12.557
  const edge=vs.filter(z=>z<frontZ).reverse().map((z):XY=>[upper,z])
  g.slab([joint,corner,shoulder,toe,gate,...reveal,[upper,frontZ],...edge],level,'walk')
  // Fold across the line of the jamb before rising to the retaining
  // wall. The door reveal itself stays level across both pairs of doors.
  g.pad([frontX,upper],[frontZ,sill],(x,z)=>x===upper?tableGrade(x,z):z===frontZ?12.591:12.66,'walk')
  // Narrow side approach between the last masonry bay and the upper
  // retaining wall. The secondary door is below the lobby threshold.
  const side=[-9.337,-8.377,frontX]
  g.run(side,brick,()=>sill,(x,z)=>{
    const q=(x-side[0])/(frontX-side[0]),t=(z-brick(x))/(sill-brick(x))
    return 12.451+.14*q*q+t*(.017+.052*q)
  },'walk',false,.786)
  for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
    const x=us[i-1],z=vs[j-1]
    const soil=[palm,dining,sign].some(([a,b,c,d])=>x>=a&&x<b&&z>=c&&z<d)
    const finish=soil?'earth':z>=dining[3]?'stone':'walk'
    g.pad([x,us[i]],[z,vs[j]],tableGrade,finish,0)
  }
  g.skirt(vs.map(z=>[east,z]),tableGrade,.56)
  g.skirt(us.map(u=>[u,recV]),tableGrade,.56)
}

// The path behind the offices is over a metre lower than the small
// bicycle court at the west end. Eight treads appear in both orthos.
const alley=profile([[kerb,10.263],[-26.08,10.573],[-22.006,10.917],[-19.458,11.096],
  [-17.221,11.251],[-recU,11.251],[-13.109,11.375],[-9.742,11.51],[-6.776,11.626],
  [-2.078,11.683],[3.412,11.754],[9.628,11.819],[14.721,11.926],
  [18.756,11.987],[22.53,12.079],[east,12.178]])
const outerFall=profile([[kerb,-.023],[-19.45,-.062],[-13.109,-.023],[9.628,.001],
  [14.721,.015],[18.756,.329],[22.53,.214],[east,.367]])
export const alleyY:Ground=(x,z)=>alley(x)+outerFall(x)*((lowEdge-z)/2.601)**2
const nearWall=profile([[-recU,12.322],[-12,12.329],[-6.776,12.317],[0,12.337],
  [9.628,12.417],[recU,12.392],[18.756,12.265],[22.53,12.522],[east,12.674]])
const behind:Ground=(x,z)=>{
  const t=(z-lowEdge)/(-recV-lowEdge)
  return alley(x)+(nearWall(x)-alley(x))*t**1.448
}
const topEnd:Ground=(x,z)=>12.528+.0068*(x+16.455)+.0043*(z+5.334)
// Cross sections of the planted bank next to the bicycle court.
// The toe turns sharply towards the back wall of the auditorium.
const bankX=[kerb,-27.562,-26.117,-24.773,-23.156,-22.638,-20.369]
const bankProfile=(ys:number[])=>profile(bankX.map((u,i)=>[u,ys[i]]))
const belt=bankProfile([10.196,10.791,10.902,11.178,11.663,11.731,12.501])
const middle=bankProfile([10.115,10.832,10.977,11.217,11.531,11.71,12.524])
const base=bankProfile([10.003,10.045,10.091,10.207,11.583,12.143,12.544])
const bank:Ground=(x,z)=>{
  const t=(z-lowEdge)/(backSteps[3]-lowEdge)
  const h=x> -20.369?topEnd(x,backSteps[3]):belt(x)
  return alley(x)+(h-alley(x))*t
}
function rear(g:CourtGrade){
  const [a,b,c,d,lo,hi,n]=backSteps
  const left=[...bankX,a]
  const right=[b,-13.109,-9.742,-6.776,-2.078,3.412,9.628,14.721,recU,18.756,22.53,east]
  g.pad([...left,...right],[-10.708,-9.409,c],alleyY,'walk')
  g.pad(left,[c,d],bank,'earth')
  g.pad(right,[c,-7.171,-6.345,-recV],behind,'earth')
  for(let i=0;i<n;i++){
    const h=lo+(hi-lo)*(i+1)/n
    g.pad([a,b],[c+(d-c)*i/n,c+(d-c)*(i+1)/n],()=>h,'stone',.442)
  }
  // The outer landing is under the projecting metal bay, held up by
  // the sloping braces. The hedge follows the L shaped pavement edge.
  g.pad([-20.369,a,b],[d,-3.628],topEnd,'walk')
  g.pad([-20.369,a,b],[-3.628,.332,2.297],topEnd,'stone')
  g.pad([-20.369,a,b],[2.297,recV],topEnd,'walk')
  const rightEdge:Ground=(x,z)=>{
    const t=(z+recV)/(2*recV),mid=profile([[recU,12.458],[18.756,12.433],[22.53,12.315],[east,12.462]])(x)
    return t<.5?nearWall(x)*(1-2*t)+mid*2*t:mid*(2-2*t)+tableGrade(x,recV)*(2*t-1)
  }
  g.pad([recU,18.756,22.53,east],[-recV,-3.366,0,2.195,recV],rightEdge,'earth')
  const high:Ground=(x,z)=>{
    if(x>=-20.369)return topEnd(x,z)
    if(z<=0)return belt(x)+(middle(x)-belt(x))*(1-z/d)
    const t=Math.max(0,Math.min(1,(z-.311)/4.37))
    return middle(x)+(base(x)-middle(x))*t
  }
  g.pad(bankX,[d,-3.628,.332,2.297,4.47,recV],high,'earth',.786)
  const l=atAud(towerHeel,(recV-aud.z-towerHeel*aud.s)/aud.c)
  g.run([kerb,farX],()=>recV,()=>farZ,high,'earth',false,.511)
  g.run([farX,...bankX.slice(1),-recU,heelX],()=>recV,hidden,high,'earth',false,.533)
  g.slab([[heelX,recV],[heelX,heelZ],l],high,'earth')
}

export function coreGrade(g:CourtGrade){
  court(g)
  rear(g)
}
