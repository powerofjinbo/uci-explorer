import {athleticsGrid,metric} from './surveySites'
import {courtSurface} from './highBayGrade'
import {Garden} from './athleticsGardenGrade'
import {banks,thresholds} from './athleticsGardenBanks'
import {rearGarden} from './athleticsGardenRear'
import {cabinet,driveway,hydrant} from './athleticsGardenStreet'
import {eastWalks,gardenRails} from './athleticsGardenWalks'

export const gardenGrade=new Garden()
driveway(gardenGrade)
eastWalks(gardenGrade)
banks(gardenGrade)
rearGarden(gardenGrade)
thresholds(gardenGrade)
const ground=courtSurface(gardenGrade,athleticsGrid,63)

export const athleticsGardenLevel=ground.level
export const underAthleticsGarden=ground.under

// Preserve the full width of each lane. Only the two real handrail
// lines, cabinet and hydrant occupy the approach at a walker's height.
export function athleticsGardenObstacle(x:number,z:number,y:number,r=.24){
  if(Math.abs(x-athleticsGrid.x)>63||Math.abs(z-athleticsGrid.z)>63)return false
  const [u,v]=metric(athleticsGrid,x,z)
  if(u<23||v<2)return false
  if(Math.hypot(u-hydrant[0],v-hydrant[1])<.174+r&&y< -1.38)return true
  if(Math.abs(u-cabinet[0])<.859+r&&Math.abs(v-cabinet[1])<.76+r&&y< -.47)return true
  if(u<36.64||v>17.62)return false
  for(const {feet,h} of gardenRails)for(let i=1;i<feet.length;i++){
    const [a,b,j]=feet[i-1],[c,d,k]=feet[i],dx=c-a,dz=d-b
    const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)))
    const level=j+(k-j)*t
    if(y>=level-.64&&y<level+h&&Math.hypot(u-a-dx*t,v-b-dz*t)<r+.027)return true
  }
  return false
}
