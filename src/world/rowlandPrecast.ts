import type {Section} from './construction'
import {GLASS,PRECAST,SANDED,type XYZ} from './mesh'
import {cx,cz,end,labBay,side,roofBay,sill,soffit,storey} from './rowlandPlan'

const shell='#e2d1bf',warm='#dbc9b5',edge='#c2b09b',reveal='#c0ab95'
const front=.984,back=.249
const head=2.121,lip=2.401

// Extrude the rounded upper corners into the opening. Each cheek fans
// out towards the sill, which is three quarters of a metre behind the fascia.
function opening(s:Section,x:number,y:number,pitch:number,level:number){
  const g=s.g,p=s.at,h=pitch*.5
  const w=pitch*.359,r=.213
  const a=y+head,b=y+lip
  const color=level%2?shell:'#decdba'
  const face=(u:number,v:number)=>p(x+u,v,front)
  const inner=(u:number,v:number)=>p(x+u,v,back)
  const lower=w+.024
  for(const sign of [-1,1]){
    // Traverse each side from sill to crown. Flipping the traversal
    // reverses the surface normal on the return at the other jamb.
    const side=sign>0
    const outer=sign*h
    const cut=sign*w,base=sign*lower
    const outTop=face(outer,b+.012)
    let t=face(cut,a-r),q=inner(cut,a-r)
    const u=face(base,y),v=inner(base,y)
    const wall=(a:XYZ,b:XYZ,c:XYZ,d:XYZ,tint:string)=>{
      if(side)g.quad(a,b,c,d,tint,SANDED)
      else g.quad(d,c,b,a,tint,SANDED)
    }
    wall(u,face(outer,y),outTop,t,color)
    wall(u,t,q,v,reveal)
    for(let k=1;k<=3;k++){
      const alpha=k*Math.PI/6
      const dx=sign*(w-r+r*Math.cos(alpha)),dy=a-r+r*Math.sin(alpha)
      const t1=face(dx,dy),q1=inner(dx,dy)
      if(side)g.tri(t,outTop,t1,color,SANDED)
      else g.tri(t1,outTop,t,color,SANDED)
      wall(t,t1,q1,q,reveal)
      t=t1
      q=q1
    }
    wall(t,outTop,face(0,b+.012),face(0,a),color)

    // The first row of projecting fins ends in free tips. Above that
    // point the solid spandrels rise diagonally to the next opening.
    if(!level)wall(u,v,inner(outer,y),face(outer,y),edge)
    const high=y+storey,baseY=b+.103
    const corner=face(sign*(lower-.124),baseY)
    const start=face(base,baseY+.12)
    if(level===3)s.lid(x+Math.min(outer,base),x+Math.max(outer,base),back,front,high,edge,SANDED)
    wall(corner,face(outer,baseY),face(outer,high),start,color)
    if(side)g.tri(start,face(outer,high),face(base,high),color,SANDED)
    else g.tri(face(base,high),face(outer,high),start,color,SANDED)
    if(side)g.tri(start,face(base,high),inner(base,high),reveal,SANDED)
    else g.tri(inner(base,high),face(base,high),start,reveal,SANDED)
    wall(corner,start,inner(base,high),inner(sign*(lower-.124),high),shell)
  }
  g.quad(face(w-r,a),face(r-w,a),inner(r-w,a),inner(w-r,a),reveal,SANDED)
  const c=lower-.124
  g.quad(face(-c,b+.103),face(c,b+.103),inner(c,y+storey),inner(-c,y+storey),shell,SANDED)
}

function bay(s:Section,x:number,width:number,detail:boolean){
  const a=x-width*.5,b=x+width*.5,pitch=width/5
  s.face(a,b,sill-.046,35.935,0,'#887866',PRECAST)
  for(let j=0;j<4;j++){
    const y=sill+j*storey
    s.face(a,b,y-.014,y+.864,back,'#736458',PRECAST)
    s.face(a,b,y+.861,y+head+.065,back,'#344553',GLASS,5)
    if(detail){
      for(let i=0;i<5;i++)opening(s,x+(i-2)*pitch,y,pitch,j)
      s.face(a,b,y+lip+.012,y+lip+.103,front,shell,SANDED)
      s.face(a,b,y+lip-.012,y+lip+.014,front+.003,'#857466')
    }else{
      const p=s.at,h=y+lip+.103
      s.face(a,b,y+head,h,front,shell,SANDED)
      s.g.quad(p(a,h,front),p(b,h,front),p(b,y+storey,back),p(a,y+storey,back),shell,SANDED)
    }
  }
  for(let i=0;i<=5;i++){
    const u=a+i*pitch
    if(detail)s.face(u-.008,u+.008,sill,sill+4*storey,front+.002,'#9b866f')
    else{
      // Keep the depth of the fins in the distance. Without returns
      // the end walls appear transparent at grazing angles.
      const p=s.at,h=sill+4*storey
      s.face(u-.181,u+.181,sill,h,front+.004,shell,SANDED)
      for(const sign of [-1,1]){
        const x=u+sign*.181,z=sign>0?front:back,v=sign>0?back:front
        s.g.quad(p(x,sill,z),p(x,sill,v),p(x,h,v),p(x,h,z),reveal,SANDED)
      }
    }
  }
}

function frame(s:Section,count:number,width:number,detail:boolean){
  const a=width*count/2,p=s.at
  s.block(-a-.34,a+.34,soffit,19.304,-.512,.24,warm,SANDED)
  if(detail){
    const profile=[[soffit,.24],[18.33,.38],[18.612,.387],[18.865,.235],[19.31,.183]]
    for(let j=1;j<profile.length;j++){
      const [y,z]=profile[j-1],[h,v]=profile[j]
      s.g.quad(p(a,y,z),p(a,h,v),p(-a,h,v),p(-a,y,z),shell,SANDED)
    }
  }
  for(let i=0;i<=count;i++){
    const x=width*i-a
    s.block(x-.334,x+.334,18.745,36.666,-.31,.283,warm,SANDED)
    if(i===count)break
    const t=s.turn(x+.5*width)
    bay(t,0,width-.914,detail)
    // Two narrow returns on either side of the vertical expansion joint.
    for(const d of [-1,1]){
      const q=d*(width/2-.385)
      t.box(q,27.548,.473,.148,16.579,1.028,warm,SANDED)
    }
  }
  s.block(-a-.353,a+.353,35.752,36.636,-.306,.204,warm,SANDED)
  s.block(-a-.353,a+.353,36.61,36.93,-.357,.376,shell,SANDED)
}

export function rowlandPrecast(s:Section,detail:boolean){
  // The street elevations have five bays. The four short returns have
  // only one bay apiece, projecting beyond the adjacent shear walls.
  for(const sign of [-1,1]){
    const t=s.turn(cx+sign*end,cz,-sign*Math.PI*.5)
    frame(t,5,labBay,detail)
    for(const k of [-1,1]){
      const q=s.turn(cx+sign*4*roofBay,cz+k*side,k<0?Math.PI:0)
      frame(q,1,roofBay,detail)
    }
  }
}
