import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {modules} from './load.mjs'

const [sites,mesh,p,site,lane,east,south,hall,model,beall,music]=await modules(
  'world/surveySites','world/mesh','world/trevorCourtPlan','world/trevorCourtSite',
  'world/trevorCourtLane','world/trevorCourtEast','world/trevorCourtSouth',
  'world/trevorTheatrePlan','world/trevorCourt','world/beallSite','world/musicMediaSite')
const {theatreField:field,trevorCourtLevel:level,underTrevorCourt:cut,trevorCourtObstacle:obstacle}=site
const point=(u,v)=>sites.plan(p.grid,u,v)
const height=(u,v,...rest)=>level(...point(u,v),...rest)
const close=(x,y,e=.003)=>assert.ok(Math.abs(x-y)<e,'got '+x+', expected '+y+' ± '+e)
const batch=new mesh.Batch()
model.trevorCourt(batch,new mesh.Batch())
const court=batch.mesh(new MeshBasicMaterial())
function hit(u,v,y){
  const [x,z]=point(u,v)
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0))
  const h=ray.intersectObject(court,false)[0]
  assert.ok(h,'no front face at '+[u,v])
  return h.point.y
}

test('portico slab, stair landings and theatre thresholds use surveyed finished levels',()=>{
  for(const [u,v] of [[6,22],[6,-8],[-1,-12],[3.2,-5],[10.9,13]]){
    close(height(u,v),hall.floorY)
    assert.ok(cut(...point(u,v),0)<hall.floorY-.025)
  }
  close(height(-12.54,-14.9),-3.55,.028)
  close(height(35.953,-9.59),-.624,.024)
  close(height(-9.18,23.2),-4.25)
  close(height(5.2,16.92),-1.12)
  close(hit(5.2,16.92,.17),-.659,.01)
  assert.equal(level(0,0),undefined)
  assert.equal(cut(0,0,7.5),7.5)
  assert.equal(height(-22,4),undefined)
})

test('ground and the traverse above the same grating stay distinct',()=>{
  close(height(-8.8,24.1,-4.2),-4.25)
  close(height(-8.8,24.1,.02),.04)
  close(height(-8.8,24.1,.02,-1),-4.25)
  close(height(2.264,21.35,-.21),-.12571)
  assert.ok(obstacle(...point(-9,27.32),.04))
  assert.ok(!obstacle(...point(-9,27.32),-5.15))
  assert.ok(!obstacle(...point(-9.3,-14.97),-3.55))
  assert.ok(obstacle(...point(25,-35),-.5))
})

test('both north flights and all five southern flights have horizontal riser-by-riser mesh hits',()=>{
  for(const run of [...lane.gateFlights,...south.southRuns,south.westRun]){
    const xs=p.stepStations(run)
    const v=(run.near+run.far)*.5
    close(height(run.start-.009,v),run.bottom,.022)
    close(height(run.end+.009,v),run.top,.022)
    assert.ok((run.top-run.bottom)/run.n<.18)
    for(let i=1;i<xs.length;i++){
      const u=(xs[i]+xs[i-1])*.5,y=p.mix(run.bottom,run.top,i/run.n)
      close(height(u,v),y)
      close(hit(u,v,y+.36),y)
    }
  }
})

test('the through passage, grating, lower door and parking route have continuous traversal',()=>{
  for(const path of [
    [[-26,-22],[-9.28,-22],[-9.28,-14.89],[5.21,-14.89],[5.21,15.28]],
    [[6.63,21.361],[-9.17,21.361],[-9.17,26.482]],
    [[-9.08,22.03],[-9.08,36.221],[-19.136,36.221]],
    [[-8.87,32.37],[18.24,32.37],[18.24,17.46]],
    [[5.023,-14.71],[5.023,-18.622],[11.6,-18.622]],
  ]){
    let prev
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.084)
      for(let j=0;j<=n;j++){
        const [u,v]=p.between(a,b,j/n),world=point(u,v)
        const y=level(...world,prev,prev===undefined?Infinity:prev+.205)
        assert.ok(Number.isFinite(y)&&!obstacle(...world,y,.24),'blocked at '+[u,v])
        if(prev!==undefined)assert.ok(Math.abs(y-prev)<.185,'jump at '+[u,v,y,prev])
        prev=y
      }
    }
  }
})

