import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Color,FrontSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},sites,mesh,{Inscriptions},{chillerTank},tank,mark,shell,pipes,{Guide}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/chillerTank','world/chillerTankPlan',
  'world/chillerTankMark','world/chillerTankShell','world/chillerTankPipes','content/guide')
const {chillerTankGrid:grid,metric,plan,surveys,outlineAt}=sites
const world=createCampus(Campus)
const make=text=>{
  const b=new mesh.Batch()
  chillerTank(b,text)
  // Only front faces count, as in the running scene.
  return b.mesh(new MeshBasicMaterial({side:FrontSide}))
}
const near=make(new Inscriptions()),far=make(),both=[near,far]
const deg=180/Math.PI,round=(r,az)=>[r*Math.cos(az/deg),r*Math.sin(az/deg)]
function close(a,b,tolerance=.006,note=''){
  assert.ok(Math.abs(a-b)<=tolerance,a+' differs from '+b+' '+note)
}
function ray(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  const hit=new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
  if(!hit)return
  const [p,q]=metric(grid,hit.point.x,hit.point.z)
  return {hit,u:p,v:q,y:hit.point.y,r:Math.hypot(p,q),distance:hit.distance}
}
const down=(r,az,model=near,from=40)=>ray(...round(r,az),from,[0,-1,0],model)
// Look straight at the wall from `r` metres off the axis.
const inward=(az,y,model=near,r=13.95)=>ray(...round(r,az),y,[-Math.cos(az/deg),0,-Math.sin(az/deg)],model)
const tone=q=>new Color().fromBufferAttribute(q.hit.object.geometry.getAttribute('color'),q.hit.face.a)
const near3=(a,b)=>Math.hypot(a.r-b.r,a.g-b.g,a.b-b.b)<.004
const paintOf=q=>Object.keys(shell.paints).find(k=>near3(tone(q),new Color(shell.paints[k])))
const sheet=k=>tank.columnAt(k+.5)*deg

