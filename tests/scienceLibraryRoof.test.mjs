import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BufferAttribute,BufferGeometry,DoubleSide,Group,Mesh,MeshBasicMaterial,Raycaster,Sphere,Vector3} from 'three'
import {modules} from './load.mjs'

const [{plan,scienceGrid:G},mesh,{Section},{scienceRoof},{membrane},{canopySheet:C},{room,well},{scienceLibraryWalls},S,P]=await modules(
  'world/surveySites','world/mesh','world/construction','world/scienceRoof','world/scienceLibraryDeck','world/scienceLibraryCanopy',
  'world/scienceLibraryPlant','world/scienceLibraryWalls','world/sciencePlan','world/scienceLibraryPlan')
const solid=new mesh.Batch(),distant=new mesh.Batch()
for(const [batch,detail] of [[solid,true],[distant,false]]){
  const s=new Section(batch,G)
  scienceRoof(s,detail);scienceLibraryWalls(s,detail)
}
const mat=new MeshBasicMaterial({side:DoubleSide})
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
const near=pieces(solid),far=pieces(distant)
function close(a,b,tolerance,where=''){
  assert.ok(Math.abs(a-b)<tolerance,`${a} differs from ${b} ${where}`)
}
function ray([u,y,v],[a,h,b],model){
  const [x,z]=plan(G,u,v),d=new Vector3(G.c*a-G.s*b,h,G.s*a+G.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,true)[0]
}
const down=(u,v,model)=>ray([u,60,v],[0,-1,0],model)?.point.y
const both=draw=>{for(const [m,name] of [[near,'near'],[far,'far']])draw(m,name)}

test('one sloping sheet follows the rim over every run of wall',()=>{
  both((m,name)=>{
    for(const side of [1,-1])for(const d of [.5,1.9,3.4]){
      const y=C.rim+C.slope*d
      for(const [u,v] of [[34,16.191-d],[47.573-d,8],[-27.4,16.191-d],[-29.388-d,28],[-42.5,43.684-d],[-56.17+d,36.7],[-48.2,29.391+d],[-43.982+d,16]]){
        close(down(u,side*v,m),y,.03,`${name} sheet at ${[u,side*v]}`)
      }
      for(const t of [50,75,100,125].map(q=>q*Math.PI/180)){
        const r=C.outer-d
        close(down(r*Math.cos(t),side*r*Math.sin(t),m),y,.06,`${name} curved sheet`)
      }
      close(down(Math.sqrt((C.outer-d)**2-1.44),side*1.2,m),y,.06,name+' entrance sheet')
    }
  })
})
test('the canopy has an open back and stands clear of the wall head',()=>{
  // Sight lines pass over the parapet, between the frames, to the open sky.
  both((m,name)=>{
    let clear=0,total=0
    for(const side of [1,-1])for(let u=27.1;u<43;u+=.61){
      const hit=ray([u,28.75,side*11.4],[0,.31,side],m)
      total++
      if(hit&&hit.distance>1.1)clear++
      assert.ok(ray([u,28.75,side*11.4],[0,.31,side],m),'the sheet covers the wall head')
    }
    assert.ok(clear/total>.85,`${name}: only ${clear} of ${total} open`)
  })
  assert.ok(C.rim+C.slope*2.2>P.parapet+.9)
})
test('the near membrane drains from measured crests to the shoulders',()=>{
  for(const [u,v,y] of [[1,-18,28.47],[1,21,28.47],[-6,20.7,28.36],[11,17,28.32],[-37,-1,28.42],[-36,24,28.1],[42,-6,28.26],[15,-6.6,28.15],[-20,-13,28.08]]){
    close(membrane(u,v),y,.09,'measured level at '+[u,v])
    close(down(u,v,near),membrane(u,v),.06,'roof at '+[u,v])
    close(down(u,v,far),S.roof,.001,'distant roof at '+[u,v])
  }
})
test('the plant room is a ring around an open well',()=>{
  both((m,name)=>{
    for(const [u,v] of [[-30,3],[-24,4],[-23,-5.6]])close(down(u,v,m),32.44,.03,name+' upper deck')
    close(down(well.west+.25,well.south-.3,m),well.floor,.02,name+' well floor')
    close(down(-24.9,well.south-.25,m),well.floor,.02,name+' well floor')
    // The four inner faces are visible from inside the well.
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const hit=ray([-24.9,31.9,-.4],[a,0,b],m),d=new Vector3(G.c*a-G.s*b,0,G.s*a+G.c*b)
      assert.ok(hit.face.normal.dot(d)<0,name+' well face '+[a,b])
    }
    for(const [u,v,a,b,at] of [[-10,-1.2,-1,0,room.east],[-26,20,0,-1,room.south],[-26,-11.5,0,1,-room.north]]){
      const hit=ray([u,31,v],[a,0,b],m),start=Math.abs(a?u:v)
      close(start+(a?1:-1)*hit.distance,Math.abs(at),.05,name+' plant room wall')
    }
  })
})
test('ducts and fan sections stand at their scanned positions and levels',()=>{
  // Medians of the returns inside each piece.
  const levels=[[1.3,-24.1,30.41],[13.5,-17.8,30.35],[21.6,-11.2,30.05],[10.9,-17.1,30.36],[23,-9.1,30.45],[26.6,-10,30.49],
    [-3.6,-20.7,30.36],[-20.6,9.5,30.18],[-7,14.9,30.42],[-23.4,11.5,30.28],[-15.1,14,30.33],[20,5.3,30.34],[21.6,11.1,29.96],
    [23.3,-2.5,30.4],[23.4,1,29.98],[24.7,8.9,30.42],[26.6,10,30.48],[-40,-37,30.27],[-40,37,30.31],[-38.2,39,30.7],[-35.7,-38.9,30.02],
    [-45,-36.9,30.44],[-45,36.9,30.44]]
  both((m,name)=>{
    for(const [u,v,y] of levels)close(down(u,v,m),y,.1,`${name} plant at ${[u,v]}`)
    // Bare roof lies between the pieces.
    for(const [u,v] of [[2,-17],[-17.5,-3],[3,23.5],[31,8],[31,-7],[-36,30]])assert.ok(down(u,v,m)<28.6,`${name} clear roof ${[u,v]}`)
  })
})
test('condensers stand on raised decks beside the plant room',()=>{
  both((m,name)=>{
    for(const v of [-15.75,-14.17,-12.45,-10.8])close(down(-33.92,v,m),31.47,.06,name+' north bank')
    for(const v of [-2.62,-.9,.8,2.58])close(down(-33.02,v,m),31.49,.06,name+' south bank')
    close(down(-36,-13.4,m),29.31,.03,name+' steel deck')
  })
})
test('the court stays open to the sky',()=>{
  both(m=>{
    for(const [u,v] of [[0,0],[-9,0],[7,4],[2,-9]])assert.equal(down(u,v,m),undefined)
  })
})
