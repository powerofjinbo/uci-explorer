import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,GLASS,MEMBRANE,STANDING_SEAM} from './mesh'
import {a,b,c,d,e,back,east,north,porch,soffit,south,tip,west} from './healthTwoPlan'

const ivory='#efeee6',cap='#c3c6c3',under='#dbd7c9'
type Surface=typeof a
type Patch={from:number;end:number;start:number;stop:number;planes:Surface[];gable?:boolean;window?:boolean}
// Clip two planar faces on their true intersection. This also gives
// the breaklines on each end wall without sampling a regular mesh.
function cut(shape:XY[],h:Surface,k:Surface){
  const out:XY[]=[]
  for(let i=0;i<shape.length;i++){
    const p=shape[i],q=shape[(i+1)%shape.length]
    const u=h(...p)-k(...p),v=h(...q)-k(...q)
    if(u<=1e-7)out.push(p)
    if(u*v<0&&Math.min(Math.abs(u),Math.abs(v))>1e-7){
      const f=u/(u-v)
      out.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])
    }
  }
  return out
}
const patches:Patch[]=[]
const strip=(from:number,end:number,start:number,stop:number,planes:Surface[],gable=false,window=false)=>
  patches.push({from,end,start,stop,planes,gable,window})
const base=(u:number,v:number)=>strip(u,v,east,west,[a,b])
const rise=(u:number,v:number,end=west,glass=false)=>{
  strip(u,v,east,end,[a,b],true,glass)
  if(end<west)strip(u,v,end,west,[a,b])
}
const brow=1.091
const canopyBase=(u:number)=>u<north?Math.min(soffit(u),e(u,east)-.267):soffit(u)
strip(tip,north,east,brow,[e])
strip(tip,north,brow,west,[a])
base(north,-26.637)
strip(-26.637,-20.206,east,brow,[c,d,e])
strip(-26.637,-20.206,brow,west,[a])
base(-20.206,-16.952)
rise(-16.952,-13.523,brow)
rise(-13.523,-9.481,brow,true)
rise(-9.481,-6.627,brow)
base(-6.627,porch)
rise(porch,.014)
rise(.014,1.036,brow,true)
strip(1.036,2.693,back,brow,[c,d],false,true)
strip(1.036,2.693,brow,west,[a])
rise(2.693,3.621,brow,true)
rise(3.621,6.212)
base(6.212,9.596)
rise(9.596,10.544)
rise(10.544,12.45,west,true)
rise(12.45,13.109)
base(13.109,21.494)
rise(21.494,22.168)
rise(22.168,24.026,west,true)
rise(24.026,24.95)
base(24.95,south)

function surface(s:Section,shape:XY[],h:Surface,t:Patch,detail:boolean){
  if(shape.length<3)return
  const q=shape.map(([u,v])=>s.at(u,h(u,v),v))
  const glass=t.window&&h===c
  const face=glass?'#364b53':ivory,mat=glass?GLASS:MEMBRANE
  for(let i=2;i<shape.length;i++)s.g.tri(q[0],q[i-1],q[i],face,mat)
  for(let j=0;j<shape.length;j++){
    const k=(j+1)%shape.length,[u,v]=shape[j],[x,z]=shape[k]
    const width=Math.hypot(u-x,v-z)
    const wall=Math.abs(x-u)<1e-6&&(Math.abs(u-t.from)<1e-6||Math.abs(u-t.end)<1e-6)
    const lip=Math.abs(z-v)<1e-6&&(Math.abs(v-t.start)<1e-6||Math.abs(v-t.stop)<1e-6)
    if(!(wall||lip)||width<1e-5)continue
    const isLight=t.window&&lip&&v>0&&h===c
    const low=(x:number,z:number)=>Math.min(canopyBase(x),h(x,z)-.131)
    const lower=(x:number,z:number)=>s.at(x,low(x,z),z)
    // At the canopy the walls stop at the suspended soffit.
    if(lip&&Math.abs(v-east)<1e-6&&u>=north&&x>=north)continue
    if(wall&&u===south)continue
    s.g.quad(lower(u,v),lower(x,z),q[k],q[j],isLight?'#60818d':ivory,isLight?GLASS:STANDING_SEAM,
      Math.max(1,Math.round(width/.958)),1)
    if(isLight&&detail){
      const count=Math.max(3,Math.round(width/.639))
      for(let i=0;i<=count;i++){
        const a=u+(x-u)*i/count,y=low(a,v),top=h(a,v)
        s.block(a-.025,a+.025,y,top,v-.02,v+.058,cap,ALUMINUM)
      }
    }
    if(detail&&lip&&Math.abs(v-t.stop)<1e-6&&width>.33){
      s.g.rod(q[j],q[k],.037,cap,4)
    }
  }
}

export function healthTwoRoof(s:Section,detail:boolean){
  for(const t of patches){
    const {from:u,end:x,start:v,stop:z}=t
    const poly:XY[]=[[u,v],[u,z],[x,z],[x,v]]
    for(const h of t.planes){
      let p=poly
      for(const k of t.planes)if(k!==h)p=cut(p,h,k)
      if(!t.gable)surface(s,p,h,t,detail)
      else for(const [r,l] of [[c,d],[d,c]]){
        const part=cut(p,r,l)
        surface(s,cut(part,r,h),h,t,detail)
        surface(s,cut(part,h,r),r,t,detail)
      }
    }
  }
  const p=s.at
  s.g.quad(p(tip,canopyBase(tip),west),p(tip,canopyBase(tip),east),p(north,soffit(north),east),
    p(north,soffit(north),west),under)
  s.g.quad(p(north,soffit(north),west),p(north,soffit(north),0),p(porch,soffit(porch),0),
    p(porch,soffit(porch),west),under)
}
