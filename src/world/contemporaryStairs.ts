import type {Section} from './construction'
import {ALUMINUM,LIGHT,SANDED} from './mesh'
import {annex,exitStair as exit,four,gallery,garden,gardenStair,plaza,sidePath,sideStair,southStair,terrace,
  three,tower,two} from './contemporaryPlan'
import {concrete,cream,Elevation,guard,leaves,plaster,steps,type Hole} from './contemporaryWall'

const footing=garden-.5

// The upper terrace carries the entrance level to the garden stair. A low
// store opens beneath it on the garden side.
function upperTerrace(s:Section,detail:boolean){
  const {u,end,v,under:low}=terrace,back=tower.d
  s.block(u,end,low,plaza,back,v,concrete,SANDED)
  const front=new Elevation(s,'garden',v-.35),store:Hole={a:-17.9,b:-16.1,y:garden,top:garden+2.15}
  front.face(u,store.a,footing,low,plaster,SANDED)
  front.face(store.a,store.b,store.top,low,plaster,SANDED)
  front.face(store.a,store.b,footing,garden,plaster,SANDED)
  front.face(store.b,end,footing,low,plaster,SANDED)
  leaves(front,store,.12,2,'#8b8f8c',detail)
  new Elevation(s,'entry',u).face(back,v,footing,low,plaster,SANDED)
  new Elevation(s,'south',end).face(back,gardenStair.v,footing,low,plaster,SANDED)
  guard(s,[u+.1,v-.1],[end,v-.1],plaza,detail)
  guard(s,[end-.05,back+.1],[end-.05,gardenStair.v],plaza,detail)
}

function gardenRun(s:Section,detail:boolean){
  const {v,d,run:[a,b,c,e],levels:[lo,mid,hi]}=gardenStair,wall=.18
  steps(s,{axis:'u',from:a,to:b,lo,hi:mid,a:v+.02,b:d-wall},footing)
  s.block(c,b,footing,mid,v+.02,d-wall,concrete,SANDED)
  steps(s,{axis:'u',from:c,to:e,lo:mid,hi,a:v+.02,b:d-wall},footing)
  // The outer parapet follows the pitch and is plastered on both faces.
  const p=s.at,g=s.g,top:[number,number][]=[[e,hi+.12],[c,mid+.12],[b,mid+.12],[a,lo+.12]]
  for(let i=1;i<top.length;i++){
    const [l,yl]=top[i-1],[r,yr]=top[i]
    g.quad(p(r,footing,d),p(r,yr,d),p(l,yl,d),p(l,footing,d),plaster,SANDED)
    g.quad(p(l,footing,d-wall),p(l,yl,d-wall),p(r,yr,d-wall),p(r,footing,d-wall),plaster,SANDED)
    g.quad(p(l,yl,d-wall),p(l,yl,d),p(r,yr,d),p(r,yr,d-wall),plaster,SANDED)
  }
  new Elevation(s,'south',a).face(d-wall,d,footing,lo+.12,plaster,SANDED)
  for(const q of [v+.07,d-wall-.07]){
    guard(s,[a,q],[b,q],lo+.02,detail,mid,.98)
    guard(s,[b,q],[c,q],mid,detail,mid,.98,false)
    guard(s,[c,q],[e,q],mid,detail,hi,.98,false)
  }
}

