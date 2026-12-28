import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{artTechnology},art,letters]=await modules(
  'world/surveySites','world/mesh','world/craft','world/artTechnology','world/artTechnologyPlan','world/artTechnologyLetters')
const {artTechnologyGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
artTechnology(solid,new Inscriptions(),film)
artTechnology(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat),both=[near,far]

function close(a,b,tolerance=.006,note=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+note)
}
// Rays in grid coordinates: a position [u,v,y] and a direction [u,v,y].
function hits([u,v,y],[a,b,h],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)
}
const ray=(...q)=>hits(...q)[0]
const down=(u,v,top=40,model=near)=>ray([u,v,top],[0,0,-1],model)?.point.y
const finish=h=>h.object.geometry.getAttribute('finish').getX(h.face.a)
// Position of the first surface met when looking at an elevation from outside.
const look={
  S:(u,y,m,from=20)=>from-(ray([u,from,y],[0,-1,0],m)?.distance??NaN),
  N:(u,y,m,from=-20)=>from+(ray([u,from,y],[0,1,0],m)?.distance??NaN),
  W:(v,y,m,from=-45)=>from+(ray([from,v,y],[1,0,0],m)?.distance??NaN),
  E:(v,y,m,from=45)=>from-(ray([from,v,y],[-1,0,0],m)?.distance??NaN),
}

