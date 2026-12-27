import type {Section} from './construction'
import {ALUMINUM,LIGHT,MEMBRANE,PLINTH_BLOCK,SANDED,shade} from './mesh'
import {floors,ledge,lowGrade,sills,stair,wing} from './naturalOnePlan'
import {buff,cast,green,guard,leaves,lines,reveals,seam,stack,stone} from './naturalOneWall'

const foot=lowGrade-.7,t=.34
const length=wing.e-stair.w,rear=wing.n,front=stair.n+t
// Openings through the screen, measured from its north-east corner.
export const openings:[number,number][]=[[1.65,3.7],[4.9,6.95]]
export const heights:[number,number][]=[[8.6,10.8],[12.4,15.3],[16.95,19.95]]
// Upper floors open to the west and half landings lie to the east.
export const halfway=[8.34,12.89,17.46]
const turnW=41.1,turnE=45.9,short=43.5,split=(front+rear)/2

function slab(s:Section,a:number,b:number,v:number,f:number,y:number){
  s.block(a,b,y-.32,y,v,f,'#b3a88f',SANDED)
}

// Closed concrete flight. Rows of risers climb along +u or -u.
function flight(s:Section,u:number,end:number,v:number,f:number,y:number,top:number,n:number,detail:boolean){
  const p=s.at,g=s.g,d=(end-u)/(n-1),h=(top-y)/n,c='#aea48f'
  const up=d>0
  if(detail)for(let i=0;i<n;i++){
    const x=u+d*i,lo=y+h*i,hi=lo+h
    const riser=[p(x,lo,v),p(x,hi,v),p(x,hi,f),p(x,lo,f)]
    if(up)riser.reverse()
    g.quad(riser[0],riser[1],riser[2],riser[3],shade(c,.9),SANDED,f-v,h)
    if(i<n-1)s.lid(Math.min(x,x+d),Math.max(x,x+d),v,f,hi,c,SANDED)
  }else{
    const q=[p(u,y+h,v),p(u,y+h,f),p(end,top,f),p(end,top,v)]
    if(!up)q.reverse()
    g.quad(q[0],q[1],q[2],q[3],c,SANDED)
  }
  const e=.32,q=[p(end,top-e,v),p(end,top-e,f),p(u,y-e,f),p(u,y-e,v)]
  if(!up)q.reverse()
  g.quad(q[0],q[1],q[2],q[3],shade(c,.8),SANDED)
  for(const k of [v,f]){
    const w=[p(u,y-e,k),p(u,y+h,k),p(end,top,k),p(end,top-e,k)]
    if(up===(k===f))w.reverse()
    g.quad(w[0],w[1],w[2],w[3],shade(c,.88),SANDED)
  }
}

