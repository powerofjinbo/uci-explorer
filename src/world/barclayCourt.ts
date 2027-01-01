import { cornerTurn, seam } from './barclayApron'
import type { Section } from './construction'
import { ALUMINUM, CONCRETE, EXPOSED, SANDED, TILES, type XYZ } from './mesh'
import { truckEnd } from './barclayYard'
import { courtPaving } from './highBayPaving'
import {
  canopyFace, corner, floor, glassFront, glassSide, joinEast,
  outerSide, sidePitch, toHouse,
} from './barclayPlan'
import {
  edgeStair, field, flights, parallel, stairEdges, yardEnd,
} from './barclaySite'

const metal='#676960',sand='#cbbfb0',rim='#deceb9'
function rise(s:Section,x:number,b:number,d:number,w:number,y:number,h:number){
  s.block(x,b,y-.528,h-.046,d,w,sand,CONCRETE)
  s.block(x,b,h-.046,h,d,w,rim,EXPOSED)
}

function eastWalk(s:Section){
  const [rear,front]=stairEdges
  // Paired retaining curbs descend across all four flights. Use each
  // landing grade at its handrail brackets and each stair nose at the lip.
  const wall=(a:number,b:number,y:number,h:number)=>{
    for(const [v,z] of [[rear-.176,rear],[front,front+.176]]){
      const start=v===front?a:Math.max(a,427.54)
      if(start>=b)continue
      const lo=Math.min(y,h)-.76,hi=Math.max(y,h)+.139
      s.block(start,b,lo,hi,v,z,sand,SANDED)
      s.block(start,b,hi,hi+.043,v-.009,z+.009,rim,SANDED)
    }
  }
  let previous=420.1,landing=-2.113
  for(const {u,x,high,low,n} of flights){
    const d=(x-u)/(n-1),dh=(high-low)/n
    wall(previous,u,landing,high)
    for(let i=1;i<n;i++){
      const a=u+(i-1)*d,b=u+i*d,h=high-dh*i
      rise(s,a,b,rear,front,low,h)
      s.block(b-.054,b-.022,h-.003,h+.007,rear+.012,front-.012,'#8c8075')
      wall(a,b,h,h)
    }
    // The handrails are at the margins. Keep the entire centre open.
    for(const v of [rear+.108,front-.108]){
      const p:XYZ=[u-.233,high+.847,v],q:XYZ=[x+.234,low+.847,v]
      s.pipe(p,q,.028,metal,7)
      s.pipe([p[0],high-.037,v],p,.024,metal,7)
      s.pipe([q[0],low-.037,v],q,.024,metal,7)
    }
    previous=x;landing=low
  }
  wall(previous,437.75,landing,-5.008)
}

function loading(s:Section){
  const {left,right,toe,head,n,low,high}=edgeStair
  const step=(head-toe)/(n-1)
  for(let i=1;i<n;i++){
    const a=toe+step*(i-1),h=low+i*(high-low)/n
    rise(s,left,right,a,a+step,low,h)
    s.block(left+.012,right-.012,h-.003,h+.006,a+.023,a+.061,'#837d74')
  }
  s.block(left-.157,left,-4.674,high+.163,toe,-110.211,sand,SANDED)
  s.block(left-.141,left-.014,high+.146,high+.215,toe,-110.221,rim)
  for(const x of [left-.061,right+.039]){
    s.pipe([x,low+.928,toe],[x,high+.929,head],.031,metal)
    s.pipe([x,low,toe],[x,low+.928,toe],.027,metal)
    s.pipe([x,high,head],[x,high+.929,head],.027,metal)
    s.pipe([x,high+.929,head],[x,high+.929,head+.782],.031,metal)
    s.pipe([x,high,head+.782],[x,high+.929,head+.782],.027,metal)
  }
  s.block(right,yardEnd,high-.118,high-.005,toe-.039,toe+.051,metal,ALUMINUM)
  for(const x of [399.11,yardEnd-.193]){
    s.post(x,-4.449,toe-.304,.081,1.289,'#d29e46',8)
    s.post(x,-3.388,toe-.304,.086,.092,'#443933',8)
  }
}

function paving(s:Section){
  const d=joinEast(glassSide)
  const top=(z:number)=>field.level(...toHouse(parallel-.282,z))!
  const to=cornerTurn
  s.block(parallel,parallel+.163,-3.019,-1.618,d,to,sand,SANDED)
  s.block(parallel-.012,parallel+.182,-1.618,-1.551,d,to,rim,SANDED)
  for(let i=0;i<=3;i++){
    const a=Math.max(d+.292,glassFront-i*sidePitch+.373)
    const b=Math.min(seam,a+sidePitch-.74)
    if(a>=b)continue
    for(const [x,u] of [[corner+.221,outerSide-.353],[outerSide+.338,parallel-.247]]){
      const p=s.at
      s.g.quad(p(x,top(a)+.009,a),p(x,top(b)+.009,b),p(u,top(b)+.009,b),p(u,top(a)+.009,a),'#ac8171',TILES)
    }
  }
  s.lid(outerSide+.282,parallel-.176,seam+.047,canopyFace-.861,floor+.011,'#ac8171',TILES)
  s.lid(outerSide+.282,parallel-.176,canopyFace+.064,to-.132,floor+.011,'#ac8171',TILES)
}

export function barclayCourt(s:Section,f:Section){
  const line=courtPaving(s,field,()=>true)
  for(const u of [397.529,400.172,402.871,409.238,412.162])
    line([u,-120.112],[u,-115.836],.078,'#ded7bd',.014)
  for(const v of [-120.112,-115.836])
    line([397.529,v],[412.162,v],.068,'#ded7bd',.015)
  // Stripe the clear strip by the east curb. The dock must stay clear
  // between the painted bays so a truck can line up with a shutter.
  for(let i=0;i<8;i++){
    const z=-125.84+i*1.329
    line([truckEnd-1.531,z+1.141],[truckEnd-.141,z],.084,'#995e4e',.011)
  }
  eastWalk(s)
  loading(s)
  paving(f)
}
