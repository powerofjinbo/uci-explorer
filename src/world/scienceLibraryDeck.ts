import * as T from 'three'
import type {Section} from './construction'
import {MEMBRANE,type Tint,type XYZ} from './mesh'
import type {XY} from './surveySites'

// The membrane is laid to falls. Crests cross the ring just east of its centre
// and follow the axis on the west bank and the entrance wings. Water runs to
// the shoulders. Fitted to roof returns between the pieces of plant.
export function membrane(u:number,v:number){
  const a=Math.abs(v),x=u-1
  const ring=.47-(x<0?-.0165:.023)*x
  const west=(a<10?.43-.018*a:a<20?.25-.013*(a-10):a<28?.12-.006*(a-20):.07+.005*(a-28))-.02*Math.max(0,u+30)
  const wing=u>8?.28-.0165*a-.03*Math.max(0,u-27):0
  const nose=u>29?.1+.0145*(u-31):0
  const end=u<-40&&a>31?.1-.012*(u+40):0
  return 28+Math.max(.05,ring,west,wing,nose,end)
}

const columns=[-48,-40,-35,-30,-26,-21,-15,-8,1,7,13,19,27,31,38],rows=[-34,-28,-20,-15,-10,-5,0,5,10,15,20,28,34]
function split(shape:XY[],axis:0|1,at:number,side:1|-1){
  const out:XY[]=[]
  shape.forEach((p,i)=>{
    const q=shape[(i+1)%shape.length],d=(p[axis]-at)*side,e=(q[axis]-at)*side
    if(d>=0)out.push(p)
    if(d*e<0){
      const t=d/(d-e),r:XY=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
      r[axis]=at
      out.push(r)
    }
  })
  return out
}
function cells(shape:XY[],axis:0|1,cuts:number[]){
  const parts:XY[][]=[]
  let rest=shape
  for(const at of cuts){
    if(rest.length<3)break
    const low=split(rest,axis,at,-1)
    if(low.length>2)parts.push(low)
    rest=split(rest,axis,at,1)
  }
  if(rest.length>2)parts.push(rest)
  return parts
}

// Neighbouring facets cut the same edges at the same lines, so the falls
// need no overlaps and leave no gaps.
export function drained(s:Section,outline:XY[],holes:XY[][],colour:Tint){
  const vectors=(line:XY[])=>line.map(([u,v])=>new T.Vector2(u,v))
  const plan=[outline,...holes].flat()
  for(const face of T.ShapeUtils.triangulateShape(vectors(outline),holes.map(vectors))){
    for(const strip of cells(face.map(i=>plan[i]),0,columns))for(const part of cells(strip,1,rows)){
      for(let i=2;i<part.length;i++){
        const [a,b,c]=[part[0],part[i-1],part[i]]
        const turn=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])
        if(Math.abs(turn)<1e-5)continue
        const at=([u,v]:XY)=>s.at(u,membrane(u,v),v)
        s.g.tri(at(a),turn>0?at(b):at(c),turn>0?at(c):at(b),colour,MEMBRANE)
      }
    }
  }
}

// A sheet metal trunk through pairs of points on its two upper edges. The
// splayed transitions and offsets follow the plan. One level per station.
export type Station=[XY,XY,number]
export function trunk(s:Section,line:Station[],base:number,tint:Tint,seam:Tint,detail:boolean){
  const {g}=s
  const [p,q]=line,mid=([a,b]:Station):XY=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
  const [a,b]=[mid(p),mid(q)],swap=(b[0]-a[0])*(p[0][1]-p[1][1])>(b[1]-a[1])*(p[0][0]-p[1][0])
  const rows=line.map(([l,r,y])=>{
    const [m,n]=swap?[r,l]:[l,r]
    return {l:s.at(m[0],y,m[1]),r:s.at(n[0],y,n[1])}
  })
  const foot=([x,,z]:XYZ):XYZ=>[x,base,z]
  const mix=(i:XYZ,j:XYZ,t:number):XYZ=>[i[0]+(j[0]-i[0])*t,i[1]+(j[1]-i[1])*t+.012,i[2]+(j[2]-i[2])*t]
  for(let i=1;i<rows.length;i++){
    const c=rows[i-1],d=rows[i]
    g.quad(c.r,d.r,d.l,c.l,tint)
    g.quad(foot(d.l),foot(c.l),c.l,d.l,tint)
    g.quad(foot(c.r),foot(d.r),d.r,c.r,tint)
    if(!detail)continue
    const length=Math.hypot(d.l[0]-c.l[0]+d.r[0]-c.r[0],d.l[2]-c.l[2]+d.r[2]-c.r[2])/2
    const n=Math.max(1,Math.round(length/1.6))
    for(let j=i===1?0:1;j<=n;j++){
      const l=mix(c.l,d.l,j/n),r=mix(c.r,d.r,j/n)
      g.rod(l,r,.032,seam,4)
      g.rod(foot(l),l,.032,seam,4)
      g.rod(foot(r),r,.032,seam,4)
    }
  }
  const first=rows[0],last=rows[rows.length-1]
  g.quad(foot(first.l),foot(first.r),first.r,first.l,tint)
  g.quad(foot(last.r),foot(last.l),last.l,last.r,tint)
}