function screen(s:Section,detail:boolean){
  const n=s.turn(wing.e,stair.n,Math.PI),top=stair.coping
  // Both faces of the freestanding wall show through its openings.
  const face=(q:Section,inside:boolean)=>{
    let edge=0
    const open=inside?openings.map(([a,b]):[number,number]=>[length-b,length-a]).reverse():openings
    for(const [a,b] of open){
      stack(q,edge,a,foot,top,0,inside?.84:1)
      let y=foot
      for(const [lo,hi] of heights){
        stack(q,a,b,y,lo,0,inside?.84:1)
        if(!inside){
          const base=lo<ledge
          reveals(q,a,b,lo,hi,t,base?stone:buff,base?PLINTH_BLOCK:SANDED)
          q.box((a+b)/2,lo-.07,-.08,b-a+.3,.16,.62,cast,SANDED)
        }
        y=hi
      }
      stack(q,a,b,y,top,0,inside?.84:1)
      edge=b
    }
    stack(q,edge,length,foot,top,0,inside?.84:1)
  }
  face(n,false)
  face(s.turn(stair.w,front),true)
  s.turn(wing.e,front,-Math.PI/2).face(0,t,foot,top,0,buff,SANDED,t,15)
  n.box(length/2,top+.03,-t/2,length+.2,.2,t+.22,cast,SANDED)
  n.box(length/2,(ledge+sills[1])/2,-.02,length+.24,sills[1]-ledge,.44,cast,SANDED)
  // Square piers between coping and roof stand over the jambs.
  for(const u of [...openings.flat(),8.35])n.box(u,(top+stair.roof)/2,-t/2,.24,stair.roof-top-.2,.24,'#c4ab80',SANDED)
  if(!detail)return
  const joint=(a:number,b:number,y:number)=>n.face(a,b,y-.011,y+.011,.004,seam)
  for(const y of lines)if(y<top){
    let edge=0
    for(const [a,b] of openings){
      joint(edge,a,y)
      if(!heights.some(([lo,hi])=>y>lo-.16&&y<hi))joint(a,b,y)
      edge=b
    }
    joint(edge,length,y)
  }
  for(const u of openings.flat())for(const [lo,hi] of [[12.35,12.4],[15.3,16.95],[19.95,top]])
    n.face(u-.008,u+.008,lo,hi,.004,seam)
  // Two rails cross each opening behind the wall.
  for(const [lo] of heights)for(const [a,b] of openings)for(const y of [.42,.78])
    n.pipe([a,lo+y,-t+.06],[b,lo+y,-t+.06],.024,green,5)
}

function landings(s:Section,detail:boolean){
  const levels=floors.slice(1)
  slab(s,stair.w+t,wing.e,front,rear,floors[0]+.02)
  let y=floors[0]+.02
  for(const [i,mid] of halfway.entries()){
    const top=levels[i]
    slab(s,stair.w+t,turnW,front,rear,top)
    slab(s,short,wing.e,split,rear,mid)
    slab(s,turnE,wing.e,front,split,mid)
    flight(s,turnW,short,split+.05,rear,y,mid,9,detail)
    flight(s,turnE,turnW,front+.02,split-.05,mid,top,18,detail)
    // Guards on the open east side and beside the stair well.
    guard(s,[wing.e-.08,mid,rear-.05],[wing.e-.08,mid,front+.05],3,detail)
    guard(s,[turnE,mid+.17,split-.02],[turnW,top,split-.02],detail?6:1,detail)
    guard(s,[turnW,y+.17,split+.1],[short,mid,split+.1],3,detail)
    y=top
  }
  guard(s,[turnW,y,front+.06],[turnW,y,rear-.05],3,detail)
  // One service door on each upper floor.
  const back=s.turn(wing.e,rear,Math.PI)
  for(const h of levels)leaves(back,length-2.1,length-1.05,h+.01,.02,detail)
  if(!detail)return
  for(const h of [...halfway,...levels])back.box(h>20?length-3:2.6,h+2.35,.1,.24,.16,.16,'#fff2d6',LIGHT)
}

export function openStair(s:Section,detail:boolean){
  const depth=rear-stair.n
  // The west wall is solid and continues the stone base.
  const q=s.turn(stair.w,stair.n,Math.PI/2)
  stack(q,0,depth,foot,stair.coping)
  stack(s.turn(stair.w+t,rear,-Math.PI/2),0,depth-t,foot,stair.coping,0,.84)
  q.box(depth/2,stair.coping+.03,-t/2,depth+.1,.2,t+.22,cast,SANDED)
  screen(s,detail)
  landings(s,detail)
  // Thin flat roof with a red deck. It projects past the screen.
  const {eave,lip,roof}=stair,end=wing.e+.1
  s.block(eave,end,roof-.3,roof,lip,rear+.004,'#c8ad80',SANDED)
  s.lid(eave+.06,end-.06,lip+.06,rear,roof+.012,'#b98d86',MEMBRANE)
  s.block(41,47,roof,roof+.42,-33.6,-32.6,'#b59a70',SANDED)
  if(detail)s.box(44,roof+.43,-33.1,5.8,.04,.8,'#8f8068',ALUMINUM)
}
