import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE} from './mesh'

// Small Roman capitals for the two freestanding nameplates. These cast
// shadows through the counters and read in relief from across Pereira.
type Line=[number,number]
type Curve=[number,number,number,number]
type Outline=(Line|Curve)[]
const capitals:Record<string,Outline[]>={
  '1':[[[0,77],[0,85],[32,100],[38,100],[38,10],[52,5],[52,0],[4,0],[4,5],[20,10],[20,83]]],
  '3':[[[2,74],[7,94,28,101],[58,102,58,78],[58,64,39,54],[65,53,65,31],[65,-1,27,-1],
    [3,-1,0,21],[5,24],[14,6,27,6],[47,6,47,30],[47,49,18,49],[18,56],[42,59,42,78],
    [42,93,26,93],[15,94,7,73]]],
  S:[[[59,76],[54,76],[51,94,31,94],[15,94,15,79],[15,70,32,61],
    [64,46,64,28],[64,-2,30,-2],[15,-2,3,4],[2,26],[7,26],[11,5,31,5],
    [51,5,51,21],[51,32,29,42],[2,54,2,74],[2,101,32,101],[47,101,58,97]]],
  T:[[[1,100],[79,100],[80,78],[76,78],[70,93],[48,93],[48,8],[60,4],
    [60,0],[20,0],[20,4],[32,8],[32,93],[10,93],[4,78],[0,78]]],
  U:[[[0,100],[36,100],[36,96],[26,93],[26,35],[26,7,48,7],[73,7,73,36],
    [73,92],[61,96],[61,100],[91,100],[91,96],[81,92],[81,35],[81,-2,45,-2],
    [10,-2,10,34],[10,93],[0,96]]],
  D:[[[0,100],[39,100],[95,100,95,51],[95,0,39,0],[0,0],[0,4],[10,8],[10,92],[0,96]],
    [[26,93],[26,7],[39,7],[77,7,77,51],[77,93,38,93]]],
  E:[[[0,0],[0,4],[10,7],[10,93],[0,96],[0,100],[67,100],[68,80],[64,80],
    [58,93],[26,93],[26,55],[51,55],[56,65],[60,65],[60,37],[56,37],[51,48],
    [26,48],[26,7],[58,7],[68,22],[72,21],[68,0]]],
  N:[[[0,0],[0,4],[10,8],[10,92],[0,96],[0,100],[26,100],[79,27],[79,92],
    [67,96],[67,100],[97,100],[97,96],[87,92],[87,0],[79,0],[18,83],[18,8],[30,4],[30,0]]],
  C:[[[80,75],[76,75],[71,94,52,94],[18,94,18,52],[18,6,50,6],[72,6,79,27],
    [83,27],[80,4],[67,-2,48,-2],[1,-2,1,49],[1,101,51,101],[68,101,79,96]]],
  O:[[[47,101],[93,101,93,51],[93,-2,47,-2],[0,-2,0,50],[0,101,47,101]],
    [[47,94],[17,94,17,51],[17,5,47,5],[76,5,76,50],[76,94,47,94]]],
  F:[[[0,0],[0,4],[10,7],[10,93],[0,96],[0,100],[69,100],[70,80],[66,80],
    [59,93],[26,93],[26,55],[50,55],[55,65],[59,65],[59,37],[55,37],[50,48],
    [26,48],[26,7],[39,4],[39,0]]],
  R:[[[0,100],[43,100],[75,100,75,74],[75,55,53,49],[79,9],[91,4],[91,0],
    [67,0],[37,46],[26,46],[26,7],[37,4],[37,0],[0,0],[0,4],[10,7],[10,93],[0,96]],
    [[26,93],[26,53],[37,53],[58,53,58,74],[58,93,38,93]]],
}

function ring(path:Outline,hole:boolean){
  const loop:Vector2[]=[]
  for(const p of path){
    if(p.length===2)loop.push(new Vector2(...p))
    else{
      const last=loop[loop.length-1]
      const [u,v,x,y]=p
      for(let i=1;i<=6;i++){
        const t=i/6,q=1-t
        loop.push(new Vector2(q*q*last.x+2*t*q*u+t*t*x,q*q*last.y+2*t*q*v+t*t*y))
      }
    }
  }
  if(loop[0].equals(loop.at(-1)!))loop.pop()
  if(ShapeUtils.isClockWise(loop)!==hole)loop.reverse()
  return loop
}

const alphabet=Object.fromEntries(Object.entries(capitals).map(([name,paths])=>{
  const rings=paths.map((p,i)=>ring(p,i>0))
  const triangles=ShapeUtils.triangulateShape(rings[0],rings.slice(1))
  const points=rings.flat(),w=Math.max(...points.map(p=>p.x))
  return [name,{rings,triangles,points,w}]
}))

export function channelLetters(s:Section,title:string,length:number,y:number,height:number,v:number,
                               face='#ffda84',side='#94652f',back='#75522f',depth=.066){
  const run=Array.from(title,k=>alphabet[k])
  const total=run.reduce((acc,g)=>acc+(g?g.w+10:38),-10)
  let advance=0
  for(const glyph of run){
    if(!glyph){advance+=38;continue}
    const at=(p:Vector2,d:number)=>s.at(length*((p.x+advance)/total-.5),y+p.y*.01*height,v+d)
    const {points,triangles,rings}=glyph
    const front=points.map(p=>at(p,depth)),rear=points.map(p=>at(p,0))
    for(const [a,b,c] of triangles){
      s.g.tri(front[a],front[b],front[c],face,BRONZE)
      s.g.tri(rear[c],rear[b],rear[a],back)
    }
    for(const loop of rings)for(let i=0;i<loop.length;i++){
      const a=loop[i],b=loop[(i+1)%loop.length]
      s.g.quad(at(a,0),at(b,0),at(b,depth),at(a,depth),side,BRONZE)
    }
    advance+=glyph.w+10
  }
}
