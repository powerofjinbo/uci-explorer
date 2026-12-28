import type {Tree} from './campus'
import {includes} from './plazaSite'
import {courtEdge} from './servicesSeats'
import {servicesGrid,metric,plan,type XY} from './surveySites'
import {blockCorner,blockEnd,officeR,officeSouth,titleCorner,titleEnd,westGrade,wing,wingC} from './servicesPlan'
import {approachFields,counselArm,counselY,courtY} from './servicesPaths'
export {careerArm,counselY,courtY} from './servicesPaths'

// West plaza. Preserve the slight fall from the paired entry doors
// towards the middle of the Ring Road approach.
export const westY=(x:number)=>westGrade+.0178*(x+44.865)
export const bedLip:XY[]=[[-46.233,10.401],[-47.836,9.826],[-50.038,10.219],
  [-52.605,10.783],[-53.062,11.863],[-52.24,14.296],titleEnd]
export const bedTop=-.703,bedSoil=-.784
export const westApron:XY[]=[
  [-57.421,1.864],[-53.686,-1.098],[-48.928,-1.452],[-45.674,-.01],
  blockCorner,blockEnd,[-44.523,6.098],[-44.52,10.315],titleCorner,
  ...bedLip.slice(0,5),[-54.499,12.628],[-56.845,10.401],[-55.751,8.69],
  [-57.244,6.389],[-58.767,5.397],
]
// The eastern terrace opens towards the service road. Its two parts
// touch at the shaded corner where the office wing changes direction.
export const careerCourt:XY[]=[
  wingC,[-11.45,-4.025],[-9.753,-3.787],[-9.224,-4.664],
  [-8.168,-4.412],[-7.234,-4.269],[-6.181,-4.584],[-5.227,-4.536],
  [-3.079,-4.413],[-1.499,-4.113],[1.087,-3.726],[3.74,-2.133],
  [4.38,-.225],[4.38,2.862],[wingC[0]-.012,2.862],
]
export const eastCourt:XY[]=[
  wing(officeR-.561,officeSouth),wing(officeR-.561,-21.37),
  wing(-7.333,-21.37),wing(-6.483,-18.45),counselArm[0],counselArm[counselArm.length-1],
  wing(-5.844,-11.718),wing(-7.356,officeSouth),
]
export const eastBed:XY[]=[
  wing(-7.94,-18.63),wing(-6.816,-18.142),wing(-5.817,-17.104),wing(-5.627,-15.433),
  wing(-6.215,-14.18),wing(-7.416,-13.473),wing(-7.94,-13.495),
]
export const eastSoil=(x:number,z:number)=>counselY(x,z)+.161
export const porchGrades=[
  {path:westApron,level:westY},{path:careerCourt,level:courtY},
  {path:eastCourt,level:counselY},...approachFields,
]
export function serviceSurface(x:number,z:number){
  if(x< -5||x>78||z< -253||z> -198)return
  const [u,v]=metric(servicesGrid,x,z)
  if(u< -59||u>4.49||v< -16.2||v>14.488)return
  if(u< -46&&includes(bedLip,u,v))return bedSoil
  const edge=courtEdge(u,v)
  if(edge!==undefined)return edge
  if(u> -17&&u< -10&&includes(eastBed,u,v))return eastSoil(u,v)
  for(const p of porchGrades)if(includes(p.path,u,v))return p.level(u,v)
}

