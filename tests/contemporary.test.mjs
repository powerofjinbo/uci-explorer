import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules, createCampus } from './load.mjs'

const [sites,mesh,{Inscriptions},{contemporary},hall,glass,gallery,entry,letters,shell,roof,{Campus}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/contemporary','world/contemporaryPlan',
  'world/contemporaryGlass','world/contemporaryGallery','world/contemporaryEntry','world/contemporaryLetters',
  'world/contemporaryShell','world/contemporaryRoof','world/campus')
const {contemporaryGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
contemporary(solid,new Inscriptions(),film)
contemporary(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
const levels={near,far}
function close(a,b,tolerance=.006,what=''){
  assert.ok(Math.abs(a-b)<tolerance,what+' '+a+' differs from '+b)
}
// Rays use the building frame: position (u,v,y) and direction (u,y,v).
function ray(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
// Every triangle that reaches into one plan rectangle, for dense sampling.
function crop(model,[a,b],[c,d]){
  const {position:p,finish:f}=model.geometry.attributes,index=model.geometry.index.array,keep=[]
  const at=i=>{
    const x=p.getX(i)-grid.x,z=p.getZ(i)-grid.z
    return [x*grid.c+z*grid.s,z*grid.c-x*grid.s]
  }
  for(let i=0;i<index.length;i+=3){
    const q=[at(index[i]),at(index[i+1]),at(index[i+2])],u=q.map(k=>k[0]),v=q.map(k=>k[1])
    if(Math.max(...u)>=a&&Math.min(...u)<=b&&Math.max(...v)>=c&&Math.min(...v)<=d)keep.push(index[i],index[i+1],index[i+2])
  }
  const g=new BufferGeometry()
  g.setAttribute('position',p);g.setAttribute('finish',f);g.setIndex(keep)
  return new Mesh(g,mat)
}
function down(u,v,top=45,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)

test('the grid uses the fitted angle and stays clear of the neighbouring buildings',()=>{
  close(grid.angle,1.1,1e-9)
  const survey=sites.surveys['721']
  assert.equal(survey.axis,grid)
  assert.equal(survey.outline,hall.contemporaryOutline)
  assert.equal(survey.groundWalls,hall.contemporaryWalls)
  for(const m of [near,far]){
    const p=m.geometry.getAttribute('position')
    let [a,b,c,d,top]=[99,-99,99,-99,0]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)-grid.x,z=p.getZ(i)-grid.z,u=x*grid.c+z*grid.s,v=z*grid.c-x*grid.s
      assert.ok(Number.isFinite(u+v+p.getY(i)))
      a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v);top=Math.max(top,p.getY(i))
    }
    // 722 starts beyond v -27, 711 beyond u -30 and 725 beyond u 30.
    assert.ok(a>-27&&b<29.4&&c>-21.8&&d<16.3,[a,b,c,d].join())
    assert.ok(top<=survey.top+.05)
  }
})
test('surveyed roof levels are separate in both meshes',()=>{
  const list=[[-10,-12,hall.roof],[-20,5,hall.tower.roof],[-7,5,roof.shelter.top],[-16.2,7.4,hall.roof],[-17.8,5,roof.court.ledge],[-8,1.9,hall.roof],
    [20,-3,16.33],[20,7.5,15.94],[20,12,hall.well.floor],[20,14.8,hall.well.ledge],[26.5,3,8.05],
    [-13.25,-9.25,roof.rooflights.top-.02],[-8,14,hall.four],[28.5,12,hall.two]]
  for(const [name,m] of Object.entries(levels))for(const [u,v,y] of list)
    close(down(u,v,45,m),y,.06,name+' roof at '+[u,v])
})
test('rooftop units keep their measured tops above the membrane and the plant well',()=>{
  for(const [name,[a,b,c,d,low,top]] of Object.entries(roof.units)){
    const deck=a>6?hall.well.floor:hall.roof
    assert.ok(low>=deck+.05&&top>low,name)
    // Fans and risers may stand on a unit, but nothing may bury it.
    for(const m of [near,far]){
      const y=down(a+.09,c+.09,45,m)
      assert.ok(y>=top-.01&&y<top+.06,name+' top '+y)
    }
  }
})
test('the campus label, plan and collision walls follow the surveyed building',()=>{
  const world=createCampus(Campus),b=world.byNumber.get('721'),survey=sites.surveys['721']
  close(b.base+b.h,hall.roof,.001)
  assert.equal(b.levels,4)
  assert.deepEqual(b.p,sites.outlineAt(grid,hall.contemporaryOutline))
  // Porch, both undercrofts, garden stair and the walk by 722 stay passable.
  for(const p of [[-24,-10],[0,12],[-18,11.5],[-9,12],[28.5,4],[-10,-23]])
    assert.ok(world.free(...plan(grid,...p),.27),p+' obstructed')
  for(const p of [[-15,-10],[15,0],[-20,5]])assert.ok(!world.free(...plan(grid,...p),.27),p+' passable')
})
test('the upper roof has a thin sloping lip over an open terrace',()=>{
  const {u,v}=hall.canopyRoof
  for(const m of [near,far]){
    close(down(u+.05,-8,45,m),hall.eave,.03)
    close(ray(u+.3,-8,14.5,[0,1,0],m).point.y,hall.soffit,.04)
    close(ray(-10,v+.2,14.5,[0,1,0],m).point.y,hall.soffit,.04)
    // Behind the coping the terrace floor lies a metre lower.
    const floor=ray(-21.5,-10,15,[0,-1,0],m).point.y
    close(floor,hall.four,.03)
    assert.ok(hall.coping.top-floor>1)
  }
})
test('dark and pale panes alternate between the caps on both glass fronts',()=>{
  for(const columns of [glass.frontColumns(),glass.sideColumns()]){
    for(let i=1;i<columns.length;i++)close(columns[i].a,columns[i-1].b,1e-9)
    for(const c of columns)assert.ok(c.b>c.a)
  }
  const front=glass.frontColumns(),side=glass.sideColumns()
  close(front[0].a,hall.box.v,1e-9);close(front.at(-1).b,hall.box.end,1e-9)
  close(side[0].a,hall.box.u,1e-9);close(side.at(-1).b,hall.box.back,1e-9)
  for(const c of hall.frontCaps)assert.equal(front.find(p=>Math.abs(p.a-c)<1e-9).kind,'high')
  for(const c of hall.sideCaps)assert.equal(side.find(p=>Math.abs(p.b-c)<1e-9).kind,'high')
  for(const m of [near,far]){
    const pane=ray(-40,-10,12,[1,0,0],m)
    assert.equal(finish(pane),mesh.POLISHED)
    close(-40+pane.distance,hall.box.u,.06)
    const cap=ray(-40,-8.3,12,[1,0,0],m)
    close(-40+cap.distance,hall.box.u-.25,.01)
  }
})
test('vision panes look into real rooms nearby and are opaque far away',()=>{
  const v=-14.7,y=10
  const pane=ray(-40,v,y,[1,0,0],glazing)
  assert.equal(finish(pane),mesh.COATED_GLASS)
  close(-40+pane.distance,hall.box.u,.02)
  const beyond=ray(-40,v,y,[1,0,0])
  assert.ok(beyond.distance>pane.distance+3,'the room behind the glass is blocked')
  const block=ray(-40,v,y,[1,0,0],far)
  assert.equal(finish(block),mesh.GLASS)
  close(-40+block.distance,hall.box.u,.02)
})
test('the red lobby lies behind clear doors under the canopy',()=>{
  const {a,b,back}=entry.lobby
  for(const [l,r] of entry.doors){
    assert.ok(l>a&&r<b&&r-l>1.8)
    const q=l+.5
    close(-30+ray(-30,q,1.8,[1,0,0],glazing).distance,hall.front,.05)
    const wall=ray(-30,q,1.8,[1,0,0])
    close(-30+wall.distance,back,.05)
    const c=wall.object.geometry.getAttribute('color'),i=wall.face.a
    assert.ok(c.getX(i)>4*c.getY(i),'the back wall is not red')
    // The threshold is nearly level with the plaza.
    close(ray(hall.front,q,1.5,[0,-1,0]).point.y,entry.sill,.05)
    assert.ok(entry.sill-hall.plaza<=.05)
  }
  for(const m of [near,far]){
    close(down(-26.2,-10,12,m),hall.canopy.top,.03)
    const under=ray(-25,-10,1,[0,1,0],m).point.y
    assert.ok(under>2.35&&under<2.65)
    for(const v of hall.posts){
      const post=ray(-35,v,1,[1,0,0],m)
      close(-35+post.distance,hall.postU,.09)
    }
  }
})
test('the porch, gallery bays, terrace recess and exit stair stay open',()=>{
  for(const [name,m] of Object.entries(levels)){
    // A walker can cross the porch between the posts and the glass.
    const clear=(u,v,y,d)=>ray(u,v,y,d,m)?.distance??Infinity
    assert.ok(clear(-24,-20,1.2,[0,0,1])>18,name+' porch')
    // The lower garden runs beneath the brick box and the galleries.
    assert.ok(clear(0,20,-3,[0,0,-1])>10.7,name+' undercroft')
    assert.ok(clear(-17.8,20,-3,[0,0,-1])>10.7,name+' terrace recess')
    // Between the guard and the slab above, past the edge of the blades.
    for(const y of [hall.two,hall.three])
      assert.ok(clear(-14.8,11,y+1.8,[0,0,1])>6,name+' gallery')
    close(ray(-14.8,12,hall.three+1.5,[0,-1,0],m).point.y,hall.three,.02)
    close(ray(-14.8,12,hall.three+1.5,[0,1,0],m).point.y,hall.four-hall.gallery.deep,.02)
  }
})
test('perforated blades keep the measured pitch and stand about 48 degrees off the wall',()=>{
  close(gallery.leaf.angle*180/Math.PI,47.8,.2)
  const span=gallery.leaf.w*Math.sin(gallery.leaf.angle)
  close(gallery.leaf.v-span/2,14.92,.01);close(gallery.leaf.v+span/2,15.36,.01)
  assert.deepEqual(gallery.tiers.map(t=>t.n),[31,31,31,12])
  for(const m of [near,far])for(const t of gallery.tiers)for(const i of [0,5,t.n-1]){
    const u=t.u+t.step*i,hit=ray(u,20,(t.y+t.top)/2+.1,[0,0,-1],m)
    assert.equal(finish(hit),mesh.PERFORATED_STEEL)
    close(20-hit.distance,gallery.leaf.v,.06)
  }
})
test('casements, brick box window and rooflights are cut into their surfaces',()=>{
  for(const h of shell.casements){
    const hit=ray((h.a+h.b)/2-.25,17,(h.y+h.top)/2,[0,0,-1])
    assert.ok(17-hit.distance<hall.block.d-1,'the casement opening is blocked')
  }
  for(const m of [near,far])close(17-ray(13,17,10,[0,0,-1],m).distance,hall.block.d,.01)
  const {a,b,y,top}=shell.ribbon
  // Aim between two blades and clear of the columns.
  const pane=ray((a+b)/2-1.1,14.6,(y+top)/2,[0,0,-1],glazing)
  close(14.6-pane.distance,hall.hung.v-.16,.01)
  const {u,v,w}=roof.rooflights
  assert.equal(u.length*v.length,9)
  for(const m of [near,far])for(const q of u)for(const r of v)
    assert.ok(down(q+w*.2,r,45,m)>hall.roof+.5)
})
test('stairs climb in even risers between their surveyed landings',()=>{
  const check=(axis,run,levels,across,model,limit)=>{
    const reach=[Math.min(...run)-.1,Math.max(...run)+.1],line=[across-.1,across+.1]
    const m=axis==='u'?crop(model,reach,line):crop(model,line,reach)
    const [lo,hi]=[levels[0],levels.at(-1)],start=run[0],end=run.at(-1)
    let last=lo
    for(let i=1;i<=80;i++){
      const q=start+(end-start)*(i-.5)/80
      const y=axis==='u'?down(q,across,limit(q),m):down(across,q,limit(q),m)
      assert.ok(y>=last-.02&&y-last<.2,'uneven riser at '+q+': '+last+' to '+y)
      last=y
    }
    close(last,hi,.03)
  }
  const {gardenStair:g,southStair:s,sideStair:r,exitStair:e}=hall
  const height=(run,levels)=>q=>{
    const t=run.length===4?(Math.abs(q-run[0])<Math.abs(run[1]-run[0])?
      levels[0]+(levels[1]-levels[0])*Math.abs(q-run[0])/Math.abs(run[1]-run[0]):
      levels[1]+Math.max(0,(levels[2]-levels[1])*(Math.abs(q-run[2])/Math.abs(run[3]-run[2]))*(Math.abs(q-run[0])>Math.abs(run[2]-run[0])?1:0))):
      levels[0]+(levels[1]-levels[0])*Math.abs(q-run[0])/Math.abs(run[1]-run[0])
    return t+.7
  }
  for(const m of [near,far]){
    check('u',g.run,g.levels,12,m,height(g.run,g.levels))
    check('v',s.run,s.levels,(s.u+s.end)/2,m,height(s.run,s.levels))
    check('u',r.run,r.levels,10.3,m,height(r.run,r.levels))
    for(const [i,y] of [hall.plaza,hall.two,hall.three].entries()){
      const up=[e.floor,e.landing],on=[e.landing,e.floor],next=[hall.two,hall.three,hall.four][i]
      check('v',up,[y,e.landings[i]],6.2,m,height(up,[y,e.landings[i]]))
      check('v',on,[e.landings[i],next],4.8,m,height(on,[e.landings[i],next]))
    }
  }
})
test('raised letters read correctly from the plaza with measured word lengths',()=>{
  const {words,h,u,y}=hall.title,row=letters.letterRow(words,h)
  assert.equal(row.map(l=>l.name).join(''),'CONTEMPORARYARTSCENTER')
  // Word ends resected from a second photograph, not the one used to set them.
  const ends=[[0,11,-14.38,-7.24],[12,15,-6.86,-4.77],[16,21,-4.29,-.74]]
  for(const [i,j,a,b] of ends){
    close(row[i].x-row[i].w/2,a,.2);close(row[j].x+row[j].w/2,b,.2)
  }
  for(let i=1;i<row.length;i++)assert.ok(row[i].x-row[i].w/2>row[i-1].x+row[i-1].w/2+.08)
  // The solid stem of the first T faces the plaza; its flank does not.
  const at=(k,dx,dy)=>ray(-35,row[k].x+dx,y+dy*h,[1,0,0])
  close(-35+at(3,0,.5).distance,u-.05,.01)
  assert.ok(-35+at(3,.13,.5).distance>u+1)
  // The letters missing from the shared alphabet: M, P and Y.
  for(const [k,dx,dy] of [[5,.215,.5],[6,-.09,.3],[11,0,.2]])
    close(-35+at(k,dx,dy).distance,u-.05,.01,row[k].name)
})
test('ground walls include five free columns and leave stairs and porch passable',()=>{
  const inside=(poly,[x,y])=>{
    let odd=false
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[c,d]=poly[j]
      if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)odd=!odd
    }
    return odd
  }
  const walls=hall.contemporaryWalls
  assert.equal(walls.length,1+hall.columns.length)
  for(const p of [[-24,-10],[5.5,-20.5],[-8,12],[28.5,4],[24,10.5],[0,12],[-18,12]])
    assert.ok(!walls.some(w=>inside(w,p)),'blocked at '+p)
  for(const p of [[-15,-10],[-20,5],[0,0],[15,0],[26.5,0],[6.3,14.46]])
    assert.ok(walls.some(w=>inside(w,p)),'open at '+p)
})
