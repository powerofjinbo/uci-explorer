import type {Section} from './construction'
import {ALUMINUM,BUFF_BLOCK,STANDING_SEAM,SANDED} from './mesh'
import {ink,graphite,bronze,straw,capstone,baseboard,seal,check,steelRail} from './studentDetails'
import {westY,southLow,second,third} from './studentSouthPlan'

// Two open stairs with barrel caps. The west one and the stair on
// Ring Mall face different grids and use different radii.
export const ballroomCrown={r:4.25514,cy:10.73082,half:2.98,length:3.992}
export const mallCrown={r:6.54035,cy:5.85343,half:3.603,length:4.58}
type Arch=typeof ballroomCrown
export function vaultY(arch:Arch,x:number){
  return arch.cy+Math.sqrt(arch.r**2-x*x)
}
export function barrelCap(s:Section,arch:Arch,detail:boolean){
  const {length,half}=arch
  const front=length/2,back=-front,n=detail?24:10
  const y=(x:number)=>vaultY(arch,x)
  const p=(x:number,v:number,t=0)=>s.at(x,y(x)+t,v)
  for(let j=0;j<n;j++){
    const l=-half+2*half*j/n,r=-half+2*half*(j+1)/n
    s.g.quad(p(l,back),p(l,front),p(r,front),p(r,back),'#576780',STANDING_SEAM,r-l,length)
    s.g.quad(p(l,front,-.169),p(l,back,-.169),p(r,back,-.169),p(r,front,-.169),ink)
    for(const [v,a,b] of [[front,l,r],[back,r,l]]){
      s.g.quad(p(b,v,-.169),p(b,v),p(a,v),p(a,v,-.169),graphite,ALUMINUM,r-l,.169)
      if(detail){
        const z=v*.828
        s.pipe([l,y(l)-.231,z],[r,y(r)-.231,z],.098,ink,6)
      }
    }
    if(detail&&j%2===0)s.box(l,y(l)+.006,0,.032,.036,length+.03,graphite,ALUMINUM)
  }
  for(const x of [-half,half])s.box(x,y(x)-.084,0,.119,.192,length+.047,graphite,ALUMINUM)
}
function runs(s:Section,w:number,d:number,low:number,high:number,index:number,detail:boolean){
  const landing=1.194,run=d-2*landing
  const half=Math.round((high-low)/.331),rise=(high-low)/(half*2)
  const step=run/half
  const size=(w-.189)/2,top=(low+high)/2
  const concrete='#ab9d8c'
  for(let j=0;j<2;j++){
    const t=j?s.turn(w,d,Math.PI):s
    const h=j?top:low
    t.box(w/2,h-.101,landing/2,w,.202,landing,concrete)
    if(detail){
      for(let k=0;k<half;k++){
        t.box(size/2,h+(k+1)*rise-.092,landing+(k+.5)*step,size,.184,step+.009,concrete)
      }
      for(const x of [.065,size-.065]){
        t.pipe([x,h+.949,landing],[x,h+.949+half*rise,d-landing],.026,ink)
        for(let k=0;k<=3;k++){
          t.post(x,h+(k/3)*half*rise,landing+(k/3)*run,.023,.952,graphite,5)
        }
      }
    }
    for(const off of [0,-.148]){
      const p=(u:number,v:number)=>t.at(u,h+off+(v-landing)/run*half*rise,v)
      const a=off===0?0:size,b=size-a
      t.g.quad(p(a,landing),p(a,d-landing),p(b,d-landing),p(b,landing),concrete,SANDED)
    }
    for(const x of [0,size])t.pipe([x,h-.041,landing],[x,h+rise*half-.041,d-landing],.115,seal,5)
  }
  if(index>0)s.box(w/2,low+.559,.036,w,.977,.128,straw,BUFF_BLOCK)
}

