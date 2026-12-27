import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,PerspectiveCamera} from 'three'
import {readFileSync} from 'node:fs'
import {modules,createCampus} from './load.mjs'

const [{Campus},site,facade,roof,stairs,cloth,{upperTables},main,road,bell,lettering,
  {studentCenter},{Batch,DISPLAY_GLASS},{FacadePlanes},{ringOval},{canopies},{westTables},
  {courtArcade},{galleryBays,galleryPiers},{lobbyBench},{hillBanks},{shopRoofY},corner,lane]=await modules(
  'world/campus','world/surveySites','world/studentSite','world/studentSouthPlan',
  'world/studentVault','world/studentShades','world/studentTables','world/studentMainPlan',
  'world/studentPereiraSite','world/studentBell','world/studentLetters','world/studentCenter',
  'world/mesh','world/reflection','world/studentOval','world/studentHillArc','world/studentWestTables',
  'world/studentWestCourt','world/studentWestGallery','world/studentLobbyGarden','world/studentEnergy','world/studentBookRoof',
  'world/studentCafeReturn','world/studentLaneGrade')
const w=createCampus(Campus)
const grid=site.studentGrid
const place=(u,v)=>site.plan(grid,u,v)
const close=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<=t,`${a} vs ${b}`)

test('the separate wings share building 113 without overwriting the directory entry',()=>{
  const south=w.data.buildings.find(b=>b.id===157979900)
  const center=w.byNumber.get('113')
  assert.equal(center.id,157979894)
  assert.equal(south.c,'113')
  assert.deepEqual(south.p,site.outlineAt(grid,roof.southOutline))
  assert.notDeepEqual(south.p,center.p)
  assert.equal(south.levels,4)
  close(south.base+south.h,13.545)
  const [u,v]=site.metric(site.studentMainGrid,...place(...stairs.mallCentre))
  close(u,18.569,.006)
  close(v,80.79,.013)
  close(stairs.vaultY(stairs.ballroomCrown,0),14.98596)
  close(stairs.vaultY(stairs.mallCrown,0),12.39378)
})

test('the two roof drainage planes meet at the crest and clear the tilted panels',()=>{
  close(roof.southMembrane(roof.crest),13.54497,.0001)
  for(const side of [roof.near,roof.rear])assert.ok(roof.southMembrane(side)<13.2)
  assert.equal(roof.solarRows.length,25)
  assert.equal(roof.solarRows.filter((v,i,a)=>i>0&&v-a[i-1]>4.27).length,1)
  for(const z of [roof.solarFront,roof.solarBack]){
    assert.ok(roof.solarY(1.644,z)>roof.southMembrane(z))
    assert.ok(roof.solarY(0,z)>roof.solarY(1.644,z)+.565)
  }
})

test('the stage, terrace and lower court meet at the individual stair landings',()=>{
  const level=(u,v)=>w.deck(...place(u,v))
  close(level(47,2),roof.terraceY)
  close(level(47,7),facade.stageY)
  close(level(11,0),roof.terraceY)
  close(level(33.924,6.182),roof.terraceY)
  close(level(22,46.4),roof.westY)
  for(const [i,r] of facade.flights.entries()){
    for(const x of [r.start+.45,2.534,5.79]){
      close(level(x,r.from+.007),facade.flightY(i),.006)
      close(level(x,r.to+.063),facade.flightY(i+1),.006)
      assert.ok(w.surface(...place(x,r.from+.1))<level(x,r.from+.1))
    }
  }
})

test('each terrace tree is centred on its planter and kept off the stage and stairs',()=>{
  const trees=w.data.trees.map(([x,z,h])=>[...site.metric(grid,x,z),h])
    .filter(([u,v])=>u>-.89&&u<87.381&&v>-8.09&&v<39.47)
  const planted=facade.studentPlanters
  for(const [x,z,h] of planted){
    const tree=trees.find(([u,v])=>Math.hypot(u-x,v-z)<.04)
    assert.ok(tree,`No tree at ${x},${z}`)
    close(tree[2],h)
  }
  for(const [x,z] of trees){
    assert.ok(!(x>40&&x<54&&z>3.5&&z<12))
    assert.ok(!(x>80&&x<91&&z>13&&z<25))
  }
})

