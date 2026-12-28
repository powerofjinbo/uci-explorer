import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,p,site,central,north,south,arc,west,one,two,model,behavior,furn,details,garden,plaza]=await modules(
  'world/surveySites','world/mesh','world/merageCampusPlan','world/merageCampusSite',
  'world/merageCampusCentral','world/merageCampusNorth','world/merageCampusSouth',
  'world/merageCampusArc','world/merageCampusWest','world/merageOnePlan','world/merageTwoPlan',
  'world/merageCampusCourt','world/behaviorSite',
  'world/merageCampusFurniture','world/merageCampusDetails','world/merageCampusGarden','world/plazaSite')
const {merageGrades:field,merageCampusLevel:level,underMerageCampus:cut}=site
const world=(u,v)=>sites.plan(p.campusGrid,u,v)
const height=(u,v)=>level(...world(u,v))
const close=(actual,expected,tol=.003)=>assert.ok(Math.abs(actual-expected)<tol,
  'got '+actual+', expected '+expected+' ± '+tol)
const batch=new mesh.Batch()
model.merageCampusCourt(batch)
const court=batch.mesh(new MeshBasicMaterial())
function hit(u,v,y=19){
  const [x,z]=world(u,v)
  const cast=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0))
  const h=cast.intersectObject(court,false)[0]
  assert.ok(h,'no front-facing surface at '+[u,v])
  return h
}

test('the two skewed survey frames retain the actual wall endpoints',()=>{
  for(const [u,v] of one.terrace.concat(one.shopLine,one.drumLine,one.eastBlock)){
    const [x,z]=p.fromOne(u,v),[a,b]=p.toOne(x,z)
    close(a,u,1e-8)
    close(b,v,1e-8)
  }
  close(p.SW[0],-29.628)
  close(p.hallL[1],-26.21)
  close(p.hallR[1],-25.949)
  close(p.eastTip[0],49.795)
})

test('both Merage II door lines meet the covered floors, a storey apart',()=>{
  for(const x of [-18.3,-9.144,-1.742,3.04,13.66,22.591]){
    close(height(x,-9.448),two.court)
    close(height(x,-10.022),two.court,.028)
    close(height(x,8.512),two.terrace)
    close(height(x,10.024),two.terrace,.008)
    close(hit(x,10.024).point.y,height(x,10.024),.011)
    assert.equal(height(x,0),undefined)
  }
  assert.equal(level(0,0),undefined)
  assert.equal(cut(0,0,11.2),11.2)
})

test('the glass foyer, stair landings and northwest shop have independent thresholds',()=>{
  for(const u of [-11.55,.21,2.67,11.271]){
    close(height(u,p.hallZ(u)+.035),one.grade,.013)
    close(hit(u,p.hallZ(u)+.035,8).point.y,one.grade,.013)
  }
  for(const [x,z] of [[-22.884,-20.973],[34.041,-11.082],[33.982,-17.375],[-28.633,-26.458]])
    close(height(x,z),one.grade,.096)
  for(const x of [-5.24,-4.52,-3.661]){
    close(height(...p.fromOne(x,one.groundNorth+.024)),one.grade+.015)
    close(height(...p.fromOne(x,one.groundNorth-.024)),one.grade,.028)
  }
  assert.equal(height(...p.fromOne(13,-3)),undefined)
})

test('both sides of the central court drain to a low line between eight planting wells',()=>{
  assert.equal(central.courtBeds.filter(q=>q.name==='paved grove').length,8)
  for(const u of [-15.61,-8.928,-2.94,3.17,8.677,15,21.79]){
    const q=height(u,-16.293)
    assert.ok(height(u,-10.412)>q+.036)
    assert.ok(height(u,p.innerEdge(u)+.19)>q+.022)
    close(q,central.quadGrade(u,-16.293),.017)
  }
  assert.ok(height(-23.972,-14.341)<6.244)
  for(const x of central.grove)for(const v of central.rows){
    close(height(x,v),central.quadGrade(x,v)+.041)
    const top=hit(x+.926,v+central.along+.136,7.656).point.y
    close(top,central.quadGrade(x,v)+.443,.007)
  }
})

test('the broad southern stair tapers eastward into the rising Ring Mall',()=>{
  const fall=[]
  for(const x of [-26.73,-19.821,-10.856,3.236,10.15]){
    const samples=[]
    for(let k=0;k<=south.stairCount;k++){
      const z=k===0?p.southHead-.213:k===south.stairCount?p.southFoot+.222:
        .5*(south.stairZ(k-1)+south.stairZ(k))
      const y=height(x,z)
      close(y,south.stairY(x,k),.034)
      close(hit(x,z,11.73).point.y,y,.012)
      if(k)assert.ok(y<=samples[k-1]+.006&&y>samples[k-1]-.199)
      samples.push(y)
    }
    fall.push(samples[0]-samples.at(-1))
  }
  assert.ok(fall[0]>1.15&&fall.at(-1)<.22)
  close(height(south.ecoTop[0]+.01,p.southFoot+.008),8.939,.005)
})

