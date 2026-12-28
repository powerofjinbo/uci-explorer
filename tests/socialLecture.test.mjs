import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [{socialLecture},{Batch},{socialLectureGrid:grid},hall,entry,roof]=await modules(
  'world/socialLecture','world/mesh','world/surveySites','world/socialLecturePlan',
  'world/socialLectureEntry','world/socialLectureRoof')
const inscriptions=[]
const build=(text)=>{
  const g=new Batch()
  socialLecture(g,text)
  const mesh=g.mesh(new MeshBasicMaterial({side:DoubleSide}))
  mesh.updateMatrixWorld()
  return {g,mesh,triangles:g.idx.length/3}
}
const near=build({put:(...a)=>inscriptions.push(a)}),far=build()
const levels={near,far}
const c=Math.cos(grid.angle),k=Math.sin(grid.angle)

// Rays use the frame of the building: +x along the arcade, -z indoors.
const ray=new Raycaster()
function cast({mesh},from,dir){
  const turn=([x,y,z])=>new Vector3(x*c-z*k,y,x*k+z*c)
  const d=turn(dir).normalize()
  const o=turn(from).add(new Vector3(grid.x,0,grid.z))
  ray.set(o,d)
  const hit=ray.intersectObject(mesh,false)[0]
  if(!hit)return null
  const [x,z]=[hit.point.x-grid.x,hit.point.z-grid.z]
  return {x:x*c+z*k,y:hit.point.y,z:z*c-x*k,out:hit.face.normal.dot(d)<0,distance:hit.distance}
}
const down=(m,x,z,y=20)=>cast(m,[x,y,z],[0,-1,0])?.y
const up=(m,x,z,y=6)=>cast(m,[x,y,z],[0,1,0])?.y
const into=(m,x,y,z=6)=>cast(m,[x,y,z],[0,0,-1])?.z
function close(a,b,tolerance=.002,label=''){
  assert.ok(Math.abs(a-b)<=tolerance,`${label} ${a} differs from ${b}`)
}

test('both barrels keep the measured crowns, radii and flat eaves in either model',()=>{
  // Independent fits to the roof returns, in metres above the site datum.
  close(hall.front.crown,13.748,.01)
  close(hall.wide.crown,13.758,.01)
  for(const [name,m] of Object.entries(levels)){
    for(const [vault,z] of [[hall.front,-5.1],[hall.wide,-18.9]]){
      for(const share of [-.97,-.62,-.21,.04,.38,.81]){
        const x=vault.edge*share,y=vault.crown-vault.radius+Math.sqrt(vault.radius**2-x*x)
        // Upright locks are 32 mm tall. The far chords sag by under 25 mm.
        close(down(m,x,z),y,name==='near'?.036:.027,name+' vault '+x)
      }
    }
    for(const d of [-1,1])close(down(m,d*6.02,-5),13.07,.012,'narrow eave')
    for(const d of [-1,1])close(down(m,d*11.95,-18),10.66,.03,'wide eave')
    for(const [x,z] of [[-8.4,-5.6],[9.5,-9.7],[0,-29.7],[-10.2,-27.1]])close(down(m,x,z),10.57,.001,'low roof')
  }
})

test('the end walls rise above the barrels by three separate steps',()=>{
  for(const m of [near,far]){
    for(const x of [-4.7,0,3.9]){
      const wide=hall.arch(x,hall.wide)
      close(down(m,x,-.2),hall.arch(x,hall.front)+.305,.02,'front crest')
      close(down(m,x,hall.spring-.2),wide+.182,.02,'step')
      close(down(m,x,hall.rear+.2),wide+.325,.02,'rear crest')
    }
    for(const d of [-1,1])close(down(m,d*6.45,-6),13.16,.001,'side coping')
  }
})