export function ballroomTower(s:Section,detail:boolean){
  const cx=11.552,cz=40.56839
  const w=4.255,d=7.572
  const t=s.turn(cx-w/2,cz-d/2)
  const low=westY-.482,h=12.137
  const levels=[westY,southLow,second,third]
  for(let j=1;j<levels.length;j++)runs(t.turn(.19,.127),w-.38,d-.254,levels[j-1],levels[j],j-1,detail)
  for(const x of [0,w-1.281])for(const v of [0,d-1.612]){
    t.block(x,x+1.281,low,1.035,v,v+1.612,baseboard,BUFF_BLOCK)
    t.block(x,x+1.281,1.035,9.969,v,v+1.612,straw,BUFF_BLOCK)
    t.block(x,x+1.281,9.969,h,v,v+1.612,'#bd884c',SANDED)
    if(detail)for(const y of [-5.592,.724,1.055,5.344,10.041]){
      t.box(x+.641,y,v+.806,1.311,.067,1.644,y<1?bronze:capstone)
    }
  }
  for(const [a,b] of [[t,0],[t.turn(w,d,Math.PI),1]] as const){
    a.box(w/2,6.277,d-.789,w,2.109,1.543,straw,BUFF_BLOCK)
    a.box(w/2,3.944,d-.789,w,1.725,1.543,straw,BUFF_BLOCK)
    a.box(w/2,.68,d-.19,w,1.618,.362,baseboard,BUFF_BLOCK)
    if(detail){
      steelRail(a.turn(1.267,d-.123),w-2.534,1.447,0,true,.637)
      check(a,1.276,w-1.276,3.112,d)
      check(a,1.276,w-1.276,-.119,d)
    }
    for(let j=0;j<9;j++){
      const y=6.814+j*.749
      a.box(w/2,y,d+.123,w-2.074,.128,.682,ink,ALUMINUM)
      if(detail)a.box(w/2,y+.068,d+.434,w-2.056,.026,.082,graphite)
    }
    for(const x of [.417,w-.417]){
      a.box(x,12.684,d-1.289,.156,2.889,.147,ink,ALUMINUM)
    }
    for(const y of [12.163,12.884,13.601])a.box(w/2,y,d-1.213,w-.435,.13,.436,ink,ALUMINUM)
    if(b)continue
    for(const y of [4.107,8.631]){
      s.box(14.716,y-.146,40.707,2.68,.292,3.043,capstone)
      if(detail)steelRail(s.turn(13.548,42.202),2.403,y)
    }
  }
  const outside=s.turn(cx,cz,Math.PI/2)
  for(let j=0;j<10;j++){
    const y=6.534+.756*j
    outside.box(0,y,w/2+.104,4.556,.14,.561,ink,ALUMINUM)
  }
  for(const v of [0,w])for(const y of [.656,5.442]){
    t.box(v===0?.103:w-.103,y,d/2,.219,1.238,d-2.892,straw,BUFF_BLOCK)
  }
  if(detail)check(outside,-2.172,2.172,2.793,w/2)
  barrelCap(outside,ballroomCrown,detail)
}

// The stair at the opposite end turns 45 degrees to meet Ring Mall.
// The arc is measured in the transverse direction of that second grid.
export const mallCentre=[86.211397,18.321188] as const
export function mallTower(s:Section,detail:boolean){
  const head=s.turn(...mallCentre,-Math.PI/4)
  const x=4.299,z=2.2615
  const t=head.turn(-x,-z)
  const w=x*2,d=z*2
  const landing=t.turn(w-.13,.142,Math.PI/2)
  runs(landing,d-.284,w-.26,-.496,second,0,detail)
  runs(landing,d-.284,w-.26,second,third,1,detail)
  for(const a of [0,w-2.146])for(const b of [0,d-1.435]){
    t.block(a,a+2.146,-1.09,.302,b,b+1.435,baseboard,BUFF_BLOCK)
    t.block(a,a+2.146,.302,4.739,b,b+1.435,capstone,BUFF_BLOCK)
    t.block(a,a+2.146,4.739,9.374,b,b+1.435,straw,BUFF_BLOCK)
    if(detail)for(const h of [.261,4.572,4.639,9.371]){
      t.box(a+1.073,h,b+.718,2.176,.044,1.465,h>6?seal:bronze)
    }
  }
  for(const a of [t,t.turn(w,d,Math.PI)]){
    const e=a.turn(w,d,-Math.PI/2)
    for(const y of [.147,4.01])a.box(x,y,d-.113,4.406,1.207,.238,capstone,BUFF_BLOCK)
    a.box(x,8.512,d-.114,4.48,.504,.275,straw,BUFF_BLOCK)
    if(detail){
      steelRail(a.turn(2.071,d-.113),w-4.142,third)
      check(e,1.445,d-1.445,2.687,0)
      e.box(z,3.472,-.141,1.756,1.59,.269,straw,BUFF_BLOCK)
      steelRail(e.turn(1.43,-.073),d-2.86,4.204)
      steelRail(e.turn(1.43,-.141),d-2.86,second+2.195)
      steelRail(e.turn(1.43,-.072),d-2.86,third)
    }
    for(const u of [1.397,w-1.397]){
      a.box(u,10.534,d-.514,.183,2.763,.183,ink,ALUMINUM)
      a.box(u,9.412,d-.514,.337,.141,.337,graphite,ALUMINUM)
    }
  }
  barrelCap(head,mallCrown,detail)
}
