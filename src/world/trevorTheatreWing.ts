import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,GLASS,LIGHT,SANDED,shade} from './mesh'
import {awning,bandY,box,eaveY,eaves,house,ledgeY,lower,sillY,slab,stairWell,upper,wingRoof,type P} from './trevorTheatrePlan'
import {bronze,concrete,doorway,drape,fascia,glazed,pane,rect,silver,steel,stucco,sweep,under,white} from './trevorTheatreFabric'

const quarter=Math.PI/2,foot=-1.9
const dark='#3a4144',module=3.2,solid=1.45,shaftU=26.6

function roof(s:Section,detail:boolean){
  const {joint,n,s:f,e,leg,end}=eaves,t=.3
  drape(s,rect(joint,n+t,e-t,f-t),[[0,0,wingRoof]],white)
  drape(s,rect(leg+t,end+t,e-t,n+t),[[0,0,wingRoof]],white)
  // One plaster fascia runs from the open portico around the L-shaped wing.
  const edge:P[]=[[slab.e,f],[e,f],[e,end],[leg,end],[leg,n],[eaves.w,n],[eaves.w,house.n]]
  sweep(s,edge,false,[[-t,slab.soffit+.02],[-t,eaveY],[0,eaveY],[0,6.96]],fascia,SANDED,false)
  sweep(s,edge,false,[[.018,6.94],[.018,7.01],[-t-.018,7.01],[-t-.018,6.94]],'#d6d1c4',ALUMINUM,false)
  sweep(s,edge,false,[[-t,6.95],[-t,6.7]],white,SANDED,false)
  for(const [a,b,v,q] of [[slab.e,e,upper.s,f],[upper.e,e,end,upper.s],[leg,upper.leg,end,n+.1],
    [upper.leg,upper.e,end,upper.end],[upper.w,leg,n,upper.n],[leg,upper.leg,n+.1,upper.n]])
    under(s,a,b,v,q,eaveY,shade(fascia,.86))
  if(!detail)return
  for(const [u,v] of [[21.6,-10.4],[30.9,-11.3],[31.5,-20.6]]){
    s.post(u,wingRoof-.01,v,.19,.05,'#75787a',12);s.post(u,wingRoof+.04,v,.12,.07,'#4b4f51',10,.07)
  }
  // A continuous conduit is visible just inside the east parapet.
  s.pipe([37.72,wingRoof+.07,end+.8],[37.72,wingRoof+.07,f-.7],.03,'#8f9391',6)
  for(let v=end+1.4;v<f-.8;v+=2.6)s.box(37.72,wingRoof+.03,v,.18,.06,.1,'#5f6361',ALUMINUM)
  // Fittings below the east eaves were resolved as three groups of returns.
  for(const v of [-25,-15.7,-5.5])s.block(38,38.5,4.98,5.12,v-.2,v+.2,'#8d8f8a',ALUMINUM)
  for(const v of [-25,-15.7,-5.5])s.block(upper.e,38,5.02,5.08,v-.03,v+.03,'#8d8f8a',ALUMINUM)
}

// Windows leave a wide plaster pier at either end of each run.
export const windows=(length:number)=>{
  const n=Math.floor((length-solid)/module),start=(length-n*module+solid)/2
  return Array.from({length:n},(_,i)=>[start+i*module,start+i*module+module-solid] as P)
}
function storey(t:Section,l:number,detail:boolean){
  const list=windows(l),r=-.16
  let at=0
  for(const [a,b] of list){
    t.face(at,a,ledgeY,bandY,0,stucco,SANDED,a-at,2.7)
    t.face(a,b,ledgeY,sillY,0,stucco,SANDED,b-a,.6)
    if(detail){
      const p=t.at
      t.g.quad(p(a,sillY,r),p(a,bandY,r),p(a,bandY,0),p(a,sillY,0),shade(stucco,.86),SANDED)
      t.g.quad(p(b,sillY,0),p(b,bandY,0),p(b,bandY,r),p(b,sillY,r),shade(stucco,.86),SANDED)
    }
    glazed(t,undefined,a,b,sillY,bandY+.1,r,2,detail)
    t.block(a-.04,b+.04,sillY-.09,sillY+.01,r,.06,'#a89d89',SANDED)
    at=b
  }
  t.face(at,l,ledgeY,bandY,0,stucco,SANDED,l-at,2.7)
  // The dark clerestory is continuous above every pier and window.
  t.face(0,l,bandY,eaveY,-.09,dark,GLASS,Math.round(l/1.6))
  t.box(l/2,bandY+.02,-.03,l,.08,.13,bronze,ALUMINUM)
  if(detail)for(const [a,b] of list)for(const u of [a,(a+b)/2,b])t.box(u,(bandY+eaveY)/2,-.055,.055,eaveY-bandY,.07,bronze,ALUMINUM)
}

