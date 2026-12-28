import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},site,plan,materials,{socialLab},{Inscriptions},{Motion,still}]=await modules('world/campus',
  'world/surveySites','world/socialPlan','world/mesh','world/socialLab','world/craft','sim/motion')
const {labGrid:grid}=site
const {Batch,SMOKED_GLASS,PANTILES,SANDSTONE,MEMBRANE}=materials
const {floor,labFloors,labGlass,labLevelObstacle,labU,labV,pavement}=plan
const world=createCampus(Campus)
const near=new Batch(),far=new Batch(),film=new Batch(),text=new Inscriptions()
socialLab(near,text,film)
socialLab(far)
const mat=new MeshBasicMaterial()
const lab=near.mesh(mat),distant=far.mesh(mat),windows=film.mesh(mat)
const position=(u,v)=>site.plan(grid,u,v)
function rays(u,v,y,du,dv,dy,mesh=lab){
  const [x,z]=position(u,v)
  const dir=new Vector3(grid.c*du-grid.s*dv,dy,grid.s*du+grid.c*dv)
  return new Raycaster(new Vector3(x,y,z),dir).intersectObject(mesh,false).map(({point,face})=>{
    const [u,v]=site.metric(grid,point.x,point.z)
    return {u,v,y:point.y,finish:mesh.geometry.attributes.finish.getX(face.a)}
  })
}
const top=(u,v,mesh)=>rays(u,v,34,0,0,-1,mesh)[0]
function close(a,b,epsilon=.005){
  assert.ok(Math.abs(a-b)<epsilon,a+' differs from '+b)
}

test('SSL keeps separate door pockets on the ground floor and the upper deck',()=>{
  const shell=world.data.buildings.find(b=>b.id===157979886)
  assert.equal(shell.c,'202')
  const obstacle=(u,v,y)=>Boolean(world.obstacle(...position(u,v),.24,y)||
    labLevelObstacle(labU+u,labV+v,y))
  for(const side of [-1,1]){
    const u=10.793*side
    for(let v=-21.034;v< -14.88;v+=.15){
      assert.equal(obstacle(u,v,pavement),false,'first floor '+[u,v])
      close(world.deck(...position(u,v),pavement),pavement)
    }
    assert.equal(obstacle(u,-14.763,pavement),true)
    assert.equal(obstacle(u,-17.037,floor),false)
    for(const end of [-1,1]){
      const door=end<0?side*7.322:side*.46
      for(let v=21.064;v>labGlass+.336;v-=.167){
        assert.equal(obstacle(door,v*end,floor),false,'foyer '+[door,v*end])
        close(world.deck(...position(door,v*end),floor),floor)
      }
      assert.equal(obstacle(door,(labGlass+.118)*end,floor),true)
    }
    for(let v=-11.744;v<=11.757;v+=.268){
      assert.equal(obstacle(13.453*side,v,pavement),true)
      assert.equal(obstacle(13.453*side,v,floor),false)
      close(world.deck(...position(13.453*side,v),floor),floor)
    }
  }
  assert.ok(obstacle(1,-17.958,pavement))
  assert.equal(obstacle(1,-17.958,floor),false)
})

test('the 16-light curtain walls, doors and corridor are separated by real reveals',()=>{
  assert.ok(film.surface.length>0&&film.surface.every(x=>x===SMOKED_GLASS))
  for(const k of [-1,1]){
    for(let i=0;i<16;i++){
      const u=(i-7.5)*1.51
      const pane=rays(u,k*20,13.586,0,-k,0,windows)[0]
      close(k*pane.v,labGlass)
      close(k*rays(u,k*20,13.586,0,-k,0,distant)[0].v,labGlass)
      assert.ok(k*rays(u,k*20,13.586,0,-k,0)[0].v<13.817)
    }
    const gate=rays(k*10.777,-20,7.791,0,1,0,windows)[0]
    close(gate.v,-14.594)
    close(rays(k*4.75,-20,7.791,0,1,0)[0].v,-18.334)
    const wall=rays(k*2.815,-20,18.032,0,1,0)[0]
    close(wall.v,-18.346)
    assert.equal(wall.finish,SANDSTONE)
    const light=rays(3.048,k*16.8,13,0,0,1)[0]
    close(light.y,14.329,.01)
  }
  assert.deepEqual(text.items.map(i=>i.text).sort(),['206','228','228','248','248','270','270','290','290'])
})

test('three projecting galleries retain open slots, an unglazed infill and a recessed soffit',()=>{
  for(const k of [-1,1]){
    for(let j=1;j<=3;j++){
      const y=labFloors[j]
      const face=h=>rays(k*20,1.022,h,-k,0,0)[0]
      close(k*face(y+.378).u,14.862)
      close(k*face(y+1.045).u,14.87)
      assert.ok(k*face(y+.918).u<14.53)
      close(k*face(y-1.665).u,12.19)
      close(rays(k*13.763,1.553,y-2.11,0,0,1)[0].y,y-.542)
    }
    close(k*rays(k*20,1.022,7.698,-k,0,0)[0].u,17.96)
  }
})

test('the sloping roof basin, four separate wells and the clay band agree in both meshes',()=>{
  for(const mesh of [lab,distant]){
    for(const k of [-1,1]){
      for(const u of [-4.75,5.25])for(const v of [2.737,7.395,9.86]){
        const p=top(u,v*k,mesh)
        close(p.y,27.016668-.022267*v+.00159*Math.abs(u)-.000629*v*k+.000706*u)
        assert.equal(p.finish,MEMBRANE)
      }
      const hip=top(k*9.107,1.263,mesh)
      close(hip.y,35.902381-.97739*9.107,.025)
      assert.equal(hip.finish,PANTILES)
      close(top(k*15.73,-14.634,mesh).y,k>0?27.663:24.799)
      close(top(k*15.472,16.679,mesh).y,24.799)
      assert.ok(top(k*15.483,15.374,mesh).y>25.98)
    }
  }
  assert.ok(far.idx.length<near.idx.length*.36)
  for(const batch of [near,far,film]){
    const n=batch.normals
    for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99)
  }
})


test('pedestrians reach both SSL levels without snapping up to the promenade',()=>{
  const walker=new Motion(world)
  walker.immersive=true
  for(const side of [-1,1]){
    for(const [u,v,finish,h] of [[10.793*side,-24.278,-15.223,pavement],
      [7.551*side,-20.536,-15.625,floor],[.42*side,20.536,15.625,floor]]){
      const [x,z]=position(u,v),[tx,tz]=position(u,finish)
      walker.lookAt({x,z},{x:tx,z:tz})
      for(let i=0;i<Math.floor((Math.abs(v-finish)/1.68+.065)*60);i++){
        walker.step({...still(),forward:1},1/60)
        close(walker.y,h)
      }
      assert.ok(Math.hypot(walker.x-tx,walker.z-tz)<.12,'portal '+[u,v])
      for(let i=0;i<40;i++)walker.step({...still(),forward:1},1/60)
      const [,actual]=site.metric(grid,walker.x,walker.z)
      assert.ok(Math.abs(actual)>=(h===floor?labGlass:plan.labLowerDoor)+.231)
    }
  }
})
