import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,PLINTH_BLOCK,CONCRETE,LIGHT,SANDED} from './mesh'
import {channelLetters} from './studentLetters'
import {
  blockBack,blockCorner,blockEnd,blockTop,redZ,titleCorner,titleEnd,titleReturn,
  titleTop,westBack,westGrade as y,westX,whiteTop,wingA,
} from './servicesPlan'
import {
  black,bone,cmu,cream,frame,offwhite,openings,plaster,redMetal,right,scores,
  side,silver,stone,trim,
} from './servicesFabric'

function seat(t:Section){
  // Continuous precast saddle with paired tapered webs. The lip curls
  // below the front edge before meeting the narrower feet.
  const u=2.05
  t.box(u,y+.374,.343,2.035,.078,.567,cream,CONCRETE)
  t.box(u,y+.346,.628,2.025,.058,.045,bone,CONCRETE)
  t.box(u,y+.326,.085,2.019,.069,.063,bone,CONCRETE)
  for(const x of [u-.552,u+.552]){
    const path=[
      [-.229,.355],[-.184,.327],[-.12,.296],[-.084,.244],[-.061,.156],
      [-.049,-.061],[.049,-.061],[.061,.156],[.084,.244],[.12,.296],
      [.184,.327],[.229,.355],
    ]
    for(let j=1;j<path.length;j++){
      const [a,h]=path[j-1],[b,k]=path[j]
      t.g.quad(t.at(x+a,y+h,.574),t.at(x+b,y+k,.574),t.at(x+b,y+.365,.574),t.at(x+a,y+.365,.574),cream,CONCRETE)
      t.g.quad(t.at(x+b,y+k,.116),t.at(x+a,y+h,.116),t.at(x+a,y+.365,.116),t.at(x+b,y+.365,.116),cream,CONCRETE)
      t.g.quad(t.at(x+a,y+h,.116),t.at(x+b,y+k,.116),t.at(x+b,y+k,.574),t.at(x+a,y+h,.574),stone,CONCRETE)
    }
  }
}

function lowWing(s:Section,detail:boolean){
  const {t,w}=side(s,blockCorner,blockEnd)
  const left=side(s,blockBack,blockCorner)
  openings(t,0,w,y-.583,blockTop,[[.959,1.839,1.61,2.881],[2.123,3.087,1.61,2.881]],detail,cmu,PLINTH_BLOCK,.256)
  openings(left.t,0,left.w,y-.652,blockTop,[[left.w-1.882,left.w-.992,1.61,2.881]],detail,'#89878b',PLINTH_BLOCK,.256)
  const rear=side(s,blockEnd,[westX,blockEnd[1]])
  rear.t.block(0,rear.w+.15,y-.477,blockTop,-.231,.004,cmu,PLINTH_BLOCK)
  const edge=side(s,[blockBack[0],redZ],blockBack)
  edge.t.block(0,edge.w,y-.441,blockTop,-.21,0,cmu,PLINTH_BLOCK)
  for(const a of [{t,w},left]){
    a.t.box(a.w/2,blockTop-.021,-.119,a.w+.048,.048,.269,stone,ALUMINUM)
    a.t.pipe([0,blockTop+.167,-.128],[a.w,blockTop+.167,-.128],.046,redMetal,10)
    for(let k=0;k<=3;k++)a.t.post(.187+k*(a.w-.374)/3,blockTop,-.128,.031,.158,redMetal,8)
  }
  if(!detail)return
  seat(t)
  left.t.box(left.w-.236,4.423,.037,.116,.156,.091,frame,ALUMINUM)
  left.t.box(left.w-.236,4.352,.085,.088,.027,.041,'#f0ddbc',LIGHT)
}

function titleWing(s:Section,text?:Inscriptions){
  const {t,w}=side(s,titleCorner,titleEnd)
  const other=side(s,titleEnd,titleReturn)
  const last=side(s,titleReturn,[titleCorner[0],westBack])
  for(const k of [{t,w},other,last]){
    k.t.block(-.01,k.w+.023,y-.512,titleTop-.033,-.242,0,plaster,SANDED)
    k.t.box(k.w/2,titleTop-.017,-.119,k.w+.061,.048,.282,stone,ALUMINUM)
  }
  if(!text)return
  channelLetters(t.turn(3.489),'STUDENT SERVICES II',2.666,2.886,.159,.004,black,trim,frame,.022)
  text.put(t.at(3.509,2.551,.012),t.grid.angle,
    'DIVISION OF UNDERGRADUATE EDUCATION PROGRAMS',4.882,.152,black)
  channelLetters(t.turn(w-.464),'105',.434,3.282,.172,.004,black,frame,trim,.021)
}

function shoulders(s:Section,detail:boolean){
  const t=s.turn(titleCorner[0],0,right)
  openings(t,titleCorner[1],westBack,3.458,whiteTop,[[12.11,13.912,5.269,6.82,2]],detail)
  const a=s.turn(westX,titleCorner[1],Math.PI),d=westX-titleCorner[0]
  a.block(0,d,y-.51,whiteTop,-.248,0,stone,SANDED)
  const b=s.turn(wingA[0],0,right)
  openings(b,wingA[1],redZ,4.051,8.501,[[1.555,3.274,5.133,6.713,2]],detail,plaster)
  if(detail){
    for(const [f,start,end] of [[t,titleCorner[1],westBack],[a,0,d]] as const)
      scores(f,start,end,[4.078,4.27,7.546,7.672])
    scores(b,wingA[1],redZ,[7.735,7.882])
    for(const x of [1.531,3.314]){
      b.box(x,5.653,.382,.043,.874,.061,frame,ALUMINUM)
      b.pipe([x,5.561,.377],[x,6.046,.043],.022,trim)
    }
    b.box(2.42,5.639,.394,1.796,.041,.054,trim)
    // Entry call station on the return. A protected downlight sits
    // above the switch, out of the lettering on the angled face.
    a.box(.934,.201,.032,.086,.441,.078,silver,ALUMINUM)
    a.box(.934,.091,.08,.076,.096,.034,black,ALUMINUM)
    a.box(.934,.14,.089,.04,.017,.014,offwhite)
  }
}

export function servicesVestibule(s:Section,text?:Inscriptions){
  shoulders(s,!!text)
  lowWing(s,!!text)
  titleWing(s,text)
}
