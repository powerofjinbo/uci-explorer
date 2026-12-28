import type {XY} from './surveySites'
import {deck,leftGap,lower,south,west} from './humanitiesHallPlan'
import {blend,flatBeds,humanitiesHallWest,profile,rampCuts,runGrade,seats,square} from './humanitiesHallLandscape'
import {bed,between,field,ordered,paving,platform,soil,strip} from './humanitiesHallPaving'

const belowRamp=profile([[70.322,blend(-1.835,lower-.015,4.122/9.562)],
  [71.447,-1.252],[73.187,-.408],[74.628,.201],[76.737,.517]])
const slopeSections=[70.322,71.447,73.187,73.673,74.628,south,75.204,76.737]

// The square seat walls occupy the three outer planting pits. The
// matching three pits towards the doors are flush with the paving.
function grove(floor:number){
  const holes=[...seats.map(p=>square(p,1.078)),...flatBeds.map(p=>square(p,.907))]
  const drain=profile([[42.46,-1.893],[49.059,-1.93],[52.7,-1.991],[56.571,-1.936],[64.083,-1.911],[68.458,-1.835]])
  const surface=(x:number,z:number)=>{
    const inlet=blend(drain(z),-1.835,(z-64.083)/(68.458-64.083))
    const ledge=blend(inlet,floor,(x+23.25)/(west+23.25))
    const fall=Math.max(0,Math.min(1,(z-42.46)/1.785,(68.458-z)/1.677))
    const crown=profile([[-29.2,0],[-26.54,.013],[-23.25,.041],[-20.774,.059],[west,0]])(x)
    return ledge+fall*crown-.034*Math.max(0,1-Math.abs(x+26.54)/3.29)*Math.max(0,1-Math.abs(z-52.7)/9)
  }
  const xs=ordered(-29.2,-26.54,-23.25,-19.128,deck.left,west,...holes.flatMap(([a,,b])=>[a,b]))
  const zs=ordered(42.46,44.245,49.059,52.7,56.571,64.083,66.781,67,68.458,...holes.flatMap(([,a,,b])=>[a,b]))
  field(xs,zs,surface,(x,z)=>holes.some(p=>between(p,x,z))?'earth':'walk')
  for(const [i,bounds] of holes.entries())soil((i<3?'seat ':'flush ')+(i%3+1),bounds,surface)

  const lip=profile(humanitiesHallWest.slice(4,9).map(([,y,z])=>[z,y]))
  const bank=(x:number,z:number)=>{
    const low=surface(-29.2,z)
    const high=lip(z)
    const crest=profile([[42.46,.102],[45,.107],[49,.213],[51,.399],[60,.265],[67,.309],[68.458,high-.297]])
    const face=profile([[42.46,-.528],[45,-.567],[49,-.637],[51,-.429],[56,-.323],[65,-.311],[68.458,-.371]])
    const foot=profile([[42.46,-.93],[49,-1.077],[56,-.967],[65,-.799],[68.458,-.907]])
    const toe=profile([[42.46,-1.327],[49,-1.398],[61,-1.301],[65,-1.132],[68.458,-1.47]])
    return profile([[-34.508,high],[-33.5,Math.min(.563,high-.058)],[-32.5,crest(z)],
      [-31.5,face(z)],[-30.52,foot(z)],[-29.72,toe(z)],[-29.2,low]])(x)
  }
  const stations=ordered(...zs,51,60,67)
  field([-34.508,-33.5,-32.5,-31.5,-30.52,-29.72,-29.2],stations,bank,'earth')
  paving.skirt([[-34.508,68.458],[-33.5,68.458],[-32.5,68.458],[-31.5,68.458],
    [-30.52,68.458],[-29.72,68.458],[-29.2,68.458]],bank,.84)
  paving.skirt(stations.map(z=>[-34.508,z]),bank,.69)
  soil('west slope',[-34.508,42.46,-29.2,68.458],bank)
  const corner=(x:number)=>blend(-1.835,floor,(x+23.25)/(west+23.25))
  // The lower landing runs out to the diagonal cut in the hillside.
  strip([[-30.132,68.458],[-28.268,70.322]],[[-23.25,68.458],[-23.25,70.322]],()=>-1.835)
  platform([-23.25,68.458,-19.128,70.322],corner)
  platform([-19.128,68.458,deck.left,leftGap[0]],corner)
  platform([deck.left,68.458,west,70.322],corner)
  // Ground returns pass under the upper ramp. The rising bed is
  // continuous here, while the landing above spans this planting.
  const under=(x:number,z:number)=>{
    const y=belowRamp(z)
    return blend(y,corner(x),(x-deck.left)/(west-deck.left))
  }
  platform([-19.128,leftGap[0],deck.left,70.322],corner)
  const underRamp=slopeSections.slice(0,6)
  field([-19.128,deck.left,west],underRamp,under,'earth')
  field([-19.128,deck.left],slopeSections.slice(5),under,'earth')
  paving.skirt(underRamp.map(z=>[-19.128,z]),under,.438)
  paving.skirt([[deck.left,south],[deck.left,76.737]],()=>.669,.551)
  soil('below ramp',[-19.128,70.322,deck.left,73.148],under)
}

