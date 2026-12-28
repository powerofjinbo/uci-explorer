import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {modules} from './load.mjs'

const [sites,mesh,{Inscriptions},{kuciModels},p,{kuciHip}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/kuci','world/kuciPlan','world/kuciYard')
const grid=sites.kuciGrid,ids=p.kuciSites.map(b=>b.id)
const {hall,west,trailer,annex}=p.kuciFrames
const skin=new MeshBasicMaterial({side:DoubleSide})
const build=(id,detail)=>{
  const g=new mesh.Batch(),film=new mesh.Batch()
  kuciModels[id](g,detail?new Inscriptions():undefined,detail?film:undefined)
  return {batch:g,model:g.mesh(skin),film:film.pos.length?film.mesh(skin):undefined}
}
const near=Object.fromEntries(ids.map(id=>[id,build(id,true)]))
const far=Object.fromEntries(ids.map(id=>[id,build(id,false)]))
const close=(a,b,t=.004,note='')=>assert.ok(Math.abs(a-b)<t,`${note} ${a} differs from ${b}`)
// Rays and points use the shared frame: u north, y up and v east.
const world=([u,y,v])=>{const [x,z]=sites.plan(grid,u,v);return new Vector3(x,y,z)}
const heading=([u,y,v])=>new Vector3(grid.c*u-grid.s*v,y,grid.s*u+grid.c*v).normalize()
const ray=(model,from,dir)=>new Raycaster(world(from),heading(dir)).intersectObject(model,false)[0]
const down=(set,id,u,v,y=30)=>ray(set[id].model,[u,y,v],[0,-1,0])?.point.y
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const inFrame=(f,a,b)=>{const c=Math.cos(f.turn),s=Math.sin(f.turn);return [f.u+a*c-b*s,f.v+a*s+b*c]}

test('each source polygon keeps its own id, plan and height',()=>{
  const {buildings}=JSON.parse(readFileSync(new URL('../public/data/campus.json',import.meta.url)))
  assert.deepEqual([...ids].sort(),[158053277,158053278,158053279,158053285,158053302,158053305,158053306])
  assert.deepEqual(Object.keys(kuciModels).map(Number).sort(),[...ids].sort())
  const rings=[]
  for(const site of p.kuciSites){
    const b=buildings.find(b=>b.id===site.id)
    assert.ok(b,site.id+' is in the campus data')
    const before=[b.x,b.z],s=sites.registerBuilding(b)
    close(b.base+b.h,site.roof)
    assert.equal(b.levels,1)
    assert.equal(b.p.length,8)
    assert.ok(Math.hypot(b.x-before[0],b.z-before[1])<4.5,'the plan stays on its source polygon')
    assert.deepEqual(b.p,sites.outlineAt(s.axis,site.outline))
    rings.push([site.id,Array.from({length:4},(_,i)=>sites.metric(grid,b.p[2*i],b.p[2*i+1]))])
  }
  // Separating axes: no registered plan covers any of its neighbours.
  for(let i=0;i<rings.length;i++)for(let j=0;j<i;j++){
    const [a,b]=[rings[i][1],rings[j][1]]
    const apart=[a,b].some(r=>r.some(([u,v],k)=>{
      const [x,z]=r[(k+1)%4],n=[z-v,u-x],on=q=>q.map(([u,v])=>u*n[0]+v*n[1])
      return Math.max(...on(a))<Math.min(...on(b))||Math.max(...on(b))<Math.min(...on(a))
    }))
    assert.ok(apart,rings[i][0]+' overlaps '+rings[j][0])
  }
  // Four bungalows further north belong to a separate job.
  for(const id of [158053280,158053282,158053294,158053295]){
    assert.equal(sites.surveys[id],undefined)
    assert.equal(kuciModels[id],undefined)
  }
})

test('roofs meet the fitted laser returns at both levels of detail',()=>{
  const at=(f,a,b)=>inFrame(f,a,b)
  // Independent medians: crown, both eaves and a point off every seam.
  const controls=[
    [p.kuciHall,...at(hall,0,.6),7.862],[p.kuciHall,...at(hall,-9.8,.6),7.739],[p.kuciHall,...at(hall,9.8,.6),7.776],
    [p.kuciWest,...at(west,0,1.6),7.055],[p.kuciWest,...at(west,-9.8,1.6),6.848],[p.kuciWest,...at(west,9.8,1.6),6.864],
    [p.kuciTrailer,...at(trailer,0,-1.8),7.554],[p.kuciTrailer,...at(trailer,-9.2,-1.8),7.382],[p.kuciTrailer,...at(trailer,9.2,-1.8),7.379],
    [p.kuciAnnex,...at(annex,0,1.7),8.299],[p.kuciAnnex,...at(annex,-9.8,1.7),8.087],[p.kuciAnnex,...at(annex,9.8,1.7),8.099],
    [p.kuciShed,-14.3,.4,6.692],[p.kuciShed,-16.7,3,5.93],[p.kuciShed,-11.05,3,5.976],
    [p.kuciBlock,-2.1,33,9.03],[p.kuciBlock,-6.6,30,7.782],[p.kuciBlock,-2,21,7.605],
    [p.kuciShelter,8,24.2,7.745],[p.kuciShelter,8,30.4,7.872],
  ]
  for(const set of [near,far])for(const [id,u,v,y] of controls)close(down(set,id,u,v),y,.046,id+' at '+[u,v])
  for(const f of [hall,west,trailer,annex])for(const set of [near,far]){
    const [R,Q]=f.roof
    for(const [a,b] of [[R-.05,0],[.05-R,1],[0,Q-.05],[2,.05-Q]])assert.ok(down(set,f.id,...at(f,a,b))>Math.min(...f.ends)-.03)
    for(const [a,b] of [[R+.1,0],[-R-.1,-2.1],[-3,Q+.1]]){
      const y=down(set,f.id,...at(f,a,b))
      assert.ok(y===undefined||y<6.3,'the roof ends at its measured edge')
    }
  }
  close(kuciHip(0,0),8.3216,.001)
  close(near[p.kuciHall].model.geometry.boundingBox?.max.y??Math.max(...near[p.kuciHall].batch.pos.filter((_,i)=>i%3===1)),10.69,.002)
})

test('the painted eaves have the depth measured in the photographs',()=>{
  // Means of two photographs for KUCI, then the north ends of 278 and 306.
  // The probe on 306 stands east of the white pipe that hangs below its eave.
  const eaves=[[hall,'east',12,7.8,7.55],[hall,'east',16,7.756,7.512],[trailer,'north',-2.2,7.375,7.19],[annex,'north',3.5,8.095,7.8]]
  for(const set of [near,far])for(const [f,side,x,top,low] of eaves){
    const east=side==='east',edge=east?f.roof[1]:f.roof[0]
    const spot=d=>east?[x,f.v+edge+d]:inFrame(f,edge+d,x)
    const dir=east?[0,0,-1]:[-Math.cos(f.turn),0,-Math.sin(f.turn)]
    const face=y=>{const [u,v]=spot(2);return 2-ray(set[f.id].model,[u,y,v],dir).distance}
    close(face(low+.02),0,.05,'the board of '+f.id)
    close(face(top-.02),0,.05,'the board of '+f.id)
    assert.ok(face(low-.02)<-.1,'the wall shows below the board of '+f.id)
    close(down(set,f.id,...spot(-.006)),top,.02,'the metal edge of '+f.id)
  }
})

test('KUCI has the four windows and two doors photographed on its street front',()=>{
  // Look from the lower lane, inside the outer rails of the deck.
  const wall=hall.v+hall.wall[1],eye=19.6,at=(u,y)=>[u,y,eye]
  for(const [set,detail] of [[near,true],[far,false]]){
    const look=(u,y)=>ray(set[p.kuciHall].model,at(u,y),[0,0,-1])
    for(const u of [1.5,5.63,10.19,15.69]){
      const hit=look(u+.013,6.013),depth=eye-hit.distance-wall
      if(detail){
        // Clear film, then blinds, with a dim room behind them.
        const pane=ray(near[p.kuciHall].film,at(u+.013,6.013),[0,0,-1])
        close(eye-pane.distance,wall-.045)
        assert.equal(finish(pane),mesh.SMOKED_GLASS)
        assert.ok(depth< -.085&&depth> -.83,'the opening is a real hole at '+u)
      }else{
        close(depth,-.045)
        assert.equal(finish(hit),mesh.GLASS)
      }
      close(eye-look(u+.5,6).distance,wall+.026,.003)
    }
    for(const u of [3.56,12.88]){
      close(eye-look(u+.2,5.35).distance,wall-.052,.012)
      assert.equal(finish(look(u,6)),mesh.GLASS)
      close(eye-look(u,6.5).distance,wall+.026,.003)
    }
    // Blank siding between the openings.
    for(const u of [2.55,7.2,9.02,14.57,17.35])close(eye-look(u,5.55).distance,wall,.006)
  }
})

test('the raised names and numbers stand on the photographed walls',()=>{
  // Compare the extent of the inked front faces with the photographs.
  const extent=(id,place,[a,b],[low,high],plane)=>{
    const {pos,surface}=near[id].batch,box=[1e9,-1e9,1e9,-1e9]
    surface.forEach((m,i)=>{
      if(m!==mesh.BRONZE)return
      const [u,v]=sites.metric(grid,pos[3*i],pos[3*i+2]),y=pos[3*i+1],[x,out]=place(u,v)
      if(x<a||x>b||y<low||y>high||Math.abs(out-plane)>.003)return
      box[0]=Math.min(box[0],x);box[1]=Math.max(box[1],x);box[2]=Math.min(box[2],y);box[3]=Math.max(box[3],y)
    })
    return box
  }
  const same=(a,b,t)=>a.forEach((x,i)=>close(x,b[i],t,'lettering '+a+' against '+b+';'))
  const front=hall.v+hall.wall[1],street=(u,v)=>[u,v-front]
  same(extent(p.kuciHall,street,[10.9,12],[7.2,7.52],.022),[11.19,11.75,7.283,7.453],.03)
  same(extent(p.kuciHall,street,[17,17.7],[7.12,7.45],.022),[17.19,17.53,7.21,7.365],.03)
  // 306 turns with its own frame. x increases to the west on this wall.
  const n=[Math.cos(annex.turn),0,Math.sin(annex.turn)]
  const north=(x,y)=>{const [u,v]=inFrame(annex,annex.wall[0]+1.5,-x);return [u,y,v]}
  const gable=(u,v)=>{
    const a=(u-annex.u)*n[0]+(v-annex.v)*n[2],b=(v-annex.v)*n[0]-(u-annex.u)*n[2]
    return [-b,a-annex.wall[0]]
  }
  same(extent(p.kuciAnnex,gable,[-3.4,-1.5],[7.4,7.75],.022),[-3.1,-1.74,7.49,7.65],.03)
  // The X that completes ANNEX: solid crossing, open notches on all sides.
  const ink=(x,y)=>{const h=ray(near[p.kuciAnnex].model,north(x,y),n.map(q=>-q));return Math.abs(1.5-h.distance-.022)<.004}
  const k=1.36/907,mid=-2.42+(811-453.5+48)*k
  assert.ok(ink(mid,7.57))
  for(const [dx,y] of [[-.036*1.5,7.57],[.036*1.5,7.57],[0,7.64],[0,7.5]])assert.ok(!ink(mid+dx,y),'notch '+[dx,y])
})

test('KUCI carries three measured heat pumps and one antenna mast',()=>{
  const wall=hall.u+hall.wall[0]
  for(const set of [near,far]){
    const look=(v,y)=>22-ray(set[p.kuciHall].model,[22,y,v],[-1,0,0]).distance-wall
    for(const east of [17.27,13.68,10.05]){
      close(look(east-.3,6.55),.4,.01)
      close(look(east-.94,6.9),.4,.01)
      close(look(east+.3,6),0,.006)
      close(look(east-1.3,6),0,.006)
    }
    assert.ok(down(set,p.kuciHall,14.29,8.5)>10.68)
  }
})

test('the north ends of 306 and 278 carry the doors, plates and window seen in the photographs',()=>{
  const n=[Math.cos(annex.turn),0,Math.sin(annex.turn)]
  const face=(x,y)=>{const [u,v]=inFrame(annex,annex.wall[0]+1,-x);return ray(near[p.kuciAnnex].model,[u,y,v],n.map(q=>-q))}
  close(face(-.69,5.7).distance,1.052,.012)
  assert.ok(face(1.73+.02,6.61).distance>1.08)
  close(face(3.315,6.6).distance,.978,.002)
  close(face(0,5.6).distance,1,.006)
  close(face(1.73,7.29).distance,.974,.003)
  // 278 turns no corner here: the plate is on its end wall, facing KUCI.
  const end=trailer.u+trailer.shift+trailer.wall[0]
  close(end,-1.85,.001)
  const plate=v=>ray(near[p.kuciTrailer].model,[-.2,6.05,v],[-1,0,0])
  close(-.2-plate(18.02).distance,end+.022,.002)
  close(-.2-plate(17.5).distance,end,.006)
  const door=ray(near[p.kuciTrailer].model,[-2.55,5.4,21],[0,0,-1])
  close(21-door.distance,trailer.v+trailer.wall[1]-.052,.012)
})

test('305 has a gated alley behind its wall plane and a grey fascia on all sides',()=>{
  const b=p.block,wall=b.wall[0],n=[Math.cos(b.turn),0,Math.sin(b.turn)]
  const {gate,door}=p.blockNorth
  for(const set of [near,far]){
    const face=(x,y)=>{const [u,v]=inFrame(b,wall+.6,-x);return .6-ray(set[p.kuciBlock].model,[u,y,v],n.map(q=>-q)).distance}
    close(face(gate.x+.3,5.4),-.074,.02)
    close(face(gate.x+.3,6.1),-.084,.004)
    // Between the upper bars the view continues to the end of the recess.
    const seen=Array.from({length:60},(_,i)=>face(gate.x+.1+i*.0095,6.72))
    assert.ok(seen.filter(d=>Math.abs(d+1.35)<.01).length>40,'the gate is open above its boards')
    close(face(door.x+.3,5.2),-.052,.004)
    close(face(6.2+.27,5.5),0,.004)
    const [u,v]=inFrame(b,b.roof[0]+2,1)
    for(const y of [7.3,7.55])close(ray(set[p.kuciBlock].model,[u,y,v],n.map(q=>-q)).distance,2,.02)
    assert.ok(!(ray(set[p.kuciBlock].model,[u,7.13,v],n.map(q=>-q)).distance<2.5))
  }
})

test('the steel shelter stays open between nine posts',()=>{
  const f=p.shelter,posts=p.shelterPosts
  assert.equal(posts.length,9)
  assert.equal(p.kuciSites.find(b=>b.id===f.id).walls.length,9)
  for(const set of [near,far]){
    const m=set[p.kuciShelter].model
    const run=(from,to)=>{
      const a=inFrame(f,...from),b=inFrame(f,...to),length=Math.hypot(b[0]-a[0],b[1]-a[1])
      const hit=ray(m,[a[0],5.9,a[1]],[b[0]-a[0],0,b[1]-a[1]])
      return !hit||hit.distance>length
    }
    for(const a of [-2.4,2.6])assert.ok(run([a,-7],[a,7]),'clear across '+a)
    for(const b of [-1.6,1.4])assert.ok(run([-9,b],[9,b]),'clear along '+b)
    for(const [a,b] of posts){
      const [u,v]=inFrame(f,a+1.2,b),n=[-Math.cos(f.turn),0,-Math.sin(f.turn)]
      close(ray(m,[u,5.2,v],n).distance,1.2-f.post/2,.002)
    }
  }
  // The final post stands outside the corrugated sheet but under its beam.
  const [u,v]=inFrame(f,5.13,f.outer)
  assert.ok(down(near,p.kuciShelter,u,v)>7.85)
  assert.ok(!(down(near,p.kuciShelter,...inFrame(f,3,f.outer))>5))
})

test('all outward faces are wound consistently and remain finite',()=>{
  // Low-discrepancy rays from outside find any reversed visible sheet.
  // The deck linings are deliberate pairs of coincident opposite faces.
  for(const [set,count] of [[near,260],[far,260]])for(const id of ids){
    const {batch,model}=set[id],{pos,normals}=batch
    assert.ok(pos.every(Number.isFinite)&&normals.every(Number.isFinite),id+' has finite vertices')
    const f=p.kuciSites.find(b=>b.id===id)
    let hits=0
    for(let i=0;i<count;i++){
      const a=i*2.399963,h=.04+.93*((i*.754877)%1),r=26
      const target=inFrame(f,f.outline[1][0]*1.1*(2*((i*.569841)%1)-1),f.outline[2][1]*1.1*(2*((i*.324718)%1)-1))
      const from=[target[0]+r*Math.cos(a)*Math.sqrt(1-h*h),f.base+1.2+r*h,target[1]+r*Math.sin(a)*Math.sqrt(1-h*h)]
      const dir=[target[0]-from[0],f.base+1.2-from[1],target[1]-from[2]]
      const all=new Raycaster(world(from),heading(dir)).intersectObject(model,false)
      if(!all.length)continue
      hits++
      const first=all.filter(h=>h.distance<all[0].distance+1e-4)
      assert.ok(first.some(h=>h.face.normal.dot(heading(dir))<1e-6),`reversed face on ${id} near ${all[0].point.toArray()}`)
    }
    // Many rays pass right through the open sides of the shelter.
    assert.ok(hits>count*.45,id+' was hit '+hits+' times')
  }
  for(const id of ids)assert.ok(far[id].batch.idx.length<near[id].batch.idx.length*.65,'a lighter distant model for '+id)
})
