import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,SANDED,WOOD,type Batch} from './mesh'
import {upperGrade as y} from './servicesPlan'
import {black,cream,frame,lens,offwhite,plaster,silver,stone,tint,trim} from './servicesFabric'

const lintel=4.072,rail=3.058
// Metres from the square corner of the office band. Two paired entrances
// flank a much wider display window, all under the same concrete soffit.
export const careerLights=[7.252,9.111,9.511,14.525,14.893,16.676] as const

function room(t:Section,x:number,u:number){
  const mid=(x+u)/2,w=u-x
  t.block(x-.112,u+.122,y-.146,y,-3.15,.052,'#a48f73',WOOD)
  t.block(x,u,y,lintel,-3.324,-3.112,'#cbc0af',SANDED)
  t.box(mid,lintel-.035,-1.643,w,.067,3.125,offwhite)
  for(const a of [x,u]){
    t.box(a,(y+lintel)/2,-1.724,.121,lintel-y,3.187,'#9c9386')
    lens(t,mid+(a-mid)*.599,lintel-.087,-1.631,1.246,.064,.331,'#e7dbbd')
  }
  t.box(mid,y+.008,-.717,w*.66,.015,1.437,'#524947')
  if(w<3){
    // The next door is only visible as a dark return beyond the glass pair.
    t.box(mid,y+1.211,-3.029,w-.168,2.423,.18,'#4e4339',WOOD)
    t.ribbon(mid-w*.36,mid+w*.36,y+.443,y+2.242,-2.932,2,'#34383b',trim,.045)
    return
  }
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
      t.box(x+a/2,y+.013,0,a,.026,.32,silver,ALUMINUM)
      t.box(x+a/2,y+.114,.029,a,.229,.106,trim,ALUMINUM)
      t.box(x+a/2,y+1.022,.015,a,.097,.129,trim,ALUMINUM)
      if(detail){
        const u=x+a*(i===doors?.897:.103)
        t.pipe([u,y+.867,.157],[u,y+1.253,.157],.022,silver)
        for(const h of [y+.86,y+1.256])t.pipe([u,h,.035],[u,h,.157],.021,silver)
        t.box(x+a/2,rail-.108,.038,a,.157,.085,frame,ALUMINUM)
        t.box(x+a/2,rail-.187,.033,.291,.065,.086,trim,ALUMINUM)
        t.box(x+a*.5,y+1.043,.081,.091,.018,.018,silver,ALUMINUM)
        const edge=i===doors?x+.016:x+a-.016
        for(const h of [y+.298,y+1.193,rail-.358])
          t.box(edge,h,.04,.017,.155,.035,silver,ALUMINUM)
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

// The display window has a waist rail behind the seats. Keep the head
// clear for the two-line vinyl mark visible above the umbrellas.
function careerWindow(t:Section,w:number,detail:boolean,film?:Batch){
  if(film)room(t,0,w)
  const f=film?new Section(film,t.grid):t
  f.face(0,w,y,lintel,-.091,'#2c373e',GLASS,4)
  for(let i=0;i<=4;i++){
    const x=w*i/4
    t.box(x,(lintel+y)/2,-.044,.062,lintel-y,.132,frame,ALUMINUM)
    if(detail)t.box(x,(lintel+y)/2,.026,.021,lintel-y,.013,trim,ALUMINUM)
  }
  for(const h of [y+.038,1.437,lintel-.063])
    t.box(w/2,h,-.027,w+.087,.066,.121,frame,ALUMINUM)
  if(!film)return
  for(let i=0;i<4;i++){
    const x=w*(i+.5)/4
    t.box(x,y+.316,-.86,1.194,.564,.714,'#543b30')
    t.box(x,y+.605,-.86,1.182,.122,.721,'#9c392b')
    t.box(x,y+.863,-1.158,1.193,.441,.126,'#883129')
  }
}

function careerFront(t:Section,end:number,text?:Inscriptions,film?:Batch){
  const [a,b,c,d,e,f]=careerLights
  t.block(-.21,a,y-.527,lintel,-.862,-.339,stone,SANDED)
  t.block(f,end+.21,y-.527,lintel,-.862,-.339,stone,SANDED)
  for(const [x,u] of [[b,c],[d,e]])
    t.block(x,u,y-.552,lintel,-.713,-.309,bonePaint,SANDED)
  for(const [x,u] of [[a,b],[e,f]])glazing(t.turn(x,-.486),u-x,2,0,!!text,film)
  careerWindow(t.turn(c,-.487),d-c,!!text,film)
  t.block(a,f,y-.386,y,-.966,.144,plaster,SANDED)
  notice(t,a-1.96,text)
  if(!text)return
  text.put(t.at(11.587,3.214,-.421),t.grid.angle,'UCI',.593,.419,cream)
  t.box(11.956,3.202,-.412,.012,.321,.008,cream,ALUMINUM)
  text.put(t.at(12.423,3.273,-.421),t.grid.angle,'Division of',.792,.174,cream)
  text.put(t.at(12.567,3.128,-.421),t.grid.angle,'Career Pathways',1.088,.167,cream)
  const door=(e+f)/2
  t.box(door,2.851,-.389,1.576,.258,.018,'#dbd6c5')
  text.put(t.at(door-.56,2.854,-.377),t.grid.angle,'UCI',.351,.217,black)
  text.put(t.at(door+.196,2.847,-.377),t.grid.angle,'DIVISION OF CAREER PATHWAYS',1.075,.103,black)
  t.box(door+.426,1.932,-.563,.101,.109,.013,'#c39231')
  text.put(t.at(door-.403,1.973,-.548),t.grid.angle,'UCI',.237,.102,cream)
  for(const x of [a+.398,e+.392]){
    t.box(x,3.914,-.141,.326,.056,.178,trim,ALUMINUM)
    lens(t,x,3.877,-.141,.265,.031,.143,'#efdfbf')
    t.box(x,4,-.141,.07,.134,.063,trim,ALUMINUM)
  }
}

// The angled Counseling Center face has a noticeboard, then a narrow
// pier separating the first pair of doors from five full-height lights.
export function storefront(t:Section,end:number,career:boolean,text?:Inscriptions,film?:Batch){
  if(career)return careerFront(t,end,text,film)
  const x=3.683,u=10.921,m=x+1.656
  t.block(-.21,x,y-.527,lintel,-.862,-.339,stone,SANDED)
  t.block(u,end+.21,y-.527,lintel,-.862,-.339,stone,SANDED)
  glazing(t.turn(x,-.486),m-x,2,0,!!text,film)
  t.block(m,m+.218,y-.552,lintel,-.638,-.152,bonePaint,SANDED)
  glazing(t.turn(m+.218,-.487),u-m-.218,5,3,!!text,film)
  t.block(x,u,y-.386,y,-.966,.144,plaster,SANDED)
  notice(t,x-1.979,text)
  if(!text)return
  text.put(t.at(m+2.515,2.817,-.345),t.grid.angle,'COUNSELING CENTER',3.865,.285,cream)
  for(const a of [x+.803,u-.997]){
    t.box(a,2.826,-.367,1.435,.147,.018,'#d9d5c7')
    text.put(t.at(a,2.824,-.352),t.grid.angle,'UCI Counseling Center',1.24,.132,black)
  }
  for(const h of [1.876,2.112]){
    t.box(4.085,h,-.563,.161,.194,.012,h<2?'#ccbf9f':cream)
    t.box(4.085,h+.042,-.552,.124,.008,.006,trim)
  }
}
const bonePaint='#efe3cf'