test('two brick fins fall along their measured curve behind the wide barrel',()=>{
  // Raw returns on the copings, before any curve was fitted.
  for(const [z,y] of [[-26.5,12.84],[-28,12.28],[-29.5,11.57]])close(hall.finTop(z),y,.06)
  for(const m of [near,far])for(const d of [-1,1]){
    for(const z of [-26.3,-27.6,-28.9,-30.1])close(down(m,d*6.4,z),hall.finTop(z),.035,'fin')
    // They are 0.41 m thick, with low roof on both of their sides.
    for(const x of [5.95,6.85])close(down(m,d*x,-28),10.57,.001,'roof beside a fin')
    const side=cast(m,[d*4,11.2,-28],[d,0,0])
    close(side.x,d*6.19,.001)
    assert.ok(side.out)
    close(down(m,d*6.4,-30.8),hall.cap-.004,.001,'fin foot')
  }
})

test('the parapet follows the surveyed plan with one mitred coping',()=>{
  for(const m of [near,far]){
    // Outer coping corners. Each is probed just inside and just outside.
    for(const chain of [hall.westChain,hall.eastChain]){
      const [out,wide]=[.03,.06].map(d=>hall.offset(chain,d))
      const inner=hall.offset(chain,-.38),clear=hall.offset(chain,-.46)
      for(let i=1;i<chain.length-1;i++){
        close(down(m,...out[i]),hall.cap,.001,'coping edge '+i)
        const y=down(m,...wide[i])
        assert.ok(!y||y<hall.cap-.1,'coping ends at its lip')
        // Eaves, end walls and fins occupy the inner side of other corners.
        if(chain===hall.westChain&&i<7)continue
        close(down(m,...inner[i]),hall.cap,.001,'coping back '+i)
        close(down(m,...clear[i]),10.57,.001,'low roof '+i)
      }
    }
  }
  // Wall planes measured from returns on the two flanks and the rear.
  for(const m of [near,far]){
    close(cast(m,[-20,8,-20],[1,0,0]).x,-12.736,.001)
    close(cast(m,[20,8,-20],[-1,0,0]).x,12.736,.001)
    close(cast(m,[0,8,-40],[0,0,1]).z,-31.607,.001)
    close(into(m,-8.2,9.6),-1.067,.001,'west wing')
    close(into(m,8.2,9.6),-1.067,.001,'east wing')
  }
})

test('the party wall is solid from the galleries of Plaza A up to a membrane curb',()=>{
  for(const m of [near,far])for(let i=0;i+1<hall.partyChain.length;i++){
    const [x,z]=hall.partyChain[i],[a,b]=hall.partyChain[i+1],l=Math.hypot(a-x,b-z)
    const n=[-(b-z)/l,(a-x)/l]
    for(const f of [.06,.5,.94])for(const y of [5.4,7.8,10.5,10.93]){
      const o=[x+(a-x)*f+n[0],y,z+(b-z)*f+n[1]]
      const hit=cast(m,o,[-n[0],0,-n[1]])
      close(hit.distance,1,.001,'party wall')
      assert.ok(hit.out)
    }
    const at=(d)=>down(m,(x+a)/2+n[0]*d,(z+b)/2+n[1]*d)
    close(at(-.2),10.95,.001,'curb')
    close(at(-.45),10.57,.001,'roof beside the curb')
  }
})

test('the west wing keeps its diagonal front and re-entrant corner',()=>{
  const diagonal=Math.SQRT1_2
  for(const m of [near,far]){
    const front=cast(m,[-14.5,9.8,1.5],[diagonal,0,-diagonal])
    close(front.x-front.z,-8.833,.002,'diagonal front')
    // The notch is empty until the ray meets one of its two long arms.
    const notch=cast(m,[-14.5,8,-9.4],[1,0,0])
    close(notch.x,-9.948,.01,'notch arm')
    const apex=cast(m,[-14.5,8,-8.2715],[1,0,0])
    assert.ok(apex.x>-8.9&&apex.x<-8.7)
  }
})

