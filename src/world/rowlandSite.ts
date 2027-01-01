import type {Tree} from './campus'
import {metric,rowlandGrid} from './surveySites'
import {arcade,land,ring,ringFlight,steel,corner,approach,rise,stairTop,ringRails,stands,westBorder,mall,type Flight} from './rowlandPlan'

const nearby=(x:number,z:number)=>x> -174&&x< -81&&z>108&&z<219
const onRun=(f:Flight,t:number)=>rise(f,Math.min(f[7],Math.max(1,Math.ceil(t*f[7]/f[3]))))

// The podium wraps all the way around the park end. The inner edge of
// the opposite portico follows the existing Physical Sciences paving.
export function podium(u:number,v:number){
  if(u<land.west||v<land.back||u>land.east)return false
  if(u<mall.top)return v<=-11.7
  if(u<=-17.782)return v<=-6.29
  if(u< -12.182)return v<=-12.61
  if(u<corner.u+corner.half)return v<=stairTop
  return v<=land.front
}

function stair(u:number,v:number){
  const {u:x,v:z,half,depth,y}=corner
  if(Math.abs(v-z)<=depth){
    if(Math.abs(u-x)<=half)return y
    if(u>x+half&&u<=steel[0][0])return onRun(steel[0],steel[0][0]-u)
  }
  if(Math.abs(u-x)<=half&&v<z-depth&&v>=stairTop)return onRun(steel[1],z-depth-v)
}

export function rowlandLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!nearby(x,z))return
  const [u,v]=metric(rowlandGrid,x,z)
  if(u>=mall.edge-2.19&&u<mall.edge&&v> -14.613&&v<6.25){
    const p=Math.max(0,Math.min(1,(u-mall.edge+2.19)/1.5))
    if(p>.411)return 14.565+.069*p
  }
  if(v> -6.08||v<land.back||u>land.east||u<ring.start-.87)return
  if(v>=ring.left&&v<=ring.right&&u<ring.end&&u>=ring.start-.87)
    return u<ring.start?ring.y:onRun(ringFlight,u-ring.start)
  const high=stair(u,v)??(podium(u,v)?arcade:undefined)
  if(high!==undefined&&high<=ceiling&&(previous===undefined||previous>=high-.52))return high
  if(u>=mall.toe&&v<=-10.6&&v>=stairTop)return approach(u)
  // Once below the cantilever, stay on the terrain until stepping onto
  // the apron. A second unconditional paving lookup would snap upwards.
  if(high!==undefined)return null
}

export function underRowland(x:number,z:number,raw:number){
  if(!nearby(x,z))return raw
  const [u,v]=metric(rowlandGrid,x,z)
  if(u>=-16.65&&u<2.2&&v>=-16.8&&v<=-9.6)return Math.min(raw,approach(u)-.18)
  if(u>ring.start-1.94&&u<ring.end+.96&&v>ring.left-.79&&v<ring.right+.79)
    return Math.min(raw,ring.y-.17+Math.max(0,u-ring.start-1)*.45)
  if(u>=land.west-.64&&u<land.east+.44&&v>=land.back-.39&&v<=-5.9)
    return Math.min(raw,arcade-.158)
  return raw
}

export type Guard=[number,number,number,number]
const {u,v,half,depth}=corner
export const stairRails:Guard[]=[
  [u-half,v-depth,u-half,v+depth],[u-half,v+depth,u+half,v+depth],
  [u+half,v+depth,steel[0][0],v+depth],[u+half,v-depth,steel[0][0],v-depth],
  [u-half,stairTop,u-half,v-depth],[u+half,stairTop,u+half,v-depth],
]
const rails:Guard[]=[
  [u+half,land.front,land.east,land.front],[land.east,land.back,land.east,land.front],
  [-17.782,land.back,land.east,land.back],[land.west,land.back,-65,land.back],
  [land.west,land.back,land.west,ring.left],[land.west,ring.right,land.west,-18.14],
  [-34.409,-6.34,-26.462,-6.34],
]
export const outerRails:Guard[]=[...ringRails,-ringFlight[4],ringFlight[4]].map(
  n=>[ring.start,ringFlight[1]+n,ring.end,ringFlight[1]+n])

export function rowlandObstacle(x:number,z:number,y:number,r:number){
  if(!nearby(x,z))return false
  const [a,b]=metric(rowlandGrid,x,z)
  if(a< -75.7&&b< -12&&b> -50){
    if(a> -78.02-r&&a< -76.09+r&&westBorder.some(([from,to])=>b>from-r&&b<to+r))return true
    for(const stand of stands){
      const x=a-stand.u,z=b-stand.v,c=Math.cos(stand.a),s=Math.sin(stand.a)
      if(Math.abs(x*c+z*s)<stand.n*.44+r&&Math.abs(x*s-z*c)<.392+r)return true
    }
  }
  if(b> -5.2||b< -62||a>3||a< -81)return false
  const hit=(lines:Guard[],margin:number)=>{
    for(const [p,q,s,t]of lines){
      const dx=Math.max(p-a,0,a-s),dz=Math.max(q-b,0,b-t)
      if(dx*dx+dz*dz<(r+margin)**2)return true
    }
    return false
  }
  if(y>12.77&&(hit(rails,.155)||hit(outerRails,.062)))return true
  if(a< -13.3||a> -4.8||b< -17||b> -10)return false
  const top=stair(a,b)
  if(top!==undefined&&top>y+.52&&top<y+2.255)return true
  if(y<=10.49&&a< -10.3){
    const dx=Math.abs(a-u)-half+.051,dz=Math.abs(b-v)-depth+.051
    return dx*dx+dz*dz<(r+.068)**2
  }
  return hit(stairRails,.048)
}

// A six-metre inventory oak coincides with the suspended park parapet.
// Neither city flight shows a crown here and the returns trace the rail.
export function rowlandTrees(trees:Tree[]){
  const index=trees.findIndex(([x,z])=>x===-135&&z===121)
  if(index!==-1)trees.splice(index,1)
}
