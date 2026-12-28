import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},main,p,wall,base,gallery,tower,roof,letters,upper]=await modules(
  'world/surveySites','world/mesh','world/craft','world/instructional','world/instructionalPlan',
  'world/instructionalWall','world/instructionalBase','world/instructionalGallery','world/instructionalTower',
  'world/instructionalRoof','world/instructionalLetters','world/instructionalUpper')
const {instructionalGrid:grid,plan}=sites
const material=new MeshBasicMaterial({side:DoubleSide})
const batch=(draw,near)=>{
  const g=new mesh.Batch(),film=new mesh.Batch()
  if(near)draw(g,new Inscriptions(),film);else draw(g)
  return {solid:g.mesh(material),film:near?film.mesh(material):undefined}
}
const near=batch(main.instructional,true),far=batch(main.instructional,false)
const pavilion=batch(main.instructionalNorth,true),pavilionFar=batch(main.instructionalNorth,false)
const both=[near.solid,far.solid]

function close(a,b,tolerance=.006,note=''){
  assert.ok(Math.abs(a-b)<tolerance,note+' '+a+' differs from '+b)
}
// Rays use building coordinates: a point (u,v), an absolute height and a
// direction [east,up,south] on the survey grid.
function ray([u,v],y,[a,h,b],model=near.solid,range=Infinity){
  const [x,z]=plan(grid,u,v),d=new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
  return new Raycaster(new Vector3(x,y,z),d,0,range).intersectObject(model,false)[0]
}
const down=(q,top,model)=>{
  const hit=ray(q,top,[0,-1,0],model)
  assert.ok(hit,'no surface below '+q)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const outward=turn=>[-Math.sin(turn),0,Math.cos(turn)]
const inward=turn=>outward(turn).map(k=>-k)
const radial=(t,k=1)=>[k*Math.cos(t*Math.PI/180),0,k*Math.sin(t*Math.PI/180)]
const E=(s,v)=>p.wing(p.eastTurn,s,v),W=(s,v)=>p.wing(p.westTurn,s,v)
const inside=([u,v],ring)=>ring.reduce((odd,[a,b],i)=>{
  const [c,d]=ring[(i+ring.length-1)%ring.length]
  return (b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a?!odd:odd
},false)

test('registration keeps one grid, two surveys and the measured levels',()=>{
  const a=sites.surveys['610'],b=sites.surveys['157979896']
  assert.equal(a.axis,grid);assert.equal(b.axis,grid)
  assert.equal(a.groundWalls,p.instructionalWalls);assert.equal(b.groundWalls,p.northWalls)
  close(a.top,roof.airHandler.top,.05);close(b.top,p.northCoping,.01)
  assert.ok(a.base<=p.plaza&&a.roof===p.deck)
})

test('every curved wall has the same centre and meets the wings at a corner',()=>{
  for(const m of both){
    for(const [r,ts,y,k] of [[p.arc.park,[-98,-90,-72,-60],10.95,1],[p.arc.plaza,[-106.4,-104.2,-55.5,-54],10.95,-1],
      [p.arc.screenPark,[-95,-80,-65],17,1],[p.arc.screenPlaza,[-95,-80,-66],17,-1]])for(const t of ts){
      const from=r+4*k,hit=ray(p.polar(from,t),y,radial(t,-k),m)
      close(from-k*hit.distance,r,.05,'arc at '+t)
    }
    for(const t of [-60,-56,-52])close(83-ray(p.polar(83,t),-1.35,radial(t,-1),m).distance,p.arc.hall,.05)
  }
  // The facades turn by more than ten degrees; no arc is tangent to a wing.
  const walls=upper.ringOf(upper.upperWalls(new mesh.Batch(),true))
  for(const w of walls)assert.ok(Math.abs(Math.atan(w.left)*2)>.17,'tangent corner')
})

test('mitred copings are continuous through all eight corners',()=>{
  const walls=upper.ringOf(upper.upperWalls(new mesh.Batch(),true))
  for(const m of both)for(const [i,w] of walls.entries()){
    const next=walls[(i+1)%8],a=w.at(w.length,0,-.15),b=next.at(0,0,-.15)
    assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<1e-6,'open corner '+i)
    // Sample both sides of the joint, five centimetres along each wall.
    for(const q of [w.at(w.length-.05,0,-.15),next.at(.05,0,-.15)]){
      const hit=new Raycaster(new Vector3(q[0],30,q[2]),new Vector3(0,-1,0)).intersectObject(m,false)[0]
      close(hit.point.y,p.coping,.02,'coping '+i)
    }
  }
})

test('roof membrane, enclosure, plant and low roofs match their surveyed heights in both meshes',()=>{
  for(const m of both){
    for(const [k,f] of [[2,.5],[3,.5],[5,.35],[18,.2],[21,.5],[22,.65]]){
      const [a,b]=roof.section(k)
      close(down([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],25,m),roof.fall(k,f),.04)
    }
    close(down([roof.airHandler.u+1,roof.airHandler.v],25,m),18.84,.04)
    close(down(p.polar(46.2,-85),25,m),18.12,.06)
    close(down(p.polar(p.arc.screenPlaza+.2,-80),25,m),p.screenTop,.02)
    close(down([-22.6,7.6],25,m),p.penthouse,.08)
    close(down(p.polar(70,-60),25,m),p.hallRoof,.01)
    close(down(E(36,17),25,m),p.loggiaRoof,.01);close(down(W(-37,23),25,m),p.loggiaRoof,.01)
  }
  for(const m of [pavilion.solid,pavilionFar.solid])close(down([-52,-36],25,m),p.northRoof,.01)
})

test('window glass is recessed in real openings on every elevation',()=>{
  const out=outward(p.eastTurn),into=inward(p.eastTurn),wout=outward(p.westTurn),winto=inward(p.westTurn)
  const cases=[
    [E(p.axes.eastOuter.wide[4],p.east.outer+3),into,8.9,3],[E(p.axes.eastOuter.narrow[5],p.east.outer+3),into,12.6,3],
    [E(p.axes.eastInner.wide[2],p.east.inner-3),out,8.9,3],[W(p.axes.westOuter.wide[3],p.west.outer+4),winto,8.9,4],
    [W(p.axes.westOuter.wide[3],p.west.outer+4.1),winto,1.5,4],[W(p.axes.westInner.wide[1],p.west.inner-3),wout,8.9,3],
    ...[-96.85,-66.85].map(t=>[p.polar(p.arc.park+3,t),radial(t,-1),8.9,3]),
    [p.polar(p.arc.park+3,-89.35),radial(-89.35,-1),-2.6,3],
  ]
  for(const m of both)for(const [q,d,y,range] of cases){
    const hit=ray(q,y,d,m)
    assert.equal(finish(hit),mesh.GLASS,'no glass at '+[q,y])
    assert.ok(hit.distance>range+.08&&hit.distance<range+.16,'glass depth '+(hit.distance-range))
  }
  // Brick, not glass, fills the pier half a bay away.
  const pier=ray(E(p.axes.eastOuter.wide[4]+p.bay/2,p.east.outer+3),8.9,into)
  assert.equal(finish(pier),mesh.BUFF_BLOCK);close(pier.distance,3,.01)
})

test('the ring-road arcade has fourteen open bays with its rooms two metres behind',()=>{
  const v=p.east.outer+p.proud,into=inward(p.eastTurn)
  assert.equal(p.streetOpenings.length,14)
  for(const m of both){
    for(const s of p.streetOpenings.slice(1,6)){
      const hit=ray(E(s,v+2),1.9,into,m)
      assert.ok(hit.distance>2+1.95&&hit.distance<2+2.35,'bay '+s+' is blocked at '+hit.distance)
    }
    for(let k=1;k<12;k++)assert.ok(ray(E(p.eastPier+p.bay*k,v+2),1.35,into,m).distance<1.8)
  }
  for(const s of p.streetOpenings)for(const d of [.5,-.4,-1,-1.6])
    assert.ok(!p.instructionalWalls.some(r=>inside(E(s,v+d),r)),'closed bay '+s)
  // A person on the pavement sees through the lobby glass to the far doors.
  const seen=ray(E(19.63,v+2),.4,into),glass=ray(E(19.63,v+2),.4,into,near.film)
  assert.ok(seen.distance>glass.distance+2)
  assert.equal(finish(glass),mesh.SMOKED_GLASS)
})

test('the east portico stands free of the tower with open sky behind it',()=>{
  for(const m of both){
    for(const t of [-47.5,-45,-42.6])close(down(p.polar(74.9,t),30,m),base.streetFloor,.01)
    close(down(p.polar(76.3,-45),30,m),p.base,.04)
  }
  for(const t of [-41.27,-43.57])assert.ok(ray(p.polar(80,t),1,radial(t,-1)).distance>5,'closed portico bay')
})

test('the entrance passage falls 3.65 m and stays open from plaza to park',()=>{
  const mid=(p.porch.passage[0]+p.porch.passage[1])/2
  for(const m of both){
    const hit=ray(p.polar(57,mid),2.4,radial(mid,-1),m,25)
    assert.ok(!hit,'passage is blocked '+hit?.distance)
    close(down(p.polar(52,mid),5,m),p.park,.05)
    close(down(p.polar(40,mid),3,m),gallery.porchFloor,.01)
  }
  for(let r=31;r<54;r+=.5)for(const t of [-78,mid,-82])
    assert.ok(!p.instructionalWalls.some(q=>inside(p.polar(r,t),q)),'collision at '+[r,t])
  const {foot,top,n}=gallery.passageStair
  assert.ok((top-foot)/n>.16&&(top-foot)/n<.18)
  let last=-9
  for(let r=50.4;r>44.2;r-=.31){
    const y=down(p.polar(r,mid+1),4)
    assert.ok(y>last+.05&&y<last+(last<-8?99:.45),'uneven stair at '+r)
    last=y
  }
})

test('three plaza galleries are three metres deep between solid ends',()=>{
  for(const m of both)for(const y of p.floors){
    // Bearings avoid the four round columns.
    for(const t of [-95,-80,-65.5]){
      const hit=ray(p.polar(33.9,t),y+1.5,radial(t),m)
      assert.ok(hit.distance>3.4,'shallow gallery '+[t,y,hit.distance])
      close(down(p.polar(36.4,t),y+1.4,m),y,.01)
    }
    close(ray(p.polar(33.5,-105.5),y+1.95,radial(-105.5),m).distance,p.arc.plaza-33.5,.05)
  }
  // The round columns stand on the axes of the piers, so start behind those.
  for(const t of p.gallery.columns)close(ray(p.polar(33.3,t),6.6,radial(t)).distance,p.canopy.columns-.25-33.3,.02)
})

test('the entrance canopy is clear glass nearby and keeps its outline at a distance',()=>{
  const pane=near.film.geometry.getAttribute('finish')
  assert.ok(Array.from(pane.array).filter(x=>x===mesh.RAIL_GLASS).length>6*3*4*4)
  for(const t of [-98.4,-80.8,-61.9])for(const r of [30.9,33.6]){
    close(down(p.polar(r,t),14,near.film),p.canopyTop-.03,.01)
    close(down(p.polar(r,t),14,far.solid),p.canopyTop-.03,.05)
  }
  for(const m of [near.film,far.solid]){
    close(down(p.polar(31.2,-66),10,m),p.lowCanopy.top-.03,.05)
    // The two low roofs leave the axis of the passage clear.
    assert.ok(!ray(p.polar(31.2,-79.9),10,[0,-1,0],m,8))
  }
  for(let i=0;i<p.canopy.bays;i++)for(const m of both){
    const t=p.canopyBearing(i),hit=ray(p.polar(28,t),5.5,radial(t),m)
    close(hit.distance,p.canopy.piers-.44-28,.01)
  }
})

test('stair towers are open, with columned loggias above them',()=>{
  const towers=tower.towers(new mesh.Batch(),true)
  for(const t of towers){
    assert.equal(t.columns.length,6)
    for(const [i,w] of t.walls.entries()){
      const place=(u,v)=>{const q=w.at(u,0,v);return p.along(0,[...unplan(q)])}
      for(const h of t.holes[i])for(const m of both){
        const u=(h.a+h.b)/2+.25,hit=toward(w,u,7,2,m)
        assert.ok(!hit||hit.distance>2+tower.shell+.3,'tower opening is closed')
      }
      // The masonry below the loggia is solid beside the openings.
      const solid=t.holes[i].length?t.holes[i][0].b+.4:w.length*.5
      if(solid<w.length-.1)close(toward(w,solid,10.9,2,near.solid).distance,2,.03)
      assert.ok(place(0,0))
    }
    for(const [i,u] of t.columns)for(const m of both)
      close(toward(t.walls[i],u,13,2,m).distance,2+.36-.25,.05)
  }
  // Between the columns one looks straight through the west corner.
  const w=towers[1].walls[1],[[,a],[,b]]=[towers[1].columns[3],towers[1].columns[4]]
  assert.ok(toward(w,(a+b)/2,13.2,2,near.solid).distance>4)
})
const unplan=([x,,z])=>{
  const dx=x-grid.x,dz=z-grid.z
  return [dx*grid.c+dz*grid.s,dz*grid.c-dx*grid.s]
}
function toward(w,u,y,back,model){
  const s=w.turn(u),a=s.at(0,y,back),b=s.at(0,y,back-1)
  return new Raycaster(new Vector3(...a),new Vector3(b[0]-a[0],0,b[2]-a[2])).intersectObject(model,false)[0]
}

test('the north pavilion is concentric, two storeys high and reaches the falling lawn',()=>{
  for(const m of [pavilion.solid,pavilionFar.solid]){
    for(let k=0;k<6;k++){
      const t=-105.66-1.85*k
      for(const y of [1.2,-2.5]){
        const hit=ray(p.polar(p.arc.north+3,t),y,radial(t,-1),m)
        assert.equal(finish(hit),mesh.GLASS);close(hit.distance,3.12,.04)
      }
    }
    for(const [t,y] of [[-104.9,-7],[-110.5,-6.3],[-115.9,-5]])
      assert.ok(ray(p.polar(p.arc.north+3,t),y,radial(t,-1),m).distance<3.01,'no foot below grade')
  }
  assert.ok(!p.instructionalWalls.some(r=>r.some(q=>inside(q,p.northPlan))),'walls overlap')
})

test('the raised name and both numbers sit on the striped base',()=>{
  const v=p.east.outer+p.proud,start=p.meet(p.eastTurn,v,p.arc.plaza-p.proud,1),{from,length,y,cap}=main.nameLine
  const count=(m,a,b,lo,hi,side)=>{
    const pos=m.geometry.getAttribute('position'),f=m.geometry.getAttribute('finish')
    let n=0,left=Infinity,right=-Infinity
    for(let i=0;i<pos.count;i++){
      if(f.getX(i)!==mesh.BRONZE)continue
      const q=side(unplan([pos.getX(i),0,pos.getZ(i)])),h=pos.getY(i)
      if(q<a||q>b||h<lo||h>hi)continue
      n++;left=Math.min(left,q);right=Math.max(right,q)
    }
    return {n,left,right}
  }
  const s=q=>p.along(p.eastTurn,q)[0]
  const name=count(near.solid,start,start+8,y-.02,y+cap+.02,s)
  assert.ok(name.n>1500);close(name.left,start+from,.02);close(name.right,start+from+length,.03)
  const number=count(near.solid,main.numberAt-.1,main.numberAt+.8,3.5,3.8,s)
  assert.ok(number.n>100);close(number.right-number.left,.45,.02)
  assert.ok(count(pavilion.solid,-Infinity,Infinity,3.5,3.8,s).n>100)
  assert.ok(!Array.from(far.solid.geometry.getAttribute('finish').array).includes(mesh.BRONZE))
  for(const c of 'HUMANITIESINSTRUCTIONALBUILDING610')assert.ok(letters.glyphWidth(c)>30,'missing glyph '+c)
})

test('meshes stay finite, light and free of degenerate far detail',()=>{
  const size=m=>m.geometry.index.count/3
  assert.ok(size(near.solid)+size(pavilion.solid)<125e3)
  assert.ok(size(far.solid)+size(pavilionFar.solid)<18e3)
  for(const m of [near.solid,near.film,far.solid,pavilion.solid,pavilionFar.solid])
    for(const name of ['position','normal','uv'])
      assert.ok(m.geometry.getAttribute(name).array.every(Number.isFinite),name)
  // Five course modules make one storey, and pilasters repeat the wall's.
  close(wall.stripe.pitch*5,p.storey,1e-9)
  assert.deepEqual(wall.bands(.5,3.9).slice(0,3).map(y=>+y.toFixed(3)),[3.4,3.2,2.668])
  for(const y of wall.bands(.5,3.4))assert.ok(wall.bands(.5,3.9).some(q=>Math.abs(q-y)<1e-9))
})
