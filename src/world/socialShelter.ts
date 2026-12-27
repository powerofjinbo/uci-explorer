import type {Section} from './construction'
import {ALUMINUM,FORMED,SAIL,CONCRETE,shade,type XYZ} from './mesh'
import {shelter,shadeFloor,sunTop} from './socialSite'
import {chalk,cream,fog,grey,grout,pavement,zinc} from './socialPlan'
import {incline} from './socialDeck'
import {cafe} from './terraceFurniture'

// Alternating blue and white triangular panels. The end bays are
// half-size. The common ridge curves down to all four cable corners.
// The measured fall is closer to a power of .56 than to a straight line.
const cx=-47.943,rz=3.048,rx=3.966,edgeY=9.694,midZ=27.448
const metal='#949795'
function cover(s:Section,j:number){
  const v=midZ+(j-1.5)*2*rz
  const high=[11.352,11.317,11.298,11.342][j]
  const pt=(k:number,r:number,t:number):XYZ=>{
    // k enumerates sides from north to east, south, west
    const f=2*t-1
    const d=r*(1-.082*(1-f*f)*r)
    const x=[f*r,d,-f*r,-d][k]
    const z=[-d,f*r,d,-f*r][k]
    const y=high-(high-edgeY)*r**.565+.112*(1-f*f)*r-.091*Math.sin(Math.PI*r)
    return [cx+rx*x,y,v+rz*z]
  }
  for(let k=0;k<4;k++){
    if(j===0&&k<2||j===3&&(k===1||k===2))continue
    const light=j===0||j!==3&&k>1
    const c=light?'#e5e1d4':'#38628e'
    const under=shade(c,.863)
    const n=6,m=7
    const p=(i:number,l:number)=>s.at(...pt(k,(i/n)**1.428,l/m))
    for(let l=0;l<m;l++){
      const color=shade(c,.957+.051*Math.sin((l+j)*5.132))
      for(let i=0;i<n;i++){
        const a=p(i,l),b=p(i,l+1),q=p(i+1,l+1),r=p(i+1,l)
        if(i){
          s.g.quad(a,b,q,r,color,SAIL)
          s.g.quad(a,r,q,b,under,SAIL)
        }else{
          s.g.tri(a,q,r,color,SAIL)
          s.g.tri(a,r,q,under,SAIL)
        }
      }
      s.g.rod(p(n,l),p(n,l+1),.031,grey,5)
    }
    for(const u of [0,m]){
      for(let i=0;i<n;i++)s.g.rod(p(i,u),p(i+1,u),.035,metal,5)
    }
    // A jointed outrigger below the cloth links the summit to each post.
    const diagonal=pt(k,.991,0),joint=pt(k,.524,0)
    joint[1]-=.174
    s.pipe(diagonal,joint,.057,chalk)
    s.pipe(joint,[cx,high-.23,v],.047,metal)
  }
  s.post(cx,high-.342,v,.086,.384,metal,9,.057)
  s.post(cx,high+.029,v,.119,.067,cream,10,.071)
}

export function socialShelter(s:Section){
  const [a,b,c,d]=shelter
  incline(s,a,b,c,d,sunTop,pavement,.641,'#bda995',CONCRETE)
  s.block(a-.122,a+.176,6.219,7.656,c-.127,d+.118,cream,FORMED)
  s.box(a+.033,7.694,(c+d)/2,.389,.118,d-c+.303,fog)
  for(const z of [c,d]){
    s.block(a+.161,-45.823,6.227,7.659,z-.126,z+.121,cream,FORMED)
    s.block(a+.184,-45.761,7.652,7.751,z-.171,z+.169,fog)
  }
  for(let j=0;j<=4;j++){
    const z=midZ+2*rz*(j-2)
    for(const sign of [-1,1]){
      if(sign===1&&(j===0||j===4))continue
      const x=cx+sign*rx,h=shadeFloor(x)
      s.post(x,h-.044,z,.156,.152,grey,9)
      s.post(x,h+.08,z,.112,edgeY-h+.042,'#aeada4',9,.081,ALUMINUM)
      s.post(x,edgeY-.103,z,.13,.229,zinc,10,.102,ALUMINUM)
      s.post(x,edgeY+.126,z,.121,.045,grout,9)
    }
    if(j<4)cover(s,j)
  }
  for(const [x,z,yaw]of [[-50.036,17.195,.069],[-45.668,17.628,.41],[-47.861,20.114,.31],
    [-50.746,22.016,.554],[-45.997,22.192,-.34],[-48.222,24.477,-.25],
    [-50.903,26.733,.034],[-45.636,26.76,.193],[-48.416,28.316,-.246],
    [-50.382,30.427,-.32],[-45.643,30.893,.17],[-47.793,32.766,.111],
    [-50.62,34.97,.415],[-45.965,35.022,-.172],[-48.341,37.216,.419],
    [-50.988,38.067,.064],[-45.417,38.19,.306]])
    cafe(s,x,shadeFloor(x),z,yaw)
}
