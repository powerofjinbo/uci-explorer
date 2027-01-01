import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},{Walkway},{plan,plazaGrid:P,socialLectureGrid:L},{Batch,GLASS,SANDED,GLAZED_TILE,EXPOSED},
  {plazaA},{plazaCourt},{Inscriptions},site,{treeGround}]=await modules(
  'world/campus','sim/walkway','world/surveySites','world/mesh','world/plazaWings',
  'world/plazaCourt','world/craft','world/plazaSite','world/trees')
const world=createCampus(Campus),walk=new Walkway(world,[],[],[])
const close=(a,b,t=.003)=>assert.ok(Math.abs(a-b)<t,a+' differs from '+b)

function model(draw){
  const g=new Batch()
  draw(g)
  const mesh=g.mesh(new MeshBasicMaterial()),materials=g.surface
  const point=(grid,[u,v,y])=>{
    const [x,z]=plan(grid,u,v)
    return new Vector3(x,y,z)
  }
  function cast(a,b,grid=P){
    const from=point(grid,a),to=point(grid,b),ray=to.sub(from),distance=ray.length()
    const hit=new Raycaster(from,ray.normalize(),0,distance).intersectObject(mesh,false)[0]
    return hit&&{y:hit.point.y,d:hit.distance,m:materials[hit.face.a]}
  }
  const down=(x,z,y,grid)=>cast([x,z,y],[x,z,3],grid)?.y
  return {cast,down}
}
const far=model(g=>plazaA(g)),near=model(g=>plazaA(g,new Inscriptions())),court=model(plazaCourt)
function open(grid,u,v,h){
  const p=plan(grid,u,v)
  assert.ok(world.free(...p,.269)&&walk.free(...p,.269)&&!world.blockedAt(...p,h,.269),
    'passage blocked at '+[u,v])
  close(world.deck(...p),h)
  assert.ok(world.surface(...p)+.015<h,'terrain reaches '+[u,v])
}

test('1100 has two outside doorways, a blind central panel and two concrete seats',()=>{
  for(const d of [-1,1]){
    const x=d*4.47
    for(let v=34.63;v<39.45;v+=.12)open(P,x,v,7.675)
    assert.ok(!world.free(...plan(P,x,34.323),.07))
    for(const m of [near,far]){
      const door=m.cast([x+d*.31,35.83,8.61],[x+d*.31,33.81,8.61])
      close(35.83-door.d,34.253,.026)
      const centre=m.cast([d*1.52,36.21,9.424],[d*1.52,34.53,9.424])
      assert.equal(centre.m,SANDED)
      close(centre.d,36.21-35.102)
      close(m.down(d*1.52,36.741,8.9),8.165,.02)
    }
    assert.ok(!world.free(...plan(P,d*1.52,36.75),.13))
    open(P,d*1.524,35.826,7.675)
  }
})

test('the lower entrance pairs two glazed leaves, a sidelight and a flush service door',()=>{
  for(const v of [13.362,14.129,15.065,16.326]){
    for(const x of [-9.218,-8.141,-7.42,-7.009])open(P,x,v,5.348)
    assert.ok(!world.free(...plan(P,-6.653,v),.09))
    for(const m of [near,far]){
      const hit=m.cast([-8.71,v,6.916],[-5.86,v,6.916])
      if(v<15.9){
        assert.equal(hit.m,GLASS)
        close(hit.d,8.71-6.661+.16)
      }else{
        assert.notEqual(hit.m,GLASS)
        close(hit.d,8.71-6.661-.012)
      }
    }
  }
  for(const m of [near,far]){
    assert.equal(m.cast([-8.22,17.26,6.513],[-6,17.26,6.513]).m,GLAZED_TILE)
    for(const y of [11.976,13.342,16.051,17.307,20.11,21.364])
      assert.equal(m.cast([-10.1,10.277,y],[-7.3,10.277,y]).m,GLASS)
  }
  open(P,-7.134,17.213,5.348)
  assert.ok(!world.free(...plan(P,-9.61,16.608),.157))
})

test('a clear passage runs between the two wings and reaches the court steps',()=>{
  for(const z of [7.25,8.356,9.033]){
    for(let u=-13.003;u<16;u+=.18)open(P,u,z,5.348)
    for(const m of [near,far])for(const y of [5.49,6.94,8.853])
      assert.equal(m.cast([-15,z,y],[15,z,y]),undefined)
  }
  for(const u of [-6.096,-3.048,0,3.048,6.096]){
    assert.ok(!world.free(...plan(P,u,11.917),.073))
    close(near.cast([u,10,6.284],[u,13,6.284]).d,1.627)
  }
})

test('all eight surveyed western rises match the walking surface on both sides of the fold',()=>{
  for(const [x,first] of [[-15.637,12.18],[-13.816,12.18],[-12.146,13.21],[-10.788,14.226]]){
    for(const d of [1,-1]){
      let prev
      for(let i=0;i<=8;i++){
        const k=d>0?i:8-i,v=first+.462*(k-.5),h=5.348+.16*k
        open(P,x,v,h)
        close(court.down(x,v,h+.164),h)
        const deck=world.deck(...plan(P,x,v),prev)
        if(prev!==undefined)close(deck-prev,.16*d)
        prev=deck
      }
    }
    const hit=court.cast([x,first-.17,5.411],[x,first+.17,5.411])
    assert.equal(hit.m,EXPOSED)
    close(hit.d,.17,.018)
  }
})

test('the lecture hall entry reaches the real thresholds, side piers and recessed pockets',()=>{
  for(const d of [-1,1]){
    for(let v=1.803;v> -3.372;v-=.1)open(L,d*7.722,v,5.219)
    for(let v=-1.61;v> -5.095;v-=.1)open(L,d*5.24,v,5.219)
    for(const [x,z] of [[7.722,-3.343],[5.24,-5.018],[2.96,-2.689]])
      close(court.down(d*x,z,5.632,L),5.219)
    for(const [x,z] of [[7.722,-3.708],[5.24,-5.473],[2.96,-3.111],[9.561,-1.283]])
      assert.ok(!world.free(...plan(L,d*x,z),.059))
  }
})

test('the tree and cycle parking leave the signed facade open',()=>{
  const p=plan(P,3.548,43.809)
  const tree=world.data.trees.find(([x,z])=>Math.hypot(x-p[0],z-p[1])<.05)
  assert.ok(tree)
  close(treeGround(tree,world),site.southTree.soil)
  close(court.down(3.548,43.809,8.782),site.southTree.soil)
  assert.ok(!world.free(...plan(P,-5.276,42.057),.12))
  for(let v=38.22;v<44.48;v+=.153)open(P,-3.091,v,7.675)
})
