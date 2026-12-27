import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{humanitiesHall},plan,{Inscriptions},{valley,rise}]=await modules(
  'world/surveySites','world/mesh','world/humanitiesHall','world/humanitiesHallPlan',
  'world/craft','world/humanitiesHallRoof')
const grid=sites.humanitiesHallGrid,{bay,u,v,west,east,north,south,terrace,middle,deck}=plan
const full=new mesh.Batch(),low=new mesh.Batch(),film=new mesh.Batch(),labels=new Inscriptions()
humanitiesHall(full,labels,film)
humanitiesHall(low)
const material=new MeshBasicMaterial()
const near=full.mesh(material),far=low.mesh(material),glass=film.mesh(material)
function ray(model,x,z,y=17,d=[0,-1,0],max=100){
  const [u,v]=sites.plan(grid,x,z)
  const [a,b,c]=d
  const dir=new Vector3(a*grid.c-c*grid.s,b,a*grid.s+c*grid.c)
  return new Raycaster(new Vector3(u,y,v),dir,0,max).intersectObject(model,false)[0]
}
function surface(model,x,z,y){
  const hit=ray(model,x,z,y)
  assert.ok(hit,'missing top at '+[x,z])
  return hit.point.y
}
const finish=hit=>hit.object.geometry.attributes.finish.getX(hit.face.a)
function close(a,b,e=.013){assert.ok(Math.abs(a-b)<=e,a+' differs from '+b)}

test('the surveyed frame carries the real floor datum and a bounded distant mesh',()=>{
  const b={id:157979860,c:'601',base:-.93,h:12.36,rooftop:[[0]]}
  const site=sites.registerBuilding(b)
  assert.equal(site.axis,grid)
  assert.equal(b.rooftop,undefined)
  close(b.base,-1.7584)
  assert.equal(b.levels,3)
  assert.ok(site.groundWalls.length>=20)
  assert.ok(far.geometry.index.count<near.geometry.index.count*.36)
  for(const m of [near,far,glass])for(const attr of Object.values(m.geometry.attributes)){
    assert.ok(attr.array.every(Number.isFinite))
  }
})

test('twenty-three red hips have separate valleys and the two lanterns have raised caps',()=>{
  for(const m of [near,far]){
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      if(j===2&&(i===2||i===3))continue
      const x=u(i+.5),z=v(j+.5)
      const flank=ray(m,x-3.82,z+.219)
      assert.equal(finish(flank),mesh.PANTILES)
      assert.ok(flank.face.normal.y>.96)
      close(flank.point.y,11.071,.043)
      const height=surface(m,x,z)
      if(i===2&&j<2)close(height,12.124)
      else if(i===0&&j<4)close(height,11.958)
      else close(height,valley+rise,.077)
    }
  }
})

test('the X braces and the four open court beams leave daylight paths to the terrace',()=>{
  for(const m of [near,far]){
    for(const j of [0,2,3]){
      close(surface(m,u(.5)+1.097,v(j+.5)),terrace)
      const high=surface(m,u(.5)+1.408,v(j+.5)+1.167)
      assert.ok(high>11.48&&high<11.86)
    }
    for(const x of [10.676,13.736,16.784,19.832])close(surface(m,x,55.342),10.1245)
    for(const x of [9.104,12.051,15.369,18.205])close(surface(m,x,55.342),terrace)
    for(const z of [53.546,55.159,57.003,58.497])close(surface(m,5.831,z),11.673,.038)
  }
})

test('all four elevations have open five-foot cast panels with deep jambs',()=>{
  for(const m of [near,far]){
    const screens=[
      [30,t=>[west+t,north-2],[0,0,1]],[30,t=>[west+t,south+2],[0,0,-1]],
      [25,t=>[west-2,north+t],[1,0,0]],[25,t=>[east+2,north+t],[-1,0,0]],
    ]
    for(const [count,pos,dir] of screens){
      for(let i=0;i<count;i++){
        const [x,z]=pos((i+.5)*bay)
        assert.equal(ray(m,x,z,8.338,dir,1.602),undefined,'closed portal '+[x,z])
      }
      for(const i of [1,count-3]){
        const [x,z]=pos((i+.5)*bay)
        const sill=ray(m,x,z,7.332,dir)
        const jamb=ray(m,...pos((i+.5)*bay+.484),8.322,dir)
        const header=ray(m,x,z,9.427,dir)
        assert.equal(finish(sill),mesh.SANDED)
        assert.ok(jamb.distance<1.15&&header.distance<1.15&&sill.distance<1.15)
      }
    }
  }
})

test('the Krieger connection and side stairs enter through gaps in the rail',()=>{
  for(const m of [near,far]){
    close(surface(m,-13.722,deck.front+.217,4),middle)
    close(surface(m,-7.52,deck.front+.17,4),plan.coping)
    for(const [edge,gap] of [[deck.left+.15,plan.leftGap],[deck.right-.15,plan.rightGap]]){
      close(surface(m,edge,(gap[0]+gap[1])/2,4),middle)
      close(surface(m,edge,gap[0]-.83,4),plan.coping)
    }
    close(surface(m,-12.62,40.185,4),middle)
    const roof=ray(m,-11.911,39.413,3.717,[0,1,0])
    assert.ok(roof.distance>1.76&&roof.distance<2.32)
  }
})

test('the central stair seen through the second cross brace has a half landing and opposite flights',()=>{
  const {x,z,run}=plan.upperStair
  for(const model of [near,far]){
    const low=surface(model,x-1,z+.413,7),high=surface(model,x+1,z+.413,7)
    assert.ok(high-low>3)
    close(surface(model,x-.64,z+run+.5,7),(middle+terrace)/2)
    close(surface(model,x+.858,z+run+.5,7),(middle+terrace)/2)
    close(surface(model,x-1,z-.453,7),terrace)
  }
})

test('the theatre and classroom entries follow the public floor diagrams',()=>{
  const words=labels.items.map(t=>t.text)
  for(const name of ['100','105','108','112','118','143','156','161','178','210','231','262','LITTLE THEATRE']){
    assert.ok(words.includes(name),'missing room '+name)
  }
  const x=7.899+.103
  const pane=ray(glass,x,north-1,-.354,[0,0,1])
  assert.ok(pane)
  assert.equal(finish(pane),mesh.SMOKED_GLASS)
  close(pane.distance,1.127)
  assert.ok(ray(near,x,north-1,-.354,[0,0,1]).distance>pane.distance+.08)
})

test('the roof terrace has an inward-facing sill and cornice on every side',()=>{
  for(const m of [near,far]){
    for(const [x,z,dir] of [[u(.5),north+1,[0,0,-1]],[u(.5),south-1,[0,0,1]],
      [west+1,v(.5),[-1,0,0]],[east-1,v(.5),[1,0,0]]]){
      for(const y of [6.186,10.259]){
        const hit=ray(m,x,z,y,dir,1.57)
        assert.ok(hit,'missing return at '+[x,z,y])
        assert.equal(finish(hit),mesh.SANDED)
      }
    }
  }
  const pendant=ray(near,u(.5),v(.5),7.7,[0,1,0])
  assert.equal(finish(pendant),mesh.LIGHT)
  close(surface(near,-9.383,40.382,4),middle+.759)
})
