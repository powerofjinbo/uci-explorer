import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'
import {random,TAU} from './campus'

// Purple fountain grass has arched bottlebrush heads, well above the
// strap leaves. Build the culm and the spike on the same centreline.
// Distances are metres before the clump's individual scale is applied.
export function fountainHeads(close:boolean){
  const p:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[]
  const rng=random(5704),hair=random(1466)
  function vertex(q:Vector3,n:Vector3,c:Color){
    p.push(q.x,q.y,q.z)
    normals.push(n.x,n.y,n.z)
    colors.push(c.r,c.g,c.b)
  }
  const count=close?19:12
  for(let j=0;j<count;j++){
    const theta=2.399963*j-.45+.52*rng()
    const out=new Vector3(Math.sin(theta),0,Math.cos(theta))
    const side=new Vector3(-out.z,0,out.x)
    const sweep=.156+.593*rng(),rise=1.21+rng()*.444-sweep*.259
    const bend=sweep*1.285+.286+.226*rng(),r=.061+.09*rng()
    const length=.142+.151*rng(),drop=length*(.088+.194*rng())
    const tint=rng()
    const wine=new Color('#612233'),straw=new Color('#e3b378')
    const plum=wine.clone().lerp(straw,.425*tint*tint)
    const gold=new Color('#b25e5b').lerp(new Color('#f8daab'),.13+.864*tint)
    const culm=(t:number)=>out.clone().multiplyScalar(r+sweep*t*(.476+.524*t))
      .setY(t*rise+bend*t*(1-t)-.012)
    const axis=(t:number)=>out.clone().multiplyScalar(sweep*(.476+1.048*t))
      .setY(rise+bend*(1-2*t)).normalize()
    const base=culm(1),tip=axis(1)
    const head=(t:number)=>base.clone().addScaledVector(tip,t*length).setY(base.y+t*(length*tip.y-drop*t))
    const tangent=(t:number)=>tip.clone().setY(tip.y-2*drop*t/length).normalize()
    function radial(normal:Vector3,a:number){
      return normal.clone().cross(side).multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a))
    }
    function ring(q:Vector3,dir:Vector3,width:number,c:Color,n:number,join:boolean){
      const start=p.length/3
      for(let i=0;i<n;i++){
        const normal=radial(dir,TAU*i/n)
        vertex(q.clone().addScaledVector(normal,width),normal,c)
        if(join){
          const a=start+i,b=start+(i+1)%n
          indices.push(a-n,a,b,b,b-n,a-n)
        }
      }
    }
    const steps=close?9:5
    for(let i=0;i<=steps;i++){
      const t=i/steps
      ring(culm(t),axis(t),(.0044-.002*t)*(close?1:1.37),wine.clone().multiplyScalar(.453+.643*t),3,i>0)
    }
    const radius=.0082+.0042*rng()
    const shape=(t:number)=>Math.pow(Math.max(0,Math.sin(Math.PI*t)),.489)*(1.24-.489*t)
    for(let i=0;i<=steps;i++){
      const t=i/steps
      ring(head(t),tangent(t),.0011+radius*shape(t)*(close?.814:1.275),
        plum.clone().lerp(gold,t*t*.824),close?6:4,i>0)
    }
    if(!close)continue
    // The translucent awns lean forwards. Rose at the base fades to
    // pale straw at the tip. All bristles turn with the stem.
    const hairs=481
    for(let i=0;i<hairs;i++){
      const t=(i+hair())/hairs,dir=tangent(t)
      const n=radial(dir,i*2.399963+hair()*.572)
      const q=head(t).addScaledVector(n,shape(t)*radius*.736)
      const end=q.clone().addScaledVector(n,shape(t)*(.004+.009*hair())).addScaledVector(dir,.005+.012*hair())
      const across=n.clone().cross(dir).multiplyScalar(.000325+.000576*hair())
      const c=plum.clone().lerp(gold,.157+t*.618).multiplyScalar(.66+.52*hair())
      const id=p.length/3
      vertex(q.clone().sub(across),n,c)
      vertex(q.clone().add(across),n,c)
      vertex(end,n,gold)
      indices.push(id,id+1,id+2)
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('normal',new Float32BufferAttribute(normals,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  return g
}