test('north entrance and all three radial flights have level treads with real risers',()=>{
  for(let i=1;i<north.northRisers;i++){
    const v=(north.northStep(i)+north.northStep(i-1))*.5
    const q=p.fromOne(-3.588,v)
    close(height(...q),north.northY(i))
    close(hit(...q,7).point.y,north.northY(i))
  }
  for(const {a,b,steps:n} of arc.arcBays.filter(q=>q.steps)){
    for(let i=1;i<n;i++){
      const r=.5*(arc.arcStation(i-1)+arc.arcStation(i)),t=(a+b)*.5
      const q=p.westArc(t,r)
      close(height(...q),arc.arcTread(t,i,n),.009)
      close(hit(...q,7.6).point.y,height(...q),.01)
    }
  }
})

test('the western plaza joins the existing 211, 214 and 215 surfaces without steps',()=>{
  for(let i=1;i<west.border.length;i++){
    const [x,z]=p.between(west.border[i-1],west.border[i],.5)
    const v=(behavior.mallRows[i][0]+behavior.mallRows[i-1][0])/2
    const expected=behavior.lowWalk(behavior.promenadeEast,v)
    close(height(x+.00001,z),expected,.005)
  }
  const [x,z]=sites.plan(sites.plazaGrid,68.494,33.752)
  close(level(x+.001,z),6.519,.002)
  close(height(south.ecoToe[0]+.017,south.ecoToe[1]+.021),6.341,.009)
})

test('finished triangles, pedestrian heights and the metre terrain cut agree',()=>{
  let area=0
  for(const {a,b,c,det} of field.faces){
    area-=det/2
    assert.ok(det<0)
    const [u,y,v]=a.map((q,i)=>(q+b[i]+c[i])/3)
    const [x,z]=world(u,v)
    close(level(x,z),y,1e-6)
    assert.ok(cut(x,z,38)<y-.028)
    close(cut(x,z,1),1)
    const i=Math.floor(x),j=Math.floor(z),dx=x-i,dz=z-j
    const p=cut(i+1,j,38),q=cut(i,j+1,38)
    const terrain=dx+dz<=1?cut(i,j,38)*(1-dx-dz)+p*dx+q*dz:
      cut(i+1,j+1,38)*(dx+dz-1)+p*(1-dz)+q*(1-dx)
    assert.ok(terrain<y-.027)
    assert.ok(terrain>2.65)
  }
  // Count each covered floor independently. The auditorium survey may
  // move the curved wall without changing any exterior paving.
  const l=one.mainStair.u[0]-.4,[a,b]=one.woodCore.u,d=one.woodCore.v[1],v=one.groundNorth
  const hall=[[l,v],[a,v],[a,d],[b,d],[b,one.hallBack],[one.hallEnd,one.hallBack],
    [one.hallEnd,one.court],[one.wingCourt+.05,one.hallLine(one.wingCourt+.05)],...one.auditorium,[l,3]]
  const hallArea=Math.abs(hall.reduce((sum,[x,z],i)=>{
    const [u,v]=hall[(i+1)%hall.length]
    return sum+x*v-z*u
  },0))*.5
  const arcades=(two.east-two.chequer.u-.01)*(two.recessN-two.north)+
    (two.east-two.west)*(two.south-two.recessS)+(two.hall.u-two.east)*(two.hall.v-two.recessS)
  const exterior=4792.54874666
  close(field.faces.reduce((a,f)=>a+(f.finish==='step'?0:-.5*f.det),0),exterior,.0001)
  close(area,exterior+arcades+hallArea,.0001)
})
test('the courtyard is a finite front-facing campus batch with distinct paving, seats and soil',()=>{
  for(const a of ['normal','position','finish','color']){
    const data=court.geometry.getAttribute(a)
    assert.ok(data?.array.every(Number.isFinite),a)
  }
  const finishes=new Set(court.geometry.getAttribute('finish').array)
  for(const m of [mesh.GATEWAY_PAVING,mesh.HALL_PAVING,mesh.MULCH,mesh.ASPHALT,mesh.SANDED,mesh.ALUMINUM])
    assert.ok(finishes.has(m))
  assert.ok(court.geometry.index.count/3<51000)
})
test('no two floor triangles, including the glazed hall and north landing, overlap in plan',()=>{
  const faces=field.faces.map(({a,b,c})=>{
    const x=[a[0],b[0],c[0]],z=[a[2],b[2],c[2]]
    return {p:[a,b,c],x:Math.min(...x),r:Math.max(...x),z:Math.min(...z),d:Math.max(...z)}
  }).sort((a,b)=>a.x-b.x)
  function apart(a,b){
    for(let i=0;i<3;i++){
      const [x,,z]=a[i],[u,,v]=a[(i+1)%3]
      if(b.every(([r,,q])=>(u-x)*(q-z)-(v-z)*(r-x)>=-1e-8))return true
    }
    return false
  }
  for(let i=0;i<faces.length;i++){
    const a=faces[i]
    for(let j=i+1;j<faces.length&&faces[j].x<a.r-1e-8;j++){
      const b=faces[j]
      if(b.z>=a.d-1e-8||b.d<=a.z+1e-8)continue
      if(!apart(a.p,b.p)&&!apart(b.p,a.p))assert.fail('overlapping panels '+JSON.stringify([a.p,b.p]))
    }
  }
})

