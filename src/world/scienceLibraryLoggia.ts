import type {Section} from './construction'
import {ALUMINUM,GRANITE,LIGHT,RAIL_GLASS,SANDSTONE,TILES,type Tint,type XYZ} from './mesh'
import {channelLetters} from './studentLetters'
import {cream,drum,heights,ink,ivory,lime,plum,roof,slate,slot,stone,tile} from './sciencePlan'
import {facing,headLine,ledge,loggia,loggias,parapet} from './scienceLibraryPlan'
import {port} from './scienceLibraryWalls'

const inset='#cdbfa9',pane='#3d5963'
const lintel=1.02,curb=.14

// Wedge-shaped pieces between two radii, measured from the axis of the
// court. Angles increase towards the observer's right.
function sector(s:Section){
  const p=(r:number,t:number,y:number):XYZ=>s.at(r*Math.sin(t),y,r*Math.cos(t))
  const split=(a:number,b:number,n:number,draw:(l:number,r:number)=>void)=>{
    for(let i=0;i<n;i++)draw(a+(b-a)*i/n,a+(b-a)*(i+1)/n)
  }
  return {
    p,
    front(r:number,a:number,b:number,y:number,top:number,c:Tint,m=SANDSTONE,n=4){
      split(a,b,n,(l,q)=>s.g.quad(p(r,q,y),p(r,q,top),p(r,l,top),p(r,l,y),c,m))
    },
    rear(r:number,a:number,b:number,y:number,top:number,c:Tint,n=4){
      split(a,b,n,(l,q)=>s.g.quad(p(r,l,y),p(r,l,top),p(r,q,top),p(r,q,y),c,SANDSTONE))
    },
    floor(r:number,out:number,a:number,b:number,y:number,c:Tint,m=TILES,n=4){
      split(a,b,n,(l,q)=>s.g.quad(p(r,l,y),p(out,l,y),p(out,q,y),p(r,q,y),c,m))
    },
    ceiling(r:number,out:number,a:number,b:number,y:number,c:Tint,n=4){
      split(a,b,n,(l,q)=>s.g.quad(p(r,q,y),p(out,q,y),p(out,l,y),p(r,l,y),c,SANDSTONE))
    },
    // Cheeks run radially and are seen from inside the opening.
    cheek(r:number,out:number,t:number,y:number,top:number,c:Tint){
      const [a,b]=t<0?[out,r]:[r,out]
      s.g.quad(p(a,t,y),p(b,t,y),p(b,t,top),p(a,t,top),c,SANDSTONE)
    },
  }
}

// Two metre glass screens bow gently within the thickness of the opening.
// Posts divide each screen in four, with a hand rail across its lower half.
function screen(s:Section,y:number,film?:Section){
  const half=2.93,sag=.46,n=8,high=2.06
  const v=(x:number)=>27.02+sag*(1-(x/half)**2)
  const x=(i:number)=>-half+2*half*i/n
  for(let i=0;i<n;i++){
    const a=x(i),b=x(i+1),at=(u:number,h:number)=>s.at(u,h,v(u))
    if(film){
      const f=film,p=(u:number,h:number)=>f.at(u,h,v(u))
      f.g.quad(p(b,y+.05),p(b,y+high),p(a,y+high),p(a,y+.05),'#a7c0ba',RAIL_GLASS)
      f.g.quad(p(a,y+.05),p(a,y+high),p(b,y+high),p(b,y+.05),'#a7c0ba',RAIL_GLASS)
    }
    s.g.rod(at(a,y+high),at(b,y+high),.024,slate,5)
    s.g.rod(at(a,y+.04),at(b,y+.04),.022,slate,4)
    const turn=s.turn((a+b)/2,(v(a)+v(b))/2-.075,Math.atan2(v(b)-v(a),b-a))
    turn.box(0,y+.98,0,b-a+.02,.062,.088,ink,ALUMINUM)
  }
  for(let i=0;i<=n;i+=2){
    const u=x(i)
    s.box(u,y+high/2,v(u)-.04,.044,high,.054,slate,ALUMINUM)
    for(const h of [.34,1.66])s.box(u,y+h,v(u)-.004,.11,.052,.05,'#6d7672',ALUMINUM)
  }
}

