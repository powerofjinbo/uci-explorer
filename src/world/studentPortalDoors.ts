import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,type Batch,BUFF_BLOCK,CHECK_TILE,GLASS,LIGHT,SANDED,SMOKED_GLASS} from './mesh'
import {capstone,graphite,ink,straw,sconce,reveal} from './studentDetails'
import {centralDoor} from './studentMainPlan'
import {terraceY as floor} from './studentSouthPlan'

const paint='#24375d',gold='#edba5f',metal='#abaeab'
const half=2.509,leaf=1.041,glass=-.31,transom=1.425,head=1.823

// Keep the view through the dark blue doors separate from the glazed
// transom. A short recess catches the threshold, floor and ceiling behind
// the glass. It closes before the public circulation space upstairs.
function lobby(door:Section){
  const low=floor-.035,back=-3.84
  door.block(-half,half,low,floor-.002,back,glass,'#897966',SANDED)
  door.block(-half,half,head,head+.061,back,glass,'#8c806f')
  door.face(-half,half,low,head,back,'#25262b')
  for(const k of [-1,1]){
    door.box(k*(half+.066),(low+head)/2,back/2,.139,head-low,-back,'#936d4a',BUFF_BLOCK)
    door.box(k*1.084,head-.027,-1.417,.348,.034,.12,'#ecd4a8',LIGHT)
  }
}

function direction(door:Section,text?:Inscriptions){
  const center=1.663,height=.202
  // A four-tile return at each end of the two-colour direction sign.
  for(const side of [-1,1]){
    const x=side*center,l=side*half
    door.face(Math.min(x,l),Math.max(x,l),head,head+2*height,.017,gold,CHECK_TILE,4,2)
  }
  for(const j of [0,1]){
    const y=head+height*(j+.5)
    door.box(0,y,.053,2*center,height,.123,j?gold:paint,ALUMINUM)
  }
  if(!text)return
  const title=(x:number,y:number,name:string,width:number,color:string)=>
    text.put(door.at(x,head+height*y,.124),door.grid.angle,name,width,.182,color)
  title(0,1.52,'WEST FOOD COURT',1.29,ink)
  title(-1.023,.51,'TERRACE LOBBY',1.01,gold)
  title(.598,.51,'CRYSTAL COVE AUDITORIUM',1.811,gold)
}

function leaves(door:Section){
  const post=(x:number,b:number,y:number,w:number,d:number,color=paint)=>
    door.box(x,(b+y)/2,glass+.026,w,y-b,d,color,ALUMINUM)
  for(const x of [-half+.041,half-.041])post(x,floor,head,.087,.175)
  for(const x of [-leaf,leaf])post(x,floor,head,.147,.197)
  for(const x of [-leaf*2,leaf*2])post(x,floor,transom,.096,.168)
  for(const y of [head-.041,transom-.008])door.box(0,y,glass+.026,2*half,.086,.181,paint,ALUMINUM)
  door.box(0,floor+.015,glass+.113,2*leaf*2,.027,.371,metal,ALUMINUM)
  for(const k of [-1,1]){
    const u=(leaf*2+half)/2
    door.box(k*u,floor+.062,glass+.046,half-2*leaf,.124,.104,paint,ALUMINUM)
  }
  for(const j of [-2,-1,0,1]){
    const x=(j+.5)*leaf,w=leaf-.027
    const latch=j%2===0?1:-1
    for(const k of [-1,1])post(x+k*(w-.181)*.5,floor+.016,transom,.181,.162)
    for(const [y,d] of [[floor+.133,.219],[transom-.122,.182]])
      door.box(x,y,glass+.025,w-.34,d,.16,paint,ALUMINUM)
    const pull=x+latch*(w*.5-.095)
    const hinge=x-latch*(w*.5-.022)
    for(const y of [floor+.28,transom-.245])
      door.post(hinge,y-.077,glass+.116,.014,.153,metal,6)
    for(const y of [floor+.772,floor+1.167])
      door.pipe([pull,y,glass+.102],[pull,y,glass+.189],.015,metal)
    door.pipe([pull,floor+.766,glass+.188],[pull,floor+1.173,glass+.188],.016,metal,8)
    door.box(x,floor+.955,glass-.074,.746,.054,.051,graphite,ALUMINUM)
    door.box(x,transom-.039,glass+.108,.053,.036,.023,ink,ALUMINUM)
  }
}

export function portalDoors(s:Section,detail:boolean,text?:Inscriptions,film?:Batch){
  const door=s.turn(centralDoor,0,-Math.PI/2)
  door.block(-half,half,head,3.617,-.596,0,straw,BUFF_BLOCK)
  for(const k of [-1,1])door.box(k*2.706,1.496,-.124,.402,4.091,.327,capstone)
  const clear=detail&&film
  const layer=clear?new Section(clear,door.grid):door
  layer.face(-half,half,floor+.006,head,glass,clear?'#65767a':'#253541',clear?SMOKED_GLASS:GLASS,4)
  if(clear)lobby(door)
  direction(door,text)
  if(!detail)return
  reveal(door,-half,half,floor,head,-glass+.08,straw)
  leaves(door)
  // The other sconce belongs to the projecting food court frontage.
  sconce(door,4.836,2.29)
  door.box(4.534,1.023,.012,.187,.122,.038,ink,ALUMINUM)
}
