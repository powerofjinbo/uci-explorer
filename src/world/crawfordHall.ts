import { Section } from './construction'
import type { Inscriptions } from './craft'
import type { Batch } from './mesh'
import { castCorner, castSide, type Bay, type Panel } from './crawfordHallCast'
import { crawfordHallBase } from './crawfordHallBase'
import { crawfordHallLink } from './crawfordHallLink'
import { crawfordHallRoof, crawfordSantoraRoof } from './crawfordHallRoof'
import { crawfordSantoraRoom } from './crawfordHallRoom'
import { crawfordHallTerrace } from './crawfordHallTerrace'
import { gymPanel, gymU, gymV, gymWall, hallAt, hallPanel, hallV } from './crawfordHallPlan'
import { crawfordHallGrid } from './surveySites'

export const gymCast:Panel={...gymPanel,cove:.38,infill:gymWall,stem:.64,flare:.62}
export const hallCast:Panel={...hallPanel,cove:.21,infill:-.2,stem:.42,flare:.8}

// Bays read from the photographs, counted from the left outside.
const northDoors=new Set([9,10,11,12,19,20,21,22,36])
export const northBay=(i:number):Bay=>({kind:northDoors.has(i)?'door':i<9?'spandrel':'solid',lit:i>9&&i<36})
export const eastBay=(i:number):Bay=>({kind:i<6?'spandrel':i===6||i===20?'door':i>20?'louver':'solid',lit:i<4})
// Eight castings above the link have no stems of their own.
const linked=(i:number)=>i>17&&i<26
export const southBay=(i:number):Bay=>({kind:linked(i)?'open':'solid'})
const westBay=():Bay=>({kind:'solid'})

export function crawfordHall(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,crawfordHallGrid),detail=!!text
  castSide(s.turn(0,-gymV,Math.PI),42,gymCast,northBay,detail)
  castSide(s.turn(gymU,0,-Math.PI/2),25,gymCast,eastBay,detail)
  castSide(s.turn(0,gymV),42,gymCast,southBay,detail)
  castSide(s.turn(-gymU,0,Math.PI/2),25,gymCast,westBay,detail)
  for(const [a,b,t] of [[1,1,-1],[1,-1,-3],[-1,-1,3],[-1,1,1]])
    castCorner(s.turn(a*gymU,b*gymV,t*Math.PI/4),gymCast,detail)
  crawfordHallRoof(s,detail)
  crawfordHallTerrace(s,detail)
  crawfordHallBase(s,text,film)
}

export function crawfordLink(g:Batch,text?:Inscriptions){
  crawfordHallLink(new Section(g,crawfordHallGrid),!!text)
}

export function crawfordSantora(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,crawfordHallGrid),detail=!!text
  const glazed=():Bay=>({kind:'glass'})
  const court=(i:number):Bay=>({kind:linked(i)?'open':'glass'})
  castSide(s.turn(0,hallAt-hallV,Math.PI),42,hallCast,court,detail,film)
  castSide(s.turn(0,hallAt+hallV),42,hallCast,glazed,detail,film)
  castSide(s.turn(gymU,hallAt,-Math.PI/2),11,hallCast,glazed,detail,film)
  castSide(s.turn(-gymU,hallAt,Math.PI/2),11,hallCast,glazed,detail,film)
  for(const [a,b,t] of [[1,1,-1],[1,-1,-3],[-1,-1,3],[-1,1,1]])
    castCorner(s.turn(a*gymU,hallAt+b*hallV,t*Math.PI/4),hallCast,detail)
  crawfordSantoraRoof(s,detail)
  if(film)crawfordSantoraRoom(s)
}