function upperFloor(s:Section,detail:boolean){
  const {w,e,s:f,n,leg,end}=upper
  const loop:P[]=[[w,f],[e,f],[e,end],[leg,end],[leg,n]]
  for(let i=0;i<loop.length;i++){
    const a=loop[i],b=loop[i+1]??[w,n]
    storey(s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])),Math.hypot(b[0]-a[0],b[1]-a[1]),detail)
  }
  // The gable towards the portico is plain above and below the ledge.
  s.turn(w,n,quarter).face(0,f-n,foot,slab.soffit+.02,0,stucco,SANDED,f-n,8)
  for(const [a,b,v,q] of [[w,box.a-.9,lower.s,f],[box.a-.9,stairWell.a,lower.s,f],[stairWell.a,shaftU,stairWell.v,f],
    [shaftU,stairWell.b,lower.s,f],[stairWell.b,e,lower.s,f],[lower.e,e,end,lower.s],[leg,lower.leg,end,n]])
    under(s,a,b,v,q,ledgeY,'#b9ab91')
}

// Ground-floor openings have no unobstructed photograph. Their recess and
// wall planes are measured, but the individual lights repeat the upper bay.
function ground(s:Section,detail:boolean){
  const wall=(a:P,b:P,openings:'glass'|'door'|'none')=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
    t.face(0,l,foot,ledgeY+.02,0,stucco,SANDED,l,4.3)
    if(openings==='none')return
    windows(l).forEach(([p,q],i)=>{
      if(openings==='door'&&i===1)doorway(t,p,q,-.62,1.58,0,2,detail)
      else glazed(t,undefined,p,q,.02,1.72,.03,2,detail)
    })
  }
  const {e,s:f,leg}=lower,{end,n,w}=upper
  wall([stairWell.b,f],[e,f],'none')
  wall([e,f],[e,end],'door')
  wall([e,end],[leg,end],'none')
  wall([leg,end],[leg,n],'glass')
  wall([leg,n],[w,n],'none')
  wall([w,f],[box.a-.9,f],'none')
}

function stairs(s:Section,detail:boolean){
  const {a,b,v}=stairWell,top=5.15,yellow='#cdb27f'
  const back=s.turn(a,v),deep=lower.s-v
  back.face(0,b-a,foot,top,0,shade(yellow,.86),SANDED,b-a,6)
  s.turn(a,upper.s,-quarter).face(0,upper.s-v,foot,ledgeY+.02,0,yellow,SANDED,3.6,4)
  s.turn(b,v,quarter).face(0,deep,foot,top,0,shade(yellow,.86),SANDED,1.8,6)
  // The shaft over the flight is closed on its other two sides and above.
  s.turn(shaftU,lower.s,-quarter).face(0,deep,ledgeY,top,0,shade(yellow,.7),SANDED,1.8,3)
  s.turn(b,lower.s,Math.PI).face(0,b-shaftU,ledgeY,top,0,shade(yellow,.7),SANDED,4.6,3)
  under(s,shaftU,b,v,lower.s,top,shade(yellow,.6))
  // Yellow end pier beside the glazed ticket office.
  s.face(box.b,a,foot,ledgeY+.02,upper.s-.02,yellow,SANDED,.8,4)
  s.lid(a,b,v,upper.s,-1.09,concrete,CONCRETE)
  // An enclosed flight climbs away from the pier to the upper office level.
  const n=21,first=24.75,going=.29,rise=(ledgeY+1.09)/n
  if(!detail){
    s.g.quad(s.at(first+n*going,ledgeY,v),s.at(first,-1.09,v),s.at(first,-1.09,lower.s-.05),s.at(first+n*going,ledgeY,lower.s-.05),shade(concrete,.7))
    return
  }
  for(let i=0;i<n;i++){
    const u=first+i*going,y=-1.09+rise*(i+1)
    s.block(u,u+going+.02,y-rise-.05,y,v+.01,lower.s-.06,shade(concrete,.74),CONCRETE)
  }
  const rail=(k:number,r:number)=>s.pipe([first-.25,-1.09+k,lower.s-.12],[first+n*going,ledgeY+k,lower.s-.12],r,'#33383b',6)
  rail(.94,.024);rail(.52,.014)
  for(let i=0;i<=n;i+=3){
    const u=first+i*going,y=-1.09+rise*i
    s.pipe([u,y,lower.s-.12],[u,y+.94,lower.s-.12],.015,'#33383b',5)
  }
}

