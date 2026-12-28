import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BufferAttribute,BufferGeometry,DoubleSide,Group,Mesh,MeshBasicMaterial,Raycaster,Sphere,Vector3} from 'three'
import {modules} from './load.mjs'

const [{plan,scienceGrid:G},mesh,{Inscriptions},{Section},{scienceExterior},{scienceAtrium},{scienceRoof},S,P]=await modules(
  'world/surveySites','world/mesh','world/craft','world/construction','world/scienceExterior','world/scienceAtrium',
  'world/scienceRoof','world/sciencePlan','world/scienceLibraryPlan')
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
for(const [batch,detail,panes] of [[solid,true,film],[distant,false]]){
  const s=new Section(batch,G),f=panes&&new Section(panes,G)
  scienceExterior(s,detail,f);scienceAtrium(s,detail,f);scienceRoof(s,detail)
}
assert.ok(Inscriptions)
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
const near=pieces(solid),far=pieces(distant),glazing=pieces(film)
function close(a,b,tolerance,where=''){
  assert.ok(Math.abs(a-b)<tolerance,`${a} differs from ${b} ${where}`)
}
function ray([u,y,v],[a,h,b],model){
  const [x,z]=plan(G,u,v),d=new Vector3(G.c*a-G.s*b,h,G.s*a+G.c*b).normalize()
  const hit=new Raycaster(new Vector3(x,y,z),d).intersectObject(model,true)[0]
  return hit&&{...hit,up:hit.face.normal.y,back:hit.face.normal.dot(d)>1e-6}
}
// Distance from the centre of the court along an angle from east to south.
const out=(t,y,model)=>ray([0,y,0],[Math.cos(t),0,Math.sin(t)],model)?.distance??Infinity
const both=draw=>{for(const [m,name] of [[near,'near'],[far,'far']])draw(m,name)}
const degrees=Math.PI/180

