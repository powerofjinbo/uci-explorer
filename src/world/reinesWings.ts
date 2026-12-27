import type {Section} from './construction'
import {ALUMINUM,GLASS,SANDED} from './mesh'
import type {XY} from './surveySites'
import {elevation,panelJoints,type Elevation} from './reinesWall'
import {annex,annexCap,annexRoof,chamfer,court,cream,deep,dock,drumCap,drumRoof,east,endWindows,floors,footing,
  frame,glass,grout,head,mainCap,mainRoof,north,northWindows,pitch,screenTop,seam,southWindows,step,tan,tCourt,tNorth,
  tSouth,tStep,tWest,turnCap,turnEastWindows,turnNorthWindows,turnRoof,turnScreen,turnSouthWindows,turnWestWindows,
  unit,well,west,steel,shadow} from './reinesPlan'

// Walk the perimeter with the outside on the right of +v.
export function side(s:Section,from:XY,to:XY):[Section,number] {
  const dx=to[0]-from[0],dz=to[1]-from[1]
  return [s.turn(...from,Math.atan2(dz,dx)),Math.hypot(dx,dz)]
}
const upper=(at:number[],from=1,to=6,low:Elevation['storeys'][number]={floor:floors[0],at:[]})=>
  [...(from===0?[]:[low]),...floors.slice(Math.max(1,from),to).map(floor=>({floor,at}))]
const mainScreen=screenTop-.31,turnBand=35.28

export function mainWing(s:Section,detail:boolean) {
  const roof=mainRoof-.01
  const parapet=(from:number,to:number)=>({from,to,y:roof-.02,top:mainCap})
  const screen=(from:number,to:number)=>({from,to,y:roof-.02,top:screenTop,band:mainScreen})
  const wall=(from:XY,to:XY,e:Omit<Elevation,'length'|'roof'>)=>{
    const [t,length]=side(s,from,to)
    elevation(t,{length,roof,...e},detail)
    return t
  }
  // North side on the physics walk. The plaza storey has taller lights that
  // run up to the underside of its spandrel.
  {
    const a=step-well.east,b=step-well.west,L=step-west
    wall([step,north],[west,north],{storeys:upper(northWindows).map((q,i)=>i===1?{...q,tall:true}:q),
      crowns:[parapet(0,a),screen(a,b),parapet(b,L)]})
  }
  // The rotunda front covers the lower part of this return.
  wall([west,north],[west,court],{storeys:[{floor:floors[1],at:[]},{floor:floors[2],at:[]},
    ...floors.slice(3).map(floor=>({floor,at:[2.9]}))],
    crowns:[parapet(0,court-north)],ends:[.045,0],joints:[1.23,4.57,7.9]})
  // The annex covers the two lowest rows east of the dock.
  {
    const L=east-west,a=well.west-west,b=well.east-west
    const clear=southWindows.filter(x=>x+west<annex.west-.9)
    const door=southWindows[10]
    wall([west,court],[east,court],{storeys:[{floor:floors[0],at:[]},{floor:floors[1],at:clear},
      {floor:floors[2],at:southWindows.filter(x=>x!==door)},...floors.slice(3).map(floor=>({floor,at:southWindows}))],
      crowns:[parapet(0,a),screen(a,b),parapet(b,L)],ends:[0,.045],joints:southWindows.map(x=>x+unit/2).slice(0,-1)})
    roofDoor(s,west+door)
  }
  wall([east,court],[east,-10.24],{storeys:upper(endWindows),crowns:[parapet(0,10.33)]})
  wall([east,-10.24],[48.1,-10.24],{storeys:upper([2.13]),crowns:[parapet(0,east-48.1)],ends:[.045,0]})
  wall([48.1,-10.24],[48.1,-12],{storeys:upper([]),crowns:[parapet(0,1.76)],ends:[0,0]})
  wall([step,-15.74],[step,north],{storeys:upper([4.11]),crowns:[parapet(0,-15.74-north)],ends:[0,.045]})
}
// A single service door opens from the third laboratory floor to the
// lower roof. It stands in one of the regular window bays.
function roofDoor(s:Section,x:number) {
  const y=annexRoof,v=court
  s.box(x,y+1.13,v+.03,1.31,2.27,.08,deep,SANDED)
  s.box(x,y+1.09,v+.075,1.02,2.13,.035,'#7f7f77',ALUMINUM)
  s.box(x+.37,y+1.05,v+.12,.045,.13,.07,steel,ALUMINUM)
}

