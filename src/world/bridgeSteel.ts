import {ALUMINUM,type Batch,type XYZ} from './mesh'

// A rectangular hollow section with square ends in 3D. Rolling each
// section about a horizontal transverse axis keeps the top flange
// normal to the local chord, including the diagonals at the arch ends.
export function steelTube(g:Batch,a:XYZ,b:XYZ,w:number,h:number,col:string,base:string){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const m=Math.hypot(x,z),len=Math.hypot(m,y)
  const cx=m>1e-6?x/m:1,sz=m>1e-6?z/m:0
  const j=y/len,k=m/len
  function corner(o:XYZ,r:number,s:number):XYZ{
    const d=w*r*.5,q=h*s*.5
    return [o[0]-sz*d-j*cx*q,o[1]+k*q,o[2]+cx*d-j*sz*q]
  }
  const ends=(o:XYZ)=>[corner(o,-1,-1),corner(o,-1,1),corner(o,1,1),corner(o,1,-1)]
  const p=ends(a),q=ends(b)
  for(let i=0;i<4;i++){
    const r=(i+1)%4
    g.quad(p[i],p[r],q[r],q[i],col,ALUMINUM)
  }
  g.quad(p[3],p[2],p[1],p[0],base)
  g.quad(q[0],q[1],q[2],q[3],base)
}
