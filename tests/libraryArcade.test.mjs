import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [p,t,{library},{plazaFrame,libraryStairs},{galleryGuard},{Inscriptions},m,{Campus}]=await modules(
  'world/libraryPlan','world/terraces','world/libraries','world/libraryStairs','world/libraryArcade',
  'world/craft','world/mesh','world/campus')
const world=createCampus(Campus)
const {studyHall,langson,lowerEntry,libraryPlace,libraryEntries,entryRail,galleryY}=p
const material=new MeshBasicMaterial()
const close=(a,b,e=.003)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
const place=(q,x,z)=>t.via(...libraryPlace(q,x,z))
const models=[studyHall,langson].map(q=>{
  const big=q===langson
  const n=new m.Batch(),f=new m.Batch(),g=new m.Batch()
  library(n,big,new Inscriptions(),g)
  library(f,big)
  const s=plazaFrame(n).turn(q.u,q.v,q.angle)
  return {q,big,s,n,near:n.mesh(material),far:f.mesh(material),film:g.mesh(material)}
})

// Shoot in a wall's own coordinate system. The first surface encountered
// includes any protruding pier, hardware or sign in front of the pane.
function ray(mesh,s,x,y,z,du=0,dv=-1){
  const {c,s:sin}=s.grid
  const a=new Vector3(...s.at(x,y,z))
  const d=new Vector3(du*c-dv*sin,0,du*sin+dv*c)
  const hit=new Raycaster(a,d,0,9).intersectObject(mesh,false)[0]
  return hit?.distance??Infinity
}

test('each projecting hood keeps a broad flat soffit and two fluted jambs',()=>{
  for(const {q,big,s,near,far} of models){
    const wall=s.turn(0,0,big?Math.PI:0)
    const v=q.d/2,crown=q.soffit-(big?.401:0),x=q.pitch*6
    for(const mesh of [near,far]){
      const depth=(dx,dy)=>2-ray(mesh,wall,x+dx,crown-dy,v+2)
      // The long bend is in section. Applying its radius across the
      // opening would also close the outer quarters of the transom.
      for(const dx of [.25,q.pitch-.25])assert.ok(depth(dx,.2)<-.31)
      assert.ok(depth(.08,.2)>(big?.36:.09))
      assert.ok(depth(.08,.2)>depth(.08,1.57)+.12)
    }
    const stem=dx=>ray(near,wall,x+dx,7.883,v+2)
    close(stem(0)-stem(.077),.044)
    close(stem(0)-stem(-.077),.044)
  }
})

test('the cast guard webs flare outside the panel while leaving the rail slot open',()=>{
  for(const q of [studyHall,langson]){
    const n=new m.Batch(),s=plazaFrame(n),d=q.pitch
    galleryGuard(s,-2*d,2*d,0,galleryY,d,true)
    const guard=n.mesh(material)
    const out=(x,y)=>1-ray(guard,s,x,galleryY+y,1)
    close(out(.5*d,.2),0)
    assert.ok(out(.5*d,.42)>.04)
    close(out(.5*d+.12,.42),0)
    assert.ok(out(.5*d+.12,.885)>.045)
    assert.equal(out(0,.78),-Infinity)
    assert.ok(out(0,.99)>.049)
  }
})

test('both Langson nameplates and the service corner number are attached below the webs',()=>{
  const {surface,pos}=models[1].n
  const groups=[[2,-27.8,2.94],[3,4.45,3.14],[3,-22.856,.359]]
  const bounds=groups.map(()=>[])
  for(let i=0;i<surface.length;i++){
    if(![m.BRONZE,m.BURNISHED].includes(surface[i]))continue
    const [x,h,z]=pos.subarray(3*i,3*i+3)
    const [u,v]=p.libraryLocal(langson,...t.toAxis(t.gateway,x,z))
    for(const [j,[side,centre,width]] of groups.entries()){
      const offset=side===2?-u:-v
      const depth=side===2?-v-langson.bd/2:u-langson.bw/2
      if(Math.abs(offset-centre)>width*.5+.007||Math.abs(depth)>.06)continue
      assert.ok(h>5.86&&h<6.14)
      bounds[j].push([offset,depth])
    }
  }
  for(const [j,pts] of bounds.entries()){
    assert.ok(pts.length>(j===2?130:950))
    const xs=pts.map(p=>p[0]),ds=pts.map(p=>p[1])
    close(Math.max(...xs)-Math.min(...xs),groups[j][2],.021)
    close(Math.min(...ds),-.043)
    close(Math.max(...ds),-.01)
  }
})

