import {ShapeUtils,Vector2} from 'three'
import {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,FORMED,GLASS,LIGHT,type Tint,type XYZ} from './mesh'
import {span} from './brandywinePlan'

export const graphite='#333837',charcoal='#424341',steel='#999a93',cement='#81817e'
export function faceOf(s:Section,[a,b]:XY,q:XY) {
  return s.turn(a,b,Math.atan2(q[1]-b,q[0]-a))
}
export function cap(s:Section,p:XY[],h:number,col:Tint,mat=0,down=false,holes:XY[][]=[]) {
  const nodes=[...p,...holes.flat()].map(([a,b])=>s.at(a,h,b))
  const vectors=(ring:XY[])=>ring.map(([a,b])=>new Vector2(a,b))
  const idx=ShapeUtils.triangulateShape(vectors(p),holes.map(vectors))
  for(const [i,j,k] of idx) {
    if(down)s.g.tri(nodes[i],nodes[j],nodes[k],col,mat)
    else s.g.tri(nodes[k],nodes[j],nodes[i],col,mat)
  }
}
export function sheet(s:Section,film:Section|undefined,a:number,b:number,lo:number,hi:number,v:number,n=1,
  tint='#314f55',kind=GLASS) {
  if(film) {
    film.face(a,b,lo,hi,v,tint,kind,n)
    film.face(b,a,lo,hi,v,tint,kind,n)
  } else s.face(a,b,lo,hi,v,tint,GLASS,n)
}
export function disc(s:Section,a:number,y:number,b:number,r:number,col:string,mode=LIGHT,n=16) {
  const p=(i:number)=>s.at(a+r*Math.cos(i*2*Math.PI/n),y,b+r*Math.sin(i*2*Math.PI/n))
  const mid=s.at(a,y,b)
  for(let i=0;i<n;i++)s.g.tri(mid,p(i),p(i+1),col,mode)
}
export function ceilingLight(s:Section,x:number,z:number,h:number) {
  s.post(x,h-.194,z,.059,.194,'#262826',10,.059,ALUMINUM)
  s.post(x,h-.2,z,.049,.009,'#fff2cc',10,.049,LIGHT)
  disc(s,x,h-.201,z,.043,'#fff7de',LIGHT,10)
}
export function formed(s:Section,l:number,y:number,top:number,n:number,detail:boolean,col=cement,rows=1) {
  const step=l/n
  s.face(0,l,y,top,0,col,FORMED)
  if(!detail)return
  for(let i=1;i<n;i++)s.face(i*step-.009,i*step+.009,y,top,.004,'#646260')
  for(let j=1;j<rows;j++) {
    const h=y+(top-y)*j/rows
    s.face(0,l,h-.009,h+.009,.003,'#686662')
  }
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++) {
    const count=Math.max(2,Math.round(step/1.31))
    for(let k=0;k<count;k++) {
      const x=step*(i+(k+.5)/count),h=y+(top-y)*(j+.564)/rows
      s.face(x-.021,x+.021,h-.021,h+.021,.005,'#74716f')
      s.face(x-.014,x+.014,h-.011,h+.018,.006,'#504f4c')
    }
  }
}
// Pickets are open-ended rectangular tubes. This keeps each one visible
// from both the terrace and the entrance without two hidden end caps.
export function guard(s:Section,p:XY,q:XY,y:number,top:number,detail:boolean,h=.972) {
  const f=faceOf(s,p,q),l=span(p,q)
  const slope=(top-y)/l
  const post=(t:number,w:number,d:number)=>{
    const a=y+t*slope
    const corners:XYZ[]=([[t-w,-d],[t+w,-d],[t+w,d],[t-w,d]] as XY[]).map(([x,z])=>[x,a,z])
    const lower=corners.map(pt=>f.at(...pt)),upper=corners.map(([x,g,z])=>f.at(x,g+h,z))
    for(let i=0;i<4;i++) {
      const j=(i+1)%4
      s.g.quad(lower[i],upper[i],upper[j],lower[j],graphite,ALUMINUM)
    }
  }
  for(const z of [h,.068]) {
    if(Math.abs(slope)<.001)f.box(l/2,y+z,0,l,z===h?.044:.026,.054,graphite,ALUMINUM)
    else f.pipe([0,y+z,0],[l,top+z,0],z===h?.032:.02,graphite)
  }
  const bays=Math.ceil(l/1.78),pickets=Math.max(1,Math.round(l/bays/.113))
  for(let i=0;i<=bays;i++) {
    post(i*l/bays,.017,.019)
    if(i===bays||!detail)continue
    for(let j=1;j<pickets;j++)post((i+j/pickets)*l/bays,.0085,.009)
  }
}
