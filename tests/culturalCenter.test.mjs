import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'
import {checkPaving} from './paving.mjs'

const [mesh,{Campus},sites,{culturalCenter},c,porch]=await modules(
  'world/mesh','world/campus','world/surveySites','world/culturalCenter',
  'world/culturalPlan','world/culturalSite')
const campus=createCampus(Campus)
const {plan,metric,cultureGrid:C}=sites
const {porchGrid:P,eastPad,eastPadLevel,eastPadY,patioY}=porch
const {mainGlass,sideGlass,entranceFace,exitFace,entryFloor,portalNear,portalFar,frontFin,backFin}=c
const near=new mesh.Batch(),far=new mesh.Batch(),film=new mesh.Batch(),names=[]
culturalCenter(near,{put(at,angle,text){names.push([at,angle,text])}},film)
culturalCenter(far)
const material=new MeshBasicMaterial({side:FrontSide})
const main=near.mesh(material),distant=far.mesh(material),panes=film.mesh(material)
function close(a,b,eps=.003) {
  assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
}
function xyz([u,y,v],grid){
  const [x,z]=plan(grid,u,v)
  return new Vector3(x,y,z)
}
function hit(a,b,model=main,grid=P){
  const p=xyz(a,grid),q=xyz(b,grid)
  return new Raycaster(p,q.clone().sub(p).normalize(),0,p.distanceTo(q)).intersectObject(model,false)[0]
}
const finish=h=>h.object.geometry.attributes.finish.getX(h.face.a)
const top=(grid,x,z,model=main)=>hit([x,19,z],[x,-1,z],model,grid)?.point.y

test('Ring Room has four full height leaves and two overlights beneath each canopy',()=>{
  for(const [u,dir,a,b] of [[entranceFace,1,...mainGlass],[exitFace,-1,-5.233,-1.531]]){
    for(let i=0;i<4;i++){
      const v=a+(i+.5)*(b-a)/4
      for(const y of [3.46,4.671]){
        const glass=hit([u-.7*dir,y,v],[u+.8*dir,y,v],panes)
        assert.ok(glass)
        close(glass.distance,y<4.306?.825:.821)
        assert.equal(finish(glass),mesh.GLASS)
      }
    }
    const rail=hit([u-.7*dir,4.306,a+.351],[u+.2*dir,4.306,a+.351])
    assert.equal(finish(rail),mesh.ALUMINUM)
    assert.equal(hit([u-.5*dir,3.423,a+.418],[u+.18*dir,3.423,a+.418]),undefined)
  }
  assert.equal(film.idx.length/3,36)
})

test('entry fin openings shelter the blue stanchions and leave an open upper slot',()=>{
  for(const v of [frontFin,backFin]){
    for(const model of [main,distant]){
      const tip=hit([-.826,4.923,v],[.388,4.923,v],model)
      close(tip.distance,.826+c.finNose-c.finWidth/2,.011)
      close(top(P,.397,v,model),7.698)
      assert.equal(hit([1.74,5.16,v-.612],[1.74,5.16,v+.519],model),undefined)
      const post=hit([2.211,4.051,v-.561],[2.211,4.051,v+.581],model)
      close(post.distance,.439)
    }
  }
  const plaque=hit([3.24,4.856,-1.866],[3.925,4.856,-1.866])
  assert.equal(finish(plaque),mesh.ALUMINUM)
})

test('shorter glazed entrance has a low bronze inscription and side lights',()=>{
  const [a,b]=sideGlass
  const frame=entranceFace-.024
  for(let k=0;k<4;k++){
    const v=a+(k+.5)*(b-a)/4
    close(hit([frame-.24,4.78,v],[frame+.42,4.78,v],panes).distance,.361)
  }
  const p=main.geometry.attributes.position,mat=main.geometry.attributes.finish
  let n=0
  for(let i=0;i<p.count;i++){
    if(mat.getX(i)!==mesh.BRONZE)continue
    const [u,v]=metric(P,p.getX(i),p.getZ(i))
    if(u>3.862&&u<3.941&&v>a&&v<b&&p.getY(i)>5.13&&p.getY(i)<5.38)n++
  }
  assert.ok(n>1000,'missing dimensional doorway sign')
  assert.ok(names.some(t=>t[2]==='CROSS-CULTURAL CENTER'))
  assert.ok(names.some(t=>t[2]==='FREE'))
})

