import type {Tree} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {centralPlantGrid as grid,metric} from './surveySites'

export const plantGrade=new CourtGrade()
const f=plantGrade
// Two opposed road frontages at this site are over seven metres apart
// vertically. The old single terrain sample interpolated through both
// buildings, lifting the floor up the glass on the lower drive.
const apronY=profile([[-51.822,-5.862],[-31.09,-5.952],[-25.78,-5.861],
  [-20.233,-5.788],[-15.2,-5.83],[-9.481,-5.891],[.1,-5.886],[9.557,-5.827],
  [17.048,-5.812],[28.954,-5.795],[34.475,-5.721],[41.535,-5.649],
  [46.714,-5.777],[52.207,-5.825],[58.41,-5.858],[60.235,-5.832]])
const southDrive=profile([[-42.641,-.097],[-38.132,-.068],[-33.12,-.071],
  [-30.601,0],[-27.441,.106],[-14.333,.16],[-10.845,.114],[9.427,.142]])
const lower=(u:number,v:number)=>{
  const fall=v>=34.475?Math.min(1,(v-34.475)/7.06):0
  const west=Math.min(0,u+27.77)*Math.max(0,Math.min(.087,(-v-17.89)*.0042))
  return apronY(v)+southDrive(u)*fall+west
}
const edge=-32.747,north=-51.822,wall=6.731,back=9.491,shelf=13.014
export const bankLine=profile([[56.083,shelf],[60.235,back]])
const joist=-20.041,door=34.475
const lane=[-42.641,-38.132,edge,-30.601,-27.441,-19.595,-14.333,-10.845,-1.27,back]
const east=[-1.27,1.176,4.17,wall]
const backLane=[north,-46.281,-40.76,-35.189,-31.09,-25.78,joist]
f.pad([-28.413,-26.703,-9.577,...east],backLane.slice(0,5),lower,'walk',1.031)
f.pad([-37.518,-34.561,-28.413,-26.703,-9.577,...east],backLane.slice(4),lower,'stall',.871)
const westVerge=profile([[joist,-5.814],[-9.481,-5.845],[.1,-5.865],[9.557,-5.813],[door,-5.67]])
const long=[joist,-15.2,-9.481,.1,9.557,17.048,28.954,door]
f.pad([edge,-31.942,-29.465,-28.721],long,(u,v)=>u===edge?westVerge(v):lower(u,v),'walk',.346)
f.pad(east,[joist,-15.2,-9.481,.1,8.817],lower,'walk',1.531)
f.pad(lane.slice(2,9),[door,41.535],lower,'walk',.492)
f.pad(lane.slice(2),[41.535,46.714,52.207,56.083,58.41,60.235],lower,'stall',.631)
f.run([56.083,58.41,60.235],()=>back,bankLine,lower,'stall',true,.613)
f.run([41.535,46.714,52.207,58.41,60.235],profile([[41.535,edge],[46.714,-38.93],
  [52.207,-42.641],[58.41,-36.034],[60.235,-34.568]]),()=>edge,lower,'stall',true,.404)

// A narrow intermediate terrace runs along the west side of the fan
// array and returns behind the original hall at its southern end.
const mid=(_:number,v:number)=>-1.598+.00101*(v+43.36)
const high=(u:number,v:number)=>1.534-.0101*(u-21.991)+.0012*(v-22.386)
const roadY=profile([[-51.822,-1.046],[-47.35,-.69],[-40.886,-.293],
  [-32.887,.309],[-23.127,.776],[-14.085,1.098],[-3.433,1.369],[4.65,1.432]])
const road=(u:number,v:number)=>roadY(v)+.016*(30.06-u)
const midEdge=[north,-46.281,-40.76,-35.189,-31.09,-25.78,joist,-15.2,-9.481,.1,4.65,8.817]
f.pad([wall,back,11.671,shelf],midEdge,mid,'walk',4.84)
f.pad([-1.27,4.17,wall,back,shelf],[8.817,14.712,25.139,31.397,34.496],mid,'walk',4.88)
f.pad([26.544,28.203,30.06,31.58,32.561],
  [north,-47.35,-40.886,-32.887,-23.127,-14.085,-3.433,4.65],road,'walk',2.21)
f.pad([shelf,16.445,24.546,28.203,32.561,34.114],[4.65,9.739,13.373,16.3,21.698,27.217,34.496],high,'walk',4.975)
f.pad([shelf,16.445,24.546,28.203,32.561,34.114],[34.496,38.771,47.879,53.512],high,'stall',7.945)
f.run([53.512,56.083,58.41,60.235],bankLine,()=>32.561,high,'stall',true,7.866)

export const {level:plantLevel,under:underPlant}=courtSurface(f,grid,80)

// Clear synthetic tree samples which would otherwise pierce the apron,
// the new gable casing and the raised gallery. Retain the two pine belts.
export function plantTrees(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const [x,z,,kind]=trees[i]
    if(kind!=='oak'||Math.abs(x-grid.x)>80||Math.abs(z-grid.z)>80)continue
    const [u,v]=metric(grid,x,z)
    if((u> -1.19&&u<12&&v>north&&v<34.5)||(u> -27.8&&u< -13.2&&v>44&&v<53)
      ||(u>=33.595&&u<34.6&&v>39&&v<47.78))trees.splice(i,1)
  }
}

export function plantObstacle(x:number,z:number,r:number){
  if(Math.abs(x-grid.x)>80||Math.abs(z-grid.z)>80)return false
  const [u,v]=metric(grid,x,z)
  if((Math.abs(v-40.43)<.092+r||Math.abs(v-35.32)<.079+r)&&u> -29.212-r&&u< -18.17+r){
    const k=(u+23.702)/2.706
    if(Math.abs(k-Math.round(k))*2.706<.074+r)return true
  }
  if(u>6.54-r&&u<9.107+r&&v> -50.67-r&&v<8.94+r)return true
  if(u> -1.37-r&&u<wall+r&&v>8.66-r&&v<8.97+r)return true
  if(u>shelf-.16-r&&u<shelf+.196+r&&v>4.41-r&&v<34.91+r)return true
  if(Math.abs(u-bankLine(v))<.229+1.315*r&&v>55.963-r&&v<60.24+r)return true
  if(u>25.533-r&&u<32.536+r&&v>16.512-r&&v<20.393+r)return true
  if(u>1.219-r&&u<10.426+r&&v>19.874-r&&v<26.371+r)return true
  if(u>=13.036-r&&u<29.932+r&&v>=12.729-r&&v<16.077+r)return true
  if(u>=-.922-r&&u<13.014+r&&v>12.74-r&&v<16.03+r&&Math.abs(v-14.403)>1.181-r)
    return Math.abs((u-1.654)/3.981-Math.round((u-1.654)/3.981))*3.981<.12+r
  if(u>27.327-r&&u<31.027+r&&v> -52.103-r&&v< -35.178+r)return true
  return u> -13.521-r&&u< -2.227+r&&v> -25.397-r&&v< -20.321+r
}
