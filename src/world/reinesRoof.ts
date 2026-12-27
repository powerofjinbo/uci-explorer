import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED} from './mesh'
import {outlineAt} from './surveySites'
import {duct,exhaust} from './roofWorks'
import {annex,annexRoof,casing,clay,court,cream,drumPlan,drumRoof,east,grout,mainCap,mainNose,mainRoof,north,
  screenTop,seam,shadow,steel,step,tCourt,tNorth,tSouth,tStep,tWest,tan,turnNose,turnRoof,turnScreen,unit,well,west} from './reinesPlan'

// Rolled roofing. Its laps run across each wing. The remaining small pieces
// around the stair ends and the curved drum are capped separately.
function membranes(s:Section,t:Section) {
  s.lid(west,step,north,court,mainRoof,clay,MEMBRANE)
  s.lid(step,48.1,-12,court,mainRoof,clay,MEMBRANE)
  s.lid(48.1,east,-10.24,court,mainRoof,clay,MEMBRANE)
  s.g.cap(outlineAt(s.grid,[[48.1,-12],...mainNose,[step,-15.74],[step,-12]]),[],mainRoof,clay,MEMBRANE)
  t.lid(tWest,tCourt,tNorth,tStep,turnRoof,clay,MEMBRANE)
  t.lid(-10.35,tCourt,tStep,tSouth,turnRoof,clay,MEMBRANE)
  t.g.cap(outlineAt(t.grid,[[-15.84,tStep],...turnNose,[-12.1,41.1],[-10.35,41.1],[-10.35,tStep]]),[],turnRoof,clay,MEMBRANE)
  s.lid(annex.west,annex.east,court,annex.south,annexRoof,clay,MEMBRANE)
  s.g.cap(outlineAt(s.grid,drumPlan),[],drumRoof,clay,MEMBRANE)
}
// Free-standing screens across each wing. Both faces are visible above
// the lower roofs, unlike the flush runs over the outside walls.
function crossWall(s:Section,from:number,to:number,v:number,y:number,top:number,band:number,detail:boolean) {
  s.block(from,to,y,band,v-.17,v+.17,tan,SANDED)
  s.block(from,to,band,top,v-.2,v+.2,cream,SANDED)
  s.block(from,to,top-.05,top+.012,v-.24,v+.24,cream,SANDED)
  if(!detail)return
  const n=Math.round((to-from)/unit)
  for(const side of [s.turn(0,v,0),s.turn(from+to,v,Math.PI)])
    for(let i=1;i<n;i++){
      const x=from+(to-from)*i/n
      side.face(x-.011,x+.011,y+.1,band,.176,seam)
      if(top-band>.8)side.face(x-.009,x+.009,band,top-.06,.206,grout)
    }
}