test('the lower study entrance is accessible under a solid line of upper windows',()=>{
  const {near,s,film}=models[0]
  const {x,z,y}=lowerEntry
  const radius=.239
  for(const dx of [-.583,.583]){
    for(const f of [1,-1]){
      let previous=y
      for(let j=0;j<=40;j++){
        const v=z+.43+4*(f>0?j:40-j)/40,pt=place(studyHall,x+dx,v)
        const h=world.deck(...pt,previous)
        assert.ok(Math.abs(h-previous)<.154)
        assert.ok(world.free(...pt,radius)&&!world.blockedAt(...pt,h,radius))
        previous=h
      }
    }
    const upper=place(studyHall,x+dx,studyHall.d/2-.31)
    close(world.deck(...upper,galleryY),galleryY)
    assert.ok(world.blockedAt(...upper,galleryY,radius))
    assert.ok(!world.blockedAt(...upper,y,radius))
    assert.ok(!world.free(...place(studyHall,x+dx,z+.135),radius))
    close(ray(film,s,x+dx,y+1.774,z+2),2)
  }
  for(const dx of [-.136,.136])close(ray(near,s,x+dx,y+1.093,z+2),1.76,.005)
})

test('the east stack window drops below the ribbon sill only in the cut between supports',()=>{
  const {s,film}=models[1],wall=s.turn(0,0,1.5*Math.PI)
  const glass=(x,y)=>ray(film,wall,x*langson.pitch,y,langson.w/2+1)
  close(glass(-7.5,3.2),2.418)
  close(glass(-7.5,4.3),2.418)
  assert.equal(glass(-10.5,3.2),Infinity)
  assert.equal(glass(-4.5,3.2),Infinity)
})

test('each stair post reaches its tread and handrail with clear lanes on both sides',()=>{
  for(const e of libraryEntries){
    const g=new m.Batch(),frame=plazaFrame(g)
    libraryStairs(frame,e,true)
    const mesh=g.mesh(material),s=frame.turn(e.u,0,e.sign>0?0:Math.PI)
    const [a,b,y,h,n,half]=t.approachGrade(e),run=(b-a)/n
    for(const side of [-1,1]){
      const rail=side*entryRail(e)
      for(let j=0;j<4;j++){
        const step=Math.round((n-1)*j/3),v=a+(step+.34)*run
        const tread=y+(step+1)*(h-y)/n,level=y+(h-y)*(v-a+.133)/(b-a-.077)
        for(const k of [tread+.05,level+.34,level+.875,level+.91]){
          const hit=ray(mesh,s,rail-side*.21,k,v,side,0)
          assert.ok(hit>.17&&hit<.195,[e.u,v,k,hit].join())
        }
        const pt=t.via(e.u+rail,v*e.sign)
        assert.ok(world.blockedAt(...pt,tread,.24))
        assert.ok(!p.libraryBarrier(e.u+rail,v*e.sign,2.06,.32))
      }
      // Only the two cart tracks pass beneath the upper part of the
      // flights. The plaza retaining wall closes the lower end.
      if(e.sign>0)for(const v of [16.795,17.318]){
        const pt=t.via(e.u+rail,v)
        const h=world.deck(...pt,2)
        assert.ok(h<2.4&&!world.blockedAt(...pt,h,.32))
      }
      for(const f of [1,-1])for(const dx of [.63,1.143,half-.65]){
        let previous=f>0?y:h
        for(let j=0;j<n;j++){
          const z=a+run*(f>0?j+.5:n-j-.5)
          const pt=t.via(e.u+side*dx,z*e.sign)
          const k=world.deck(...pt,previous)
          close(k,y+(h-y)*(f>0?j+1:n-j)/n)
          assert.ok(world.free(...pt,.24)&&!world.blockedAt(...pt,k,.24))
          previous=k
        }
      }
    }
  }
})

test('the two ends of the upper Langson passage bridge to both wings at roof level',()=>{
  const {s,near,far}=models[1]
  for(const mesh of [near,far])for(const k of [-1,1])for(const x of [-2.142,2.142]){
    const origin=new Vector3(...s.at(x,25,k*17.804))
    const hit=new Raycaster(origin,new Vector3(0,-1,0)).intersectObject(mesh,false)[0]
    close(hit.point.y,20.931)
  }
})

test('the four Langson corners carry both adjoining arcades into the upper ribs',()=>{
  const {s,near,far}=models[1]
  for(const side of [0,1,2,3]){
    const wall=s.turn(0,0,side*Math.PI/2)
    const along=(side%2?langson.d:langson.w)/2,depth=(side%2?langson.w:langson.d)/2
    for(const k of [-1,1])for(const mesh of [near,far]){
      const offset=y=>2-ray(mesh,wall,k*(along-.204),y,depth+2)
      close(offset(7.35),.005)
      assert.ok(offset(8.49)>.525&&offset(8.49)<1.017)
      close(offset(8.91),1.189)
      assert.ok(offset(9.41)>.22&&offset(9.41)<.76)
      close(offset(10.254),.003)
    }
  }
})