test('every roof level follows the laser survey in both meshes',()=>{
  const f=art.mainDeck
  for(const m of both){
    // Survey nodes that are clear of plant, walkway pads and parapets.
    for(const [i,j] of [[1,2],[3,2],[5,2],[8,2],[10,2],[12,2],[13,2],[4,5],[7,5],[11,6],[12,6]])
      close(down(f.u[i]+.31,f.v[j]+.17,40,m),art.deckLevel(f,f.u[i]+.31,f.v[j]+.17),.02,'at '+[i,j])
    for(const [u,v,y] of [[-26.2,4.4,16.16],[-26,8.3,16.16],[26.3,3,16.58],[24,6,18.84],[10,-6.2,6.15],[33,-3,art.deckLevel(art.eastDeck,33,-3)],
      [31.5,3,4.917],[31.5,8,4.77],[23,8.4,4.76]])close(down(u,v,40,m),y,.035,'at '+[u,v])
  }
})
test('the two valleys of the main roof drain below its ridges',()=>{
  const f=art.mainDeck,y=(u,v)=>art.deckLevel(f,u,v)
  for(const [valley,ridge] of [[-12.5,-4],[6.5,-4],[6.5,15.5],[-28,-21.38]])assert.ok(y(ridge,-.3)-y(valley,-.3)>.1)
  // The openings share one structural bay: windows, arcade and north lights.
  for(const [i,c] of art.tallWindows.slice(1).entries()){
    const [a,b]=art.arcade.bays[i+1]
    close(c,(a+b)/2,.05)
  }
  close((art.northPair[0]+art.northPair[1])/2,art.tallWindows[1],.05)
  close(y(f.u[5],f.v[3]),15.89)
  close(y(-60,-30),f.y[0][0])
})
test('copings stand at three measured heights and the tower is an open shaft',()=>{
  for(const m of both){
    for(const [u,v] of [[-8,8.9],[-15,-6.85],[10,-5.3],[-30.55,-2],[24.9,-3]])close(down(u,v,40,m),art.rim.top,.002)
    for(const [u,v] of [[-27.8,9],[-27.8,3.5],[-30.6,6],[-25,6]])close(down(u,v,40,m),art.tower.top,.002)
    for(const [u,v] of [[28.95,2.5],[26,.75]])close(down(u,v,40,m),art.housings.a.top,.002)
    close(down(23,7.35,40,m),art.housings.b.top,.002)
    close(down(5,-6.85,40,m),art.lowRoof.top,.002)
    // From above the shaft one sees its roof, 4.8 m below the coping.
    assert.ok(art.tower.top-down(-26,6,40,m)>4.7)
  }
})
test('the wall planes stand on the fitted lines, with the block storey proud of the stucco',()=>{
  const p=art.planes
  for(const m of both){
    for(const u of [-15,-8.5,2,11.2,16.2])for(const y of [5.6,10.3,16.2])close(look.S(u,y,m),p.south,.004,'south '+[u,y])
    for(const u of [-15,-8.5])close(look.S(u,2.2,m),p.southBlock,.004)
    for(const u of [-26,-12,-4])for(const y of [5.6,11.8])close(look.N(u,y,m),p.north,.004)
    for(const u of [2,11,24])for(const y of [8.2,11.8])close(look.N(u,y,m),p.step,.004)
    for(const u of [-20,20,30])close(look.N(u,1.2,m),p.northBlock,.004)
    for(const v of [-5.5,.4])close(look.W(v,10.4,m),p.west,.004)
    close(look.W(-5,1.2,m),p.westBlock,.004)
    close(look.S(-26,15,m),art.tower.south,.004)
    close(look.W(4.5,15,m),art.tower.west,.004)
    close(look.E(-3,12,m),p.east,.004)
    close(look.E(2.5,12,m),art.housings.a.east,.004)
    close(look.E(6,12,m),art.housings.b.east,.004)
    close(look.E(-3,2,m),p.lowEastBlock,.004)
    // Metal flashing over the step between them.
    close(look.S(-8.5,4.95,m),p.southBlock+.022,.003)
  }
})
test('ochre courses are paired, 1.12 m apart, and break at the openings',()=>{
  const b=art.bandLevels
  for(let i=2;i<8;i++)close(b[i]-b[i-2],1.1176,1e-6)
  const color=h=>Array.from({length:3},(_,k)=>h.object.geometry.getAttribute('color').getComponent(h.face.a,k))
  for(const m of both){
    const band=ray([-14.5,20,b[3]+.05],[0,-1,0],m),block=ray([-14.5,20,b[3]+.2],[0,-1,0],m)
    assert.equal(finish(band),mesh.PLINTH_BLOCK)
    assert.ok(color(band)[0]>4*color(band)[2]&&color(block)[0]<2.4*color(block)[2])
    // No two coincident sheets: one hit at the wall plane.
    const layers=hits([-14.5,20,b[3]+.05],[0,-1,0],m).filter(h=>Math.abs(20-h.distance-art.planes.southBlock)<.02)
    assert.equal(layers.length,1)
  }
})
test('floor-length windows start at their floors and have three lights with modelled rooms behind',()=>{
  for(const c of art.tallWindows)for(const level of [1,2]){
    const y=art.floors[level]
    close(look.S(c+.3,y+2,glazing),art.planes.south-.12,.003)
    close(look.S(c+.3,y+2,far),art.planes.south-.12,.003)
    assert.equal(finish(ray([c+.3,20,y+2],[0,-1,0],far)),mesh.GLASS)
    // Nothing opaque in the plane of the pane, a room at least 3 m deep.
    assert.ok(look.S(c+.31,y+2,near)<art.planes.south-1.5,'blocked window at '+c)
    for(const rail of art.tallRails)close(look.S(c+.3,y+rail,near),art.planes.south-.085,.02)
    // Solid wall one hand above the head and below the sill.
    for(const h of [y+art.tallHeight+.1,y-.1])close(look.S(c,h,near),art.planes.south,.004)
  }
  const ids=m=>new Set(m.geometry.getAttribute('finish').array)
  assert.ok(!ids(near).has(mesh.GLASS)&&ids(glazing).has(mesh.GLASS)&&ids(far).has(mesh.GLASS))
})
test('the sixteen small square windows of the south wall are separate openings in two groups',()=>{
  assert.equal(art.squareHoles.length,16)
  const [a,b,c,d]=art.squareColumns
  assert.ok(c-b>1.8*(b-a)&&Math.abs((b-a)-(d-c))<.02)
  for(const h of art.squareHoles)for(const m of both){
    const x=(h.a+h.b)/2,y=(h.lo+h.hi)/2
    assert.ok(look.S(x,y,m)<art.planes.south-.05)
    close(look.S(h.a-.1,y,m),art.planes.south,.004)
    close(look.S(x,h.hi+.07,m),art.planes.south,.004)
  }
  // The shaft has a pair of tall lights below a pair of squares.
  assert.equal(art.towerSouthHoles.length,8)
  for(const h of art.towerSouthHoles)close(look.S((h.a+h.b)/2,(h.lo+h.hi)/2,glazing),art.tower.south-.1,.003)
  for(const h of art.towerWestHoles)close(look.W((h.a+h.b)/2,(h.lo+h.hi)/2,glazing),art.tower.west+.1,.003)
})
test('north lights repeat in pairs on the 4.572 m grid under projecting trim',()=>{
  assert.equal(art.northHoles.length,24)
  assert.equal(art.stepHoles.length,24)
  for(const [list,plane] of [[art.northHoles,art.planes.north],[art.stepHoles,art.planes.step]])for(const h of list){
    const x=(h.a+h.b)/2
    close(look.N(x+.2,h.lo+.7,glazing),plane+.12,.003)
    for(const m of both)close(look.N(x,h.hi+.12,m),plane-art.northHood.out,.004)
    assert.ok(look.N(x+.2,h.lo+.7,near)>plane+1.5)
  }
})
test('the four galleries are recessed about two metres behind slatted rails',()=>{
  for(const m of both){
    for(const h of art.southLoggias){
      const x=(h.a+h.b)/2
      assert.ok(look.S(x+.5,h.hi-.4,m)<art.planes.south-1.9)
      // The gallery floor carries the first visitor and the ceiling is closed.
      close(ray([x,8.4,h.lo+1.6],[0,0,-1],m).point.y,h.lo+.01,.003)
      close(ray([x,8.4,h.lo+1.6],[0,0,1],m).point.y,h.hi,.003)
      assert.ok(look.S(x+.3,h.lo+.98,m)>art.planes.south-.1)
    }
    for(const h of art.westLoggias)assert.ok(look.W((h.a+h.b)/2+.3,h.hi-.4,m)>art.planes.west+1.9)
  }
  // Between two slats the view continues to the rear wall.
  const h=art.southLoggias[0]
  assert.ok(look.S(h.a+.6,h.lo+.223,near)<art.planes.south-1.5)
})
test('the lettering is raised, dark and set out as measured',()=>{
  const {pos,surface}=solid,b=[1e9,-1e9,1e9,-1e9,1e9,-1e9],w=[1e9,-1e9,1e9,-1e9,1e9,-1e9]
  for(let i=0;i<surface.length;i++)if(surface[i]===mesh.BRONZE){
    const [u,v]=sites.metric(grid,pos[3*i],pos[3*i+2]),q=v>5?b:w
    for(const [k,x] of [u,v,pos[3*i+1]].entries()){q[2*k]=Math.min(q[2*k],x);q[2*k+1]=Math.max(q[2*k+1],x)}
  }
  const {southName:n,westName:t,westNumber:k}=letters
  close(b[0],n.a,.02)
  close(b[1],n.b,.02)
  close(b[4],n.y,.02)
  close(b[5],n.y+n.height,.02)
  assert.ok(n.b-n.a>3.5&&n.b-n.a<3.8&&n.height<.2)
  close(b[3],art.planes.south+.032,.003)
  close(w[2],t.a,.02)
  close(w[3],t.b,.02)
  close(w[4],k.y,.02)
  close(w[5],t.y+t.height,.02)
  close(w[0],art.planes.westBlock-.032,.003)
})
test('meshes contain finite vertices, unit normals and stay within their triangle budgets',()=>{
  for(const [m,limit] of [[near,70000],[far,9000],[glazing,1500]]){
    const {position,normal}=m.geometry.attributes
    assert.ok(position.array.every(Number.isFinite))
    for(let i=0;i<normal.count;i++)close(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i)),1,1e-3,'normal '+i)
    assert.ok(m.geometry.index.count/3<limit,m.geometry.index.count/3+' triangles')
  }
})
