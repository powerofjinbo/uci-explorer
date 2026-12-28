import type {Section} from './construction'
import {ALUMINUM,LIGHT,SANDED} from './mesh'
import {annex,exitStair as exit,four,gallery,garden,gardenStair,plaza,sidePath,sideStair,southStair,terrace,
  three,tower,two} from './contemporaryPlan'
import {concrete,cream,Elevation,guard,leaves,pierce,plaster,steps,type Hole} from './contemporaryWall'

const footing=garden-.5

// The upper terrace carries the entrance level to the garden stair. The
// lower storey beneath it is an open recess with one door at the back.
export const lowerDoor:Hole={a:-16.75,b:-15.45,y:garden,top:garden+2.2}
function upperTerrace(s:Section,detail:boolean){
  const {u,end,v,under:low,wall}=terrace,back=tower.d
  s.block(u,end,low,plaza,back,v,concrete,SANDED)
  s.block(u,u+.3,footing,low,back,v-.02,plaster,SANDED)
  s.block(wall,end,footing,low,back,v-.02,plaster,SANDED)
  const inner=new Elevation(s,'garden',back+.02)
  pierce(inner,u+.3,wall,footing,low,[lowerDoor],plaster,SANDED)
  leaves(inner,lowerDoor,.015,1,'#8b8f8c',detail,plaster,SANDED)
  s.lid(u+.3,wall,back+.02,v,garden,concrete,SANDED)
  guard(s,[u+.1,v-.1],[end,v-.1],plaza,detail)
  guard(s,[u+.1,back+.1],[u+.1,v-.1],plaza,detail)
  if(detail)for(const q of [-20,-17.4,-14.8])s.box(q,low-.012,11.6,.17,.02,.17,'#fff2d4',LIGHT)
}

// Saw-tooth treads stay exposed above the solid outer face.
function gardenRun(s:Section,detail:boolean){
  const {v,d,run:[a,b,c,e],levels:[lo,mid,hi]}=gardenStair
  steps(s,{axis:'u',from:a,to:b,lo,hi:mid,a:v,b:d},footing)
  s.block(c,b,footing,mid,v,d,concrete,SANDED)
  steps(s,{axis:'u',from:c,to:e,lo:mid,hi,a:v,b:d},footing)
  for(const q of [v+.12,d-.09]){
    guard(s,[a,q],[b,q],lo+.02,detail,mid,.95)
    guard(s,[b,q],[c,q],mid,detail,mid,.95,false)
    guard(s,[c,q],[e,q],mid,detail,hi,.95,false)
  }
}

// Open steps climb from the lower garden to the walk by 725. The sloping
// stringers leave a clear triangle beneath them.
function sideRun(s:Section,detail:boolean){
  const {v,d,run:[a,b],levels:[lo,hi]}=sideStair,end=annex.end+.4
  s.block(a-.06,a+.3,footing,lo+.05,v,d,concrete,SANDED)
  steps(s,{axis:'u',from:a,to:b,lo,hi,a:v,b:d})
  s.block(b,end,footing,hi,v,d,concrete,SANDED)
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
  for(const [a,b] of [[end-.12,v+.12],[end-.12,floor]])s.block(a-.08,a+.08,plaza,four-.03,b-.08,b+.08,'#8f959a',ALUMINUM)}

export function contemporaryStairs(s:Section,detail:boolean){
  upperTerrace(s,detail)
  gardenRun(s,detail)
  sideRun(s,detail)
  southRun(s,detail)
  exitRun(s,detail)
  if(detail)for(let q=gallery.u+.8;q< -6;q+=2.4384)
    s.box(q,two-gallery.deep-.012,11.4,.17,.02,.17,'#fff2d4',LIGHT)
}
