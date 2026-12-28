import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BufferAttribute,BufferGeometry,DoubleSide,Group,Mesh,MeshBasicMaterial,Raycaster,Sphere,Vector3} from 'three'
import {modules} from './load.mjs'

const [{plan,scienceGrid:G},mesh,{Inscriptions},{scienceLibrary},S,P]=await modules('world/surveySites','world/mesh',
  'world/craft','world/scienceLibrary','world/sciencePlan','world/scienceLibraryPlan')
const text=new Inscriptions(),solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
scienceLibrary(solid,text,film)
scienceLibrary(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
// Runs of 128 triangles carry their own bounds, so rays skip the rest.
function pieces(batch){
  const whole=batch.mesh(mat).geometry,p=whole.getAttribute('position'),idx=whole.index.array,group=new Group(),q=new Vector3()
  for(let i=0;i<idx.length;i+=384){
    const part=new BufferGeometry(),run=idx.slice(i,i+384),box=new Box3()
    for(const name in whole.attributes)part.setAttribute(name,whole.getAttribute(name))
    part.setIndex(new BufferAttribute(run,1))
    for(const k of run)box.expandByPoint(q.fromBufferAttribute(p,k))
    part.boundingBox=box
    part.boundingSphere=box.getBoundingSphere(new Sphere())
    group.add(new Mesh(part,mat))
  }
  return group
}
const near=pieces(solid),far=pieces(distant),glazing=pieces(film)
function close(a,b,tolerance,where=''){
  assert.ok(Math.abs(a-b)<tolerance,`${a} differs from ${b} ${where}`)
}
// Positions and directions are [east, up, south] in the measured grid.
function ray([u,y,v],[a,h,b],model){
  const [x,z]=plan(G,u,v),d=new Vector3(G.c*a-G.s*b,h,G.s*a+G.c*b).normalize()
  const hit=new Raycaster(new Vector3(x,y,z),d).intersectObject(model,true)[0]
  return hit&&{...hit,back:hit.face.normal.dot(d)>1e-6}
}
// Start just outside the ring, since the west block stands in front of it.
const radius=(t,y,model,offset=0)=>{
  const c=Math.cos(t),s=Math.sin(t),from=28.7
  const d=from-ray([from*c-offset*s,y,from*s+offset*c],[-c,0,-s],model).distance
  return Math.hypot(d,offset)
}
const both=draw=>{for(const [m,name] of [[near,'near'],[far,'far']])draw(m,name)}

test('the ring and its straight wings keep their surveyed wall lines',()=>{
  both((m,name)=>{
    for(const side of [1,-1])for(const k of [5,9,12,18])close(radius(side*k*P.bay,18.9,m),S.drum,.04,name+' ring '+k)
    for(const [from,d,at] of [[[80,18.9,4.1],[-1,0,0],S.nose],[[36,18.9,60],[0,0,-1],S.shoulder],[[-50,18.9,70],[0,0,-1],S.span],
      [[-90,18.9,36],[1,0,0],-S.returnEnd],[[-90,18.9,17],[1,0,0],-S.spine]]){
      const hit=ray(from,d,m),start=Math.abs(d[0]?from[0]:from[2])
      close(start-hit.distance,at,.02,name+' wall at '+from)
    }
  })
})
test('fourteen window bays a side pierce the ring on five rows and the shoulders stay solid',()=>{
  const bays=P.drumBays.filter(k=>!P.openBay(k))
  assert.equal(bays.length,14)
  for(const side of [1,-1])for(const k of bays)for(const y of [...P.lowerSills,...P.upperSills]){
    const t=side*(k+.5)*P.bay,r=radius(t,y+.26,near)
    close(r,S.drum-P.punch.deep-.03,.05,'window '+[side*k,y])
    close(radius(t,y+.8,near),S.drum,.05,'wall over window '+[side*k,y])
    const pane=ray([28.7*Math.cos(t),y+.26,28.7*Math.sin(t)],[-Math.cos(t),0,-Math.sin(t)],far)
    const c=pane.object.geometry.getAttribute('color')
    assert.ok(c.getX(pane.face.a)<.12,'the distant window stays dark')
  }
  both(m=>{
    for(const u of [27,31,36,42])for(const y of [9.6,13.6,17.8,21.7,25.7])for(const side of [1,-1]){
      close(60-ray([u,y,side*60],[0,0,-side],m).distance,S.shoulder,.01,'solid wing '+[u,y])
    }
  })
})
test('a square tiled kerb separates the pink base from the pale upper floors',()=>{
  const {foot,lip,top,out}=P.ledge
  both((m,name)=>{
    for(const [u,v,a,b] of [[S.nose,8,1,0],[36,S.shoulder,0,1],[0,-S.drum,0,-1],[S.spine,-20,-1,0]]){
      const at=k=>[u+a*k,v+b*k]
      const [x,z]=at(.13)
      const over=ray([x,17,z],[0,-1,0],m).point.y,under=ray([x,14,z],[0,1,0],m).point.y
      assert.ok(over>lip-.01&&over<top+.01,name+' kerb top '+over)
      close(under,foot,.01,name+' kerb underside')
      const [p,q]=at(out+.05)
      assert.ok(!(ray([p,17,q],[0,-1,0],m)?.point.y>12),name+' kerb projects too far')
    }
  })
})
test('folded lights meet both jambs at the front and fall back in three valleys',()=>{
  const mid=(S.shoulder+S.slot)/2,w=(S.shoulder-S.slot)/2-.693,dx=w/3,{front,valley}=P.fold
  assert.ok(front-valley>1.3)
  for(const [m,name] of [[glazing,'near'],[far,'far']])for(const side of [1,-1])for(const y of [18.4,22,26.4]){
    for(let i=0;i<6;i++)for(const t of [.3,.7]){
      const odd=i%2,depth=odd?valley+(front-valley)*t:front+(valley-front)*t
      const hit=ray([80,y,side*mid-w+(i+t)*dx],[-1,0,0],m)
      close(80-hit.distance-S.nose,depth,.05,`${name} pane ${i} at ${y}`)
    }
  }
  // Near the viewer a double-height room opens above one gallery floor.
  const inside=ray([80,25,mid+.9],[-1,0,0],near)
  assert.ok(80-inside.distance<S.nose-3,'the reading room is a real space')
})
test('three loggias open at zero and plus or minus 120 degrees on three floors',()=>{
  both((m,name)=>{
    for(const a of P.loggias)for(let k=3;k<6;k++){
      for(const offset of [-1.3,1.3])assert.ok(radius(a,S.heights[k]+1.4,m,offset)<P.loggia.back+.05,`${name} loggia ${a} ${k}`)
      close(radius(a,S.heights[k+1]-.5,m,1.3),S.drum,.06,name+' lintel')
    }
  })
  // The bowed screens stand inside the thickness of the wall.
  for(const a of P.loggias)for(let k=3;k<6;k++){
    const r=radius(a,S.heights[k]+1.2,glazing,.4)
    assert.ok(r>27.3&&r<S.drum,'screen at '+r)
  }
})
test('the public passage stays open from the plaza to the west lawn',()=>{
  both((m,name)=>{
    for(const v of [-2.4,-1.2,1.2,2.4])for(const y of [5,6.6]){
      assert.equal(ray([70,y,v],[-1,0,0],m),undefined,`${name} passage blocked at ${v}, ${y}`)
    }
    assert.ok(70-ray([70,P.headLine+.3,1.2],[-1,0,0],m).distance>S.drum-.2,name+' portal wall over the passage')
    assert.ok(ray([-60,P.headLine+.3,1.2],[1,0,0],m).distance<18.5,name+' west wall over the passage')
  })
})
test('the tower rooms converge on the passage behind five columns and five stepped windows a side',()=>{
  const {first,pitch,step}=P.aisle,wall=P.aisleWall
  // Wall returns under the north tower, east of the first window.
  for(const [u,v] of [[44.17,8.63],[44.94,8.83],[44.95,8.79]])close(wall(u),v,.06,'lower wall return')
  both((m,name)=>{
    for(const side of [1,-1]){
      const reach=(u,y)=>{
        const hit=ray([u,y,side*4.6],[0,0,side],m)
        assert.ok(!hit.back,`${name} reversed at ${[u,y]}`)
        return 4.6+hit.distance
      }
      for(const u of [31,37,43])close(reach(u,6),wall(u),.03,name+' slanted wall')
      for(let i=0;i<5;i++){
        const u=first-i*pitch,at=k=>wall(u-k*pitch)-k*step
        close(reach(u-.94*pitch,10),at(.94),.03,`${name} fin ${i}`)
        close(reach(u-.4*pitch,10),at(.4)+.08,.05,`${name} window ${i}`)
        close(reach(u-.5*pitch,8.2),at(.5),.03,`${name} panel ${i}`)
        // Each facet starts a full step behind the end of the one before.
        close(reach(u-1.02*pitch,8.2)-reach(u-.98*pitch,8.2),step,.06,`${name} step ${i}`)
        const under=ray([u-.9*pitch,6,side*(at(.9)+.12)],[0,1,0],m)
        assert.ok(!under.back,name+' panel underside reversed')
        close(under.point.y,P.aisle.under,.02,name+' panel underside')
        const column=ray([45.133-i*3.77,9,0],[0,0,side],m)
        close(column.distance,4.05-.348,.03,`${name} column ${i}`)
      }
      close(ray([38,8,side*5],[0,1,0],m).point.y,P.soffitLine,.02,name+' soffit')
    }
  })
})
test('raised capitals name the building over the passage without any flat text',()=>{
  assert.equal(text.items.length,0)
  const base=x=>Math.sqrt(S.drum**2-x*x)
  const proud=[]
  for(let v=-1.8;v<=1.8;v+=.02){
    const hit=ray([40,7.86,v],[-1,0,0],near)
    if(40-hit.distance>base(v)+.012)proud.push(v)
  }
  assert.ok(proud.length>25,'letters stand off the wall '+proud.length)
  close(proud.at(-1)-proud[0],2.8,.12,'length of the name')
  close((proud.at(-1)+proud[0])/2,0,.08,'centre of the name')
})
test('surfaces seen from outside face outwards in both meshes',()=>{
  both((m,name)=>{
    const wrong=[]
    let n=0
    for(let a=0;a<16;a++)for(const [h,y] of [[.06,8],[.02,12],[0,18],[0,24.5],[-.5,20],[-1.4,28]])for(const off of [-30,-17,-8,-2,5,13,24]){
      const t=a*Math.PI/8+.11,c=Math.cos(t),s=Math.sin(t),from=[95*c-off*s,y-h*70,95*s+off*c],d=[-c,h,-s]
      const hit=ray(from,d,m)
      if(!hit)continue
      n++
      // Rooms behind clear glass are furnished sets, not closed solids.
      if(m===near&&ray(from,d,glazing)?.distance<hit.distance)continue
      if(hit.back)wrong.push([a,off,...hit.point.toArray().map(q=>q.toFixed(1))].join(' '))
    }
    assert.ok(n>450,'too few rays met the building: '+n)
    assert.ok(wrong.length<=2,name+' reversed: '+wrong.join(' | '))
  })
})
test('both meshes stay finite and within their budgets',()=>{
  const n=b=>b.idx.length/3
  assert.ok(n(solid)<125000,'near '+n(solid))
  assert.ok(n(distant)<10500,'far '+n(distant))
  for(const b of [solid,distant,film])for(const key of ['pos','normals','uv'])if(b[key])assert.ok(b[key].every(Number.isFinite),key)
})
