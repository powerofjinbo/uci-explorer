import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,plan302,{informatics},{plinth,quadTop}]=await modules(
  'world/surveySites','world/mesh','world/informaticsPlan','world/informatics','world/engineeringSite')
const {icsGrid,engineeringGrid,plan,metric}=sites
const {bay,classrooms,corner,court,outside,roof,shell,wells,windowTiers}=plan302
const solid=new mesh.Batch(),film=new mesh.Batch(),far=new mesh.Batch()
const signs=[]
informatics(solid,{put(pose,angle,label){signs.push({pose,angle,label})}},film)
informatics(far)
const mat=new MeshBasicMaterial({side:FrontSide})
const near=solid.mesh(mat),distant=far.mesh(mat),panes=film.mesh(mat)
function close(a,b,eps=.004){
  assert.ok(Math.abs(a-b)<eps,String(a)+' differs from '+b)
}
function at([u,y,v]){
  const [x,z]=plan(icsGrid,u,v)
  return new Vector3(x,y,z)
}
function hit(p,q,m=near){
  const a=at(p),b=at(q)
  return new Raycaster(a,b.clone().sub(a).normalize(),0,b.distanceTo(a)).intersectObject(m,false)[0]
}
const finish=h=>h.object.geometry.getAttribute('finish').getX(h.face.a)
function top(u,v,m=near){
  const h=hit([u,32,v],[u,7,v],m)
  assert.ok(h,'Missing surface over '+u+', '+v)
  return h.point.y
}

test('ICS keeps the engineering deck axes and a clear path between the two cores',()=>{
  const site=sites.surveys['302']
  assert.equal(site.axis,icsGrid)
  assert.equal(site.groundWalls,sites.icsWalls)
  for(let u=-24;u<=24;u+=.5){
    const [x,z]=plan(icsGrid,u,0)
    close(quadTop(...metric(engineeringGrid,x,z)),plinth)
  }
  for(const m of [near,distant,panes])for(const y of [7.5,8.916,9.322]){
    for(const z of [-1.27,0,1.27])assert.equal(hit([-25,y,z],[25,y,z],m),undefined)
    for(const z of [-2.94,2.94])for(const sign of [-1,1]){
      assert.equal(hit([25*sign,y,z],[11.9*sign,y,z],m),undefined)
    }
  }
  for(const m of [near,distant]){
    const h=hit([16,8.557,0],[16,8.557,6],m)
    close(h.distance,sites.icsPassage,.025)
    for(const x of [-20,-15,14,21]){
      const ceiling=hit([x,8.9,0],[x,11.3,0],m)
      assert.ok(ceiling&&ceiling.point.y>=10.331&&ceiling.point.y<=10.62)
    }
  }
})

test('both roof meshes have four outward falls, inward falls and a clear light well',()=>{
  for(const m of [near,distant]){
    for(const k of [-1,1]){
      close(top(k*20.012,5.5,m),21.64,.035)
      close(top(1,k*15.003,m),21.72,.034)
      close(top(k*14.091,0,m),21.92,.016)
      close(top(0,k*12.056,m),21.79,.026)
      assert.ok(top(k*23.52,6,m)<20.37)
      assert.ok(top(-2,k*18.94,m)<20.36)
      assert.ok(top(k*9.255,2,m)<20.64)
      assert.ok(top(2,k*7.897,m)<20.61)
      close(top(k*16.53,10,m),roof.high)
    }
    for(const u of [-court.u+.092,0,court.u-.092]){
      for(const v of [-court.v+.081,0,court.v-.081])
        assert.equal(hit([u,29,v],[u,10.8,v],m),undefined)
    }
  }
})

test('asymmetric service wells have independent flashings and equipment below the roofline',()=>{
  for(const [a,b,v,d] of wells){
    for(const m of [near,distant]){
      close(top((a+b)/2,4.799,m),roof.low,.01)
      close(top((a+b)/2,d+.294,m),roof.high)
      close(top((a+b)/2,v-.287,m),roof.high)
      for(const k of [a,b]){
        const h=hit([(a+b)/2,21.67,4.8],[k+(k===a?-.77:.77),21.67,4.8],m)
        assert.ok(h)
      }
    }
  }
  assert.ok(top(-16.217,.655)>21.10)
  close(top(-16.217,-.99),roof.low)
  assert.ok(top(15.865,-7.447)>21.33)
  assert.ok(top(16.165,-6.088)>21.04)
  assert.ok(top(16.165,-6.088)<roof.high)
  close(top(16.32,6.06),roof.low)
})