// One of four fan sets. The discharge box feeds the central plenum by a
// tapering duct, with a vertical stack on the other side of the casing.
function fanSet(s:Section,o:{pad:[number,number,number,number],floor:number,casing:[number,number],stack:[number,number],
  tip:number,plenum:number,top:number},detail:boolean) {
  const {pad:[u,w,v,d],floor,casing:[x,z],stack:[a,b],tip,plenum,top}=o
  s.block(u,w,floor-.05,floor+.36,v,d,'#cdbfa6',SANDED)
  const y=floor+.36
  const middle=(tip+plenum)/2,dir=Math.sign(plenum-tip)
  const h=top-y
  s.box(x,y+.09,z,2.12,.18,2.3,shadow)
  s.box(x,y+.52*h,z,2.02,.94*h,2.24,casing,ALUMINUM)
  // Tapered connection, wider at the plenum.
  const p=(end:number,side:number,high:number)=>{
    const wide=end===plenum?1.42:.86
    return s.at(end,high?top+(end===plenum?.28:-.12):y+.35+(end===plenum?0:.1),z+side*wide)
  }
  const l=dir>0?tip:plenum,r=dir>0?plenum:tip,{g}=s
  g.quad(p(l,-1,1),p(l,1,1),p(r,1,1),p(r,-1,1),steel,ALUMINUM)
  g.quad(p(r,1,0),p(r,1,1),p(l,1,1),p(l,1,0),steel,ALUMINUM)
  g.quad(p(l,-1,0),p(l,-1,1),p(r,-1,1),p(r,-1,0),steel,ALUMINUM)
  g.quad(p(l,-1,0),p(r,-1,0),p(r,1,0),p(l,1,0),'#7e8385',ALUMINUM)
  // The bend from the casing into the round stack.
  const reach=(z+b)/2
  s.box((x+a)/2,y+.62*h,reach,1.28,.66*h,Math.abs(z-b),casing,ALUMINUM)
  s.post(a,y,b,1.05,.3,shadow,18)
  s.post(a,y+.3,b,.93,top+2.42-y-.3,casing,22,.93,ALUMINUM)
  s.post(a,top+2.36,b,.98,.1,'#bdbab0',22)
  s.post(a,top+2.47,b,.84,.012,'#22292a',22)
  if(!detail)return
  for(const f of [.35,.68])s.post(a,y+.3+(top+2.1-y)*f,b,.955,.06,'#a9a79e',22)
  s.box(x-dir*1.03,y+.45*h,z,.05,.6*h,1.5,'#8d918d',LOUVER)
  s.box(middle,(y+floor)/2+.33,z,.14,.64,1.72,'#70767a')
  for(const f of [.25,.5,.75]){
    const c=tip+(plenum-tip)*f,wide=.86+.56*f
    s.box(c,top-.12+.4*f+.012,z,.06,.03,2*wide,'#8b9294')
  }
}
function plenum(s:Section,u:number,w:number,v:number,d:number,floor:number,top:number,detail:boolean) {
  s.block(u,w,floor+.95,top,v,d,steel,ALUMINUM)
  const n=Math.round((d-v)/1.95)
  for(let i=0;i<=n;i++){
    const z=v+(d-v)*i/n
    if(i%2===0)for(const x of [u+.25,w-.25])s.box(x,floor+.49,z+(i===0?.1:i===n?-.1:0),.14,.98,.14,'#6e7476')
    if(detail)s.box((u+w)/2,(top+floor+.95)/2,Math.min(d-.03,Math.max(v+.03,z)),w-u+.06,top-floor-.92,.06,'#8b9294')
  }
}
const vent=(s:Section,x:number,z:number,y:number,w:number,d:number,h:number)=>{
  s.box(x,y+h*.4,z,w*.84,h*.8,d*.84,'#b7b3a7')
  s.box(x,y+h*.88,z,w,h*.24,d,'#dedacd',ALUMINUM)
}
// Scuttle with a guard rail on the outer side.
function hatch(s:Section,x:number,z:number,y:number,w:number,d:number) {
  s.box(x,y+.17,z,w,.34,d,'#b7836f',SANDED)
  s.box(x,y+.36,z,w+.09,.05,d+.09,'#c99684',ALUMINUM)
}
function railing(s:Section,points:[number,number][],y:number) {
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i]
    for(const h of [.55,1.06])s.pipe([a,y+h,b],[c,y+h,d],.024,'#97786c',5)
    s.pipe([c,y,d],[c,y+1.06,d],.024,'#97786c',5)
  }
  const [a,b]=points[0]
  s.pipe([a,y,b],[a,y+1.06,b],.024,'#97786c',5)
}

