import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [{plan},mesh,{Inscriptions},{middleTower,towerSections},tower,shell,skin,letters]=await modules(
  'world/surveySites','world/mesh','world/craft','world/middleTower','world/middleTowerPlan',
  'world/middleTowerShell','world/middleTowerSkin','world/middleTowerLetters')
const solid=new mesh.Batch(),film=new mesh.Batch(),distant=new mesh.Batch()
middleTower(solid,new Inscriptions(),film,{pavilions:true})
middleTower(distant,undefined,undefined,{pavilions:true})
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),glazing=film.mesh(mat)
const OUT={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}
const {bands,cell,storeys}=tower
function close(a,b,tolerance=.006,label=''){
  assert.ok(Math.abs(a-b)<tolerance,a+' differs from '+b+' '+label)
}
function rays(name,a,b,y,[da,h,db],model=near){
  const g=tower.towerGrids[name],[x,z]=plan(g,a,b)
  const d=new Vector3(g.c*da-g.s*db,h,g.s*da+g.c*db).normalize()
  return new Raycaster(new Vector3(x,y,z),d).intersectObject(model,false)
    .map(hit=>Object.assign(hit,{inward:hit.face.normal.dot(d)<0}))
}
const ray=(...p)=>rays(...p)[0]
const down=(name,a,b,m=near,y=45)=>ray(name,a,b,y,[0,-1,0],m)
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
// Look square at a face from `off` metres outside `plane`.
function at({grid,side},plane,q,y,m=near,off=1.6){
  const [a,b]=OUT[side],flat=side==='n'||side==='s'
  return ray(grid,flat?q:plane+a*off,flat?plane+b*off:q,y,[-a,0,-b],m)
}
const middle=c=>(c.a+c.b)/2
// The light above the head transom never opens.
const upper=floor=>bands[floor]+(cell.head+cell.top)/2+.02
function glazed(face,plane,q,y,label){
  const pane=at(face,plane,q,y,glazing),sheet=at(face,plane,q,y,far),room=at(face,plane,q,y,near,1.45)
  assert.equal(finish(pane),mesh.COATED_GLASS,label)
  assert.equal(finish(sheet),mesh.GLASS,label)
  close(pane.distance,1.6-skin.pane,.002,label)
  close(sheet.distance,pane.distance,.002,label)
  assert.ok(room.distance>1.45-skin.pane+.6,'no depth behind '+label)
  assert.ok(room.inward,'reversed face behind '+label)
}

