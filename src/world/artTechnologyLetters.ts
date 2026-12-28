import type {Section} from './construction'
import {planes} from './artTechnologyPlan'
import {channelLetters} from './studentLetters'

// Dark raised capitals: the name under the parapet of the south wall and
// the name with the building number beside the west canopy. Position, cap
// height and the wide gaps between the words were measured in the photograph.
type Line={a:number,b:number,y:number,height:number}
export const artTechnologyWords:[title:string,from:number,to:number][]=[['ART',0,.114],['CULTURE',.146,.408],['AND',.443,.568],['TECHNOLOGY',.6,1]]
export const southName:Line={a:-21.05,b:-17.35,y:15.59,height:.175}
export const westName:Line={a:-6.45,b:-2.83,y:4.385,height:.155}
export const westNumber:Line={a:-6.45,b:-6.15,y:4.08,height:.155}
export function artTechnologyLetters(s:Section){
  const write=(q:Line,words:[string,number,number][],at:(x:number)=>Section)=>{
    const l=q.b-q.a
    for(const [title,from,to] of words)
      channelLetters(at(q.a+l*(from+to)/2),title,l*(to-from),q.y,q.height,.006,'#3d3b3a','#2b2a2a','#262525',.026,0,false,14)
  }
  const west=(v:number)=>s.turn(planes.westBlock,v,Math.PI/2)
  write(southName,artTechnologyWords,u=>s.turn(u,planes.south))
  write(westName,artTechnologyWords,west)
  write(westNumber,[['727',0,1]],west)
}
