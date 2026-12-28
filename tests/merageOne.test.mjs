import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{merageOne},p,court,hall,wall,letters]=await modules(
  'world/surveySites','world/mesh','world/craft','world/merageOne','world/merageOnePlan',
  'world/merageOneCourt','world/merageOneHall','world/merageOneWall','world/merageOneLetters')
const {merageOneGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
merageOne(solid,new Inscriptions(),film)
merageOne(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
function close(a,b,tolerance=.006,note=''){
  assert.ok(Math.abs(a-b)<tolerance,note+' '+a+' differs from '+b)
}
function ray(u,v,y,[a,h,b],model=near,reach=Infinity){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d,0,reach).intersectObject(model,false)[0]
}
function down(u,v,top=45,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
// Unit vectors along and out of the diagonal terrace edge.
const along=[Math.cos(p.skew),Math.sin(p.skew)],out=[-Math.sin(p.skew),Math.cos(p.skew)]

test('roof levels follow the scan in the near and distant meshes',()=>{
  for(const m of [near,far]){
    for(const v of [-10.5,-7,-4,0,3])close(down(24,v,45,m),p.barRoof(v),.01)
    close(down(-22.3,18.5,45,m),28.5,.04)
    close(down(-29.4,16,45,m),p.roof,.05)
    close(down(-26,8,45,m),p.plant.west.top,.06)
    close(down(8,-4.4,45,m),p.plant.east.top,.06)
    close(down(44.5,1,45,m),p.eastDeck)
    close(down(-6.5,-9.7,45,m),16.38)
    close(down(2,8,45,m),p.deckLevel)
    close(down(20,p.north+.2,45,m),p.coping,.03)
  }
})
test('the west wing follows two concentric arcs and keeps its cantilevered eave',()=>{
  const [cu,cv]=p.arcCentre
  for(const s of [4,11,17.5,25,33])for(const [m,slack] of [[near,.03],[far,.12]]){
    const a=p.arcAngle(s),d=[Math.cos(a),0,-Math.sin(a)]
    const hit=ray(cu-70*d[0],cv-70*d[2],16.14,d,m)
    close(70-hit.distance,p.arcR,slack,'band at '+s)
    const eave=down(cu-56.4*d[0],cv-56.4*d[2],45,m)
    assert.ok(eave>28.4&&eave<28.63,'eave '+eave)
    const beyond=ray(cu-57.3*d[0],cv-57.3*d[2],45,[0,-1,0],m)
    assert.ok(!beyond||beyond.point.y<20)
  }
  assert.equal(p.arcPiers.length,12)
  assert.ok(ray(...p.onArc(9,56.3),24,[0,1,0]).point.y>28.2)
})
test('windows sit deep behind the precast grid, with a recess beside the wing',()=>{
  const eye=-22
  for(const m of [near,far]){
    const column=ray(7.31,eye,14,[0,0,1],m),pane=ray(8.94,eye,14.3,[0,0,1],m)
    close(eye+column.distance,p.north-wall.wallDepth.column,.01)
    close(eye+pane.distance,p.north-wall.wallDepth.glass,.01)
    assert.equal(finish(pane),mesh.GLASS)
    // The link glass stands four and a half metres behind the bar.
    const link=ray(-6.9,eye,22.8,[0,0,1],m)
    assert.equal(finish(link),mesh.GLASS)
    close(eye+link.distance,p.notchBack+.1,.02)
    assert.ok(ray(-6.9,eye,14.3,[0,0,1],m).distance<11)
  }
})
test('the pergola has pale blades between ribs and solid cover in the distant mesh',()=>{
  let blades=0,gaps=0
  // Six ribs' worth of cover, sampled finer than half a blade.
  for(let u=-25;u<-18.31;u+=.037){
    if(Math.abs(down(u,-9.3)-p.pergola.top)<.05)blades++
    else gaps++
  }
  for(const u of [-28,-22.3,-13])close(down(u,-9.3,45,far),p.pergola.top)
  assert.ok(blades>gaps*.8&&gaps>blades*.25,blades+' blades, '+gaps+' gaps')
  close(down(-20,p.pergola.beamV[0]+.05),p.pergola.beam[1],.17)
  close(down(-20.3,-8.4,28),24.54,.1)
})
test('the diagonal terrace edge and its glass guard follow the second axis',()=>{
  for(const u of [-14.3,-6.1,2.6,11.4]){
    const at=[u+6*out[0],p.deckEdge(u)+6*out[1]],inward=[-out[0],0,-out[1]]
    for(const m of [near,far])close(ray(...at,15.9,inward,m).distance,6,.01)
    const guard=ray(...at,16.9,inward,glazing)
    assert.equal(finish(guard),mesh.RAIL_GLASS)
    close(guard.distance,6.05,.02)
  }
  // Every glass joint meets a paver joint.
  const {size,joint}=p.paver,leaf=2*size,west=p.toSkew([p.wingCourt,p.deckEdge(p.wingCourt)])[0]
  close((joint[0]-west)/leaf%1*leaf,(joint[0]-west)%leaf)
  for(const [u,v] of p.terraceLamps)close(down(u,v),p.lampHead,.03)
  for(const {at,size:width,h} of p.terracePlanters){
    close(down(at[0]+width/2-.03,at[1]),p.deckLevel+h)
    assert.ok(down(...at)<p.deckLevel+h-.04)
    assert.ok(p.toSkew([at[0]+width/2,at[1]+width/2])[1]<13.1,'planter over the edge')
  }
})
test('hall glazing is clear nearby, opaque far away and bears on the measured line',()=>{
  // Panes between the terrace columns, which stand two metres in front.
  for(const k of [-7.5,-4.5,-1.5,7.5]){
    const u=p.hallModule(k),v=p.hallLine(u)
    for(const y of [12.6,13.4]){
      const eye=[u+5*out[0],v+5*out[1],y],look=[-out[0],0,-out[1]]
      const pane=ray(...eye,look,glazing)
      close(pane.distance,5,.01)
      const beyond=ray(...eye,look)
      assert.ok(beyond.distance>pane.distance+.7,'something blocks the hall glass at '+[u,y])
      const block=ray(...eye,look,far)
      assert.equal(finish(block),mesh.GLASS)
      close(block.distance,5,.01)
    }
  }
})
test('both courtyard doors and the north passage are open at body height',()=>{
  for(const [a,b] of p.hallDoors){
    const u=(a+b)/2,v=p.hallLine(u)
    for(const y of [6.9,7.6,8.2])for(const m of [near,glazing]){
      const hit=ray(u+1.8*out[0],v+1.8*out[1],y,[-out[0],0,-out[1]],m,3.6)
      assert.ok(!hit,'door at '+u.toFixed(2)+' is blocked')
    }
    assert.ok(ray(u,v,7,[0,1,0],glazing,3)??ray(u,v,7,[0,1,0],near,3),'no door head')
  }
  for(const m of [near,glazing])for(const y of [6.9,7.8])
    assert.ok(!ray(-4.5,p.groundNorth-2,y,[0,0,1],m,12),'the passage is blocked')
})
test('sunshades project over the terrace as open blades',()=>{
  const v=p.court+.95
  for(const y of court.shades.slice(1)){
    let open=0,shut=0
    for(let d=.5;d<1.38;d+=.02){
      const h=down(8.2,p.court+d,y+.6)
      if(Math.abs(h-y)<.03)shut++
      else open++
    }
    assert.ok(shut>8&&open>4,y+': '+shut+' blades and '+open+' gaps')
    close(down(8.2,v,y+.6,far),y+.02)
  }
  // The lowest terrace shade stops either side of the entrance.
  const [a,b]=p.vestibule
  close(down((a+b)/2,p.court+.7,19.6),18.87,.02)
  assert.ok(down((a+b)/2,p.court+1.3,18.95)<p.deckLevel+.05)
})
test('thirty risers climb beside the drum to the gallery',()=>{
  const {u:[l,r],v:[a,b],risers,bend}=p.mainStair
  assert.equal(risers,30)
  let last=down((l+r)/2,a+.6,8)
  close(last,p.hallGrade)
  for(let i=0;i<risers;i++){
    const f=(i+.5)/risers,y=p.hallGrade+.17*(i+1)
    const h=down((l+r)/2-bend*f*f,a+(b-a)*f,y+1.6)
    close(h,y)
    close(h-last,.17,.007)
    last=h
  }
  close(down(23,0,9),p.cafeGrade)
  close(down(...p.onArc(2.6,51.6),9),p.shopGrade)
  close(down(-5,-6,14),p.levelTwo,.02)
  close(ray(-5,1,7,[0,1,0]).point.y,hall.gallerySoffit,.02)
})
test('both open stairs reach every measured landing',()=>{
  const floors=[p.floors[1],p.deckLevel,p.eastDeck,24.55]
  for(const m of [near,far]){
    for(const y of floors)close(down(...p.fromSkew(27.3,19.6),y+1.4,m),y,.01)
    for(const y of p.midLandings){
      close(down(...p.fromSkew(28.1,25.2),y+1.4,m),y,.01)
      close(down(...p.fromSkew(-34.4,16.7),y+1.4,m),y,.01)
    }
    close(down(...p.fromSkew(-28.7,16.7),17.7,m),p.deckLevel,.01)
  }
  const levels=[p.grade,...floors].flatMap((y,i)=>i<4?[y,p.midLandings[i]]:[y])
  for(let i=1;i<levels.length;i++){
    const h=levels[i]-levels[i-1],rise=h/Math.round(h/.172)
    assert.ok(rise>.16&&rise<.185,'riser '+rise)
  }
})
test('the raised sign reads downwards on the perforated screen',()=>{
  const {run,total}=letters.signRun(),[a]=p.sign.across,[low,top]=p.sign.text,k=(top-low)/total
  assert.equal(letters.signText,'PAUL MERAGE SCHOOL OF BUSINESS')
  assert.equal(run.map(x=>x.letter).join(''),'PAULMERAGESCHOOLOFBUSINESS')
  assert.equal(new Set(run.filter(x=>x.scale===1).map(x=>x.start)).size,4)
  // Stems of the two initials P and B, on the glyph's hundred-unit grid.
  for(const i of [0,run.findIndex(x=>x.letter==='B')]){
    const glyph=run[i],y=top-(glyph.start+18*glyph.scale)*k,across=a+1.06+50*k*glyph.scale
    const eye=p.fromSkew(p.sign.along-4,across)
    const hit=ray(...eye,y,[along[0],0,along[1]])
    close(hit.distance,4-.145,.01)
  }
  const veil=ray(...p.fromSkew(p.sign.along-4,a+.6),15,[along[0],0,along[1]],glazing)
  assert.equal(finish(veil),mesh.ALLOY_SCREEN)
  close(veil.distance,4,.01)
})
test('mesh budgets stay bounded and every vertex is finite',()=>{
  const count=b=>b.index?b.index.count/3:b.attributes.position.count/3
  const [a,b,c]=[near,far,glazing].map(m=>count(m.geometry))
  assert.ok(a>45000&&a<70000,'near '+a)
  assert.ok(b<11000,'far '+b)
  assert.ok(c>800&&c<2000,'glass '+c)
  for(const g of [solid,film,distant]){
    assert.ok(g.pos.every(Number.isFinite)&&g.normals.every(Number.isFinite))
    assert.equal(g.surface.length*3,g.pos.length)
  }
})
