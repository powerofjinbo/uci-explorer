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

// Local spot heights fitted to the bare returns on either side of the
// upper walk. The eastern corner falls diagonally towards the trees.
const front=profile([[-13.5,7.128],[-11,7.182],[-9.54,7.219],[-7,7.288],[-4,7.369],
  [-1,7.409],[1,7.482],[3,7.533],[5,7.61],[7.11,7.715],[9,7.838],[11.62,7.959]])
const rear=profile([[-13.5,7.147],[-11,7.211],[-9.54,7.238],[-7,7.318],[-4,7.349],
  [-1,7.378],[1,7.423],[3,7.517],[5,7.564],[7.11,7.621],[9,7.625],[11.62,7.655]])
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
export const cafeWallCuts=[-6.965,-4.076,-.977,5.243]
export const cafeWallStations=divisions(cafeWallStart,cafeWallEnd,.456,
  [cafeWallJoint,...cafeWallCuts.flatMap(u=>[u-.009,u+.009]),...cafeRise,3.39,5,7.55])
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
    const end=(u:number)=>r<=-10.481?Math.min(-1.88,apronEnd(u)):r<=3.39?2.43:4.014
    field.run(us,cafeBreak,end,lower,'walk')
    field.skirt(us.map(u=>[u,end(u)]),lower,.8)
    if(l===-13.5||l===-10.481||l===3.39)field.skirt([[l,cafeBreak(l)],[l,end(l)]],lower,.8)
  }else if(l<cafeRise[3]){
    const n=cafeRise.findIndex(t=>r<=t)
    field.run(us,cafeBreak,()=>cafeBack,()=>cafeTread(n),'stone')
    if(l===cafeRise[n-1])field.skirt([[l,cafeBreak(l)],[l,cafeBack]],()=>cafeTread(n),.19,'stone')
    field.skirt(us.map(u=>[u,cafeBack]),()=>cafeTread(n),.41)
    field.run(us,()=>cafeBack,()=>4.014,lower,'walk')
    field.skirt(us.map(u=>[u,4.014]),lower,.72)
  }else{
    const end=l<8.16?cafeBack:-.488
    const grade=(u:number,v:number)=>{
      const t=smooth((v-cafeBreak(u))/(end-cafeBreak(u)))
      return front(u)*(1-t)+landing(u)*t
    }
    field.run(us,cafeBreak,()=>end,grade,'walk')
    if(l===cafeRise[3]||l===8.16)field.skirt([[l,cafeBreak(l)],[l,end]],grade,.76)
    field.skirt(us.map(u=>[u,end]),grade,.79)
    if(r===11.62)field.skirt([[r,cafeBreak(r)],[r,end]],grade,.76)
    if(r<=9.61){
      field.run(us,()=>end,()=>4.014,lower,'walk')
      field.skirt(us.map(u=>[u,4.014]),lower,.826)
      if(r===9.61)field.skirt([[r,end],[r,4.014]],lower,.83)
    }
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

// The 2026 orthophoto shows six open umbrellas on the service-door
// side and seven around the inlaid circle. Give each octagon clearance
// from its neighbours. The chairs under the canvas are representative.
export const cafeTables=[
  [-8.96,-13.18,.19],[-9.425,-10.987,.96],[-7.531,-9.788,.23],[-6.257,-11.633,.47],
  [-4.429,-12.931,.72],[-5.296,-9.608,.08],[.031,-9.869,.92],[2.082,-8.425,.271],
  [3.156,-10.393,.701],[5.327,-9.83,1.409],[4.96,-7.619,.08],[7.465,-10.504,.227],
  [9.618,-9.717,.546],
] as const
export const cafeWells=[[-2.68,-10.70,1.855],[-1.65,-13.49,1.794]] as const
export const cafeBin=[-6.96,-1.68,.227] as const
// Freestanding menu and the two queue posts in front of the counter.
const furniture=[[-.32,-3.623,.345],[.401,-3.261,.134],[-1.901,-3.261,.134],
  ...cafeWells,cafeBin,...cafeTables.map(([u,v])=>[u,v,.894])]

export function bioCafeObstacle(x:number,z:number,r=.24){
  if(Math.abs(x-bioCafeGrid.x)>23||Math.abs(z-bioCafeGrid.z)>23)return false
  const [u,v]=metric(bioCafeGrid,x,z)
  if(u<cafeWallEnd+r&&u>cafeWallStart-r){
    const excess=Math.max(0,cafeWallStart-u,u-cafeWallEnd)
    if(!excess){
      if(Math.abs(Math.hypot(u+1.359,v-13.142)-19.044)<.315+r)return true
    }else{
      // Flat end cuts. Keep the approach to the upper landing round
      // the corner clear, including for a wider collision radius.
      const center=cafeBreak(u),half=.31*19.044/(13.142-center)
      if(Math.hypot(excess,Math.max(0,Math.abs(v-center)-half))<r)return true
    }
  }
  if(u>5.744-r&&u<7.602+r&&Math.min(Math.abs(v+3.246),Math.abs(v+1.398))<r+.029)return true
  if(u>7-r&&u<8.19+r&&v>cafeBack-r&&v<-.897+r)return true
  if(u>8.16-r&&u<9.61+r&&Math.abs(v+.488)<r+.082)return true
  if(u>-10.495-r&&u< -10.366+r&&v> -1.876-r&&v<2.439+r)return true
  if(u>-10.483-r&&u< -7.352+r&&Math.abs(v-2.378)<r+.067)return true
  if(u< -10.421+r&&u> -13.502-r&&Math.abs(v+1.844-(u+10.421)*.608)<1.17*(r+.126))return true
  if(u>9.61-r&&u<11.62+r&&Math.abs(v+.48+Math.max(0,u-9.9)*.354)<1.07*(r+.132))return true
  for(const [a,b,extent] of furniture)if((u-a)**2+(v-b)**2<(extent+r)**2)return true
  return false
}
