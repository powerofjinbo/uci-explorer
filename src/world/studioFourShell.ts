import {ShapeUtils,Vector2,Vector3} from 'three'
import type {Section} from './construction'
import type {Tint,XYZ} from './mesh'
import type {XY} from './surveySites'

// Peach stucco, dark stained timber and pale galvanised steel. The entrance
// photograph was taken in full shade under a blue sky, so these are its
// sampled values after removing that cast.
export const studioFourTint={
  stucco:'#ddb4a2',trim:'#d3a795',base:'#d2a593',timber:'#3d2b27',board:'#4b3832',
  clay:'#a2604c',warmClay:'#b06b54',capClay:'#ac7059',mortar:'#c6b5a5',
  oak:'#b67c41',oakEdge:'#8d5a2c',kick:'#444b55',frame:'#94a5b3',rail:'#8e9ba7',lamp:'#373c45',
  concrete:'#b5b1ab',riser:'#a5a19c',paving:'#c98f7a',coping:'#e6ddd2',bronze:'#5d8279',
}

// Corners run from the lower right, up and round to the lower left when
// seen from outside. This is the winding of Section.face, with free depth.
export function sheet(s:Section,a:XYZ,b:XYZ,c:XYZ,d:XYZ,tint:Tint,finish=0){
  s.g.quad(s.at(...a),s.at(...b),s.at(...c),s.at(...d),tint,finish,1,1,.9)
}
type Edge=number|((y:number)=>number)
const value=(e:Edge,y:number)=>typeof e==='number'?e:e(y)
// A straight or battered strip of wall between two heights.
export function strip(s:Section,left:Edge,right:Edge,low:number,high:number,depth:Edge,tint:Tint,finish=0){
  sheet(s,[value(right,low),low,value(depth,low)],[value(right,high),high,value(depth,high)],
    [value(left,high),high,value(depth,high)],[value(left,low),low,value(depth,low)],tint,finish)
}
// A flat outline facing +v, with real openings.
export function plate(s:Section,outline:XY[],holes:XY[][],depth:number,tint:Tint,finish=0){
  const contour=outline.map(p=>new Vector2(...p)),cuts=holes.map(h=>h.map(p=>new Vector2(...p)))
  const faces=ShapeUtils.triangulateShape(contour,cuts)
  const points=[...contour,...cuts.flat()].map(p=>s.at(p.x,p.y,depth))
  for(const [a,b,c] of faces)s.g.tri(points[a],points[b],points[c],tint,finish)
}
// Square timber along any line, with its sides upright.
export function timber(s:Section,a:XYZ,b:XYZ,width:number,height:number,tint:Tint,finish=0){
  const run=new Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
  const flank=new Vector3(0,1,0).cross(run).normalize(),rise=flank.clone().cross(run)
  const ring=(p:XYZ)=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>s.at(
    p[0]+flank.x*i*width/2+rise.x*j*height/2,
    p[1]+flank.y*i*width/2+rise.y*j*height/2,
    p[2]+flank.z*i*width/2+rise.z*j*height/2))
  const p=ring(a),q=ring(b)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    s.g.quad(p[i],q[i],q[j],p[j],tint,finish)
  }
  s.g.quad(p[0],p[1],p[2],p[3],tint,finish)
  s.g.quad(q[3],q[2],q[1],q[0],tint,finish)
}
// The disc that closes a pipe where it starts, seen against its run.
function disc(s:Section,mouth:XYZ,tail:XYZ,r:number,tint:Tint,sides:number){
  const run=new Vector3(tail[0]-mouth[0],tail[1]-mouth[1],tail[2]-mouth[2]).normalize()
  const flank=(Math.abs(run.y)>.999?new Vector3(1,0,0):new Vector3(0,1,0).cross(run)).normalize(),rise=flank.clone().cross(run)
  const rim=(i:number)=>{
    const a=2*Math.PI*i/sides,c=r*Math.cos(a),q=r*Math.sin(a)
    return s.at(mouth[0]+flank.x*c+rise.x*q,mouth[1]+flank.y*c+rise.y*q,mouth[2]+flank.z*c+rise.z*q)
  }
  for(let i=0;i<sides;i++)s.g.tri(s.at(...mouth),rim(i),rim(i+1),tint)
}
// A barrel tile with its lower, wider mouth closed. Overlapping tails hide
// the other end, so only the visible disc needs faces.
export function barrelTile(s:Section,mouth:XYZ,tail:XYZ,r:number,end:number,tint:Tint,sides:number){
  s.pipe(mouth,tail,r,tint,sides,end)
  disc(s,mouth,tail,r,'#7d4b3d',sides)
}
// Handrail tube with welded ends.
export function tube(s:Section,a:XYZ,b:XYZ,r:number,tint:Tint,sides=8){
  s.pipe(a,b,r,tint,sides)
  disc(s,a,b,r,tint,sides)
  disc(s,b,a,r,tint,sides)
}
export function octagon(y:number,flat:number,grow=0):XY[]{
  const r=(flat+grow)/Math.cos(Math.PI/8)
  return Array.from({length:8},(_,i)=>{
    const t=(i+.5)*Math.PI/4
    return [r*Math.cos(t),y+r*Math.sin(t)] as XY
  })
}