// Cut the inclined path to the Ring Mall between two planted slopes.
// Both splayed landings meet the ends of the same 45 degree flight.
function garden(){
  const upper:XY[]=[[-34.508,68.458],[-32.5,68.458],[-30.52,68.458],[-30.132,68.458],
    [-33.483,71.809],[-34.508,71.635]]
  const high=blend(.515,.369,1.458/4.635)
  const slope=(x:number,z:number)=>{
    const top=profile([[-34.508,high],[-32.5,high-.297],[-30.52,-.907],[-30.132,-1.835]])(x)
    return blend(top,.369,(z-68.458)/(71.635-68.458))
  }
  paving.polygon(upper,slope,'earth')
  bed('garden shoulder',upper,slope)
  paving.skirt([upper[0],upper[5]],slope,.62)
  // Close the short return where the planting face meets the toe.
  paving.skirt([[-30.52,68.458],[-29.2,68.458]],
    x=>blend(-.907,-1.835,(x+30.52)/1.32),1.018)
  const left:XY[]=slopeSections.map(z=>[Math.max(-31.619,-28.268-(z-70.322)),z])
  const right:XY[]=slopeSections.map(z=>[-19.128,z])
  const low=(x:number,z:number)=>{
    const end=Math.max(-31.619,-28.268-(z-70.322))
    const first=blend(-1.835,.369,(z-70.977)/2.696)
    const mid=profile([[70.322,-1.835],[71.447,-1.324],[73.187,-.403],
      [74.628,.311],[75.204,.419],[76.737,.399]])(z)
    const near=profile([[70.322,-1.835],[71.447,-1.213],[73.187,-.298],
      [74.628,.304],[75.204,.382],[76.737,.399]])(z)
    return profile([[end,first],[-27,mid],[-23.25,near],[-19.128,belowRamp(z)]])(x)
  }
  const row=(x:number):XY[]=>slopeSections.map(z=>[x,z])
  strip(left,row(-27),low,'earth')
  strip(row(-27),row(-23.25),low,'earth')
  strip(row(-23.25),right,low,'earth')
  paving.skirt(left,low,.434)
  bed('ramp planting',[...left,...right.slice().reverse()],low)

  const access=(x:number,z:number)=>{
    const a=blend(-43.991,-43.288,(z-71.635)/3.569)
    const h=blend(.197,.139,(z-71.635)/3.569)
    return profile([[a,h],[-39.362,.32],[-34.508,.369]])(x)
  }
  const gardenEdge:XY[]=[[-43.991,71.635],[-43.288,75.204]]
  const terrace:XY[]=[[-34.508,71.635],[-34.508,75.204]]
  const joint:XY[]=[[-39.362,71.635],[-39.362,75.204]]
  strip(gardenEdge,joint,access)
  strip(joint,terrace,access)
  paving.skirt(gardenEdge,access,.54)
  paving.skirt([gardenEdge[0],joint[0],terrace[0]],access,.54)
  paving.polygon([terrace[0],[-33.483,71.809],[-31.619,73.673],[-31.619,75.204],terrace[1]],()=>.369,'walk')
  const wedge:XY[]=[[-42.263,75.204],[-31.619,75.204],[-31.619,76.737],[-42.263,76.737]]
  const verge=(x:number,z:number)=>blend(access(x,75.204),blend(.144,.369,(x+42.263)/10.644),(z-75.204)/1.533)
  field([-42.263,-39.362,-34.508,-31.619],[75.204,76.737],verge,'earth')
  bed('garden verge',wedge,verge)
}

function ramp(){
  const side:XY[]=[[-43.288,75.204],[-42.85,76.737],[-42.42,78.514]]
  const connection:XY[]=side.map(([,z])=>[-42.263,z])
  const landing=(x:number,z:number)=>{
    const base=blend(.139,.135,(z-75.204)/1.533)
    if(x< -42.264)return blend(base,.119,(z-76.737)/1.777)
    return blend(blend(.139,.32,1.025/3.926),.144,(z-75.204)/1.533)
  }
  strip(side,connection,landing)
  paving.skirt(side,landing,.44)
  paving.skirt([side[2],connection[2]],landing,.153)
  const length=(x:number)=>runGrade(x)
  field([...rampCuts,deck.left],[76.737,78.514],length)
  paving.skirt([...rampCuts,deck.left].map(x=>[x,76.737]),length,1.634)
  paving.skirt([...rampCuts,deck.left].map(x=>[x,78.514]),length,1.81)
  paving.skirt([[deck.left,76.737],[deck.left,78.514]],length,1.93)
}

export function westCourt(floor:number){
  grove(floor)
  garden()
  ramp()
}