test('23 bays stand .99 m proud with clear near glass, rooms and matching far glass',()=>{
  assert.equal(tower.bays.length,23)
  for(const [i,b] of tower.bays.entries()){
    const w=tower.wall(b.wall),out=w.side==='n'||w.side==='w'?-1:1,plane=w.plane+out*tower.bayProjection
    const columns=tower.bayColumns(b)
    assert.deepEqual(columns.map(c=>c.kind).sort().join(''),b.long?'iijjoopp':'ijop')
    const open=columns.filter(c=>c.kind!=='p')
    for(let floor=0;floor<storeys;floor++){
      const c=open[(i+floor)%open.length]
      glazed(w,plane,c.a+.3*(c.b-c.a),upper(floor),b.name+' floor '+floor)
      for(const m of [near,far])close(at(w,plane,middle(c),bands[floor],m,.2).distance,.2,.002,'spandrel')
      const panel=columns.find(c=>c.kind==='p')
      for(const m of [near,far])close(at(w,plane,middle(panel),bands[floor]+1.7,m,.03).distance,.075,.002,'panel')
    }
  }
})
test('the opening light of each pair changes sides from floor to floor',()=>{
  assert.deepEqual(tower.swap,[true,false,false,true,false])
  for(let floor=0;floor<storeys;floor++){
    const pair=['i','j'].map(k=>tower.kindOn(k,floor))
    assert.deepEqual([...pair].sort(),['f','o'])
    assert.equal(pair[0],tower.swap[floor]?'o':'f')
  }
  // Lime at the terrace turns to blue at the top.
  const hue=skin.casementTints.map(c=>parseInt(c.slice(1,3),16)-parseInt(c.slice(5,7),16))
  assert.equal(hue.length,storeys)
  for(let i=1;i<hue.length;i++)if(i<4)assert.ok(hue[i]<hue[i-1])
  assert.ok(hue[0]>100&&hue[4]<-50)
})
test('narrow windows sit on the precast joints between neighbouring bays',()=>{
  assert.ok(shell.strips.length>=12)
  for(const p of shell.strips){
    const w=tower.wall(p.wall),q=p.a+.35
    for(let k=1;k<=storeys;k++)for(const m of [near,far]){
      const y=tower.joints[k],pane=at(w,w.plane,q,y+.16,m===near?glazing:far,.6)
      close(pane.distance,.75,.002,p.wall+' strip '+k)
      assert.equal(finish(pane),m===near?mesh.COATED_GLASS:mesh.GLASS)
      const above=at(w,w.plane,q,y+shell.stripHeight+.07,m,.6)
      close(above.distance,.6,.1,'wall over '+p.wall)
      assert.equal(finish(above),mesh.SANDED)
    }
  }
  close(tower.joints[1],22.66,.001);close(tower.joints[5],35.64,.001)
})
test('perforated blades shade the west boxes and awnings only the sunny bays',()=>{
  for(const m of [near,far]){
    for(const b of tower.boxes)for(const q of b.fins)for(let floor=0;floor<storeys;floor++){
      const y=bands[floor]+1.5,blade=d=>rays(b.grid,b.front-d,q-.2,y,[0,0,1],m).find(h=>finish(h)===mesh.PERFORATED_STEEL)
      close(blade(.4).distance,.177,.003,b.name)
      // The blade ends .62 m from the glass, and an open light hangs clear of it.
      assert.ok(!(blade(tower.finDepth+.05)?.distance<.4))
      for(const d of [.1,.3,.5]){
        const start=ray(b.grid,b.front-d,q-.0345,y,[0,0,-1],m)
        assert.ok(!start||start.inward&&start.distance>.004,'an open light runs into a blade')
      }
    }
    for(const b of tower.bays){
      const w=tower.wall(b.wall),out=w.side==='n'?-1:1,v=w.plane+out*(tower.bayProjection+.45)
      const c=tower.bayColumns(b).find(c=>c.kind==='o'),shades=tower.bayShades(b)
      const hit=down(w.grid,c.a+.1,v,m,bands[2]+3)
      if(b.shade){
        assert.equal(finish(hit),mesh.PERFORATED_STEEL,b.name)
        close(hit.point.y,bands[2]+cell.head+.073,.004)
        assert.equal(shades.length,b.long?3:2)
      }else assert.ok(!hit||hit.point.y<bands[2]+cell.head-.02,b.name+' has no awning')
    }
  }
})
test('the west boxes, their visors and the set-back rooms below keep their depths',()=>{
  for(const m of [near,far])for(const b of tower.boxes){
    const visor=down(b.grid,(b.front+b.canopy)/2,(b.north+b.south)/2,m)
    close(visor.point.y,tower.bayTop,.002)
    close(ray(b.grid,b.canopy-1,b.north+2,36.2,[1,0,0],m).distance,1,.04,'visor edge')
    const under=ray(b.grid,(b.front+b.canopy)/2-.2,b.north+.6,35,[0,1,0],m)
    close(under.point.y,tower.fascia,.02)
  }
  for(const b of tower.boxes)for(let floor=0;floor<storeys;floor++)for(const c of b.west.filter(c=>c.kind!=='p').slice(0,3))
    glazed({grid:b.grid,side:'w'},b.front,c.a+.35*(c.b-c.a),upper(floor),b.name+' '+floor)
  for(const r of tower.boxRooms){
    const q=r.b[0]+(r.b[1]-r.b[0])*.4/r.n[0]*1.5
    for(const m of [near,far]){
      const pane=ray(r.grid,r.a[0]-1,q,16.6,[1,0,0],m===near?glazing:far)
      close(pane.distance,1.08,.002,r.name)
      close(ray(r.grid,r.a[0]-1,q,19.2,[1,0,0],m).distance,1,.02,'metal head')
    }
  }
})
test('daylight crosses the five link floors from the court to the east',()=>{
  const [west,east]=tower.linkFaces
  assert.equal(west.cuts.length-1,11)
  for(const l of tower.linkFaces)for(let floor=0;floor<storeys;floor++){
    assert.equal(tower.linkKinds(l,floor).length,l.cuts.length-1)
    for(const i of [2,5]){
      const q=l.cuts[i]+.3*(l.cuts[i+1]-l.cuts[i]),y=upper(floor)
      const pane=at(l,l.plane,q,y,glazing),sheet=at(l,l.plane,q,y,far)
      close(pane.distance,1.6-skin.pane,.002);close(sheet.distance,pane.distance,.002)
    }
  }
  // A level line above the blinds passes both fronts and nothing solid.
  const line=[tower.linkFaces[0].grid,west.plane-1,-1.6,upper(2),[1,0,0]]
  const panes=rays(...line,glazing).filter(h=>h.distance<14),walls=rays(...line).filter(h=>h.distance<8)
  assert.ok(panes.length>=2,'seen through '+panes.length+' panes')
  assert.equal(walls.length,0,'the lounge is blocked')
  assert.equal(finish(ray(...line,far)),mesh.GLASS)
  assert.ok(east.plane>west.plane)
})
test('the link floors stop at the two stair bays and rest on two beams',()=>{
  for(const s of tower.stairs){
    const a=s.span[0]+.6,b=(s.inner+s.outer)/2
    // Only the landing of the stair itself lies at each floor.
    const levels=rays(s.grid,a,b,bands[2]+1,[0,-1,0]).filter(h=>h.point.y>bands[2]-.3)
    assert.deepEqual([...new Set(levels.map(h=>h.point.y.toFixed(2)))],[(bands[2]+.12).toFixed(2),(bands[2]-.02).toFixed(2)],s.name)
  }
  for(const m of [near,far])for(const q of tower.linkBeams)for(const t of [.2,.5,.8]){
    const hit=ray(q.grid,(q.a[0]+q.a[1])/2,q.b[0]+(q.b[1]-q.b[0])*t,18.9,[0,1,0],m)
    if(hit.point.y>tower.linkBeam+.01)assert.fail('no beam at '+[q.grid,t])
  }
})
test('seamed stair roofs rise away from the link with tall glass below',()=>{
  for(const m of [near,far])for(const s of tower.stairs){
    const mid=(s.span[0]+s.span[1])/2
    for(const t of [.1,.5,.9]){
      const b=s.inner+(s.outer-s.inner)*t,hit=down(s.grid,mid,b,m)
      close(hit.point.y,tower.stairRoof(s,b),.003,s.name)
      assert.equal(finish(hit),mesh.STANDING_SEAM)
    }
    assert.ok(tower.stairRoof(s,s.outer)>tower.stairRoof(s,s.inner)+.6)
    const pane=at({grid:s.grid,side:s.face},s.outer+(s.face==='s'?-.12:.12),mid+.4,37.4,m===near?glazing:far)
    close(pane.distance,1.7,.003)
  }
})
test('five solar rows a tower tilt 15 degrees and roof plant keeps its measured tops',()=>{
  for(const m of [near,far]){
    for(const r of tower.solar){
      close(Math.atan(Math.abs(r.k))*180/Math.PI,15,.15)
      for(const [a,b] of r.a)for(let i=0;i<r.rows;i++){
        const v=r.b[0]+(r.b[1]-r.b[0])*(i+.5)/r.rows,hit=down(r.grid,(a+b)/2+.3,v,m)
        close(hit.point.y,r.h+r.k*v,.004,r.name)
        assert.equal(finish(hit),mesh.SOLAR)
      }
    }
    for(const u of tower.units){
      const hit=down(u.grid,u.a[0]+.05,u.b[0]+.05,m)
      close(hit.point.y,u.top,u.kind==='fan'?.14:.002,u.name)
    }
    for(const o of tower.booms){
      const t=.3,a=o.from[0]+(o.to[0]-o.from[0])*t,b=o.from[1]+(o.to[1]-o.from[1])*t
      close(down(o.grid,a,b,m).point.y,o.y,.05,'aerial boom')
    }
    const d=tower.duct
    close(down(d.grid,d.a,(d.b[1]+d.b[2])/2+.3,m).point.y,d.high,.03,'duct')
  }
})
test('terrace openings hold glass at the plan depth and keep the service threshold',()=>{
  for(const s of tower.shops){
    const w=tower.wall(s.wall),step=(s.span[1]-s.span[0])/s.n,i=[...Array(s.n).keys()].find(i=>!s.doors?.includes(i))
    const q=s.span[0]+step*(i+.5),y=s.y+1.7
    for(const m of [near,far]){
      const pane=at(w,w.plane,q,y,m===near?glazing:far,.3)
      close(pane.distance,.3+(s.back??.14),.002,s.wall)
    }
    const room=at(w,w.plane,q,y,near,.05)
    assert.ok(room.distance>1.5&&room.inward,'no room behind '+s.wall)
  }
  const d=tower.terraceDoor,w=tower.wall(d.wall),q=(d.a+d.b)/2
  for(const m of [near,far]){
    close(d.y,tower.terrace,1e-9)
    close(at(w,w.plane,q,16.5,m,.3).distance,.4,.03)
    close(down(w.grid,q,w.plane+.05,m,16.5).point.y,tower.terrace,.02,'threshold')
  }
  assert.ok(tower.boxRoomHead<tower.towerUnder&&tower.shopHead<tower.towerUnder)
})
test('every terrace door is level with the podium paving, with no sill across it',()=>{
  let doors=0
  for(const s of tower.shops)for(const [p,q] of tower.doorways(s.span,s.n,s.doors)){
    const w=tower.wall(s.wall),[a,b]=OUT[w.side],flat=w.side==='n'||w.side==='s',back=s.back??.14
    doors++
    for(const m of [near,far]){
      for(const t of [.25,.75])for(const d of [.06,-.06]){
        const n=w.plane-(flat?b:a)*(back+d),u=p+(q-p)*t
        // Inside the opening the first surface below knee height is the threshold.
        const hit=ray(w.grid,flat?u:n,flat?n:u,15.594,[0,-1,0],m)
        close(hit.point.y,tower.threshold,.001,s.wall)
      }
      const rail=at(w,w.plane,p+(q-p)*.3,15.64,m,.4)
      assert.equal(finish(rail),mesh.ALUMINUM,s.wall+' door is blocked by its sill')
      close(rail.distance,.4+back-.048,.006)
    }
    const beside=at(w,w.plane,p-.4,s.y-.03,near,.3)
    if(s.y>tower.terrace)assert.equal(finish(beside),mesh.SANDED)
  }
  assert.equal(doors,6)
  assert.ok(tower.threshold-15.586<.006&&tower.threshold>15.586)
})
test('DOME OF STARS climbs both sides of the blade sign, only in the near mesh',()=>{
  const s=tower.starSign,word='DOME OF STARS'
  const lettered=(side,q)=>{
    const g=new mesh.Batch(),e=new skin.TowerFace(towerSections(g)[s.grid],undefined,side,q)
    letters.towerWord(e,word,s.b-s.w/2-.05,s.y+.05,s.top-.05,.11)
    return g
  }
  for(const [side,q] of [['w',s.a-s.t/2],['e',s.a+s.t/2]]){
    const g=lettered(side,q),p=g.pos
    assert.ok(p.length>0&&p.every(Number.isFinite))
    for(let i=0;i<p.length;i+=3){
      const grid=tower.towerGrids[s.grid],x=p[i]-grid.x,z=p[i+2]-grid.z
      const a=x*grid.c+z*grid.s,b=z*grid.c-x*grid.s
      assert.ok(Math.abs(Math.abs(a-s.a)-s.t/2-.004)<.006,'letters leave the blade')
      assert.ok(b<s.b-.05&&b>s.b-.05-s.w&&p[i+1]>s.y&&p[i+1]<s.top,'letters overrun the blade')
    }
  }
  // Each of the ten letters adds strokes, and none is missing from the set.
  for(const c of new Set(word.replaceAll(' ',''))){
    const g=new mesh.Batch()
    letters.towerWord(new skin.TowerFace(towerSections(g).a,undefined,'w',0),c,0,0,1,.5)
    assert.ok(g.idx.length>0,'no glyph for '+c)
  }
  for(const [m,wanted] of [[near,.008],[far,0]]){
    let out=0
    for(let k=0;k<60;k++){
      const hit=ray(s.grid,s.a-1,s.b-.05-s.w/2,s.y+.06+k*(s.top-s.y-.12)/60,[1,0,0],m)
      out=Math.max(out,1-s.t/2-hit.distance)
    }
    close(out,wanted,.001)
  }
})
