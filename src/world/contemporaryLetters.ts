import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE,type Tint} from './mesh'
import {channelLetters} from './studentLetters'

// Roman capitals missing from the shared alphabet, on the same 100-unit
// cap height. A point with four numbers is a quadratic curve.
type Stroke=[number,number]|[number,number,number,number]
const extra:Record<string,Stroke[][]>={
  M:[[[0,0],[0,4],[11,8],[13,92],[2,96],[2,100],[29,100],[56,28],[83,100],[110,100],[110,96],[99,92],
    [101,8],[112,4],[112,0],[73,0],[73,4],[85,8],[84,78],[54,-1],[49,-1],[20,78],[19,8],[31,4],[31,0]]],
  P:[[[0,100],[43,100],[73,100,73,72],[73,43,41,43],[26,43],[26,8],[39,4],[39,0],[0,0],[0,4],[10,8],[10,92],[0,96]],
    [[26,93],[26,50],[38,50],[56,50,56,72],[56,93,38,93]]],
  Y:[[[0,100],[38,100],[38,96],[28,92],[51,50],[73,92],[63,96],[63,100],[95,100],[95,96],[85,92],[56,42],
    [56,8],[68,4],[68,0],[28,0],[28,4],[40,8],[40,42],[10,92],[0,96]]],
}
// Widths of the shared capitals, so each can be placed on its own.
const widths:Record<string,number>={C:83,O:93,N:97,T:80,E:72,R:91,A:96,S:64,M:112,P:73,Y:95}

function outline(path:Stroke[],hole:boolean){
  const loop:Vector2[]=[]
  for(const p of path){
    if(p.length===2){loop.push(new Vector2(p[0],p[1]));continue}
    const last=loop.at(-1)!
    for(let i=1;i<=6;i++){
      const t=i/6,q=1-t
      loop.push(new Vector2(q*q*last.x+2*t*q*p[0]+t*t*p[2],q*q*last.y+2*t*q*p[1]+t*t*p[3]))
    }
  }
  if(loop[0].distanceTo(loop.at(-1)!)<.01)loop.pop()
  return ShapeUtils.isClockWise(loop)!==hole?loop.reverse():loop
}

function cast(s:Section,name:string,y:number,k:number,depth:number,face:Tint,side:Tint){
  const rings=extra[name].map((p,i)=>outline(p,i>0)),points=rings.flat(),half=widths[name]/2
  const at=(p:Vector2,d:number)=>s.at((p.x-half)*k,y+p.y*k,d)
  for(const [a,b,c] of ShapeUtils.triangulateShape(rings[0],rings.slice(1))){
    s.g.tri(at(points[a],depth),at(points[b],depth),at(points[c],depth),face,BRONZE)
    s.g.tri(at(points[c],0),at(points[b],0),at(points[a],0),side)
  }
  for(const loop of rings)loop.forEach((p,i)=>{
    const q=loop[(i+1)%loop.length]
    s.g.quad(at(p,0),at(q,0),at(q,depth),at(p,depth),side,BRONZE)
  })
}

// Individual letters stand on the canopy rail with wide, even gaps. The
// two word spaces take up the rest of the length measured on the photo.
export function letterRow(text:string,length:number,height:number,gap=27){
  const k=height/100,letters=Array.from(text)
  const solid=letters.reduce((n,c)=>n+(widths[c]??0),0)
  const words=letters.filter(c=>c===' ').length,joints=letters.length-1-2*words
  const space=(length/k-solid-gap*joints)/Math.max(1,words)
  const row:{name:string,x:number,w:number}[]=[]
  let x=-length/2
  letters.forEach((name,i)=>{
    if(name===' '){x+=space*k;return}
    const w=widths[name]*k
    row.push({name,x:x+w/2,w})
    x+=w+(letters[i+1]===undefined||letters[i+1]===' '?0:gap*k)
  })
  return row
}
export function standingLetters(s:Section,text:string,length:number,y:number,height:number,
    face:Tint='#4e4338',side:Tint='#393129',depth=.05){
  for(const {name,x,w} of letterRow(text,length,height)){
    const t=s.turn(x,0)
    if(extra[name])cast(t,name,y,height/100,depth,face,side)
    else channelLetters(t,name,w,y,height,0,face as string,side as string,side as string,depth)
  }
}
