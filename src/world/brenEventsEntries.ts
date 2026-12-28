import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,SANDED,shade} from './mesh'
import type {XY} from './surveySites'
import {concrete,film as clear,glass,interior,ivory,joints,metal,plate,sheet,shell,stucco} from './brenEventsForm'
import {brenEventsEast,brenEventsLevels as level,brenEventsNortheast,brenEventsNorthwest} from './brenEventsPlan'
import type {GatewayShell} from './gatewayHumanitiesShell'

// Mullion stations from the left jamb, and the bays that hold double doors.
// The third set follows the module of the other two; it has no photograph.
export type BrenEventsFront={glass:XY[],face:XY[],stops:number[],doors:number[],lamps:number[],joints:number[]}
const east=brenEventsEast,northeast=brenEventsNortheast,northwest=brenEventsNorthwest
export const brenEventsFronts:Record<'east'|'northeast'|'northwest',BrenEventsFront>={
  east:{glass:[[east.a,east.glass],[east.b,east.glass]],face:[[east.a,east.front],[east.b,east.front]],
    stops:[0,1.15,3.17,5.19,7.21,9.23,10.21],doors:[1,2,3,4],lamps:[.67,3.63,6.59,9.55],joints:[5.13]},
  northeast:{glass:[[northeast.glass,northeast.a],[northeast.glass,northeast.b]],face:[[northeast.front,northeast.a],[northeast.front,northeast.b]],
    stops:[0,.94,2.96,4.98,7,7.82],doors:[1,2,3],lamps:[.95,3.91,6.87],joints:[3.85]},
  northwest:{glass:[[northwest.glass,northwest.a],[northwest.glass,northwest.b]],face:[[northwest.front,northwest.a],[northwest.front,northwest.b]],
    stops:[0,.7,2.72,4.74,6.76,8.78,10.8,11.5],doors:[2,3,4],lamps:[1.31,4.27,7.23,10.19],joints:[5.75]},
}
export const brenEventsDoor={head:.41,transom:.46,bars:[-.2,-.72,-1.02,-1.27],glass:[-1.68,.27] as [number,number],pull:[-1.16,-.89] as [number,number],stile:.165}

function leaf(e:GatewayShell,f:GatewayShell,a:number,b:number,meets:1|-1){
  const {head,bars,glass:[lo,hi],pull,stile}=brenEventsDoor,back=-.07,front=-.015,low=level.door+.015
  const [l,r]=[a+stile,b-stile]
  for(const [x,y] of [[a,l],[r,b]])e.bar(x+.004,y-(y===b?.004:0),low,head,back,front,metal,ALUMINUM)
  for(const [y,h] of [[low,lo],[hi,head]])e.bar(l,r,y,h,back,front,metal,ALUMINUM,false)
  for(const y of bars)e.bar(l,r,y-.017,y+.017,back+.01,front-.004,'#40506a',ALUMINUM,false)
  f.chord(l,r,lo,hi,-.045,clear,GLASS)
  // Square pull handle beside the meeting stile.
  const t=meets>0?b-.1:a+.1,k=e.station(t),x=meets*-.05
  k.pipe([0,pull[0],front],[0,pull[0],.05],.011,'#c9cbc9',7)
  k.pipe([0,pull[1],front],[0,pull[1],.05],.011,'#c9cbc9',7)
  k.pipe([0,pull[0],.05],[0,pull[1],.05],.012,'#c9cbc9',7)
  k.block(Math.min(0,x),Math.max(.002,x+.002),pull[0]-.02,pull[1]+.02,front,front+.006,'#8d9396',ALUMINUM)
}

function storefront(s:Section,film:Section|undefined,q:BrenEventsFront,detail:boolean){
  const e=shell(s,q.glass,detail),l=e.line.length,{transom,head}=brenEventsDoor,floor=level.door,top=level.soffit
  if(!film){
    e.face(0,l,floor,top,-.03,glass,GLASS,1.04)
    for(const t of q.stops)e.chord(Math.max(0,t-.05),Math.min(l,t+.05),floor,top,.01,metal,ALUMINUM)
    e.chord(0,l,head,transom+.05,.012,metal,ALUMINUM)
    return
  }
  const f=shell(film,q.glass,true)
  for(let i=1;i<q.stops.length;i++){
    const a=q.stops[i-1]+.05,b=q.stops[i]-.05
    f.chord(a,b,transom+.04,top-.06,-.045,clear,GLASS)
    if(q.doors.includes(i-1)){
      const m=(a+b)/2
      leaf(e,f,a,m,1)
      leaf(e,f,m,b,-1)
    }else{
      // Fixed sidelight with one rail at handle height.
      f.chord(a,b,floor+.06,transom-.03,-.045,clear,GLASS)
      e.bar(a,b,-.79,-.73,-.08,0,metal,ALUMINUM,false)
      e.bar(a,b,floor,floor+.07,-.08,.005,metal,ALUMINUM,false)
    }
  }
  for(const [i,t] of q.stops.entries())e.stud(t+(i===0?.05:i===q.stops.length-1?-.05:0),.1,floor,top,-.1,.02,metal,ALUMINUM)
  e.bar(0,l,head,transom+.05,-.1,.018,metal,ALUMINUM,false)
  e.bar(0,l,top-.07,top,-.1,.018,metal,ALUMINUM,false)
  e.bar(0,l,floor-.01,floor+.012,-.12,.06,'#8b8b86',ALUMINUM,false)
  // Lobby behind the doors: walls, lit ceiling and inner opening.
  interior(e,.02,l-.02,floor+.004,top-.02,.1,5.2)
  const inner=e.station(l/2,-5.18)
  inner.face(-l*.3,l*.3,floor+.01,.32,0,'#3d3a36')
  for(let x=-l/2+1.3;x<l/2-.6;x+=2.4)for(const v of [-1.5,-3.5]){
    const k=e.station(l/2+x,v)
    k.block(-.6,.6,top-.06,top-.03,-.15,.15,'#fff0d0',LIGHT)
  }
}

function entrance(s:Section,film:Section|undefined,q:BrenEventsFront,detail:boolean){
  const e=shell(s,q.face,detail),l=e.line.length,deep=Math.hypot(q.face[0][0]-q.glass[0][0],q.face[0][1]-q.glass[0][1])
  storefront(s,film,q,detail)
  // Fascia, soffit and the paved recess below it.
  stucco(e,0,l,level.soffit,level.low-.1,level.band)
  joints(e,q.joints,level.soffit,level.low-.1)
  e.deck(0,l,-deep,0,level.soffit,ivory,SANDED,false)
  plate(s,[q.glass[0],q.face[0],q.face[1],q.glass[1]],level.door,concrete,EXPOSED)
  e.face(0,l,-2.7,level.door,0,shade(concrete,.9),EXPOSED)
  if(!detail)return
  for(const t of q.lamps){
    const k=e.station(t,-1.15),y=level.soffit
    k.box(0,y-.055,0,.62,.11,.62,'#e6d9b6')
    sheet(k,[[-.24,y-.113,-.24],[.24,y-.113,-.24],[.24,y-.113,.24],[-.24,y-.113,.24]],[0,-1,0],'#fff0cf',LIGHT)
  }
}
export function brenEventsEntries(s:Section,film:Section|undefined,detail:boolean){
  for(const q of Object.values(brenEventsFronts))entrance(s,film,q,detail)
}
