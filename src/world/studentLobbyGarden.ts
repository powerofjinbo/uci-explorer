import type {Section} from './construction'
import {ALUMINUM,MULCH,SANDED} from './mesh'
import {ink,graphite} from './studentDetails'
import {terraceY as ground} from './studentSouthPlan'

function bench(t:Section){
  const s=t.turn(3.08,-3.568,-Math.PI/2)
  const y=ground+.443,wood=['#945b3c','#9a6344','#815139']
  for(const a of [-.801,.806]){
    for(const d of [-.208,.204]){
      s.box(a,ground+.035,d,.108,.073,.124,ink,ALUMINUM)
      s.pipe([a,ground+.021,d],[a,y+.004,d*.731],.036,graphite,8)
    }
    s.box(a,y-.047,0,.063,.084,.576,ink,ALUMINUM)
    s.pipe([a,y-.026,-.214],[a,y+.428,-.348],.031,ink,7)
    for(const j of [-1,1])s.pipe([a,y-.012,.19*j],[a,y+.216,.241*j],.023,graphite,8)
    s.pipe([a,y+.216,.241],[a,y+.216,-.243],.032,ink,8)
  }
  for(let j=0;j<8;j++){
    s.box(0,y-.01,-.218+j*.067,2.038,.047,.056,wood[j%3])
    s.box(0,y+.083+j*.053,-.188-j*.017,2.038,.044,.038,wood[(j+1)%3])
  }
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
