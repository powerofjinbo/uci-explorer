import type {Path} from './campus'
import {axis,metric,outlineAt,plan,universityClubGrid as grid,type XY} from './surveySites'
import {ballroom,bistro,clubFloor,entryGlass,entryHalf,entryU,gardenGlass,service} from './universityClubPlan'

// One datum for the timber deck, its guard and ten risers. The ninth
// going ends at the last riser, where the deck becomes the top tread.
export const deckY=13.83,footY=12.305,deckLeft=-28.84,deckEast=ballroom.left
export const stair={left:-13.68,right:-10.29,bottom:-15.18,top:-12.13,count:10}
export const landing={left:-15.167,right:-9.612,v:-17.239}
export const going=(stair.top-stair.bottom)/(stair.count-1)
export const rise=(deckY-footY)/stair.count
export const stairU=(stair.left+stair.right)/2
export const sideV=-12.961
export const outerWalk=21.687,porchV=13.285
export const frontY=(v:number,u=entryU)=>v<=porchV
  ?clubFloor+(13.979-clubFloor)*(v-entryGlass)/(porchV-entryGlass)
  :13.979+.284*(v-porchV)/(outerWalk-porchV)+.019*(u-entryU)*Math.max(0,(v-18.887)/2.8)

// The service court falls away from the kitchen door. A steeper return
// against the south retaining wall begins beyond the vehicle opening.
export const yard={west:service.end,east:38.94,back:4.564,front:17.265,gate:[9.353,14.167]}
export const yardY=(u:number,v:number)=>13.739-.03227*(u-yard.west)+.01374*(v-9)+
  .03494*Math.max(0,v-13)+.199*Math.max(0,v-15.565)+.063*Math.max(0,30.402-u)
export const yardWalls=[
  [yard.west,yard.back,yard.east,yard.back+.245,15.716],
  [38.702,yard.back+.245,yard.east,yard.gate[0],15.693],
  [38.702,yard.gate[1],yard.east,yard.front,15.776],
  [34.274,17.062,38.702,yard.front,15.765],
  [yard.west,17.082,34.274,17.438,17.253],
  [31.813,15.072,32.068,17.082,15.398],
] as const
export const canopyPosts=[30.979,34.741,38.511]

export const gazebo=axis(-18.648,-50.624,-.287)
export const trellis=axis(-5.37,-40.09,.271)
export const archWidth=.915,archDepth=.352
export const padY=10.928,padR=2.144,lowerY=10.766,lowerR=2.66
export const postR=1.961,postHalf=postR*Math.tan(Math.PI/8)
const octagon=(x:number,z:number)=>Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))*Math.SQRT1_2)

export const deckTables:XY[]=[[-26.372,-10.69],[-26.372,-7.139],[-19.647,-10.69],[-19.647,-7.139]]
export const counter:XY=[-22.934,-9.035]
export const clubHedges=[
  [-19.634,11.203,-17.776,11.208,.918,1.758],
  [-17.474,11.194,-15.764,11.302,1.067,1.872],
  [-26.951,12.861,-15.521,12.861,.798,.477],
  [-26.641,8.167,-25.427,8.167,1.092,1.724],
  [-23.923,8.512,-20.794,8.512,1.034,1.716],
  [-9.066,8.551,-9.066,10.38,.819,1.809],
  [-4.646,8.978,-.321,9.027,1.045,1.768],
  [-.089,8.909,5.734,8.978,.954,1.848],
  [-6.774,8.866,-6.134,8.973,.708,.421],
  [-9.412,10.574,-7.122,10.574,.678,.575],
  [-5.033,-18.046,-1.436,-18.046,.798,.917],
  [1.693,-18.075,5.457,-18.075,.813,.91],
  [-22.644,-51.549,-22.355,-48.814,1.955,2.894],
  [-22.718,-51.367,-20.492,-53.84,1.854,2.956],
  [-20.543,-53.817,-15.083,-54.315,1.805,2.965],
  [-15.32,-54.315,-13.928,-52.643,1.805,2.944],
] as const

// The low site features obstruct pedestrians but do not extend the
// building's collision polygon up to the roof or close off the stairs.
export const clubBarriers:{path:XY[],top:number}[]=[]
function barrier(l:number,v:number,r:number,z:number,top:number,frame?:typeof grid){
  const path:XY[]=[[l,v],[r,v],[r,z],[l,z]]
  clubBarriers.push({path:frame?path.map(([x,y])=>plan(frame,x,y)):path,top})
}
for(const [l,v,r,z,h] of yardWalls)barrier(l,v,r,z,h)
for(const u of canopyPosts)barrier(u-.068,8.081,u+.068,8.219,15.63)
for(const [u,v,x,z,d,h] of clubHedges){
  if(h<1.28)continue
  const t=axis(u,v,Math.atan2(z-v,x-u)),r=.388*d
  barrier(0,-r,Math.hypot(x-u,z-v),r,v< -40?10.689+h:13.838+h,t)
}
barrier(deckLeft,stair.top,deckLeft+.154,bistro.back,15.012)
barrier(deckLeft,stair.top,stair.left+.135,stair.top+.153,15.012)
barrier(stair.right-.131,sideV,deckEast,sideV+.156,15.012)
for(const x of [stair.left,stair.right])barrier(x-.083,stair.bottom-.16,x+.083,stair.top+.148,14.96)
for(const [u,v] of deckTables)barrier(u-.973,v-.973,u+.973,v+.973,14.93)
barrier(counter[0]-1.49,counter[1]-1.023,counter[0]+1.49,counter[1]+1.023,14.911)
barrier(-17.95,bistro.back-2.659,-15.136,bistro.back,14.646)
barrier(-14.756,7.645,-14.232,8.104,14.74)
for(let j=0;j<8;j++){
  const frame=axis(gazebo.x,gazebo.z,gazebo.angle+j*Math.PI/4)
  barrier(postHalf-.069,postR-.069,postHalf+.069,postR+.069,13.066,frame)
  if(j>=2&&j<=6)barrier(-postHalf,postR-.052,postHalf,postR+.052,11.884,frame)
}
for(const k of [-1,1]){
  const z=k*archWidth
  barrier(-archDepth-.051,z-.065,archDepth+.051,z+.065,13.163,trellis)
}

