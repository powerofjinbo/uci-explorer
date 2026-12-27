import type {Section} from './construction'
import {ALUMINUM,BRONZE,SANDED,TILES} from './mesh'
import {stairs,stairRise,type Stair} from './humanitiesHallPlan'

import {riser,steps} from './humanitiesHallPlan'
export {riser,steps}
const cream='#e9decb',gray='#574d43',brass='#79695a'

function staircase(s:Section,st:Stair,near:boolean){
  const {base,run,width,landing}=st,top=base+stairRise,half=width/2
  const pitch=run/steps,h=base+stairRise/2,end=run+landing
  const rail=(x:number,a:number,b:number,y:number,k:number,n:number)=>{
    for(let j=0;j<=n;j++){
      const h=y+j*(k-y)/n
      s.post(x,h-.066,a+j*(b-a)/n,.023,1.034,gray,5,.023,BRONZE)
    }
    for(const d of near?[.352,.597,.944]:[.944])
      s.pipe([x,y+d,a],[x,k+d,b],d>.9?.031:.014,d>.9?brass:gray,6)
  }
  s.block(-half,half,h-.238,h,run,end,cream,SANDED)
  for(const dir of [-1,1]){
    const first=dir<0
    const left=first?-half:.046,right=first?-.046:half
    const y=first?base:h,z=(v:number)=>first?v:run-v
    for(let i=0;i<steps;i++){
      const a=z(i*pitch),b=z((i+1)*pitch)
      const l=Math.min(a,b),r=Math.max(a,b),k=y+riser*(i+1)
      s.block(left,right,k-riser-.122,k-.007,l,r,cream,SANDED)
      s.lid(left,right,l,r,k,'#b1886f',TILES)
      if(near)s.box((left+right)/2,k-.011,a,right-left,.031,.026,'#a99f89',ALUMINUM)
    }
    for(const x of [left+.048,right-.048]){
      rail(x,z(0),z(run),y+.099,y+stairRise/2,4)
      s.pipe([x,y-.021,z(0)],[x,y+stairRise/2-.021,z(run)],.127,cream,4)
    }
    const y0=first?base:h,y1=first?h:top
    const under=(x:number,v:number,t:number)=>s.at(x,t-.162,v)
    const a=under(left,z(0),y0),b=under(right,z(0),y0)
    const c=under(right,z(run),y1),d=under(left,z(run),y1)
    if(first)s.g.quad(a,b,c,d,cream,SANDED)
    else s.g.quad(d,c,b,a,cream,SANDED)
    rail(dir*(half-.046),run,end,h,h,2)
    // Continue the guard around the upper-level stair opening, away
    // from the first flight underneath it.
    rail(dir*(half+.044),0,end,top,top,5)
  }
  for(const y of [h,top]){
    const z=y===top?end+.04:end-.046
    s.pipe([-half,y+.959,z],[half,y+.959,z],.03,gray)
    for(const x of [-half,0,half])s.post(x,y,z,.024,.96,gray,6)
    if(near)for(const d of [.334,.621])s.pipe([-half,y+d,z],[half,y+d,z],.015,gray,5)
  }
  s.pipe([-half,top+.952,-.046],[0,top+.952,-.046],.03,gray)
  s.post(-.023,top,-.042,.025,.96,gray,6)
}

export function humanitiesStairs(s:Section,near:boolean){
  for(const st of stairs)staircase(s.turn(st.x,st.z),st,near)
}
