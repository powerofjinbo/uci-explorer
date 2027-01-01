import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,EXPOSED,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {braces,landingPier,rectangle,upperFloor} from './undergradPlan'
import {entryDeck,railRuns,stairs,turnDeck,turnLevel} from './undergradLanding'

const pale='#ded4c1',slab='#b9ab97',rail='#726d60'
export function educationStair(s:Section,near:boolean){
  const at=([x,z]:XY,y:number)=>s.at(x,y,z)
  function deck(q:XY[],h:number){
    const path=q.flatMap(a=>{
      const [x,,z]=at(a,h)
      return [x,z]
    })
    s.g.cap(path,[],h,pale,CONCRETE)
    // The stair can be viewed from the lower concourse. Its soffit
    // needs the winding opposite to the walking face.
    const cuts=ShapeUtils.triangulateShape(q.map(v=>new Vector2(...v)),[])
    for(const [i,j,k] of cuts)s.g.tri(at(q[i],h-.253),at(q[j],h-.253),at(q[k],h-.253),slab)
    s.edges(q,(e,_i,length)=>{
      e.face(0,length,h-.253,h,0,slab,EXPOSED)
      if(near)e.face(0,length,h-.064,h,.008,pale)
    })
  }
  deck(turnDeck,turnLevel)
  deck(entryDeck,upperFloor)
  s.box(landingPier[0],12.104,landingPier[1],.218,3.089,.218,slab)
  for(const [x,z] of braces)s.box(x,13.202,z,.218,4.581,.218,slab)
  for(const {foot,end,inside,outside,lo,hi,count,map} of stairs){
    const dx=(end-foot)/count,dy=(hi-lo)/count
    for(let i=0;i<count;i++){
      const x=foot+dx*i,h=lo+dy*(i+1)
      const [a,b,c,d]=rectangle(x,x+dx,inside,outside).map(([u,v])=>map(u,v))
      const q=dx>0?[a,d,c,b]:[d,a,b,c]
      const [p,r,t,k]=q
      s.g.quad(at(p,h),at(r,h),at(t,h),at(k,h),pale,CONCRETE)
      s.g.quad(at(p,h),at(p,h-dy),at(r,h-dy),at(r,h),slab,EXPOSED)
      s.g.quad(at(p,h),at(k,h),at(k,h-.187),at(p,h-dy-.187),slab)
      s.g.quad(at(r,h),at(r,h-dy-.187),at(t,h-.187),at(t,h),slab)
      if(near){
        const b=(u:number,v:number):XYZ=>at(map(u,v),h+.003)
        const a=x+Math.sign(dx)*.045,e=x+Math.sign(dx)*.065
        const l=Math.min(a,e),r=Math.max(a,e)
        s.g.quad(b(l,inside),b(l,outside),b(r,outside),b(r,inside),rail)
      }
    }
    const [a,b,c,d]=rectangle(foot,end,inside,outside).map(([x,z])=>map(x,z))
    const [p,r,t,k]=end>foot?[a,b,c,d]:[d,c,b,a]
    s.g.quad(at(p,lo-.187),at(r,hi-.187),at(t,hi-.187),at(k,lo-.187),slab)
  }
  for(const [a,b,lo,hi] of railRuns){
    const width=Math.hypot(b[0]-a[0],b[1]-a[1])
    const count=Math.ceil(width/(near?.91:1.44))
    for(let j=0;j<=count;j++){
      const t=j/count
      const x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1])
      s.box(x,lo+(hi-lo)*t+.48,z,.045,1.149,.045,rail,ALUMINUM)
    }
    for(const h of near?[.273,.628,.935,1.052]:[.481,1.052])
      s.g.rod(at(a,lo+h),at(b,hi+h),h>.9?.027:.014,rail,near?6:4)
  }
}
