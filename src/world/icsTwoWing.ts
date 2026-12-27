import type {Inscriptions} from './craft'
import {EXPOSED,LIGHT,PLINTH_BLOCK,SANDED,shade} from './mesh'
import {
  arcadeDepth,bay,curbWidth,glassWidth,head,headLow,highFloor,lowFloor,middle,parapet,pierDepth,pierWidth,piers,
  pitch,screen,sill,sillLow,soffit,type Wing,
} from './icsTwoPlan'
import {
  block,blockwork,ceiling,concrete,doorway,hood,plaster,reveal,span,turned,window3,type Cut,type Pair,
} from './icsTwoWall'

export const foot=6.95
export const doorHalf=.915,doorHead=highFloor+2.43
const ring=.2032

// Facade frames of a wing. x always runs to the right for somebody who
// faces the wall, while the plan coordinate can run either way.
export const north=(p:Pair,right:number,b:number)=>turned(p,right,b,Math.PI)
export const south=(p:Pair,left:number,b:number)=>turned(p,left,b)
export function end(p:Pair,a:number,b0:number,b1:number,out:1|-1){
  const t=out>0?turned(p,a,b1,-Math.PI/2):turned(p,a,b0,Math.PI/2)
  return {t,x:(b:number)=>out>0?b1-b:b-b0,w:b1-b0,cut:(l:number,r:number,y:number,top:number):Cut=>{
    const [a,b]=span(out>0?[b1-r,b1-l]:[l-b0,r-b0])
    return {a,b,y,top}
  }}
}
export const innerFace=(w:Wing)=>w.screen+w.sign*curbWidth/2

const around=(q:Cut):Cut=>({a:q.a-ring,b:q.b+ring,y:q.y-ring,top:q.top+ring})
function openings(w:Wing,at:(a:number)=>number,y:number,top:number,skip:number[]=[]){
  const result:{q:Cut,i:number}[]=[]
  for(let i=0;i<w.bays;i++){
    if(skip.includes(i))continue
    const c=at(bay(w,i))
    result.push({i,q:{a:c-glassWidth/2,b:c+glassWidth/2,y,top}})
  }
  return result
}

function longWalls(p:Pair,w:Wing,detail:boolean){
  const a=innerFace(w),[lo,hi]=span([a,w.far]),[il,ih]=span([w.end,a])
  const deep=middle(w)-1.1-w.north
  const room={floor:highFloor,ceil:14.05,depth:deep}
  // Six and fourteen upper windows face both directions on one grid. The
  // same phase is visible in sill returns and in the 2024 north shadow.
  const n=north(p,hi,w.north),up=openings(w,x=>hi-x,sill,head)
  blockwork(n.s,hi-lo,soffit,parapet,up.map(o=>around(o.q)))
  for(const {q,i} of up)window3(n,q,detail,{...room,seed:i+3})
  blockwork(north(p,ih,w.north).s,ih-il,soffit,screen)
  const s=south(p,lo,w.south),high=openings(w,x=>x-lo,sill,head)
  // South of the east wing the lower storey is below the garden.
  const low=w.id==='west'?openings(w,x=>x-lo,sillLow,headLow):[]
  blockwork(s.s,hi-lo,foot,parapet,[...high,...low].map(o=>around(o.q)))
  for(const {q,i} of high)window3(s,q,detail,{...room,seed:i})
  for(const {q,i} of low)window3(s,q,detail,{floor:lowFloor,ceil:10.4,depth:3.9,seed:i+8})
  // The taller inner block steps 1.4 m out past the south wall. This face
  // is blank in the photograph.
  blockwork(south(p,il,w.deep).s,ih-il,foot,screen)
  const side=end(p,a,w.south,w.deep,w.sign)
  blockwork(side.t.s,side.w,foot,screen)
}

function endWalls(p:Pair,w:Wing,detail:boolean,text?:Inscriptions){
  const m=middle(w),open=[w.north,w.north+arcadeDepth,foot-.1,soffit] as const
  const court=end(p,w.end,w.north,w.deep,w.sign>0?-1:1)
  const door=court.cut(m-doorHalf,m+doorHalf,highFloor,doorHead)
  blockwork(court.t.s,court.w,foot,screen,[court.cut(...open),door])
  entrance(court.t,door,detail)
  if(text){
    const x=door.b+.34
    court.t.s.box(x,highFloor+1.58,.012,.3,.3,.024,'#3f4a55')
    text.put(court.t.s.at(x,highFloor+1.6,.028),court.t.s.grid.angle,'304',.2,.1,'#f2efe6')
  }
  const far=end(p,w.far,w.north,w.south,w.sign)
  const cuts=[far.cut(...open)]
  // The outside stair climbs to the middle corridor of the west wing.
  if(w.id==='west'){
    const q=far.cut(m-doorHalf,m+doorHalf,highFloor,doorHead)
    cuts.push(q)
    entrance(far.t,q,detail)
  }
  blockwork(far.t.s,far.w,foot,parapet,cuts)
}

