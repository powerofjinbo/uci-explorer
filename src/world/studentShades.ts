import type {Section} from './construction'
import {ALUMINUM,SAIL,type XYZ,shade} from './mesh'
import {terraceY,westY} from './studentSouthPlan'
import {graphite,ink,bronze} from './studentDetails'

const lead='#596477',line='#757782'
export const canvasRun=4.572
export const solarCorners=Array.from({length:8},(_,j)=>28.736+j*canvasRun)
export const canopyCells=[
  ...solarCorners.map(x=>[x,-15.053]),
  [solarCorners[0],-10.481],[solarCorners[7],-10.481],
  [solarCorners[3],-19.625],[solarCorners[4],-19.625],
]
// Heights at the three corners followed by deflection along the
// three edges and the central patch, estimated in barycentric space.
type Surface=[number,number,number,number,number,number,number]
const dining:Surface[]=[
  [3.781,3.16,4.294,-.007,-.014,-.068,.021],
  [4.361,3.811,3.228,-.124,-.053,-.084,.085],
]
const courtyard:Surface[]=[
  [-.557,-.755,-.505,.023,-.062,-.017,-.026],
  [-.515,-.541,-.802,-.02,-.008,.012,-.028],
]
type UV=[number,number]
export function clothPoint(corners:UV[],H:Surface,b:number,c:number,draw:number):XYZ{
  const a=1-b-c
  const [A,B,C]=corners
  const v=(i:number)=>a*A[i]+b*B[i]+c*C[i]+4*draw*(
    a*b*(C[i]-(A[i]+B[i])/2)+b*c*(A[i]-(B[i]+C[i])/2)+
    c*a*(B[i]-(C[i]+A[i])/2))
  const h=a*H[0]+b*H[1]+c*H[2]+4*(a*b*H[3]+b*c*H[4]+c*a*H[5])+27*a*b*c*H[6]
  return [v(0),h,v(1)]
}

function membrane(s:Section,corners:UV[],H:Surface,west:boolean){
  const n=6
  const tint=west?'#64839a':'#476583',under=shade(tint,.837)
  const point=(a:number,b:number)=>s.at(...clothPoint(corners,H,a/n,b/n,west?.044:.068))
  const face=(a:XYZ,b:XYZ,c:XYZ)=>{
    if((b[2]-a[2])*(c[0]-a[0])<(b[0]-a[0])*(c[2]-a[2]))[b,c]=[c,b]
    s.g.tri(a,b,c,tint,SAIL)
    s.g.tri(a,c,b,under,SAIL)
  }
  const cable=(a:XYZ,b:XYZ)=>s.g.rod(a,b,.017,line,5)
  for(let i=0;i<n;i++){
    for(let j=0;j<n-i;j++){
      const a=point(i,j),b=point(i+1,j),c=point(i,j+1)
      face(a,b,c)
      if(i+j<n-1)face(c,b,point(i+1,j+1))
      if(!i)cable(a,c)
      if(!j)cable(a,b)
      if(i+j===n-1)cable(b,c)
    }
  }
}

export function diningSails(s:Section){
  const posts=new Map<string,[number,number,number]>()
  for(const [x,v] of canopyCells){
    const d=canvasRun
    for(let i=0;i<2;i++){
      const h=dining[i]
      const coords:UV[]=i?[[.098,.056],[.951,.056],[.942,.876]]:[[.058,.12],[.042,.952],[.896,.951]]
      const corners:UV[]=coords.map(([a,b])=>[x+a*d,v+b*d])
      membrane(s,corners,h,false)
      for(let j=0;j<3;j++){
        const [a,b]=corners[j]
        const u=x+Math.round(coords[j][0])*d,z=v+Math.round(coords[j][1])*d
        const key=u.toFixed(2)+':'+z.toFixed(2)
        const y=h[j]
        posts.set(key,[u,z,Math.max(posts.get(key)?.[2]??0,y)])
        s.pipe([a,y,b],[u,y+.035,z],.018,line,5)
        s.box(u,y+.008,z,.183,.106,.183,lead,ALUMINUM)
      }
    }
  }
  for(const [u,v,h] of posts.values()){
    s.post(u,terraceY,v,.093,h-terraceY+.142,ink,9,.078,ALUMINUM)
    s.post(u,terraceY,v,.173,.176,graphite,8,.115)
    s.post(u,h+.092,v,.089,.095,lead,9,.074)
  }
}

// Six pairs share oblique seams. The two end pieces meet the return
// walls beyond the first and last paired doors.
export const sailPosts=Array.from({length:7},(_,i)=>20.61+8.56*i)
export function ballroomSails(s:Section){
  const A=42.843,B=48.759
  for(let i=0;i<=6;i++){
    const x=sailPosts[i]
    if(i<6){
      const t=sailPosts[i+1]
      membrane(s,[[t-.441,A],[t-.183,B-.271],[x+.563,B-.084]],courtyard[0],true)
      membrane(s,[[t-.523,A+.035],[x+.172,A+.037],[x+.177,B-.289]],courtyard[1],true)
    }
    s.post(x,westY,B,.083,6.196,graphite,8,.073)
    s.post(x,westY,B,.174,.368,bronze,8,.139)
    s.box(x,-.563,B,.226,.109,.211,lead,ALUMINUM)
    s.box(x,-.547,A-.084,.482,.427,.388,graphite,ALUMINUM)
    for(const sign of [-1,1]){
      s.pipe([x,-.628,B],[x+sign*.533,-.567,B-.056],.019,line)
      s.pipe([x,-.661,B],[x+sign*.181,-.788,B-.298],.021,line)
      s.pipe([x,-.461,A],[x+sign*.584,-.554,A+.073],.018,line)
    }
  }
  for(const [x,m,sign] of [[20.61,17.203,-1],[71.97,76.787,1]]){
    membrane(s,[[x+.135*sign,A],[m,A+.064],[x+.326*sign,B-.326]],courtyard[1],true)
  }
}
