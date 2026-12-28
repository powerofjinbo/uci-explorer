import {upper,court,underpass,even,alongV,flight,mix} from './musicMediaGrade'
import {bridgeEdge,bridgeFloor} from './musicMediaPlan'

export const stairX=-50.899,stairZ=40.76,stairRun=5.055,turnCount=14
export const stairEdge=47.994,stairBottom=-.83,stairTop=1.406,lowerLanding=-3.048
export const galleryEdge=-44.262
export const approachY=alongV([[36.745,-.858],[38.834,-.848],[stairZ,stairBottom],
  [48.243,stairBottom],[56.746,-.811],[59.7,bridgeFloor],[bridgeEdge,bridgeFloor]])

// Both arms rise to the same landing. Each triangular corner is split
// on the diagonal joining the right angles of adjacent nosings.
export function landingGrade(){
  const x=stairX,z=stairZ,w=stairRun
  const west=-57.284,face=-44.35
  // The dark edges in the two orthos are 0.36–0.37 metres apart.
  // Fit both arms to the same diagonal and fourteen equal rises.
  upper.pad([west,-54],[36.745,38.834,z],approachY,'red',.484)
  upper.pad([west,-54,x],[z,44.6,47.994,48.243,52.443,56.746,57.145],approachY,'red',.484)
  upper.pad([west,-54,-51.506],[57.145,59.7,bridgeEdge],approachY,'red',.484)
  upper.pad([-58.188,west],[59.95,bridgeEdge],even(bridgeFloor),'red',.484)
  for(let j=0;j<turnCount;j++){
    const a=j*w/turnCount,b=(j+1)*w/turnCount
    const y=mix(stairBottom,stairTop,(j+1)/turnCount)
    const previous=mix(stairBottom,stairTop,j/turnCount)
    upper.patch([x+a,y,z+a],[face,y,z+a],[face,y,z+b],[x+b,y,z+b],'curb')
    upper.patch([x+a,y,z+a],[x+b,y,z+b],[x+b,y,stairEdge],[x+a,y,stairEdge],'curb')
    upper.side([x+a,y,z+a],[face,y,z+a],y-previous)
    upper.side([x+a,y,z+a],[x+a,y,stairEdge],y-previous)
    upper.side([x+a,y,stairEdge],[x+b,y,stairEdge],.432)
  }
  upper.pad([x+w,face],[z+w,stairEdge],even(stairTop),'stone',.448)
  upper.pad([face,-38.718,-34.868],[45.921,stairEdge],even(stairTop),'stone',.462)
  upper.pad([galleryEdge,-42.784,-38.718],[stairEdge,53.214,57.443],even(stairTop),'stone',.462)
  upper.pad([-38.718,-34.868],[stairEdge,49.937],even(stairTop),'stone',.458)
  upper.pad([-47.301,galleryEdge,-39.988],[57.443,60.254],even(stairTop),'stone',.46)
  upper.pad([-39.988,-34.868],[57.665,59.954],even(stairTop),'stone',.46)
  // Reverse flight descends by the outside of the lift to a second
  // circulation deck concealed below the steel canopy.
  flight(true,x,x+w,48.243,57.145,turnCount,stairBottom,lowerLanding,[48.389,52.716,56.997])
  court.pad([x+w,galleryEdge,-38.718],[48.243,57.145],even(lowerLanding),'stone',.457)
  court.pad([galleryEdge,-38.718],[stairEdge,48.243],even(lowerLanding),'stone',.422)
  court.pad([-38.718,-34.868],[stairEdge,49.937],even(lowerLanding),'stone',.455)
  court.pad([-47.301,-39.988],[57.145,60.254],even(lowerLanding),'stone',.447)
  court.pad([-39.988,-34.868],[57.665,59.954],even(lowerLanding),'stone',.447)

  // The planted bank drops away from the pavement and passes under
  // the bridge landing. Its own elevation is used from the road.
  const bank=alongV([[36.745,-1.302],[38.834,-1.768],[40.61,-2.521],[42.162,-3.27],
    [44,-3.982],[46,-4.537],[48.243,-4.995],[51.23,-5.66],[54.464,-6.138],[57.145,-6.613],
    [59.715,-6.89],[61.12,-7.051]])
  const ground=(u:number,v:number)=>bank(u,v)+mix(0,-.493,(u+56.88)/6.67)
  underpass.pad([west,-54],[36.745,38.834,z],ground,'road',.443)
  underpass.pad([west,-54,x,x+w,face],[z,42.162,44,46,48.243],ground,'road',.443)
  underpass.pad([west,-54,x,x+w,-38.718],[48.243,51.23,54.464,57.145],ground,'road',.443)
  underpass.pad([west,-54,-51.506],[57.145,59.715,bridgeEdge],ground,'road',.357)
  underpass.pad([-47.301,-39.988],[57.145,60.254],even(-7.55),'road',.22)
}
