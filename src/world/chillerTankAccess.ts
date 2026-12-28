import {ALUMINUM,type XYZ} from './mesh'
import type {Section} from './construction'
import {tangent} from './reinesArc'
import {flights,gradeAtLadder,ladderGate,landings,rad,tankShell} from './chillerTankPlan'
import {edge,steel} from './chillerTankShell'

// The stringers clear the eave, which projects 21 cm from the wall.
export const stringer={v:13.97,half:.22,rung:.3048}
const cage={r:.37,from:2.35,pitch:1.25}

function flight(s:Section,i:number,detail:boolean) {
  const {az,from,to}=flights[i],t=tangent(s,az),{v,half,rung}=stringer
  // Extended handholds above the landing.
  const top=to+1.07
  if(!detail){
    for(const x of [-half,half])t.pipe([x,from,v],[x,top,v],.035,steel,3)
    t.box(0,(from+cage.from+top)/2,v+cage.r,.5,top-from-cage.from,.03,'#9da2a2')
    return
  }
  for(const x of [-half,half])t.block(x-.012,x+.012,from,top,v-.032,v+.032,steel,ALUMINUM)
  for(let y=from+rung;y<=to+.02;y+=rung)t.pipe([-half,y,v],[half,y,v],.0125,steel,5)
  for(let y=from+1.2;y<to;y+=2.44)for(const x of [-half,half])
    t.block(x-.02,x+.02,y-.03,y+.03,tankShell.r-.01,v-.03,edge)
  const n=8,at=(k:number,y:number):XYZ=>{
    const a=Math.PI*(1.08*k/n-.04)
    return [-cage.r*Math.cos(a),y,v+.03+1.75*cage.r*Math.sin(a)]
  }
  const start=from+cage.from,rings=Math.ceil((top-start)/cage.pitch)
  for(let j=0;j<=rings;j++){
    const y=start+(top-start)*j/rings
    for(let k=0;k<n;k++)t.pipe(at(k,y),at(k+1,y),.017,steel,4)
  }
  for(const k of [1,2.6,4,5.4,7])t.pipe(at(k,start),at(k,top),.013,steel,4)
}

function landing(s:Section,i:number,detail:boolean) {
  const {az,y,half,out}=landings[i],t=tangent(s,az)
  // The top landing bridges the eave and meets the roof grating.
  const roof=i===landings.length-1,inner=roof?13.5:13.63
  const hole=-.09
  if(!detail){
    t.block(hole,half,y-.05,y,inner,out,'#a3a7a5',ALUMINUM)
    return
  }
  for(const v of [inner,out-.05])t.block(-half,half,y-.12,y-.01,v,v+.05,steel,ALUMINUM)
  for(const x of [-half,hole-.05,half-.05])t.block(x,x+.05,y-.12,y-.01,inner+.05,out-.05,steel,ALUMINUM)
  for(let x=hole+.05;x<half-.05;x+=.075)t.block(x-.005,x+.005,y-.03,y,inner+.05,out-.05,steel)
  // Struts return to the cladding below the deck.
  if(!roof)for(const x of [-half+.03,half-.03])t.pipe([x,y-.95,tankShell.r-.02],[x,y-.12,out-.12],.03,steel,5)
  else for(const x of [-half+.03,half-.03])t.pipe([x,y-1.1,tankShell.r-.02],[x,y-.12,out-.12],.03,steel,5)
  const height=1.07
  const from=roof?13.62:inner+.05
  const corners:[number,number][]=[[-half,from],[-half,out-.025],[half,out-.025],[half,from]]
  corners.forEach(([x,v],k)=>{
    t.pipe([x,y-.05,v],[x,y+height,v],.022,steel,5)
    if(!k)return
    const [a,b]=corners[k-1]
    for(const h of [.54,height])t.pipe([a,y+h,b],[x,y+h,v],.02,steel,5)
  })
  t.block(hole,half,y,y+.1,out-.035,out-.025,steel)
}

// Returns up to two metres above grade surround the foot of the first
// flight: a locked screen in front of the ladder.
function screen(s:Section,detail:boolean) {
  const {az,half,r,top}=ladderGate,t=tangent(s,az),low=gradeAtLadder,inner=13.86
  const posts:[number,number][]=[[-half,inner],[-half,r],[half,r],[half,inner]]
  for(const [x,v] of posts)t.box(x,(low-.5+top)/2,v,.06,top-low+.5,.06,steel,ALUMINUM)
  if(!detail)return
  posts.slice(1).forEach(([x,v],i)=>{
    const [a,b]=posts[i],l=Math.hypot(x-a,v-b),n=Math.round(l/.105)
    for(const y of [low+.09,low+1.05,top-.03])t.pipe([a,y,b],[x,y,v],.022,steel,4)
    for(let k=1;k<n;k++){
      const u=a+(x-a)*k/n,q=b+(v-b)*k/n
      t.pipe([u,low+.09,q],[u,top-.03,q],.009,steel,4)
    }
  })
}

// A pair of small gooseneck drains stands beside the north-west kerb.
function drains(s:Section) {
  for(const a of [253,255.6]){
    const t=tangent(s,rad(a))
    t.pipe([0,-2.56,13.5],[0,-2.56,14.42],.055,'#b9b3a2',8)
    t.pipe([0,-2.52,14.42],[0,-3.95,14.42],.055,'#b9b3a2',8)
    t.post(0,-3.7,14.42,.11,.06,edge,8)
  }
}

export function tankAccess(s:Section,detail:boolean) {
  for(let i=0;i<flights.length;i++)flight(s,i,detail)
  for(let i=0;i<landings.length;i++)landing(s,i,detail)
  screen(s,detail)
  if(detail)drains(s)
}
