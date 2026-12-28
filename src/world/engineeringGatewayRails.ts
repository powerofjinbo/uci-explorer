import type {Section} from './construction'
import {ALUMINUM,LIGHT,RAIL_GLASS,SANDED,type XYZ} from './mesh'
import type {Ground} from './studentGradeField'
import type {XY} from './surveySites'
import {approach,mainStair,vestibule,himacLower,himacUpper,flights,porch,porchLow,porchHigh,porchRamp,
  rampStart,rampEnd,rampEdge,rampOuter,dockEdge,dockSide,serviceY,stairTwo,type Flight} from './engineeringGatewayLevels'
import {porchWall} from './engineeringGatewayApron'

const stainless='#adb2b0',nickel='#939b9a',bronze='#736759',concrete='#c7bcac'

function tread(s:Section,f:Flight){
  const n=f.n,run=f.length/n,w=f.half
  function at(i:number,t:number,u:number,dh=0){
    const [x,z]=f.xy(t*run,u)
    return s.at(x,f.level(i,u)+dh,z)
  }
  for(let i=1;i<=n;i++){
    const j=i-1
    for(let k=1;k<f.widths.length;k++){
      const l=f.widths[k-1],r=f.widths[k]
      const front=at(i,j,l),edge=at(i,j,r)
      s.g.quad(front,at(i,i,l),at(i,i,r),edge,'#cdc2b2',SANDED,run,r-l)
      s.g.quad(at(j,j,l,-.043),front,edge,at(j,j,r,-.043),'#b8ab9a',SANDED,r-l,.167)
      s.g.quad(at(i,j+.016,l,.005),at(i,j+.068,l,.005),
        at(i,j+.068,r,.005),at(i,j+.016,r,.005),i===1||i===n?'#635d55':'#897c6d')
    }
    if(f===himacLower||f===himacUpper){
      // Flush rectangular lights in the middle of each riser.
      const inset=(u:number,b:number,h:number,c:string,m:number,d:number)=>{
        s.g.quad(at(i,j-d,-u,b),at(i,j-d,-u,b+h),at(i,j-d,u,b+h),at(i,j-d,u,b),c,m)
      }
      inset(.102,-.122,.086,nickel,ALUMINUM,.012)
      inset(.081,-.105,.057,'#e6e2d7',LIGHT,.018)
    }
    for(const u of [-w,w]){
      const a=at(i,j,u),b=at(i,i,u),c=at(i,i,u,-.468),d=at(i,j,u,-.468)
      if(u<0)s.g.quad(a,d,c,b,concrete)
      else s.g.quad(b,c,d,a,concrete)
    }
    if(f===approach||f===mainStair){
      const count=f===approach?5:4
      for(let k=1;k<count;k++){
        const u=w*(2*k/count-1)
        s.g.quad(at(i,j,u-.008,.007),at(i,i,u-.008,.007),
          at(i,i,u+.008,.007),at(i,j,u+.008,.007),'#948b7b')
      }
    }
  }
}
function handrail(s:Section,f:Flight,u:number,lit=false){
  const n=f.n,h=f.length,d=h/n,rise=f.level(n,u)-f.level(0,u)
  const point=(a:number,l:number):XYZ=>{
    const [x,v]=f.xy(a,u)
    return [x,f.level(0,u)+l+rise*Math.max(0,Math.min(1,(a+d*.475)/h)),v]
  }
  const rail=[-.359,-d*.475,h-d*.475,h+.34]
  for(let j=1;j<rail.length;j++)s.pipe(point(rail[j-1],.925),point(rail[j],.925),.027,stainless,8)
  const segments=Math.max(2,Math.ceil(h/1.682))
  for(let j=0;j<=segments;j++){
    const a=j===0?-.359:j===segments?h+.34:j*h/segments
    s.pipe(point(a,-.121),point(a,.925),.028,stainless,8)
    if(lit&&j>0&&j<segments){
      const [x,y,z]=point(a,.09)
      s.box(x,y,z,.148,.075,.104,bronze,ALUMINUM)
    }
  }
}

export function fence(s:Section,a:XY,b:XY,y:Ground,film?:Section){
  const [x,z]=a,u=b[0]-x,v=b[1]-z,len=Math.hypot(u,v),n=Math.ceil(len/1.648)
  const point=(i:number,h:number):XYZ=>{
    const t=i/n,a=x+u*t,b=z+v*t
    return [a,y(a,b)+h,b]
  }
  for(let i=0;i<=n;i++){
    const [p,h,q]=point(i,0)
    s.post(p,h-.063,q,.03,1.14,stainless,8,.03,ALUMINUM)
    s.post(p,h,q,.067,.038,nickel,8,.067,ALUMINUM)
    if(i===0)continue
    const left=i-1
    s.pipe(point(left,1.066),point(i,1.066),.035,stainless,9)
    s.pipe(point(left,.109),point(i,.109),.021,nickel,6)
    if(film){
      // The transparent material culls back faces. Give the laminated
      // panel a 12 mm section with normals facing both the ramp and verge.
      const pane=(j:number,h:number,d:number)=>{
        const [a,b,c]=point(j,h)
        return film.at(a-v*d/len,b,c+u*d/len)
      }
      const l=left+.018,r=i-.018
      for(const [a,b,d] of [[r,l,.006],[l,r,-.006]])
        film.g.quad(pane(a,.104,d),pane(a,1.058,d),pane(b,1.058,d),pane(b,.104,d),
          '#c6d6d5',RAIL_GLASS)
    }else for(const level of [.424,.741])s.pipe(point(left,level),point(i,level),.019,nickel)
  }
}

export function gatewayRails(s:Section,film?:Section){
  for(const f of flights)tread(s,f)
  // The third rail is offset towards the east wall, leaving the main
  // stair's wide central flight open in both directions.
  for(const u of [-5.923,3.541,5.923])handrail(s,mainStair,u,true)
  handrail(s,vestibule,-vestibule.half+.116)
  for(const f of [himacLower,himacUpper])for(const sign of [-1,1])handrail(s,f,sign*(f.half-.098))
  const [low,a,b,c,d,e]=porchWall
  fence(s,low,a,porchLow,film)
  fence(s,a,b,porchRamp,film)
  for(const [p,q] of [[b,c],[c,d],[d,e]])fence(s,p,q,porchHigh,film)
  const walk=s.turn(...porch(0,0),Math.atan2(b[1]-a[1],b[0]-a[0]))
  walk.block(rampStart,stairTwo[0],16.345,16.843,rampEdge-.086,rampEdge+.086,concrete,SANDED)
  walk.block(stairTwo[0],rampEnd,16.481,17.089,rampEdge-.086,rampEdge+.086,concrete,SANDED)
  for(const w of [rampEdge+.127,rampOuter-.167]){
    const xy=(d:number,l:number):XYZ=>{
      const [x,z]=porch(d,w)
      return [x,porchRamp(x,z)+l,z]
    }
    s.pipe(xy(rampStart,.914),xy(rampEnd,.914),.027,stainless,8)
    for(let i=0;i<=4;i++){
      const t=rampStart+i*(rampEnd-rampStart)/4
      s.pipe(xy(t,-.014),xy(t,.914),.026,nickel)
    }
  }
  fence(s,[dockSide-.103,42.084],[dockSide-.103,dockEdge-.148],serviceY)
  fence(s,[dockSide-.103,42.084],[-35.43,42.084],serviceY)
}
