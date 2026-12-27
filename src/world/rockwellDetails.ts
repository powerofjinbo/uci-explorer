import type {Section} from './construction'
import {ALUMINUM,LIGHT,SANDED,STUDY_GLASS} from './mesh'
import {channelLetters} from './studentLetters'
import {doorSet,doorWidth} from './rockwellPlan'

export const stucco='#e6dfd1',reveal='#d7cdbc',soffit='#bdb4a3',joint='#918777'
export const zinc='#95a2a4',seam='#6c797d',chalk='#eae7da',ink='#433a3c'
export const stencil=['#342d30','#433335','#5c4d4a'] as const

// Follow the real depth of the reveal rather than applying a through
// wall material. The floor of a corridor opening is continuous behind it.
export function rebate(s:Section,u:number,end:number,y:number,hi:number,depth:number,wall=reveal){
  const p=s.at
  s.g.quad(p(u,y,0),p(u,y,-depth),p(u,hi,-depth),p(u,hi,0),wall,SANDED)
  s.g.quad(p(end,y,-depth),p(end,y,0),p(end,hi,0),p(end,hi,-depth),wall,SANDED)
  s.g.quad(p(u,hi,-depth),p(end,hi,-depth),p(end,hi,0),p(u,hi,0),soffit,SANDED)
  s.lid(u,end,-depth,0,y,'#aba39a',SANDED)
}
export function officeWindow(s:Section,u:number,y:number,h:number,w:number,lights:boolean,detail:boolean){
  const l=u-w*.5,r=u+w*.5,top=y+h,d=.148
  rebate(s,l,r,y,top,d,'#c7beac')
  s.face(l,r,y,top,-d,'#374957',STUDY_GLASS,lights?2:1,lights?3:1)
  if(!detail)return
  const z=-d+.036
  for(const x of [l+.024,r-.024])s.face(x-.024,x+.024,y,top,z,'#665e55',ALUMINUM)
  for(const t of [y+.026,top-.026])s.face(l,r,t-.026,t+.026,z,'#796f61',ALUMINUM)
  s.block(l-.01,r+.01,y-.04,y+.012,-d,.022,'#a6a495',ALUMINUM)
  if(lights){
    s.box(u,y+h*.5,z+.016,.036,h,.061,'#beb6a2',ALUMINUM)
    for(const t of [1/3,2/3])s.box(u,y+t*h,z,w,.041,.063,'#a5a899',ALUMINUM)
  }
}

export function recDoor(s:Section,x:number,y:number,detail:boolean){
  const l=x-.5*doorWidth,r=x+.5*doorWidth
  rebate(s,l,r,y,y+2.211,doorSet)
  s.face(l,r,y,y+2.211,-doorSet,'#d1ccbf',ALUMINUM)
  const z=-doorSet+.016
  for(const u of [l+.023,r-.023])s.face(u-.023,u+.023,y,y+2.211,z,'#8c877c',ALUMINUM)
  s.face(l,r,y+2.151,y+2.211,z,'#92897d',ALUMINUM)
  if(!detail)return
  s.face(l+.047,r-.047,y,y+.222,z,'#b9b9ad',ALUMINUM)
  s.box(l+.159,y+.968,z+.061,.174,.033,.032,'#625f58',ALUMINUM)
  s.box(l+.094,y+.968,z+.026,.041,.185,.066,'#837e76',ALUMINUM)
  s.box(x,y+2.014,z+.021,.097,.057,.035,ink,ALUMINUM)
  s.face(x-.213,x+.213,y+1.434,y+1.553,z+.004,'#7d4a44',ALUMINUM)
  s.face(x-.146,x+.146,y+1.471,y+1.513,z+.009,'#d4cec1')
  s.box(l-.177,y+1.412,.013,.184,.201,.025,ink,ALUMINUM)
}

export function recLetters(s:Section,x:number,y:number,factor:number){
  const t=s.turn(x)
  for(const [title,w,h,dy] of [['ROCKWELL',1.37,.174,.473],['ENGINEERING',1.672,.174,.234],['CENTER',.965,.177,0]] as const)
    channelLetters(t,title,w*factor,y+dy*factor,h*factor,.007,...stencil,.026,0,false,19)
}
export function sconce(s:Section,x:number,y:number){
  s.box(x,y,.036,.096,.102,.072,ink,ALUMINUM)
  s.box(x,y+.014,.142,.047,.064,.192,'#665d4e',ALUMINUM)
  s.box(x,y+.028,.246,.172,.087,.127,'#5f5d56',ALUMINUM)
  s.box(x,y+.077,.245,.158,.015,.108,'#f8edd6',LIGHT)
}
