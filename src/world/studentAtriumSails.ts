import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,SAIL,shade,type XYZ} from './mesh'
import {skylight} from './studentMainPlan'
import {graphite,pale} from './studentDetails'

// Each fabric sheet has its own double curvature. In the narrow end
// of the atrium the two membranes overlap by nearly ten square metres.
// Heights are local cubic fits to the high and low return clusters.
type Patch={z:number,height:number[],corners:XY[],bow:number[]}
export const maSails:Patch[]=[
  {z:26.139,height:[3.1076,-.2675,.7297,-.3476,.0018,-.0257,.0882,-.5276,.0831,.0443],
    corners:[[37.248,24.252],[41.063,24.264],[41.065,28.076],[35.447,28.169]],
    bow:[.122,.195,.087,.157]},
  {z:30.852,height:[1.6817,.3313,-.0457,-.9784,.3353,-.0085,-.0683,.061,.11,.066],
    corners:[[35.854,27.997],[41.03,28.194],[41.023,32.658],[35.678,33.49]],
    bow:[.293,.089,.078,.085]},
  {z:35.29,height:[1.746,.6118,-.3435,1.1034,.255,-.0793,.053,.2016,.1624,.096],
    corners:[[35.835,33.371],[41.06,32.74],[41.031,36.727],[35.443,38.741]],
    bow:[.116,.262,.139,.098]},
  {z:37.613,height:[3.5065,-.03,.033,-.4825,-.1185,.0794,.3201,.0891,-.447,-.1532],
    corners:[[35.793,33.014],[41.034,36.843],[41.048,40.129],[37.214,40.138]],
    bow:[.165,.117,.171,.113]},
]

export function sailHeight(p:Patch,u:number,v:number){
  const x=(u-38.24)/2.84,z=(v-p.z)/3.08
  const [a,b,c,d,e,f,g,h,i,j]=p.height
  return a+x*(b+d*z+x*(e+g*x+i*z))+z*(c+z*(f+h*z+j*x))
}

// Blend each inward-curved edge to the opposite one. The same
// parameterisation drives the hem cable and the fabric between cables.
export function maCloth(p:Patch,s:number,t:number):XYZ{
  const weights=[(1-s)*(1-t),s*(1-t),s*t,(1-s)*t]
  const arc=[s*(1-s)*(1-t),t*(1-t)*s,s*(1-s)*t,t*(1-t)*(1-s)]
  let x=0,z=0
  for(let i=0;i<4;i++){
    const [a,b]=p.corners[i],[c,d]=p.corners[(i+1)%4]
    const r=4*arc[i]*p.bow[i]/Math.hypot(c-a,d-b)
    x+=weights[i]*a+(b-d)*r
    z+=weights[i]*b+(c-a)*r
  }
  return [x,sailHeight(p,x,z),z]
}

const cable='#92949a'
function fitting(e:Section,p:Patch,x:number,z:number){
  const y=sailHeight(p,x,z)
  const [[a,b],,[c,d]]=skylight
  const dx=(x-a<c-x?a:c)-x,dz=(z-b<d-z?b:d)-z
  const side=Math.abs(dx)<Math.abs(dz)
  const X=x+(side?dx:0),Z=z+(side?0:dz),Y=y+.033
  const base:XYZ=[X,Y,Z],eye:XYZ=[x,y,z]
  const spread=side?.193:.086
  e.pipe(base,eye,.014,cable,5)
  e.box(X,Y,Z,side?.041:.227,.231,side?.227:.041,graphite,ALUMINUM)
  e.pipe([X-.079*spread,Y-.089,Z-.071*spread],eye,.011,pale,5)
  const mid:XYZ=[(X+x)/2,(Y+y)/2,(Z+z)/2]
  e.pipe(mid,eye,.023,'#847e71',6)
}

export function atriumSails(e:Section,detail:boolean){
  for(const [index,p] of maSails.entries()){
    const n=detail?10:4
    const fabric=index%2===0?'#efb849':'#d4d9d9',under=shade(fabric,.846)
    const lattice=Array.from({length:n+1},(_,i)=>
      Array.from({length:n+1},(_,j)=>e.at(...maCloth(p,i/n,j/n))))
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const a=lattice[i][j],b=lattice[i][j+1],c=lattice[i+1][j+1],d=lattice[i+1][j]
      e.g.quad(a,b,c,d,fabric,SAIL)
      e.g.quad(a,d,c,b,under,SAIL)
      if(!detail)continue
      if(!i)e.g.rod(a,b,.016,cable,5)
      if(!j)e.g.rod(a,d,.016,cable,5)
      if(i===n-1)e.g.rod(c,d,.016,cable,5)
      if(j===n-1)e.g.rod(b,c,.016,cable,5)
      if(i>0&&i%3===0)e.g.rod(a,b,.005,under,3)
    }
    if(detail)for(const [x,z] of p.corners)fitting(e,p,x,z)
  }
}
