import assert from 'node:assert/strict'

// Project upward-facing triangles once. Comparing the closest surface
// at each grid point catches missing end strips, tiny ridges and wrong
// stair levels without treating an overhang as the walking surface.
export function checkPaving(mesh,coordinates,level,box,step,epsilon,rounding=0){
  const [x0,x1,z0,z1]=box
  const cols=Math.ceil((x1-x0)/step),rows=Math.ceil((z1-z0)/step)
  const target=new Float64Array(cols*rows)
  const error=new Float64Array(cols*rows).fill(Infinity)
  const world=(i,j)=>[x0+(i+.5)*step,z0+(j+.5)*step]
  let count=0
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const y=level(...world(i,j))
    if(y!==undefined){
      assert.ok(Number.isFinite(y))
      count++
    }
    target[j*cols+i]=y
  }
  const {geometry}=mesh
  const xyz=geometry.attributes.position.array,index=geometry.index.array
  const projected=new Float64Array(xyz.length)
  for(let i=0;i<xyz.length;i+=3){
    const [x,z]=coordinates(xyz[i],xyz[i+2])
    projected[i]=(x-x0)/step-.5
    projected[i+1]=(z-z0)/step-.5
    projected[i+2]=xyz[i+1]
  }
  for(let f=0;f<index.length;f+=3){
    const p=index[f]*3,q=index[f+1]*3,r=index[f+2]*3
    const a=projected[p],b=projected[p+1],c=projected[p+2]
    const u=projected[q]-a,v=projected[q+1]-b
    const h=projected[r]-a,k=projected[r+1]-b
    const det=u*k-h*v
    if(det>=-1e-6)continue
    const startX=Math.max(0,Math.ceil(a+Math.min(0,u,h)))
    const startZ=Math.max(0,Math.ceil(b+Math.min(0,v,k)))
    const endX=Math.min(cols-1,Math.floor(a+Math.max(0,u,h)))
    const endZ=Math.min(rows-1,Math.floor(b+Math.max(0,v,k)))
    // Float32 vertex storage can shift an edge by a few micrometres.
    // Convert the optional metric allowance to each barycentric weight.
    const d=rounding/(-det*step)
    const ab=.00001+d*Math.hypot(h,k),bc=.00001+d*Math.hypot(u,v)
    const ca=.00001+d*Math.hypot(h-u,k-v)
    for(let j=startZ;j<=endZ;j++)for(let i=startX;i<=endX;i++){
      const A=((i-a)*k-(j-b)*h)/det,B=(u*(j-b)-v*(i-a))/det
      if(A< -ab||B< -bc||A+B>1+ca)continue
      const at=i+j*cols
      const d=Math.abs(target[at]-c-(projected[q+2]-c)*A-(projected[r+2]-c)*B)
      if(d<error[at])error[at]=d
    }
  }
  let worst=-1,location=0
  for(let i=0;i<error.length;i++){
    if(Number.isFinite(target[i])&&error[i]>worst){
      worst=error[i]
      location=i
    }
  }
  const pos=world(location%cols,Math.floor(location/cols))
  assert.ok(worst<=epsilon,`Paving error ${worst} at ${pos.join(', ')}`)
  return {count,worst}
}
