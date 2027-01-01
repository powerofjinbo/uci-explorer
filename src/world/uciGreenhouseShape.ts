import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {SAIL,SANDED,shade,type Tint,type XYZ} from './mesh'

export type Cut=readonly [u:number,y:number]

// Extrude a counterclockwise (u,y) cut from station a to b along +v. An
// optional lift follows the long houses, whose ridges are not quite level.
export function extrude(s:Section,cut:readonly Cut[],a:number,b:number,tint:Tint,finish=SANDED,
  ends=true,lift:(v:number)=>number=()=>0){
  if(b<=a)throw RangeError('Invalid extrusion')
  const at=([u,y]:Cut,v:number):XYZ=>s.at(u,y+lift(v),v)
  for(let i=0;i<cut.length;i++){
    const p=cut[i],q=cut[(i+1)%cut.length]
    s.g.quad(at(p,a),at(q,a),at(q,b),at(p,b),tint,finish)
  }
  if(!ends)return
  for(const [i,j,k] of ShapeUtils.triangulateShape(cut.map(([u,y])=>new Vector2(u,y)),[])){
    s.g.tri(at(cut[i],b),at(cut[j],b),at(cut[k],b),tint,finish)
    s.g.tri(at(cut[k],a),at(cut[j],a),at(cut[i],a),tint,finish)
  }
}

// One sheet between a lower and an upper edge, facing the sky.
export function slope(s:Section,low:Cut,high:Cut,a:number,b:number,tint:Tint,finish=SAIL,
  lift:(v:number)=>number=()=>0){
  const at=([u,y]:Cut,v:number):XYZ=>s.at(u,y+lift(v),v)
  if(high[0]>low[0])s.g.quad(at(low,a),at(low,b),at(high,b),at(high,a),tint,finish)
  else s.g.quad(at(high,a),at(high,b),at(low,b),at(low,a),tint,finish)
}
export const along=(low:Cut,high:Cut,t:number,h=0):Cut=>{
  const du=high[0]-low[0],dy=high[1]-low[1],r=Math.hypot(du,dy),k=Math.sign(du)
  return [low[0]+du*t-k*dy/r*h,low[1]+dy*t+k*du/r*h]
}
// A slender bar lying on the slope, raised above the sheet by h.
export function bar(s:Section,low:Cut,high:Cut,v:number,w:number,h:number,tint:Tint,finish=SANDED,
  lift:(v:number)=>number=()=>0){
  // The underside would coincide with the sheet, so only three faces exist.
  const at=([u,y]:Cut,z:number):XYZ=>s.at(u,y+lift(z),z)
  const l=along(low,high,0),r=along(low,high,1),lt=along(low,high,0,h),rt=along(low,high,1,h)
  const a=v-w/2,b=v+w/2,[p,q,pt,qt]=high[0]>low[0]?[l,r,lt,rt]:[r,l,rt,lt]
  slope(s,lt,rt,a,b,tint,finish,lift)
  s.g.quad(at(p,b),at(q,b),at(qt,b),at(pt,b),tint,finish)
  s.g.quad(at(q,a),at(p,a),at(pt,a),at(qt,a),tint,finish)
}
// A vertical sheet in the facade plane whose head may follow a gable.
export function sheet(s:Section,a:number,b:number,y:number,left:number,right:number,v:number,tint:Tint,finish=SAIL){
  const p=s.at
  // The outer sheets of a gable run out to nothing at the eaves.
  if(right-y<.001)s.g.tri(p(b,y,v),p(a,left,v),p(a,y,v),tint,finish)
  else if(left-y<.001)s.g.tri(p(b,y,v),p(b,right,v),p(a,y,v),tint,finish)
  else s.g.quad(p(b,y,v),p(b,right,v),p(a,left,v),p(a,y,v),tint,finish)
}

// Panels differ by a few per cent. The sequence is fixed, so both meshes
// and every rebuild get the same tones.
const tones=[.965,1.02,.99,1.035,.975,1.005,.95,1.015]
const cache=new Map<string,ReturnType<typeof shade>[]>()
export function tone(tint:string,i:number,j=0){
  let set=cache.get(tint)
  if(!set)cache.set(tint,set=tones.map(k=>shade(tint,k)))
  return set[(i*5+j*3+(i*j)%7)%tones.length]
}
