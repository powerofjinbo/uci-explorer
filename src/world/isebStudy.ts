import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {isebGrid} from './surveySites'
import {northLimit} from './isebApron'

// The two rows of trees in the office court repeat at an 18 ft pitch.
// Their wells are independent of the small drop along the west walk.
export const study={
  west:-11.267,east:3.054,south:-18.221,y:14.354,soil:14.37,
  centres:[-4.326,.246],rows:[-39.454,-33.968,-28.482],
  half:1.353,depth:.964,
  bed:{left:-9.22,right:-7.27,rear:northLimit,front:-27.15,soil:14.36,lip:14.424},
  tables:[[-4.326,-36.711,.717],[.246,-36.711,.854],[-4.326,-31.225,.756],
    [.246,-31.225,.837],[-4.326,-25.739,.68]],
}
const {centres,rows,half,depth,bed,west,east,south}=study
export function studySoil(u:number,v:number){
  if(u>bed.left&&u<bed.right&&v>bed.rear&&v<bed.front)return bed.soil
  if(centres.some(x=>Math.abs(u-x)<half)&&rows.some(z=>Math.abs(v-z)<depth))return study.soil
}
export function studyObstacle(u:number,v:number,r:number){
  if(u>bed.left-r&&u<bed.right+r&&v>bed.rear-r&&v<bed.front+r)return true
  return study.tables.some(([x,z])=>Math.hypot(u-x,v-z)<1.063+r)
}

// Separate measured profiles either side of the linear planter. Their
// pavements join beyond the end of the bed, then meet the main entry.
const side=profile([[northLimit,14.173],[-36.32,14.212],[-32.03,14.258],
  [bed.front,14.304],[-22.029,14.291],[south,14.347]])
const plaza=profile([[northLimit,14.346],[-36.32,14.35],[-31.225,14.318],
  [bed.front,14.29],[-24.772,14.278],[-22.029,14.286],[south,14.347]])
const aisle=profile([[northLimit,14.354],[-22.029,14.354],[south,14.347]])
function paving(u:number,v:number) {
  if(u<=bed.left)return side(v)
  if(u<=bed.right)return side(v)+(plaza(v)-side(v))*(u-bed.left)/(bed.right-bed.left)
  const mix=Math.max(0,(u-centres[0])/(east-centres[0]))
  return plaza(v)+(aisle(v)-plaza(v))*mix
}

export const studyField=new CourtGrade()
export const studyX=[west,bed.left,bed.right,...centres.flatMap(x=>[x-half,x+half]),east]
export const studyZ=[northLimit,...rows.flatMap(z=>[z-depth,z+depth]),bed.front,-24.772,-22.029,south]
for(let i=1;i<studyX.length;i++)for(let j=1;j<studyZ.length;j++){
  const a=studyX[i-1],b=studyX[i],u=studyZ[j-1],v=studyZ[j]
  const soil=studySoil((a+b)/2,(u+v)/2)
  if(soil===undefined)studyField.pad([a,b],[u,v],paving,'walk',0)
  else studyField.pad([a,b],[u,v],()=>soil,'earth',0)
}
for(const x of [west,east])studyField.skirt(studyZ.map(z=>[x,z]),paving,.579)
for(const z of [northLimit,south])studyField.skirt(studyX.map(x=>[x,z]),paving,.579)
export const underStudy=courtSurface(studyField,isebGrid,47).under
