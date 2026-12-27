import {east,lower,north,south,west,type Area} from './humanitiesHallPlan'
import {blend,profile,seamBridge,seamHigh,seamLow} from './humanitiesHallLandscape'
import {band,between,exteriorSteps,field,ordered,paving,soil,steps} from './humanitiesHallPaving'
import {westCourt} from './humanitiesHallWest'
import {eastCourt} from './humanitiesHallEast'

const floor=lower-.015
const highStart=profile(seamHigh),bridgeStart=profile(seamBridge),lowStart=profile(seamLow)
const highEnd=profile([[-50,.47],[-42,.604],[-34.508,.731],[-34,.737]])
const bridgeEnd=profile([[-23.25,-1.877],[-17,-1.844],[-14,-1.837],[-4.88,-1.896]])
const lowEnd=profile([[-4.88,-3.15],[2,-3.185],[10,-3.228],[18,-3.161],[25,-3.141],
  [29,-3.143],[34.699,-2.998],[39,-3.109],[45,-3.114]])
const facade=profile([[-23.25,-1.86],[west,floor],[east,floor],[34.699,-1.867]])

// The two plaza grades meet the hall at separate sections. Krieger's
// warm red bridge grid continues straight through the west underpass.
function publicSide(){
  const high=(x:number,z:number)=>blend(highStart(x),highEnd(x),(z-29.6)/4.11)
  const front=(x:number,z:number)=>blend(bridgeStart(x),bridgeEnd(x),(z-29.6)/3.354)
  const left=[-17.526,-13.716,-9.906],right=[4.572,27.432,38.862]
  const grove:Area=[-32.886,30.841,-23.56,41.16]
  field([-50,-42,-34.508,-34,-33.667,grove[0],grove[2],-23.25],[29.6,grove[1],33.71],high,
    (x,z)=>between(grove,x,z)?'earth':x< -33.667?'road':'walk')
  paving.skirt([[-50,29.6],[-50,33.71],[-42,33.71],[-34.508,33.71]],high,.48)
  const slope=(x:number,z:number)=>blend(highEnd(x),.719,(z-33.71)/8.75)
  field([-34.508,-34,-33.667,grove[0],grove[2],-23.25],[33.71,grove[3],41.37],slope,
    (x,z)=>between(grove,x,z)?'earth':x< -33.667?'road':'walk')
  soil('pines',grove,slope)
  const toe=(x:number,z:number)=>{
    const lip=blend(highEnd(-34.508),.719,(z-33.71)/8.75)
    const start=profile([[-34.508,lip],[-33.5,.601],[-32.5,.152],[-31.5,-.383],[-30.52,-.787],
      [-29.2,-1.165],[-23.25,-1.123]])
    const end=profile([[-34.508,lip],[-33.5,.563],[-32.5,.102],[-31.5,-.528],[-30.52,-.93],
      [-29.72,-1.327],[-29.2,-1.893],[-23.25,-1.893]])
    return blend(start(x),end(x),(z-41.37)/1.09)
  }
  const foot=[-34.508,-33.5,-32.5,-31.5,-30.52,-29.72,-29.2,-23.25]
  field(foot,[41.37,42.46],toe,'earth')
  soil('pine slope',[-34.508,41.37,-23.25,42.46],toe)
  paving.skirt([[-23.25,41.37],[-23.25,42.46]],toe,1.14)
  paving.skirt([[-34.508,33.71],[-34.508,41.37],[-23.25,41.37]],slope,2.862)
  paving.skirt([[-34.508,41.37],[-34.508,42.46]],toe,.4)
  paving.skirt([[-23.25,29.6],[-23.25,33.71],[-23.25,41.37]],slope,2.98)
  field(ordered(-23.25,-18,-17,-14,-10,-4.88,...steps(left)),[29.6,32.954],front,
    x=>band(left,x)?'red':'walk')
  paving.skirt([[-4.88,29.6],[-4.88,32.954]],front,1.494)
  const garden:Area=[-3.94,28.939,20.61,32.46]
  const low=(x:number,z:number)=>blend(lowStart(x),lowEnd(x),(z-28.8)/4.154)
  field(ordered(-4.88,garden[0],2,10,18,garden[2],25,25.55,28.345,29,34.699,36,39,45,...steps(right)),
    [28.8,garden[1],29.327,garden[3],32.954],low,(x,z)=>{
      if(x>25.55&&x<28.345&&z>29.327)return
      if(between(garden,x,z))return 'earth'
      return band(right,x)?'stone':'walk'
    })
  soil('plaza oaks',garden,low)
  paving.skirt([[45,28.8],[45,32.954]],low,.56)
  const side=profile([[-4.88,-1.896],[3,-1.869],[25.55,-1.864],[28.345,-1.864],[34.699,-1.895]])
  const lintel=(x:number)=>x< -4.88?bridgeEnd(x):side(x)
  const sidewalk=(x:number,z:number)=>blend(lintel(x),facade(x),(z-32.954)/(north-32.954))
  field(ordered(-23.25,-19.05,-17,-14,west,-8.382,-4.88,3,12.44,25.55,28.345,east,34.699,...steps(left)),
    [32.954,33.216,35.694,north],sidewalk,(x,z)=>band(left,x)&&z<35.694?'red':'walk')
  paving.skirt([[-4.88,32.954],[3,32.954],[25.55,32.954]],sidewalk,1.72)
  paving.skirt([[28.345,32.954],[34.699,32.954]],sidewalk,1.72)
  const returnWalk=(x:number,z:number)=>blend(facade(x),
    blend(-1.893,floor,(x+23.25)/(west+23.25)),(z-north)/(42.46-north))
  field([-23.25,west],[north,42.46],returnWalk)
}

// The sunken passage by the Little Theatre is the lowest occupied
// level, nearly four metres below the bridge and the tiled terrace.
exteriorSteps()
publicSide()
field([west,3.827,11.167,13.773,east],[north,53.898,59.394,south],()=>floor)
westCourt(floor)
eastCourt(floor)
export {paving,beds as humanitiesHallBeds} from './humanitiesHallPaving'
