import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {divisions} from './studentGradeField'
import {bioCafeGrid,metric} from './surveySites'

// Positive u runs towards the stone end tower. The counter and accessible
// approach share a shallow crossfall, below the sloping seating terrace.
export const cafeFloor=(u:number)=>7.235+.00575*(Math.min(u,5)+8)
export const cafeWall=(u:number)=>13.142-Math.sqrt(19.044**2-(u+1.359)**2)
export const cafeWallStart=-9.54,cafeWallEnd=8.05,cafeWallJoint=2.293
export const cafeRise=[6.18,6.49,6.8,7.11]
export const cafeStairLow=cafeFloor(5),cafeStairHigh=7.779
export const cafeTread=(i:number)=>cafeStairLow+(cafeStairHigh-cafeStairLow)*i/4
export const cafeBack=-1.271
export const cafeApproach=(u:number)=>Math.max(-15.235,-18.488+.44985*u)
export const cafeBreak=(u:number)=>cafeWall(Math.max(cafeWallStart,Math.min(cafeWallEnd,u)))

const front=profile([[-13.5,7.125],[-11,7.166],[-9.54,7.219],[-7,7.288],[-4,7.346],
  [-1,7.407],[1,7.481],[3,7.553],[5,7.633],[7.11,7.764],[9,7.824],[11.62,7.948]])
const rear=profile([[-13.5,7.14],[-11,7.19],[-9.54,7.215],[-7,7.291],[-4,7.324],
  [-1,7.382],[1,7.435],[3,7.523],[5,7.572],[7.11,7.664],[9,7.72],[11.62,7.795]])
const landing=profile([[7.11,cafeStairHigh],[8.12,7.835],[9.63,7.908],[11.62,8.034]])
const smooth=(a:number)=>Math.min(1,Math.max(0,a))
function upper(u:number,v:number){
  const seam=cafeBreak(u)
  const t=smooth((seam-v)/(-seam+15.235))
  return front(u)*(1-t)+rear(u)*t
}
function lower(u:number,v:number){
  if(u<cafeWallStart)return upper(u,v)+(cafeFloor(cafeWallStart)-front(cafeWallStart))*smooth((u+11.8)/2.26)
  return cafeFloor(u)
}
const field=new CourtGrade()
export const bioCafeGrade=field
export const cafeWallStations=divisions(cafeWallStart,cafeWallEnd,.456,[cafeWallJoint,...cafeRise,5,7.55])
const stations=[...divisions(-13.5,cafeWallStart,.53,[-10.481]).slice(0,-1),...cafeWallStations,
  ...divisions(cafeWallEnd,11.62,.51,[8.16,9.61]).slice(1)]
const apronEnd=(u:number)=>u< -10.481?-1.88+(u+10.481)*.606:2.43

// The seam at the seat runs under the concrete itself. Keep the upper and
// lower triangles distinct so there is no fictitious ramp across the wall.
for(let i=1;i<stations.length;i++){
  const l=stations[i-1],r=stations[i],us=[l,r]
  const edge=(t:number)=>(u:number)=>cafeApproach(u)*(1-t)+cafeBreak(u)*t
  for(let j=0;j<6;j++)field.run(us,edge(j/6),edge((j+1)/6),upper,'walk')
  if(r<=cafeRise[0]){
    const end=(u:number)=>r<=-10.481?Math.min(-1.88,apronEnd(u)):u<=3.39?2.43:4.014
    field.run(us,cafeBreak,end,lower,'walk',false,.8)
  }else if(l<cafeRise[3]){
    const n=cafeRise.findIndex(t=>r<=t)
    field.run(us,cafeBreak,()=>cafeBack,()=>cafeTread(n),'stone',false,.33)
    field.run(us,()=>cafeBack,()=>4.014,lower,'walk',false,.72)
  }else{
    const end=l<8.16?cafeBack:-.488
    const grade=(u:number,v:number)=>{
      const t=smooth((v-cafeBreak(u))/(end-cafeBreak(u)))
      return front(u)*(1-t)+landing(u)*t
    }
    field.run(us,cafeBreak,()=>end,grade,'walk',false,.79)
    if(r<=9.61)field.run(us,()=>end,()=>4.014,lower,'walk',false,.826)
  }
}
field.skirt(stations.map(u=>[u,cafeApproach(u)]),upper,.54)
for(const u of [-13.5,11.62]){
  const vs=divisions(cafeApproach(u),cafeBreak(u),.65)
  field.skirt(vs.map(v=>[u,v]),upper,.62)
}
const surface=courtSurface(field,bioCafeGrid,24)
export const bioCafeLevel=surface.level
export const underBioCafe=surface.under

export function bioCafeObstacle(x:number,z:number,r=.24){
  if(Math.abs(x-bioCafeGrid.x)>23||Math.abs(z-bioCafeGrid.z)>23)return false
  const [u,v]=metric(bioCafeGrid,x,z)
  if(u<cafeWallEnd+r&&u>cafeWallStart-r&&Math.abs(v-cafeBreak(u))<.319+1.14*r)return true
  if(u>5.744-r&&u<7.602+r&&Math.min(Math.abs(v+3.246),Math.abs(v+1.398))<r+.029)return true
  if(u>7-r&&u<8.19+r&&v>cafeBack-r&&v<-.897+r)return true
  if(u>8.16-r&&u<9.61+r&&Math.abs(v+.488)<r+.082)return true
  return false
}