test('the circle, roof and grade are registered from the laser fit',()=>{
  const s=surveys['900']
  assert.equal(s.axis,grid)
  close(grid.x,-317.762,.001);close(grid.z,-273.570,.001)
  close(tank.tankShell.r,13.583,.001)
  close(s.base,-3.69);close(s.roof,27.52);close(s.top,28.745,.001)
  assert.equal(s.levels,1)
  assert.equal(s.outline.length,72)
  for(const [u,v] of s.outline)close(Math.hypot(u,v),tank.eave.r,1e-9)
  assert.equal(s.groundWalls.length,3)
})
test('every sheet faces outwards on the measured radius in both meshes',()=>{
  for(const m of both)for(let k=0;k<tank.panels;k++){
    const q=inward(sheet(k),k%2?12:18.2,m)
    assert.ok(q,'open wall at sheet '+k)
    close(q.r,tank.tankShell.r,.012,'sheet '+k)
  }
  for(const y of [-1.8,.5,8,26.9])for(const az of [100,181,300])close(inward(sheet(Math.round((az-tank.columnAt(0)*deg)/deg/tank.panelTurn)),y).r,13.583,.012)
})
test('twenty-four inch joints and staggered ring seams are real recesses',()=>{
  close(tank.panelTurn*tank.tankShell.r,.6096,.0005)
  for(const k of [3,40,77,111]){
    close(inward(tank.columnAt(k)*deg,17.3).r,tank.tankShell.r-tank.joint.depth,.006,'joint '+k)
    for(const y of tank.seams[k%2])close(inward(sheet(k),y).r,tank.tankShell.r-tank.joint.depth,.006,'seam '+k)
    for(const y of tank.seams[(k+1)%2])close(inward(sheet(k),y).r,tank.tankShell.r,.006,'plain '+k)
  }
  const all=tank.seams.flat().sort((a,b)=>b-a)
  for(let i=1;i<all.length;i++)close(all[i-1]-all[i],20*.3048,.1)
})
test('the roof is the two-slope cone with a round overhanging edge',()=>{
  // Medians of the returns in half-metre rings.
  for(const m of both)for(const az of [15,130,222,308])for(const r of [2,4.4,7.1,11,13]){
    const y=down(r,az,m).y
    // Flat facets may sag a little; a ray may also land on a 45 mm seam.
    assert.ok(y>tank.roofAt(r)-(m===near?.02:.06)&&y<tank.roofAt(r)+.06,'cone '+[r,az,y-tank.roofAt(r)])
  }
  close(tank.roofAt(1.5),28.247,.01);close(tank.roofAt(13.5),27.53,.02)
  for(const m of both)for(const az of [4,96,171,262,340]){
    assert.ok(down(13.76,az,m).y>27.45)
    assert.ok(!(down(13.86,az,m)?.y>27))
    const q=ray(...round(13.68,az),20,[0,1,0],m)
    close(q.y,tank.eave.soffit,.005,'soffit')
  }
  close(down(.06,20).y,28.74,.03)
  close(down(Math.hypot(2.99,4.47),Math.atan2(-4.47,-2.99)*deg).y,28.38,.05)
})
test('blue and gold initials measure 31 by 29 feet and keep the order I, C, U',()=>{
  const {az,y,w,h}=tank.markFace
  close(w,8.8392,.0001);close(h,9.4488,.0001)
  for(const detail of [true,false]){
    const all=mark.markLayers(detail).flatMap(l=>l.points),xs=all.map(p=>p[0]),ys=all.map(p=>p[1])
    close(Math.max(...xs)-Math.min(...xs),w,1e-6);close(Math.max(...ys)-Math.min(...ys),h,1e-6)
  }
  // x runs to the right for somebody outside, against the azimuth.
  const at=(x,dy,m)=>paintOf(inward((az-x/tank.tankShell.r)*deg,y+dy,m))
  for(const m of both){
    for(const [x,dy,paint,note] of [
      [.02,0,'navy','I stem'],[.03,3.1,'navy','I head'],[-.47,.6,'gold','I border'],[.5,.6,'gold','I border'],
      [-2.05,3.7,'navy','left arm of U'],[2.08,3.7,'navy','right arm of U'],[0,-4,'navy','bowl of U'],
      [-3.8,.05,'navy','back of C'],[-2.1,1.62,'navy','C above U'],[3,1.45,'navy','upper arm of C'],[3,-1.4,'navy','lower arm of C'],
      [-2.9,.05,undefined,'mouth of C'],[-1,0,undefined,'wall between U and I'],[1.1,0,undefined,'wall between I and U'],
      [3.6,.05,undefined,'C is open to the right'],[0,5.4,undefined,'wall above'],[-4.7,2,undefined,'wall beside']])
      assert.equal(at(x,dy,m),paint,note+(m===near?' near':' far'))
  }
})
test('lettering cells tile each sheet without overlap and share its plane',()=>{
  const layers=mark.markLayers(true)
  for(let left=-5;left<5;left+=.61){
    const right=left+.59,cells=mark.markCells(layers,left,right,15.4,26)
    const area=cells.reduce((s,c)=>s+(c.x1-c.x0)*(c.high[0]-c.low[0]+c.high[1]-c.low[1])/2,0)
    close(area,.59*10.6,.002,'strip '+left)
    for(const c of cells)assert.ok(c.high[0]>=c.low[0]-1e-6&&c.high[1]>=c.low[1]-1e-6)
  }
  const az=tank.markFace.az*deg
  for(const [x,y] of [[-3.8,20.5],[-1,20.5],[.9,24.6],[2.1,24.2]])close(inward(az-x/13.583*deg,y).r,13.583,.02)
})
test('no other emblem is painted on the wall',()=>{
  for(const m of both){
    const p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color'),q=new Color()
    const paints=Object.values(shell.paints).map(x=>new Color(x))
    let count=0
    for(let i=0;i<p.count;i++){
      q.fromBufferAttribute(c,i)
      if(!paints.some(x=>near3(x,q)))continue
      const [u,v]=metric(grid,p.getX(i),p.getZ(i)),turn=Math.atan2(v,u)+Math.PI/2
      // The stem of the I is on the axis; the arms of the C reach 3 cm further.
      assert.ok(Math.abs(turn)*13.583<tank.markFace.w/2+.05,'paint at '+[u,v,p.getY(i)])
      count++
    }
    assert.ok(count>200)
  }
})
test('the mains enter through two open bays with the concrete tank behind',()=>{
  for(const m of both){
    for(const [a,b] of shell.portRange){
      for(const t of [.06,.94]){
        const q=inward((a+(b-a)*t)*deg,-1.25,m,13.75)
        close(q.r,tank.kerb.inner,.02,'port')
      }
      close(inward((a+1.5*tank.panelTurn)*deg,-.8,m,13.7).r,13.583,.012)
      close(inward((a-.5*tank.panelTurn)*deg,-1.25,m,13.75).r,13.583,.012)
    }
  }
  assert.deepEqual(shell.portRange.map(([a,b])=>Math.round((b-a)/tank.panelTurn)),[5,4])
})
test('the foot follows the measured kerb and stays above the soil all round',()=>{
  for(const m of both)for(const az of [80,150,215,290,340]){
    close(down(13.75,az,m,-2.2).y,-2.77,.04,'kerb')
    close(down(14.1,az,m,-3).y,-3.68,.04,'margin')
  }
  for(let az=0;az<360;az+=10){
    const soil=world.surface(...plan(grid,...round(13.84,az)))
    assert.ok(soil<tank.kerb.low-.4&&soil>tank.kerb.buried+.6,'kerb and soil at '+az+' '+soil)
  }
})
test('three ladder flights have an open climbing space and meet their landings',()=>{
  close(tank.landings[0].y,6.9);close(tank.landings[1].y,16.88);close(tank.landings[2].y,27.9)
  tank.flights.forEach(({az,from,to},i)=>{
    const [u,v]=round(14.25,az*deg),q=ray(u,v,from+.3,[0,1,0])
    assert.ok(!q||q.y>to+1,'flight '+i+' is blocked at '+q?.y)
    assert.equal(to,tank.landings[i].y)
    if(i)assert.equal(from,tank.landings[i-1].y)
    // The deck beside the opening carries bearing bars.
    const l=tank.landings[i],a=l.az-.2/14.2
    let hits=0
    for(let k=0;k<30;k++){
      const d=ray(...round(14.2,(a-k*.0004)*deg),l.y+.4,[0,-1,0])
      if(d&&d.y>l.y-.02)hits++
    }
    assert.ok(hits>0&&hits<15,'bar grating '+i+' '+hits)
  })
})
test('the guardrail circles the roof and opens only towards the ladder',()=>{
  const p=near.geometry.getAttribute('position'),seen=new Set()
  for(let i=0;i<p.count;i++){
    const [u,v]=metric(grid,p.getX(i),p.getZ(i)),r=Math.hypot(u,v)
    if(Math.abs(r-tank.guard.r)>.06||p.getY(i)<tank.roofAt(r)+1.05)continue
    seen.add(Math.floor((Math.atan2(v,u)*deg+360)%360/5)*5)
  }
  for(let a=0;a<360;a+=5)assert.equal(seen.has(a),a<=35||a>=60,'rail at '+a)
})
test('both mains run clear of the soil to their flanged ends at the plant',()=>{
  const r=tank.mainRadius
  for(const path of tank.mains){
    for(const {p} of pipes.centreline(path,.5)){
      if(Math.hypot(p[0],p[2])<14.2)continue
      const soil=world.surface(...plan(grid,p[0],p[2]))
      assert.ok(p[1]-r-soil>.25,'pipe over soil at '+p.map(x=>x.toFixed(2))+' '+soil)
    }
    const [u,v,crown]=path.at(-1)
    close(v,22.8)
    for(const m of both){
      const end=ray(u,v+2,crown-r,[0,0,-1],m)
      close(end.v,22.83,.03,'closed end')
    }
    // Compare a crown on the straight run with the laser stations.
    const [a,b,c]=path.at(-4)
    close(ray(a,b,3,[0,-1,0]).y,c,.03,'crown')
  }
})
test('map, label and directory use the fitted circle, with a clear place to stand',()=>{
  const b=world.byNumber.get('900')
  assert.equal(b.id,168468696)
  assert.deepEqual(b.p,outlineAt(grid,tank.chillerTankOutline))
  close(b.x,grid.x,.001);close(b.z,grid.z,.001)
  close(b.base+b.h,tank.eave.y,.001)
  assert.equal(b.levels,1)
  assert.equal(b.rooftop,undefined)
  const place=new Guide(world).places.find(p=>p.no==='900')
  assert.ok(place)
  assert.ok(world.free(place.entry.x,place.entry.z,1.05))
  assert.ok(Math.hypot(place.entry.x-grid.x,place.entry.z-grid.z)<30)
})
test('visitors can walk round the tank but not through the wall or the mains',()=>{
  for(let az=60;az<=360;az+=15)assert.ok(!world.free(...plan(grid,...round(13.7,az)),.27),'wall at '+az)
  for(let az=90;az<=360;az+=15)assert.ok(world.free(...plan(grid,...round(14.6,az)),.27),'path at '+az)
  for(const [u,v] of [[14.6,16],[16.1,16]])assert.ok(!world.free(...plan(grid,u,v),.27))
  assert.ok(world.free(...plan(grid,12.6,16),.27))
})
test('both meshes are finite, wound outwards and within budget',()=>{
  for(const [m,limit] of [[near,36000],[far,6000]]){
    const g=m.geometry,p=g.attributes.position.array,n=g.attributes.normal.array,j=g.index.array
    assert.ok(p.every(Number.isFinite)&&n.every(Number.isFinite))
    assert.ok(j.length/3<limit,j.length/3+' triangles')
    let wrong=0
    for(let i=0;i<j.length;i+=3){
      const [a,b,c]=[j[i]*3,j[i+1]*3,j[i+2]*3]
      const x=[0,1,2].map(k=>p[b+k]-p[a+k]),y=[0,1,2].map(k=>p[c+k]-p[a+k])
      const f=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
      if(Math.hypot(...f)>1e-5&&f[0]*n[a]+f[1]*n[a+1]+f[2]*n[a+2]<0)wrong++
    }
    assert.equal(wrong,0)
  }
})