test('individual bronze windows sit behind vertical blades on all four fronts',()=>{
  for(const k of [-1,1])for(const long of [true,false]){
    const d=long?outside.v:outside.u,n=long?15:12
    const point=(x,y,v)=>long?[x,y,k*v]:[k*v,y,x]
    for(const j of [-n,-3,0,n-1]){
      for(const tier of windowTiers){
        const u=(j+.5)*bay,y=.5*(tier.sill+tier.head)
        const pane=hit(point(u,y,d+1.5),point(u,y,d-2))
        assert.equal(finish(pane),mesh.GLASS)
        close(pane.distance,1.5+shell.return+.051)
        const rib=hit(point(j*bay+.043,y,d+1.5),point(j*bay+.043,y,d-2))
        assert.equal(finish(rib),mesh.SANDED)
        close(rib.distance,1.5)
        const hood=hit(point(u,tier.head+.032,d+.8),point(u,tier.head+.032,d-.3))
        assert.equal(finish(hood),mesh.SANDED)
        close(hood.distance,.805)
      }
    }
    const crown=hit(point(2.5*bay,19.685,d+1),point(2.5*bay,19.685,d-1.2))
    assert.equal(finish(crown),mesh.SANDED)
    const w=long?corner.u:corner.v
    assert.ok(hit(point(w+.244,15.372,d-.373),point(w-.302,15.372,d-.373)))
  }
})

test('single doors and their overlights follow the two sides of the UC Irvine diagram',()=>{
  const records=signs.map(({pose:[x,y,z],label})=>[...metric(icsGrid,x,z),y,label])
  for(const k of [1,-1]){
    const side=records.filter(([,v])=>v*k>13.32&&v*k<14.12).sort((a,b)=>a[0]-b[0])
    assert.deepEqual(side.map(t=>t[3]),k===1?['225','219','213','209']:['243','249','253','259'])
    for(const [u,v,y] of side){
      close(Math.abs(v),classrooms.front,.02)
      assert.ok(y>plinth+2.15&&y<plinth+2.46)
      const h=hit([u,y,k*17.92],[u,y,k*12.5],panes)
      assert.equal(finish(h),mesh.SMOKED_GLASS)
      const top=hit([u,y,k*17.92],[u,y,k*12.5])
      assert.ok(top.distance>h.distance+.3)
      const threshold=hit([u,plinth+.155,k*17.92],[u,plinth+.155,k*12.5])
      assert.equal(finish(threshold),mesh.ALUMINUM)
    }
  }
  assert.equal(film.idx.length/3,8*7*2)
})

test('the folded corner notches close in both detail levels',()=>{
  for(const m of [near,distant])for(const k of [-1,1])for(const z of [-1,1]){
    for(const y of [11.546,16.223,20.256]){
      const side=hit([k*24.5,y,z*18.685],[k*22.763,y,z*18.685],m)
      const end=hit([k*23.269,y,z*19.79],[k*23.269,y,z*18.296],m)
      assert.ok(side&&end)
      close(side.distance,24.5-corner.u)
      close(end.distance,19.79-corner.v)
    }
  }
})

test('distant rooftop silhouettes remain in the measured wells',()=>{
  for(const [x,v] of [[-16.18,.63],[15.91,-7.461],[16.091,-6.145],[15.84,-3.49]]){
    const h=top(x,v,distant)
    assert.ok(h>20.5&&h<roof.high)
    close(h,top(x,v),.401)
  }
})

test('the east end inscription sits on a solid panel, the adjacent recess stays shaded',()=>{
  const panel=hit([25,9.033,10.54],[17,9.033,10.54])
  const cabinet=hit([25,8.761,6.582],[17,8.761,6.582])
  assert.ok(panel&&cabinet)
  close(panel.distance,25-2*classrooms.bay-.04)
  assert.ok(cabinet.distance>panel.distance+.055)
  assert.equal(finish(panel),mesh.SANDED)
  const upper=hit([25,9.66,10],[17,9.66,10])
  close(upper.distance,panel.distance)
})

test('the cast classroom fronts stand six roof modules apart and leave both overhangs open',()=>{
  close(classrooms.bay,9.144)
  close(classrooms.front,13.716)
  close(corner.u-2*classrooms.bay,4.664)
  close(corner.v-classrooms.front,4.664)
  for(const k of [-1,1]){
    for(let j=-2;j<=2;j++){
      const u=j*classrooms.bay
      const pier=hit([u,9.026,17*k],[u,9.026,13*k])
      assert.ok(pier)
      // At the corners the perpendicular pier widens into the return.
      close(17-pier.distance,Math.abs(j)===2?14.186:14.005,.012)
    }
    for(const m of [near,distant]){
      assert.equal(hit([-22,8.632,k*15.34],[22,8.632,k*15.34],m),undefined)
      assert.equal(hit([20.522*k,8.632,-15],[20.522*k,8.632,15],m),undefined)
    }
  }
})

test('the park tables stay below the coffered ceiling and outside the passage',()=>{
  for(const x of [12.79,-5.42]){
    const t=hit([x,9.5,-16.39],[x,7.23,-16.39])
    close(t.point.y,plinth+.7745)
    assert.equal(finish(t),mesh.ALUMINUM)
  }
  for(const m of [solid,film,far]){
    assert.ok(m.pos.every(Number.isFinite))
    const count=m.pos.length/3
    assert.ok(m.idx.every(k=>k<count))
  }
  assert.ok(far.idx.length<solid.idx.length*.06)
})
