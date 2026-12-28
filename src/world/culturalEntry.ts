import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,GLASS,LIGHT,SANDED,WOOD,type Batch} from './mesh'
import {blue,clay,glazing,lime,nickel,rail,sand,tar,teak} from './culturalMaterials'
import {channelLetters} from './studentLetters'
import {culturalCanopy,porchLight} from './culturalCanopy'
import {entranceFace,entryFloor as y,exitFace,mainGlass,portalFar,portalNear,sideGlass,toEntrance,entryReturn} from './culturalPlan'

const top=5.442,beam=4.306
// Two pairs of glazed leaves with a single shared transom above each
// pair. Separate curved returns keep the pull off the metal door stile.
function handles(t:Section,u:number){
  for(const d of [-1,1]){
    const x=u+.089*d
    for(const h of [y+.871,y+1.091]){
      const b=h<y+.94?1:-1
      t.pipe([u+.035*d,h,-.031],[x,h,.026],.014,nickel)
      t.pipe([x,h,.026],[x+.012*d,h+.024*b,.026],.014,nickel)
    }
    t.pipe([x+.012*d,y+.895,.026],[x+.012*d,y+1.067,.026],.014,nickel)
  }
}

// Set real surfaces back from the transparent film. These are shallow
// reconstructions of the visible room, not measured interior partitions.
function vestibule(t:Section,a:number,b:number,top:number){
  const w=b-a
  t.block(a-.014,b+.014,y-.144,y,-3.431,-.073,'#bd9979',WOOD)
  t.block(a,b,y,top,-3.536,-3.358,'#eee3d4',SANDED)
  t.block(a,b,top,top+.143,-3.524,-.071,'#d9d2c6')
  for(const x of [a,b])t.box(x,(y+top)/2,-1.734,.085,top-y,3.273,'#e0c7a8')
  for(const z of [-.97,-2.33]){
    t.box((a+b)/2,top-.085,z,w,.152,.169,'#877e72')
    t.box((a+b)/2,top-.168,z,.53*w,.023,.121,'#f7eed9',LIGHT)
  }
  const l=a+w*.177,r=a+w*.639
  t.box((l+r)/2,y+.958,-3.315,r-l,1.912,.161,teak,WOOD)
  t.ribbon(l,r,y,y+2.21,-3.195,2,'#61757b',rail,.06,y+1.71)
  t.box(b-.518,y+.867,-2.124,.94,1.752,.372,'#ae8667',WOOD)
  for(let k=0;k<4;k++){
    t.box(b-.491,y+.382+.309*k,-1.922,.846,.032,.18,'#dbc4a4',WOOD)
    t.box(b-.478,y+.529+.309*k,-1.971,.751,.249,.069,'#e7ded1')
  }
  t.box((a+b)/2,y+.008,-.713,w*.886,.015,1.249,'#524b47')
}

function doors(t:Section,a:number,b:number,detail:boolean,film?:Batch,secondary=false,rear=false){
  const top=secondary?5.054:5.442
  const n=4
  if(!film){
    if(detail)t.face(a,b,y,top,-.159,glazing,GLASS,n)
    else t.ribbon(a,b,y,top,-.159,n,glazing,tar,.097,beam)
  }else{
    if(secondary)vestibule(t,a,b,top)
    const f=new Section(film,t.grid)
    for(let i=0;i<n;i++){
      const x=a+(b-a)*i/n
      f.face(x,x+(b-a)/n,y+.028,beam-.04,-.125,glazing,GLASS)
    }
    for(let i=0;i<2;i++){
      const x=a+(b-a)*i/2
      f.face(x,x+(b-a)/2,beam+.04,top,-.121,glazing,GLASS)
    }
  }
  if(!detail)return
  const width=(b-a)/n
  for(let i=0;i<=n;i++){
    const u=a+i*width
    const open=secondary?i===2:i%2===1
    const h=open?beam:top
    const w=open?.054:i===2?.177:.097
    t.box(u,(y+h)/2,-.114,w,h-y,.132,tar,ALUMINUM)
    if(open)handles(t,u)
    if(i===2&&!secondary){
      for(const d of [-1,1]){
        t.box(u+d*.058,(y+beam)/2,-.041,.014,beam-y-.131,.021,nickel,ALUMINUM)
      }
    }
    for(const d of [-1,1]){
      if(i===0&&d<0||i===n&&d>0)continue
      t.box(u+(w/2+.01)*d,(y+beam)/2,-.059,.024,beam-y,.077,blue,ALUMINUM)
    }
  }
  for(const [h,d] of [[y+.09,.176],[beam,.149],[top-.036,.076]]){
    t.box((a+b)/2,h,-.13,b-a+.134,d,.18,tar,ALUMINUM)
  }
  for(const x of [a,b]){
    t.box(x,(top+y)/2,-.046,.07,top-y,.114,rail,ALUMINUM)
  }
  t.block(a-.058,b+.058,y-.043,y+.018,-.213,.067,nickel,ALUMINUM)
  for(let i=0;i<n;i++){
    if(secondary&&(i===0||i===n-1))continue
    const u=a+width*(i+.5)
    t.box(u,beam-.098,-.079,width-.12,.061,.042,blue,ALUMINUM)
    t.box(u,y+1.013,-.174,width-.134,.047,.052,rail,ALUMINUM)
    if(rear){
      t.box(u,y+1.258,-.201,width-.086,1.29,.018,'#bcae95')
      continue
    }
    if(secondary)continue
    // Cobalt door decals and small white line work above the pulls.
    t.box(u,y+1.554,-.116,.165,.112,.007,'#1f5074',ALUMINUM)
    for(const h of [1.534,1.553,1.573]){
      t.face(u-.051,u+.051,y+h,y+h+.006,-.111,'#d8e2dc')
    }
  }
  if(secondary){
    t.face(a+1.08,a+1.422,3.383,3.557,-.11,'#614c3d')
    for(let k=0;k<5;k++)t.face(a+1.104,a+1.357,3.416+k*.021,3.422+k*.021,-.108,'#e9ddc4')
  }
}