// Rectangles of the ticket-office front in photograph pixels. Coloured
// sheets keep the balance of the changing posters but contain no artwork.
type Panel=[top:number,bottom:number,tint:string]
const W='#d9ddd6',D='#262b2c',G='#7c918b'
const columnsPx=[213,246,352,385,447,462,596,686,706,799,834,850]
const panelsPx:Panel[][]=[
  [[168,322,W],[326,362,D],[366,388,W],[392,450,D]],
  [[168,274,W],[278,300,'#80703f'],[304,390,G],[394,450,W]],
  [[168,363,'#2f7fae'],[367,450,'#9fae3c']],
  [[168,232,D],[236,270,'#44628a'],[274,362,'#c8743a'],[366,390,'#4d93ae'],[394,450,'#7b3b47']],
  [[168,206,W],[210,388,D],[392,450,W]],
  [[168,205,D],[209,262,'#bd7f35'],[266,362,'#3e7a7e'],[366,450,'#a8a154']],
  [[168,200,W],[204,258,'#3f457f'],[262,388,'#34489a'],[392,450,'#96423d']],
  [[168,256,D],[260,342,W],[346,388,W],[392,450,D]],
  [[168,194,D],[198,250,G],[254,342,'#6b5130'],[346,388,'#4ba1aa'],[392,450,'#5a5d9d']],
  [[168,192,D],[196,250,D],[254,340,W],[344,388,W],[392,450,'#2e4742']],
  [[168,192,D],[196,340,W],[344,388,W],[392,450,'#2e4742']],
]
export const ticketX=(px:number)=>box.a+(box.b-box.a)*(px-213)/637
export const ticketY=(px:number)=>box.top-(px-168)/282*(box.top+1.08)
function ticketOffice(s:Section,detail:boolean){
  const v=upper.s,l=box.a-.9
  // A yellow side wall and entrance door return to the recessed facade.
  s.face(l,box.a,foot,ledgeY+.02,v-.03,'#cdb27f',SANDED,.9,4)
  s.turn(l,lower.s,quarter).face(0,v-lower.s,foot,ledgeY+.02,0,'#cdb27f',SANDED,1.7,4)
  s.face(box.a,box.b,foot,-1.06,v,concrete,CONCRETE)
  s.block(box.a,box.b,box.top,ledgeY+.01,v-.12,v+.02,silver,ALUMINUM)
  for(const [i,column] of panelsPx.entries()){
    const a=ticketX(columnsPx[i]),b=ticketX(columnsPx[i+1])
    for(const [top,bottom,c] of column){
      const glass=c===D||c===G||c===W
      s.face(a,b,ticketY(bottom+2),ticketY(top-2),v-.035,c,glass?GLASS:ALUMINUM)
      if(detail)s.box((a+b)/2,ticketY(bottom+2),v,b-a,.055,.09,'#e4e4dd',ALUMINUM)
    }
  }
  for(const px of columnsPx)s.box(ticketX(px),(box.top-1.08)/2,v,.06,box.top+1.08,.095,'#e4e4dd',ALUMINUM)
  s.box((box.a+box.b)/2,-1.05,v,box.b-box.a,.07,.11,'#e4e4dd',ALUMINUM)
  if(detail)s.turn(0,v-.03).box(box.a-.42,-.08,.04,.7,2.05,.05,silver,ALUMINUM)
  if(detail)s.turn(0,v-.03).box(box.a-.42,-.05,.07,.56,1.86,.02,pane,GLASS)
}

function sail(s:Section,detail:boolean){
  // Taut fabric follows the inclined plane fitted to the overhead returns.
  const [a,b,c,d]=awning.map(([u,y,v])=>s.at(u,y,v)),cloth='#e2dccb'
  s.g.quad(d,a,b,c,cloth)
  s.g.quad(c,b,a,d,shade(cloth,.82))
  const [l,r]=[awning[3],awning[2]]
  s.pipe([l[0]-.15,l[1]-.02,l[2]+.03],[r[0]+.15,r[1]-.02,r[2]+.03],.055,silver,detail?10:6)
  s.pipe([awning[0][0],awning[0][1],awning[0][2]],[l[0],l[1]-.02,l[2]],.03,silver,6)
  s.pipe([awning[1][0],awning[1][1],awning[1][2]],[r[0],r[1]-.02,r[2]],.03,silver,6)
  // The vertical mast and the inclined strut share one foot plate.
  s.pipe([12.5,-1.5,.7],[12.5,3.6,.7],.075,silver,detail?12:6)
  s.pipe([12.35,-1.5,.75],[11.55,3.1,.82],.075,silver,detail?12:6)
}

function sign(s:Section,text:Inscriptions){
  const u=11.72,v=.93,y=1.86,navy='#1d2b43'
  s.box(u,y,v,1.14,1.72,.07,navy,ALUMINUM)
  for(const [title,w,h] of [['ARTS',.62,.42],['BOX',.5,.08],['OFFICE',.86,-.26]] as const)
    text.put(s.at(u,y+h,v+.041),s.grid.angle,title,w,.235,'#eef0ea')
}

export function trevorTheatreWing(s:Section,detail:boolean,text?:Inscriptions){
  roof(s,detail)
  upperFloor(s,detail)
  ground(s,detail)
  stairs(s,detail)
  ticketOffice(s,detail)
  sail(s,detail)
  if(!text)return
  sign(s,text)
  for(let u=11.8;u<37;u+=3.2)if(u<stairWell.a||u>stairWell.b)s.box(u,ledgeY-.01,lower.s+.85,.2,.03,.2,'#fff0d2',LIGHT)
  s.pipe([upper.e+.02,ledgeY,-3.1],[upper.e+.02,eaveY,-3.1],.045,steel,8)
}
