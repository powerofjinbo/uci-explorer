import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE} from './mesh'
import {channelLetters} from './studentLetters'
import {lower,upper} from './parkviewPlan'

// Additional capitals for the two four-line names. Outlines use the
// same hundred-unit cap height as the other bronze campus inscriptions.
const extras:Record<string,number[][]>={
  P:[
    [0,0,0,4,10,7,10,93,0,96,0,100,42,100,56,98,67,91,73,82,74,73,72,62,65,53,55,47,42,45,
      26,45,26,7,39,4,39,0],
    [26,93,26,52,39,52,48,55,54,61,57,70,56,81,51,89,42,93],
  ],
  K:[[0,0,0,4,10,7,10,93,0,96,0,100,38,100,38,96,26,93,26,50,70,93,61,96,61,100,93,100,93,96,
    81,93,44,56,83,8,94,4,94,0,58,0,58,4,64,7,33,46,26,39,26,7,38,4,38,0]],
  W:[[0,100,36,100,36,96,26,93,48,26,64,73,57,93,49,96,49,100,86,100,86,96,75,93,97,26,118,93,
    108,96,108,100,139,100,139,96,127,92,96,0,89,0,69,60,47,0,40,0,10,92,0,96]],
  M:[[0,0,0,4,11,7,11,93,0,96,0,100,28,100,61,26,93,100,119,100,119,96,108,93,108,7,119,4,
    119,0,81,0,81,4,92,7,92,77,58,0,53,0,20,76,20,7,31,4,31,0]],
  B:[
    [0,0,0,4,10,7,10,93,0,96,0,100,47,100,62,97,72,89,75,77,71,65,60,56,52,54,65,51,76,43,
      81,31,79,18,73,9,65,4,52,0],
    [26,93,26,57,40,57,52,61,57,70,57,83,51,90,42,93],
    [26,50,26,7,46,7,56,11,62,19,63,31,59,42,50,48,43,50],
  ],
  G:[[83,74,78,74,70,87,60,93,48,94,35,90,25,81,20,67,18,51,20,34,25,21,36,11,48,6,59,6,69,10,
    69,40,56,44,56,48,96,48,96,44,85,40,85,8,69,1,53,-1,37,1,22,7,11,16,4,30,1,48,3,66,10,81,
    22,93,37,99,53,101,69,99,83,94]],
}

const face='#43352d',edge='#5e5044',depth=.014
function cast(s:Section,paths:number[][],w:number,h:number,y:number){
  const loops=paths.map((p,i)=>{
    const loop=Array.from({length:p.length/2},(_,j)=>new Vector2(p[2*j],p[2*j+1]))
    if(ShapeUtils.isClockWise(loop)!==(i>0))loop.reverse()
    return loop
  })
  const points=loops.flat(),width=Math.max(...points.map(p=>p.x))
  const at=(p:Vector2,d:number)=>s.at(w*p.x/width,y+h*p.y/100,.005+d)
  for(const [a,b,c] of ShapeUtils.triangulateShape(loops[0],loops.slice(1)))
    s.g.tri(at(points[a],depth),at(points[b],depth),at(points[c],depth),face,BRONZE)
  for(const ring of loops)for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length]
    s.g.quad(at(a,0),at(b,0),at(b,depth),at(a,depth),edge,BRONZE)
  }
}

const width:Record<string,number>={A:96,B:81,C:83,D:95,E:72,G:96,I:36,K:94,L:72,M:119,N:97,O:93,
  P:74,R:91,S:64,U:91,V:97,W:139,4:78,0:72,3:65}
const rows:[string,number][]=[['PARKVIEW',1.101],['CLASSROOM',1.374],['BUILDING',1.035],['403',.351]]
function name(s:Section,top:number,scale:number){
  for(const [i,[word,length]] of rows.entries()){
    const total=Array.from(word).reduce((a,c)=>a+width[c]+12,-12)
    const k=length*scale/total,y=top-i*.241*scale-.171*scale
    let x=0
    for(const c of word){
      const w=width[c]*k,h=.171*scale
      if(extras[c])cast(s.turn(x),extras[c],w,h,y)
      else channelLetters(s.turn(x+w*.5),c,w,y,h,.005,face,edge,face,depth)
      x+=w+12*k
    }
  }
}

export function parkviewLetters(s:Section){
  name(s.turn(11.521,lower.front,Math.PI),12.944,1)
  name(s.turn(upper.a,-1.14,Math.PI/2),13.053,.933)
}