const nearClub=(x:number,z:number)=>x> -19&&x<64&&z>277&&z<360
export function clubLevel(x:number,z:number){
  if(!nearClub(x,z))return
  const [u,v]=metric(grid,x,z)
  if(u>=yard.west&&u<=yard.east&&v>=yard.back&&v<=yard.front)return yardY(u,v)
  if(v>=entryGlass&&v<=outerWalk&&Math.abs(u-entryU)<=entryHalf)return frontY(v,u)
  if(v>=landing.v&&v<=gardenGlass){
    if(u>=deckLeft&&u<=deckEast&&v>=stair.top&&(v<=bistro.back||u>=bistro.right))return deckY
    if(u>=stair.right&&u<=deckEast&&v>=sideV)return deckY
    if(u>=stair.left&&u<=stair.right&&v>=stair.bottom)return footY+rise*(1+Math.floor((v-stair.bottom)/going))
    if(v<=stair.bottom&&u>=landing.left&&u<=landing.right)return footY
  }
  if(v< -47){
    const r=octagon(...metric(gazebo,u,v))
    if(r<=padR)return padY
    if(r<=lowerR)return lowerY
  }
}

export function underClub(x:number,z:number,raw:number){
  if(!nearClub(x,z))return raw
  const [u,v]=metric(grid,x,z)
  if(u>=yard.west-.526&&u<=yard.east+.511&&v>=yard.back-.668&&v<=yard.front+.398)
    return Math.min(raw,yardY(u,v)-.092)
  if(v>=entryGlass-1.69&&v<=outerWalk+.343&&Math.abs(u-entryU)<=entryHalf+.538){
    const cut=Math.max(.012,Math.min(.071,.012+.041*(outerWalk-v)))
    return Math.min(raw,frontY(Math.max(entryGlass,v),u)-cut)
  }
  if(v>landing.v-.647&&v<stair.bottom+.783&&u>=landing.left-.582&&u<=landing.right+.749)
    return Math.min(raw,footY-.082)
  if(v< -47&&octagon(...metric(gazebo,u,v))<=lowerR+.57)return Math.min(raw,lowerY-.111)
  return raw
}

// These short source lines have no IDs. Match both endpoints and retain
// junctions shared with the original Ring Mall and car park approaches.
export function reconcileClubPaths(paths:Path[]){
  const fork:XY=[15.62,292.54],south:XY=[11.99,365.31]
  const bottom:XY=[stairU,stair.bottom],top:XY=[stairU,stair.top]
  const local=(...p:XY[])=>outlineAt(grid,p)
  for(const path of paths){
    const p=path.p,n=p.length
    const match=(a:number,b:number,c:number,d:number)=>p[0]===a&&p[1]===b&&p[n-2]===c&&p[n-1]===d
    if(path.k==='stairs'&&match(3,317.72,3.77,322.21)){
      path.p=local(bottom,top)
      path.w=stair.right-stair.left
    }
    if(path.k!=='walk')continue
    if(match(...fork,-9.24,287.05)){
      path.p=[...fork,...local([1.316,-38.971],[-1.971,-39.393],[trellis.x,trellis.z],
        [-8.16,-40.95],[-10.713,-41.996],[-12.976,-43.223],[-14.94,-44.786],
        [-16.313,-46.13],[-17.66,-47.819],[gazebo.x,gazebo.z])]
      path.w=1.825
    }else if(match(...fork,3,317.72)){
      path.p=[...p.slice(0,8),...local([-14.493,-20.111],[-14.772,-18.279],[-14.117,-16.458],
        [stairU,-16.318],bottom)]
      path.w=1.924
    }else if(match(3.77,322.21,5,328.81)){
      path.p=local(top,[stairU,-9.611],[entryU,-6.917],[entryU,-4.821])
    }else if(match(...south,8.14,346.93)){
      path.p=[...south,...local([entryU,outerWalk],[entryU,13.969],[entryU,entryGlass+.539])]
      path.w=entryHalf*2
      path.widths=[2.35,4.493,4.493,4.493]
    }
  }
  if(!paths.some(p=>p.id===-80101)){
    paths.push({id:-80101,k:'walk',w:1.341,p:local([entryU,13.969],[-26.864,13.969])})
  }
}

// The nearest through street is beside the service yard. Visitors instead
// meet the main walk where it crosses the sidewalk in front of the sign.
export const clubArrival=plan(grid,entryU,outerWalk)
export const onClubStairs=(u:number,v:number)=>
  Math.abs(u-stairU)<1.166&&v>=landing.v-.997&&v<gardenGlass-.539
