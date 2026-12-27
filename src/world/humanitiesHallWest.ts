import type {XY} from './surveySites'
import {deck,leftGap,south,west} from './humanitiesHallPlan'
import {blend,flatBeds,humanitiesHallWest,profile,runGrade,seats,square,turnGrade} from './humanitiesHallLandscape'
import {bed,between,field,ordered,paving,platform,soil,strip} from './humanitiesHallPaving'

// The square seat walls occupy the three outer planting pits. The
// matching three pits towards the doors are flush with the paving.
function grove(floor:number){
  const holes=[...seats.map(p=>square(p,1.078)),...flatBeds.map(p=>square(p,.907))]
  const drain=profile([[42.46,-1.893],[49.059,-1.93],[52.7,-1.991],[56.571,-1.936],[64.083,-1.911],[68.458,-1.835]])
  const surface=(x:number,z:number)=>{
    const inlet=blend(drain(z),-1.835,(z-64.083)/(68.458-64.083))
    const ledge=blend(inlet,floor,(x+23.25)/(west+23.25))
    return ledge-.034*Math.max(0,1-Math.abs(x+26.54)/3.29)*Math.max(0,1-Math.abs(z-52.7)/9)
  }
  const xs=ordered(-29.2,-26.54,-23.25,-19.128,deck.left,west,...holes.flatMap(([a,,b])=>[a,b]))
  const zs=ordered(42.46,49.059,52.7,56.571,64.083,67,68.458,...holes.flatMap(([,a,,b])=>[a,b]))
  field(xs,zs,surface,(x,z)=>holes.some(p=>between(p,x,z))?'earth':'walk')
  for(const [i,bounds] of holes.entries())soil((i<3?'seat ':'flush ')+(i%3+1),bounds,surface)

  const lip=profile(humanitiesHallWest.slice(4,9).map(([,y,z])=>[z,y]))
  const bank=(x:number,z:number)=>{
    const low=surface(-29.2,z)
    const high=lip(z)
    return profile([[-34.508,high],[-32.5,high-.297],[-30.52,low+.928],[-29.2,low]])(x)
  }
  const stations=ordered(...zs,51,60,67)
  field([-34.508,-32.5,-30.52,-29.2],stations,bank,'earth')
  paving.skirt(stations.map(z=>[-34.508,z]),bank,.69)
  soil('west slope',[-34.508,42.46,-29.2,68.458],bank)
  const corner=(x:number)=>blend(-1.835,floor,(x+23.25)/(west+23.25))
  // The lower landing runs out to the diagonal cut in the hillside.
  strip([[-30.132,68.458],[-28.268,70.322]],[[-23.25,68.458],[-23.25,70.322]],()=>-1.835)
  platform([-23.25,68.458,-19.128,70.322],corner)
  platform([-19.128,68.458,deck.left,leftGap[0]],corner)
  platform([deck.left,68.458,west,south],corner)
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
  const left:XY[]=[[-28.268,70.322],[-31.619,73.673],[-31.619,75.204],[-31.619,76.737]]
  const right:XY[]=left.map(([,z])=>[-19.128,z])
  const low=(x:number,z:number)=>{
    const base=blend(-1.835,-1.7734,(x+23.25)/9.562)
    const upper=blend(.369,.382,(x+31.619)/12.491)
    return blend(base,upper,(z-70.322)/(3.351+1.007*blend(0,1,(x+31.619)/3.44)))
  }
  strip(left,right,low,'earth')
  paving.skirt([left[0],right[0]],low,.067)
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
  const length=(x:number)=>runGrade(x),returning=(_x:number,z:number)=>turnGrade(z)
  platform([-42.263,76.737,-19.128,78.514],length)
  field([-19.128,deck.left],[leftGap[0],leftGap[1],76.737,78.514],returning)
  paving.skirt([[-42.263,76.737],[-19.128,76.737]],length,1.634)
  paving.skirt([[-42.263,78.514],[-19.128,78.514],[deck.left,78.514]],length,1.81)
  paving.skirt([[-19.128,76.737],[-19.128,leftGap[1]],[-19.128,leftGap[0]],
    [deck.left,leftGap[0]],[deck.left,leftGap[1]],[deck.left,76.737],[deck.left,78.514]],returning,4.39)
}

export function westCourt(floor:number){
  grove(floor)
  garden()
  ramp()
}
