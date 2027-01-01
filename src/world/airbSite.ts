import type {Tree} from './campus'
import {CourtGrade,courtSurface,profile} from './highBayGrade'
import {airbGrid,plan,type XY} from './surveySites'
import {floor,threshold,west} from './airbPlan'

// Stations from west to east. The left edge meets level two of the
// adjacent parking structure. A three-riser cut in the planters links
// the lower walk to the terrace. The longer return bypasses every step.
export const garageFace=-8.4
export const stair={toe:-47.416,nosing:-46.754,a:.435,b:2.647,low:16.736,high:17.132}
const {toe,nosing,a,b,low,high}=stair
const approach=profile([[-56.246,16.475],[-52,16.663],[-50.04,low],[toe,low]])
export const turn=-50.038,outer=-48.084,inner=-46.018,join=10.428,edge=12.69
export const returnLevel=profile([[a,low],[b,low],[4.32,16.812],[7.81,16.991],[join,17.118]])
const base=profile([[nosing,high],[inner,17.151],[-43.08,17.203],[-40.67,17.248],
  [-38.48,17.277],[-37.183,17.306],[west,floor]])
const garage=profile([[garageFace,17.36],[-7.32,17.346],[-4.76,17.282],[-2,17.231],[a,17.152]])
const crossfall=(u:number,v:number)=>{
  const h=base(u)
  if(v>=a)return h
  const mix=Math.min(1,(a-v)/2.436)
  const apron=garage(v)+Math.min(1,Math.max(0,(-u-44.6)/4))*.052*Math.max(0,1-Math.abs(v+1.85)/5.78)
  return h+(apron-h)*mix*Math.min(1,Math.max(.16,(-u-36.46)/5.4))
}
const court=(u:number,v:number)=>v===garageFace?17.36:crossfall(u,v)
const wallBack=-1.87
const rampOuter=profile([[b,turn],[7.38,turn],[join,-50.203],[edge,-50.203]])
export const apron=new CourtGrade()
const f=apron
f.pad([-56.246,-52,turn,outer,toe],[a,b],(u)=>approach(u),'walk',.48)
const rise=(high-low)/3,tread=(nosing-toe)/2
for(let i=0;i<2;i++)f.pad([toe+i*tread,toe+(i+1)*tread],[a,b],()=>low+(i+1)*rise,'step',0)
f.pad([nosing,inner],[a,b],(u)=>base(u),'walk',0)
f.run([b,4.32,7.81,join],rampOuter,()=>outer,(_,v)=>returnLevel(v),'walk',true,.34)
f.pad([-50.203,outer,inner],[join,11.23,edge],(u)=>u<=outer?returnLevel(join):17.118+.033*(u-outer)/(inner-outer),'walk')
f.pad([turn,outer,inner],[garageFace,-7.32,-4.76,wallBack],court,'walk',2.6)
f.pad([inner,-43.08,-40.67,-38.48,-37.183,west],
  [garageFace,-7.32,-4.76,wallBack,a,b,join,edge],court,'walk',.64)

// The walls are included in the plan as well as in the sight lines.
// Their shells descend below the lower path and carry a pale coping.
export const planters=[
  [turn,inner,wallBack,a,18.365],
  [outer,inner,b,join,18.307],
] as const
for(const [l,r,v,d,h] of planters)f.pad([l,r],[v,d],()=>h-.289,'earth',0)
export const seats:[number,number,boolean][]=[
  [-42.617,-4.518,true],[-39.622,-4.871,false],
  [-39.197,6.816,true],[-40.523,10.271,true],[-37.693,10.865,false],
]
export const bins:XY[]=[[-37.62,4.514],[-37.62,5.249]]
export const sign=[-50.618,3.794] as const
export const arrival=plan(airbGrid,-54.312,threshold.centre)
const rectangle=(l:number,r:number,v:number,d:number,top:number)=>{
  const path:XY[]=[[l,v],[r,v],[r,d],[l,d]]
  return {path,top}
}
export const barriers=[
  ...planters.map(([l,r,v,d,h])=>rectangle(l,r,v,d,h)),
  rectangle(turn-.147,turn+.148,garageFace,wallBack,18.357),
  rectangle(-50.232,-35.46,edge-.119,edge+.119,17.869),
  rectangle(-37.732,-37.16,-3.673,-1.175,19.128),
  rectangle(sign[0]-.109,sign[0]+.104,sign[1]-.435,sign[1]+.435,18.665),
  rectangle(-45.811,-45.1,5.173,7.425,18.065),
  rectangle(-43.531,-39.165,-8.378,-6.677,18.541),
  ...[...seats,...bins].map(([x,z,table])=>{
    const r=table!==undefined?.971:.365
    const path:XY[]=Array.from({length:8},(_,i)=>[x+r*Math.cos(i*Math.PI/4),z+r*Math.sin(i*Math.PI/4)])
    return {path,top:table===undefined?18.384:19.94}
  }),
]

// The two large returns centred on the garage gate and over the ramp
// belong to crowns rooted in the planters, not in the concrete.
export function seatAirbTrees(trees:Tree[]){
  for(const [x,z,u,v,h,w] of [[395,320,-47.374,-.784,5.252,4.528],[390.99,332.66,-47.156,7.522,6.053,4.188]]){
    const tree=trees.find(p=>p[0]===x&&p[1]===z)
    if(!tree)continue
    const [east,south]=plan(airbGrid,u,v)
    tree[0]=east;tree[1]=south;tree[2]=h;tree[4]=w;tree[5]=w;tree[8]=19
  }
}

export const {level:airbLevel,under:underAirb}=courtSurface(apron,airbGrid,61)