// Broad concrete steps climb from the lower garden to the walk by 725.
function sideRun(s:Section,detail:boolean){
  const {v,d,run:[a,b],levels:[lo,hi]}=sideStair
  steps(s,{axis:'u',from:a,to:b,lo,hi,a:v,b:d},footing)
  s.block(b,annex.end+.4,footing,hi,v,d,concrete,SANDED)
  s.block(a,annex.end+.4,footing,lo+.12,d,d+.2,plaster,SANDED)
  const p=s.at,g=s.g,end=annex.end+.4
  for(const [q,out] of [[d,-1],[d+.2,1]]){
    const m=[p(a,lo+.12,q),p(a,lo+.12,q),p(b,hi+.12,q),p(b,lo+.12,q)] as const
    if(out>0)g.tri(m[3],m[2],m[0],plaster,SANDED)
    else g.tri(m[0],m[2],m[3],plaster,SANDED)
  }
  g.quad(p(a,lo+.12,d),p(a,lo+.12,d+.2),p(b,hi+.12,d+.2),p(b,hi+.12,d),plaster,SANDED)
  s.block(b,end,lo+.12,hi+.12,d,d+.2,plaster,SANDED)
  for(const q of [v+.09,d-.09]){
    guard(s,[a,q],[b,q],lo+.02,detail,hi,.98)
    guard(s,[b,q],[end,q],hi,detail,hi,.98,false)
  }
}

// An open steel and concrete stair reaches the second-floor deck.
function southRun(s:Section,detail:boolean){
  const {u,end,run:[a,b,c,e],levels:[lo,mid,hi]}=southStair
  steps(s,{axis:'v',from:a,to:b,lo,hi:mid,a:u+.03,b:end-.03})
  s.block(u,end,mid-.22,mid,b,c,concrete,SANDED)
  steps(s,{axis:'v',from:c,to:e,lo:mid,hi,a:u+.03,b:end-.03})
  for(const q of [u+.07,end-.07]){
    guard(s,[q,a],[q,b],lo+.02,detail,mid,.98)
    guard(s,[q,b],[q,c],mid,detail,mid,.98,false)
    guard(s,[q,c],[q,e],mid,detail,hi,.98,false)
  }
  for(const v of [b+.15,c-.15])s.box((u+end)/2,(sidePath-.7+mid-.22)/2,v,.2,mid-.22-sidePath+.7,.2,cream,SANDED)
}

// The enclosed corner by 722 stays open to the air between brick walls.
function exitRun(s:Section,detail:boolean){
  const {u,end,mid,v,landing,floor,back,landings}=exit
  const floors=[plaza,two,three,four]
  s.block(u,end,sidePath-.7,plaza,v,back,concrete,SANDED)
  for(const [i,y] of floors.entries()){
    if(i)s.block(u,end,y-.24,y,floor,back,concrete,SANDED)
    if(i===3)break
    const half=landings[i],next=floors[i+1]
    s.block(u,end,half-.22,half,v,landing,concrete,SANDED)
    steps(s,{axis:'v',from:floor,to:landing,lo:y,hi:half,a:mid+.05,b:end-.02})
    steps(s,{axis:'v',from:landing,to:floor,lo:half,hi:next,a:u+.02,b:mid})
    for(const q of [mid+.1,end-.08])guard(s,[q,floor],[q,landing],y+.02,detail,half,.98)
    guard(s,[mid-.05,landing],[mid-.05,floor],half,detail,next,.98)
    guard(s,[u+.05,v+.08],[end-.08,v+.08],half,detail)
    guard(s,[end-.08,v+.08],[end-.08,landing],half,detail,half,1.07,false)
    guard(s,[end-.08,floor],[end-.08,back],next,detail)
    if(detail)s.box((u+end)/2,next-.252,(floor+back)/2,.6,.02,.16,'#fff3d8',LIGHT)
  }
  guard(s,[u+.05,floor+.06],[mid,floor+.06],four,detail)
  for(const [a,b] of [[end-.12,v+.12],[end-.12,floor]])s.box(a,(plaza+four)/2,b,.16,four-plaza,.16,'#8f959a',ALUMINUM)}

export function contemporaryStairs(s:Section,detail:boolean){
  upperTerrace(s,detail)
  gardenRun(s,detail)
  sideRun(s,detail)
  southRun(s,detail)
  exitRun(s,detail)
  if(detail)for(let q=gallery.u+.8;q< -6;q+=2.4384)
    s.box(q,two-gallery.deep-.012,11.4,.17,.02,.17,'#fff2d4',LIGHT)
}
