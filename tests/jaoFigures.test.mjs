import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules } from './load.mjs'

const [{Batch,SANDED},{jaoFigure,jaoFigures},{jaoSites}] =
  await modules('world/mesh','world/jaoFigures','world/jaoPlan')

// Local millimetres from the stone bearing surface. A rotated or mirrored
// carving still has a plausible world bounding box, so check its pose too.
const poses = {
  liBai: [
    ['raised cup rim', [-52,1410,206], [55,1446,303]],
    ['arm behind back', [-120,863,-235], [120,1010,-138]],
  ],
  quYuan: [
    ['clasped hands', [-61,1012,275], [61,1108,311]],
    ['high headdress', [-96,1790,-138], [96,1876,120]],
  ],
  maGu: [
    ['fruit above the open palm', [-491,1340,25], [-199,1490,271]],
    ['loop of the stole', [110,709,-405], [459,1320,-140]],
  ],
  laoZi: [
    ['right hand on ledge', [-287,396,198], [-140,491,301]],
    ['left hand on raised knee', [178,553,180], [321,663,283]],
    ['end of the long beard', [-130,249,239], [131,394,340]],
  ],
}

const figures = new Map()
for (const s of jaoSites) {
  const g = new Batch()
  jaoFigure(g,s)
  figures.set(s.id,g)
  test(s.id+' has a supported stone silhouette and a distinct pose facing the garden path',()=>{
    const p=g.pos, a=Math.cos(s.angle), b=Math.sin(s.angle)
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
    const pose=poses[s.id], counts=pose.map(()=>0)
    for (let i=0;i<p.length;i+=3) {
      const x=p[i]-s.x,z=p[i+2]-s.z
      const at=[(x*a+z*b)*1000,(p[i+1]-s.y)*1000,(z*a-x*b)*1000]
      for(let j=0;j<3;j++) {
        min[j]=Math.min(min[j],at[j])
        max[j]=Math.max(max[j],at[j])
      }
      pose.forEach(([,lo,hi],n)=>{
        if(at.every((v,j)=>v>=lo[j]&&v<=hi[j])) counts[n]++
      })
    }
    assert.ok(min[1]>=-6 && min[1]<1,'no floating feet or sunken seat')
    assert.ok(Math.abs(max[1]-s.height*1000)<4,'crown elevation')
    assert.ok(Math.abs(max[0]-min[0]-s.width*1000)<45,'overall width')
    assert.ok(Math.abs(max[2]-min[2]-s.depth*1000)<45,'front to back')
    for(const [i,[description]] of pose.entries()) assert.ok(counts[i]>12,description)
  })
}

test('all four carvings share one indexed stone batch without collapsed faces',()=>{
  assert.deepEqual([...figures.keys()].sort(),Object.keys(poses).sort())
  const g=new Batch()
  jaoFigures(g)
  const p=g.pos,n=g.normals,indices=g.idx
  assert.equal(g.size,[...figures.values()].reduce((t,f)=>t+f.size,0))
  assert.ok(g.size>65535 && g.size<100000,'exercise wide indices within the campus vertex budget')
  assert.ok(g.surface.every(v=>v===SANDED))
  assert.ok(g.col.every(v=>v>=0&&Number.isFinite(v)))
  for(let i=0;i<p.length;i+=3) assert.ok(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<.001)
  assert.equal(indices.length%3,0)
  assert.ok(indices.every(k=>k<g.size))
  for(let i=0;i<indices.length;i+=3){
    const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2]
    const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2]
    const x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2]
    assert.ok(Math.hypot(v*z-w*y,w*x-u*z,u*y-v*x)>1e-10,'finite area')
  }
})
