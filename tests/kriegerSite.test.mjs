import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inflateSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [site,survey,plan,grading,{kriegerCourt},mesh,{decodeContours}]=await modules(
  'world/kriegerSite','world/surveySites','world/kriegerPlan','world/kriegerGrades',
  'world/kriegerCourt','world/mesh','world/contours')
const {kriegerLevel,underKrieger,kriegerSoil,kriegerTreeWell:well,kriegerBeds}=site
const {bridge,upper,lower}=plan
const {flights,grades,station,stepY}=grading
const world=(u,v)=>survey.plan(survey.kriegerGrid,u,v)
const walk=(u,v,previous,ceiling)=>kriegerLevel(...world(u,v),previous,ceiling)
const close=(a,b,e=.002)=>assert.ok(Math.abs(a-b)<e,a+' differs from '+b)
const batch=new mesh.Batch()
kriegerCourt(batch)
const court=batch.mesh(new MeshBasicMaterial())
function top(u,v,h=7){
  const [x,z]=world(u,v)
  const [hit]=new Raycaster(new Vector3(x,h,z),new Vector3(0,-1,0)).intersectObject(court,false)
  if(hit)return {y:hit.point.y,finish:court.geometry.attributes.finish.getX(hit.face.a)}
}

test('the five exterior flights have physical treads at the sampled walking elevations',()=>{
  assert.deepEqual(flights.map(f=>f.count),[11,12,10,10,10])
  for(const f of flights){
    const cross=(f.lo+f.hi)*.5+.114
    const xy=s=>f.axis==='v'?[cross,s]:[f.axis==='-u'?-s:s,cross]
    let previous=f.start
    for(let i=1;i<f.count;i++){
      const y=stepY(f,i),[u,v]=xy((station(f,i-1)+station(f,i))*.5)
      assert.ok(previous-y>.123&&previous-y<.143)
      close(walk(u,v,previous),y)
      const surface=top(u,v)
      close(surface.y,y)
      assert.equal(surface.finish,f.axis==='u'?mesh.EXPOSED:mesh.TILES)
      previous=y
    }
    const p=xy(f.b+.052)
    close(walk(...p,previous),f.end,.008)
    close(top(...p).y,f.end,.008)
  }
})

test('the grade from Ring Mall crosses below the bridge without switching floors',()=>{
  let previous=.5
  for(let u=-49.97;u<44.99;u+=.054){
    const h=walk(u,22.47,previous)
    assert.ok(Number.isFinite(h)&&Math.abs(h-previous)<.144,'gap at '+u+' with y='+h)
    if(u>bridge.left&&u<bridge.right)assert.ok(h< -1.83&&h> -2)
    previous=h
  }
  close(walk(-13.88,22.47),-1.933,.015)
  close(walk(-13.88,22.47,2.19,1.85),walk(-13.88,22.47))
  assert.equal(walk(-13.8,31.2,-1.9),undefined)
  assert.equal(walk(-13.8,31.2,2.19,1.85),undefined)
  assert.equal(walk(-13.8,34.01,2.19),undefined)
})

test('the upper landing reaches Humanities Hall and the park-side gallery descends to the tables',()=>{
  let prev=.655
  function move(u,v){
    const h=walk(u,v,prev)
    assert.ok(Number.isFinite(h)&&Math.abs(h-prev)<.149,'gap at '+[u,v]+' from '+prev+' to '+h)
    prev=h
  }
  for(let u=-38.17;u< -34;u+=.036)move(u,0)
  for(let v=0;v<=8.49;v+=.06)move(-34,v)
  for(let u=-34;u<= -12.3;u+=.06)move(u,8.49)
  close(prev,upper)
  for(let v=8.49;v<=33.832;v+=.054)move(-12.3,v)
  close(prev,bridge.y)
  prev=lower
  for(let v=8.5;v<=21.6;v+=.045)move(27.39,v)
  close(prev,-3.206,.014)
  assert.equal(walk(6,0),undefined)
  assert.equal(kriegerLevel(-75.3,-80.4),undefined)
  assert.equal(underKrieger(-75.3,-80.4,.255),.255)
})

test('both grade seams shared with 601 preserve the break at the high retaining wall',()=>{
  const check=(v,row)=>{
    for(let i=1;i<row.length;i++){
      const [u,y]=row[i-1],[x,z]=row[i]
      for(const t of [.0002,.22,.48,.73,.9998]){
        const a=u+t*(x-u),h=y+t*(z-y)
        close(walk(a,v),h,.00003)
      }
    }
  }
  check(29.6,[[-50,.45],[-42,.6],[-34,.737],[-23.25,.737]])
  check(29.6,[[-23.25,-1.878],[-18,-1.9],[-14,-1.89],[-10,-1.98],[-4.88,-2.015]])
  check(28.8,[[-4.88,-3.19],[2,-3.27],[10,-3.34],[18,-3.24],[25,-3.174],
    [29,-3.174],[36,-3.227],[45,-3.32]])
})