test('every arcade bay is open to the recess in the near and far models',()=>{
  for(const [name,m] of Object.entries(levels)){
    for(const x of hall.bayLines)for(const y of [5.5,7.4]){
      close(into(m,x,y),0,.001,name+' pier')
      close(into(m,x+.49,y),0,.001,name+' pier edge')
    }
    for(const y of [5.5,7.4,8.6])for(const x of [-1.6,1.5])close(into(m,x,y),-3.048,.001,name+' stucco')
    for(const d of [-1,1]){
      close(into(m,d*5.2,7.4),-5.36,.001,name+' alcove')
      close(into(m,d*9.0,7.4),-3.658,.001,name+' door wall')
      close(into(m,d*10.2,7.4),name&&into(near,d*10.2,7.4),.001,'corner pier in both models')
    }
    // Diagonal openings lead behind the corner piers on both sides.
    for(const d of [-1,1]){
      const hit=cast(m,[d*13,7.3,.4],[-d*Math.SQRT1_2,0,-Math.SQRT1_2])
      assert.ok(hit.z<-3,name+' diagonal opening')
    }
  }
})

test('piers are one metre deep and the lintels, beams and ceiling differ in height',()=>{
  const side=cast(near,[1.5,7.4,-.5],[1,0,0])
  close(side.x,2.54,.001)
  for(const z of [-.05,-.98])close(cast(near,[1.5,7.4,z],[1,0,0]).x,2.54,.001)
  // The next obstacle behind the row of piers is the corner pier.
  close(cast(near,[1.5,7.4,-1.5],[1,0,0]).x,9.9-.813,.001,'recess behind the piers')
  for(const m of [near,far]){
    close(up(m,1.5,-.5),8.7376,.001,'lintel')
    close(up(m,3.048,-2),8.7376,.001,'beam')
    for(const x of [-9.3,-7.5,-1.5,1.5,7.5,9.3])close(up(m,x,-2.6),8.94,.001,'ceiling')
    for(const d of [-1,1])close(up(m,d*5.2,-4.5),8.7376,.001,'alcove ceiling')
    // Nothing from the recess may stand in front of the wing walls.
    for(const x of [-9.6,-8.3,-7,7,8.3,9.6])for(const y of [8.9,8.94,8.98])close(into(m,x,y),-1.067,.001,'wing lintel')
  }
})

test('two real door pairs have set-back leaves, clear gaps and one projecting lever',()=>{
  for(const d of [-1,1]){
    const x=d*hall.door.mid
    close(into(far,x+.4,7),-3.658-.065,.001)
    close(into(near,x-d*.7,5.6),-3.658-.063,.001,'leaf')
    close(into(near,x+.3,7.6),-3.658-.063,.001,'panel over the leaves')
    close(into(near,x+.95,6.6),-3.658-.045,.001,'frame')
    assert.ok(into(near,x,6.6)<-3.8,'gap at the meeting stiles')
    assert.ok(into(near,x+.6,hall.grade+hall.door.leaf+.0125)<-3.8,'gap below the panel')
    close(into(near,x+.14,hall.grade+.973),-3.658-.063+.0725,.002,'lever')
    close(into(near,x-.14,hall.grade+.973),-3.658-.063,.001,'no lever on the inactive leaf')
    close(into(near,x,7.95),-3.658,.001,'wall above the frame')
    close(into(near,x,7.88),-3.658-.045,.001,'head of the frame')
  }
  for(const {edge,u,sill} of hall.exits){
    const [x,z]=hall.westChain[edge],[a,b]=hall.westChain[edge+1],l=Math.hypot(a-x,b-z)
    const [p,q]=[(a-x)/l,(b-z)/l]
    for(const m of [near,far]){
      const o=[x+p*(u+.4)-q*5,sill+1.6,z+q*(u+.4)+p*5]
      close(cast(m,o,[q,0,-p]).distance,5.064,.003,'exit leaf')
      close(cast(m,[o[0],sill-.3,o[2]],[q,0,-p]).distance,5,.001,'wall under the sill')
    }
  }
})

