import type {Section} from './construction'
import {floor,ninety} from './socialPlan'
import {channelLetters} from './studentLetters'

// The name is on the guard of the east deck, not on the tower. Its ends
// were measured from the corner photograph and checked on the bracket pitch.
export const towerName={v:6.6,length:2.95,y:floor+.21,height:.18,face:36.796,depth:.024}
export function towerLetters(s:Section){
  const n=towerName,t=s.turn(0,n.v,-ninety)
  channelLetters(t,'SOCIAL SCIENCE TOWER',n.length,n.y,n.height,n.face,'#35322f','#2a2826','#2a2826',n.depth)
}
