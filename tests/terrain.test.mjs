import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { modules,createCampus } from './load.mjs'
const [
 { Campus },
 { terrainPattern,tileSize },
 { approaches,edgeGrade,edgeSite },
 { via },
 { Walkway },
 { Batch },
 { plazas },
 { Pathfinder },
]=await modules('world/campus','world/terrainGrid','world/parkApproach','world/terraces','sim/walkway','world/mesh','world/plazas','sim/pathfinder')
const world=createCampus(Campus)
test('the compressed one-metre samples coincide with the four-metre compatibility grid',()=>{
  const bytes=readFileSync(new URL('../public/data/relief.bin',import.meta.url))
  const low=new Campus(world.data,new Int16Array(bytes.buffer,bytes.byteOffset,bytes.length/2),world.mountains)
  assert.equal(low.spacing,4)
  const stride=world.width+1
  for(let j=0;j<=world.depth;j+=4)for(let i=0;i<=world.width;i+=4){
    const k=j/4*(world.width/4+1)+i/4
    assert.equal(low.relief[k],world.relief[j*stride+i])
  }
})
test('the coarse and close terrain grids cover the same area and share every edge vertex',()=>{
 for(const spacing of [1,4])for(const step of spacing===1?[1,4,16]:[1,4]){
    const n=tileSize/spacing
    const indices=terrainPattern(spacing,step).array
    const edges=new Set()
    let area=0
    for(let i=0;i<indices.length;i+=3){
      const [a,b,c]=indices.subarray(i,i+3)
      const x=k=>k%(n+1)
      const z=k=>Math.floor(k/(n+1))
      const twice=(z(b)-z(a))*(x(c)-x(a))-(x(b)-x(a))*(z(c)-z(a))
      assert.ok(twice>0)
      area+=twice
      for(const k of [a,b,c])if(x(k)===0||x(k)===n||z(k)===0||z(k)===n)edges.add(k)
    }
    assert.equal(area,2*n*n)
    assert.equal(edges.size,4*n)
 }
})
test('both curved paths connect the inner loop to the lower plaza without steps or obstacles',()=>{
  const seats=[]
  plazas(world,new Batch(),seats)
  const clear=new Walkway(world,[],seats,[])
  const graph=new Pathfinder(world)
  for(const b of approaches){
    let last
    const samples=[]
    for(let j=0;j<=400;j++){
      const k=j/400
      const [x,z]=via(...edgeSite(b,k))
      assert.ok(world.free(x,z,.59)&&clear.free(x,z,.36))
      const h=world.deck(x,z)
      if(last!=null)assert.ok(Math.abs(last-h)<.031)
      assert.ok(Math.abs(h-edgeGrade(b,k))<.17)
      last=h
      samples.push({x,z})
    }
    assert.ok(graph.find(samples[0],samples.at(-1))?.length>2)
  }
})

