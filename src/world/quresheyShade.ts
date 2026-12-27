import type {Section} from './construction'
import {AGED_BRONZE,LIGHT,SAIL} from './mesh'
import {bonneyGrid,metric,plan,quresheyGrid,type XY} from './surveySites'
import {lobby} from './bonneyPlan'
import {bay,branches as opening,column,mainPosts,rear,row,stair,tower} from './quresheyPlan'

const steel='#543b2e',base='#665548',wire='#453935'
const crown=6.562
const cloth=['#c2784c','#bf7049','#c6774f','#ba6e49']
const onB=(u:number,v:number)=>metric(quresheyGrid,...plan(bonneyGrid,u,v))

// The narrow branches change direction under the tree canopy. The
// north branch follows the retaining wall before it turns south into BRL.
export const libraryWalk:XY[]=[[opening.library,row(3)],onB(lobby.northDoor,lobby.back)]
export const gardenWalk:XY[]=[[column(4),opening.garden],[18.451,opening.garden],onB(35.015,7.37)]
export const northWalk:XY[]=[[rear.edge,rear.door],onB(15.548,-40.638),onB(-5.282,-40.638),onB(-5.282,-35.04)]
export const walks=[libraryWalk,gardenWalk,northWalk]
const blend=(a:XY,b:XY,t:number):XY=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]

function post(s:Section,[x,z]:XY,near:boolean){
  s.box(x,4.96,z,.113,3.194,.113,steel,AGED_BRONZE)
  if(!near)return
  const y=z<.6?3.894:3.976
  s.box(x,y-.021,z,.226,.128,.226,base,AGED_BRONZE)
  s.box(x,6.377,z,.151,.11,.154,base,AGED_BRONZE)
}

function beam(s:Section,a:XY,b:XY){
  s.run(...a,...b,6.502,.098,.151,steel,AGED_BRONZE)
}

// One hanging cloth panel. The front and underside are separate surfaces
// so the seams remain visible to both the courtyard and the aerial camera.
function awning(s:Section,a:XY,b:XY,c:XY,d:XY,i:number,near:boolean){
  const n=near?5:1
  const at=(u:XY,v:XY,t:number,dy:number)=>{
    const [x,z]=blend(u,v,t)
    return s.at(x,crown-(near?.449*t*(1-t):.07)+dy,z)
  }
  const tint=cloth[i%cloth.length]
  for(let j=0;j<n;j++){
    const u=j/n,v=(j+1)/n
    s.g.quad(at(a,c,u,0),at(a,c,v,0),at(b,d,v,0),at(b,d,u,0),tint,SAIL)
    s.g.quad(at(b,d,u,-.014),at(b,d,v,-.014),at(a,c,v,-.014),at(a,c,u,-.014),tint,SAIL)
  }
}
function lamps(s:Section,a:XY,b:XY){
  const n=5
  for(let i=0;i<n;i++){
    const t=i/n,f=t+1/n
    const y=6.409-.304*t*(1-t),h=6.409-.304*f*(1-f)
    const [x,z]=blend(a,b,t),[u,v]=blend(a,b,f)
    s.pipe([x,y,z],[u,h,v],.008,wire,4)
    s.post(x,y-.042,z,.022,.05,wire,5)
    s.post(x,y-.082,z,.017,.048,'#fff1c9',5,.033,LIGHT)
  }
}

function mainShade(s:Section,near:boolean){
  for(const p of mainPosts)post(s,p,near)
  for(let j=0;j<=3;j++){
    if(!j){
      beam(s,[column(0),row(0)],[stair.a,row(0)])
      beam(s,[tower.b,row(0)],[column(4),row(0)])
    }else beam(s,[column(0),row(j)],[column(j===3?3:4),row(j)])
  }
  for(let i=0;i<=4;i++){
    const x=column(i)
    const start=i===1||i===2?stair.face:row(0)
    beam(s,[x,start],[x,row(i===4?2:3)])
    if(!near)continue
    for(let j=0;j<(i===4?2:3);j++){
      lamps(s,[x,Math.max(row(j),start)],[x,row(j+1)])
    }
  }
  const fold=(x:number,u:number,z:number,v:number,k:number)=>{
    awning(s,[x,z],[u,z],[x,v],[u,v],k,near)
  }
  for(let i=0;i<12;i++){
    const a=row(0)+bay*i/4,b=a+bay/4,end=column(i>=8?3:4)
    if(i===0){
      fold(column(0),stair.a,a,b,i)
      fold(tower.b,end,a,b,i)
      fold(stair.a,tower.b,stair.face,b,i)
    }else fold(column(0),end,a,b,i)
    if(near&&(i+1)%4)s.run(column(0),b,end,b,6.531,.043,.074,steel,AGED_BRONZE)
  }
}

const perpendicular=([x,z]:XY,[u,v]:XY):XY=>{
  const r=Math.hypot(u-x,v-z)
  return [(v-z)/r,(x-u)/r]
}
function edge(path:XY[],i:number):XY{
  const a=path[i-1],b=path[i],c=path[i+1]
  if(!a&&path===libraryWalk)return [1,0]
  if(!a)return perpendicular(b,c)
  if(!c&&path===libraryWalk)return [1,-1] // mitre against the north glass
  if(!c)return perpendicular(a,b)
  const [x,z]=perpendicular(a,b),[u,v]=perpendicular(b,c)
  const d=1+x*u+z*v
  return [(x+u)/d,(z+v)/d]
}

// Interpolate between successive mitres. This keeps each outer beam on
// its own centreline through the 45 and 90 degree changes of direction.
function branches(s:Section,path:XY[],near:boolean){
  const section=(i:number,sign:number):XY=>{
    const [x,z]=path[i],[u,v]=edge(path,i)
    return [x+opening.half*sign*u,z+opening.half*sign*v]
  }
  for(let i=1;i<path.length;i++){
    const a=section(i-1,-1),b=section(i-1,1),c=section(i,-1),d=section(i,1)
    const [x,z]=path[i-1],[u,v]=path[i]
    const count=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/3.79))
    beam(s,a,c)
    beam(s,b,d)
    for(let j=0;j<count;j++){
      const t=j/count,h=(j+1)/count
      const l=blend(a,c,t),r=blend(b,d,t),m=blend(a,c,h),n=blend(b,d,h)
      if(i>1||j){
        post(s,l,near)
        post(s,r,near)
        beam(s,l,r)
      }
      for(let k=0;k<4;k++){
        const f=k/4,g=f+.25
        awning(s,blend(l,m,f),blend(r,n,f),blend(l,m,g),blend(r,n,g),k,near)
      }
      if(near)lamps(s,l,r)
    }
    if(i===path.length-1)beam(s,c,d)
  }
}

export function quresheyShade(s:Section,near:boolean){
  mainShade(s,near)
  for(const path of walks)branches(s,path,near)
}
