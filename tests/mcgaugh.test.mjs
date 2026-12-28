import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, FrontSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { createCampus, modules } from './load.mjs'

const [{Campus},sites,mesh,{Inscriptions},{mcgaugh},hall,{bayRoof}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/mcgaugh',
  'world/mcgaughPlan','world/mcgaughBays')
const {mcgaughGrid:grid,plan,metric,surveys}=sites
const world=createCampus(Campus)
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
mcgaugh(solid,new Inscriptions(),film)
mcgaugh(distant)
const both=new MeshBasicMaterial({side:DoubleSide}),front=new MeshBasicMaterial({side:FrontSide})
const near=solid.mesh(both),far=distant.mesh(both),glazing=film.mesh(both)
const outside=solid.mesh(front),outsideFar=distant.mesh(front)
const models=[near,far]
function close(a,b,tolerance=.01,note=''){
  assert.ok(Math.abs(a-b)<tolerance,`${note} ${a} differs from ${b}`)
}
function ray(u,v,y,[du,dy,dv],model=near){
  const [x,z]=plan(grid,u,v)
  const d=new Vector3(grid.c*du-grid.s*dv,dy,grid.s*du+grid.c*dv).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)[0]
}
function down(u,v,top=60,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,`no surface at ${u}, ${v}`)
  return hit.point.y
}
// The plan coordinate of the first surface met along one grid direction.
function plane(u,v,y,dir,model=near){
  const hit=ray(u,v,y,dir,model)
  assert.ok(hit,`no wall from ${u}, ${v} at ${y}`)
  return metric(grid,hit.point.x,hit.point.z)[dir[0]?0:1]
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const {nw,se,westBar,eastBar,storey,barFace}=hall

test('two limestone bars slip past each other by four metres in plan',()=>{
  close(westBar.n-eastBar.n,3.97,.03)
  close(westBar.s-eastBar.s,3.98,.03)
  for(const m of models){
    close(plane(-19.8,-3,11.2,[1,0,0],m),barFace(westBar,-1),.02,'west face')
    close(plane(-4,-35.5,15,[-1,0,0],m),barFace(eastBar,1)-.04,.24,'east drum')
    for(const [bar,v,dv] of [[westBar,36,-1],[eastBar,-46,1]]){
      const tip=dv<0?bar.s+bar.r:bar.n-bar.r
      close(plane(bar.u,v,20,[0,0,dv],m),tip,.02,'drum tip')
    }
  }
})
test('each round end is a faceted half cylinder of constant radius',()=>{
  const low=hall.westBar.r*Math.cos(Math.PI/hall.facets/2)-.006
  for(const m of models)for(const [bar,centre,side] of [[westBar,westBar.s,1],[eastBar,eastBar.n,-1]])
    for(const degrees of [12,31,49,68,90,113,131,149,168]){
      const a=side*degrees*Math.PI/180,u=bar.u+7*Math.cos(a),v=centre+7*Math.sin(a)
      if(bar===westBar&&u>-12)continue
      const hit=ray(u,v,29.2,[-Math.cos(a),0,-Math.sin(a)],m)
      const radius=7-hit.distance
      assert.ok(radius>low&&radius<bar.r+.006,`radius ${radius} at ${degrees}`)
    }
})
test('four and five storey wings meet at different parapet heights',()=>{
  for(const m of models){
    close(down(-30,-12,60,m),nw.roof,.01,'north-west roof')
    // The aisle between the west and east arrays leaves the membrane open.
    close(down(20,4.4,60,m),se.roof,.01,'south-east roof')
    close(down(40.2,24.6,60,m),se.roof,.01,'south-east corner')
    close(down(-18,10,60,m),westBar.roof,.01,'west bar')
    close(down(westBar.u-westBar.r+.1,5,60,m),westBar.cap,.01,'west coping')
    close(down(eastBar.u,20,60,m),eastBar.roof,.01,'east bar')
    close(down(eastBar.u-eastBar.r+.1,-10,60,m),eastBar.cap,.01,'east coping')
    close(down(-10.8,5.4,60,m),hall.well.floor,.01,'fan court')
  }
  close(se.roof-nw.roof,storey,.003)
})
test('windows, spandrels and corrugated tubes keep three separate depths',()=>{
  for(const m of models)for(let k=0;k<3;k++){
    const y=k*storey
    // The south face of the longer wing, through the centre of a light.
    const u=se.west+1.55+3*hall.module+.35
    const glass=ray(u,40,15.8+y,[0,0,-1],m)
    assert.equal(finish(glass),mesh.GLASS)
    close(metric(grid,glass.point.x,glass.point.z)[1],se.south-hall.glassInset,.01,'glass')
    close(plane(u,40,14.6+y,[0,0,-1],m),se.south,.01,'spandrel')
    close(plane(u,40,hall.tube.y+y,[0,0,-1],m),se.south+hall.tube.out+hall.tube.r,.02,'tube')
  }
  close(plane(-30,-50,11.3,[0,0,1]),nw.north+hall.baseInset,.08,'ground glass')
})
test('stone openings are cut through a second shallow recess',()=>{
  const face=barFace(westBar,-1)
  for(const m of models)for(let k=0;k<4;k++){
    const y=16+k*storey,u=face-6
    const window=ray(u,hall.westWindows+.5*hall.windowPitch,y,[1,0,0],m)
    assert.equal(finish(window),mesh.GLASS)
    close(window.distance-6,hall.recess.glass,.01,'glass depth')
    close(plane(u,hall.westWindows,y,[1,0,0],m)-face,hall.recess.depth,.01,'pier')
  }
  const portal=ray(face-4,hall.westWindows-.6,11,[1,0,0])
  assert.ok(portal.distance-4>hall.portalDepth-.15,'the main door is recessed')
})
test('the main thresholds share one level and the ground is not above them',()=>{
  for(const [u,v] of [[barFace(westBar,-1)+1,hall.westWindows],[barFace(eastBar,1)-1,hall.eastWindows]]){
    close(down(u,v,11.6),hall.ground,.03,'threshold')
    assert.ok(world.surface(...plan(grid,u,v))<hall.ground+.35)
    // Collision leaves both recessed lobbies open but closes the stone.
    assert.equal(world.obstacle(...plan(grid,u,v),.3,hall.ground),undefined)
    assert.equal(world.obstacle(...plan(grid,u,v+4.2),.3,hall.ground)?.building?.c,'503')
  }
})
test('the green screen closes the notch in front of a recessed curtain wall',()=>{
  const {notch}=hall,mid=(notch.slot[0]+notch.slot[1])/2
  for(const m of models){
    close(plane(19.2,40,20,[0,0,-1],m),se.south,.01,'screen')
    // No return may project in front of the sheet at either side.
    for(const v of [se.south+.03,se.north-.03])for(const y of [17.4,20.4,24.4]){
      const hit=ray(notch.west-6,v,y,[1,0,0],m)
      assert.ok(!hit||hit.distance>17,`a return projects from the sheet at ${v}, ${y}`)
    }
    const back=ray(mid,40,20.6,[0,0,-1],m)
    close(metric(grid,back.point.x,back.point.z)[1],se.south-notch.depth-hall.glassInset,.09,'curtain wall')
    close(down(19.2,28.2,29,m),notch.high,.01,'top of screen')
    // On either front the parapet steps back by the depth of the notch.
    for(const [from,dv,face] of [[40,-1,se.south],[-20,1,se.north]]){
      close(plane(10,from,32,[0,0,dv],m),face+dv*hall.crownInset,.01,'parapet')
      close(plane(20.9,from,32,[0,0,dv],m),face+dv*(hall.crownInset+notch.depth),.01,'notch parapet')
    }
  }
})
test('both full-height bays are splayed and roll back into the roof',()=>{
  const {bay}=hall
  for(const m of models)for(const [b,dir] of [[hall.westBay,1],[hall.eastBay,-1]]){
    const u=b.u-dir*bay.out
    for(const y of [12,19,b.top-1.6])
      close(plane(u-dir*5,b.v+.2,y,[dir,0,0],m),u,.09,'bay front')
    for(const q of [.35,.8,1.6])
      close(down(u+dir*q,b.v+.2,60,m),bayRoof(b.top,q),.075,'bay crown')
    // At half depth each splayed return has moved half way outwards.
    const v=b.v+hall.bayHalf(1.18)
    close(plane(u+dir*1.18,b.v+15,20,[0,0,-1],m),v,.1,'splay')
  }
})
test('plenums, flues, solar rows and the roof mast sit on measured planes',()=>{
  for(const m of models){
    close(down(-40.4,-20,60,m),30.45,.02,'west plenum')
    close(down(48,11.9,60,m),35,.02,'east plenum')
    for(const [v,top] of hall.flues)close(down(-8,v,60,m),top,.05,'flue '+v)
    for(const row of hall.solar)for(const [a,b] of row.spans){
      const t=.41
      close(down((a+b)/2,row.v+t*row.d,60,m),hall.solarHigh+(hall.solarLow-hall.solarHigh)*t,.02,'solar')
    }
  }
})
test('visible faces have outward winding and finite unit normals',()=>{
  for(const [m,open] of [[near,outside],[far,outsideFar]]){
    const n=m.geometry.getAttribute('normal')
    for(let i=0;i<n.count;i++){
      const l=Math.hypot(n.getX(i),n.getY(i),n.getZ(i))
      assert.ok(Math.abs(l-1)<.002,`normal ${i} has length ${l}`)
    }
    // A front-side ray must stop on the same surface as a two-sided ray.
    let count=0
    const heights=[10.8,13.4,14.6,16,17.1,20.3,24.7,26.5,29,31.2,34,36.4]
    for(const [axis,from,to,step] of [[0,-60,66,1.93],[1,-45,36,1.87]])for(const sign of [1,-1]){
      const cast=scan(m,axis,sign)
      for(let x=from;x<=to;x+=step)for(const y of heights){
        const [any,facing]=cast(x,y)
        if(any===Infinity)continue
        count++
        assert.ok(facing-any<.13,`inverted at ${axis?'v':'u'} ${x}, y ${y}, direction ${sign}`)
      }
    }
    assert.ok(count>1200)
    // Compare the indexed intersections with three.js on several rays.
    const cast=scan(m,0,1)
    for(const [u,y] of [[-30,14.6],[-8.7,20.3],[12.3,16],[37,29],[-50,10.8]]){
      const a=ray(u,-60,y,[0,0,1],m),b=ray(u,-60,y,[0,0,1],open),[any,facing]=cast(u,y)
      if(a)close(a.distance-60,any,.002)
      else assert.equal(any,Infinity)
      if(b)close(b.distance-60,facing,.002)
    }
  }
})
// Parallel rays along one grid axis, with the triangles binned across it.
// Returns the nearest depth of any face and of any face turned to the ray.
function scan(m,axis,sign){
  const p=m.geometry.getAttribute('position'),index=m.geometry.index.array,bins=new Map()
  const cell=1.5,key=(x,y)=>Math.floor(x/cell)*4096+Math.floor(y/cell)
  for(let i=0;i<index.length;i+=3){
    const t=[0,1,2].map(j=>{
      const k=index[i+j],q=metric(grid,p.getX(k),p.getZ(k))
      return [q[axis],p.getY(k),sign*q[1-axis]]
    })
    const [a,b,c]=t
    const area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if(Math.abs(area)<1e-9)continue
    // u and y are right-handed about +v, while v and y turn about -u.
    const face={t,area,front:area*sign*(axis?-1:1)<0}
    const xs=t.map(q=>q[0]),ys=t.map(q=>q[1])
    for(let x=Math.floor(Math.min(...xs)/cell);x<=Math.floor(Math.max(...xs)/cell);x++)
      for(let y=Math.floor(Math.min(...ys)/cell);y<=Math.floor(Math.max(...ys)/cell);y++){
        const k=x*4096+y
        if(!bins.has(k))bins.set(k,[])
        bins.get(k).push(face)
      }
  }
  return (x,y)=>{
    let any=Infinity,facing=Infinity
    for(const {t:[a,b,c],area,front} of bins.get(key(x,y))??[]){
      const s=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/area
      const r=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/area
      if(s<0||r<0||s+r>1)continue
      const depth=a[2]+s*(b[2]-a[2])+r*(c[2]-a[2])
      any=Math.min(any,depth)
      if(front)facing=Math.min(facing,depth)
    }
    return [any,facing]
  }
}
test('both recessed lobby doors meet the round end of the shorter bar',()=>{
  for(const [u,v,d] of [[barFace(westBar,1),hall.slotNorth,1],[barFace(eastBar,-1),hall.slotSouth,-1]]){
    for(const model of [outside,outsideFar])for(const inset of [.15,.48,.78]){
      const edge=ray(u+d*.5,v+d*inset,10.87,[-d,0,0],model)
      close(edge?.distance,.5,.002,'stone return at door')
      assert.equal(finish(edge),mesh.SANDSTONE)
    }
    for(const y of [13.6,18,24.78,29]){
      const edge=ray(u+d*.5,v+d*2.7,y,[-d,0,0],outside)
      close(edge?.distance,.5,.002,'stone return behind clear glass')
    }
  }
})

test('the clear slot, the footprint and the triangle budget stay bounded',()=>{
  const c=(barFace(westBar,1)+barFace(eastBar,-1))/2
  assert.ok(ray(c+.3,-45,16.4,[0,0,1],glazing))
  assert.ok(ray(c+.3,45,16.4,[0,0,-1],glazing))
  assert.ok(glazing.geometry.index.count/3<120)
  assert.ok(near.geometry.index.count/3<60000)
  assert.ok(far.geometry.index.count/3<14000)
  const b=world.data.buildings.find(b=>b.c==='503')
  close(b.base,9.5)
  close(b.base+b.h,surveys['503'].roof)
  assert.equal(b.levels,5)
  assert.equal(b.p.length/2,hall.mcgaughOutline.length)
})
