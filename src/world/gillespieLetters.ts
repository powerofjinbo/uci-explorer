import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {BRONZE} from './mesh'
import {north,letterHeight,numerals,signLines,south,west} from './gillespiePlan'
import {channelLetters} from './studentLetters'

const face='#7d6241',side='#4b3a26',back='#3a2d1e'

// Heavy italic figures of the street number, drawn on a 100 unit body.
// Straight points have two numbers, quadratic curves four.
type Stroke=(number[])[]
const figures:Record<string,Stroke[]>={
  '7':[[[4,100],[70,100],[72,86],[44,52,38,0],[15,0],[22,48,49,80],[22,80],[18,70],[6,70]]],
  '2':[[[1,0],[1,15],[20,34],[45,55,45,70],[45,83,33,83],[21,83,16,66],[1,70],[6,101,35,101],[68,101,68,74],[68,52,35,24],
    [30,19],[69,19],[67,0]]],
  '8':[[[17,53],[4,61,4,76],[4,101,36,101],[68,101,68,77],[68,62,54,54],[71,45,71,28],[71,-2,35,-2],[0,-2,0,27],[0,44,17,53]],
    [[36,61],[47,66,47,76],[47,85,36,85],[25,85,25,76],[25,66,36,61]],[[35,45],[22,40,22,28],[22,14,35,14],[49,14,49,28],[49,40,35,45]]],
}
const lean=.2

function trace(path:Stroke,hole:boolean){
  const loop:Vector2[]=[]
  for(const [u,v,x,y] of path){
    if(x===undefined)loop.push(new Vector2(u,v))
    else{
      const last=loop[loop.length-1]
      for(let i=1;i<=6;i++){
        const t=i/6,q=1-t
        loop.push(new Vector2(q*q*last.x+2*t*q*u+t*t*x,q*q*last.y+2*t*q*v+t*t*y))
      }
    }
  }
  if(loop[0].distanceTo(loop[loop.length-1])<1e-6)loop.pop()
  if(ShapeUtils.isClockWise(loop)!==hole)loop.reverse()
  return loop
}

function figure(s:Section,digit:string,a:number,b:number,y:number,height:number,depth:number){
  const rings=figures[digit].map((p,i)=>trace(p,i>0)),points=rings.flat()
  const skew=points.map(p=>p.x+lean*p.y),lo=Math.min(...skew),hi=Math.max(...skew)
  const at=(p:Vector2,d:number)=>s.at(a+(b-a)*(p.x+lean*p.y-lo)/(hi-lo),y+height*p.y*.01,d)
  for(const [i,j,k] of ShapeUtils.triangulateShape(rings[0],rings.slice(1)))
    s.g.tri(at(points[i],depth),at(points[j],depth),at(points[k],depth),face,BRONZE)
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length]
    s.g.quad(at(p,0),at(q,0),at(q,depth),at(p,depth),side,BRONZE)
  }
}

// The same two lines stand on both sides of the south-west corner. On the
// end wall they finish beside the corner, on the lane they start there.
export function gillespieLetters(s:Section){
  const lane=s.turn(west,south),end=s.turn(west,north,Math.PI/2),width=south-north
  for(const line of signLines)for(const [i,[l,r]] of line.at.entries()){
    const letter=line.text[i],w=r-l,c=(l+r)/2
    // The J of this face stands on the base line.
    const [h,drop]=letter==='J'?[letterHeight*100/117,letterHeight*17/117]:[letterHeight,0]
    for(const t of [lane.turn(line.start+c),end.turn(width-line.start-line.length+c)])
      channelLetters(t,letter,w,line.y+drop,h,0,face,side,back,.042,.007)
  }
  for(const [digit,l,r] of numerals.at)figure(end,digit,width-l,width-r,numerals.y,numerals.height,.03)
}
