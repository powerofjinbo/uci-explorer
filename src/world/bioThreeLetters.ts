import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE} from './mesh'
import {channelLetters} from './studentLetters'

// The names need B, G and 9 as well as the shared Roman capitals. They
// are drawn here on the same hundred-unit grid until the sets are merged.
type Path=([number,number]|[number,number,number,number])[]
const extra:Record<string,Path[]>={
  B:[[[0,100],[42,100],[74,100,74,76],[74,58,53,53],[81,49,81,27],[81,0,44,0],[0,0],[0,4],[10,8],[10,92],[0,96]],
    [[26,93],[26,56],[38,56],[57,56,57,75],[57,93,38,93]],
    [[26,49],[26,7],[42,7],[63,7,63,28],[63,49,41,49]]],
  G:[[[80,75],[76,75],[71,94,52,94],[18,94,18,52],[18,6,52,6],[62,6,69,12],[69,34],[58,38],[58,42],
    [96,42],[96,38],[86,34],[86,8],[70,-2,50,-2],[1,-2,1,49],[1,101,51,101],[68,101,79,96]]],
  '9':[[[10,-2],[66,8,66,62],[66,101,33,101],[0,101,0,68],[0,37,29,37],[42,37,49,46],[46,8,9,3]],
    [[33,94],[49,94,49,68],[49,45,33,45],[17,45,17,69],[17,94,33,94]]],
}
function ring(path:Path,hole:boolean){
  const loop:Vector2[]=[]
  for(const p of path){
    if(p.length===2){loop.push(new Vector2(...p));continue}
    const last=loop[loop.length-1],[u,v,x,y]=p
    for(let i=1;i<=6;i++){
      const t=i/6,q=1-t
      loop.push(new Vector2(q*q*last.x+2*t*q*u+t*t*x,q*q*last.y+2*t*q*v+t*t*y))
    }
  }
  if(loop[0].equals(loop.at(-1)!))loop.pop()
  if(ShapeUtils.isClockWise(loop)!==hole)loop.reverse()
  return loop
}
const glyphs=Object.fromEntries(Object.entries(extra).map(([k,paths])=>{
  const rings=paths.map((p,i)=>ring(p,i>0))
  return [k,{rings,points:rings.flat(),triangles:ShapeUtils.triangulateShape(rings[0],rings.slice(1))}]
}))
// Advance widths of the shared capitals, in the same units.
export const widths:Record<string,number>={A:96,C:83,E:72,H:98,I:36,L:72,N:97,O:93,R:91,S:64,T:80,U:91,'1':52,'3':65,'5':65,
  B:81,G:96,'9':66,' ':30}
const tracking=13

// Dark oxidised letters on pins. The title is centred on u=0 and fitted
// to its measured length, and each glyph keeps its own proportions.
export function title(s:Section,text:string,length:number,y:number,height:number,v=.03,depth=.045){
  const chars=Array.from(text),total=chars.reduce((sum,k)=>sum+widths[k]+tracking,-tracking)
  const face='#43352e',side='#5d4838',back='#2b221d',k=length/total
  let at=-length/2
  for(const c of chars){
    const w=widths[c]*k,glyph=glyphs[c]
    if(glyph){
      const put=(p:Vector2,d:number)=>s.at(at+p.x*k,y+p.y*.01*height,v+d)
      const front=glyph.points.map(p=>put(p,depth)),rear=glyph.points.map(p=>put(p,0))
      for(const [a,b,d] of glyph.triangles){
        s.g.tri(front[a],front[b],front[d],face,BRONZE)
        s.g.tri(rear[d],rear[b],rear[a],back)
      }
      for(const loop of glyph.rings)for(let i=0;i<loop.length;i++){
        const a=loop[i],b=loop[(i+1)%loop.length]
        s.g.quad(put(a,0),put(b,0),put(b,depth),put(a,depth),side,BRONZE)
      }
    }else if(c!==' ')channelLetters(s.turn(at+w/2),c,w,y,height,v,face,side,back,depth)
    at+=w+tracking*k
  }
}
