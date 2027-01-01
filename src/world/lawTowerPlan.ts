import {doorDepth,halfLevels,levels,lobbyE,lobbyW,north,radius,school,tip,towerX,towerZ} from './lawPlan'
import type {XY} from './surveySites'

// These coordinates are relative to the centre of the glazed lantern.
// The west landings fan out along the two piers to reach the galleries.
// East landings are at intermediate heights and only turn the stairs.
export const startX=-2.31,endX=2.314,flightWidth=1.658,linkWidth=1.214
export type Flight=[number,number,number,number,number,number]
export type Guard=[number,number,number,number,number]
export type Landing={p:XY[],h:number}
export const flights:Flight[]=[],landings:Landing[]=[],rails:Guard[]=[]
const reach=radius-.048,side=reach-flightWidth
const balconyW=lobbyW-towerX,balconyE=lobbyE-towerX

for(let i=1;i<=3;i++){
  const h=levels[i],mid=halfLevels[i-1]
  flights.push([startX,endX,-flightWidth,levels[i-1],mid,i===1?15:12])
  flights.push([endX,startX,0,mid,h,14])
  for(const [d,y] of [[1,mid],[-1,h]]){
    const x=d>0?endX:startX
    landings.push({h:y,p:[[x,-flightWidth],[side*d,-flightWidth],[d*reach,0],
      [d*side,flightWidth],[x,flightWidth]]})
    for(const j of [-1,1])rails.push([d*side,j*flightWidth,d*(reach-.061),j*.061,y])
  }
  for(const j of [-1,1]){
    const face=j>0?north-towerZ:school-towerZ
    const boundary=face+j*doorDepth
    if(j<0&&i===3){
      rails.push([startX,-flightWidth,side*-1,-flightWidth,h])
      continue
    }
    landings.push({h,p:[[-side,j*flightWidth],[linkWidth,j*flightWidth],
      [linkWidth,j*tip],[tip-reach,j*tip]]})
    landings.push({h,p:[[-linkWidth,j*tip],[linkWidth,j*tip],
      [linkWidth,face],[-linkWidth,face]]})
    landings.push({h,p:[[balconyW,face],[balconyE,face],[balconyE,boundary],[balconyW,boundary]]})
    for(const x of [-linkWidth,linkWidth]){
      rails.push([x,x<0?j*tip:j*flightWidth,x,face,h])
      rails.push([x,face,x<0?balconyW:balconyE,face,h])
    }
    rails.push([startX,j*flightWidth,linkWidth,j*flightWidth,h])
  }
}

export function stairLevel(u:number,v:number,previous?:number,ceiling=Infinity){
  const x=u-towerX,z=v-towerZ
  if(Math.abs(x)>7||Math.abs(z)>9.4)return
  let best:number|undefined
  const keep=(y:number)=>{
    if(y>ceiling||previous!==undefined&&y>previous+.49)return
    if(best===undefined||best<y)best=y
  }
  for(const [a,b,w,lo,hi,n] of flights){
    if(z<w||z>w+flightWidth||x<startX||x>endX)continue
    const i=Math.max(1,Math.min(n,Math.ceil((x-a)*n/(b-a))))
    keep(lo+(hi-lo)*i/n)
  }
  const q=Math.abs(z)
  for(let i=1;i<=3;i++){
    const h=levels[i]
    if(q<=flightWidth&&Math.abs(x)+q<=reach+.001){
      if(x<=startX)keep(h)
      if(x>=endX)keep(halfLevels[i-1])
    }
    if(i===3&&z<0)continue
    const face=z<0?towerZ-school:north-towerZ
    if(q>=flightWidth&&q<=face&&x<=linkWidth&&
      (x>=-linkWidth||q<=tip&&x>=q-reach))keep(h)
    if(q>=face&&q<=face+doorDepth&&x>=balconyW&&x<=balconyE)keep(h)
  }
  return best
}

export function towerBlocked(u:number,v:number,h:number,r:number){
  const x=u-towerX,z=v-towerZ
  if(Math.abs(x)>8||Math.abs(z)>10)return false
  if(x>startX-.068-r&&x<endX+.038+r&&Math.abs(z)<r+.044)return true
  if(x>startX&&x<endX&&Math.abs(z)<flightWidth){
    // The first flight has too little clearance for a shortcut beneath it.
    const y=stairLevel(u,v,h)
    if(y===undefined&&h<halfLevels[0]&&z<0)return true
  }
  for(const [a,b,c,d,y] of rails){
    if(Math.abs(h-y)>.63)continue
    const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    if((x-a-dx*t)**2+(z-b-dz*t)**2<(r+.033)**2)return true
  }
  return false
}