test('the planting schedule exposes soil heights separately from the occupied galleries',()=>{
  for(const {path} of kriegerBeds){
    assert.ok(path.length>=4)
    const u=path.reduce((a,p)=>a+p[0],0)/path.length
    const v=path.reduce((a,p)=>a+p[1],0)/path.length
    assert.ok(Number.isFinite(kriegerSoil(u,v)),[u,v].join())
  }
  for(const [u,v] of [[-37,-4],[-37,8],[-27,11.98],[7,13.1],[33.7,11.85],[well.u,well.v]]){
    close(top(u,v).y,kriegerSoil(u,v))
    assert.equal(top(u,v).finish,mesh.MULCH)
  }
  close(walk(well.u,well.v),well.soil)
  close(top(well.u+well.r-.319,well.v+.026).y,well.top)
  assert.equal(kriegerSoil(-42,20),undefined)
  assert.ok(kriegerSoil(9.86,8.83)< -2.5)
  close(walk(9.86,8.83),lower)
})

test('round patio tables and solar charging tables occupy the two ends of the plaza',()=>{
  for(const u of [5.856,10.51,15.324,19.911]){
    for(const v of [18.602,25.079]){
      const hit=top(u+.207,v+.116)
      close(hit.y-walk(u,v),.764)
      assert.equal(hit.finish,mesh.PERFORATED_STEEL)
    }
  }
  for(const v of [15.463,21.648,27.266]){
    const panel=top(43.97,v+.022)
    close(panel.y-walk(43.928,v),2.449)
    assert.equal(panel.finish,mesh.SOLAR)
  }
  for(const u of [3.249,11.64,19.44,29.13,38.49])close(top(u,22).y,walk(u,22))
})

test('the courtyard mesh has valid normals and no collapsed triangles',()=>{
  const {pos,normals,idx}=batch
  assert.ok(pos.every(Number.isFinite)&&normals.every(Number.isFinite))
  assert.equal(idx.length%3,0)
  const p=i=>new Vector3().fromArray(pos,idx[i]*3)
  for(let i=0;i<idx.length;i+=3){
    const a=p(i)
    assert.ok(p(i+1).sub(a).cross(p(i+2).sub(a)).lengthSq()>1e-17,'triangle '+(i/3))
  }
})

test('the clipped 1 m terrain stays below the triangle surface even at the lower risers',()=>{
  const data=name=>readFileSync(new URL('../public/data/'+name,import.meta.url))
  const [left,back,w,d]=JSON.parse(data('campus.json')).extent
  const cm=decodeContours(inflateSync(data('contours.bin')),w,d)
  const heights=new Map()
  const h=(x,z)=>{
    const index=(z-back)*(w+1)+x-left
    if(!heights.has(index)){
      const raw=.01*cm[index],cut=underKrieger(x,z,raw)
      assert.ok(cut<=raw)
      heights.set(index,.01*Math.round(100*cut))
    }
    return heights.get(index)
  }
  function terrain(x,z){
    const i=Math.floor(x),j=Math.floor(z),p=x-i,q=z-j
    return p+q<=1?h(i,j)*(1-p-q)+p*h(i+1,j)+q*h(i,j+1):
      h(i+1,j+1)*(p+q-1)+h(i+1,j)*(1-q)+h(i,j+1)*(1-p)
  }
  // Both surfaces are planar inside a pair of intersecting triangles.
  // Their greatest height difference occurs at a corner of the overlap.
  // Check grade vertices, crossed grid lines (including diagonals), and
  // all integer grid vertices in the grade triangle.
  let worst=-Infinity,place
  function check(x,z,y){
    const e=terrain(x,z)-y
    if(e>worst){worst=e;place=[...survey.metric(survey.kriegerGrid,x,z),y]}
  }
  for(const {a,b,c} of grades){
    const pts=[a,b,c].map(([u,v,y])=>[...world(u,v),y])
    for(let i=0;i<3;i++){
      const [x,z,h]=pts[i],[u,v,k]=pts[(i+1)%3]
      check(x,z,h)
      for(const [p,q] of [[x,u],[z,v],[x+z,u+v]]){
        for(let j=Math.floor(Math.min(p,q))+1;j<Math.max(p,q);j++){
          const t=(j-p)/(q-p)
          check(x+(u-x)*t,z+(v-z)*t,h+(k-h)*t)
        }
      }
    }
    const [[x,z,h],[u,v,k],[r,s,m]]=pts
    const det=(u-x)*(s-z)-(v-z)*(r-x)
    assert.ok(det>0)
    for(let i=Math.ceil(Math.min(x,u,r));i<=Math.max(x,u,r);i++)
      for(let j=Math.ceil(Math.min(z,v,s));j<=Math.max(z,v,s);j++){
        const p=((i-x)*(s-z)-(j-z)*(r-x))/det,q=((j-z)*(u-x)-(i-x)*(v-z))/det
        if(p>=0&&q>=0&&p+q<=1)check(i,j,h+(k-h)*p+(m-h)*q)
      }
  }
  assert.ok(worst<-.012,'terrain offset '+worst+' at '+place)
})
