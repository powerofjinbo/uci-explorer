import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},main,hall,roof,letters,links]=await modules(
  'world/surveySites','world/mesh','world/craft','world/athletics','world/athleticsPlan',
  'world/athleticsRoof','world/athleticsLetters','world/athleticsLinks')
const {athleticsGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
main.athletics(solid,new Inscriptions(),film)
main.athletics(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
function close(a,b,tolerance=.006,where=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+where)
}
function ray(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
function down(u,v,top=14,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('every coordinate and normal is finite, and the distant mesh stays small',()=>{
  for(const b of [solid,film,distant]){
    assert.ok([...b.pos,...b.normals,...b.uv,...b.col].every(Number.isFinite))
    assert.ok(b.size>0)
  }
  assert.ok(distant.idx.length<solid.idx.length/4)
  assert.ok(distant.idx.length/3<6000&&solid.idx.length/3<40000)
})
test('five roof levels and both parapet lines match in the near and distant meshes',()=>{
  for(const m of [near,far]){
    close(down(-20,2,14,m),roof.wingRoof(-20,2),.012)
    close(down(12,-14,14,m),roof.blockRoof(12,-14),.012)
    close(down(7,8,14,m),roof.barRoof(7,8),.012)
    close(down(22.4,8,14,m),roof.towerRoof(22.4,8),.012)
    close(down(25.4,8,14,m),roof.lodgeRoof(25.4,8),.012)
    // Copings: wing, block, bar, tower and lodge.
    for(const [u,v,y] of [[-20,6.03,hall.wing.top],[12,-17.15,hall.block.top],[7,10.45,hall.bar.top],
      [22.4,10.45,hall.tower.top],[25.4,10.45,hall.lodge.top]])close(down(u,v,14,m),y,.004)
    close(down(8.45,0,14,m),hall.rise.top,.01)
  }
})
test('the north parapet climbs from mid length to the glazed court',()=>{
  for(const m of [near,far]){
    close(down(-18,-4.55,14,m),hall.wing.top)
    for(const u of [-6,-1,4])close(down(u,-4.55,14,m),hall.wingTop(u),.01)
    assert.ok(hall.wingTop(4)-hall.wingTop(-12)>.6)
  }
})
test('walls stand on their fitted planes, with a dark slot between bar and tower',()=>{
  for(const m of [near,far]){
    close(20-ray(3,20,2.8,[0,0,-1],m).distance,hall.bar.d,.004)
    close(20-ray(25.8,20,1,[0,0,-1],m).distance,hall.lodge.d,.004)
    close(20-ray(-15.5,20,2.8,[0,0,-1],m).distance,hall.wing.d,.004)
    close(20-ray((hall.bar.b+hall.tower.a)/2,20,1,[0,0,-1],m).distance,hall.bar.d-.28,.004)
    close(ray(-40,-3.6,2.8,[1,0,0],m).distance-40,hall.wing.a,.004)
    close(ray(17,-30,2.9,[0,0,1],m).distance-30,hall.block.v,.004)
  }
  for(const [u,v,y] of [[3,20,2.8],[25.8,20,1]])assert.equal(finish(ray(u,v,y,[0,0,-1])),mesh.PLINTH_BLOCK)
  assert.equal(finish(ray(-15.5,20,2.8,[0,0,-1])),mesh.SANDED)
})
test('ten foot window bays are recessed on both storeys and both long elevations',()=>{
  const {pane,southBays,northBays}=hall
  for(const m of [near,far])for(const y of [pane.low+.7,pane.high+.7]){
    for(const u of southBays){
      const hit=ray(u+.17,14,y,[0,0,-1],m)
      assert.equal(finish(hit),mesh.GLASS)
      close(14-hit.distance,hall.wing.d-.14,.004)
    }
    for(const u of northBays){
      // Start between the wall and the garden stair, which crosses one bay.
      const hit=ray(u+.17,hall.wing.v-.3,y,[0,0,1],m)
      assert.equal(finish(hit),mesh.GLASS)
      close(hit.distance,.3+.14,.004)
    }
  }
  assert.ok(southBays.at(-1)+pane.w/2<hall.bar.a&&northBays.at(-1)+pane.w/2<hall.block.a)
})
test('glazed entrances open into rooms nearby and close in the distant mesh',()=>{
  const cases=[]
  for(const {name,u,v,y,nx,nz} of main.athleticsDoors){
    if(name==='passage')continue
    // Aim through one leaf, above its lower rail and clear of the stiles.
    const side=.52,a=u+nx*1.4+nz*side,b=v+nz*1.4+nx*side
    cases.push(name)
    const pane=ray(a,b,y+1.4,[-nx,0,-nz],glazing),beyond=ray(a,b,y+1.4,[-nx,0,-nz])
    assert.ok(pane&&pane.distance>1.4&&pane.distance<1.65,'no clear leaf at '+name)
    assert.ok(beyond.distance>pane.distance+2.4,'shallow room at '+name+' '+beyond.distance)
    const shut=ray(a,b,y+1.4,[-nx,0,-nz],far)
    assert.equal(finish(shut),mesh.GLASS,name)
    assert.ok(shut.distance<1.7)
  }
  assert.equal(cases.length,5)
})
test('the raised name spans the tower and the lodge in legible letters',()=>{
  const {sign}=hall
  assert.equal(sign.text,'INTERCOLLEGIATE ATHLETICS BUILDING')
  assert.ok(letters.hasGlyphs(sign.text)&&!letters.hasGlyphs('QUIZ'))
  assert.ok(sign.a>hall.tower.a&&sign.a<hall.tower.b&&sign.b>hall.lodge.a&&sign.b<hall.lodge.b)
  // Sample across the cap height and count separate raised strokes.
  // A third of the way up, one stem each for I T E C L S, two for R O G A H
  // U D B and three for N. An A may merge with its bar, and G has a gap.
  const stems=[...sign.text.replaceAll(' ','')].reduce((n,c)=>n+('ITECLS'.includes(c)?1:c==='N'?3:2),0)
  let strokes=0,inside=false
  for(let u=sign.a;u<=sign.b;u+=.006){
    const d=14-ray(u,14,sign.y+sign.h*.36,[0,0,-1]).distance-hall.bar.d
    const raised=d>.02
    if(raised&&!inside)strokes++
    inside=raised
    assert.ok(d<.06&&d>-.004)
  }
  assert.ok(strokes>=stems-4&&strokes<=stems+2,strokes+' strokes for '+stems+' stems')
})
test('the bridge clears the lower walk and carries guards at every open edge',()=>{
  const {span,walk,upper}=hall
  for(const m of [near,far])for(const u of [28,31,34])close(down(u,4.7,1,m),upper)
  for(const u of [28,30.5]){
    const under=ray(u,4.7,-3.4,[0,1,0])
    assert.ok(under.point.y+3.6>3.1,'headroom '+(under.point.y+3.6))
  }
  const rail=(u,v,d)=>ray(u,v,upper+links.guardTop-.024,d)
  assert.ok(rail(30,4.7,[0,0,1]).distance<span.d-4.7+.05)
  assert.ok(rail(30,4.7,[0,0,-1]).distance<4.7-span.v+.05)
  assert.ok(rail(34.6,4.4,[1,0,0]).distance<1.05)
  assert.ok(ray(14,1.3,.07+links.guardTop-.024,[1,0,0]).distance<1.8)
  // The opening above the hill flight has no rail across it.
  const [u,v]=hall.entryPoint(1.05,-1)
  const gap=ray(u,v,upper+.9,[-Math.sin(hall.entryTurn),0,Math.cos(hall.entryTurn)])
  assert.ok(!gap||gap.distance>2)
  close(walk.y,upper)
})
test('every flight lands on its measured level',()=>{
  close(links.stairFeet.hill,-2.7,.01)
  close(links.stairFeet.west,hall.westLanding.y,.01)
  close(links.stairFeet.north,-4.16,.01)
  close(hall.footOf(hall.westSteps),-2.26,.01)
  const {hillStair:f}=hall
  for(let i=1;i<f.n;i++){
    const [u,v]=hall.entryPoint(1.05,f.from+(i-.42)*f.tread)
    close(down(u,v,f.y-(i-.42)*f.rise+.6),f.y-i*f.rise,.004,'tread '+i)
    close(down(u,v,f.y-(i-.42)*f.rise+.6,far),f.y-i*f.rise,.004,'far tread '+i)
  }
  for(const f of [hall.hillStair,hall.westStair,hall.northUpper,hall.northLower]){
    assert.ok(f.rise>.165&&f.rise<.18&&f.tread>.27)
  }
})
test('two standing seam canopies slope along both axes and clear the walks',()=>{
  const {shade,shadeY,porch,porchY}=hall
  for(const m of [near,far]){
    for(const [u,v] of [[12,4],[17,5],[23,4.2]]){
      const hit=ray(u,v,9,[0,-1,0],m)
      close(hit.point.y,shadeY(u,v),.01)
      assert.equal(finish(hit),mesh.STANDING_SEAM)
    }
    for(const [u,v] of [[21.5,-13],[24.3,-8]])close(down(u,v,9,m),porchY(u,v),.01)
  }
  assert.ok(shadeY(shade.a,shade.v)-hall.upper>2.7)
  for(const [u,v] of porch)assert.ok(porchY(u,v)-hall.lower>2.7)
})
test('plant rests on the roof inside the parapets',()=>{
  const {wing,block}=hall
  assert.equal(roof.units.length,13)
  for(const p of roof.units){
    const q=p.u<block.a||p.v>wing.v?wing:block
    assert.ok(p.u-p.w/2>q.a+.33&&p.u+p.w/2<q.b-.33&&p.v-p.d/2>q.v+.33&&p.v+p.d/2<q.d-.33)
    for(const m of [near,far])close(down(p.u+p.w*.4,p.v-(p.fan??0)*p.d*.35,14,m),p.top,.05)
  }
})
test('registration uses the two storeys measured below the bridge',()=>{
  const survey=sites.surveys['625']
  assert.equal(survey.axis,grid)
  assert.equal(survey.levels,2)
  assert.equal(survey.base,hall.lower)
  assert.equal(survey.top,hall.tower.top)
  close(hall.upper-hall.lower,4.26,.03)
  assert.deepEqual(survey.outline,hall.athleticsOutline)
  assert.deepEqual(survey.groundWalls,[hall.athleticsOutline])
  const area=hall.athleticsOutline.reduce((s,[x,z],i,p)=>{
    const [a,b]=p[(i+1)%p.length]
    return s+x*b-z*a
  },0)/2
  // The outline is the union of the wing, the block and the masonry bar.
  const {wing:w,block:k,bar:r,lodge:l}=hall
  const parts=(w.b-w.a)*(w.d-w.v)+(k.b-k.a)*(w.v-k.v)+(k.b-w.b)*(k.d-w.v)+
    (l.b-r.a)*(r.d-r.v)-(w.b-r.a)*(w.d-r.v)
  close(Math.abs(area),parts,.01)
})