test('the narrow east joins follow every measured edge of 712, 722 and 726',()=>{
  for(let z=-3.8;z<17.4;z+=.174){
    const x=p.plazaX(z)
    close(height(x-.0002,z),beall.beallLevel(...point(x+.0002,z)),.002)
  }
  for(let z=17.46;z<33.63;z+=.174){
    const x=p.musicX(z)
    close(height(x-.0002,z),music.musicMediaLevel(...point(x+.0002,z)),.003)
  }
  for(const [v,y] of p.studioSeam){
    const [x,z]=p.studioPoint(v)
    if(z>=east.exitBack[1])close(height(x-.0001,z),y,.001)
  }
})

function areaAndSeparation(f,expected){
  const area=f.faces.reduce((a,b)=>a-b.det*.5,0)
  close(area,expected,.00001)
  const list=f.faces.map(({a,b,c})=>{
    const xs=[a[0],b[0],c[0]],zs=[a[2],b[2],c[2]]
    return {pts:[a,b,c],l:Math.min(...xs),r:Math.max(...xs),n:Math.min(...zs),s:Math.max(...zs)}
  }).sort((a,b)=>a.l-b.l)
  // Each face is clockwise in plan. Find a separating edge of either
  // triangle even when they share a vertex or a subdivided boundary.
  function separated(a,b){
    return a.some(([x,,z],i)=>{
      const [u,,v]=a[(i+1)%3]
      return b.every(([r,,q])=>(u-x)*(q-z)-(v-z)*(r-x)>=-1e-8)
    })
  }
  for(let i=0;i<list.length;i++){
    const a=list[i]
    for(let j=i+1;j<list.length&&list[j].l<a.r-1e-9;j++){
      const b=list[j]
      if(a.s<=b.n+1e-9||b.s<=a.n+1e-9)continue
      assert.ok(separated(a.pts,b.pts)||separated(b.pts,a.pts),'double paving at '+[a.l,a.n])
    }
  }
}

test('the theatre and lane have no duplicate floor area',()=>areaAndSeparation(field,1974.38136804))

test('terrain support posts clear every non-overlapping ground triangle',()=>{
  for(const {a,b,c} of field.faces){
    const [u,y,v]=a.map((x,i)=>(x+b[i]+c[i])/3)
    close(field.level(u,v),y,.00001)
    const [x,z]=point(u,v)
    assert.ok(cut(x,z,12)<y-.028)
    const i=Math.floor(x),j=Math.floor(z),dx=x-i,dz=z-j
    const right=cut(i+1,j,12),below=cut(i,j+1,12)
    const t=dx+dz<=1?cut(i,j,12)*(1-dx-dz)+right*dx+below*dz:
      cut(i+1,j+1,12)*(dx+dz-1)+right*(1-dz)+below*(1-dx)
    assert.ok(t<y-.027&&t>-9.35,'terrain interpolation at '+[u,v,t,y])
  }
})

test('the batch is finite, with upward paving and utility roofs in the three measured bands',()=>{
  for(const n of ['normal','position','finish','color'])assert.ok(court.geometry.getAttribute(n).array.every(Number.isFinite))
  const finishes=new Set(court.geometry.getAttribute('finish').array)
  for(const m of [mesh.CONCRETE,mesh.MULCH,mesh.MOWN,mesh.ASPHALT,mesh.ALUMINUM])assert.ok(finishes.has(m))
  for(const [u,v,y] of [[24.1,-38,6.106],[31.8,-36,3.138],[34.7,-35,6.103],[33.72,-39.25,7.466]])
    close(hit(u,v,8.5),y)
  assert.ok(court.geometry.index.count/3<51000)
})

