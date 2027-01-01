import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE} from './mesh'
import {channelLetters} from './studentLetters'

// The shared Roman alphabet has no X. This one uses its stroke weights,
// serifs and units. The other letters still come from the shared outlines.
const cross=([[0,0],[0,4],[10,7],[39,48],[12,93],[2,96],[2,100],[42,100],[42,96],[32,93],[52,62],[73,93],
  [63,96],[63,100],[94,100],[94,96],[84,93],[57,54],[86,7],[96,4],[96,0],[56,0],[56,4],[66,7],
  [44,40],[21,7],[32,4],[32,0]] as [number,number][]).map(p=>new Vector2(...p))
if(ShapeUtils.isClockWise(cross))cross.reverse()
const panes=ShapeUtils.triangulateShape(cross,[])

function letterX(s:Section,left:number,scale:number,y:number,height:number,v:number,depth:number,ink:string,side:string){
  const at=(p:Vector2,d:number)=>s.at(left+p.x*scale,y+p.y*.01*height,v+d)
  for(const [a,b,c] of panes){
    s.g.tri(at(cross[a],depth),at(cross[b],depth),at(cross[c],depth),ink,BRONZE)
    s.g.tri(at(cross[c],0),at(cross[b],0),at(cross[a],0),side)
  }
  cross.forEach((p,i)=>{
    const q=cross[(i+1)%cross.length]
    s.g.quad(at(p,0),at(q,0),at(q,depth),at(p,depth),side,BRONZE)
  })
}

// One line, centred on the origin of s, in the surveyed length and height.
export function kuciLetters(s:Section,title:string,length:number,y:number,height:number,v:number,ink='#2b2d2e',side='#1f2122',depth=.022){
  const at=title.indexOf('X')
  if(at<0)return channelLetters(s,title,length,y,height,v,ink,side,side,depth)
  if(title!=='ARTS ANNEX')throw RangeError('Unspaced title '+title)
  // Advance widths of the shared outlines: ARTS 361, ANNE 392 and X 96,
  // with 10 between letters and 38 for the word space.
  const scale=length/907,centre=(from:number,to:number)=>(from+to-907)*scale/2
  channelLetters(s.turn(centre(0,361)),'ARTS',361*scale,y,height,v,ink,side,side,depth)
  channelLetters(s.turn(centre(409,801)),'ANNE',392*scale,y,height,v,ink,side,side,depth)
  letterX(s,(811-907/2)*scale,scale,y,height,v,depth,ink,side)
}
