import { test } from 'node:test'
import assert from 'node:assert/strict'
import { modules } from './load.mjs'

const [{ Batch,GLASS }] = await modules('world/mesh')
const point = [0,0,0]
function panel(g) {
  g.quad(point,[0,2,0],[3,2,0],[3,0,0],'white',GLASS)
}
test('district vertices retain winding, UVs, colour and finish across page boundaries',()=>{
 const b=new Batch()
 for(let i=0;i<127;i++)panel(b)
 b.tri([0,0,0],[1,0,0],[0,1,0],'#ff0000')
 panel(b)
 const attr=[2.2,3,4.5,6,8,9,7,2]
 b.mapUV(...attr)
 const first=b.geo()
 assert.deepEqual(first.attributes.uv.array.slice(-8),Float32Array.from(attr))
 assert.deepEqual([...first.attributes.finish.array.slice(-7)],[0,0,0,1,1,1,1])
 assert.deepEqual([...first.index.array.slice(-9)],[508,509,510,511,512,513,511,513,514])
 assert.ok(first.index.array instanceof Uint16Array)
 b.mapUV(1,2)
 assert.deepEqual([...b.uv.slice(-2)],[1,2])
 assert.deepEqual([...first.attributes.uv.array.slice(-2)],[7,2])
 assert.throws(()=>b.mapUV(1),RangeError)
 for(let i=0;i<20000;i++)panel(b)
 const g=b.geo()
 assert.ok(g.index.array instanceof Uint32Array)
 assert.equal(g.attributes.position.count,80515)
 assert.equal(g.index.count,120771)
 for(let j=771,k=515;j<g.index.count;j+=6,k+=4){
    const q=g.index.array
    if(q[j]!==k||q[j+1]!==k+1||q[j+2]!==k+2||q[j+3]!==k||q[j+4]!==k+2||q[j+5]!==k+3)assert.fail('incorrect connectivity at '+j)
 }
 assert.deepEqual([...g.attributes.normal.array.slice(-3)],[0,0,-1])
 assert.deepEqual([...g.attributes.color.array.slice(-3)],[1,1,1])
})