export function turnedWing(s:Section,detail:boolean) {
  const roof=turnRoof-.01
  const parapet=(from:number,to:number)=>({from,to,y:roof-.02,top:turnCap})
  const screen=(from:number,to:number)=>({from,to,y:roof-.02,top:turnScreen,band:turnBand})
  const wall=(from:XY,to:XY,e:Omit<Elevation,'length'|'roof'>)=>{
    const [t,length]=side(s,from,to)
    elevation(t,{length,roof,...e},detail)
  }
  // The canopy hides two lights on the lowest upper floor. The wall stays
  // blank at plaza level, above and beneath the portico.
  // Distances were measured from the meeting line with the drum.
  const shift=tCourt+13.26
  const lights=turnNorthWindows.map(x=>x+shift)
  wall([tCourt,tNorth],[tWest,tNorth],{storeys:floors.slice(1,5).map((floor,i)=>({floor,
    at:lights.slice([5,2,0,0][i])})),
    crowns:[screen(0,tCourt-tWest)],ends:[0,.045],joints:panelJoints(lights,tCourt-tWest)})
  wall([tWest,tNorth],[tWest,tStep],{storeys:upper(turnWestWindows,1,5),
    crowns:[screen(0,well.turned+.2-tNorth),parapet(well.turned+.2-tNorth,tStep-tNorth)]})
  wall([tWest,tStep],[-15.84,tStep],{storeys:upper(turnSouthWindows,1,5),crowns:[parapet(0,-15.84-tWest)],ends:[.045,0]})
  wall([-12.1,41.1],[-10.35,41.1],{storeys:upper([],1,5),crowns:[parapet(0,1.75)],ends:[0,0]})
  wall([-10.35,41.1],[-10.35,tSouth],{storeys:upper([1.67],1,5),crowns:[parapet(0,tSouth-41.1)],ends:[0,.045]})
  wall([-10.35,tSouth],[tCourt,tSouth],{storeys:upper([1.66,5.12,8.58],1,5),crowns:[parapet(0,10.25)]})
  const a=tSouth-well.turned-.2
  wall([tCourt,tSouth],[tCourt,tNorth],{storeys:upper(turnEastWindows,1,5),
    crowns:[parapet(0,a),screen(a,tSouth-tNorth)],ends:[.045,0]})
}

// The two courtyard walls are joined by a splayed bay with a continuous
// band of glass on each floor. Its rhythm repeats that of the rotunda.
export function splay(s:Section,detail:boolean) {
  const [t,L]=side(s,...chamfer)
  t.face(0,L,footing,drumRoof,-.62,shadow)
  t.face(0,L,footing,floors[1]-pitch+head,0,tan,SANDED)
  t.block(0,L,floors[1]-pitch+head,floors[1],-.4,.03,cream,SANDED)
  for(const floor of floors.slice(1)){
    const top=floor+head,n=6
    t.lid(0,L,-.5,.03,floor+.004,cream,SANDED)
    t.face(0,L,floor,top,-.5,glass,GLASS,n)
    for(let i=0;i<=n;i++){
      const x=L*i/n,w=i===0||i===n?.34:.21
      t.box(Math.min(L-w/2,Math.max(w/2,x)),floor+head/2,-.23,w,head,.51,cream,SANDED)
    }
    t.box(L/2,floor+2.43,-.24,L,.22,.44,cream,SANDED)
    t.block(0,L,top,floor===floors[5]?drumCap:floor+pitch,-.52,.03,cream,SANDED)
    if(detail)for(let i=0;i<n;i++)t.box(L*(i+.5)/n,floor+.05,-.46,L/n-.2,.06,.06,frame,ALUMINUM)
  }
  t.block(-.02,L+.02,drumCap-.05,drumCap+.012,-.55,.055,cream,SANDED)
  if(detail)t.face(0,L,drumCap-.36,drumCap-.335,.036,grout)
}

// The low building behind the main wing stands on the service court. A
// loading platform 0.9 m above the asphalt runs along its west wall.
export function lowWing(s:Section,detail:boolean) {
  const {west:a,east:b,south:v}=annex
  for(const [from,to] of [[[a,court],[a,v]],[[a,v],[b,v]],[[b,v],[b,court]]] as [XY,XY][]){
    const [t,L]=side(s,from,to)
    t.face(.05,L-.05,footing,annexRoof,-.3,shadow)
    t.face(0,L,footing,annexCap-.9,0,tan,SANDED)
    t.block(-.045,L+.045,floors[1]-1.08,floors[1],-.1,.045,cream,SANDED)
    t.block(-.045,L+.045,annexCap-1.08,annexCap,-.34,.045,cream,SANDED)
    t.block(-.057,L+.057,annexCap-.05,annexCap+.012,-.37,.07,cream,SANDED)
    if(!detail)continue
    const n=Math.round(L/unit)
    for(let i=1;i<n;i++){
      const x=L*i/n
      t.face(x-.011,x+.011,footing,annexCap-1.08,.006,seam)
      for(const [y,h] of [[floors[1]-1.08,floors[1]],[annexCap-1.08,annexCap-.06]])t.face(x-.009,x+.009,y,h,.051,grout)
    }
    t.face(-.045,L+.045,annexCap-.36,annexCap-.335,.051,grout)
  }
  const edge=25.72
  s.block(edge,a-.02,footing,dock,.4,v,'#b7b2a6',SANDED)
  s.box(edge+.09,dock-.09,(v+.4)/2,.24,.19,v-.4,'#a39d90')
  if(!detail)return
  for(let i=0;i<=7;i++)s.box(edge+.12,dock+.52,1.6+i*3.2,.045,1.04,.045,steel,ALUMINUM)
  for(const h of [.55,1.04])s.box(edge+.12,dock+h,12.8,.04,.04,22.45,steel,ALUMINUM)
}
