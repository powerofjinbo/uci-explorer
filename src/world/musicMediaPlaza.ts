import {profile} from './highBayGrade'
import {smithFloor} from './musicMediaPlan'
import {stairZ} from './musicMediaLanding'
import {court,mix,alongV,even,garden,flight,panel} from './musicMediaGrade'
import type {XY} from './surveySites'

// The same surveyed breakline is used along the Beall side of Arts Plaza.
// Keep these vertices on each side even where the planting changes.
export const plazaJoint:XY[]=[
  [-54,-1.206],[-49,-1.215],[-44,-1.228],[-40,-1.241],[-36,-1.294],[-32,-1.357],
  [-29,-1.318],[-25,-1.266],[-22,-1.213],[-20,-1.19],[-17,-1.148],[-14,-1.133],
  [-11,-1.112],[-8,-1.138],[-5,-1.177],[-2,-1.193],[1,-1.203],[4,-1.217],[7,-1.275],
  [10,-1.309],[12.2,-1.324],[13.19,-1.342],
]
const edge=profile(plazaJoint)
const belt=profile([[-54,-1.155],[-48.221,-1.152],[-30.129,-1.221],[-27.773,-1.212],
  [-24.02,-1.208],[-18.67,-1.165],[-12,-1.143],[-5.03,-1.129],[.19,-1.16],[4,-1.169],
  [10.166,-1.191],[13.19,-1.224]])
const portal=profile([[-54,-1.114],[-48.221,-1.106],[-30.129,-1.167],[-27.773,smithFloor],
                      [-.061,smithFloor],[1.31,-1.18],[10.163,-1.184],[13.19,-1.209]])
const forecourt=(u:number,v:number)=>v<23.65
  ?mix(edge(u),belt(u),(v-20.56)/3.09)
  :mix(belt(u),portal(u),(v-23.65)/2.157)
const cuts=(a:number,b:number)=>[a,...plazaJoint.map(([u])=>u).filter(u=>u>a&&u<b),b]

function border(a:number,b:number,z:number){
  court.pad(cuts(a,b),[20.56,20.646],forecourt,'walk',.184)
  garden(a,20.646,b,z,(x,v)=>forecourt(x,v)-.034,false,cuts(a,b).slice(1,-1))
}

export function plazaGrade(){
  const bed0=-48.221,bed1=-30.129
  // The entrance paths interrupt the continuous line of low planting
  // twice. Preserve their flat threshold inside the recessed jambs.
  border(bed0,bed1,23.65)
  garden(bed0,23.65,bed1,28.018,even(-.943))
  border(-22.494,-5.189,23.65)
  border(-2.493,1.476,23.65)
  border(2.263,10.163,23.65)
  garden(2.263,23.65,10.163,25.965,even(-1.148))
  for(const [a,b] of [[bed1,-22.494],[-5.189,-2.493],[1.476,2.263],[10.163,13.19]])
    court.pad(cuts(a,b),[20.56,20.646,22.172,23.65],forecourt,'walk',.312)
  court.pad(cuts(bed1,2.263),[23.65,24.694,25.807,26.562],forecourt,'stone',.322)
  court.pad(cuts(10.163,13.19),[23.65,24.694,25.807],forecourt,'walk',.493)
  const front=alongV([[20.56,-1.206],[24,-1.138],[26,-1.111],[28,-1.055],[30.025,-.99],
                      [32.355,-.931],[34.51,-.884],[36.745,-.858]])
  const approach=(x:number,v:number)=>mix(forecourt(x,v),front(x,v),(v-20.56)/1.73)
  court.pad(cuts(-54,bed0),[20.56,21.656,24,26,28,30.025,32.355,34.51,36.745],approach,'walk',.462)
  garden(bed0,28.018,-44.35,36.745,alongV([[28.018,-.903],[32,-.87],[36.745,-.843]]))
  court.pad([-54,-52.04,bed0,-44.35],[36.745,38.834,stairZ],
    alongV([[36.745,-.858],[38.834,-.848],[stairZ,-.83]]),'red',.537)
  // Alley behind the perforated side gate between the two rehearsal rooms.
  const entry=alongV([[26.562,smithFloor],[27.036,-1.12],[29.95,-.957],[31.045,-.984]])
  panel(bed1,26.562,-27.772,28.018,entry,'stone')
  court.pad([-29.888,-27.772],[28.018,29.95,31.045],entry,'stone')
  flight(false,31.045,34.536,-29.888,-27.772,12,-.984,-3.094,[-29.736,-27.921])
  panel(-29.888,34.536,-27.772,42.39,even(-3.094))
  // The narrow bed west of the amphitheatre drains toward a second
  // descent. The stepped wall of the lawn is supplied by the Beall zone.
  const slope=alongV([[25.807,-1.192],[28.8,-1.316],[31.221,-1.438],[32.759,-1.491]])
  court.pad([10.163,12.18],[25.807,28.8,31.221,32.759],slope,'walk')
  garden(12.18,25.807,13.19,32.759,slope)
  flight(false,32.759,36.261,10.163,13.19,11,-1.491,-3.11,[10.287,13.062])
  panel(10.163,36.261,13.19,39.796,even(-3.11),'stone')
  panel(.118,35.656,10.163,39.796,even(-3.11),'stone')
}