// The Ring Room has four leaves beneath paired overlights at each end.
// Only the through-view from outside is furnished. The timber floor,
// suspended strips and transverse framing follow the published room view.
function ringRoom(p:Section){
  const start=entranceFace+.156,stop=exitFace-.153,m=(start+stop)/2
  const center=.5*(portalNear+portalFar),span=portalFar-portalNear
  p.block(start,stop,y-.129,y,portalNear,portalFar,'#b69578',WOOD)
  p.block(start,stop,5.602,5.721,portalNear,portalFar,'#bcae9a',WOOD)
  p.box(m,y+.085,portalFar-.045,stop-start,.169,.047,rail,ALUMINUM)
  for(let j=1;j<6;j++){
    const x=start+j*(stop-start)/6
    p.box(x,5.446,center,.234,.363,span,'#7b7067')
    p.box(x,5.215,center,.086,.064,span*.745,'#8e8a7c',ALUMINUM)
    p.box(x,5.179,center,.062,.029,span*.737,'#f0ebdf',LIGHT)
  }
  for(const x of [start+.492,stop-.485]){
    p.box(x,y+.008,center,.887,.015,3.931,'#514e48')
  }
}

function frames(t:Section,a:number,b:number,low:number,head:number,left:number,right:number){
  const h=4.927
  for(const [l,r] of [[left,a],[b,right]]){
    t.block(l,r,low,h,-.351,0,sand,SANDED)
    t.block(l,r,h,head,-.351,0,clay,SANDED)
    for(const y of [3.114,h])t.face(l,r,y,y+.01,.003,'#946349')
  }
  t.block(left,right,head,6.316,-.371,0,clay,SANDED)
}

// The back face stands inside the eave. Looking through the doors one
// sees daylight under the second pergola on the short landing.
function rearEntry(p:Section,detail:boolean,film?:Batch){
  const t=p.turn(exitFace,0,-Math.PI/2),l=1.531,r=5.233
  t.block(-portalFar,-portalNear,.4,y,-.373,.014,sand,SANDED)
  frames(t,l,r,y,top,-portalFar,-portalNear)
  doors(t,l,r,detail,film,false,true)
}

export function culturalEntry(p:Section,text?:Inscriptions,film?:Batch){
  const t=p.turn(entranceFace,0,Math.PI/2)
  const [l,r]=mainGlass
  t.block(portalNear,portalFar,-.29,y,-.442,.004,lime,SANDED)
  frames(t,l,r,y,top,portalNear,portalFar)
  doors(t,l,r,!!text,film)
  const [,end]=toEntrance(...entryReturn)
  const [inner,outer]=sideGlass
  const s=t.turn(0,.024)
  s.block(.181,end,-.536,y,-.566,0,lime,SANDED)
  s.block(.181,inner,y,top,-.294,0,clay,SANDED)
  s.block(outer,end,y,top,-.274,0,clay,SANDED)
  s.block(.181,end,top,6.211,-.431,0,sand,SANDED)
  s.block(inner,outer,5.054,top,-.251,-.058,sand,SANDED)
  doors(s,inner,outer,!!text,film,true)
  rearEntry(p,!!text,film)
  culturalCanopy(p,.473,portalNear,3.798,portalFar,12,!!text)
  culturalCanopy(p,1.79,.18,3.796,end-.29,7,!!text)
  culturalCanopy(p,18.581,portalNear,19.933,portalFar,5,!!text)
  if(!text)return
  if(film)ringRoom(p)
  channelLetters(s.turn(1.997,0),'CROSS-CULTURAL CENTER',2.718,5.151,.154,-.055,
    '#503128','#402921','#281c1b',.038,0,false,13)
  porchLight(p)
  t.box(-1.866,4.855,.032,.115,.114,.062,blue,ALUMINUM)
  t.face(-1.928,-1.919,3.119,5.519,.003,'#936247')
  for(const x of [-.941,-.464]){
    t.box(x,y+.389,.368,.451,.773,.441,'#444142',ALUMINUM)
    t.box(x,y+.751,.368,.46,.064,.458,tar,ALUMINUM)
    t.box(x,y+.938,.368,.474,.06,.46,tar,ALUMINUM)
    for(const k of [-1,1])t.box(x+k*.202,y+.841,.373,.048,.174,.386,tar,ALUMINUM)
    t.face(x-.171,x+.171,y+.774,y+.914,.339,'#141520')
  }
  s.box(outer+.157,4.947,.094,.057,.05,.201,tar,ALUMINUM)
  s.post(outer+.157,4.863,.173,.043,.064,tar,10,.076)
}
