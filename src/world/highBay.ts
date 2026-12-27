import type {Inscriptions} from './craft'
import {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LIGHT,PLINTH_BLOCK,SANDED,type Batch} from './mesh'
import {highBayGrid} from './surveySites'
import {east,manDoors,north,returnU,returnV,rim,rollingDoor,sill,south,upperSill,west} from './highBayPlan'
import {highBayRoof} from './highBayRoof'
import {highBayStair,highBayYard} from './highBayYard'

const block='#bca595',joint='#806c61',frame='#624542',gray='#8e8982',zinc='#c5c2b9'
const foot=10.36,head=rim-.062
type Opening={a:number,b:number,low:number,high:number,depth:number,kind:'pair'|'single'|'roll'}

// The north-west survey resolves two distinct recesses. Only the exterior
// is drawn. Frame profiles, paint and small door lights are approximations.
function opening(t:Section,o:Opening,detail:boolean){
  const {a,b,low,high,kind}=o,p=t.at,z=-o.depth
  const x=(a+b)/2,w=b-a,h=high-low,y=(low+high)/2
  t.g.quad(p(a,low,z),p(a,high,z),p(a,high,0),p(a,low,0),block,PLINTH_BLOCK)
  t.g.quad(p(b,low,0),p(b,high,0),p(b,high,z),p(b,low,z),block,PLINTH_BLOCK)
  t.g.quad(p(a,high,z),p(b,high,z),p(b,high,0),p(a,high,0),'#9a8676',SANDED)
  t.lid(a,b,z,.034,low,'#afa99d',EXPOSED)
  t.face(a,b,low,high,z,kind==='roll'?'#a9a399':frame,ALUMINUM)
  for(const u of [a+.045,b-.045])t.box(u,y,z+.04,.09,h,.11,frame,ALUMINUM)
  t.box(x,high-.047,z+.046,w,.094,.114,frame,ALUMINUM)
  t.box(x,high+.084,.015,w+.23,.166,.125,'#d2bba5',SANDED)
  if(kind==='roll'){
    t.box(x,low+.058,z+.037,w-.16,.116,.105,'#555353',ALUMINUM)
    if(!detail)return
    for(let i=1;i<50;i++){
      const level=low+.053+i*(h-.16)/50
      t.face(a+.09,b-.09,level-.006,level+.006,z+.004,'#766e67')
      if(i%5===0)t.box(x,level-.013,z+.018,w-.18,.027,.045,zinc,ALUMINUM)
    }
    for(const u of [a+.179,b-.179])t.box(u,y,z+.023,.045,h-.17,.058,gray,ALUMINUM)
    return
  }
  if(kind==='pair')t.box(x,y,z+.027,.026,h-.047,.066,'#3d3532',ALUMINUM)
  const n=kind==='pair'?2:1,leaf=(w-.18)/n
  for(let i=0;i<n;i++){
    const c=a+.09+leaf*(i+.5),hand=c+leaf*(i===0?.39:-.39)
    t.face(c-.135,c+.135,low+1.09,low+1.84,z+.011,'#617985',GLASS)
    if(!detail)continue
    for(const u of [c-.142,c+.142])t.box(u,low+1.465,z+.02,.024,.8,.034,gray,ALUMINUM)
    for(const k of [1.085,1.846])t.box(c,low+k,z+.021,.305,.027,.035,gray,ALUMINUM)
    t.box(c,low+.141,z+.012,leaf-.067,.234,.018,gray,ALUMINUM)
    t.box(hand,low+1.017,z+.028,.057,.373,.047,gray,ALUMINUM)
    for(const k of [.917,1.117])t.box(hand,low+k,z+.073,.036,.029,.088,zinc,ALUMINUM)
    t.post(hand,low+.912,z+.108,.017,.216,zinc,7)
    for(const k of [.27,1.06,1.91])t.post(2*c-hand,low+k,z+.012,.011,.099,zinc,6)
  }
  if(detail){
    t.box(x,high+.38,.123,.398,.18,.254,'#544943',ALUMINUM)
    t.box(x,high+.281,.135,.332,.023,.197,'#fff2dc',LIGHT)
    t.box(x,low+.012,z*.51,w-.094,.024,-z+.019,zinc,ALUMINUM)
  }
}

// Add a joint only where masonry is present, including the short piers
// between the two openings. Do not project a window grid onto the hall.
function wall(t:Section,l:number,r:number,y:number,detail:boolean,openings:Opening[]=[]){
  const pier=(a:number,b:number,low:number)=>{
    if(low===foot){
      t.face(a,b,foot,y+.13,0,'#9c9489',EXPOSED)
      t.face(a,b,y+.13,head,0,block,PLINTH_BLOCK)
      if(detail)t.box((a+b)/2,y+.104,.015,b-a,.056,.069,'#af9e8c',SANDED)
    }else t.face(a,b,low,head,0,block,PLINTH_BLOCK)
    if(!detail)return
    for(let u=l+4.877;u<r-.144;u+=4.877){
      if(u>a+.126&&u<b-.126)t.face(u-.009,u+.009,Math.max(low,y+.14),head,.004,joint)
    }
  }
  let last=l
  for(const o of openings){
    pier(last,o.a,foot)
    t.face(o.a,o.b,foot,o.low,0,'#999386',EXPOSED)
    pier(o.a,o.b,o.high)
    opening(t,o,detail)
    last=o.b
  }
  pier(last,r,foot)
  // A narrow through-course beneath the folded drip along each elevation.
  t.face(l,r,19.489,19.71,.007,'#a57663',PLINTH_BLOCK)
  if(detail){
    t.box((r+l)/2,19.728,.011,r-l,.051,.041,'#d3b79f',SANDED)
    t.face(l,r,19.475,19.489,.01,'#735f55')
  }
}

export function highBay(g:Batch,text?:Inscriptions){
  const s=new Section(g,highBayGrid),detail=!!text
  const lane=s.turn(0,north,Math.PI)
  wall(lane,-returnU,-west,sill,detail,[
    {a:-rollingDoor.right,b:-rollingDoor.left,low:sill,high:rollingDoor.head,depth:rollingDoor.depth,kind:'roll'},
    {a:-manDoors.right,b:-manDoors.left,low:sill,high:manDoors.head,depth:manDoors.depth,kind:'pair'},
  ])
  // The re-entrant corner is at the lower lane, the far end is at the
  // height of the upper walk. The small return door is inferred from
  // the local recess and light above the head of the stair.
  wall(s.turn(returnU,0,-Math.PI/2),-returnV,-north,sill,detail)
  wall(s.turn(0,returnV,Math.PI),-east,-returnU,sill,detail)
  wall(s.turn(east,0,-Math.PI/2),-south,-returnV,upperSill,detail)
  wall(s.turn(0,south),west,east,12.84,detail,[
    {a:14.51,b:15.59,low:upperSill,high:16.29,depth:.26,kind:'single'},
  ])
  wall(s.turn(west,0,Math.PI/2),north,south,sill,detail)
  highBayRoof(s,detail)
  highBayYard(s,detail)
  highBayStair(s,detail)
  if(!text)return
  // The building number identifies the public-facing elevation. No
  // interior equipment or program is represented.
  lane.box(9.044,13.38,.023,.713,.39,.056,'#54443e',ALUMINUM)
  text.put(lane.at(9.044,13.38,.056),lane.grid.angle,'404',.475,.259,'#f1e8da')
  for(const u of [-4.69,9.28]){
    lane.box(u,15.24,.111,.384,.212,.226,frame,ALUMINUM)
    lane.box(u,15.125,.144,.314,.021,.176,'#ffeacd',LIGHT)
  }
}