test('five registered marks and thin raised letters stand on the gable',()=>{
  assert.equal(inscriptions.length,0)
  const heights=[2,8,10,8,2]
  assert.deepEqual(entry.marks,heights)
  for(const [i,x] of hall.bayLines.entries()){
    const y=entry.markFoot+heights[i]*.1016
    for(const [m,v] of [[near,.0105],[far,.015]]){
      close(into(m,x+.05,entry.markFoot+.04),v,.001,'mark foot')
      close(into(m,x+.05,y-.04),v,.001,'mark head')
      close(into(m,x+.05,y+.05),0,.001,'brick above')
      close(into(m,x+.05,entry.markFoot-.05),0,.001,'brick below')
    }
  }
  // Letter fronts, collected from the vertices that leave the wall.
  const xs=[],ys=[],zs=[],{pos}=near.g
  for(let i=0;i<pos.length;i+=3){
    const [x,y,z]=[pos[i]-grid.x,pos[i+1],pos[i+2]-grid.z]
    const u=x*c+z*k,v=z*c-x*k
    if(v<.012||v>.07||y<9.5||y>10.1||Math.abs(u)>6)continue
    xs.push(u);ys.push(y);zs.push(v)
  }
  assert.ok(xs.length>1000)
  close(Math.min(...xs),-1.98,.05);close(Math.max(...xs),1.98,.05)
  close(Math.min(...ys),9.69,.1);close(Math.max(...ys)-Math.min(...ys),.18,.03)
  assert.ok(Math.max(...zs)>.03&&Math.max(...zs)<.065)
  // The widest gap falls before the last word.
  xs.sort((a,b)=>a-b)
  let gap=0,at=0
  for(let i=1;i<xs.length;i++)if(xs[i]-xs[i-1]>gap){gap=xs[i]-xs[i-1];at=xs[i]}
  assert.ok(gap>.1&&at>1,`widest gap ${gap} at ${at}`)
})

test('roof locks share a 390 mm pitch and both clamp rows follow the ridge',()=>{
  close(roof.seam,.39,1e-9)
  const {x,start,pitch,count}=roof.clamps
  close(pitch/roof.seam,2,1e-9)
  for(const d of [-1,1])for(const i of [0,7,count-1]){
    const z=start-i*pitch,y=hall.arch(x,hall.wide)
    assert.ok(z<hall.spring-.425&&z>hall.rear+.425)
    close(down(near,d*x,z),y+.09,.012,'clamp')
    assert.ok(down(near,d*x,z-pitch/2-.05)<y+.04,'open pan between clamps')
  }
  // A lock crosses each pan joint on both vaults.
  for(const [vault,n] of [[hall.front,-13],[hall.wide,-50]]){
    const y=hall.arch(1,vault)
    assert.ok(down(near,1,n*.39)-y>.02)
    assert.ok(Math.abs(down(near,1,(n+.5)*.39)-y)<.006)
  }
  for(const [u,v] of roof.drains)close(down(near,u,v),10.683,.002,'drain')
})

test('surfaces face outdoors and the shell has no open seams',()=>{
  const wrong=[]
  for(const [name,m] of Object.entries(levels)){
    // Start above the plaza grade, which covers the foot of the front.
    for(let i=0;i<72;i++)for(const y of [5.3,6.1,7.3,8.8,9.7,10.95,12.4]){
      const a=i*Math.PI/36+.013,e=[29*Math.sin(a),y,-15+29*Math.cos(a)]
      const hit=cast(m,e,[-Math.sin(a)+.031,0,-Math.cos(a)+.017])
      if(hit&&!hit.out)wrong.push([name,y,a])
    }
    for(let x=-12.61;x<14;x+=.83)for(let z=-31.4;z<0;z+=.97){
      const hit=cast(m,[x,30,z],[.03,-1,.05])
      if(hit&&!hit.out)wrong.push([name,x,z])
    }
  }
  assert.deepEqual(wrong,[])
})

test('mesh data are finite and both versions stay within their triangle budgets',()=>{
  for(const {g} of [near,far]){
    const {pos,col,uv}=g
    for(const list of [pos,col,uv])assert.ok(list.every(Number.isFinite))
    let top=-Infinity,foot=Infinity
    for(let i=1;i<pos.length;i+=3){top=Math.max(top,pos[i]);foot=Math.min(foot,pos[i])}
    close(top,14.081,.003);close(foot,2.18,.001)
  }
  assert.ok(near.triangles<15200,'near '+near.triangles)
  assert.ok(far.triangles<1500,'far '+far.triangles)
})
