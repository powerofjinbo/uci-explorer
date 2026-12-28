import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{merageTwo},hall,wall,arcade,letters]=await modules(
  'world/surveySites','world/mesh','world/craft','world/merageTwo','world/merageTwoPlan',
  'world/merageTwoWall','world/merageTwoArcade','world/merageTwoLetters')
const {merageTwoGrid:grid,plan}=sites
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
merageTwo(solid,new Inscriptions(),film)
merageTwo(distant)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
const NORTH=[0,0,-1],SOUTH=[0,0,1],EAST=[1,0,0],WEST=[-1,0,0],DOWN=[0,-1,0],UP=[0,1,0]
function close(a,b,tolerance=.006,label=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+label)
}
function ray(u,v,y,[a,h,b],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
function down(u,v,top=45,model=near){
  const hit=ray(u,v,top,DOWN,model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const facing=(hit,d)=>hit.face.normal.dot(new Vector3(grid.c*d[0]-grid.s*d[2],d[1],grid.s*d[0]+grid.c*d[2]))<0
const count=m=>(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3

test('both tile slopes follow the fitted planes and meet two gables',()=>{
  for(const m of [near,far])for(const u of [-25,-11.7,3.1,14.8,25.9])for(const v of [-7.9,-5.3,-2.6,2.7,5.4,8]){
    const y=down(u,v,45,m)
    close(y,hall.roofY(v),m===near?.031:.012,'at '+[u,v])
  }
  assert.equal(finish(ray(3,4,45,DOWN)),mesh.PANTILES)
  // Gables, not hips: the ridge runs level to both ends.
  for(const m of [near,far])for(const u of [-26.2,0,26,28.4])close(down(u,0,45,m),hall.ridge,.05)
})
test('the near slope has 26 stepped courses and a clear gutter line',()=>{
  const steps=[]
  let last=down(4,.31)
  for(let v=.32;v<8.3;v+=.01){
    const y=down(4,v)
    if(last-y>.02)steps.push(v)
    last=y
  }
  assert.ok(steps.length>=24&&steps.length<=26,steps.length+' courses')
  const pitch=(steps.at(-1)-steps[0])/(steps.length-1)*Math.hypot(1,hall.pitch)
  close(pitch,.364,.006)
  for(const m of [near,far])for(const k of [-1,1])close(down(9,k*8.5,45,m),hall.roofY(hall.tileEdge)+.07,.02)
})
test('the shoulder roofs, metal lip and low hall roofs keep their measured levels',()=>{
  for(const m of [near,far])for(const k of [-1,1]){
    for(const u of [-20,1,22])close(down(u,k*9.2,45,m),hall.shoulder.y,.03)
    close(down(5,k*10.05,45,m),hall.shoulder.lip)
    close(down(27.2,k*6.4,45,m),19.62)
  }
})
test('nine windows a side repeat at 6.096 m and stay recessed behind the plaster',()=>{
  close(hall.step,20*.3048,1e-9)
  for(const m of [near,far]){
    const glass=m===near?glazing:far
    for(const [v,d,k,rows] of [[-20,SOUTH,-1,[hall.lower,hall.upper]],[20,NORTH,1,[hall.upper]]])for(const {y,top} of rows){
      for(const c of hall.bays){
        const u=c+(c<0?.35:-.35),h=(y+top)/2-.25
        const pane=ray(u,v,h,d,glass)
        assert.equal(finish(pane),m===near?mesh.SMOKED_GLASS:mesh.GLASS)
        close(20-pane.distance,10-wall.reveal,.002)
      }
      for(const c of hall.pierLines)close(20-ray(c,v,y+.7,d,m).distance,10,.004)
      // Openings end 2.06 m from the bay centre.
      close(20-ray(hall.half+.08,v,y+.4,d,m).distance,10,.004)
      close(20-ray(hall.half-.03,v,y+.4,d,glass).distance,10-wall.reveal,.002)
      close(20-ray(2,v,top-.01,d,m).distance,10+wall.hoodOut,.004,'hood on side '+k)
    }
  }
  // The south wall is blank at the second level.
  for(const m of [near,far])close(20-ray(0,20,14.9,NORTH,m).distance,10,.01)
})
test('the glass is transparent nearby, with rooms behind it, and opaque in the distance',()=>{
  for(const [u,v,y,d] of [[.4,-20,12.3,SOUTH],[-12.6,20,16.5,NORTH],[-40,3.4,16.5,EAST],[45,2,17.5,WEST],[-6,-20,20.9,SOUTH]]){
    const pane=ray(u,v,y,d,glazing),room=ray(u,v,y,d)
    assert.equal(finish(pane),mesh.SMOKED_GLASS)
    assert.ok(room.distance>pane.distance+.9,'no depth behind glass at '+[u,v,y])
    assert.ok(facing(room,d),'reversed face behind glass at '+[u,v,y])
    assert.equal(finish(ray(u,v,y,d,far)),mesh.GLASS)
  }
})
test('both arcades are open at different grades, with nine piers and real floors',()=>{
  close(hall.terrace-hall.court,4.09,.001)
  for(const m of [near,far])for(const [k,s] of arcade.arcades.entries()){
    const sign=k?1:-1,front=k?hall.pierS:hall.pierN
    for(const u of hall.pierLines){
      const inside=sign*8.8
      close(down(u,inside,s.floor+1.5,m),s.floor)
      close(ray(u,inside,s.floor+1.5,UP,m).point.y,s.ceiling,.05)
      // Nothing blocks the way in between two piers.
      const wall0=ray(u-1,sign*20,s.floor+1,k?NORTH:SOUTH,m)
      const pane=ray(u-1,sign*20,s.floor+1,k?NORTH:SOUTH,m===near?glazing:far)
      assert.ok(Math.min(wall0.distance,pane.distance)>20-Math.abs(s.back)-.01)
    }
    for(const c of hall.bays){
      const u=c+(c<0?.3:-.3),pier=ray(u,sign*20,s.floor+1.4,k?NORTH:SOUTH,m)
      assert.equal(finish(pier),mesh.GRANITE)
      close(20-pier.distance,Math.max(...front.map(Math.abs)),.02)
    }
  }
})
test('every doorway has a level threshold, and the other storefronts keep their sill',()=>{
  for(const m of [near,far])for(const s of arcade.arcades)for(const [i,u] of hall.pierLines.entries()){
    const line=s.back+(s.back>0?-.12:.12)
    // Probe just inside, just outside and well clear of the closed leaves.
    // The distant mesh has no room behind its opaque glass.
    for(const off of [-.5,.5])for(const d of m===near?[-.06,.1,.4]:[.1,.4]){
      const v=line+(s.back>0?d:-d),y=down(u+off,v,s.floor+.3,m)
      if(arcade.doorBays.includes(i)||d>0)
        assert.ok(y-s.floor>-.001&&y-s.floor<.0135,'step at '+[u+off,v,y])
    }
    const sill=ray(u+1.5,line+(s.back>0?.01:-.01),s.floor+.3,DOWN,m).point.y
    close(sill,s.floor+.1)
  }
})
test('the floor of the stair hall stops where its south corner is undercut',()=>{
  for(const m of [near,far]){
    close(down(27.3,7.3,12,m),hall.terrace)
    close(ray(27.3,7.3,12,UP,m).point.y,hall.soffitS,.03)
    const solid0=ray(45,6.5,11.2,WEST,m),open=ray(45,7.4,11.2,WEST,m)
    close(45-solid0.distance,hall.hall.u,.004)
    assert.ok(!open||45-open.distance<26.2)
  }
})
test('three glazed tiers light the east hall, and its stair climbs in equal risers',()=>{
  for(const m of [near,far])for(const {y,top} of hall.hallGlass)for(const v of [-4.3,-1.35,3.2]){
    const pane=ray(45,v,(y+top)/2+.2,WEST,m===near?glazing:far)
    close(45-pane.distance,hall.hall.u-wall.reveal,.002)
  }
  const mid=(hall.east+hall.hall.u)/2+.02,levels=[]
  for(let i=0;i<12;i++)levels.push(down(mid-.52,-1.74+(i+.5)*.29,hall.storeys[1]+2.6))
  for(let i=1;i<12;i++)close(levels[i]-levels[i-1],2.045/12,.002)
  close(levels[11],hall.terrace+2.045,.002)
})
test('the west end opens at the tiled alcove and carries the gable window',()=>{
  for(const m of [near,far]){
    const tile=ray(-40,-9.2,8.2,EAST,m),face=ray(-40,-3,8.9,EAST,m)
    assert.equal(finish(tile),mesh.CHECK_TILE)
    close(tile.distance,40+hall.chequer.u,.004)
    close(face.distance,40+hall.west,.004)
    assert.equal(finish(ray(-40,-5.5,8,EAST,m)),mesh.GRANITE)
    close(down(-25.8,-7,8.5,m),hall.chequer.ledge)
    const pane=ray(-40,.3,21.5,EAST,m===near?glazing:far)
    close(pane.distance,40+hall.west+wall.reveal,.002)
  }
})
test('the raised name is drawn twice from complete letters',()=>{
  const batch=new mesh.Batch()
  const {north:sign,west:side}=hall.titles
  for(const s of [sign,side])assert.deepEqual(s.rows.map(r=>r.text),['THE PAUL MERAGE','SCHOOL OF BUSINESS'])
  // Both rows clear the navy course above, and the lower hood below.
  assert.ok(side.rows[0].y+side.h<hall.upper.y-.11&&sign.rows[0].y+sign.h<hall.upper.y-.11)
  assert.ok(sign.rows[1].y>hall.lower.top+.1)
  merageTwo(batch)
  const bronze=m=>{
    const f=m.geometry.getAttribute('finish'),p=m.geometry.getAttribute('position'),out=[]
    const [ox,oz]=plan(grid,0,0)
    for(let i=0;i<f.count;i++)if(f.getX(i)===mesh.BRONZE){
      const x=p.getX(i)-ox,z=p.getZ(i)-oz
      out.push([x*grid.c+z*grid.s,z*grid.c-x*grid.s,p.getY(i)])
    }
    return out
  }
  const points=bronze(near),north=points.filter(p=>p[1]<-9.99),west=points.filter(p=>p[0]<-26.09)
  assert.equal(points.length,north.length+west.length)
  assert.equal(north.length,west.length)
  for(const {text,y,w} of sign.rows){
    const row=north.filter(p=>p[2]>y-.03&&p[2]<y+sign.h+.03),us=row.map(p=>p[0])
    close(Math.max(...us)-Math.min(...us),w,.03,text)
    close((Math.max(...us)+Math.min(...us))/2,sign.at,.02)
    // Count the letters from the clear gaps between them along the wall.
    const at=[...new Set(us.map(u=>Math.round(u*1000)))].sort((a,b)=>a-b)
    const filled=new Uint8Array(6000),base=at[0]
    const p=near.geometry.getAttribute('position'),f=near.geometry.getAttribute('finish')
    const ix=near.geometry.index?.array??Uint32Array.from({length:p.count},(_,i)=>i),[ox,oz]=plan(grid,0,0)
    for(let i=0;i<ix.length;i+=3){
      if(f.getX(ix[i])!==mesh.BRONZE)continue
      const q=[0,1,2].map(j=>{
        const x=p.getX(ix[i+j])-ox,z=p.getZ(ix[i+j])-oz
        return [x*grid.c+z*grid.s,z*grid.c-x*grid.s,p.getY(ix[i+j])]
      })
      if(q.some(a=>a[1]>-9.99||a[2]<y-.03||a[2]>y+sign.h+.03))continue
      const v=q.map(a=>Math.round(a[0]*1000)-base)
      filled.fill(1,Math.max(0,Math.min(...v)),Math.max(...v)+1)
    }
    let runs=0
    for(let i=0;i<filled.length;i++)if(filled[i]&&!filled[i-1])runs++
    assert.equal(runs,text.replaceAll(' ','').length,text)
  }
  assert.ok(Math.min(...north.map(p=>p[1]))>=hall.north-letters.letterDepth-.005)
  // Far mesh leaves the lettering to the near one.
  assert.equal(bronze(batch.mesh(mat)).length,0)
})
test('no bridge or canopy crosses the court from the north wall',()=>{
  for(const m of [near,far])for(let u=-25;u<26;u+=3.4)for(const v of [-11.2,-13,-16])
    assert.equal(ray(u,v,45,DOWN,m),undefined,'surface over the court at '+[u,v])
})
test('faces seen from outside point outwards in both meshes',()=>{
  for(const m of [near,far]){
    for(let u=-25.7;u<28;u+=2.33)for(let y=7;y<26;y+=1.43)for(const [v,d] of [[-30,SOUTH],[30,NORTH]]){
      if(d===NORTH&&y<10.6)continue
      const hit=ray(u,v,y,d,m)
      if(hit)assert.ok(facing(hit,d),'reversed at '+[u,v,y])
    }
    for(let v=-9.7;v<10;v+=1.31)for(let y=7;y<26;y+=1.43)for(const [u,d] of [[-40,EAST],[60,WEST]]){
      if(v>6.9&&y<10.6)continue
      const hit=ray(u,v,y,d,m)
      if(hit)assert.ok(facing(hit,d),'reversed at '+[u,v,y])
    }
  }
})
test('registration carries the measured outline, levels and walls at grade',()=>{
  const survey=sites.surveys['221']
  assert.equal(survey.axis,grid)
  close(grid.x,432.602);close(grid.z,-81.069);close(grid.angle,-.1352,1e-9)
  assert.equal(survey.base,hall.court)
  assert.ok(survey.top>=hall.ridge&&survey.top<hall.ridge+.2)
  assert.deepEqual(survey.outline,hall.merageTwoOutline)
  assert.deepEqual(survey.groundWalls,hall.merageTwoWalls)
  const inside=(u,v)=>survey.groundWalls.some(r=>{
    let hit=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,b]=r[i],[c,d]=r[j]
      if(b>v!==d>v&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit
    }
    return hit
  })
  // Arcades are walkable, and the piers and rooms are not.
  for(const u of hall.pierLines){
    assert.ok(!inside(u,-8.8)&&!inside(u,-9.6)&&!inside(u,8.1)&&!inside(u,9.6))
    assert.ok(inside(u,-7)&&inside(u,6))
  }
  for(const u of hall.bays.slice(1,-1))assert.ok(inside(u,-9.6)&&inside(u,9.6))
})
test('the distant mesh stays light',()=>{
  assert.ok(count(far)<4000,count(far)+' far triangles')
  assert.ok(count(near)<40000,count(near)+' near triangles')
  for(const m of [near,far,glazing])
    assert.ok(Array.from(m.geometry.getAttribute('position').array).every(Number.isFinite))
})
