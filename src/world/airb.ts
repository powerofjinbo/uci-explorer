import {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,SANDED,STACK_BRICK,type Batch} from './mesh'
import {airbGrid} from './surveySites'
import {aluminium,attic,bank,brickPier,brown,header,painted,rack} from './airbBays'
import {cap,coping,depth,east,eastBays,frontBays,glass,head,lintel,north,shadeY,
  sideBays,south,threshold,west,type Bay} from './airbPlan'
import {airbPortal} from './airbPortal'
import {sign} from './airbSite'
import {airbRoof} from './airbRoof'

// Major piers stand forward of the windows, with a much thinner mullion
// between the halves of each bay. The core breaks the brick line once,
// over the west entrance. Both big windows at its right wrap the corner.
function elevation(t:Section,f:Section|undefined,start:number,end:number,
    bays:Bay[],detail:boolean,corner:'left'|'right'|'neither'){
  function pier(l:number,r:number){
    if(l>=r)return
    if(r-l<1){
      t.block(l,r,14.6,lintel[2],-.082,.187,brown,STACK_BRICK)
    }else brickPier(t,l,r,l!==start||corner==='left',r!==end||corner==='right')
    painted(t,l,r,cap,lintel[3])
  }
  let x=start
  for(const [i,bay] of bays.entries()){
    pier(x,bay[0])
    bank(t,f,bay,4*i+3,detail,{corner:corner==='left'&&i===0||corner==='right'&&i===bays.length-1})
    x=bay[1]
  }
  pier(x,end)
  attic(t,start,end,detail)
}

function entry(t:Section,f:Section|undefined,detail:boolean){
  const {a,b}=threshold
  elevation(t,f,north,a,[frontBays[0]],detail,'neither')
  elevation(t,f,b,south,[frontBays[1]],detail,'right')
  // Returns at the sides of the recess are visible from the door.
  t.turn(a,0,-Math.PI/2).face(-depth,0,14.6,lintel[2],0,'#b7a489',STACK_BRICK)
  t.turn(b,0,Math.PI/2).face(0,depth,14.6,lintel[2],0,'#b7a489',STACK_BRICK)
  header(t,north,a,detail,true)
  header(t,b,south,detail,true)
  bank(t,f,[glass.a,glass.b],12,detail,{core:true,door:true})
  painted(t,a,glass.a,head,lintel[3])
  painted(t,glass.b,b,head,lintel[3])
  attic(t,a,b,detail)
  airbPortal(t,f,detail)
}

export function airb(g:Batch,text?:Inscriptions,film?:Batch){
  const t=new Section(g,airbGrid),f=film&&new Section(film,airbGrid),detail=!!text
  const front=t.turn(west,0,Math.PI/2),back=t.turn(east,0,-Math.PI/2)
  const side=t.turn(0,south)
  entry(front,f?.turn(west,0,Math.PI/2),detail)
  elevation(side,f?.turn(0,south),west,east,sideBays,detail,'left')
  elevation(back,f?.turn(east,0,-Math.PI/2),-south,-north,eastBays,detail,'neither')
  header(side,west-depth,east+depth,detail,true)
  header(back,-south,-north,detail,true)
  // The brick on the last bay turns the corner in front of the recessed
  // upper floor. The opposite corner has a glass-to-glass return.
  brickPier(side,east,east+depth,false,false)
  brickPier(back,-south-depth,-south,false,false)
  t.box(west,25.52,south,.082,15.774,.082,aluminium,ALUMINUM)
  for(const y of [shadeY[1],shadeY[2]])rack(side,west-.816,west,y,detail)

  const rear=t.turn(0,north,Math.PI)
  rear.face(-east, -west,14.6,coping-.048,0,'#bcb8af',SANDED)
  for(const [l,r] of [[-east-depth,-east],[-west,-west+depth]]){
    rear.face(l,r,14.6,lintel[2],0,brown,STACK_BRICK)
  }
  airbRoof(t,detail)
  if(text){
    const board=t.turn(...sign,Math.PI/2)
    const departments=[
      '↑','Academic Testing Center','Division of Teaching','Excellence & Innovation',
      'Civil & Environmental','Engineering','Classroom Technology','Support',
      'Institute of Transportation','Studies','Public Health',
    ]
    departments.forEach((line,i)=>{
      const w=Math.min(.766,line.length*.0321)
      text.put(board.at(w/2-.383,18.621-.0763*i,.096),board.grid.angle,line,w,.076,'#eff5ff')
    })
  }
  for(const [s,x] of [[front,9.509],[back,-9.222]] as const){
    text?.put(s.at(x,30.934,depth+.019),s.grid.angle,'653',.392,.208,'#42332a')
  }
}
