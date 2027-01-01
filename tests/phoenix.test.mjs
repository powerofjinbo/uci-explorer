import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [m,{Section},{phoenixGrid},{phoenix},p]=await modules(
  'world/mesh','world/construction','world/surveySites','world/phoenix','world/phoenixPlan')
const opaque=new m.Batch(),film=new m.Batch(),distant=new m.Batch(),signs=[]
phoenix(opaque,{put:(point,angle,text)=>signs.push({point,angle,text})},film)
phoenix(distant)
const s=new Section(opaque,phoenixGrid)
const material=new MeshBasicMaterial()
const [near,glass,far]=[opaque,film,distant].map(b=>b.mesh(material))
const pos=(u,v,y)=>new Vector3(...s.at(u,y,v))
function ray(mesh,a,b){
  const origin=pos(...a),dir=pos(...b).sub(origin)
  return new Raycaster(origin,dir.clone().normalize(),0,dir.length()).intersectObject(mesh,false)[0]
}
const top=(mesh,x,z)=>ray(mesh,[x,z,16],[x,z,4])?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const close=(actual,expected,eps=.001)=>assert.ok(Math.abs(actual-expected)<eps,
  `${actual} should be within ${eps} of ${expected}`)

test('204 has a raked standing seam roof and three distinct projecting steel tails',()=>{
  for(const mesh of [near,far]){
    for(const [u,v] of [[-13,0],[-10,1.2],[-9,3.6],[-11.6,-8.01]]){
      const panel=ray(mesh,[u,v,16],[u,v,9])
      assert.equal(finish(panel),m.STANDING_SEAM)
      close(panel.point.y,12.60075+.18882*v)
    }
    for(const [u,v,h] of [[-16.666,8.982,14.143],[-10.817,6.444,13.664],[-4.968,5.23,13.434]]){
      close(top(mesh,u,v),h,.003)
      const end=p.beamEnd(u)+.19
      assert.equal(ray(mesh,[u,end,16],[u,end,12.5]),undefined)
    }
    assert.equal(top(mesh,-13,7),undefined)
    close(top(mesh,-19.405,p.beamLine(-19.405)),12.274)
    close(top(mesh,-19.405,p.beamLine(-19.405)-.242),11.657)
  }
})

test('the slotted skylight, square monitor, return blade and plant enclosure have separate levels',()=>{
  for(const mesh of [near,far]){
    close(top(mesh,-1.33,1.905),8.985,.006)
    close(top(mesh,-4.02,10.61),8.981,.004)
    close(top(mesh,7.18,.32),11.01,.003)
    close(top(mesh,2.61,-8.12),10.697)
    close(top(mesh,1.317,-8.766),12.357)
    close(top(mesh,19.81,-1.76),10.479)
    close(top(mesh,-2.403,5.474),12.057,.005)
  }
  close(top(near,-.07,3.2),p.floor)
  close(top(glass,-.07,3.2),9.828)
  close(top(far,-.07,3.2),9.828)
})

test('both pairs of doors are glazed and the north keyhole flares at the head',()=>{
  for(const [u,v,h] of [[p.west,-2.76,5.86],[p.west,-1.688,5.92],[p.west,-6.447,7.66],
    [p.west,-4.37,10.44],[p.lowGlass,3.894,5.847],[p.lowGlass,4.817,5.847],[p.lowGlass,9.975,5.847]]){
    const a=[u-2,v,h],b=[u+1,v,h]
    assert.equal(ray(near,a,b),undefined)
    for(const mesh of [far,glass]){
      const pane=ray(mesh,a,b)
      assert.equal(finish(pane),m.GLASS)
      close(pane.distance,2)
    }
  }
  const north=(mesh,x,y)=>ray(mesh,[x,-12.4,y],[x,-8,y])
  assert.equal(finish(north(near,-11.946,6.6)),m.ALUMINUM)
  assert.equal(north(glass,-11.946,6.6),undefined)
  for(const mesh of [glass,far]){
    assert.equal(finish(north(mesh,-11.43,6.6)),m.GLASS)
    assert.equal(finish(north(mesh,-11.983,8.559)),m.GLASS)
  }
  assert.equal(signs.filter(label=>label.text==='P H O E N I X').length,2)
  for(const title of ['TORTILLA FRESCA','B + F','CHOP N TOP','EINSTEIN BROS. BAGELS'])
    assert.ok(signs.some(label=>label.text===title))
})

test('pendant bowls face the tables and both architectural meshes stay within budget',()=>{
  for(const [u,v,y] of [[-13.475,-2.257,8.166],[-10.814,.376,8.554],[.331,3.918,7.04]]){
    const bulb=ray(near,[u+.086,v+.036,y],[u+.086,v+.036,y+1.23])
    assert.equal(finish(bulb),m.LIGHT)
  }
  for(const [b,limit] of [[opaque,15000],[film,256],[distant,3700]]){
    assert.ok(b.idx.length/3<limit)
    assert.ok(b.pos.every(Number.isFinite))
    const n=b.normals
    for(let i=0;i<n.length;i+=3)close(Math.hypot(n[i],n[i+1],n[i+2]),1)
  }
})
