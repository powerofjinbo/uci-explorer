import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules,createCampus} from './load.mjs'

const [sites,{beall},p,m,{Inscriptions},{Campus,inside},{galleryDeck}]=await modules(
  'world/surveySites','world/beall','world/beallPlan','world/mesh','world/craft',
  'world/campus','world/beallGallery')
const {beallGrid:grid,plan,metric}=sites
const text=new Inscriptions()
function build(labels){
  const g=new m.Batch()
  beall(g,labels)
  const model=g.mesh(new MeshBasicMaterial())
  const at=([u,y,v])=>{
    const [x,z]=plan(grid,u,v)
    return new Vector3(x,y,z)
  }
  const cast=(a,b)=>{
    const origin=at(a)
    const hit=new Raycaster(origin,at(b).sub(origin).normalize()).intersectObject(model,false)[0]
    assert.ok(hit,'open at '+a+' towards '+b)
    const {x,y,z}=hit.point,[u,v]=metric(grid,x,z)
    return {u,v,y,finish:model.geometry.getAttribute('finish').getX(hit.face.a)}
  }
  return {model,cast,down:(x,z)=>cast([x,20,z],[x,0,z])}
}
const near=build(text),far=build()
function close(x,y,eps=.007){assert.ok(Math.abs(x-y)<eps,x+' vs '+y)}

test('712 registers one continuous ground envelope, keeping the three public doorways clear',()=>{
  const world=createCampus(Campus),b=world.byNumber.get('712')
  assert.equal(b.id,157979899)
  assert.deepEqual(b.p,sites.outlineAt(grid,p.beallOutline))
  assert.equal(b.levels,1)
  close(b.base+b.h,p.red.h)
  assert.deepEqual(sites.surveys[712].groundWalls,[p.beallOutline])
  for(const [u,v] of [[-24,-3],[-6,2],[6.7,7],[19,5],[20,-5.98]]){
    const pt=plan(grid,u,v)
    assert.ok(inside(...pt,b.p))
    for(const name of ['711','722','726'])assert.equal(inside(...pt,world.byNumber.get(name).p),false)
  }
  for(const [u,v] of [[27.4,1.14],[-18.5,8.262],[-29.422,-2.81],[-23,4.66],[2,9.67]])
    assert.equal(inside(...plan(grid,u,v),b.p),false)
})

test('the eaves, upturned gallery rim, roof returns and separate membranes persist at distance',()=>{
  for(const {down} of [near,far]){
    for(const [x,z] of [[22.451,-1.844],[23.73,8.413],[11.41,6.402]])
      close(down(x,z).y,p.redDeck(z),.012)
    close(down(26.572,4.243).y,p.red.h)
    close(down(-28.772,-5.008).y,p.cafe.h)
    close(down(16.254,3.414).y,8.253,.019)
    close(down(13.103,5.742).y,8.038)
    close(down(14.931,9.353).y,7.888,.019)
    close(down(-23.884,-3.548).y,5.35,.017)
    close(down(-18.56,-.482).y,p.cafeDeck(-.482))
    close(down(6.572,5.681).y,p.linkDeck(5.681))
    close(down(24.614,-4.142).y,p.rearDeck(-4.142))
    close(down(-6.185,8.645).y,6.234,.039)
    close(down(-5.683,9.935).y,5.319,.068)
    for(const [x,z] of [[-5.83,1.698],[-12.45,3.54],[.054,6.355]])
      close(down(x,z).y,galleryDeck(x,z),.055)
  }
})

test('the Beall doors, gallery glass and café frames sit inside separate reveals with finished sills',()=>{
  for(const {cast} of [near,far]){
    const east=cast([29,.433,.818],[26,.433,.818])
    close(east.u,p.red.e-.082)
    assert.equal(east.finish,m.ALUMINUM)
    const west=cast([-21,.912,7.356],[-16,.912,7.356])
    close(west.u,p.gallery.w+.118)
    assert.equal(west.finish,m.DISPLAY_GLASS)
    const cafe=cast([-30,.719,-1.388],[-28,.719,-1.388])
    close(cafe.u,p.cafe.w+.134)
    assert.equal(cafe.finish,m.DISPLAY_GLASS)
    for(const [u,v,height] of [[26.621,1.237,p.red.floor],[-16.772,7.36,p.gallery.floor],
      [-28.871,-1.388,p.cafe.floor],[-25.516,2.1,p.cafe.floor]]){
      const sill=cast([u,height+.322,v],[u,height-.14,v])
      close(sill.y,height)
      assert.equal(sill.finish,m.ALUMINUM)
    }
  }
})

test('canopies shade the entrance platforms and the four fabric panels follow the oblique patio',()=>{
  for(const {down,cast} of [near,far]){
    close(down(28.024,1.414).y,2.834,.009)
    close(down(-19.476,7.723).y,2.797,.009)
    close(down(-29.554,-4.661).y,2.852)
    for(const x of [-26.839,-24.343,-21.829,-19.401]){
      const lower=cast([x,1.2,4.223],[x,3.2,4.223])
      assert.equal(lower.finish,m.SAIL)
      close(lower.y,down(x,4.223).y,.012)
    }
  }
})

test('the large names use cast geometry and each blade sign has a readable face on both sides',()=>{
  const labels=text.items.map(t=>t.text)
  for(const title of ['BEALL','UNIVERSITY ART GALLERY'])
    assert.equal(labels.filter(t=>t===title).length,2)
  const a=near.model.geometry.attributes
  for(const id of [m.BURNISHED,m.BRONZE,m.SANDED,m.DISPLAY_GLASS,m.LIGHT])
    assert.ok(a.finish.array.includes(id))
  for(const {model} of [near,far]){
    const {normal:n,position:p}=model.geometry.attributes
    assert.ok(p.array.every(Number.isFinite))
    for(let i=0;i<n.count;i++)close(Math.hypot(n.getX(i),n.getY(i),n.getZ(i)),1,.01)
  }
})