function room(s:Section,k:number,detail:boolean,film?:Section){
  const {half,back}=loggia,q=sector(s),n=detail?4:2
  const y=heights[k],top=heights[k+1]-lintel,sill=y+curb,lip=drum-.21
  q.floor(back-.1,lip,-half,half,y+.012,tile,TILES,n)
  q.rear(lip,-half,half,y,sill,inset,n)
  q.floor(lip,drum,-half,half,sill,cream,SANDSTONE,n)
  q.ceiling(back-.1,drum,-half,half,top,'#d8cdb9',n)
  for(const t of [-half,half])q.cheek(back-.1,drum,t,y,top,inset)
  // Two groups of glazed doors stand either side of a solid middle pier.
  const v=back*Math.cos(half),w=back*Math.sin(half)+.02,head=y+2.24
  const doors:[number,number][]=[[-2.27,-.17],[.17,2.27]]
  s.face(-w,w,head,top,v,inset,SANDSTONE)
  for(const [a,b] of [[-w,-2.27],[-.17,.17],[2.27,w]])s.face(a,b,y,head,v,inset,SANDSTONE)
  for(const [a,b] of doors){
    if(!detail){
      s.face(a,b,y,head,v-.02,pane)
      continue
    }
    for(const [x,side] of [[a,1],[b,-1]])s.box(x+side*.02,(y+head)/2,v-.09,.04,head-y,.18,ivory)
    s.ribbon(a+.04,b-.04,y+.05,head-.04,v-.15,3,pane,slate,.055,y+1.62)
  }
  if(!detail)return
  screen(s,sill,film)
  for(const x of [-1.05,1.05]){
    s.box(x,top-.014,26,.21,.028,.21,slate)
    s.box(x,top-.031,26,.15,.012,.15,'#fff0d6',LIGHT)
  }
}

// The three stacks of balconies share one section. Only the one above the
// entrance passage is set back between towers and carries the pink wall.
export function scienceLibraryLoggias(s:Section,detail:boolean,film?:Section){
  const {half,gap}=loggia,edge=Math.PI/48
  loggias.forEach((angle,i)=>{
    const g=facing(s,angle),q=sector(g),n=detail?4:2
    const side=i?edge:Math.asin(slot/drum)
    const low=i?ledge.top-.72:heights[3]
    for(const sign of [-1,1]){
      const [a,b]=sign<0?[-side,-half]:[half,side]
      q.front(drum,a,b,low,parapet,lime,SANDSTONE,1)
    }
    for(let k=3;k<=6;k++){
      const y=k===3?low:heights[k]-lintel
      q.front(drum,-half,half,y,k===6?parapet:heights[k]+curb,k===3&&!i?stone:lime,SANDSTONE,n)
      if(k<6)room(g,k,detail,film?facing(film,angle):undefined)
    }
    q.floor(drum-.31,drum,-side,side,parapet,'#d5cbb9',SANDSTONE,n)
    q.rear(drum-.31,-side,side,roof-.02,parapet,'#d5cbb9',n)
    if(!i)portal(g,detail)
    if(detail)for(const y of [heights[4],heights[5]])for(const sign of [-1,1]){
      const [a,b]=sign<0?[-side,-half]:[half,side]
      q.front(drum+.004,a,b,y-.01,y+.01,'#a29a8e',0,1)
    }
  })
  return gap
}

function portal(s:Section,detail:boolean){
  const q=sector(s),side=Math.asin(slot/drum),n=detail?6:2
  const hole={w:.55,y:13.76,h:.55},t=hole.w/2/drum
  const y=headLine,top=heights[3]
  q.front(drum,-side,side,y,hole.y,stone,SANDSTONE,n)
  q.front(drum,-side,-t,hole.y,hole.y+hole.h,stone,SANDSTONE,n/2)
  q.front(drum,t,side,hole.y,hole.y+hole.h,stone,SANDSTONE,n/2)
  q.front(drum,-side,side,hole.y+hole.h,top,stone,SANDSTONE,n)
  port(s.turn(0,drum),0,hole.y,hole.w,hole.h,detail,'#a5614a',.39)
  q.ceiling(24.4,drum,-side,side,y,tile,n)
  if(!detail)return
  for(const h of [heights[1],heights[2]])q.front(drum+.005,-side,side,h-.01,h+.01,plum,GRANITE,n)
  // Dark Roman capitals stand off the wall above the public passage.
  channelLetters(s,'SCIENCE LIBRARY',2.8,7.84,.27,drum+.012,'#352b2a','#241d1d','#191515',.038)
}
