import type {Section} from './construction'
import {ALUMINUM,EXPOSED,shade,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {concrete,plate,sheet,shell} from './brenEventsForm'
import {brenEventsLevels as level,brenEventsStair as q,brenEventsSunken as p} from './brenEventsPlan'

const wall='#cfc6b1',guard=1.04,thick=.2

// Treads of a straight flight. It climbs from (from,lo) to (to,hi) along v.
function flight(s:Section,a:number,b:number,from:number,to:number,lo:number,hi:number,n:number,detail:boolean,solid?:number){
  const run=(to-from)/(n-1),rise=(hi-lo)/n,sign=Math.sign(run)
  if(!detail){
    sheet(s,[[a,lo+rise,from],[a,hi,to],[b,hi,to],[b,lo+rise,from]],[0,1,0],concrete,EXPOSED)
  }else for(let i=0;i<n-1;i++){
    const v=from+run*i,w=v+run,y=lo+rise*(i+1)
    sheet(s,[[a,y,v],[a,y,w],[b,y,w],[b,y,v]],[0,1,0],concrete,EXPOSED)
    sheet(s,[[a,y-rise,v],[a,y,v],[b,y,v],[b,y-rise,v]],[0,0,-sign],shade(concrete,.88),EXPOSED)
    sheet(s,[[a,y+.002,v],[a,y+.002,v+sign*.045],[b,y+.002,v+sign*.045],[b,y+.002,v]],[0,1,0],'#77736a')
  }
  // The last riser meets the upper landing.
  sheet(s,[[a,hi-rise,to],[a,hi,to],[b,hi,to],[b,hi-rise,to]],[0,0,-sign],shade(concrete,.88),EXPOSED)
  if(solid===undefined)sheet(s,[[a,lo-.12,from],[a,hi-.36,to],[b,hi-.36,to],[b,lo-.12,from]],[0,-1,0],shade(concrete,.75),EXPOSED)
}
// Solid guard between two points of its lower edge, vertical ends.
function parapet(s:Section,u:number,w:number,a:[v:number,y:number],b:[v:number,y:number],up:number,down:number){
  const [x,z]=[u-w/2,u+w/2]
  for(const [t,n] of [[x,-1],[z,1]])sheet(s,[[t,a[1]-down,a[0]],[t,a[1]+up,a[0]],[t,b[1]+up,b[0]],[t,b[1]-down,b[0]]],[n,0,0],wall,EXPOSED)
  sheet(s,[[x,a[1]+up,a[0]],[x,b[1]+up,b[0]],[z,b[1]+up,b[0]],[z,a[1]+up,a[0]]],[0,1,0],shade(wall,1.05),EXPOSED)
  sheet(s,[[x,a[1]-down,a[0]],[x,b[1]-down,b[0]],[z,b[1]-down,b[0]],[z,a[1]-down,a[0]]],[0,-1,0],shade(wall,.8),EXPOSED)
  const sign=Math.sign(b[0]-a[0])
  for(const [[v,y],n] of [[a,-sign],[b,sign]] as [[number,number],number][])
    sheet(s,[[x,y-down,v],[x,y+up,v],[z,y+up,v],[z,y-down,v]],[0,0,n],wall,EXPOSED)
}

// Exit stair from the south strip. It hangs clear of the lawn: the ground
// also returns echoes from below both landings.
function outside(s:Section,detail:boolean){
  const {west,east,inner,top,landing,foot,start,turn,end,r,risers}=q,l=west+thick,e=east-thick,i=inner
  const slab=(path:XY[],y:number)=>{
    plate(s,path,y,concrete,EXPOSED)
    plate(s,path,y-.28,shade(concrete,.75),EXPOSED,false)
  }
  slab([[west,q.wall],[east,q.wall],[east,start],[west,start]],top)
  const arc=(u:number,from:number,to:number):XY[]=>Array.from({length:detail?9:4},(_,k,n=detail?8:3)=>{
    const t=(from+(to-from)*k/n)*Math.PI/2
    return [u+r*Math.cos(t),end-r+r*Math.sin(t)]
  })
  const rim:XY[]=[[west,turn],...arc(west+r,2,1),...arc(east-r,1,0),[east,turn]]
  slab(rim,landing)
  flight(s,l,i,turn,start,landing,top,risers,detail)
  flight(s,i,e,start,turn,foot,landing,risers,detail)
  // Close the vertical nibs between the insides of the two inclined
  // soffits and the flat undersides of the suspended landings.
  const endFace=(u:number,x:number,v:number,lo:number,hi:number,n:number)=>
    sheet(s,[[u,lo,v],[u,hi,v],[x,hi,v],[x,lo,v]],[0,0,n],shade(concrete,.8),EXPOSED)
  endFace(l,i,start,top-.36,top-.28,-1)
  endFace(i,e,turn,landing-.36,landing-.28,1)
  endFace(l,i,turn,landing-.28,landing-.12,-1)
  // Guards along both sides, the edge of the upper landing and the turn.
  parapet(s,west+thick/2,thick,[q.wall+.02,top],[start,top],guard,.28)
  parapet(s,east-thick/2,thick,[q.wall+.02,top],[start,top],guard,.28)
  parapet(s,west+thick/2,thick,[start,top],[turn,landing],guard,.36)
  parapet(s,east-thick/2,thick,[start,foot],[turn,landing],guard,.36)
  s.block(i-.05,east,top-.28,top+guard,start-thick,start,wall,EXPOSED)
  // Spine wall between the two flights, down to the ground.
  const spine:XYZ[]=[[i,level.yard-.3,start],[i,top+guard,start],[i,landing+guard,turn],[i,level.yard-.3,turn]]
  for(const [d,n] of [[-.1,-1],[.1,1]])sheet(s,spine.map(([u,y,v]):XYZ=>[u+d,y,v]) as [XYZ,XYZ,XYZ,XYZ],[n,0,0],wall,EXPOSED)
  sheet(s,[[i-.1,top+guard,start],[i+.1,top+guard,start],[i+.1,landing+guard,turn],[i-.1,landing+guard,turn]],[0,1,0],shade(wall,1.05),EXPOSED)
  sheet(s,[[i-.1,level.yard-.3,turn],[i+.1,level.yard-.3,turn],[i+.1,landing+guard,turn],[i-.1,landing+guard,turn]],[0,0,1],wall,EXPOSED)
  sheet(s,[[i-.1,level.yard-.3,start],[i+.1,level.yard-.3,start],[i+.1,top+guard,start],[i-.1,top+guard,start]],[0,0,-1],wall,EXPOSED)
  const k=shell(s,rim,detail),w=k.line.length
  k.bar(0,w,landing-.28,landing+guard,-thick,0,wall,EXPOSED)
  const back=shell(s,rim.slice().reverse(),detail)
  back.face(0,w,landing,landing+guard,thick,wall,EXPOSED)
  // Two piers carry the turn. Their size is inferred.
  for(const u of [west+1.5,east-1.5])s.block(u-.3,u+.3,level.yard-.4,landing-.28,turn+1.3,turn+1.9,wall,EXPOSED)
  if(!detail)return
  // Grab rails on the inside of each guard.
  const rail=(u:number,a:[number,number],b:[number,number])=>s.pipe([u,a[1]+.9,a[0]],[u,b[1]+.9,b[0]],.022,'#7f8a92',7)
  rail(l+.09,[start,top],[turn,landing])
  rail(i-.2,[start,top],[turn,landing])
  rail(i+.2,[start,foot],[turn,landing])
  rail(e-.09,[start,foot],[turn,landing])
}

// Steps down to the lower floor beside the north wing.
function sunken(s:Section,detail:boolean){
  const {a,b,wall:face,foot,head,top,floor,risers}=p,rim=-2.05
  flight(s,a,b,foot,head,floor,top,risers,detail,0)
  // Top landing, down to below the ground outside.
  s.block(a-thick,b+thick,top-.9,top,head-.45,head,concrete,EXPOSED)
  sheet(s,[[a,floor,face],[a,floor,foot],[b,floor,foot],[b,floor,face]],[0,1,0],concrete,EXPOSED)
  for(const [u,n] of [[a,1],[b,-1]] as [number,number][]){
    sheet(s,[[u,floor-.3,face],[u,rim,face],[u,rim,head],[u,floor-.3,head]],[n,0,0],wall,EXPOSED)
    sheet(s,[[u,rim,face],[u,rim,head],[u-n*thick,rim,head],[u-n*thick,rim,face]],[0,1,0],shade(wall,1.05),EXPOSED)
    sheet(s,[[u-n*thick,floor-.3,face],[u-n*thick,rim,face],[u-n*thick,rim,head],[u-n*thick,floor-.3,head]],[-n,0,0],wall,EXPOSED)
    sheet(s,[[u,floor-.3,head],[u,rim,head],[u-n*thick,rim,head],[u-n*thick,floor-.3,head]],[0,0,-1],wall,EXPOSED)
    if(!detail)continue
    // Guard rail at grade and a sloping handrail beside the steps.
    const x=u-n*thick/2
    for(const y of [.5,1.02])s.pipe([x,rim+y,face-.1],[x,rim+y,head],y>1?.024:.016,'#7f8a92',7)
    for(let i=0;i<=6;i++){
      const v=face-.1+(head-face+.1)*i/6
      s.post(x,rim,v,.022,1.02,'#7f8a92',7,.022,ALUMINUM)
    }
    s.pipe([u+n*.08,floor+.95,foot],[u+n*.08,top+.95,head],.021,'#7f8a92',7)
  }
}

// Grab rails are bracketed to the side walls. The level extensions turn
// back into the concrete rather than ending in midair above a landing.
function brackets(t:Section){
  const steel='#717a80'
  const fix=(x:number,u:number,y:number,z:number)=>{
    t.pipe([x,y,z],[x,y-.104,z],.014,steel)
    t.pipe([x,y-.104,z],[u,y-.104,z],.015,steel)
    t.pipe([u,y-.104,z],[u+Math.sign(x-u)*.011,y-.104,z],.044,steel,8)
  }
  const {start,turn,inner,east,west,landing,top,foot}=q
  for(const [x,u,lo] of [[west+.29,west+.2,top],[inner-.2,inner-.1,top],
    [inner+.2,inner+.1,foot],[east-.29,east-.2,foot]]){
    for(const a of [.036,.263,.501,.739,.969])fix(x,u,lo+.9+(landing-lo)*a,start+(turn-start)*a)
    const z=start-.313
    t.pipe([x,lo+.9,start],[x,lo+.9,z],.022,steel)
    t.pipe([x,lo+.9,z],[x,lo+.701,z],.022,steel)
    t.pipe([x,lo+.701,z],[x,lo+.69,start+.069],.022,steel)
    t.pipe([x,landing+.9,turn],[x,landing+.9,turn+.055],.022,steel)
    t.pipe([x,landing+.9,turn+.055],[x,landing+.755,turn+.055],.022,steel)
  }
  for(const u of [p.a,p.b]){
    const x=u===p.a?u+.08:u-.08
    for(let j=0;j<=5;j++)fix(x,u,p.floor+.95+(p.top-p.floor)*j/5,p.foot+(p.head-p.foot)*j/5)
    for(const [z,y,k] of [[p.head,p.top,-1],[p.foot,p.floor,1]]){
      t.pipe([x,y+.95,z],[x,y+.95,z+k*.319],.021,steel)
      t.pipe([x,y+.95,z+k*.319],[u,y+.95,z+k*.319],.022,steel)
    }
  }
}

export function brenEventsStairs(s:Section,detail:boolean){
  outside(s,detail)
  sunken(s,detail)
  if(detail)brackets(s)
}
