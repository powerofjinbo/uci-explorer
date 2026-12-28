import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {ALUMINUM} from './mesh'

// Light Roman capitals for the brushed metal lettering at 713. Heights
// are in hundredths of the capital. Four-number entries are quadratic
// curves with the control point first.
type Step=[number,number]|[number,number,number,number]
const foot:Step[]=[[0,0],[0,3.5],[9,6],[9,94],[0,96.5],[0,100]]
const arms:Step[]=[[60,100],[61,81],[57,81],[50,94.5],[21,94.5],[21,54],[43,54],[48,63],
  [52,63],[52,38.5],[48,38.5],[43,48],[21,48]]
function ellipse(x:number,y:number,a:number,b:number,n=32):Step[]{
  return Array.from({length:n},(_,i)=>{
    const t=2*Math.PI*i/n
    return [x+a*Math.cos(t),y+b*Math.sin(t)]
  })
}
const shapes:Record<string,Step[][]>={
  A:[[[0,0],[0,3.5],[9,6],[41,101],[46,101],[79,6],[88,3.5],[88,0],[57,0],[57,3.5],
    [66,6],[57,33],[25,33],[16,6],[26,3.5],[26,0]],[[27,39],[55,39],[41,80]]],
  B:[[...foot,[36,100],[62,100,62,76],[62,59,46,54],[69,50,69,27],[69,0,38,0]],
    [[21,94.5],[21,56],[33,56],[49,56,49,75],[49,94.5,33,94.5]],
    [[21,50.5],[21,5.5],[36,5.5],[56,5.5,56,28],[56,50.5,36,50.5]]],
  C:[[[78,77],[74,77],[68,95,47,95],[13,95,13,50],[13,5,47,5],[69,5,76,24],[80,23],
    [77,5],[64,-1,46,-1],[0,-1,0,50],[0,101,47,101],[64,101,76,95]]],
  E:[[...foot,...arms,[21,5.5],[51,5.5],[60,20],[64,19],[61,0]]],
  F:[[...foot,...arms,[21,6],[32,3.5],[32,0]]],
  H:[[...foot,[30,100],[30,96.5],[21,94],[21,53],[67,53],[67,94],[58,96.5],[58,100],
    [88,100],[88,96.5],[79,94],[79,6],[88,3.5],[88,0],[58,0],[58,3.5],[67,6],[67,47],
    [21,47],[21,6],[30,3.5],[30,0]]],
  I:[[...foot,[30,100],[30,96.5],[21,94],[21,6],[30,3.5],[30,0]]],
  L:[[...foot,[31,100],[31,96.5],[21,94],[21,5.5],[48,5.5],[58,20],[62,19],[58,0]]],
  N:[[[0,0],[0,3.5],[10,6],[10,94],[0,96.5],[0,100],[22,100],[74,22],[74,94],[64,96.5],
    [64,100],[90,100],[90,96.5],[80,94],[80,0],[73,0],[16,85],[16,6],[26,3.5],[26,0]]],
  O:[ellipse(48,50,48,51),ellipse(48,50,39,46)],
  R:[[...foot,[36,100],[66,100,66,74],[66,54,45,50],[73,7],[83,3.5],[83,0],[64,0],
    [33,48],[21,48],[21,6],[31,3.5],[31,0]],
    [[21,94.5],[21,53.5],[33,53.5],[53,53.5,53,74],[53,94.5,33,94.5]]],
  S:[[[53,78],[49,78],[46,95,29,95],[13,95,13,79],[13,68,30,60],[58,46,58,27],
    [58,-1,29,-1],[14,-1,4,4],[1,24],[5,24],[10,5,29,5],[46,5,46,22],[46,33,28,42],
    [1,54,1,75],[1,101,30,101],[44,101,52,97]]],
  T:[[[26,0],[26,3.5],[35,6],[35,94.5],[10,94.5],[4,80],[0,80],[2,100],[80,100],
    [82,80],[78,80],[72,94.5],[47,94.5],[47,6],[56,3.5],[56,0]]],
  V:[[[0,100],[30,100],[30,96.5],[21,94],[46,19],[71,94],[61,96.5],[61,100],[87,100],
    [87,96.5],[78,94],[46,-1],[41,-1],[8,94],[0,96.5]]],
  '1':[[[4,82],[4,87],[24,100],[31,100],[31,6],[42,3.5],[42,0],[4,0],[4,3.5],[16,6],[16,86]]],
  '3':[[[3,76],[8,100,28,100],[56,100,56,77],[56,60,39,54],[62,50,62,29],[62,-1,27,-1],
    [8,-1,0,10],[4,14],[12,6,26,6],[46,6,46,28],[46,48,20,48],[20,55],[41,58,41,76],
    [41,93,27,93],[13,93,7,75]]],
  '7':[[[2,100],[66,100],[66,94],[35,0],[20,0],[52,86],[14,86],[7,73],[2,73]]],
}

function trace(path:Step[],hole:boolean){
  const loop:Vector2[]=[]
  for(const p of path){
    if(p.length===2){loop.push(new Vector2(...p));continue}
    const {x:a,y:b}=loop[loop.length-1],[u,v,x,y]=p
    for(let i=1;i<=7;i++){
      const t=i/7,q=1-t
      loop.push(new Vector2(q*q*a+2*t*q*u+t*t*x,q*q*b+2*t*q*v+t*t*y))
    }
  }
  if(ShapeUtils.isClockWise(loop)!==hole)loop.reverse()
  return loop
}
export const cohenTheatreGlyphs=Object.fromEntries(Object.entries(shapes).map(([k,paths])=>{
  const rings=paths.map((p,i)=>trace(p,i>0)),points=rings.flat()
  return [k,{rings,points,w:Math.max(...points.map(p=>p.x)),
    faces:ShapeUtils.triangulateShape(rings[0],rings.slice(1))}]
}))

export type Finish={face:string,side:string,depth:number}
// One solid letter, visible from both sides, centred on u.
export function cohenTheatreLetter(s:Section,k:string,u:number,w:number,y:number,h:number,v:number,
                                  {face,side,depth}:Finish){
  const {rings,points,faces,w:full}=cohenTheatreGlyphs[k]
  const at=(p:Vector2,d:number)=>s.at(u+(p.x/full-.5)*w,y+p.y*.01*h,v+d)
  const front=points.map(p=>at(p,depth)),rear=points.map(p=>at(p,0))
  for(const [a,b,c] of faces){
    s.g.tri(front[a],front[b],front[c],face,ALUMINUM)
    s.g.tri(rear[c],rear[b],rear[a],side,ALUMINUM)
  }
  for(const loop of rings)for(let i=0;i<loop.length;i++){
    const a=loop[i],b=loop[(i+1)%loop.length]
    s.g.quad(at(a,0),at(b,0),at(b,depth),at(a,depth),side,ALUMINUM)
  }
}
// Letters share even gaps between the two measured ends of a word.
export function cohenTheatreWord(s:Section,word:string,a:number,b:number,y:number,h:number,v:number,f:Finish){
  const wide=Array.from(word,k=>cohenTheatreGlyphs[k].w*.01*h)
  const gap=(b-a-wide.reduce((p,q)=>p+q,0))/Math.max(1,word.length-1)
  let u=a
  for(let i=0;i<word.length;i++){
    cohenTheatreLetter(s,word[i],u+wide[i]/2,wide[i],y,h,v,f)
    u+=wide[i]+gap
  }
}
