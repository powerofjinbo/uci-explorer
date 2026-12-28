import {Section} from './construction'
import type {Batch} from './mesh'
import {naturalGrid} from './surveySites'
import {courtPaving} from './highBayPaving'
import {annexStairPlan,annexV,court,curtainAngles,polar,west} from './naturalPlan'
import {courtUs,entranceRadii,naturalPads,thresholdPoint} from './naturalTwoSite'

// Confine new paving to the four pieces sheltered by the building.
export function naturalTwoCourt(g:Batch){
  const s=new Section(g,naturalGrid),line=courtPaving(s,naturalPads)
  for(let i=1;i<curtainAngles.length-1;i++){
    const t=curtainAngles[i]
    line(polar(9.839,t),polar(i<10?13.046:16.06,t),.013,'#8b8073',.003)
  }
  for(const q of [entranceRadii[2],entranceRadii[3],entranceRadii[4]]){
    for(let i=1;i<curtainAngles.length;i++)
      line(thresholdPoint(q,curtainAngles[i-1]),thresholdPoint(q,curtainAngles[i]),.014,'#877869',.003)
  }
  for(const u of courtUs.slice(1,-1))line([u,court-.59],[u,8.53])
  for(const v of [court+.04,7.22])line([5.349,v],[18.274,v])
  for(const v of [-11.28,-9.04,-6.75,-4.47])line([west+.029,v],[west+1.617,v])
  const {l,near,far}=annexStairPlan
  for(const v of [annexV+.882,near,far])line([18.87,v],[23.86,v])
  line([l,annexV+.03],[l,34.39])
}