export function roofs(s:Section,t:Section,detail:boolean) {
  membranes(s,t)
  const inside=mainRoof+.05
  // Long wing. The open well holds four fan sets on two pairs of plinths.
  for(const u of [well.west,well.east])
    crossWall(s.turn(u,0,Math.PI/2),north+.2,court-.2,0,mainRoof-.05,screenTop,screenTop-.31,detail)
  plenum(s,21.5,25.02,-19.05,-3,inside,39.94,detail)
  s.block(23,24.1,inside+1.1,39.94,-20.75,-19.05,steel,ALUMINUM)
  for(const [pad,x,a,tip,join] of [
    [[12.9,17.6],15.75,16.03,16.7,21.5],[[28.4,33.4],30.8,30.42,29.85,25.02],
  ] as [[number,number],number,number,number,number][]){
    fanSet(s,{pad:[...pad,-19.35,-12.4],floor:inside,casing:[x,-17.2],stack:[a,-14],tip,plenum:join,top:39.62},detail)
    fanSet(s,{pad:[...pad,-9.55,-2.95],floor:inside,casing:[x,-5.15],stack:[a,-8.5],tip,plenum:join,top:39.62},detail)
  }
  for(const [x,z] of [[13.2,-21.2],[32.9,-21.1],[13.2,-1],[32.8,-1]])vent(s,x,z,mainRoof,1.35,1,2.55)
  // South wing, one storey lower, with a smaller set of the same plant.
  crossWall(t,tWest+.2,tCourt-.2,well.turned,turnRoof-.05,turnScreen,35.28,detail)
  const low=turnRoof+.03
  plenum(t,-15.05,-11.7,10.75,22.1,low,35.55,detail)
  t.block(-13.9,-13.15,low+1.1,35.55,9.3,10.75,steel,ALUMINUM)
  for(const [pad,x,a,tip,join] of [
    [[-22,-18.15],-19.9,-19.15,-19.05,-15.05],[[-9.4,-5.5],-6.95,-7.62,-7.85,-11.7],
  ] as [[number,number],number,number,number,number][]){
    fanSet(t,{pad:[...pad,8.95,15.1],floor:low,casing:[x,13.65],stack:[a,10.55],tip,plenum:join,top:35},detail)
    fanSet(t,{pad:[...pad,15.55,21.6],floor:low,casing:[x,20],stack:[a,17],tip,plenum:join,top:35},detail)
  }
  for(const [x,z] of [[-23,5.55],[-2,5.6]])vent(t,x,z,turnRoof,1.7,.9,2.2)
  for(const [x,z] of [[-2.55,9.9],[-2.5,21.95],[-10.7,9.5]])vent(t,x,z,turnRoof,1.05,1.05,.92)
  crownParapets(s,t,detail)
  hatch(s,42.75,-14,mainRoof,1.55,1.75)
  hatch(t,-14.4,38.8,turnRoof,1.75,1.55)
  // White walkway membrane across the lower south roof, new in 2026.
  t.lid(-14.75,-13.2,24.7,37.9,turnRoof+.018,'#d9d7cf',SANDED)
  if(!detail)return
  railing(s,[[43.6,-14.9],[44.7,-14.9],[44.7,-13.05],[43.6,-13.05]],mainRoof)
  railing(t,[[-15.3,39.7],[-15.3,40.75],[-13.5,40.75],[-13.5,39.7]],turnRoof)
  for(const [u,v,w,d,h] of [[21.3,-12.55,14.2,-12.55,1.16],[25.2,-9.7,29.4,-9.7,1.05]])
    duct(s,u,v,w,d,mainRoof+h-.3,.32,.3,'#bdb9ae')
  for(const [x,z] of [[7.3,-18.6],[8.1,-18.7],[37.6,-18.2],[45,-1.9],[45.9,-1.9],[42.2,-6.2]])exhaust(s,x,z,mainRoof,.085,.42)
  for(const [x,z] of [[-23.2,30],[-23.2,31.1],[-6.2,28.6],[-6,32.2],[-10.3,32.5]])exhaust(t,x,z,turnRoof,.085,.42)
  for(const [x,z] of [[34.5,17.3],[36.2,9.2],[45.6,9.5]])exhaust(s,x,z,annexRoof,.085,.4)
}
// Kerbs around the drum roof, where it meets both wings, and two small
// condensing units shown on the 2026 image between lantern and long wing.
function crownParapets(s:Section,t:Section,detail:boolean) {
  s.block(west,west+.42,drumRoof-.1,mainCap+.02,-13.3,court-.1,cream,SANDED)
  t.block(-13.4,tCourt,drumRoof-.1,turnScreen-.02,tNorth-.02,tNorth+.36,cream,SANDED)
  for(const [x,z,w] of [[-2.35,-10.15,2],[1.85,-9.6,1.75]]){
    s.box(x,drumRoof+.12,z,w+.2,.2,1.5,shadow)
    s.box(x,drumRoof+.63,z,w,.84,1.3,'#8f9a90',ALUMINUM)
    if(!detail)continue
    s.post(x,drumRoof+1.05,z,.44,.05,'#3b4342',14)
    s.box(x,drumRoof+.63,z+.66,w*.86,.6,.03,'#69736c',LOUVER)
  }
}
