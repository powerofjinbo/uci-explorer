import type {XY} from './surveySites'

// Physical Sciences Lecture Hall, in the Croul grid translated to 411.
// The centre comes from the conical part of the roof. The columns continue
// one bay past each end of the part shared by the two entrance photographs.
export const cx=3.687,cz=-2.432,rad=Math.PI/180
export const left=-10.621,back=12.086,topRadius=6.887
export const grade=14.826,plinth=15.84,beam=17.687,landing=18.494,parapet=19.501
export const underside=21.23,lip=22.148,crest=25.866
export const edge=12.52,front=12.355,recess=9.974
export const pitch=12.5,posts=Array.from({length:9},(_,i)=>45+(i-4)*pitch)
export const run=front*rad
export const leftEnd=cx-left,rightEnd=back-cz
export const wingStart=5*run,stairEnd=7.612
export const fullStart=-leftEnd/run,fullEnd=90+rightEnd/run
export const endAngle=(side:number,d:number)=>side===0?-d/run:90+d/run

// Continue the two tangents as straight lines. This keeps both end
// stairs parallel to the back walls and the landing tangent to the arc.
export function arc(a:number,r:number):XY{
  if(a<=0)return [cx+a*run,cz-r]
  if(a>=90)return [cx+r,cz+(a-90)*run]
  return [cx+r*Math.sin(a*rad),cz-r*Math.cos(a*rad)]
}
export function path(a:number,b:number,n=36){
  const list=[a]
  for(let k=0;k<=n;k++){
    const t=90*k/n
    if(t>a&&t<b)list.push(t)
  }
  list.push(b)
  return list
}
export function chain(a:number,b:number,r:number,n=36){
  return path(a,b,n).map(t=>arc(t,r))
}
export const highRoof:XY[]=[...chain(fullStart,fullEnd,topRadius),[left,back]]
export const hood=chain(fullStart,fullEnd,edge)
export const yard:XY[]=[[2.219,16.925],[-10.243,16.925],[-15.604,11.594],[-15.604,-.718],
  [left,-.718],[left,cz-edge]]
export const footprint:XY[]=[...hood,[2.219,back],...yard.slice(0,-1)]
export const seatWall:XY[]=[
  [left,cz-topRadius],[cx-11.095,cz-topRadius],[cx-11.095,cz-recess],[cx,cz-recess],
  [cx+2.912,cz-recess],[cx+4.812,cz-8.074],[cx+7.215,cz-8.074],
  [cx+8.074,cz-7.215],[cx+8.074,cz-4.812],[cx+recess,cz-2.912],
  [cx+recess,cz+11.093],[cx+topRadius,cz+11.093],[cx+topRadius,back],
  [2.219,back],...yard.slice(0,-1),
]
export const postWidth=.658
export function postPlan(a:number):XY[]{
  const [x,z]=arc(a,front-postWidth/2),h=postWidth/2
  const angle=Math.min(90,Math.max(0,a))*rad,c=h*Math.cos(angle),s=h*Math.sin(angle)
  return [[x-c+s,z-s-c],[x+c+s,z+s-c],[x+c-s,z+s+c],[x-c-s,z-s+c]]
}
const wing=(side:number,a:number,b:number,r:number,R:number):XY[]=>[arc(endAngle(side,a),r),
  arc(endAngle(side,b),r),arc(endAngle(side,b),R),arc(endAngle(side,a),R)]
export const walls:XY[][]=[seatWall,...posts.slice(1,-1).map(postPlan)]
for(const side of [0,1]){
  const end=side?rightEnd:leftEnd
  walls.push(wing(side,wingStart-postWidth/2,stairEnd,recess,front),
    wing(side,end-.67,end,edge-.67,edge),wing(side,11.095,11.765,edge-.67,edge))
}

// The freestanding screen to 413 has its own tighter curve. Distances
// follow the centre of the concrete, starting at the 411 tangent point.
// The opposite tangent turns a further 8.43 degrees past a quarter turn.
export const linkRadius=6.96,linkEnd=linkRadius*(Math.PI*.5+.1471)
export const linkAngle=(s:number)=>Math.max(0,Math.min(linkEnd,s))/linkRadius
export const linkPosts=[-4.256,-1.482,1.303,4.086,6.871,9.656,12.441,15.441]
export const linkDepth=.36,linkHalf=.329
export function onLink(s:number,offset=0):XY{
  const a=linkAngle(s),r=linkRadius-offset,t=s-linkRadius*a
  return [10.987-r*Math.cos(a)+t*Math.sin(a),18.114+r*Math.sin(a)+t*Math.cos(a)]
}
for(const k of linkPosts){
  walls.push([onLink(k-linkHalf,-linkDepth),onLink(k+linkHalf,-linkDepth),
    onLink(k+linkHalf,linkDepth),onLink(k-linkHalf,linkDepth)])
}
