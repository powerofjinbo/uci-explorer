import {profile} from './highBayGrade'
import {axis} from './surveySites'
import type {XYZ} from './mesh'

// Ring Mall runs along u. The independent bike path bends slightly across
// the skewed arch as v increases from the Student Center to Aldrich Park.
// The two brightest strips in each 3DEP section are the parapet copings.
export const jaoGrid=axis(-21.986,-254.87,-.10005)
export const mallWest=-17.74,mallEast=27.068
export const jaoEdge=(u:number,side:number)=>side<0?
  -4.366+.00726*u+.001668*u*u:4.33+.00783*u+.001999*u*u
export const mallMiddle=(u:number)=>(jaoEdge(u,1)+jaoEdge(u,-1))*.5
const crown=profile([[-18,-.982],[-14,-.94],[-10,-.862],[-6,-.82],[-2,-.78],[2,-.765],
  [6,-.787],[10,-.818],[14,-.871],[18,-.884],[21,-.922],[24,-.938],[mallEast,-.949]])
const eastJoint=profile([[0,-.788],[.21,-.871],[.5,-.951],[.76,-.973],[1,-.963]])
export function mallY(u:number,t:number){
  const y=crown(u)-.055*Math.abs(2*t-1)-.009*t
  return y+(eastJoint(t)-y)*Math.max(0,(u-20)/(mallEast-20))
}
// This first section is shared with the surveyed HIB approach. Keeping
// the crown vertices coincident closes the oblique joint under the cap.
export const mallRow=(u:number)=>[0,.21,.5,.76,1].map((t):XYZ=>
  [u,mallY(u,t),jaoEdge(u,-1)*(1-t)+jaoEdge(u,1)*t])
export const wallTop=profile([[-18,-.132],[-12,-.018],[-7,.077],[0,.151],[4,.133],
  [9,.036],[13,-.059],[17,-.041],[21,.019],[27,.156]])
export const wallEast=(side:number)=>side<0?20.84:26.982

// Centrelines and widths from the low-reflectance asphalt between the
// turf returns. The painted centre has worn away below the bridge.
export const pathAxis=profile([[-31,3.664],[-27,3.382],[-24,3.106],[-20,2.706],[-16,2.331],
  [-12,1.871],[-8,1.399],[-4,.863],[0,.33],[4,-.184],[8,-.611],[12,-.902],
  [16,-1.044],[21,-1.088],[25,-1.116],[28,-1.134],[31,-1.088],
  // Below the tree crowns the western grass edge is the most reliable
  // intensity break. Keep the east shoulder on the same gentle curve.
  [33,-.976],[35,-.778],[37,-.527],[39,-.237],[41,.043],[43,.359],[45,.695],[47,1.055]])
export const pathHalf=profile([[-31,1.871],[-18,1.869],[-13,1.934],[-8,1.857],
  [-2,1.744],[6,1.598],[12,1.516],[31,1.519],
  [35,1.536],[39,1.565],[43,1.608],[45,1.64],[47,1.567]])
export const pathY=profile([[-31,-8.009],[-28,-8.148],[-24,-8.347],[-21,-8.477],[-19,-8.554],
  [-17,-8.529],[-15,-8.515],[-12,-8.53],[-10.6,-8.518],[11.9,-8.161],
  [14,-8.143],[18,-8.112],[22,-8.145],[26,-8.178],[28,-8.17],[30,-8.06],[31,-7.992]])
export const pathFall=profile([[-31,.011],[-15,.009],[-8,.005],[7,-.008],[14,-.016],
  [18,-.007],[22,.004],[27,.011],[31,.019]])
export const pathHeight=(u:number,v:number)=>pathY(v)+pathFall(v)*(u-pathAxis(v))
export const span=6.36
export const stations=Array.from({length:49},(_,i)=>(i-24)*span/24)

// Projecting each concrete edge onto the plan gives two crescents. The
// actual structure is a continuous barrel vault cut into a sloping bank.
// Radius of curvature tightens over the springings. The photographs show
// that the white rim runs all the way down into the ground cover.
export function mouth(u:number,side:number){
  const d=u-(side<0?.247:.199),q=d*d
  return side*((side<0?10.993:12.088)+q*(.0892+.000978*q))
}
export const spring=(u:number,side:number)=>side<0?(u<0?-8.036:-8.392):(u<0?-7.552:-7.181)
export function rim(u:number,side:number){
  // Separate robust fits to the concrete returns. In particular the
  // north crest is .35 m east of centre. Mirroring it displaced the
  // steep last metre of the east spring by almost a metre vertically.
  return side<0?-4.21946+u*(.047998+u*(-.068648+u*(.00026769-.000481114*u))):
    -4.17747+u*(.003233+u*(-.072958+u*(.00048151-.000320146*u)))
}
export function soffit(u:number,v:number){
  const n=mouth(u,-1),s=mouth(u,1),f=(v-n)/(s-n)
  return rim(u,-1)*(1-f)+rim(u,1)*f-.349-.153*(u/span)**2
}
export const bridgeLamps=[
  [-3.744,17.949], [-.717,-21.644],
] as const
// Position of the black and yellow sign on the park approach, measured
// from its sightline to the arch. It is outside the lowered terrain.
export const signLamp={x:-14.256,z:-209.918}
