// The three quieter neighbours: 278 behind the gateway, 285 on the garden
// side and the gabled shed 302. Roof dimensions and plant are measured.
// Only the north end of 278 is photographed. Other openings are INFERRED.
import type {Inscriptions} from './craft'
import {ALUMINUM,CONCRETE,LOUVER,MEMBRANE,type Batch} from './mesh'
import {kuciCrown,kuciFrames,kuciInferred,shed,trailerDoor,trailerSign,type KuciFrame} from './kuciPlan'
import {kuciDecks} from './kuciSite'
import {kuciPassageDeck,kuciTrailerSteps} from './kuciDecking'
import {kuciLetters} from './kuciLetters'
import {kuciPlate} from './kuciAnnex'
import {kuciGround,kuciPad,kuciRoof,kuciSection,kuciShell,kuciSides,kuciStub,type KuciSide,type KuciSkin} from './kuciShell'
import {annexWhite,kuciBar,kuciFoot,kuciGray,kuciOpenings,kuciPump,kuciSiding,kuciStrip,kuciWallLight,
  type KuciOpening,type KuciPaint} from './kuciWall'
import {fan} from './roofFan'

const size=kuciInferred.window
const pane=(f:KuciFrame,x:number,blind=1):KuciOpening=>({kind:'window',x,w:size.w,low:f.floor+size.sill,high:f.floor+size.head,blind})
const door=(f:KuciFrame,x:number,hinge:1|-1=-1):KuciOpening=>({kind:'door',x,w:.914,low:f.floor,high:f.floor+2.02,hinge})

const rear=kuciFrames.trailer,side=kuciInferred
const rearSkin:KuciSkin={
  paint:annexWhite,roof:'#a39f90',seam:'#8d8a7e',edge:'#949a9c',
  walls:{
    east:[{...door(rear,trailerDoor.u-rear.u-rear.shift),high:trailerDoor.high},...side.trailerEast.windows.map((x,i)=>pane(rear,x,[1,.7,1,1][i]))],
    west:[door(rear,side.trailerWest.door,1),...side.trailerWest.windows.map((x,i)=>pane(rear,x,[.5,1,1][i]))],
  },
}
export function kuciRearTrailer(g:Batch,text?:Inscriptions,film?:Batch){
  const s=kuciSection(g,rear),o=kuciGround(g),detail=!!text
  kuciShell(s,rear,rearSkin,detail,film)
  kuciRoof(s,rear,rearSkin,detail)
  const ends=kuciSides(s,rear.wall,rear.shift),t=ends.north.t,{x:sign,y,number}=trailerSign
  // The end wall towards KUCI carries the plate and, on its fascia, 522.
  t.box(sign,y,.011,.43,.42,.022,'#25364d',ALUMINUM)
  if(text)kuciPlate(t,text,sign,y,'TRAILER')
  kuciLetters(t.turn(number),'522',.36,7.2,.13,rear.roof[0]-rear.shift-rear.wall[0],'#27384e','#1d2a3b')
  kuciWallLight(ends.east.t,trailerDoor.u-rear.u-rear.shift-.95,6.62) // INFERRED
  // The package unit overhangs the south eave on a steel stand.
  const e=ends.south.t,x=16.6-rear.v
  e.block(x-.5,x+.5,4.75,5.98,.34,1.24,'#d9dad5',ALUMINUM)
  e.block(x-.28,x+.28,5,5.6,0,.34,'#c3c5c0',ALUMINUM)
  e.face(x-.42,x+.42,4.85,5.45,1.246,'#74797a',LOUVER)
  for(const a of [-.44,.44])for(const v of [.4,1.18])e.box(x+a,(4.75+3.2)/2,v,.06,1.55,.06,'#8e9394',ALUMINUM)
  // Condensing units behind a low screen on the garden side.
  o.block(-12.7,-11.1,3.2,3.4,9.95,10.75,'#b6b1a5',CONCRETE)
  for(const u of [-12.3,-11.5]){
    o.block(u-.34,u+.34,3.4,4.24,10,10.7,'#cfcfc8',ALUMINUM)
    fan(o,u,10.35,4.27,.25,detail)
    if(detail)for(const v of [9.994,10.706])o.box(u,3.84,v,.6,.68,.01,'#6f7576',LOUVER)
  }
  for(const [u,v] of [[-5.2,13.2],[-14.6,16.4]])kuciStub(s,u-rear.u,kuciCrown(rear,u-rear.u),v-rear.v,.34,.05)
  kuciTrailerSteps(o,kuciDecks.trailer,detail)
}

const garden=kuciFrames.west
const gardenPaint:KuciPaint={...kuciGray,wall:'#c9c6ba',skirt:'#bfbcb0'}
const gardenSkin:KuciSkin={
  paint:gardenPaint,roof:'#d8d9d7',seam:'#c4c6c3',edge:'#a7abac',
  walls:{
    east:[door(garden,side.westEast.door),...side.westEast.windows.map((x,i)=>pane(garden,x,[1,.45,1,.8][i]))],
    west:[door(garden,side.westWest.door,1),...side.westWest.windows.map((x,i)=>pane(garden,x,[1,1,.6,1][i]))],
  },
}
export function kuciGardenTrailer(g:Batch,text?:Inscriptions,film?:Batch){
  const s=kuciSection(g,garden),detail=!!text,sides=kuciSides(s,garden.wall,garden.shift)
  kuciShell(s,garden,gardenSkin,detail,film)
  kuciRoof(s,garden,gardenSkin,detail)
  kuciPump(sides.north.t,1.9,.98,.42,4.5,6.3,'#c6c4b9',detail,3.55)
  kuciWallLight(sides.east.t,side.westEast.door+.85,6.1)
  kuciWallLight(sides.west.t,side.westWest.door-.85,6.1)
  kuciStub(s,-9.7-garden.u,kuciCrown(garden,-9.7-garden.u),4.7-garden.v,.35,.05)
  kuciPassageDeck(kuciGround(g),kuciDecks.west,detail)
}