test('frontage and terrace grids agree at the landing, tower and bookstore',()=>{
  for(const [x,z] of [[0,0],[main.openEnd,main.frontSet],[-63.29954,2.40423],[-3.339,main.stairIn]]){
    const [u,v]=site.metric(site.studentMainGrid,...place(x,z)),[a,b]=main.cross(x,z)
    close(u,a)
    close(v,b)
  }
  const {x,z,peak}=bell.belfry
  close(bell.bellHeight(0,0),peak)
  close(peak,14.11849)
  close(bell.bellHeight(1,1),peak-.68746)
  for(const [a,b,h] of w.data.trees){
    const [u,v]=site.metric(grid,a,b)
    if(Math.abs(u-x)<2.216&&Math.abs(v-z)<3.889)assert.fail('A tree of height '+h+' overlaps the belfry')
    const [p,q]=site.metric(site.studentMainGrid,a,b)
    assert.ok(!(p>road.stairsA&&p<road.stairsB&&q>road.stairFront-.46&&q<road.stairTop+.18))
  }
})

test('the upper stair has a roof notch and a full intermediate landing',()=>{
  const [a,b]=main.portalFlights,v=(main.stairIn+main.frontSet)/2
  for(const [x,y] of [[a.start,roof.terraceY],[a.end,a.top],[(a.end+b.start)/2,a.top],
                      [b.start,b.top-(b.top-a.top)],[b.end+.002,main.landingY]]){
    close(w.deck(...place(x,v)),y,.003)
  }
  assert.equal(main.mainRoofOutline.length,main.studentMainOutline.length+2)
  assert.deepEqual(main.mainRoofOutline.at(-7),main.cross(b.end,main.stairIn))
})

test('Pereira Drive follows the cross slope and both approaches meet their thresholds',()=>{
  const world=(u,v)=>site.plan(site.studentMainGrid,u,v)
  const deck=(u,v)=>w.deck(...world(u,v))
  assert.equal(road.conferenceCount,9)
  for(const x of [-95,-76,-65,-56,-41]){
    const z=road.nearCurb(x)
    assert.ok(road.driveWidth(x)>17&&road.driveWidth(x)<18)
    close(deck(x,z+1),road.gutter(x)+road.driveStep(x)+.018)
    assert.ok(w.surface(...world(x,z+2))<deck(x,z+2))
  }
  for(const x of [-68,-65,-60.41]){
    close(deck(x,road.stairFront),road.stairFoot)
    close(deck(x,road.stairTop),main.conferenceFloor)
    close(deck(x,-35.24),main.conferenceFloor)
    const z=(road.stairFront+road.stairTop)/2
    close(deck(x,z),(main.conferenceFloor+road.stairFoot)/2)
    assert.ok(w.surface(...world(x,z))<deck(x,z))
  }
  for(const x of [-46.44,-42.765,-39.396]){
    close(deck(x,-39.039),main.conferenceFloor)
    const v=road.nearCurb(x)+road.sidewalk
    close(deck(x,v-.0001),deck(x,v+.0001))
  }
})

test('Pereira signs have open counters and consistently wound face triangles',()=>{
  for(const word of ['STUDENT CENTER','CONFERENCE CENTER']){
    let face=0,back=0,edges=0
    const g={
      tri([x,y,z],[x1,y1],[x2,y2]){
        const cross=(x1-x)*(y2-y)-(x2-x)*(y1-y)
        if(z>.03){assert.ok(cross>0);face++}
        else {assert.ok(cross<0);back++}
      },
      quad(){edges++}
    }
    lettering.channelLetters({g,at:(...p)=>p},word,8,2,.64,0)
    assert.ok(face>250&&edges>250)
    assert.equal(face,back)
  }
})