const artXY=(u,v)=>sites.plan(sites.contemporaryGrid,u,v)
const gallery=(u,v,...rest)=>level(...artXY(u,v),...rest)
const artObstacle=(u,v,y)=>obstacle(...artXY(u,v),y,.21)

test('the canopy court, theatre and lower garden have a single connected edge at each return',()=>{
  const theatre=field.faces.map(({a,b,c,det})=>{
    const pos=([u,y,v])=>{
      const [x,z]=p.gardenUV(u,v)
      return [x,y,z]
    }
    return {a:pos(a),b:pos(b),c:pos(c),det}
  })
  areaAndSeparation({faces:[...theatre,...site.gardenGrade.faces]},4426.5274284)
  for(const [v,y] of p.studioSeam){
    const [x,z]=p.studioPoint(v)
    if(z<east.exitBack[1])close(height(x-.00001,z),y,.00001)
  }
  for(const u of [-27,-26,-23,-21,-19,-17,-15,-12,-10,-8]){
    const z=lane.gardenJoin
    close(height(u,z-.0001),height(u,z+.0001),.013)
  }
})

test('garden triangles sit above their terrain supports with no buried strip or remote cut',()=>{
  for(const {a,b,c} of site.gardenGrade.faces){
    const [u,y,v]=a.map((x,i)=>(x+b[i]+c[i])/3)
    close(site.gardenGrade.level(u,v),y,.00001)
    const [x,z]=artXY(u,v)
    const i=Math.floor(x),j=Math.floor(z),dx=x-i,dz=z-j
    const right=cut(i+1,j,12),below=cut(i,j+1,12)
    const t=dx+dz<=1?cut(i,j,12)*(1-dx-dz)+right*dx+below*dz:
      cut(i+1,j+1,12)*(dx+dz-1)+right*(1-dz)+below*(1-dx)
    assert.ok(t<y-.027&&t>-5.12,'terrain interpolation at '+[u,v,t,y])
    const ux=b[0]-a[0],vx=c[0]-a[0],uz=b[2]-a[2],vz=c[2]-a[2]
    const dy=b[1]-a[1],dh=c[1]-a[1]
    const slope=Math.hypot(dy*vz-dh*uz,dh*ux-dy*vx)/Math.abs(ux*vz-vx*uz)
    assert.ok(slope<.32,'oversteep ground at '+[u,v,slope])
  }
})

test('two entrances below the tower share a plan position but not a floor',()=>{
  for(const [u,v] of [[-16.04,10],[-17.99,12],[-14.61,12.14]]){
    close(gallery(u,v),-4.42)
    close(gallery(u,v,-4.36),-4.42)
    close(gallery(u,v,-.52),-.5)
    close(gallery(u,v,-.52,-.81),-4.42)
  }
  assert.ok(artObstacle(-15.4,13.43,-.5))
  assert.ok(!artObstacle(-15.4,13.43,-4.43))
  close(gallery(-22.25,-7.14),-.5,.011)
  assert.ok(artObstacle(-28.67,-19.97,-.5))
  close(hit(...p.arts(-28.67,-19.97),1),gallery(-28.67,-19.97)+.452)
})

