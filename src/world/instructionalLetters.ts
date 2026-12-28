import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE} from './mesh'
import {channelLetters} from './studentLetters'

// The shared roman alphabet has no M, B, G or 6. They are drawn here on the
// same 100-unit cap height, stem width and bracket as the shared capitals.
type Node=[number,number]|[number,number,number,number]
const extra:Record<string,Node[][]>={
  M:[[[0,0],[0,4],[11,8],[14,92],[3,96],[3,100],[29,100],[58,27],[86,100],[112,100],[112,96],[101,92],
    [104,8],[115,4],[115,0],[76,0],[76,4],[88,8],[85,78],[55,0],[50,0],[21,76],[19,8],[31,4],[31,0]]],
  B:[[[0,100],[40,100],[71,100,71,76],[71,58,50,53],[77,50,77,27],[77,0,42,0],[0,0],[0,4],[10,7],[10,93],[0,96]],
    [[26,93],[26,56],[36,56],[54,56,54,75],[54,93,37,93]],[[26,49],[26,7],[40,7],[60,7,60,28],[60,49,38,49]]],
  G:[[[80,75],[76,75],[71,94,52,94],[18,94,18,51],[18,5,52,5],[62,5,68,9],[68,34],[56,38],[56,42],[94,42],[94,38],
    [84,34],[84,6],[70,-2,50,-2],[1,-2,1,49],[1,101,51,101],[68,101,79,96]]],
  6:[[[64,101],[65,96],[30,84,21,56],[28,63,40,63],[70,62,70,32],[70,-2,36,-2],[0,-2,0,40],[0,90,64,101]],
    [[36,55],[19,55,18,34],[19,5,37,5],[53,5,53,30],[53,55,36,55]]],
}
// Advance widths of the shared glyphs, used to set a mixed line.
const widths:Record<string,number>={H:98,U:91,A:96,N:97,I:36,T:80,E:72,S:64,R:91,C:83,O:93,L:72,D:95,0:72,1:52}

function loop(path:Node[],hole:boolean){
  const out:Vector2[]=[]
  for(const n of path){
    if(n.length===2){out.push(new Vector2(...n));continue}
    const a=out[out.length-1],[u,v,x,y]=n
    for(let i=1;i<=6;i++){
      const t=i/6,q=1-t
      out.push(new Vector2(q*q*a.x+2*t*q*u+t*t*x,q*q*a.y+2*t*q*v+t*t*y))
    }
  }
  if(out[0].distanceTo(out[out.length-1])<.01)out.pop()
  if(ShapeUtils.isClockWise(out)!==hole)out.reverse()
  return out
}
const drawn=Object.fromEntries(Object.entries(extra).map(([k,paths])=>{
  const rings=paths.map((p,i)=>loop(p,i>0)),points=rings.flat()
  return [k,{rings,points,triangles:ShapeUtils.triangulateShape(rings[0],rings.slice(1)),w:Math.max(...points.map(p=>p.x))}]
}))

const face='#55483a',side='#3b322a'
export const glyphWidth=(c:string)=>drawn[c]?.w??widths[c]

// One raised letter with its left edge at u and its baseline at y.
function letter(s:Section,c:string,u:number,y:number,sx:number,h:number,v:number,depth:number){
  const own=drawn[c]
  if(!own){
    channelLetters(s.turn(u+glyphWidth(c)*sx/2,0),c,glyphWidth(c)*sx,y,h,v,face,side,side,depth)
    return
  }
  const at=(p:Vector2,d:number)=>s.at(u+p.x*sx,y+p.y*.01*h,v+d)
  for(const [a,b,d] of own.triangles)s.g.tri(at(own.points[a],depth),at(own.points[b],depth),at(own.points[d],depth),face,BRONZE)
  for(const r of own.rings)for(let i=0;i<r.length;i++){
    const a=r[i],b=r[(i+1)%r.length]
    s.g.quad(at(a,0),at(b,0),at(b,depth),at(a,depth),side,BRONZE)
  }
}

// Large and small capitals in a line of a given length, starting at u=0.
export function smallCaps(s:Section,text:string,length:number,y:number,cap:number,small:number,v:number,depth=.028){
  const gap=15,space=46
  let first=true
  const run=Array.from(text,c=>{
    const k=c===' '?0:first?1:small/cap
    first=c===' '
    return {c,k}
  })
  const total=run.reduce((sum,{c,k})=>sum+(c===' '?space:(glyphWidth(c)+gap)*k),-gap*small/cap)
  const sx=length/total
  let u=0
  for(const {c,k} of run){
    if(c===' '){u+=space*sx;continue}
    letter(s,c,u,y,sx*k,cap*k,v,depth)
    u+=(glyphWidth(c)+gap)*sx*k
  }
}