test('terrace seats clear the paired sail posts and neighbouring tables',()=>{
  const columns=new Map()
  for(const [x,z] of cloth.canopyCells){
    for(const u of [x,x+cloth.canvasRun])for(const v of [z,z+cloth.canvasRun]){
      columns.set(u.toFixed(2)+','+v.toFixed(2),[u,v])
    }
  }
  assert.equal(columns.size,25)
  assert.equal(cloth.canopyCells.length,12)
  assert.equal(upperTables.length,59)
  for(const [i,[a,b]] of upperTables.entries()){
    for(const [x,z] of columns.values()){
      assert.ok(Math.abs(a-x)>1.12||Math.abs(b-z)>1.024,`seat ${a},${b} meets column ${x},${z}`)
    }
    for(const [x,z] of upperTables.slice(i+1)){
      assert.ok(Math.abs(a-x)>1.86||Math.abs(b-z)>1.75,`seats ${a},${b} and ${x},${z}`)
    }
  }
})

test('The Hill follows the curved masonry and the window chords stay independent',()=>{
  const [x,z]=main.shopCorner
  close(x,33.586)
  close(main.hillArc(x),z,.00015)
  close(main.hillArc(main.shopReturn),58.28,.002)
  for(const [a,b] of main.hillWindows){
    assert.ok(main.arcStations.includes(a)&&main.arcStations.includes(b))
    const sag=(main.hillArc(a)+main.hillArc(b))/2-main.hillArc((a+b)/2)
    assert.ok(sag>.026&&sag<.036)
  }
  for(const [i,u] of main.arcStations.slice(1).entries()){
    const v=main.arcStations[i]
    const error=(main.hillArc(u)+main.hillArc(v))/2-main.hillArc((u+v)*.5)
    assert.ok(error<.0021)
  }
  assert.ok(Math.abs(canopies[0].left-canopies[0].right)<.12)
  assert.ok(canopies[1].left-canopies[1].right>7.2)
  assert.equal(ringOval.axes.length,7)
  for(let i=1;i<ringOval.axes.length;i++){
    const [a,b]=ringOval.axes[i],[x,z]=ringOval.axes[i-1]
    assert.ok(a>x&&b>z)
  }
})

test('the bookstore threshold and the lower café patio clear the interpolated terrain',()=>{
  const world=(u,v)=>site.plan(site.studentMainGrid,u,v)
  const list=JSON.parse(readFileSync(new URL('../src/content/stops.json',import.meta.url)))
  const stop=list.find(p=>p.id==='hill')
  const [x,z]=site.metric(site.studentMainGrid,...stop.ref)
  assert.ok(x>47.5&&x<49.87)
  close(z,main.hillThreshold,.018)
  close(w.deck(...stop.entry),main.hillFloor)
  const {start,end,count}=main.hillFlight
  assert.equal(count,4)
  for(let i=0;i<=count;i++){
    const p=world(x,start+(end-start)*i/count)
    close(w.deck(...p),main.hillFloor+(main.hillLanding-main.hillFloor)*i/count)
  }
  for(const [a,b,c,d] of [[42.65,51.91,52.04,57.232],[51.96,67.33,49.063,57.12]]){
    for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){
      const x=a+i*(b-a)/40,z=c+j*(d-c)/40,p=world(x,z)
      // Inside the return, the lemon bed takes the place of the last
      // rectangle of paving. Check the raised surface on this side too.
      if(x>corner.turnIn&&z>corner.turnV){
        const y=lane.bookstoreSurface(x,z)
        assert.ok(y>main.hillFloor+.284)
        close(w.deck(...p),y)
      }else close(w.deck(...p),main.hillFloor)
      assert.ok(w.surface(...p)<main.hillFloor-.002,'terrain protrudes at '+p)
    }
  }
  for(const [i,x] of main.cafeMullions.slice(1).entries())close(x-main.cafeMullions[i],4.572)
  for(const [i,v] of main.cafeBeams.slice(1).entries())close(v-main.cafeBeams[i],3.048)
})

