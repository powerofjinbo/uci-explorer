import {SANDED,type Batch,type XYZ} from './mesh'
import type {JaoSite} from './jaoPlan'

// Control points in millimetres on the stone base. The whole figure,
// including the face and folds, shares the same global lighting batch.
export type Ring=[y:number,x:number,z:number,width:number,depth:number]
export type Stroke=[x:number,y:number,z:number,r:number]
type MapPoint=(x:number,y:number,z:number)=>XYZ
type Detail=(q:XYZ,theta:number,t:number)=>number
const tau=Math.PI*2
export const stone='#e8e4db',carved='#ddd9cf',groove='#b9b3a9'
export const bell=(x:number)=>Math.exp(-x*x)
const cross=(a:XYZ,b:XYZ):XYZ=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-b[0]*a[1]]
const sub=(a:XYZ,b:XYZ):XYZ=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const unit=(a:XYZ):XYZ=>{
  const h=Math.hypot(...a)||1
  return [a[0]/h,a[1]/h,a[2]/h]
}

// Shape-preserving cubic interpolation between the profile sections.
// In particular the radius does not overshoot at a lip or narrow neck.
function interpolate<T extends Ring|Stroke>(keys:T[],n:number):T[]{
  if(n<=1)return keys
  const rows:T[]=[]
  const slope=(a:number,b:number)=>a*b>0?2*a*b/(a+b):0
  for(let i=1;i<keys.length;i++){
    const a=keys[i-2]??keys[0],b=keys[i-1],c=keys[i],d=keys[i+1]??c
    for(let j=0;j<n;j++){
      const t=j/n,v=1-t
      rows.push(b.map((x,k)=>{
        const delta=c[k]-x
        return x+delta*t*t*(3-2*t)+t*v*(v*slope(x-a[k],delta)-t*slope(delta,d[k]-c[k]))
      }) as T)
    }
  }
  rows.push(keys[keys.length-1])
  return rows
}

export class Carving {
  constructor(readonly g:Batch,readonly at:MapPoint){}
  static on(g:Batch,s:JaoSite){
    const a=Math.cos(s.angle)*.001,b=Math.sin(s.angle)*.001
    // Preserve the surveyed crown elevation when a head or its binding is
    // tilted. The edge of the robe beds a few millimetres into its plinth.
    const crown={quYuan:1888,liBai:1726,maGu:1591,laoZi:1064}[s.id]
    const h=s.height/crown
    return new Carving(g,(x,y,z)=>[s.x+x*a-z*b,s.y+y*h,s.z+x*b+z*a])
  }
  frame(x:number,y:number,z:number,yaw=0,lift=0,roll=0,scale=1){
    const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(lift),d=Math.sin(lift)
    const p=Math.cos(roll),q=Math.sin(roll)
    return new Carving(this.g,(u,h,v)=>{
      const i=p*u-q*h,j=q*u+p*h,k=c*v-d*j
      return this.at(x+scale*(a*i+b*k),y+scale*(c*j+d*v),z+scale*(a*k-b*i))
    })
  }

  private surface(count:number,n:number,point:(i:number,a:number)=>[XYZ,number],tone:string,close=true){
    const grid=Array.from({length:count},(_,i)=>
      Array.from({length:n},(_,j)=>point(i,(j/n-.5)*tau)))
    const rings=grid.map((row,i)=>row.map(([p,k],j)=>{
      const dx=sub(row[(j+1)%n][0],row[(j+n-1)%n][0])
      const dy=sub(grid[Math.min(count-1,i+1)][j][0],grid[Math.max(0,i-1)][j][0])
      const normal=unit(cross(dx,dy))
      return {p,n:normal,k:k*(.917+.088*normal[1])}
    }))
    this.g.rings(rings,tone,SANDED)
    if(close)for(const i of [0,count-1]){
      const row=grid[i],v:XYZ=[0,0,0]
      for(const [p] of row)for(let j=0;j<3;j++)v[j]+=p[j]/n
      for(let j=0;j<n;j++){
        const a=row[j][0],b=row[(j+1)%n][0]
        this.g.tri(v,i?a:b,i?b:a,tone,SANDED)
      }
    }
  }

  loft(keys:Ring[],n=20,samples=2,detail?:Detail,tone=stone,close=true){
    const rows=interpolate(keys,samples)
    this.surface(rows.length,n,(i,a)=>{
      const [y,x,z,w,d]=rows[i],p:XYZ=[x+w*Math.sin(a),y,z+d*Math.cos(a)]
      const k=detail?detail(p,a,i/(rows.length-1)):1
      return [this.at(...p),k]
    },tone,close)
  }
  oval(x:number,y:number,z:number,w:number,h:number,d:number,tone=stone,n=10,m=7){
    this.surface(m+1,n,(i,a)=>{
      const b=(i/m-.5)*(Math.PI-.135)
      return [this.at(x+w*Math.cos(b)*Math.sin(a),y+h*Math.sin(b),z+d*Math.cos(b)*Math.cos(a)),1]
    },tone)
  }
  // A rotation-minimising frame keeps ribbon edges continuous as a
  // sleeve doubles back, or a loose stole curls over the hand.
  stroke(keys:Stroke[],tone=stone,n=7,samples=2,flat=1){
    const rows=interpolate(keys,samples)
    const tangents=rows.map((_,i)=>{
      const a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)]
      return unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]])
    })
    let ref:XYZ=Math.abs(tangents[0][2])<.87?[0,0,1]:[0,1,0]
    const frames=tangents.map(v=>{
      const side=unit(cross(ref,v))
      ref=unit(cross(v,side))
      return [side,ref]
    })
    this.surface(rows.length,n,(i,a)=>{
      const [x,y,z,r]=rows[i],[u,v]=frames[i],k=Math.cos(a)*r,l=Math.sin(a)*r*flat
      return [this.at(x+u[0]*k+v[0]*l,y+u[1]*k+v[1]*l,z+u[2]*k+v[2]*l),1]
    },tone)
  }
}

// Parallel channels deepen gently on the shaded side of a draped fold.
export function pleat(p:XYZ,a:number,phase:number,depth:number){
  const v=Math.cos(phase),k=(.74*v+.26*Math.cos(2*phase))*depth
  p[0]+=k*Math.sin(a);p[2]+=k*Math.cos(a)
  return 1-Math.min(1,depth*.12)*.17*(1-v)
}
