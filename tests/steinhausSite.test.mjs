import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [{steinhausGrid:g,plan},{Batch},{steinhausCourt},site,{decodeContours}]=await modules(
  'world/surveySites','world/mesh','world/steinhausCourt','world/steinhausSite','world/contours')
const batch=new Batch()
steinhausCourt(batch)
const court=batch.mesh(new MeshBasicMaterial())
const level=(u,v,last,cap)=>site.steinhausLevel(...plan(g,u,v),last,cap)
function close(a,b,tol=.005){
  assert.ok(Math.abs(a-b)<tol,a+' differs from '+b)
}
function down(u,v,y=12){
  const [x,z]=plan(g,u,v)
  return new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0)).intersectObject(court,false)
}
function ground(u,v,y){
  close(level(u,v),y)
  const hits=down(u,v,y+.226)
  assert.ok(hits.some(p=>Math.abs(p.point.y-y)<.004),'missing pavement at '+[u,v,y])
}

test('the lower plaza joins at the agreed survey stations and leaves the common court clear',()=>{
  for(const [u,y] of [[-32,5.72],[-28,5.72],[-26,5.745],[-20,5.77],[-13,5.795],[-8,5.82]]){
    ground(u,21.768,y)
    assert.equal(level(u,21.84),undefined)
  }
  close(level(11.37,21.76),9.539)
  assert.equal(level(22.98,21.805),undefined)
  assert.equal(level(28.8,25.411),undefined)
  assert.equal(level(0,0),undefined)
  assert.equal(level(101,5),undefined)
})

test('a walker arriving on the upper deck can circle the open ground floor',()=>{
  for(const [u,v] of [[-18.763,20.267],[-29.343,-2.638],[29.165,-7.534],[11.416,-19.32]]){
    close(level(u,v,9.515),9.539)
    const y=level(u,v,5.78)
    assert.ok(y<6&&y>2)
    close(level(u,v,9.515,8.124),y)
  }
  close(level(20.13,15.47),9.539)
  close(level(20.13,15.47,5.845),5.84)
})

test('the east descent keeps a level intermediate landing and separate treads',()=>{
  const {a,mid,next,b,top,half,low}=site.short
  for(const [u,x,upper,lower,n] of [[a,mid,top,half,12],[next,b,half,low,10]]){
    for(let i=1;i<n;i++){
      const t=u+(x-u)*(i-.5)/(n-1),height=upper+(lower-upper)*i/n
      for(const v of [22.179,23.462,24.812])ground(t,v,height)
    }
  }
  for(const u of [28.65,29.244,29.856])ground(u,23.37,half)
  ground(34.726,23.37,5.8694)
  close(down(34.38,25.363)[0].point.y,9.52)
})

test('the winding north-west stairs end at the low service drive',()=>{
  ground(-29.044,-34.77,4.268)
  ground((-29.044-33.469)/2,(-35.174-37.568)/2,3.658)
  ground(-33.469,-37.878,3.048)
  ground(-33.469,-40.671,1.892)
  ground(-33.469,-44.724,.356)
  // The path rises 225 mm before the first descent.
  ground(-29.044,-26.526,5.9295)
  ground(-29.044,-31.282,6.042)
  for(const [u,v,x,z] of [[-29.044,-31.282,-29.044,-35.174],
    [-29.044,-35.174,-33.469,-37.568],[-33.469,-37.568,-33.469,-45.22]]){
    let h=level(u,v)
    for(let i=1;i<=150;i++){
      const next=level(u+(x-u)*i/150,v+(z-v)*i/150)
      assert.ok(next<=h+.0001&&next>=h-.174)
      h=next
    }
  }
})

test('loading apron, raised dock and upper access occupy distinct planes',()=>{
  ground(5.19,-26.568,site.road(5.19,-26.568))
  ground(12.162,-22.482,2.236)
  ground(20.738,-27.62,2.236)
  ground(23.485,-27.685,5.8315)
  ground(18.581,-32.86,3.814)
  assert.ok(level(33.998,11.313)>level(27.251,11.313)+1.8)
  assert.ok(level(32.31,1.37)>level(32.31,-8.937)+2)
})

test('the exposed triangles and 1 m relief agree with every walkable grade',()=>{
  const raw=file=>readFileSync(new URL('../public/data/'+file,import.meta.url))
  const [left,top,w,d]=JSON.parse(raw('campus.json')).extent
  const source=decodeContours(inflateSync(raw('contours.bin')),w,d),cuts=new Map()
  function cut(i,j){
    const k=i-left+(j-top)*(w+1)
    if(!cuts.has(k)){
      const h=site.underSteinhaus(i,j,source[k]*.01)
      assert.ok(h<=source[k]*.01)
      cuts.set(k,Math.round(100*h)*.01)
    }
    return cuts.get(k)
  }
  function below(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    return u+v<=1?cut(i,j)*(1-u-v)+cut(i+1,j)*u+cut(i,j+1)*v:
      cut(i+1,j+1)*(u+v-1)+cut(i,j+1)*(1-u)+cut(i+1,j)*(1-v)
  }
  for(const {a,b,c} of site.surfaces){
    for(let i=0;i<10;i++)for(let j=0;j<10-i;j++){
      const t=(i+.31)/10,r=(j+.33)/10
      const [u,v,y]=a.map((k,id)=>t*k+r*b[id]+(1-t-r)*c[id])
      close(level(u,v,5),y,.0001)
      const [x,z]=plan(g,u,v)
      assert.ok(below(x,z)<y-.012,'terrain breaks through grade at '+[u,v,y])
      if(i===3&&j===3)assert.ok(down(u,v).some(p=>Math.abs(p.point.y-y)<.002))
    }
  }
  assert.equal(site.underSteinhaus(0,0,18),18)
})

test('the runs share one set of posts across mitered landings',()=>{
  const {pos,idx}=batch
  const faces=new Set()
  for(let i=0;i<idx.length;i+=3){
    const points=[idx[i],idx[i+1],idx[i+2]].flatMap(k=>[pos[k*3],pos[k*3+1],pos[k*3+2]])
    assert.ok(points.every(Number.isFinite))
    faces.add(points.join(','))
  }
  assert.equal(faces.size,idx.length/3)
})
