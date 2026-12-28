import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules } from './load.mjs'

const [{naturalOneGrid:grid,plan},mesh,{Inscriptions},{naturalOne}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/naturalOne')

// First hit over all triangles, on either side. Flat edge arrays keep
// several thousand rays through the whole building within a second or two.
function caster(batch){
  const p=batch.pos,index=batch.idx,n=index.length/3,t=new Float64Array(n*9)
  for(let i=0;i<n;i++){
    const [a,b,c]=[0,1,2].map(k=>index[3*i+k]*3)
    for(let k=0;k<3;k++){
      t[9*i+k]=p[a+k]
      t[9*i+3+k]=p[b+k]-p[a+k]
      t[9*i+6+k]=p[c+k]-p[a+k]
    }
  }
  return ([x,y,z],[dx,dy,dz])=>{
    let best=Infinity,facing=0
    for(let j=0;j<t.length;j+=9){
      const ax=t[j+3],ay=t[j+4],az=t[j+5],bx=t[j+6],by=t[j+7],bz=t[j+8]
      const px=dy*bz-dz*by,py=dz*bx-dx*bz,pz=dx*by-dy*bx,det=ax*px+ay*py+az*pz
      if(Math.abs(det)<1e-12)continue
      const f=1/det,sx=x-t[j],sy=y-t[j+1],sz=z-t[j+2],u=f*(sx*px+sy*py+sz*pz)
      if(u<0||u>1)continue
      const qx=sy*az-sz*ay,qy=sz*ax-sx*az,qz=sx*ay-sy*ax,v=f*(dx*qx+dy*qy+dz*qz)
      if(v<0||u+v>1)continue
      const d=f*(bx*qx+by*qy+bz*qz)
      if(d>1e-6&&d<best){best=d;facing=det}
    }
    // A positive determinant means that the ray meets the front.
    return best<Infinity?{distance:best,front:facing>0}:undefined
  }
}
const masses=[[-46,6.7,-12,22],[10,35,3.6,17.6],[15,54,-29,5],[34,48,-7,14],[-46,-33,16,32],[40,55,-30,-20]]

function audit(batch,count){
  const hit=caster(batch)
  let seed=517,hits=0
  const random=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296,backs=[]
  for(let i=0;i<count;i++){
    const [a,b,c,d]=masses[i%6],to=[a+random()*(b-a),c+random()*(d-c),12+random()*17]
    const q=random()*2*Math.PI,h=random()*(i%3?.4:1.3)+.02,e=Math.cos(h)
    const [x,z]=plan(grid,to[0],to[1]),dir=[-Math.cos(q)*e,-Math.sin(h),-Math.sin(q)*e]
    const seen=hit([x-dir[0]*170,to[2]-dir[1]*170,z-dir[2]*170],dir)
    if(!seen)continue
    hits++
    if(!seen.front)backs.push(to.map(k=>+k.toFixed(1)))
  }
  return {hits,backs}
}

// Buildings draw front faces only. A back that can be seen from outside is
// either a hole or a panel that would vanish.
test('the ray caster tells the two sides of a panel apart',()=>{
  const b=new mesh.Batch()
  b.quad([0,0,0],[0,1,0],[1,1,0],[1,0,0],'#fff')
  const hit=caster(b),n=b.normals[2]
  assert.equal(hit([.4,.3,5*n],[0,0,-n]).front,true)
  assert.equal(hit([.4,.3,-5*n],[0,0,n]).front,false)
  assert.equal(hit([.4,1.3,5*n],[0,0,-n]),undefined)
})
for(const [name,count] of [['nearby',7000],['distant',12000]])
  test('no hole or reversed face shows from outside in the '+name+' mesh',()=>{
    const b=new mesh.Batch()
    if(name==='nearby')naturalOne(b,new Inscriptions(),new mesh.Batch())
    else naturalOne(b)
    const {hits,backs}=audit(b,count)
    assert.ok(hits>count*.7)
    // Grazing rays may clip a blade edge or a stair nosing.
    assert.ok(backs.length<=hits*.0015,backs.length+' backs in '+hits+': '+JSON.stringify(backs.slice(0,8)))
  })
