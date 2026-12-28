import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM,shade} from './mesh'
import {channelLetters} from './studentLetters'

// The shared cast alphabet has no M, G, P or B. Draw the missing Roman
// capitals on the same hundred-unit cap height and serif depth.
type Step=[number,number]|[number,number,number,number]
const extra:Record<string,Step[][]>={
  P:[[[0,100],[43,100],[76,100,76,73],[76,45,43,45],[26,45],[26,7],[38,4],[38,0],[0,0],[0,4],[10,7],[10,93],[0,96]],
    [[26,93],[26,52],[37,52],[59,52,59,73],[59,93,38,93]]],
  B:[[[0,100],[42,100],[71,100,71,76],[71,60,53,54],[79,49,79,27],[79,0,44,0],[0,0],[0,4],[10,7],[10,93],[0,96]],
    [[26,93],[26,57],[37,57],[54,57,54,75],[54,93,38,93]],[[26,50],[26,7],[40,7],[62,7,62,28],[62,50,40,50]]],
  M:[[[0,0],[0,4],[10,7],[10,93],[0,96],[0,100],[28,100],[56,33],[84,100],[111,100],[111,96],[101,93],[101,7],
    [111,4],[111,0],[74,0],[74,4],[85,7],[85,82],[51,0],[47,0],[17,79],[17,7],[28,4],[28,0]]],
  G:[[[80,75],[76,75],[70,94,50,94],[18,94,18,51],[18,5,50,5],[60,5,67,9],[67,36],[55,40],[55,44],[94,44],[94,40],
    [84,36],[84,6],[68,-2,48,-2],[1,-2,1,49],[1,101,50,101],[67,101,79,96]]],
}
const widths:Record<string,number>={A:96,U:91,L:73,E:72,R:91,S:64,C:83,H:98,O:93,F:70,I:36,N:97}

function outline(path:Step[],hole:boolean){
  const line:Vector2[]=[]
  for(const p of path){
    if(p.length===2){line.push(new Vector2(...p));continue}
    const a=line[line.length-1],[u,v,x,y]=p
    for(let i=1;i<=6;i++){
      const t=i/6,q=1-t
      line.push(new Vector2(q*q*a.x+2*t*q*u+t*t*x,q*q*a.y+2*t*q*v+t*t*y))
    }
  }
  if(line[0].distanceTo(line[line.length-1])<.001)line.pop()
  if(ShapeUtils.isClockWise(line)!==hole)line.reverse()
  return line
}
const glyphs=Object.fromEntries(Object.entries(extra).map(([k,paths])=>{
  const rings=paths.map((p,i)=>outline(p,i>0)),points=rings.flat()
  widths[k]=Math.max(...points.map(p=>p.x))
  return [k,{rings,points,faces:ShapeUtils.triangulateShape(rings[0],rings.slice(1))}]
}))

// Small capitals follow each larger initial. The full line is turned a
// quarter clockwise and reads downwards with letter tops to the right.
export const signText='PAUL MERAGE SCHOOL OF BUSINESS'
const small=.82,gap=13,space=56
export type SignGlyph={letter:string,start:number,width:number,scale:number}
export function signRun(){
  const run:SignGlyph[]=[]
  let at=0
  for(const word of signText.split(' ')){
    for(const [i,letter] of Array.from(word).entries()){
      const scale=i||word==='OF'?small:1,width=widths[letter]*scale
      run.push({letter,start:at,width,scale})
      at+=width+gap
    }
    at+=space-gap
  }
  return {run,total:at-space}
}

export function verticalSign(s:Section,left:number,top:number,bottom:number,out:number,face='#454b50',depth=.07){
  const {run,total}=signRun(),k=(top-bottom)/total
  const turned=(x:number,y:number,d:number)=>s.at(left+y,top-x,d)
  for(const {letter,start,width,scale} of run){
    const glyph=glyphs[letter],h=100*k*scale
    if(!glyph){
      // The shared letter builder only asks its section for positions.
      const mid=start*k+width*k/2
      const local={g:s.g,at:(x:number,y:number,d:number)=>turned(mid+x,y,d)} as unknown as Section
      channelLetters(local,letter,width*k,0,h,out,face,'#33383c','#2a2e31',depth)
      continue
    }
    const u=k*scale,p=(v:Vector2,d:number)=>turned(start*k+v.x*u,v.y*u,d)
    for(const [a,b,c] of glyph.faces){
      const [q,r,t]=[a,b,c].map(i=>glyph.points[i])
      s.g.tri(p(q,out+depth),p(r,out+depth),p(t,out+depth),face,ALUMINUM)
      s.g.tri(p(t,out),p(r,out),p(q,out),shade(face,.6))
    }
    for(const ring of glyph.rings)for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length]
      s.g.quad(p(a,out),p(b,out),p(b,out+depth),p(a,out+depth),'#33383c',ALUMINUM)
    }
  }
  return 100*k
}
