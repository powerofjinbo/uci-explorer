import {metric,rockwellGrid} from './surveySites'
import {CourtGrade,courtSurface} from './highBayGrade'
import {coreGrade,sill,backSteps} from './rockwellCoreGrade'
import {bedZ,landingX,lowWall,lowerGrade,rampX,serviceX,turnX} from './rockwellLowerGrade'
import {stairLevel} from './rockwellStairPlan'

export const rockwellField=new CourtGrade()
coreGrade(rockwellField)
lowerGrade(rockwellField)
const surface=courtSurface(rockwellField,rockwellGrid,52)
export const underRockwell=surface.under

function nearby(x:number,z:number){
  return Math.abs(x-rockwellGrid.x)<52&&Math.abs(z-rockwellGrid.z)<52
}

export function rockwellLevel(x:number,z:number,previous?:number,ceiling?:number){
  if(!nearby(x,z))return
  const [u,v]=metric(rockwellGrid,x,z)
  return stairLevel(u,v,previous,ceiling)??rockwellField.level(u,v)
}

// The lower curtain below the switchback ends under the second floor.
// Keep a first-floor route beneath the return stairs while preventing
// a player on either landing from crossing through the folded panels.
type Edge=[number,number,number,number]
const low:Edge[]=[
  [19.421,4.147,19.421,8.993],[15.58,8.206,15.58,8.206],
  [17.614,4.056,17.614,4.056],[21.343,4.176,21.343,4.176],
  [21.343,8.702,21.343,8.702],
]
const landing:Edge[]=[
  [15.715,3.793,18.985,3.793],[18.985,3.793,18.985,7.16],
  [15.281,7.159,15.715,7.159],
]
const upper:Edge[]=[
  [16.626,7.159,19.631,7.159],[19.631,5.756,19.631,7.159],
]
const top:Edge[]=[
  [15.715,5.756,19.631,5.756],[15.715,3.864,21.709,3.864],
  [21.709,3.864,21.709,9.067],[19.435,9.067,21.709,9.067],
]
const walls:Edge[]=[
  [rampX,lowWall-.119,serviceX,lowWall-.119],[serviceX,18.64,serviceX,bedZ],
  [serviceX,bedZ-.102,turnX,bedZ-.102],[turnX,19.37,turnX,sill],
  [turnX,sill-.114,3.543,sill-.114],[landingX,20.571,landingX,sill],
  [backSteps[0]-.04,backSteps[2],backSteps[0]-.04,backSteps[3]],
]
export function rockwellObstacle(x:number,z:number,y:number,r=.24){
  if(!nearby(x,z))return false
  const [u,v]=metric(rockwellGrid,x,z)
  const hit=(guards:Edge[])=>{
    for(const [a,b,c,d] of guards){
      const dx=Math.max(a-u,0,u-c),dz=Math.max(b-v,0,v-d)
      if(dx*dx+dz*dz<(r+.093)**2)return true
    }
    return false
  }
  if(u<6.521)return hit(walls)
  if(u>22.35||v<3.084||v>9.881)return false
  if(y<16.78){
    const h=stairLevel(u,v)
    if(h!==undefined&&h>y+.52&&h<y+2.31)return true
    return hit(low)
  }
  if(y<17.373&&hit(landing))return true
  return hit(upper)||(y>18.12&&hit(top))
}
