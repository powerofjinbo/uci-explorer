import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,BRONZE} from './mesh'

// Narrow sans-serif capitals for the name on the entrance wall. The shared
// alphabet has Roman serifs, and lacks both G and B. Coordinates are
// hundredths of the cap height; four numbers describe a quadratic curve.
type Line=[number,number]
type Curve=[number,number,number,number]
type Path=(Line|Curve)[]
const alphabet:Record<string,Path[]>={
  I:[[[0,0],[0,100],[15,100],[15,0]]],
  N:[[[0,0],[0,100],[15,100],[45,32],[45,100],[59,100],[59,0],[44,0],[14,68],[14,0]]],
  T:[[[20,0],[20,86],[0,86],[0,100],[55,100],[55,86],[35,86],[35,0]]],
  E:[[[0,0],[0,100],[50,100],[50,86],[15,86],[15,58],[45,58],[45,44],[15,44],[15,14],[51,14],[51,0]]],
  L:[[[0,0],[0,100],[15,100],[15,14],[48,14],[48,0]]],
  H:[[[0,0],[0,100],[15,100],[15,58],[43,58],[43,100],[58,100],[58,0],[43,0],[43,43],[15,43],[15,0]]],
  A:[[[0,0],[22,100],[39,100],[61,0],[46,0],[41,22],[20,22],[15,0]],[[23,36],[38,36],[30.5,74]]],
  U:[[[0,100],[15,100],[15,30],[15,13,29,13],[43,13,43,30],[43,100],[58,100],[58,28],[58,-1,29,-1],[0,-1,0,28]]],
  O:[[[30,101],[60,101,60,50],[60,-1,30,-1],[0,-1,0,50],[0,101,30,101]],
    [[30,87],[15,87,15,50],[15,13,30,13],[45,13,45,50],[45,87,30,87]]],
  C:[[[57,70],[54,101,30,101],[0,101,0,50],[0,-1,30,-1],[54,-1,57,30],[42,32],[40,13,30,13],
    [15,13,15,50],[15,87,30,87],[40,87,42,68]]],
  G:[[[57,70],[54,101,30,101],[0,101,0,50],[0,-1,30,-1],[48,-1,58,12],[58,52],[31,52],[31,39],[44,39],
    [44,20],[39,13,30,13],[15,13,15,50],[15,87,30,87],[40,87,42,68]]],
  S:[[[52,73],[49,101,27,101],[2,101,2,72],[2,52,27,44],[40,39,40,27],[40,13,27,13],[15,13,14,30],[0,28],
    [2,-1,27,-1],[55,-1,55,29],[55,50,30,58],[16,63,16,74],[16,87,27,87],[38,87,38,71]]],
  D:[[[0,0],[0,100],[27,100],[58,100,58,50],[58,0,27,0]],[[15,86],[15,14],[26,14],[43,14,43,50],[43,86,26,86]]],
  B:[[[0,0],[0,100],[31,100],[54,100,54,75],[54,58,42,53],[57,48,57,27],[57,0,32,0]],
    [[15,86],[15,59],[29,59],[39,59,39,73],[39,86,29,86]],[[15,45],[15,14],[30,14],[42,14,42,29],[42,45,30,45]]],
  R:[[[0,0],[0,100],[32,100],[55,100,55,72],[55,52,41,46],[59,0],[43,0],[27,43],[15,43],[15,0]],
    [[15,86],[15,57],[29,57],[40,57,40,72],[40,86,29,86]]],
}
function ring(path:Path,hole:boolean){
  const loop:Vector2[]=[]
  for(const p of path){
    if(p.length===2){loop.push(new Vector2(...p));continue}
    const {x:a,y:b}=loop[loop.length-1],[u,v,x,y]=p
    for(let i=1;i<=5;i++){
      const t=i/5,q=1-t
      loop.push(new Vector2(q*q*a+2*q*t*u+t*t*x,q*q*b+2*q*t*v+t*t*y))
    }
  }
  if(loop[0].distanceTo(loop[loop.length-1])<1e-6)loop.pop()
  if(ShapeUtils.isClockWise(loop)!==hole)loop.reverse()
  return loop
}
const cut=new Map(Object.entries(alphabet).map(([k,paths])=>{
  const rings=paths.map((p,i)=>ring(p,i>0)),points=rings.flat()
  return [k,{rings,points,faces:ShapeUtils.triangulateShape(rings[0],rings.slice(1)),w:Math.max(...points.map(p=>p.x))}]
}))
const tracking=13,space=31
export const hasGlyphs=(text:string)=>Array.from(text).every(k=>k===' '||cut.has(k))

// Letters stand between u=0 and w, with their baseline at y.
export function athleticsLetters(s:Section,text:string,w:number,y:number,h:number,v:number,depth=.03){
  const run=Array.from(text,k=>cut.get(k)),step=run.map(g=>g?g.w+tracking:space)
  const k=w/(step.reduce((a,b)=>a+b,0)-tracking)
  let x=0
  for(const [i,glyph] of run.entries()){
    if(glyph){
      const at=(p:Vector2,d:number)=>s.at((x+p.x)*k,y+p.y*.01*h,v+d)
      const front=glyph.points.map(p=>at(p,depth))
      for(const [a,b,c] of glyph.faces)s.g.tri(front[a],front[b],front[c],'#40362f',BRONZE)
      for(const loop of glyph.rings)for(let j=0;j<loop.length;j++){
        const p=loop[j],q=loop[(j+1)%loop.length]
        s.g.quad(at(p,0),at(q,0),at(q,depth),at(p,depth),'#4d4037',ALUMINUM)
      }
    }
    x+=step[i]
  }
}