test('open canopy sections, downlights and opposing terrace landing follow the measured profile',()=>{
  const z=.75*portalNear+.25*portalFar
  for(const u of [.473+.299*(3.798-.473),.473+.833*(3.798-.473)]){
    const light=hit([u,4.081,z],[u,6.102,z])
    assert.equal(finish(light),mesh.LIGHT)
    close(light.point.y,5.703)
  }
  for(const model of [main,distant]){
    assert.ok(top(P,18.907,-5.93,model)<6.107)
    assert.ok(top(P,19.663,-2.61,model)<6.107)
    assert.ok(top(P,17.781,-4.02,model)>6.34)
    close(top(P,.473,-3.417,model),5.9985)
    assert.equal(hit([.889,4.994,-3.224],[.889,6.339,-3.224],model),undefined)
  }
})

test('both seat returns curve around four picnic settings and preserve the central approach',()=>{
  for(const [u,v] of [[-.926,-6.107],[-.714,-2.407],[1.613,-6.44],[1.529,-2.611]]){
    const m=hit([u,3.51,v],[u,2.164,v])
    close(m.point.y,patioY(u)+.722)
    assert.equal(finish(m),mesh.PERFORATED_STEEL)
  }
  for(const model of [main,distant]){
    for(const [x,z] of [[-3.268,-6.13],[-3.186,-1.952],[-2.744,-.819],[-2.728,-7.273]]){
      close(hit([x,3.67,z],[x,2.11,z],model).point.y,2.546)
    }
    for(const v of [-4.302,-4.012,-3.74]){
      for(const y of [2.47,2.839,3.68])
        assert.equal(hit([-6.67,y,v],[3.422,y,v],model),undefined)
    }
  }
})

test('the east overhang opens onto a continuous walk at the same threshold datum',()=>{
  close(eastPadY(exitFace),entryFloor)
  for(const model of [main,distant]){
    const check=checkPaving(model,(x,z)=>metric(P,x,z),eastPadLevel,[18.29,22.38,-8.24,.24],.048,.004,.0001)
    assert.ok(check.count>11500)
  }
  for(let u=exitFace+.324;u<eastPad.end;u+=.166){
    const [x,z]=plan(P,u,-3.944)
    assert.ok(campus.free(x,z,.276),'unexpected barrier at '+u)
    close(campus.deck(x,z),eastPadY(u))
    assert.ok(campus.surface(x,z)<eastPadY(u)+.006)
  }
  assert.equal(eastPadLevel(exitFace-1,-4),undefined)
})

test('short office blades rise above the roof and project past the wall line',()=>{
  for(const model of [main,distant]){
    for(const u of [15.087,17.434,18.572,26.838])close(top(C,u,c.studioZ,model),6.893,.012)
    for(const u of [30.376,33.518,35.463])close(top(C,u,c.branchZ,model),6.875,.012)
    close(top(C,17.514,c.crossWall,model),10.347,.007)
    close(top(C,17.77,c.highZ,model),6.834,.012)
    close(top(C,24.621,8.917,model),10.934,.012)
  }
})

test('all near, distant and glazing surfaces use finite coordinates and valid indices',()=>{
  for(const batch of [near,far,film]){
    assert.ok(batch.pos.every(Number.isFinite))
    const n=batch.pos.length/3
    assert.ok(batch.idx.every(k=>k>=0&&k<n))
  }
  assert.ok(far.idx.length<near.idx.length*.44)
})
