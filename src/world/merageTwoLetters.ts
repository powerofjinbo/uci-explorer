import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE} from './mesh'
import {channelLetters} from './studentLetters'

// The name uses the campus Roman capitals. B, G, M and P are missing from the
// shared set and are drawn here in the same units: 100 to the cap height.
type Path=([number,number]|[number,number,number,number])[]
const extra:Record<string,Path[]>={
  P:[[[0,0],[0,4],[10,7],[10,93],[0,96],[0,100],[43,100],[77,100,77,72],[77,44,43,44],[26,44],
    [26,7],[39,4],[39,0]],[[26,93],[26,51],[38,51],[60,51,60,72],[60,93,38,93]]],
  B:[[[0,0],[0,4],[10,7],[10,93],[0,96],[0,100],[42,100],[73,100,73,76],[73,58,54,53],
    [79,49,79,27],[79,0,42,0]],[[26,93],[26,56],[38,56],[56,56,56,75],[56,93,38,93]],
    [[26,49],[26,7],[40,7],[61,7,61,28],[61,49,40,49]]],
  M:[[[0,0],[0,4],[10,8],[10,92],[0,96],[0,100],[27,100],[56,32],[86,100],[113,100],[113,96],
    [103,92],[103,8],[113,4],[113,0],[77,0],[77,4],[87,8],[87,76],[54,2],[49,2],[18,75],[18,8],
    [29,4],[29,0]]],
  G:[[[82,75],[78,75],[72,94,53,94],[18,94,18,50],[18,5,53,5],[64,5,70,10],[70,38],[59,42],[59,46],
    [96,46],[96,42],[86,38],[86,7],[70,-2,52,-2],[1,-2,1,49],[1,101,52,101],[68,101,81,96]]],
}
const width:Record<string,number>={A:96,C:83,E:72,F:70,H:98,I:36,L:72,N:97,O:93,R:91,S:64,T:80,U:91,
  B:79,G:96,M:113,P:77}

function ring(path:Path,hole:boolean){
  const loop:Vector2[]=[]
  for(const p of path){
    if(p.length===2){loop.push(new Vector2(p[0],p[1]));continue}
    const last=loop[loop.length-1],[u,v,x,y]=p
    for(let i=1;i<=6;i++){
      const t=i/6,q=1-t
      loop.push(new Vector2(q*q*last.x+2*t*q*u+t*t*x,q*q*last.y+2*t*q*v+t*t*y))
    }
  }
  if(ShapeUtils.isClockWise(loop)!==hole)loop.reverse()
  return loop
}
const drawn=Object.fromEntries(Object.entries(extra).map(([k,paths])=>{
  const rings=paths.map((p,i)=>ring(p,i>0))
  return [k,{rings,points:rings.flat(),faces:ShapeUtils.triangulateShape(rings[0],rings.slice(1))}]
}))

export const letterDepth=.05
export const ink='#37302b',edge='#262220'
const gap=11,space=46

// Raised dark metal letters, centred on local u = 0 and read from +v.
export function raised(s:Section,text:string,length:number,y:number,height:number,v=.004){
  const advance=Array.from(text,c=>c===' '?space:width[c]+gap)
  const total=advance.reduce((a,b)=>a+b,-gap),k=length/total,h=height/100
  let x=0
  for(const [i,c] of Array.from(text).entries()){
    const w=width[c]
    if(c!==' '){
      const left=x*k-length/2,glyph=drawn[c]
      if(!glyph)channelLetters(s.turn(left+w*k/2,0),c,w*k,y,height,v,ink,edge,edge,letterDepth)
      else{
        const at=(p:Vector2,d:number)=>s.at(left+p.x*k,y+p.y*h,v+d)
        for(const [a,b,d] of glyph.faces)
          s.g.tri(at(glyph.points[a],letterDepth),at(glyph.points[b],letterDepth),at(glyph.points[d],letterDepth),ink,BRONZE)
        for(const loop of glyph.rings)for(let j=0;j<loop.length;j++){
          const a=loop[j],b=loop[(j+1)%loop.length]
          s.g.quad(at(a,0),at(b,0),at(b,letterDepth),at(a,letterDepth),edge,BRONZE)
        }
      }
    }
    x+=advance[i]
  }
}
