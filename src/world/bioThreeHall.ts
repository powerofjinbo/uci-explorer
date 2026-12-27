import type {Section} from './construction'
import {ALUMINUM,SANDED,shade} from './mesh'
import {awning,doorPiers,doorPierV,east as E,hall as H,hallFloor,pergolaPosts,pierDepth,piers,type Hole} from './bioThreePlan'
import {concrete,doors,downlight,fill,green,mint,panels,plinth,reveal,sash,trellis} from './bioThreeWall'
import {lamp,lowRim} from './bioThreeRoof'
import {title} from './bioThreeLetters'

const quarter=Math.PI/2,levels=[H.joint,H.course],foot=4.75,deep=3.8,low=H.cap-.12,top=H.rim-.06

function side(s:Section,w:number,holes:Hole[],detail:boolean,ends:[number,number]=[.08,.08]){
  panels(s,w,low,top,holes,detail,0,levels)
  plinth(s,w,foot,holes,detail,deep,ends,H.cap)
  lowRim(s,w,12.25,H.rim,detail)
}

// Four piers carry a deep frieze over the north portico. Its three
// openings stand in front of a rear wall with two pairs of doors.
function portico(s:Section,detail:boolean){
  const t=s.turn(H.b,H.front,Math.PI),w=H.b-H.a,p=s.at,at=(u:number)=>H.b-u
  const openings:Hole[]=piers.slice(1).map(([a],i)=>({a:at(a),b:at(piers[i][1]),y:H.head-.01,top:H.head}))
  panels(t,w,H.head,top,openings.map(h=>({...h,y:H.head-1})),detail,0,[H.course])
  lowRim(t,w,12.25,H.rim,detail)
  for(const [a,b] of piers){
    const loop:[number,number][]=[[a,H.front],[b,H.front],[b,H.front+pierDepth],[a,H.front+pierDepth]]
    s.edges(loop,(q,_i,l)=>{
      panels(q,l,low,H.head,[],detail,0,[H.joint])
      plinth(q,l,foot,[],detail,deep,[.08,.08],H.cap)
    })
    lamp(s,(a+b)/2,7.98,H.front-.27)
  }
  // The frieze returns to the hall above an open end on each side.
  const d=H.n-H.front
  for(const [u,v,a] of [[H.b,H.n,-quarter],[H.a,H.front,quarter]]){
    const q=s.turn(u,v,a)
    panels(q,d,H.head,top,[],detail,0,[H.course])
    lowRim(q,d,12.25,H.rim,detail)
  }
  s.g.quad(p(H.b,H.head,H.front),p(H.b,H.head,H.back),p(H.a,H.head,H.back),p(H.a,H.head,H.front),shade(concrete,.66),SANDED,w,d)
  const back=s.turn(H.b,H.back,Math.PI)
  const doorE:Hole={a:at(37),b:at(35.1),y:hallFloor,top:7.84,kind:'open'}
  const doorW:Hole={a:at(28.75),b:at(26.85),y:hallFloor,top:7.84,kind:'open'}
  panels(back,w,foot,H.head,[doorE,doorW],detail,0,[7.8,H.joint])
  for(const h of [doorE,doorW]){
    reveal(back,h,.08)
    doors(back,h.a,h.b,h.y,h.top,-.06,detail)
  }
  plinth(back,w,foot,[],detail,deep,[0,0],H.cap,at(26.4))
  // Inner cheeks where the hall wall stands forward of the doors.
  for(const [u,v,a] of [[H.a,H.back,-quarter],[H.b,H.n,quarter]]){
    const q=s.turn(u,v,a),l=H.back-H.n
    panels(q,l,foot,H.head,[],detail,0,[7.8,H.joint])
    if(a<0)plinth(q,l,foot,[],detail,deep,[0,0],H.cap)
  }
  // Two shallow stone piers stand between the doors.
  for(const [a,b] of doorPiers){
    const r=s.turn(b,doorPierV,Math.PI),l=b-a
    panels(r,l,low,H.head,[],detail,0,[H.joint])
    plinth(r,l,foot,[],detail,deep,[.08,.08],H.cap)
    for(const [u,v,q] of [[a,doorPierV,quarter],[b,H.back,-quarter]]){
      const t=s.turn(u,v,q),d=H.back-doorPierV
      t.face(0,d,low,H.head,0,shade(concrete,.9),SANDED)
      plinth(t,d,foot,[],detail,deep,q>0?[.08,0]:[0,.08],H.cap)
    }
  }
  // One flat trellis hangs in front of each opening, below its lintel.
  for(const [a,b] of [[24.45,29.2],[30.65,33.55],[34.9,39.6]]){
    trellis(t,at(b),at(a),.12,H.front-awning.front,awning.y,detail,.24,false)
    s.box((a+b)/2,awning.y-.38,H.front+.14,b-a-.1,.38,.14,mint,ALUMINUM)
    for(const u of [a+.12,b-.12])s.box(u,awning.y-.36,H.front-.02,.16,.42,.24,mint,ALUMINUM)
  }
  if(!detail)return
  title(t.turn(at(32.07)),'BIOLOGICAL SCIENCES III',5.58,11.23,.33)
  title(t.turn(at(32.08)),'LECTURE HALL',3.25,10.81,.32)
  for(const u of [25.6,28,31.1,33.1,36,38.4])for(const v of [-37.9,-36.2])downlight(s,u,H.head,v)
  // Scupper pipes drain the canopy roof through the two outer piers.
  for(const u of [23.5,40.4]){
    s.pipe([u,5.62,H.front-.02],[u,5.6,H.front-.2],.085,'#4a3c35',12)
    s.pipe([u,5.6,H.front-.2],[u,5.6,H.front-.18],.002,'#17120f',12,.08)
  }
  s.box(32.2,6.1,H.back-.2,.72,.85,.36,'#b5b8b3',ALUMINUM)
}

