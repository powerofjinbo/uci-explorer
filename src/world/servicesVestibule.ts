import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,PLINTH_BLOCK,CONCRETE,GLASS,SANDED} from './mesh'
import {channelLetters} from './studentLetters'
import {
  blockBack,blockCorner,blockEnd,blockTop,redZ,titleCorner,titleEnd,titleReturn,
  titleTop,westBack,westGrade as y,westX,whiteTop,wingA,
} from './servicesPlan'
import {
  black,bone,cmu,cream,frame,lens,offwhite,openings,plaster,redMetal,right,scores,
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
  openings(t,0,w,y-.583,blockTop,[
    [.929,1.837,1.632,2.863],[2.141,3.071,1.632,2.863],
  ],detail,cmu,PLINTH_BLOCK,.256,'#69615b')
  openings(left.t,0,left.w,y-.652,blockTop,[[left.w-1.894,left.w-.993,1.632,2.863]],detail,'#89878b',PLINTH_BLOCK,.256)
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
  // Returns have visible flat stops and an ivory rail just under the glass.
  for(const x of [1.383,2.606]){
    t.box(x,1.654,-.042,.925,.028,.199,bone,ALUMINUM)
    t.box(x,2.831,-.042,.913,.022,.155,frame,ALUMINUM)
  }
  t.box(1.381,2.794,-.057,.247,.061,.111,trim,ALUMINUM)
  lens(t,1.381,2.766,-.059,.144,.026,.082,'#f4e2c8')
  left.t.box(left.w-.236,4.423,.037,.116,.156,.091,frame,ALUMINUM)
  lens(left.t,left.w-.236,4.352,.085,.088,.027,.041,'#f0ddbc')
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
  // Both lines are individually fixed Roman capitals. The address
  // sits close to the outer arris above the smaller line of lettering.
  channelLetters(t.turn(3.514),'STUDENT SERVICES II',2.725,2.853,.156,.004,
    black,trim,frame,.022,0,false,25)
  channelLetters(t.turn(3.478),'DIVISION OF UNDERGRADUATE EDUCATION PROGRAMS',
    5.026,2.401,.108,.004,black,trim,frame,.014,0,false,21)
  channelLetters(t.turn(w-.394),'105',.385,3.268,.155,.004,black,frame,trim,.021)
}

function shoulders(s:Section,detail:boolean){
  const t=s.turn(titleCorner[0],0,right)
  openings(t,titleCorner[1],westBack,3.458,whiteTop,[[12.11,13.936,5.091,6.778,2]],detail,
    plaster,SANDED,.262,'#5d5955')
  const a=s.turn(westX,titleCorner[1],Math.PI),d=westX-titleCorner[0]
  a.block(0,d,y-.51,whiteTop,-.248,0,stone,SANDED)
  const b=s.turn(wingA[0],0,right)
  openings(b,wingA[1],redZ,4.051,8.501,[[1.351,3.228,5.133,6.754,2]],detail,plaster)
  if(detail){
    for(const [f,start,end] of [[t,titleCorner[1],westBack],[a,0,d]] as const)
      scores(f,start,end,[4.166,4.342,7.47,7.671])
    scores(b,wingA[1],redZ,[7.735,7.882])
    // The top-hinged frame stands open above the return roof.
    for(const x of [1.413,3.144]){
      b.pipe([x,6.709,.019],[x,6.167,.492],.033,frame)
      b.pipe([x,6.056,.014],[x,6.167,.492],.018,trim)
    }
    b.box(2.279,6.167,.492,1.781,.054,.067,frame,ALUMINUM)
    b.box(2.279,6.708,.029,1.781,.053,.065,trim,ALUMINUM)
    b.g.quad(b.at(1.414,6.164,.488),b.at(3.144,6.164,.488),
      b.at(3.144,6.704,.018),b.at(1.414,6.704,.018),'#596371',GLASS)
    b.g.quad(b.at(1.414,6.69,.014),b.at(3.144,6.69,.014),
      b.at(3.144,6.15,.484),b.at(1.414,6.15,.484),'#353d48',GLASS)
    // Entry call station on the return. A protected downlight sits
    // above the switch, out of the lettering on the angled face.
    a.box(.934,.201,.032,.086,.441,.078,silver,ALUMINUM)
    a.box(.934,.091,.08,.076,.096,.034,black,ALUMINUM)
    a.box(.934,.14,.089,.04,.017,.014,offwhite)
    a.box(.934,.447,.044,.032,.38,.036,frame,ALUMINUM)
    a.box(.934,.643,.037,.121,.132,.113,silver,ALUMINUM)
    lens(a,.934,.577,.056,.075,.017,.057,'#ffe4b9')
  }
}

export function servicesVestibule(s:Section,text?:Inscriptions){
  shoulders(s,!!text)
  lowWing(s,!!text)
  titleWing(s,text)
}
