import type {Section} from './construction'
import type {Tint,XYZ} from './mesh'
import {shade,ALUMINUM,SAIL} from './mesh'
import {type XY} from './surveySites'

export const polar=(r:number,t:number):XY=>[r*Math.cos(t),r*Math.sin(t)]
export const radial=(s:Section,r:number,t:number,y:number):XYZ=>s.at(Math.cos(t)*r,y,Math.sin(t)*r)

// Arc segments use increasing angle in the (east,south) plane. Their
// top surface and both reveals are separate continuous bands.
export function arcBand(s:Section,r:number,outer:number,a:number,b:number,y:number,top:number,
  colour:Tint,edge:Tint=colour,mode=0,grain=.434,underside=false){
  const g=s.g
  const n=Math.max(2,Math.ceil((b-a)*outer/grain))
  const ring=(i:number)=>{
    const k=a+(b-a)*i/n
    return [radial(s,r,k,y),radial(s,r,k,top),radial(s,outer,k,top),radial(s,outer,k,y)]
  }
  let row=ring(0)
  for(let j=1;j<=n;j++){
    const q=ring(j)
    if(r>.00001)g.quad(row[1],q[1],q[2],row[2],edge,mode)
    else g.tri(row[1],q[2],row[2],edge,mode)
    g.quad(row[3],row[2],q[2],q[3],colour,mode)
    if(underside){
      if(r>.00001)g.quad(row[0],row[3],q[3],q[0],colour,mode)
      else g.tri(row[0],row[3],q[3],colour,mode)
    }
    if(r>.01)g.quad(q[0],q[1],row[1],row[0],colour,mode)
    if(j===1)g.quad(row[0],row[1],row[2],row[3],colour,mode)
    if(j===n)g.quad(q[3],q[2],q[1],q[0],colour,mode)
    row=q
  }
}

// Coons patch with catenary-cut edges. A separate taut edge rope and
// ferrules run to the four inclined masts. Control points are (u,y,v).
export function tensionShade(s:Section,anchors:XYZ[],tint:Tint,sag:number,draw:number){
  const {g}=s
  const n=14
  const vector=(a:XYZ,b:XYZ,t:number):XYZ=>[
    a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,a[2]*(1-t)+b[2]*t,
  ]
  const [nw,ne,se,sw]=anchors
  const material=shade(tint,.87)
  const position=(u:number,v:number):XYZ=>{
    const k=4*u*(1-u),j=4*v*(1-v)
    // The four curved boundary lines interpolate the corner positions
    // exactly. Fabric also sags between the two high corners.
    const a=u+draw*j*(.5-u)
    const b=v+draw*k*(.5-v)
    const p=vector(vector(nw,ne,a),vector(sw,se,a),b)
    p[1]-=sag*(j+k+.338*k*j)
    return p
  }
  const fabric=(i:number,j:number)=>s.at(...position(i/n,j/n))
  for(let j=0;j<n;j++){
    for(let i=0;i<n;i++){
      const a=fabric(i,j),b=fabric(i,j+1),c=fabric(i+1,j+1),d=fabric(i+1,j)
      g.quad(a,b,c,d,tint,SAIL)
      g.quad(a,d,c,b,material,SAIL)
    }
  }
  for(let j=0;j<n;j++){
    for(const i of [0,n]){
      g.rod(fabric(i,j),fabric(i,j+1),.034,material,4)
      g.rod(fabric(j,i),fabric(j+1,i),.033,material,4)
    }
    for(let i=3;i<n;i+=3)g.rod(fabric(i,j),fabric(i,j+1),.011,shade(tint,.801),3)
  }
  for(const [x,y,z]of anchors){
    const r=Math.hypot(x,z)
    const d=.342/r
    s.pipe([x,y,z],[x*(1+d),y+.121,z*(1+d)],.036,'#83847f',7)
    s.post(x*(1+d),y+.073,z*(1+d),.1,.157,'#b2b3ad',8,.1,ALUMINUM)
  }
}