test('the round stone wall rises to a parapet with a gutter behind it',()=>{
  both((m,name)=>{
    for(const t of [85,95,-85,-95,140,-140].map(d=>d*degrees)){
      close(out(t,6.8,m),S.inner,.03,name+' stone')
      const top=ray([14.6*Math.cos(t),12,14.6*Math.sin(t)],[0,-1,0],m)
      close(top.point.y,P.stoneTop,.01,name+' parapet')
    }
  })
  const t=88*degrees
  close(ray([14.9*Math.cos(t),12,14.9*Math.sin(t)],[0,-1,0],near).point.y,P.gutter.y,.12,'gutter')
})
test('both library entrances stand at plus and minus 120 degrees behind the columns',()=>{
  for(const side of [1,-1])for(const shift of [4.5,-4.5]){
    const t=(side*120+shift)*degrees
    const glass=out(t,6,glazing),block=out(t,6,far)
    assert.ok(glass>S.inner+.9&&glass<S.inner+1.9,'doors set back '+glass)
    assert.ok(block>S.inner+.9&&block<S.inner+1.9,'distant doors set back '+block)
    both((m,name)=>close(out(side*90*degrees,6,m),S.inner,.03,name+' no door on the cross axis'))
  }
  both(m=>{
    for(const a of S.angles)close(out(a,10,m),S.chord-.56,.02,'round column')
  })
})
test('six square windows light the east half and none the west half',()=>{
  for(const side of [1,-1]){
    for(const t of P.court.ports){
      assert.ok(out(side*t,5.6,near)>S.inner+.3,'window at '+t)
      assert.ok(out(side*t,5.6,far)>S.inner+.3,'distant window at '+t)
      both(m=>close(out(side*(t+.09),5.6,m),S.inner,.03,'stone between windows'))
    }
    both(m=>{
      for(let d=132;d<150;d+=3)close(out(side*d*degrees,5.6,m),S.inner,.03,'west wall '+d)
    })
  }
})
test('wide porches with round columns open on both passages',()=>{
  const {post:[pv,px],east,west}=P.court
  both((m,name)=>{
    for(const side of [1,-1]){
      close(ray([8,5.6,side*5.5],[1,0,0],m).distance+8,east,.03,name+' east porch wall')
      close(-ray([-8,5.6,side*5.5],[-1,0,0],m).distance-8,west,.03,name+' west porch wall')
      for(const end of [1,-1]){
        close(ray([end*8,6,side*px],[end,0,0],m).distance,pv-.335-8,.03,name+' porch column')
        const floor=ray([end*16.6,6.5,side*5.4],[0,-1,0],m)
        assert.ok(floor.up>.99,name+' porch floor faces up')
        close(floor.point.y,end>0?3.79:4.42,.01,name+' porch floor')
        const head=ray([end*16.6,6,side*5.4],[0,1,0],m)
        close(head.point.y,P.headLine,.05,name+' porch ceiling')
        assert.ok(head.up<-.9)
      }
      // The public way keeps its own width between the porch walls.
      close(ray([19,5.5,0],[0,0,side],m).distance,3.302,.02,name+' east passage')
      close(ray([-24,5.5,0],[0,0,side],m).distance,3.302,.02,name+' west passage')
    }
  })
})
test('three hanging rooms carry a grid of sixteen by six ceramic panels',()=>{
  both((m,name)=>{
    for(const a of S.angles)for(const shift of [-.33,.37]){
      const t=a+shift,d=ray([0,21.3,0],[Math.cos(t),0,Math.sin(t)],m)
      close(d.distance*Math.cos(shift),S.chord,.02,name+' ceramic plane')
      const soffit=ray([12.4*Math.cos(t*.0+a+.2),12,12.4*Math.sin(a+.2)],[0,1,0],m)
      close(soffit.point.y,15.53,.03,name+' curved soffit')
    }
  })
  const quads=[],uv=solid.uv,surface=solid.surface
  for(let i=0;i<surface.length;i++)if(surface[i]===mesh.CERAMIC)quads.push([uv[2*i],uv[2*i+1]])
  assert.equal(quads.length,12)
  close(Math.max(...quads.map(q=>q[0]))/1.513,16,.001,'columns of panels')
  close(Math.max(...quads.map(q=>q[1]))/1.478,6,.001,'courses of panels')
})
test('seventy-two lights follow one five degree module around the ring',()=>{
  assert.equal(3*(P.panes.wing+P.panes.tall),72)
  for(let i=0;i<72;i++){
    const t=(i*5+2.5)*degrees,a=[...S.angles].map(q=>Math.abs(Math.atan2(Math.sin(t-q),Math.cos(t-q))))
    const column=Math.min(...a)<3.2*degrees
    if(!column)close(out(t,12.9,glazing),S.glassRadius*Math.cos(2.5*degrees),.01,'pane '+i)
    const [x,z]=[13*Math.cos(t),13*Math.sin(t)]
    close(13+ray([x,12.9,z],[Math.cos(t),0,Math.sin(t)],far).distance,S.glassRadius*Math.cos(2.5*degrees),.02,'distant pane '+i)
  }
  // A transom of each course crosses every pane at the measured pitch.
  const rail=y=>{
    const t=47.3*degrees
    return ray([11.5*Math.cos(t),y,11.5*Math.sin(t)],[Math.cos(t),0,Math.sin(t)],near).distance<3.6
  }
  for(let k=-3;k<=-1;k++){
    const y=P.panes.datum+P.panes.row*k
    assert.ok(rail(y),'transom at '+y)
    assert.ok(!rail(y+.6),'clear glass over '+y)
  }
})
test('raised capitals name both libraries over their doors',()=>{
  for(const [a,length,share] of [[120*degrees,1.24,.1],[-120*degrees,4.24,.1]]){
    const hits=[]
    for(let x=-2.6;x<=2.6;x+=.02){
      const t=a+x/S.inner,from=[12.4*Math.cos(t),7.62,12.4*Math.sin(t)]
      const d=12.4+ray(from,[Math.cos(t),0,Math.sin(t)],near).distance
      if(d<S.inner-.02)hits.push(x)
    }
    assert.ok(hits.length*.02/length>share,'strokes '+hits.length)
    close(hits.at(-1)-hits[0],length,.2,'length of the name')
  }
})
test('nothing in the court is inside out',()=>{
  both((m,name)=>{
    const wrong=[]
    let n=0
    for(const [u,v] of [[0,0],[-6,2],[5,-4],[2,7]])for(let a=0;a<40;a++)for(const h of [-.03,.07,.16,.27,.42,.6]){
      const t=a*Math.PI/20+.03,hit=ray([u,5.6,v],[Math.cos(t),h,Math.sin(t)],m)
      if(!hit)continue
      n++
      if(hit.back)wrong.push(hit.point.toArray().map(q=>q.toFixed(1)).join(' '))
    }
    assert.ok(n>800,'rays '+n)
    assert.ok(wrong.length<=3,`${name}: ${wrong.length} of ${n} reversed ${wrong.slice(0,6).join(' | ')}`)
  })
})