test('paths reach the terrace, garden, theatre and exit landings on every visible flight',()=>{
  function walk(points,h,expected){
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.084)
      for(let i=0;i<=n;i++){
        const [x,z]=p.between(a,b,i/n)
        const next=gallery(x,z,h,h+.23)
        assert.ok(Number.isFinite(next)&&Math.abs(next-h)<.193,'jump at '+[x,z,h,next])
        assert.ok(!artObstacle(x,z,next),'blocked at '+[x,z,next])
        h=next
      }
    }
    close(h,expected,.033)
  }
  const main=[[-22.34,11.35],[-2.99,11.35]]
  walk(main,-.50,-4.42)
  walk(main.reverse(),-4.42,-.50)
  const side=[[21.11,10.44],[27.23,10.44]]
  walk(side,-4.22,-1.26)
  walk(side.reverse(),-1.26,-4.20)
  const deck=[[28.56,-1.72],[28.56,12.14]]
  walk(deck,-.49,4.41)
  walk(deck.reverse(),4.41,-.5)
  const exit=[[6.14,-15.64],[6.14,-20.31],[4.85,-20.31],[4.85,-15.64],[6.14,-15.64]]
  for(const [bottom,top] of [[-.5,4.41],[4.41,8.37],[8.37,12.33]]){
    walk(exit,bottom,top)
    walk(exit.slice().reverse(),top,bottom)
  }
  close(gallery(24.3,10.6,-4.15),-4.14,.027)
  close(gallery(24.3,10.6,-2.56),-4.2+2.94*11/18)
})

const [ps,mesa,cohen]=await modules('world/trevorCourtStudio','world/trevorCourtMesa','world/cohenTheatreSite')
const productionXY=(u,v)=>sites.plan(ps.productionGrid,u,v)
const prod=(u,v)=>level(...productionXY(u,v))

test('the studio court ends exactly at the gallery, Cohen planters and surveyed Mesa gutter',()=>{
  const moved=(f,turn)=>f.faces.map(({a,b,c,det})=>{
    const pos=([u,y,v])=>{
      const [x,z]=turn(u,v)
      return [x,y,z]
    }
    return {a:pos(a),b:pos(b),c:pos(c),det}
  })
  // Cohen owns this sliver. Recompute its area when the survey of the
  // planter's narrow west corner changes independently of this court.
  const ring=cohen.planter.path
  const planterArea=Math.abs(ring.reduce((total,[x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length]
    return total+x*v-z*u
  },0))/2
  areaAndSeparation({faces:[...field.faces,...moved(site.gardenGrade,p.arts),
    ...moved(site.studioGrade,ps.production)]},5373.62444997-planterArea)
  for(const u of [-34,-31,-29,-27.961]){
    const z=lane.gardenJoin
    close(height(u,z-.001),height(u,z+.001),.006)
  }
  for(const x of mesa.roadU){
    const z=mesa.roadV(x)
    close(prod(x,z),mesa.roadY(x),.00001)
    assert.equal(prod(x,z+.006),undefined)
  }
  for(const [u,v] of [[-30,14.32],[-20.19,13.36],[-14.93,9.13]]){
    const [x,z]=sites.plan(sites.cohenTheatreGrid,u,v)
    assert.equal(level(x,z),undefined)
    assert.ok(Number.isFinite(cohen.cohenTheatreLevel(x,z)))
  }
})

test('studio doors and truck pit stay separate from the two upper aprons',()=>{
  close(prod(-21,-7.2),-3.53)
  close(prod(-21,0),-4.83)
  assert.ok(prod(-21,8)>prod(-21,3)+.41)
  for(const [u,v,h] of [[17.51,-4.31,-3.56],[-17.64,-6,-3.56],[20,1.7,-3.56],[21.33,10.8,-3.66]])
    close(prod(u,v),h)
  close(prod(21.514,11.29),-3.66,.001)
  assert.ok(obstacle(...productionXY(-21,-.8),-4.76))
  assert.ok(!obstacle(...productionXY(25,8.52),-4.03))
  assert.ok(obstacle(...productionXY(23.71,10),-3.79))
  for(const v of mesa.stairPoints){
    const low=prod(25.72,v+.013),high=prod(25.72,v-.013)
    assert.ok(high-low>.075&&high-low<.128,'unexpected riser at '+v+' m')
    close(hit(...ps.production(25.72,v+.22),-3.35),prod(25.72,v+.22),.011)
    close(hit(...ps.production(25.72,v-.22),-3.35),prod(25.72,v-.22),.011)
  }
})

