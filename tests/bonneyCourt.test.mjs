import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [site,{yard},{bonneyCourt},sites,mesh,shade,plan,{Campus}]=await modules(
  'world/bonneySite','world/quresheyYard','world/bonneyCourt','world/surveySites',
  'world/mesh','world/quresheyShade','world/quresheyPlan','world/campus')
const {bonneyLevel,underBonney,gardens,paving,courtOutline,memoryLane}=site
const {bonneyGrid:b,quresheyGrid:q}=sites
const model=new mesh.Batch()
bonneyCourt(model)
const object=model.mesh(new MeshBasicMaterial())
const down=new Vector3(0,-1,0)
const level=(grid,x,z)=>bonneyLevel(...sites.plan(grid,x,z))
function surface(grid,x,z){
  const [u,v]=sites.plan(grid,x,z)
  const hit=new Raycaster(new Vector3(u,9,v),down).intersectObject(object,false)[0]
  assert.ok(hit,'missing top at '+[x,z])
  return {y:hit.point.y,normal:hit.face.normal.y,finish:object.geometry.attributes.finish.getX(hit.face.a)}
}
function close(a,b,tol=.001){
  assert.ok(Math.abs(a-b)<tol,a+' differs from '+b)
}
function area(path){
  return path.reduce((s,[x,z],i)=>{
    const [u,v]=path[(i+1)%path.length]
    return s+(x*v-u*z)/2
  },0)
}

test('the paved court and both banks are singly covered with upward faces',()=>{
  for(const [,attribute] of Object.entries(object.geometry.attributes)){
    assert.ok(attribute.array.every(Number.isFinite))
  }
  for(const [field,grid,expected] of [[paving,b,area(courtOutline)],[yard,q,134.9107]]){
    let total=0
    for(const {a,b,c,det,finish} of field.faces){
      total-=det/2
      const [x,y,z]=a.map((v,k)=>(v+b[k]+c[k])/3)
      assert.ok(det<0)
      close(level(grid,x,z),y)
      const n=new Vector3(...b).sub(new Vector3(...a))
        .cross(new Vector3(...c).sub(new Vector3(...a)))
      assert.ok(n.y>0)
      if(finish!=='earth')assert.ok(Math.hypot(n.x,n.z)/n.y<.06)
    }
    close(total,expected)
  }
  close(area(courtOutline),1240.6799)
  close(paving.faces.filter(f=>f.finish==='earth').reduce((s,f)=>s-f.det/2,0),
    gardens.reduce((s,g)=>s+area(g.path),0))
})

test('four laboratory doors meet the same continuous walk beneath the fabric',()=>{
  for(const path of shade.walks){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i]
      let last=level(q,x,z)
      for(let j=1;j<=40;j++){
        const a=x+(u-x)*j/40,h=z+(v-z)*j/40
        const y=level(q,a,h)
        assert.ok(Math.abs(y-last)<.06*Math.hypot(u-x,v-z)/40+.002)
        if(j%7===0){
          const hit=surface(q,a,h)
          close(hit.y,y,.017)
          assert.ok(hit.normal>.99)
          assert.equal(hit.finish,mesh.CONCRETE)
        }
        last=y
      }
    }
    close(level(q,...path.at(-1)),4.015,.025)
  }
  close(level(q,...shade.northWalk[0]),4.045,.03)
  close(level(q,plan.stair.door,plan.stair.face),4.045,.022)
  for(const [x,z] of plan.mainPosts){
    const hit=surface(q,x,z)
    assert.equal(hit.finish,mesh.EXPOSED,JSON.stringify({x,z,hit,h:level(q,x,z)}))
    close(hit.y,level(q,x,z)+.012,.014)
  }
})

test('the lower apron stays at the basement doors before rising to the name wall',()=>{
  for(const x of [-10.505,2.572]){
    close(level(q,x,-11.977),.368,.022)
    close(surface(q,x,-12.09).y,level(q,x,-12.09))
  }
  for(const [v,y] of [[-4,.36],[.12,.54],[2.94,2],[6.78,3.38],[9.54,3.99]]){
    close(level(q,15.45,v),y,.018)
    close(surface(q,15.45,v).y,level(q,15.45,v))
  }
  for(const [v,y] of [[-10.46,.636],[-7.69,1.47],[-3.771,3.12]])close(level(q,-14.6,v),y,.043)
  assert.equal(bonneyLevel(-250,-77),undefined)
  assert.equal(level(b,42,7),undefined)
  assert.equal(underBonney(...sites.plan(b,42,7),4.7),4.7)
})

test('Memory Lane, both benches, planter curbs and the retaining wall have individual surfaces',()=>{
  const {a,b:end,v,half}=memoryLane
  const x=(a+end)/2
  const brick=surface(q,x,v)
  assert.equal(brick.finish,mesh.TERRACOTTA)
  close(brick.y,level(q,x,v))
  assert.equal(surface(q,x+.032,v+half-.08).finish,mesh.SANDED)
  for(const [u,z] of [[-4.821,20.224],[-5.743,10.841]]){
    const seat=surface(q,u+.251,z+.043)
    assert.equal(seat.finish,mesh.WOOD)
    close(seat.y-level(q,u,z),.482,.005)
  }
  const edge=surface(b,8.2,-39.304)
  assert.equal(edge.finish,mesh.EXPOSED)
  assert.ok(edge.normal>.99)
  assert.equal(surface(b,8.2,-39.08).finish,mesh.MULCH)
  close(surface(b,6,-42.146).y,4.826)
  assert.equal(site.bonneyBeds.length,14)
})

test('the relief beneath the walks clears each face including boundary samples',()=>{
  const campus=createCampus(Campus)
  const {left,top,width,spacing}=campus
  const relief=campus.relief.slice(),w=width/spacing+1
  for(let x=-323;x< -253;x++)for(let z=-97;z< -31;z++){
    const k=(z-top)*w+(x-left),raw=campus.ground(x,z)
    const y=underBonney(x,z,raw)
    assert.ok(y<=raw)
    relief[k]=Math.round(100*y)
  }
  for(const [grid,field] of [[b,paving],[q,yard]]){
    for(const {a,b,c} of field.faces){
      for(const [u,v] of [[.01,.01],[.98,.01],[.01,.98],[.49,.5],[.01,.49],[.49,.01],[.33,.33]]){
        const [x,y,z]=a.map((r,k)=>r+(b[k]-r)*u+(c[k]-r)*v)
        const h=campus.ground(...sites.plan(grid,x,z),relief)
        assert.ok(h<y-.008,'terrain at '+[x,z]+' reaches '+h+' under '+y)
      }
    }
  }
})