// Corridor behind each upper door, closed after a few metres.
function entrance(t:Pair,q:Cut,detail:boolean){
  reveal(t.s,q,0,-.2,shade(block,.92),PLINTH_BLOCK,true)
  doorway(t,q,-.15,detail)
  if(!t.film)return
  const c=(q.a+q.b)/2,hall:Cut={a:c-1.08,b:c+1.08,y:highFloor,top:14}
  reveal(t.s,hall,-.22,-7.2,plaster,SANDED,true)
  t.s.face(hall.a,hall.b,hall.y,hall.top,-7.2,shade(plaster,.9),SANDED)
  for(let v=-1.4;v>-7;v-=2.4)t.s.box(c,13.985,v,.3,.02,1.2,'#fff3da',LIGHT)
}

// The lower storey on the north side stands behind a row of block piers.
// Ground returns continue at least 1.2 m under the upper wall. The full
// depth and the wall behind it are inferred.
function arcade(p:Pair,w:Wing,detail:boolean){
  const [lo,hi]=span([w.end,w.far]),back=w.north+arcadeDepth,{s}=p
  s.lid(lo,hi,w.north-.03,back,lowFloor,concrete,EXPOSED)
  north(p,hi,w.north-.03).s.face(0,hi-lo,foot-.1,lowFloor,0,concrete,EXPOSED)
  ceiling(s,lo,hi,w.north,back,soffit,'#cfc6b6',EXPOSED)
  for(const a of piers(w))s.box(a,(foot+soffit)/2,w.north+pierDepth/2,pierWidth,soffit-foot,pierDepth,block,PLINTH_BLOCK)
  const t=north(p,hi,back),half=pitch/2-pierWidth/2
  const rooms=openings(w,x=>hi-x,sillLow,headLow,w.doors)
  const gates=w.doors.map(i=>{
    const c=hi-bay(w,i)
    return {a:c-doorHalf,b:c+doorHalf,y:lowFloor,top:lowFloor+2.5}
  })
  blockwork(t.s,hi-lo,foot,soffit,[...rooms.map(o=>around(o.q)),...gates],true)
  for(const {q,i} of rooms)window3(t,q,detail,{floor:lowFloor,ceil:10.2,depth:3.9,seed:i+5})
  for(const q of gates){
    reveal(t.s,q,0,-.24,shade(block,.9))
    if(p.film)t.s.face(q.a,q.b,q.y,q.top,-.23,'#8c7b69',SANDED)
    else t.s.face(q.a,q.b,q.y,q.top,-.23,'#6f6a62',SANDED)
  }
  // At six bays the wall comes forward to the piers and carries a small
  // hood. Its projecting edge reflects the laser at 9.3 to 9.6 m.
  for(const i of w.doors){
    const c=bay(w,i),f=north(p,c+half,w.north+.2)
    const q:Cut={a:half-doorHalf,b:half+doorHalf,y:lowFloor,top:9.3}
    blockwork(f.s,2*half,foot,soffit,[q],true)
    reveal(f.s,q,0,-.14,shade(block,.92))
    doorway(f,q,-.1,detail)
    hood(f.s,0,2*half,9.46,0,.53,detail)
    for(const k of [-1,1] as const){
      const e=end(p,c+k*half,w.north+.2,back,k)
      blockwork(e.t.s,e.w,foot,soffit,[],true)
    }
    if(!p.film)continue
    reveal(f.s,{a:.03,b:2*half-.03,y:lowFloor+.004,top:soffit-.03},-.16,-arcadeDepth+.2,plaster,SANDED,true)
    f.s.box(half,soffit-.05,-1.1,1.2,.02,.3,'#fff3da',LIGHT)
  }
  if(!detail)return
  // Flush lamps between the piers, one per open bay.
  for(let i=0;i<w.bays;i++)if(!w.doors.includes(i))
    s.box(bay(w,i),soffit-.012,w.north+1.3,.3,.024,.3,'#fff0cf',LIGHT)
}

export function wingWalls(p:Pair,w:Wing,detail:boolean,text?:Inscriptions){
  longWalls(p,w,detail)
  endWalls(p,w,detail,text)
  arcade(p,w,detail)
}
