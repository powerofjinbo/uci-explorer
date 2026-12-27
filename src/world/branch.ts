import * as T from 'three'
import { TAU, clamp } from './campus'

type V = T.Vector3
export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const at = (a: number, d: number, y: number) => vec(Math.cos(a) * d, y, Math.sin(a) * d)
export const along = (p: V, a: number, d: number, y: number) => p.clone().add(at(a, d, y))

export class Geometry {
  constructor(readonly base:number){}
  private offsets:number[]=[]

  private points: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private uv: number[] = []
  private indices: number[] = []
  private grid(rows:number, cols:number, outside=false) {
    const start = this.points.length / 3
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const a = start + i * (cols + 1) + j,
          b = a + cols + 1
        if(outside)this.indices.push(a,b+1,b,a,a+1,b+1)
        else this.indices.push(a,b,b+1,a,b+1,a+1)
      }
  }
  private add(p: V, n: V, c: T.Color, u: number, v: number, k: number) {
    this.points.push(p.x, p.y, p.z)
    this.normals.push(n.x, n.y, n.z)
    this.uv.push(u, v)
    this.colors.push(c.r * k, c.g * k, c.b * k)
  }
  // Consecutive cross sections share normals and a continuous bark mapping.
  limb(path: V[], radii: number[], segments: number, color: T.Color, seed: number) {
    if(segments>=7&&path.length>=4&&path[0].y>=.034){
      // Centripetal knots avoid loops on the sharp small elbows. Knots
      // themselves stay fixed so their child limbs share the attachment.
      const count=path.length-1
      const curve=new T.CatmullRomCurve3(path)
      const linear=radii
      path=curve.getPoints(count*3)
      radii=path.map((_,k)=>{
        const i=Math.min(count-1,Math.floor(k/3))
        const u=k/3-i
        return linear[i]*(1-u)+linear[i+1]*u
      })
    }
    this.grid(path.length - 1, segments,true)
    const ref = vec(0.87, 0.12, 0.23).normalize()
    let v = seed
    for (let i = 0; i < path.length; i++) {
      const p = path[i],
        end = path[Math.min(i + 1, path.length - 1)],
        prev = path[Math.max(i - 1, 0)]
      const axis = end.clone().sub(prev).normalize()
      const cross = vec().crossVectors(ref, axis).normalize()
      ref.crossVectors(axis, cross).normalize()
      if(i)v+=p.distanceTo(prev)
      for (let j = 0; j <= segments; j++) {
        const t = (TAU * j) / segments + seed + i * 0.053
        const n = cross.clone().multiplyScalar(Math.cos(t)).addScaledVector(ref, Math.sin(t))
        const rib = Math.sin(t * 4.0 + i * 0.1 + seed * 17) + 0.46 * Math.sin(t * 9 - i * 0.3)
        const x=p.clone().addScaledVector(n,radii[i]*(1+(p.y<.06?.086:.049)*rib))
        this.offsets.push(x.x-p.x,x.y-p.y,x.z-p.z)
        const diff = (radii[Math.max(0,i-1)]-radii[Math.min(path.length-1,i+1)]) / Math.max(.0001,prev.distanceTo(end))
        n.addScaledVector(axis,clamp(diff,-.67,.74)).normalize()
        this.add(x, n, color, j / segments, v, (.407+.593*clamp(p.y*14.1))*(.94+.079*rib)*(.928-.148*clamp(p.y*1.37)))
      }
    }
  }
  // Model a twig as a bent blade with a curved cross-section. Lighting is
  // distributed across the crown instead of switching at billboard edges.
  spray(
    origin: V,
    end: V,
    width: number,
    roll: number,
    index: number,
    tint: T.Color,
    steps: number,
    curve: number
  ) {
    this.grid(steps, steps)
    const main = end.clone().sub(origin)
    const side = vec(main.z, 0.0, -main.x)
    if (side.lengthSq() < 1e-5) side.set(1, 0, 0)
    side.normalize().applyAxisAngle(main.clone().normalize(), roll)
    const facing = vec().crossVectors(side, main).normalize()
    for (let j = 0; j <= steps; j++) {
      const y = j / steps
      for (let i = 0; i <= steps; i++) {
        const x = i / steps
        const bend = (1 - Math.pow(2 * x - 1, 2)) * Math.sin(y * Math.PI)
        const p = origin
          .clone()
          .addScaledVector(main, y)
          .addScaledVector(side, (x - 0.5) * width)
        p.addScaledVector(facing, bend * width * 0.093)
        p.y += 4 * curve * y * (1 - y)
        const normal=vec(p.x*1.284,.149+(p.y-(.5+.5*this.base))*.68,p.z*1.284)
          .addScaledVector(side, (x - 0.5) * 0.25)
          .addScaledVector(facing, 0.086 * bend)
          .normalize()
        const gain = clamp(
          0.71+(y-.39)*.317+(p.y-.52)*.513+Math.hypot(p.x,p.z)*.591,
          0.42,
          1.33
        )
        this.add(
          p,
          normal,
          tint,
          ((index%6)+.01+.98*x)/6,
          1-(Math.floor(index/6)+.011+.978*(1-y))/6,
          gain
        )
      }
    }
  }
  // A close feather palm has enough parallax to see between pinnae.
  // Sample the opaque leaf tissue inside the palm tile and model the
  // taper, twist and drooping silhouette of each individual blade.
  feather(point:(t:number)=>V,angle:number,span:number,count:number,tint:T.Color,rng:()=>number){
    const dir=at(angle,1,0)
    const uv=(u:number,v:number)=>[(1.393+.011*u)/6,1-(1.117+.071*v)/6] as const
    for(let i=0;i<count;i++){
      for(const side of [-1,1]){
        const t=(i+.37+.119*side+.18*rng())/count
        const position=.083+.904*t
        const arc=Math.sin(t*Math.PI)
        const start=point(position)
        const axis=point(Math.min(1,position+.053)).sub(start).normalize()
        const width=span*(.046+.031*arc)*(.83+.281*rng())
        const length=span*(.19+.438*Math.pow(arc,.76))*(.738+.409*rng())
        const fan=at(angle+side*(1.043+.33*arc+rng()*.11),1,0)
        const up=fan.clone().multiplyScalar(.725).addScaledVector(axis,.275).normalize()
        const bend=.233+.177*rng()
        const middle=start.clone().addScaledVector(up,length*.454)
        middle.y+=length*(.109-.171*t)
        const tip=start.clone().addScaledVector(up,length*.962)
        tip.y-=length*(bend+.319*t)
        const end=tip.clone().sub(middle).normalize()
        const cross=dir.clone().lerp(axis,.69).normalize().multiplyScalar(width*.45)
        cross.y+=(rng()-.5)*.39*width
        const n1=vec().crossVectors(up,cross).normalize().multiplyScalar(side)
        if(n1.y<0)n1.negate()
        const n2=vec().crossVectors(end,cross).normalize().multiplyScalar(side)
        if(n2.y<0)n2.negate()
        const idx=this.points.length/3
        const k=.683+.423*rng()+.124*t
        this.add(start.clone().addScaledVector(cross,-.61),n1,tint,...uv(-1,0),k*.71)
        this.add(start.clone().addScaledVector(cross,.61),n1,tint,...uv(1,0),k*.81)
        this.add(middle.clone().sub(cross),n1,tint,...uv(-1,.42),k)
        this.add(middle.clone().add(cross),n2,tint,...uv(1,.42),k*1.14)
        this.add(tip,n2,tint,...uv(0,1),k*.978)
        this.indices.push(idx,idx+2,idx+1,idx+1,idx+2,idx+3,idx+2,idx+4,idx+3)
      }
    }
  }
  finish(profile=true) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.points, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    if(this.offsets.length)geo.setAttribute('stemDelta',new T.Float32BufferAttribute(this.offsets,3))
    geo.setIndex(this.indices)
    if(!profile)return geo
    // Unit-circle interpolation is shared by every instance of this tree.
    // Bake weights once so the vertex shader needs only two dot products.
    const n=this.points.length/3
    const a=new Uint8Array(4*n),b=new Uint8Array(4*n)
    const factors=new Float32Array(2*n)
    for(let i=0;i<n;i++){
        const x=this.points[3*i],y=this.points[3*i+1],z=this.points[3*i+2]
        const index=(8+Math.atan2(z,x)*8/TAU)%8
        const k=Math.floor(index)
        const phase=index-k
        const w=Math.round(255*phase*phase*(3-2*phase))
        const set=(j:number,v:number)=>{(j<4?a:b)[4*i+(j&3)]=v}
        set(k,255-w)
        set((k+1)&7,w)
        const t=clamp(y/(.61+.27*this.base))
        factors[2*i]=t*t*(3.-2.*t)
        factors[2*i+1]=clamp(y<this.base?y/this.base:(1.-y)/(1.-this.base))
    }
    geo.setAttribute('weightA',new T.BufferAttribute(a,4,true))
    geo.setAttribute('weightB',new T.BufferAttribute(b,4,true))
    geo.setAttribute('branchBlend',new T.BufferAttribute(factors,2))
    return geo
  }
}