// Trellises turn both front corners on free-standing square posts. The
// first western post is measured, and the others follow its spacing.
function pergolas(s:Section,detail:boolean){
  for(const [a,b] of [[15,H.a-.1],[H.b+.1,48.3]]){
    trellis(s,a,b,-37.2,-40.7,awning.y,detail)
    s.box((a+b)/2,awning.y-.34,-39.85,b-a,.3,.16,mint,ALUMINUM)
  }
  for(const [u,v] of pergolaPosts){
    s.box(u,6.5,v,.46,3.6,.46,concrete,SANDED)
    s.box(u,8.38,v,.3,.2,.3,green,ALUMINUM)
  }
}

function eastDoor(s:Section,detail:boolean){
  const t=s.turn(H.e,E.n,-quarter),w=E.n-H.n
  const glass:Hole={a:.72,b:2.6,y:5.28,top:8.25,lights:1},passage:Hole={a:4.25,b:6.45,y:5.28,top:8.2,kind:'open'}
  const panel:Hole={a:4.28,b:10.7,y:8.42,top:10.45,kind:'open'}
  side(t,w,[glass,passage,panel],detail,[0,.08])
  fill(t,glass,detail)
  // The doors stand two metres inside the stone passage.
  reveal(t,passage,1.95)
  doors(t,passage.a,passage.b,passage.y,7.8,-1.95,detail)
  sash(t,passage.a,passage.b,7.8,passage.top,-1.95,detail,2,.02)
  reveal(t,panel,.65)
  panels(t.turn(0,-.65),panel.b,panel.y,panel.top,[],detail,panel.a,[H.joint])
  trellis(t,2.55,11.2,.1,1.75,awning.y,detail,.3,false)
  for(const u of [3.35,7.7,11]){
    t.box(u,awning.y-.32,.85,.16,.28,1.7,mint,ALUMINUM)
    t.box(u,awning.y-.36,.05,.26,.5,.1,mint,ALUMINUM)
  }
  for(const u of [3.45,7.6]){
    // Pyramid lamps face east on this side.
    lamp(t.turn(u,.27,Math.PI),0,7.98,0)
  }
  if(!detail)return
  t.box(6.95,6.75,.1,.62,.2,.02,green,ALUMINUM)
  // Pipe rails follow the shallow steps down from the mall.
  for(const u of [2,4.05,6.75]){
    const hi=5.84,lo=hallFloor,rail='#b4b8b8'
    t.pipe([u,hi,2.9],[u,hi+.95,2.9],.024,rail,8);t.pipe([u,lo,1.75],[u,lo+.95,1.75],.024,rail,8)
    t.pipe([u,(hi+lo)/2,2.32],[u,(hi+lo)/2+.95,2.32],.024,rail,8)
    t.pipe([u,hi+.92,3.2],[u,hi+.92,2.9],.024,rail,8);t.pipe([u,hi+.92,2.9],[u,lo+.92,1.75],.024,rail,8)
    t.pipe([u,lo+.92,1.75],[u,lo+.92,1.45],.024,rail,8)
  }
}

export function bioThreeHall(s:Section,detail:boolean){
  portico(s,detail)
  eastDoor(s,detail)
  side(s.turn(H.a,H.n,Math.PI),H.a-H.w,[],detail,[0,.08])
  side(s.turn(H.e,H.n,Math.PI),H.e-H.b,[],detail,[.08,0])
  // West side mirrors the blank parts of the measured east side.
  const west=s.turn(H.w,H.n,quarter),w=H.jogV-H.n
  side(west,w,[],detail)
  side(s.turn(H.w,H.jogV),H.jog-H.w,[],detail,[.08,0])
  side(s.turn(H.jog,H.jogV,quarter),E.n-H.jogV,[],detail,[0,0])
  trellis(west,.6,w-.4,.1,1.75,awning.y,detail,.3,false)
  for(const u of [.9,4.9,8.9])west.box(u,awning.y-.32,.85,.16,.28,1.7,mint,ALUMINUM)
  pergolas(s,detail)
}
