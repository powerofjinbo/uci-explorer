import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,mesh,{Inscriptions},{naturalSciences},p,tower]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/naturalSciences',
  'world/naturalPlan','world/naturalTower')
const {naturalGrid:grid,plan,metric,surveys}=sites
const world=createCampus(Campus)
const near=new mesh.Batch(),distant=new mesh.Batch(),words=new Inscriptions()
naturalSciences(near,words)
naturalSciences(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const scene=near.mesh(mat),far=distant.mesh(mat)
const close=(a,b,tolerance=.01)=>assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b)
// u, v and height of the origin, followed by a direction in the same axes.
function ray([u,v],y,[a,b,h],model=scene){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
function down(at,y=45,model=scene){
  const hit=ray(at,y,[0,0,-1],model)
  assert.ok(hit,'no surface at '+at)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.attributes.finish.getX(hit.face.a)
const inside=([x,z],poly)=>{
  let r=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r
  }
  return r
}

test('every surveyed roof tier has the same height in the near and distant mesh',()=>{
  for(const m of [scene,far]){
    close(down([-20.5,8.4],45,m),30.21)
    close(down([36,.4],45,m),34.16)
    close(down([39.6,1.6],45,m),30)
    close(down([-43.4,-10],45,m),35.18)
    close(down([-40.18,-5],45,m),36.33)
    close(down([20.9,30],45,m),33.92)
    close(down([25,-17],45,m),33.94,.04)
    close(down([10,-16.4],45,m),33.95,.04)
  }
})
test('finished walls stand on the four slanted and orthogonal lidar planes',()=>{
  const at=(u,v,d)=>{const h=ray([u,v],25.4,d);assert.ok(h);return h.distance}
  close(at(-20,-30,[0,1,0]),30+p.north,.03)
  close(at(-20,20,[0,-1,0]),20-p.south,.03)
  close(at(50,14,[-1,0,0]),50-p.east,.03)
  close(at(34,-12,[0,1,0]),12+p.northEast(34),.03)
  close(at(12,-27,[0,1,0]),27+p.linkFace(12),.03)
  close(at(31,40,[0,-1,0]),40-p.southFace(31),.03)
})
test('window glass and frames sit inside slate-lined recesses on every storey',()=>{
  for(const y of p.sills.map(x=>x+1.1)){
    const hit=ray([46,9.6],y,[-1,0,0])
    assert.equal(finish(hit),mesh.GLASS)
    close(46-p.east+.35,hit.distance,.03)
    assert.equal(finish(ray([46,10.45],y,[-1,0,0])),mesh.PLINTH_BLOCK)
  }
  // The corner glazing turns onto the slanted entrance wall.
  assert.equal(finish(ray([46,-.6],27.2,[-1,0,0])),mesh.GLASS)
  assert.equal(finish(ray([40.7,-8],27.2,[0,1,0])),mesh.GLASS)
})
test('the curtain wall and awning keep one centre and the doors open at grade',()=>{
  for(const t of [4,-8,-20,-31]){
    const [u,v]=p.polar(20,t),c=Math.cos(t*Math.PI/180),s=Math.sin(t*Math.PI/180)
    const hit=ray([u,v],23.1,[-c,-s,0])
    close(20-hit.distance,p.drum,.04)
    close(down(p.polar(12.4,t),22),16.41,.05)
  }
  for(const t of [-19.9,-25.6]){
    const [x,z]=plan(grid,...p.polar(11,t))
    assert.ok(Math.abs(world.surface(x,z)-p.ground)<.2,'entrance step '+world.surface(x,z))
  }
})
test('both folded stairs climb every storey without an oversized riser',()=>{
  const {spring,far:end,split}=p.stair
  for(let i=0;i<4;i++)for(const model of [scene,far]){
    const y=p.levels[i],half=p.halfLandings[i]
    if(i)close(down(p.polar(12,-50),y+1.2,model),y)
    close(down(p.polar(15.4,-84),half+1.4,model),half)
    for(const [r,a,b,base] of [[13.95,spring,end,y],[15.35,end,spring,half]]){
      let last=base
      for(let k=0;k<13;k++){
        const t=a+(b-a)*(k+.5)/13,h=down(p.polar(r,t),base+(k+1)*2.286/14+.9,model)
        assert.ok(h-last>.1&&h-last<.18,'tread '+[i,r,k,h-last]);last=h
      }
      assert.ok(base+2.286-last<.18)
    }
    let last=y
    for(let k=0;k<13;k++){
      const h=down([20.5,27.62+(k+.5)*4.1/13],y+(k+1)*2.286/14+.9,model)
      assert.ok(h-last>.1&&h-last<.18);last=h
    }
    // Two metres of clearance below the next landing.
    if(i<3)assert.ok(ray(p.polar(12,-50),p.levels[i+1]+.1,[0,0,1],model).point.y>p.levels[i+1]+2.2)
  }
  assert.ok(split<p.blade[0])
})
test('the granite blade is solid beside a slot that reaches the stair',()=>{
  for(const m of [scene,far]){
    const look=(t,y)=>{
      const [u,v]=p.polar(20,t),a=t*Math.PI/180
      return ray([u,v],y,[-Math.cos(a),-Math.sin(a),0],m)
    }
    for(const y of [14,18,22,31]){
      close(look(-58.8,y).distance,3.2,.05)
      assert.equal(finish(look(-70,y)),mesh.GRANITE)
    }
    assert.ok(look((tower.slot[0]+tower.slot[1])/2,21.9).distance>3.7)
  }
  close(down(p.polar(16.4,-70)),33.9,.15)
})
test('collectors stay over their own roof and slope to true south',()=>{
  for(const [u,v,a,b,y] of p.solarRows){
    const poly=y<33?p.labWalls:p.lobbyWalls
    for(const q of [[u,v],[a,b]])assert.ok(inside(q,poly),'array at '+q)
    close(Math.atan2(b-v,a-u),-grid.angle,.001)
    const m=[(u+a)/2,(v+b)/2],n=[(v-b)/Math.hypot(a-u,b-v),(a-u)/Math.hypot(a-u,b-v)]
    const south=down([m[0]+n[0]*.35,m[1]+n[1]*.35]),north=down([m[0]-n[0]*.35,m[1]-n[1]*.35])
    assert.ok(north-south>.2,'array slope '+[north,south])
  }
})
test('the campus record, ground envelope and lettering use the surveyed plan',()=>{
  const b=world.data.buildings.find(b=>b.c==='402'),s=surveys['402']
  assert.equal(b.base,s.base);assert.equal(b.levels,5)
  const pts=Array.from({length:b.p.length/2},(_,i)=>metric(grid,b.p[2*i],b.p[2*i+1]))
  close(Math.min(...pts.map(q=>q[0])),p.west);close(Math.max(...pts.map(q=>q[0])),p.east)
  assert.ok(inside(metric(grid,b.x,b.z),pts))
  assert.ok(!inside([10,15],pts),'the courtyard must stay open')
  assert.deepEqual(words.items.map(i=>i.text).sort(),['402','NATURAL SCIENCES 2','NATURAL SCIENCES II'])
})
test('geometry is finite and the distant mesh keeps the silhouette at lower cost',()=>{
  for(const g of [scene.geometry,far.geometry]){
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    assert.ok(g.attributes.normal.array.every(Number.isFinite))
    g.computeBoundingBox()
  }
  const a=scene.geometry.boundingBox,b=far.geometry.boundingBox
  for(const k of ['x','y','z']){close(a.min[k],b.min[k],.3);close(a.max[k],b.max[k],.3)}
  console.log('triangles',scene.geometry.index.count/3,far.geometry.index.count/3)
  assert.ok(far.geometry.index.count<scene.geometry.index.count*.4)
})