test('terrace café clears the parapet, fixed lamp posts, planter boxes and door swing',()=>{
  assert.equal(furn.deckTables.length,4)
  for(const [i,[x,z]] of furn.deckTables.entries()){
    for(let k=0;k<40;k++){
      const phi=k*Math.PI/20,[u,v]=p.toOne(x+1.49*Math.cos(phi),z+1.49*Math.sin(phi))
      assert.ok(u>one.wingCourt&&u<one.deckTip&&v>one.court&&v<one.deckEdge(u)-.12)
    }
    for(const [u,v] of one.terraceLamps??[]){
      const [a,b]=p.fromOne(u,v)
      assert.ok(Math.hypot(x-a,z-b)>1.61)
    }
    for(const {at:[u,v],size} of one.terracePlanters??[]){
      const [a,b]=p.toOne(x,z)
      assert.ok(Math.hypot(Math.max(0,Math.abs(u-a)-size/2),Math.max(0,Math.abs(v-b)-size/2))>1.31)
    }
    for(const [u,v] of furn.deckTables.slice(i+1))assert.ok(Math.hypot(u-x,v-z)>2.965)
    close(hit(x,z,19.161).point.y,18.854,.078)
  }
  const [l,r]=one.vestibule
  for(let u=l+.053;u<r;u+=.279){
    const [x,z]=p.fromOne(u,one.court+1.58)
    const [a,b]=world(x,z)
    const top=new Raycaster(new Vector3(a,19.411,b),new Vector3(0,-1,0)).intersectObject(court,false)[0]
    assert.ok(!top||top.point.y<one.deckLevel)
  }
})

test('ground furniture and memorial stay out of both glazed door paths',()=>{
  for(const [l,r] of one.hallDoors)for(let j=0;j<4;j++){
    const u=(l+r)*.5,[x,z]=p.fromOne(u,one.hallLine(u))
    const v=z+.315+.454*j
    close(hit(x,v,9.528).point.y,height(x,v),.046)
  }
  for(const [x,z] of furn.ringTables)close(hit(x,z,12.81).point.y,height(x,z)+.791)
  for(const [x,z] of details.tablets)close(hit(x,z,10).point.y,8.674)
  for(const [x,z] of furn.lowerTables)close(hit(x,z,10.022).point.y,height(x,z)+2.524,.045)
  for(const {start,end} of details.wireEnds){
    close(start[1],16.167)
    close(end[1],14.574)
    assert.ok(end[2]>start[2]+12.5)
  }
})

test('the eastern return climbs five nosings and eases out at the tree bed',()=>{
  for(const x of [17.249,18.451,20.16,23.146,26.91]){
    let previous=height(x,south.returnZ(0)-.051)
    for(let i=0;i<south.returnCount;i++){
      const v=south.returnZ(i)+.135,y=height(x,v)
      close(y,south.returnY(x,i+1),.008)
      assert.ok(y>previous&&y<previous+.143)
      close(hit(x,v,11.849).point.y,y,.013)
      previous=y
    }
  }
})

test('each brush root is on measured soil or inside one of the eight elevated boxes',()=>{
  const list=[],repeat=[]
  garden.merageCampusPlants(list)
  garden.merageCampusPlants(repeat)
  assert.deepEqual(list,repeat)
  assert.ok(list.length>340&&list.length<520)
  const boxes=one.terracePlanters??[],touched=new Set()
  const soil=field.faces.filter(f=>f.finish==='earth').map(({a,b,c})=>[a,b,c].map(([x,,v])=>[x,v]))
  for(const plant of list){
    const {x,z,w,d,top,base}=plant
    assert.ok([x,z,w,d,top,base].every(Number.isFinite))
    const [u,v]=sites.metric(p.campusGrid,x,z)
    if(plant.elevated){
      const [a,b]=p.toOne(u,v)
      const box=boxes.find(({at:[q,r],size})=>Math.max(Math.abs(q-a),Math.abs(r-b))<size*.44)
      assert.ok(box,'potted shrub is above open air')
      close(base,one.deckLevel+box.h-.07)
      continue
    }
    close(base,height(u,v),.001)
    assert.ok(plant.relative&&top<1.146)
    assert.ok(soil.some(q=>plaza.includes(q,u,v)),'root on paving at '+[u,v])
    const index=site.merageCampusBeds.findIndex(q=>plaza.includes(q.ring,u,v))
    assert.ok(index>=0,'missing bed at '+[u,v])
    touched.add(index)
  }
  assert.equal(touched.size,site.merageCampusBeds.length)
  assert.equal(list.filter(q=>q.elevated).length,boxes.length*3)
})