export function serviceSubstrate(x:number,z:number,actual:number){
  if(x<3||x>67||z< -253||z> -208)return actual
  const [u,v]=metric(servicesGrid,x,z)
  const at=(path:XY[])=>{
    if(includes(path,u,v))return true
    // Include the neighbouring terrain triangles under each dropped edge.
    for(let i=0;i<path.length;i++){
      const [a,b]=path[i],[r,t]=path[(i+1)%path.length]
      if(u<Math.min(a,r)-1.32||u>Math.max(a,r)+1.32||v<Math.min(b,t)-1.32||v>Math.max(b,t)+1.32)continue
      const dx=r-a,dz=t-b
      const f=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)))
      if((u-a-f*dx)**2+(v-b-f*dz)**2<1.718)return true
    }
    return false
  }
  if(u< -42&&v<16&&v> -3&&at(westApron))return Math.min(actual,westY(u)-.072)
  if(u< -46&&v>=8&&v<16&&at(bedLip))return Math.min(actual,bedSoil-.091)
  if(u> -21.5&&v<4.5&&v> -17.8){
    // A drive-side triangle can be half a metre above the landing.
    // Match its own plane before looking at the outermost grid corners.
    for(const p of approachFields)if(includes(p.path,u,v))
      return Math.min(actual,p.level(u,v)-.062)
    const edge=courtEdge(u,v)
    if(edge!==undefined)actual=Math.min(actual,edge-.213)
    if(at(eastBed))actual=Math.min(actual,eastSoil(u,v)-.121)
    if(at(eastCourt))return Math.min(actual,counselY(u,v)-.077)
    if(at(careerCourt))return Math.min(actual,courtY(u,v)-.077)
    for(const p of approachFields)if(at(p.path))actual=Math.min(actual,p.level(u,v)-.048)
  }
  return actual
}

const rimTrees=[[2.61,1.7],[7.49,14.4],[7.59,25.8],[-3.8,1.7]]
export function serviceTrees(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const t=trees[i]
    if(t[0]< -5||t[0]>78||t[1]< -253||t[1]> -181)continue
    const [u,v]=metric(servicesGrid,t[0],t[1])
    // Returns line up with the 7.7 m spandrel. Two consecutive
    // orthophotos and the drive-side views show no crowns at these sites.
    if(t[3]==='oak'&&t[2]>6.59&&rimTrees.some(([x,z])=>Math.hypot(x-u,z-v)<.137)){
      trees.splice(i,1)
    }else if(t[3]==='pine'&&Math.hypot(u+11.765,v+9.969)<.137){
      // The connected canopy covers both walks. Its two high points
      // sit over the planted slope in between the approaches.
      ;[t[0],t[1]]=plan(servicesGrid,-10.516,-8.631)
      t[2]=18.584
      t[4]=12.186
      t[5]=10.544
    }else if(t[3]==='pine'&&Math.hypot(u+4.446,v+10.499)<.137){
      ;[t[0],t[1]]=plan(servicesGrid,-5.83,-9.981)
      t[2]=19.921
      t[4]=13.001
      t[5]=11.366
    }else if(Math.hypot(u+50.31,v+1.27)<.13){
      // The spreading crown is above the brick band. The original
      // ellipse ran through the upper half of the CMU window reveals.
      ;[t[0],t[1]]=plan(servicesGrid,-50.532,-2.206)
      t[2]=6.489
      t[4]=7.309
      t[5]=6.927
      t[6]=.948
    }else if(Math.hypot(u+53.92,v-15.02)<.135){
      // The return by the 105 number and the clipped shrub below it
      // contributed to a single detection. Separate the two surfaces.
      ;[t[0],t[1]]=plan(servicesGrid,-53.586,14.813)
      t[2]=3.944
      t[4]=3.196
      t[5]=2.563
      t[6]=2.143
    }else if(Math.hypot(u+49.9,v-11.2)<.186){
      // The clipped crown within the low planter sits below the lettering.
      ;[t[0],t[1]]=plan(servicesGrid,-50.189,11.822)
      t[2]=3.082
      t[4]=3.414
      t[5]=2.794
      t[6]=servicesGrid.angle-.497
    }else if(Math.hypot(u-7.6,v-8.0)<.183){
      ;[t[0],t[1]]=plan(servicesGrid,8.595,7.728)
      t[2]=4.948
      t[4]=4.922
      t[5]=3.56
    }
  }
}
