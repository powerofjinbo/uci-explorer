import { Batch, MULCH, TILES } from './mesh'
import { Section } from './construction'
import { icsGrid } from './surveySites'
import type { Inscriptions } from './craft'
import { informaticsRoof } from './informaticsRoof'
import { plinth } from './engineeringSite'
import { cafe, umbrella } from './terraceFurniture'
import { informaticsCast } from './informaticsCast'
import { informaticsRooms } from './informaticsRooms'
import { informaticsArcade, informaticsSign } from './informaticsArcade'

function atrium(s:Section){
  for(const [u,v,w,d] of [[-.036,-6.077,15.93,2.512],[3.016,3.41,4.216,3.389],[-5.749,4.11,3.143,2.047]]){
    s.box(u,7.465,v,w,.493,d,'#dcc8af')
    s.box(u,7.697,v,w+.087,.094,d+.098,'#f1e6ce')
    s.lid(u-w/2+.15,u+w/2-.15,v-d/2+.15,v+d/2-.15,7.752,'#51422e',MULCH)
  }
  for(const [u,v,k]of [[-.536,3.933,0],[-7.217,-2.878,.891],[7.842,3.746,1.362]]){
    cafe(s,u,plinth,v,k)
    umbrella(s,u,plinth,v,1.452,k,'#4b7899',0)
  }
  const rim=9.071
  for(const sign of [-1,1])s.box(sign*rim,plinth+.006,0,.124,.012,18.087,'#996953',TILES)
}
export function informatics(g:Batch,text?:Inscriptions,film?:Batch){
  const s=new Section(g,icsGrid)
  for(let i=0;i<4;i++){
    const side=s.turn(0,0,i*Math.PI/2)
    informaticsCast(side,i,!!text)
    if(i%2===0)informaticsRooms(side,i===2,text,film?new Section(film,side.grid):undefined)
    else informaticsArcade(side,i===3,text)
  }
  informaticsRoof(s,!!text)
  if(text){
    atrium(s)
    informaticsSign(s)
  }
}
