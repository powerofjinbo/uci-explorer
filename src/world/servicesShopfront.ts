import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,SANDED,WOOD,type Batch} from './mesh'
import {upperGrade as y} from './servicesPlan'
import {black,cream,frame,offwhite,plaster,silver,stone,tint,trim} from './servicesFabric'

const lintel=4.072,rail=3.058

function room(t:Section,x:number,u:number){
  const mid=(x+u)/2,w=u-x
  t.block(x-.112,u+.122,y-.146,y,-3.15,.052,'#a48f73',WOOD)
  t.block(x,u,y,lintel,-3.324,-3.112,'#cbc0af',SANDED)
  t.box(mid,lintel-.035,-1.643,w,.067,3.125,offwhite)
  for(const a of [x,u]){
    t.box(a,(y+lintel)/2,-1.724,.121,lintel-y,3.187,'#9c9386')
    t.box(mid+(a-mid)*.599,lintel-.087,-1.631,1.246,.064,.331,'#e7dbbd',LIGHT)
  }
  t.box(mid,y+.008,-.717,w*.66,.015,1.437,'#524947')
  t.box(mid-.718,y+1.189,-3.038,1.341,2.376,.24,'#805c45',WOOD)
  t.ribbon(mid-1.21,mid-.241,y+.719,y+2.149,-2.912,1,'#534c47',trim,.048)
  t.box(u-1.363,y+.531,-2.03,2.126,1.062,.703,'#7a614c',WOOD)
  t.box(u-1.357,y+1.077,-2.031,2.179,.04,.723,'#d9cfbf')
  t.box(u-1.387,y+1.364,-2.094,.636,.461,.079,frame)
  t.box(u-1.387,y+1.112,-2.094,.231,.149,.086,trim)
}

function glazing(t:Section,w:number,panes:number,doors:number,detail:boolean,film?:Batch){
  const a=w/panes
  if(film)room(t,0,w)
  const f=film?new Section(film,t.grid):t
  f.face(0,w,y,rail,-.091,tint,GLASS,panes)
  f.face(0,w,rail,lintel,-.092,tint,GLASS,panes)
  for(let i=0;i<=panes;i++){
    const x=a*i
    t.box(x,(lintel+y)/2,-.04,.077,lintel-y,.138,frame,ALUMINUM)
    if(i<panes&&i>=doors&&i<doors+2){
      t.box(x+a/2,y+.114,.029,a,.229,.106,trim,ALUMINUM)
      t.box(x+a/2,y+1.022,.015,a,.097,.129,trim,ALUMINUM)
      if(detail){
        const u=x+a*(i===doors?.897:.103)
        t.pipe([u,y+.867,.157],[u,y+1.253,.157],.022,silver)
        for(const h of [y+.86,y+1.256])t.pipe([u,h,.035],[u,h,.157],.021,silver)
        t.box(x+a/2,rail-.108,.038,a,.157,.085,frame,ALUMINUM)
      }
    }
  }
  for(const h of [y+.034,rail,lintel-.06])
    t.box(w/2,h,-.037,w+.081,.099,.156,frame,ALUMINUM)
}

function notice(t:Section,u:number,text?:Inscriptions){
  const v=-.298
  text?.put(t.at(u,2.914,v),t.grid.angle,'STUDENT SERVICES I',3.064,.211,black)
  t.box(u,2.08,v,2.771,1.274,.098,silver,ALUMINUM)
  t.box(u,2.08,v+.06,2.703,1.2,.034,'#716b60')
  for(const k of [-1,0,1]){
    const x=u+.881*k
    t.box(x,2.08,v+.082,.839,1.16,.014,k===1?'#c5b786':cream)
    if(text){
      for(let j=0;j<4;j++){
        t.box(x,2.408-j*.22,v+.097,.704,.158,.012,j===0?'#647483':'#d6d0c5')
        t.box(x,2.435-j*.22,v+.105,.61,.014,.006,'#757269')
        t.box(x-.126,2.389-j*.22,v+.105,.352,.013,.006,'#88847c')
      }
    }
  }
  for(const x of [-1.365,-.442,.442,1.365])t.box(u+x,2.076,v+.092,.036,1.192,.061,trim)
}

// Seen across the service drive: a narrow light pier divides the
// Counseling Center doors from the wider bank of windows. The career
// entrance faces the adjoining court, under the same concrete bays.
export function storefront(t:Section,end:number,career:boolean,text?:Inscriptions,film?:Batch){
  const x=career?8.12:3.683
  const u=career?17.431:10.921
  t.block(-.21,x,y-.527,lintel,-.862,-.339,stone,SANDED)
  t.block(u,end+.21,y-.527,lintel,-.862,-.339,stone,SANDED)
  const m=career?x+2.382:x+1.656
  glazing(t.turn(x,-.486),m-x,2,0,!!text,film)
  t.block(m,m+.218,y-.552,lintel,-.638,-.152,bonePaint,SANDED)
  glazing(t.turn(m+.218,-.487),u-m-.218,career?6:5,career?1:3,!!text,film)
  t.block(x,u,y-.386,y,-.966,.144,plaster,SANDED)
  notice(t,x-1.979,text)
  if(career){
    text?.put(t.at(12.271,3.521,-.336),t.grid.angle,'UCI',.747,.382,cream)
    text?.put(t.at(14.718,3.515,-.331),t.grid.angle,'DIVISION OF CAREER PATHWAYS',3.855,.201,cream)
  }else{
    text?.put(t.at(m+2.515,2.817,-.345),t.grid.angle,'COUNSELING CENTER',3.865,.285,cream)
  }
}
const bonePaint='#efe3cf'
