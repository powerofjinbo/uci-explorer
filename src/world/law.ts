import type {Inscriptions} from './craft'
import {Section} from './construction'
import type {Batch} from './mesh'
import {lawGrid} from './surveySites'
import {east,end1,end2,lawRim,lobbyE,lobbyW,north,return1,return2,south,west} from './lawPlan'
import {facade,row,sign,type Span} from './lawWindows'
import {lobby,tower} from './lawTower'
import {lawRoofscape} from './lawRoof'

export function law(g:Batch,text?:Inscriptions,glass?:Batch){
  const s=new Section(g,lawGrid),film=glass&&new Section(glass,lawGrid),detail=!!(text||glass)
  const wall=(x:number,z:number,angle:number,a:number,b:number,upper:Span[],lower:Span[])=>{
    const f=s.turn(x,z,angle)
    facade(f,film?.turn(x,z,angle),detail,a,b,lawRim,4,upper,lower)
    return f
  }
  // The north and south office rows repeat every ten feet. Grade rises
  // around the west end, burying most of the ground-storey wall.
  const flip=(bays:Span[]):Span[]=>bays.reverse().map(([l,r])=>[-r,-l])
  wall(0,north,Math.PI,-lobbyW,-west,flip(row(-25.63,12)),flip(row(-11.914,4,6.096,4.662)))
  wall(0,north,Math.PI,-east,-lobbyE,flip(row(23.138,4)),flip(row(24.66,2,6.096,4.662)))
  wall(0,south,0,west,end2,row(-25.63,16),row(8.85,2,6.096,4.662))
  const w=wall(west,0,Math.PI/2,north,south,[[-10.704,-7.624],...row(-5.53,6,3.246)],[])
  const e=wall(east,0,-Math.PI/2,-return1,-north,row(-.534,3,3.248),[[-1.655,3.246]])
  for(const [x,z,xx,zz] of [[end1,return1,east,return2],[end2,return2,end1,south]]){
    wall(0,z,0,x,xx,row(x+1.54,2),[[x+.716,xx-.717]])
    wall(x,0,-Math.PI/2,-zz,-z,row(-zz+1.348,2,2.526,1.964),[[-zz+.653,-z-.657]])
  }
  if(detail){
    sign(w,-8.398,12.528,'SCHOOL OF LAW',4.055,.381)
    sign(e,8.178,8.22,'SCHOOL OF LAW',4.172,.391)
    sign(e,10.124,7.611,'401',.842,.348)
  }
  lobby(s,film,detail,false)
  tower(s,film,detail)
  lawRoofscape(s,detail)
}
