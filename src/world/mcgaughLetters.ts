import {ShapeUtils,Vector2} from 'three'
import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {BRONZE} from './mesh'
import {barFace,eastBar,facets,westBar,westWindows} from './mcgaughPlan'

// Bronze Roman capitals on the west front and around the north drum. A
// four-number entry is a quadratic curve with its control point first.
type Stroke=[number,number]|[number,number,number,number]
const outlines:Record<string,Stroke[][]>={
  M:[[[0,0],[0,5],[9,8],[9,92],[0,95],[0,100],[24,100],[52,30],[80,100],[104,100],[104,95],[95,92],
    [95,8],[104,5],[104,0],[71,0],[71,5],[80,8],[80,80],[48,0],[44,0],[16,78],[16,8],[25,5],[25,0]]],
  A:[[[0,0],[0,5],[8,8],[42,100],[50,100],[86,8],[95,5],[95,0],[58,0],[58,5],[68,8],[60,30],[27,30],
    [19,8],[30,5],[30,0]],[[30,38],[57,38],[44,76]]],
  U:[[[0,100],[36,100],[36,95],[26,92],[26,35],[26,7,48,7],[73,7,73,36],[73,92],[62,95],[62,100],
    [92,100],[92,95],[82,92],[82,35],[82,-2,45,-2],[10,-2,10,34],[10,92],[0,95]]],
  H:[[[0,0],[0,5],[10,8],[10,92],[0,95],[0,100],[36,100],[36,95],[26,92],[26,56],[66,56],[66,92],
    [56,95],[56,100],[92,100],[92,95],[82,92],[82,8],[92,5],[92,0],[56,0],[56,5],[66,8],[66,48],
    [26,48],[26,8],[36,5],[36,0]]],
  L:[[[0,0],[0,5],[10,8],[10,92],[0,95],[0,100],[37,100],[37,95],[26,92],[26,8],[58,8],[68,26],[73,26],[69,0]]],
  C:[[[80,75],[75,75],[71,94,52,94],[18,94,18,52],[18,6,50,6],[72,6,79,27],[84,27],[80,4],[67,-2,48,-2],
    [1,-2,1,49],[1,101,51,101],[68,101,79,96]]],
  G:[[[80,75],[75,75],[71,94,52,94],[18,94,18,50],[18,6,50,6],[62,6,68,10],[68,38],[56,42],[56,47],
    [94,47],[94,42],[84,38],[84,6],[68,-2,48,-2],[1,-2,1,49],[1,101,51,101],[68,101,79,96]]],
}
function loop(path:Stroke[],hole:boolean){
  const list:Vector2[]=[]
  for(const p of path){
    if(p.length===2){list.push(new Vector2(...p));continue}
    const {x,y}=list[list.length-1],[a,b,c,d]=p
    for(let i=1;i<=5;i++){
      const t=i/5,q=1-t
      list.push(new Vector2(q*q*x+2*t*q*a+t*t*c,q*q*y+2*t*q*b+t*t*d))
    }
  }
  return ShapeUtils.isClockWise(list)===hole?list:list.reverse()
}
const glyphs=Object.fromEntries(Object.entries(outlines).map(([key,paths])=>{
  const rings=paths.map((p,i)=>loop(p,i>0)),points=rings.flat()
  return [key,{rings,points,width:Math.max(...points.map(p=>p.x)),
    faces:ShapeUtils.triangulateShape(rings[0],rings.slice(1))}]
}))
export type Place=(t:number)=>{s:Section,x:number}
// A lower-case c in the title denotes the small capital of "Mc".
// Keep the cast faces inside the 27 mm origin bias of the diffuse-sky
// rays. A ray starting inside the bronze blackens a whole stone panel.
export function letters(title:string,width:number,y:number,height:number,place:Place,depth=.019){
  const sizes=Array.from(title,k=>k===' '?.3*height:glyphs[k.toUpperCase()].width*.01*height*(k==='c'?.7:1))
  const gap=(width-sizes.reduce((a,b)=>a+b,0))/(title.length-1)
  let cursor=-width/2
  Array.from(title).forEach((key,i)=>{
    const w=sizes[i],mid=cursor+w/2
    cursor+=w+gap
    if(key===' ')return
    const {points,faces,rings,width:span}=glyphs[key.toUpperCase()]
    const {s,x}=place(mid),k=height*.01*(key==='c'?.7:1)
    const at=(p:Vector2,d:number)=>s.at(x+(p.x-span/2)*k,y+p.y*k,d)
    for(const [a,b,c] of faces)s.g.tri(at(points[a],depth),at(points[b],depth),at(points[c],depth),'#5a463a',BRONZE)
    for(const ring of rings)ring.forEach((p,j)=>{
      const q=ring[(j+1)%ring.length]
      s.g.quad(at(p,0),at(q,0),at(q,depth),at(p,depth),'#46362d',BRONZE)
    })
  })
}
// Follow the faceted end of the east bar by arc length. A reader facing
// south sees the title advance from east to west.
export function drumPlace(s:Section,centre:number):Place{
  const {u,n,r}=eastBar,step=Math.PI/facets
  const k=r*Math.cos(step/2),start=-Math.acos((centre-u)/r)
  return t=>{
    const angle=start-t/r,mid=(Math.floor(angle/step)+.5)*step
    const f=s.turn(u+k*Math.cos(mid),n+k*Math.sin(mid),mid+Math.PI/2+Math.PI)
    return {s:f,x:-k*Math.tan(angle-mid)}
  }
}
export function signs(s:Section,text:Inscriptions){
  const west=s.turn(barFace(westBar,-1),westWindows-.05,Math.PI/2)
  letters('Mc GAUGH HALL',3.85,13.5,.35,t=>({s:west,x:t}))
  text.put(west.at(0,13.02,.012),west.grid.angle,'503',.38,.19,'#4e4038')
  letters('Mc GAUGH',2.35,12.82,.36,drumPlace(s,-9.1))
  letters('HALL',1.3,12.27,.36,drumPlace(s,-8.95))
  const {s:plate,x}=drumPlace(s,-10.03)(0)
  plate.block(x-.17,x+.17,11.12,11.38,-.01,.022,'#1f2224')
  text.put(plate.at(x,11.25,.03),plate.grid.angle,'503',.25,.14,'#ece9df')
}
