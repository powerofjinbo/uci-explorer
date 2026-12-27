import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE,BURNISHED} from './mesh'

// Roman capitals used for the cast letters at the Student Center,
// Student Services and the low Cross-Cultural Center monument.
type Line=[number,number]
type Curve=[number,number,number,number]
type Outline=(Line|Curve)[]
const capitals:Record<string,Outline[]>={
  '-':[[[1,35],[1,45],[39,45],[39,35]]],
  '.':[[[0,6],[0,13,7,13],[14,13,14,6],[14,-1,7,-1],[0,-1,0,6]]],
  '4':[[[1,30],[52,100],[64,100],[64,34],[78,34],[78,25],[64,25],[64,7],
    [75,4],[75,0],[34,0],[34,4],[47,7],[47,25],[1,25]],[[14,34],[47,34],[47,81]]],
  '7':[[[3,100],[72,100],[72,94],[34,-1],[21,-1],[62,86],[17,86],[8,71],[3,71]]],
  H:[[[0,0],[0,4],[11,7],[11,93],[0,96],[0,100],[39,100],[39,96],[27,93],[27,55],
    [70,55],[70,93],[59,96],[59,100],[98,100],[98,96],[86,93],[86,7],[98,4],[98,0],
    [59,0],[59,4],[70,7],[70,48],[27,48],[27,7],[39,4],[39,0]]],
  J:[[[12,100],[53,100],[53,96],[41,93],[41,22],[41,-12,5,-17],[2,-12],[25,-4,25,20],
    [25,93],[12,96]]],
  '0':[[[36,101],[72,101,72,50],[72,-2,36,-2],[0,-2,0,50],[0,101,36,101]],
    [[36,94],[17,94,17,50],[17,5,36,5],[55,5,55,50],[55,94,36,94]]],
  '5':[[[10,100],[62,100],[60,86],[17,86],[14,64],[65,65,65,33],[65,-1,28,-1],
    [12,-1,1,7],[0,23],[5,24],[12,6,28,6],[47,6,47,30],[47,54,6,54]]],
  A:[[[0,0],[0,4],[10,8],[44,101],[50,101],[86,8],[96,4],[96,0],[58,0],[58,4],
    [68,8],[59,32],[28,32],[20,8],[31,4],[31,0]],[[31,40],[56,40],[43,76]]],
  I:[[[0,0],[0,4],[10,8],[10,92],[0,96],[0,100],[36,100],[36,96],[26,92],[26,8],[36,4],[36,0]]],
  L:[[[0,0],[0,4],[10,8],[10,92],[0,96],[0,100],[39,100],[39,96],[26,92],[26,7],
    [57,7],[67,24],[72,23],[68,0]]],
  V:[[[0,100],[39,100],[39,96],[27,92],[52,25],[77,92],[66,96],[66,100],[97,100],
    [97,96],[87,92],[51,-1],[44,-1],[9,92],[0,96]]],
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
                               face='#ffda84',side='#94652f',back='#75522f',depth=.066,bevel=0,polished=false,tracking=10){
  const run=Array.from(title,k=>alphabet[k])
  // Tuck the period below the diagonal of the V without changing the
  // surveyed length of the line.
  const steps=run.map((g,i)=>g?g.w+(title[i]==='V'&&title[i+1]==='.'?-2:tracking):38)
  const total=steps.reduce((a,b)=>a+b,-tracking)
  let advance=0
  for(const [k,glyph] of run.entries()){
    if(!glyph){advance+=steps[k];continue}
    const at=(p:Vector2,d:number)=>s.at(length*((p.x+advance)/total-.5),y+p.y*.01*height,v+d)
    const {points,triangles,rings}=glyph
    const metal=polished?BURNISHED:BRONZE
    const front=points.map(p=>at(p,depth)),rear=points.map(p=>at(p,0))
    for(const [a,b,c] of triangles){
      s.g.tri(front[a],front[b],front[c],face,metal)
      s.g.tri(rear[c],rear[b],rear[a],back)
    }
    for(const loop of rings){
      // Offset the outline in metres, after fitting each row. The
      // counters are clockwise, so the lip turns into the opening.
      const sx=length/total,sy=.01*height
      const flank=(a:Vector2,b:Vector2)=>new Vector2(sy*(b.y-a.y),-sx*(b.x-a.x)).normalize()
      const rim=bevel?loop.map((p,i)=>{
        const a=flank(loop[(i+loop.length-1)%loop.length],p),b=flank(p,loop[(i+1)%loop.length])
        const d=bevel/Math.max(.65,1+a.dot(b))
        return new Vector2(p.x+d*(a.x+b.x)/sx,p.y+d*(a.y+b.y)/sy)
      }):loop
      for(let i=0;i<loop.length;i++){
        const j=(i+1)%loop.length,a=rim[i],b=rim[j]
        const edgeA=at(a,depth-bevel),edgeB=at(b,depth-bevel)
        s.g.quad(at(a,0),at(b,0),edgeB,edgeA,side,BRONZE)
        if(bevel)s.g.quad(edgeA,edgeB,at(loop[j],depth),at(loop[i],depth),face,metal)
      }
    }
    advance+=steps[k]
  }
}
