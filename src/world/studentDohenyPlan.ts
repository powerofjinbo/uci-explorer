import {metric,studentMainGrid} from './surveySites'
import {nearCurb,pathY,sidewalk} from './studentPereiraSite'

// Distances along the building's north-west wall. The three pairs of
// meeting-room doors line up with the projecting windows above them.
export const dohenyY=-6.609
export const dohenyBays=[-15.978,-7.849,.28] as const
export const dohenyPots=[-19.879,-11.812,-3.686,4.369] as const
export const dohenyPotX=-84.891
export const dohenyTables=[
  [-89.486,-32.86],[-89.405,-29.679,true],[-89.514,-26.983],
  [-89.443,-23.624],[-89.487,-20.439],[-89.549,-17.142],[-89.53,-13.083],
  [-89.492,-3.175],[-89.495,.638],[-89.591,4.087],[-89.427,7.741,true],
] as const

// Seven nosings can be separated in the orthophoto. Both ends run on
// a gradient, and the tables north of the doors stand on the upper one.
export const dohenySteps={a:-90.552,b:-87.013,start:-38.064,end:-36.171,low:-8.045,high:-7.006,n:7}
const {a,b,start,end,low,high}=dohenySteps
export const dohenyEdge=-90.583
export const walkSplice=(x:number)=>nearCurb(x)+sidewalk
const walkMid=(-91.806-83.241)*.5
const walkZ=walkSplice(walkMid)
export const dohenyRows=[
  [walkZ,-91.806,-83.241,pathY(walkMid,walkZ)],
  [-44.168,-91.299,-84.668,-8.214],
  [-42.69,-90.651,-86.051,-8.182],
  [-39.416,-90.612,-86.807,-8.081],
  [start,a,b,low],[end,a,b,high],
  [-34.132,dohenyEdge,-86.778,-6.923],
  [-31.213,dohenyEdge,-86.219,-6.798],
  [-29.317,dohenyEdge,-85.503,-6.718],
  [-26.308,dohenyEdge,-84.058,dohenyY],
  [12.294,dohenyEdge,-84.058,dohenyY],
  [14.172,-91.129,-82.264,-6.653],
  [16.096,-92.212,-81.603,-6.687],
] as const

export function patioGrade(z:number){
  return high+(dohenyY-high)*Math.min(1,Math.max(0,(z-end)/(-26.308-end)))
}
export function dohenyGround(x:number,z:number,clearance=0){
  if(x< -33||x>17||z< -437||z> -376)return
  const [u,v]=metric(studentMainGrid,x,z)
  if(u> -80.4||u< -98.557||v<walkSplice(u)-clearance||v>16.096+clearance)return
  for(let i=1;i<dohenyRows.length;i++){
    const [to,l,r,h]=dohenyRows[i]
    if(v>to&&i<dohenyRows.length-1)continue
    const [from,A,B,Y]=dohenyRows[i-1]
    const z=i===1?walkSplice(u):from
    const k=Math.max(0,Math.min(1,(v-z)/(to-z)))
    if(u>=A+(l-A)*k-clearance&&u<=B+(r-B)*k+clearance){
      const base=i===1?pathY(u,z):Y
      return base+(h-base)*k
    }
    break
  }
  // The diagonal cut through the hedge continues to the outer walk.
  const d=dohenyEdge-u,k=v+.905*d
  if(d>=0&&d<=5.64+clearance&&k>=-11.59-clearance&&k<=-6.701+clearance)
    return dohenyY-.04*d
}
