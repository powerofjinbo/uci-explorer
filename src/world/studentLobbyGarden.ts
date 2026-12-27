import type {Section} from './construction'
import {ALUMINUM,MULCH,SANDED} from './mesh'
import {readingBronze} from './studentBench'
import {ink,graphite} from './studentDetails'
import {terraceY as ground} from './studentSouthPlan'

// Two views across the entrance put the east end just clear of
// the vine pot. The bench is rotated away from the stair, not parallel
// to the canopy. A ribbed casting carries the seat and the raked back.
export const lobbyBench={u:3.741,v:-3.703,angle:-.297,span:1.887,height:.443}
function bench(t:Section){
  const {u,v,angle,span,height}=lobbyBench
  const s=t.turn(u,v,angle)
  const y=ground+height,wood=['#aa8d6b','#b39a7e','#9c8061','#b4a08a']
  for(const a of [-.744,0,.744]){
    if(a!==0)for(const d of [-.177,.195]){
      s.box(a,ground+.014,d,.114,.031,.091,ink,ALUMINUM)
      s.pipe([a,ground+.021,d],[a,y-.057,d*.715],.029,graphite,9,.038)
      s.pipe([a,ground+.118,d*.92],[a,y-.061,0],.015,graphite,7)
    }
    s.box(a,y-.068,.017,.046,.064,.508,ink,ALUMINUM)
    s.pipe([a,y-.077,-.215],[a,y+.387,-.308],.024,ink,8)
  }
  s.box(0,y-.104,0,span-.191,.069,.048,graphite,ALUMINUM)
  for(let j=0;j<9;j++){
    const d=-.197+j*.055
    s.box(0,y-.015+.011*(j-3)**2/25,d,span,.032,.046,wood[(7*j)%4])
    if(j<8)s.box(0,y+.039+j*.048,-.191-j*.011,span,.04,.031,wood[(j+1)%4])
    if(j%3===0)for(const a of [-.744,.744])
      s.post(a,y+.011*(j-3)**2/25,d,.005,.002,ink,6)
  }
  readingBronze(s.turn(.627,0,Math.PI/2),y)
}

const leaves=['#535826','#334323','#3c491e','#6b6a29','#60512d','#757233']
function vine(s:Section,side:number){
  const f=s.turn(1.906,3.503*side,-Math.PI/2)
  const paint='#7c4834',stem='#57442c'
  f.post(0,ground, .423,.234,.186,paint,15,.307,SANDED)
  f.post(0,ground+.186,.423,.307,.526,paint,16,.388,SANDED)
  f.post(0,ground+.712,.423,.388,.136,paint,16,.366,SANDED)
  f.post(0,ground+.848,.423,.347,.007,'#4d4132',15,.347,MULCH)
  const top=side<0?7.939:4.35
  const y0=ground+.857
  const n=side<0?41:23
  const spot=(i:number)=>{
    const y=y0+(top-y0)*i/n
    const x=side*.28*Math.sin(i*.511)+.134*Math.cos(i*.758)
    const z=.024+Math.max(0,1-i/4)*.347-1.087*Math.max(0,Math.min(1,(y-5.91)/.441))
    return [x,y,z] as const
  }
  for(let i=0;i<n;i++){
    const [x,y,z]=spot(i)
    f.pipe([x,y,z],[...spot(i+1)],i<7?.024:.014,stem,5,.012)
    if(i%4===3||i>1&&i<6)continue
    const sign=i%2?-1:1
    const dx=sign*(.245+.193*Math.sin(i*1.22)),dy=.124+.168*Math.cos(i*3.176)
    f.pipe([x,y,z],[x+dx,y+dy,z+.113],.009,stem,4,.004)
    for(let j=0;j<14;j++){
      const a=i*2.318+j*2.415
      const p=x+dx*(j+.32)/14+.123*Math.cos(a),h=y+dy*j/14+.078*Math.sin(a)
      const d=z+.109+.061*Math.cos(a*.923)
      const w=.065+.025*Math.cos(a*.787)
      const u=sign*.114*Math.sin(a),q=.107*Math.cos(a)+.078
      const a0=f.at(p,h,d),b=f.at(p+u*.5-w,h+q*.526,d+.064)
      const c=f.at(p+u,h+q,d+.117),e=f.at(p+u*.5+w,h+q*.47,d+.021)
      // Both sides of each folded leaf can be seen from the steps.
      f.g.tri(a0,b,c,leaves[(j+i+2)%6])
      f.g.tri(c,e,a0,leaves[(j+i+1)%6])
      f.g.tri(a0,c,b,leaves[(j+i)%6])
      f.g.tri(c,a0,e,leaves[(j+i+3)%6])
    }
  }
}

export function lobbyGarden(s:Section){
  bench(s)
  for(const side of [-1,1])vine(s,side)
}
