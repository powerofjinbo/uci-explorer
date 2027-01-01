import {metric,plazaGrid,type XY} from './surveySites'
import {floor2,floorHeight,halfSide,head,joint,shaftRadius as core,stairRadius as edge,
  stairOffset,stairsA,stairsB,turn,type FireStair} from './plazaPlan'
import {courtRails,eastPaving,lowerLevel,nearPlaza,northFoot,poolObstacles,railReturn,upperLevel} from './plazaSite'

// Every fourth landing has a short bridge to a fire door beside the
// projecting metal corner. The stair repeats one 40-inch rise per turn.
const origin=floor2-floorHeight-.029,rise=floorHeight/4
export const middle=(edge+core)/2
export const postCorner=stairOffset-joint,fireWall=stairOffset-halfSide
export const exitAxis=(core+postCorner)/2

// Positive u always follows the ascent. This mirrors one side of the
// court and keeps the same inequalities on both hands of the stair.
export type Quarter={
  cfg:FireStair,k:number,angle:number,dir:number,cs:number,sn:number
  y:number,h:number,n:number,start:number,end:number,inner:number
  first:boolean,last:boolean,bridge:boolean,roof:boolean
}

function tower(cfg:FireStair,entry:number,count:number){
  const turns:Quarter[]=[],dir=cfg.reverse?-1:1
  let y=entry,inner=core
  for(let k=cfg.from;k<=cfg.to;k++){
    const first=k===cfg.from,last=k===cfg.to,angle=cfg.theta+turn*dir*k
    const h=last?y:origin+(k+1)*rise
    const n=first?count:6
    // The first tread of each short flight moves up to meet the paving.
    // At the east tower eight risers take part of the next landing.
    const start=n<6?core-n*core/3:-core,end=n>6?core+.306:core
    turns.push({cfg,k,angle,dir,cs:Math.cos(angle),sn:Math.sin(angle),
      y,h,n,start,end,inner,first,last,bridge:k>0&&k%4===0,roof:k>16})
    y=h
    inner=end
  }
  return {cfg,entry,turns}
}
export const plazaTowers=[
  tower(stairsA[0],northFoot,6),tower(stairsA[1],upperLevel,2),
  tower(stairsB[0],lowerLevel,3),tower(stairsB[1],eastPaving,8),
]
export type Tower=(typeof plazaTowers)[number]

export function stairPoint(q:Quarter,u:number,v:number):XY{
  return [q.cfg.x+q.cs*u*q.dir-q.sn*v,q.cfg.z+q.sn*u*q.dir+q.cs*v]
}
export function stairHeight(q:Quarter,i:number){
  return q.y+(q.h-q.y)*i/q.n
}
export function nose(q:Quarter,i:number){
  return q.start+(q.end-q.start)*i/q.n
}
function tread(q:Quarter,u:number){
  const i=Math.max(0,Math.min(q.n,1+Math.floor((u-q.start)/(q.end-q.start)*q.n)))
  return stairHeight(q,i)
}

export function plazaStairLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(!nearPlaza(x,z))return
  const [u,v]=metric(plazaGrid,x,z)
  for(const tower of plazaTowers){
    const a=u-tower.cfg.x,b=v-tower.cfg.z
    if(Math.abs(a)>fireWall||Math.abs(b)>fireWall)continue
    const target=previous??(Number.isFinite(ceiling)?ceiling:tower.entry)
    let best:number|undefined
    for(const q of tower.turns){
      const p=q.dir*(a*q.cs+b*q.sn),w=b*q.cs-a*q.sn
      // The first return is pavement. At the pool its outer edge
      // descends four steps before the stair stringer begins.
      if(p< -edge||w< -fireWall||q.first&&p<q.start)continue
      let h:number
      if(w< -edge){
        if(!q.bridge||p< -postCorner||p> -core)continue
        h=q.y
      }else if(p<=-core&&w<=-q.inner)h=q.y
      else if(!q.last&&p>=-core&&p<=q.end&&w<=-core)h=tread(q,p)
      else continue
      if(h<=ceiling&&(best===undefined||Math.abs(target-h)<Math.abs(target-best)))best=h
    }
    // A high overhead flight still leaves an ordinary ground passage.
    if(best!==undefined&&(previous===undefined&&Number.isFinite(ceiling)||
       Math.abs(best-target)<(previous===undefined?2.07:.514)))return best
    return
  }
}

function touches(u:number,v:number,a:number,b:number,low:number,high:number,r:number){
  const x=Math.max(a-u,0,u-b),z=Math.max(low-v,0,v-high)
  return x*x+z*z<r*r
}

const grabRails=courtRails.map(([x,z,u,v,a,b])=>{
  const length=Math.hypot(u-x,v-z),cs=(u-x)/length,sn=(v-z)/length
  return {x,z,length,cs,sn,top:Math.max(a,b)+.951}
})

// A turn has a rail on the outside of both legs. At a floor, part of
// that edge is open onto a connecting bridge. At grade the first return
// and landing are paving and the two adjacent approaches stay open.
export function plazaStairObstacle(x:number,z:number,y:number,r:number){
  if(!nearPlaza(x,z))return false
  const [u,v]=metric(plazaGrid,x,z)
  if(y<8.65&&u<24.75&&v>13.73&&v<37){
    for(const t of grabRails){
      const x=u-t.x,z=v-t.z
      if(y<t.top&&touches(x*t.cs+z*t.sn,z*t.cs-x*t.sn,
        -railReturn,t.length+railReturn,0,0,r+.026))return true
    }
  }
  // The low retaining walls stop below the circulating upper landings.
  if(u>22&&u<30&&v>8&&v<20&&y<7.74)
    for(const {outline,top} of poolObstacles){
      const [[a,b],,[c,d]]=outline
      if(y<top&&touches(u,v,a,c,b,d,r))return true
    }
  for(const {cfg,turns} of plazaTowers){
    const a=u-cfg.x,b=v-cfg.z
    if(Math.abs(a)>fireWall+r||Math.abs(b)>fireWall+r)continue
    const clearance=r+.061
    for(const q of turns){
      // Allow for the folded steel channels below each tread and
      // the deeper frame on the underside of a turning platform.
      if(y>q.h+1.172||y<q.y-2.352)continue
      const p=q.dir*(a*q.cs+b*q.sn),w=b*q.cs-a*q.sn
      if(p< -edge-r||w> -core+r||w< -fireWall-r)continue
      const high=q.y-y
      if(!q.first){
        if(high>.505&&high<2.306&&touches(p,w,-edge,-core,-edge,-q.inner,r*.64))return true
        if(touches(p,w,-edge+.065,-edge+.065,-edge,-q.inner,clearance))return true
        if(!q.bridge&&touches(p,w,-edge,-core,-edge+.065,-edge+.065,clearance))return true
        if(q.last&&touches(p,w,-core,-core,-edge,-core,clearance))return true
      }
      if(q.bridge){
        if(y>head-1.81&&touches(p,w,-fireWall,-postCorner,-fireWall,-postCorner,r))return true
        if(touches(p,w,-core-.048,-core-.048,-fireWall,-edge,clearance))return true
        if(touches(p,w,-postCorner,-core,-fireWall+.071,-fireWall+.071,clearance))return true
      }
      if(q.last||p<q.start-clearance||p>q.end+clearance)continue
      const h=tread(q,p)-y
      if(h>.507&&h<2.314&&w>=-edge-r*.64&&p>=q.start&&p<q.end)return true
      if(h> -1.122&&h<2.324&&Math.abs(w+edge-.064)<clearance)return true
    }
  }
  return false
}