test('studio service lanes never enter the occupied footprints or expose terrain triangles',()=>{
  for(const {a,b,c} of site.studioGrade.faces){
    const [u,y,v]=a.map((x,i)=>(x+b[i]+c[i])/3)
    const [x,z]=productionXY(u,v)
    close(prod(u,v),y,.00001)
    assert.equal(cohen.cohenTheatreLevel(x,z),undefined)
    const i=Math.floor(x),j=Math.floor(z),dx=x-i,dz=z-j
    const right=cut(i+1,j,12),below=cut(i,j+1,12)
    const t=dx+dz<=1?cut(i,j,12)*(1-dx-dz)+right*dx+below*dz:
      cut(i+1,j+1,12)*(dx+dz-1)+right*(1-dz)+below*(1-dx)
    assert.ok(t<y-.027&&t>-5.47,'terrain interpolation at '+[u,v,t,y])
  }
})

const [plants,lamps,plaza]=await modules(
  'world/trevorCourtPlants','world/trevorCourtLights','world/plazaSite')

test('theatre, CAC, studio and Cohen shrubs are rooted in the measured beds',()=>{
  const first=[],second=[]
  plants.trevorCourtPlants(first)
  plants.trevorCourtPlants(second)
  assert.deepEqual(first,second)
  assert.ok(first.length>900)
  const planted=new Set()
  let climbers=0
  for(const shrub of first){
    const {x,z,base,w,d,top,relative,yaw}=shrub
    assert.ok(w>0&&d>0&&top>0&&relative&&Number.isFinite(yaw))
    const [u,v]=sites.metric(p.grid,x,z)
    const [i,j]=sites.metric(sites.cohenTheatreGrid,x,z)
    const bed=site.trevorCourtBeds.find(b=>!b.grass&&plaza.includes(b.ring,u,v))?.name??
      cohen.plantingBeds.find(b=>plaza.includes(b.path,i,j))?.id
    assert.ok(bed,'outside soil at '+[u,v])
    planted.add(bed)
    close(base,level(x,z)??cohen.cohenTheatreLevel(x,z),.00001)
    if(shrub.climber){
      assert.equal(bed,'Production Studio street border')
      assert.ok(shrub.trained&&shrub.ivy&&top+base>.86&&top+base<2)
      climbers++
    }
  }
  assert.equal(climbers,14)
  for(const key of ['hedge bed','annex planter','upper bed','lower bed',
    'Upper garden planter','Portico hedge','East passage 1','East passage 2'])
    assert.ok(planted.has(key),key)
  for(const v of [-16.89,-21.85]){
    const [x,z]=point(-6.56,v)
    const tall=first.find(q=>Math.hypot(q.x-x,q.z-z)<.01)
    assert.ok(tall?.hedge)
    close(tall.top,1.492)
  }
  const tufts=plants.cohenTufts()
  assert.ok(tufts.filter(t=>t.bronze).length>70)
  for(const {u,v} of tufts)
    assert.ok(!cohen.bars.some(b=>u>b.a-.15&&u<b.b+.15&&v>b.v-.14&&v<b.d+.14))
})

test('all eight lights have distinct measured heads and finite photometry',()=>{
  const heads=lamps.trevorCourtLights()
  assert.equal(heads.length,8)
  assert.equal(new Set(heads.map(h=>[h.x,h.z].join())).size,8)
  for(const h of heads){
    assert.ok(Object.values(h).every(Number.isFinite))
    assert.ok(h.intensity>0&&h.reach>0)
  }
  const portico=heads.find(h=>Math.abs(h.y-2.383)<.002)
  const [u,v]=sites.metric(p.grid,portico.x,portico.z)
  close(u,16.42)
  close(v,30.85)
})
