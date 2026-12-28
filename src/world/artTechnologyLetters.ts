import type {Section} from './construction'
import {planes} from './artTechnologyPlan'
import {channelLetters} from './studentLetters'

// Dark raised capitals: the name under the parapet of the south wall and
// the name with the building number beside the west canopy. Position,
// length and cap height were measured in the photograph.
export const artTechnologyName='ART CULTURE AND TECHNOLOGY'
export const southName={a:-21.03,b:-17.33,y:15.54,height:.18}
export const westName={a:-6.66,b:-2.94,y:4.4,height:.17}
export const westNumber={a:-6.75,b:-6.44,y:4.13,height:.17}
export function artTechnologyLetters(s:Section){
  const face='#3d3b3a',side='#2b2a2a',back='#262525',depth=.026
  const south=s.turn((southName.a+southName.b)/2,planes.south)
  channelLetters(south,artTechnologyName,southName.b-southName.a,southName.y,southName.height,.006,face,side,back,depth)
  for(const [title,q] of [[artTechnologyName,westName],['727',westNumber]] as const){
    const west=s.turn(planes.westBlock,(q.a+q.b)/2,Math.PI/2)
    channelLetters(west,title,q.b-q.a,q.y,q.height,.006,face,side,back,depth)
  }
}
