import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, Raycaster, Sphere, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{bioThree},P,R]=await modules('world/surveySites','world/mesh',
  'world/craft','world/bioThree','world/bioThreePlan','world/bioThreeRoof')
const {plan,bioThreeGrid:A,bioThreeEastGrid:B}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
bioThree(solid,new Inscriptions(),film)
bioThree(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
// The complete meshes, in runs of 128 triangles with their own bounds. A ray
// then skips most of the building, and no triangle is left out.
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
  assert.equal(group.children.reduce((n,m)=>n+m.geometry.index.count,0),idx.length)
  return group
}
const near=pieces(solid),far=pieces(distant),glazing=pieces(film)
function close(a,b,tolerance=.01,where=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+where)
}
// Directions are given in the grid as [east, up, south].
function ray(g,u,v,y,[a,h,b],model=near){
  const [x,z]=plan(g,u,v)
  const d=new Vector3(g.c*a-g.s*b,h,g.s*a+g.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,true)[0]
}
function down(g,u,v,model=near,top=45){
  const hit=ray(g,u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const west=(v,y,model,from=70)=>from-ray(B,from,v,y,[-1,0,0],model).distance

test('each scanned roof keeps its level in the near and distant meshes',()=>{
  const {service:S,stairs,screen}=P
  for(const m of [near,far]){
    for(const [u,v] of [[-22,10],[-20,18.6],[0,19],[-1,-13.5]])close(down(A,u,v,m),R.roofY(v),.01,'main '+u+', '+v)
    for(const [u,v] of [[44,0],[33,10],[26,-21],[44,16]])close(down(B,u,v,m),R.eastY(v),.01,'east '+u+', '+v)
    close(down(A,-47,-1,m),S.low);close(down(A,-36,18,m),S.high)
    close(down(A,S.notchU-.8,2.7,m),S.low+.02)
    for(const k of stairs)close(down(A,(k.a+k.b)/2,(k.v+k.d)/2,m),k.roof)
    for(const [u,v] of [[20,-31],[44,-26],[32,-37]])close(down(B,u,v,m),R.hallY(v),.01,'hall '+u+', '+v)
    close(down(A,screen.w+.18,3,m),screen.top)
    close(down(A,screen.w+.18,-6,m),screen.top)
    close(down(A,P.pit.w+.18,8,m),P.pit.top)
  }
  assert.ok(R.roofY(4)-R.roofY(-12)>.25,'the main membrane drains both ways')
})
test('twenty-seven solar rows tilt south at the scanned spacing',()=>{
  assert.equal(R.mainRows.length,12)
  assert.equal(R.eastRows.length,15)
  assert.equal(R.eastRows.filter((_,i)=>R.longRow(i)).length,6)
  for(const m of [near,far]){
    for(const [g,u,rows,floor] of [[A,-9.3,R.mainRows,R.roofY],[B,38,R.eastRows,R.eastY]])for(const v of rows){
      const hit=ray(g,u,v+.5,45,[0,-1,0],m)
      assert.equal(finish(hit),mesh.SOLAR)
      close(hit.point.y,21.727,.01)
      assert.ok(down(g,u,v+.15,m)>down(g,u,v+.9,m)+.2)
      assert.ok(down(g,u,v+1.6,m)<floor(v+1.6)+.02,'walkway behind row '+v)
    }
    // Four short rows leave the west end of the field empty.
    assert.ok(down(B,33,R.eastRows[6]+.5,m)<21.1&&down(B,33,R.eastRows[2]+.5,m)>21.6)
  }
})
test('six exhaust fans and their curved duct stand inside the open plant screen',()=>{
  assert.equal(R.stacks.length,6)
  for(const m of [near,far]){
    for(const [u,v] of R.stacks)assert.ok(down(A,u,v,m)>25.4)
    close(down(A,10.2,5.3,m),23.27);close(down(A,10.9,2.72,m),23.27)
    assert.ok(down(A,12.6,4.4,m)<21.1,'roof inside the bend')
    close(down(A,6,14,m),R.roofY(14),.02)
    assert.ok(down(A,16.3,2.2,m)>23.6)
  }
})
test('the two-storey bay projects and the recessed corners carry deep windows',()=>{
  const {east:E}=P
  for(const m of [near,far]){
    close(west(4,16.6,m),E.bay);close(west(-12,16.6,m),E.bay)
    close(west(14.6,16.6,m),E.e);close(west(-20,16.6,m),E.e)
    // Off the central stile of each window.
    for(const u of [2,4.95]){
      const hit=ray(B,70,E.s-u,13.1,[-1,0,0],m)
      assert.equal(finish(hit),mesh.GLASS)
      close(70-hit.distance,E.e-.25,.02,'window '+u)
    }
    // The window beside the lecture hall clears its roof.
    const north=ray(B,E.e-1.6,-60,13.6,[0,0,1],m)
    assert.equal(finish(north),mesh.GLASS)
  }
})
test('south laboratory windows follow five groups of three on both storeys',()=>{
  const {main:M}=P
  for(const m of [near,far])for(const c of P.groupCentres)for(const [a,b] of P.trio)for(const y of [9.2,13.2]){
    const x=a+(b-a)*.27
    const pane=ray(A,c+x,40,y,[0,0,-1],m)
    assert.equal(finish(pane),mesh.GLASS,'no window at '+[c+x,y])
    close(40-pane.distance,M.s-.25,.02)
    const wall=ray(A,c+b+.4,40,y+.0,[0,0,-1],m)
    assert.ok(40-wall.distance>M.s-.001)
  }
})
test('the metal eave runs out from the wall below a set-back parapet',()=>{
  const {main:M,east:E}=P
  for(const m of [near,far]){
    for(const [g,u,v] of [[A,0,M.s+1.3],[B,40,E.s+1.3],[B,E.e+1.4,0]]){
      const y=down(g,u,v,m)
      assert.ok(y>19.79&&y<19.9,'eave '+y)
      const under=ray(g,u,v,18.4,[0,1,0],m)
      assert.ok(under.point.y>19.5&&under.point.y<19.62,'soffit '+under.point.y)
    }
    close(down(A,0,M.s-.15,m),P.coping,.01)
    // Nothing overhangs the walk beyond the gutter.
    assert.equal(ray(A,0,M.s+P.main.out+.1,45,[0,-1,0],m),undefined)
  }
})
test('third-floor corner glass shows furnished rooms nearby and stays opaque far away',()=>{
  const {east:E}=P
  let open=0,total=0
  for(let v=14;v<17;v+=.23){
    const pane=ray(B,70,v,18.2,[-1,0,0],glazing)
    if(!pane)continue
    assert.equal(finish(pane),mesh.SMOKED_GLASS)
    close(70-pane.distance,E.e-.2)
    total++
    const beyond=ray(B,70,v,18.2,[-1,0,0])
    if(beyond.distance>pane.distance+2)open++
  }
  assert.ok(total>8&&open>1&&open<total,'blinds cover only part of the glass: '+open+' of '+total)
  const block=ray(B,70,15,18.2,[-1,0,0],far)
  assert.equal(finish(block),mesh.GLASS)
})
test('the balcony is a real recess above the terrace entrance',()=>{
  const {balcony:K,east:E,terrace:T}=P,mid=(K.a+K.b)/2
  for(const m of [near,far]){
    assert.ok(west(mid+1.35,13.9,m)<K.back+.1,'glass at the back of the balcony')
    close(ray(B,47.1,mid+.3,13.2,[0,-1,0],m).point.y,P.floor2)
    assert.ok(ray(B,47.1,mid+.3,13.2,[0,1,0],m).point.y>K.head-.03)
    close(ray(B,49.2,mid+.3,9.5,[0,-1,0],m).point.y,T.top)
    // A visitor on the terrace has two metres of headroom to the slab.
    assert.ok(ray(B,47.2,mid+.3,T.top+.1,[0,1,0],m).point.y>T.top+2.6)
    assert.ok(west(mid,12.8,m)<=E.bay+.35)
  }
})
test('the portico opens between four piers and the plaza porch stands on one column',()=>{
  const {hall:H,piers,east:E,porchColumn:C}=P
  for(const m of [near,far]){
    for(const [a,b] of piers)close(-60+ray(B,(a+b)/2,-60,6.9,[0,0,1],m).distance,H.front-.08,.02)
    for(const u of [36.05,27.8]){
      const hit=ray(B,u-.31,-60,7.2,[0,0,1],m)
      assert.ok(-60+hit.distance>H.back-.12&&-60+hit.distance<H.back+.07,'door behind the piers '+hit.distance)
    }
    close(ray(B,36,-37,8.9,[0,1,0],m).point.y,H.head,.02)
    const frieze=ray(B,36,-60,11.6,[0,0,1],m)
    close(-60+frieze.distance,H.front,.02)
    const back=40-ray(B,36.9,40,11.5,[0,0,-1],m).distance
    close(back,E.back,.02,'porch depth')
    close(ray(B,34,16.5,9,[0,1,0],m).point.y,P.porchHead,.02)
    close(ray(B,C.u,40,9,[0,0,-1],m).distance,40-C.v-C.r,.02)
  }
})
test('dark metal letters stand proud of the portico frieze and the south corner',()=>{
  function strokes(u0,u1,y,cast){
    let hits=[],n=0
    for(let u=u0;u<=u1;u+=.025,n++)if(cast(u,y)>.012)hits.push(u)
    return {hits,share:hits.length/n}
  }
  const {hall:H,east:E}=P
  const front=(u,y)=>H.front-(-50+ray(B,u,-50,y,[0,0,1]).distance)
  // Heights are baselines. The feet of the letters give the full length,
  // and a line at mid-letter gives the open space between the strokes.
  for(const [centre,length,y,height] of [[32.07,5.58,11.23,.33],[32.08,3.25,10.81,.32]]){
    const foot=strokes(centre-length/2-.4,centre+length/2+.4,y+.005,front)
    close((foot.hits[0]+foot.hits.at(-1))/2,centre,.05)
    close(foot.hits.at(-1)-foot.hits[0],length,.08)
    const line=strokes(centre-length/2,centre+length/2,y+height*.55,front)
    assert.ok(line.share>.2&&line.share<.6,'letter density '+line.share)
  }
  // Shorter copies of the name mark the Ring Mall corner.
  const corner=strokes(12.1,16.5,11.44,(v,y)=>west(v,y)-E.e)
  assert.ok(corner.hits.length>25&&corner.hits.at(-1)<16.1)
})
test('surfaces seen from outside face outwards in both meshes',()=>{
  for(const [m,name] of [[near,'near'],[far,'far']]){
    let wrong=[],n=0
    for(let a=0;a<12;a++)for(const [h,y] of [[-.05,8.6],[-.05,11.2],[-.05,13.7],[-.05,18.2],[-.05,20.6],[-.7,17],[-1.6,16]])for(const off of [-24,-13,-5.5,2.2,9,19]){
      // Aim at a point near the centre line from a distant ring.
      const t=a*Math.PI/6+.13,d=[-Math.cos(t),h,-Math.sin(t)]
      const hit=ray(A,90*Math.cos(t)-off*Math.sin(t)*1.6,90*Math.sin(t)+off*Math.cos(t)*1.6,y-h*78,d,m)
      if(!hit)continue
      n++
      // The clear glass is a separate mesh. Rooms behind it are not closed.
      const [x,z]=plan(A,90*Math.cos(t)-off*Math.sin(t)*1.6,90*Math.sin(t)+off*Math.cos(t)*1.6)
      const pane=m===near&&ray(A,...sites.metric(A,x,z),y-h*78,d,glazing)
      if(pane&&pane.distance<hit.distance)continue
      const w=new Vector3(A.c*d[0]-A.s*d[2],h,A.s*d[0]+A.c*d[2])
      if(hit.face.normal.dot(w)>1e-6)wrong.push([a,h,off,hit.point.toArray().map(q=>+q.toFixed(1))].join(' '))
    }
    assert.ok(n>250,'too few rays met the building: '+n)
    assert.ok(wrong.length<=1,name+' reversed: '+wrong.join(' | '))
  }
})
test('triangle budgets stay bounded and every vertex is finite',()=>{
  const n=b=>b.idx.length/3
  assert.ok(n(solid)<62000,'near '+n(solid))
  assert.ok(n(distant)<13000,'far '+n(distant))
  for(const b of [solid,distant,film])assert.ok(b.pos.every(Number.isFinite))
})
