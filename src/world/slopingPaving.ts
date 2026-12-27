import {ShapeUtils,Vector2} from 'three'
import type {Section} from './construction'
import {CONCRETE,type Tint,type XYZ} from './mesh'
import type {XY} from './surveySites'

// Model the paved perimeter and the dropped concrete edge together.
// The level function also serves as the pedestrian surface on each plane.
export type Level=(x:number,z:number)=>number
export function paving(t:Section,path:XY[],y:Level,color:Tint,mat=CONCRETE,skirt=.337){
  const shape=path.map(p=>new Vector2(...p))
  const point=([u,v]:XY)=>t.at(u,y(u,v),v)
  const corners=path.map(point)
  for(const [i,j,k] of ShapeUtils.triangulateShape(shape,[]))
    t.g.tri(corners[i],corners[k],corners[j],color,mat)
  const clockwise=ShapeUtils.isClockWise(shape)
  const foot=([x,y,z]:XYZ):XYZ=>[x,y-skirt,z]
  for(let i=0;i<path.length;i++){
    const j=(i+1)%path.length
    const a=corners[clockwise?i:j],b=corners[clockwise?j:i]
    t.g.quad(foot(a),foot(b),b,a,color,CONCRETE)
  }
}

export function pavingJoint(t:Section,a:XY,b:XY,y:Level,width=.013,c:Tint='#726657'){
  const d=Math.hypot(b[0]-a[0],b[1]-a[1]),u=-(b[1]-a[1])/d*width/2,v=(b[0]-a[0])/d*width/2
  const p=([x,z]:XY,k:number)=>t.at(x+u*k,y(x+u*k,z+v*k)+.004,z+v*k)
  t.g.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),c,0,width,d)
}