// 302 has a true ridge across the row, unlike the crowned modules.
const slope=[(shed.ridge-shed.eaves[0])/shed.roof[0],(shed.ridge-shed.eaves[1])/shed.roof[0]]
export const kuciGable=(a:number)=>shed.ridge-Math.abs(a)*slope[a<0?0:1]
const depth=.17
const shedCuts:Partial<Record<KuciSide,KuciOpening[]>>={
  east:[{kind:'door',x:.35,w:.914,low:shed.floor,high:shed.floor+2.02,hinge:1}],
  south:[-3.4,2.8].map(x=>({kind:'window',x,w:.89,low:4.35,high:5.35,blind:.8})),
  north:[-2.7,3.1].map(x=>({kind:'window',x,w:.89,low:4.35,high:5.35,blind:1})),
  west:[{kind:'vent',x:0,w:.6,low:5.38,high:5.7}],
}
export function kuciWorkshop(g:Batch,text?:Inscriptions,film?:Batch){
  const s=kuciSection(g,shed),detail=!!text,[R,Q]=shed.roof,[L]=shed.wall
  const paint:KuciPaint={...kuciGray,wall:'#b9b8ae',trim:'#8b8d88'}
  const sides=kuciSides(s,shed.wall),clear=film&&kuciSides(kuciSection(film,shed),shed.wall)
  for(const key of ['east','north','west','south'] as const){
    const {t,half}=sides[key],end=key==='east'||key==='west',low=shed.floor-.06
    const head=(x:number)=>kuciGable(end?(key==='east'?x:-x):key==='north'?L:-L)-depth
    const list=shedCuts[key]??[],top=Math.min(head(-half),head(half))
    kuciSiding(t,-half,half,low,top,list,paint,detail,head)
    if(end){
      kuciStrip(t,-half,0,[top,top],[head(-half),head(0)],0,paint.wall)
      kuciStrip(t,0,half,[top,top],[head(0),head(half)],0,paint.wall)
    }
    kuciOpenings(t,list,paint,detail,clear?.[key].t)
    kuciFoot(t,-half,half,shed.foot,low,paint,detail)
    for(const e of [-1,1])t.box(e*(half-.04),(low+head(e*half))/2,.012,.1,head(e*half)-low,.024,paint.trim)
  }
  for(const [a,b] of [[-R,0],[0,R]]){
    const y=kuciGable,{at}=s
    g.quad(at(a,y(a),Q),at(b,y(b),Q),at(b,y(b),-Q),at(a,y(a),-Q),'#8f908b',MEMBRANE,2*Q,Math.hypot(R,y(0)-y(a||b)))
    g.quad(at(a,y(a)-depth,-Q),at(b,y(b)-depth,-Q),at(b,y(b)-depth,Q),at(a,y(a)-depth,Q),paint.wall)
    for(const e of [-1,1]){
      kuciBar(s,[a,y(a),e*(Q-.02)],[b,y(b),e*(Q-.02)],.04,depth+.02,paint.trim)
      kuciBar(s,[a,y(a)+.016,e*(Q-.03)],[b,y(b)+.016,e*(Q-.03)],.1,.02,'#a2a5a3',ALUMINUM)
    }
    const e=a<0?-1:1,edge=y(e*R)
    s.block(e*R-(e>0?.04:0),e*R+(e>0?0:.04),edge-depth-.02,edge,-Q+.04,Q-.04,paint.trim)
  }
  if(detail)for(const e of [-1,1])kuciPad(s,e<0?-.16:0,e<0?0:.16,-Q,Q,kuciGable,.02,'#7f817d',MEMBRANE)
  // Six skylights and two roof vents, all visible in both aerial surveys.
  for(const [u,v] of [[-15.2,-.8],[-15.2,1.6],[-15.2,4.1],[-15.2,6.5],[-12.4,1.6],[-12.4,6.5]]){
    const a=u-shed.u,b=v-shed.v
    kuciPad(s,a-.31,a+.31,b-.31,b+.31,kuciGable,.075,'#aeb1af',ALUMINUM)
    kuciPad(s,a-.265,a+.265,b-.265,b+.265,kuciGable,.115,'#eef1ee',ALUMINUM)
  }
  for(const v of [-.5,4.1])kuciStub(s,-13.2-shed.u,kuciGable(-13.2-shed.u),v-shed.v,.2,.09,true)
  // The white unit appears in both aerials. Its height is inferred.
  const t=sides.south.t,x=2.8-shed.v
  t.block(x-.65,x+.65,3.55,4.45,.3,1.2,'#dfe0db',ALUMINUM)
  t.block(x-.22,x+.22,3.9,4.25,0,.3,'#c9cac5',ALUMINUM)
  t.block(x-.75,x+.75,3.2,3.55,.2,1.3,'#b6b1a5',CONCRETE)
  t.face(x-.55,x+.55,3.65,4.35,1.206,'#74797a',LOUVER)
  kuciWallLight(sides.east.t,-.55,5.55)
}