test('the west terrace spans both sides of the mitre and the dining tables clear its edge',()=>{
  const C=site.studentMainGrid
  const upper=roof.terraceY
  const {corner,openings,end,side}=courtArcade
  assert.equal(openings.length,5)
  assert.equal(galleryBays.length,5)
  close(openings[0][1]-openings[0][0],5.761)
  for(let i=2;i<openings.length;i++)close(openings[i][0]-openings[i-1][0],4.572)
  for(let i=1;i<galleryPiers.length;i++)close(galleryPiers[i]-galleryPiers[i-1],4.572)
  const [x,z]=site.metric(grid,...site.plan(C,...corner))
  close(z,facade.westReturn)
  close(x+z,facade.northBank)
  assert.ok(x>side[1]&&side[0]>facade.westEnd)
  close(w.deck(...site.plan(C,end-.85,corner[1]-.28)),upper)
  close(w.deck(...site.plan(C,end-.85,corner[1]+.8)),roof.westY)
  assert.equal(westTables.length,14)
  assert.equal(westTables.filter(t=>t[3]).length,3)
  for(const [i,[u,v]] of westTables.entries()){
    const p=site.plan(C,u,v)
    close(w.deck(...p),upper)
    assert.ok(w.surface(...p)<upper-.08)
    for(const [a,b] of westTables.slice(i+1))assert.ok(Math.hypot(u-a,v-b)>2.03)
  }
})

test('the lobby seat clears its planter and stair, and the PV modules stand above the deck',()=>{
  const {u,v,angle,span}=lobbyBench
  const t=site.pivot(grid,u,v,angle)
  for(const end of [-.5*span,.5*span])for(const side of [-.313,.295]){
    const p=site.plan(t,end,side)
    const [x,z]=site.metric(grid,...p)
    close(w.deck(...p),roof.terraceY)
    assert.ok(Math.hypot(x-2.329,z+3.503)>.39)
    assert.ok(z>main.stairIn+.642)
  }
  assert.equal(hillBanks.length,8)
  for(const [i,[z,a,b,y,slope]] of hillBanks.entries()){
    assert.ok(y-.781*slope>shopRoofY(z+.781)+.465)
    assert.ok(b>a&&b<main.hillX&&a>main.skylight[2][0])
    if(i)assert.ok(z-hillBanks[i-1][0]>2.4)
  }
  assert.ok(hillBanks[4][0]-hillBanks[3][0]>5)
})

test('the window chords and the recessed shop retain three distinct reflected views',()=>{
  const toWorld=([u,v,y])=>{
    const [x,z]=site.plan(site.studentMainGrid,u,v)
    return [x,y,z]
  }
  const g=new Batch()
  studentCenter(g,{put(){}})
  const mesh=g.mesh(new MeshBasicMaterial())
  mesh.name='Buildings'
  const f=new FacadePlanes()
  f.survey(new Group().add(mesh))
  const view=new PerspectiveCamera(50.44115,1024/684,.08,3000)
  view.position.set(...toWorld([40.0923,79.4715,1.1986]))
  view.lookAt(...toWorld([37.6174,55.5994,.4894]))
  view.updateMatrixWorld()
  const mirrors=f.rank(view,53)
  assert.equal(mirrors.length,3)
  assert.ok(mesh.geometry.attributes.finish.array.includes(DISPLAY_GLASS))
  for(const [a,b] of main.hillWindows){
    const angle=site.studentMainGrid.angle+Math.atan2(main.hillArc(b)-main.hillArc(a),b-a)
    assert.ok(mirrors.some(m=>Math.hypot(m.nx+Math.sin(angle),m.nz-Math.cos(angle))<.001))
  }
})
