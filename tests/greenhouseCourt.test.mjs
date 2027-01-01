import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {createCampus,modules} from './load.mjs'

const [{Campus},{uciGreenhouseGrid:grid,metric,plan},{Batch},{Inscriptions},
  {uciGreenhouse},{greenhouseCourt},{greenhousePaths,ringU}]=await modules(
  'world/campus','world/surveySites','world/mesh','world/craft','world/uciGreenhouse',
  'world/greenhouseCourt','world/greenhouseGrade')
const world=createCampus(Campus),g=new Batch()
greenhouseCourt(g)
const apron=g.idx.length/3
uciGreenhouse(g,new Inscriptions())
const geometry=g.mesh(new MeshBasicMaterial({side:DoubleSide}))
const xy=(u,v)=>plan(grid,u,v)
const close=(p,q,d=.008,note='')=>assert.ok(Math.abs(p-q)<d,note+' '+p+' versus '+q)
const hit=(u,v,y)=>{
  const [x,z]=xy(u,v)
  return new Raycaster(new Vector3(x,y,z),new Vector3(0,-1,0)).intersectObject(geometry,false)[0]?.point.y
}

function follow(path){
  let last
  for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[c,d]=path[j],m=Math.ceil(Math.hypot(c-a,d-b)/.094)
    for(let i=0;i<=m;i++){
      const u=a+(c-a)*i/m,v=b+(d-b)*i/m,p=xy(u,v),h=world.deck(...p,last)
      const note=[u,v,h].map(x=>x.toFixed(3)).join(' ')
      assert.ok(world.free(...p,.352),'wall at '+note)
      assert.ok(!world.blockedAt(...p,h,.246),'guard at '+note)
      if(last!==undefined)close(last,h,.19,'step at '+note)
      last=h
    }
  }
}

test('three corrected paths remain outside the two glass porches and both tanks',()=>{
  const doors=world.data.paths.filter(p=>p.k==='walk'&&
    (p.p[0]===-232.75||p.p[0]===-220.41||Math.hypot(p.p[0]-xy(-5.046,19.321)[0],p.p[1]-xy(-5.046,19.321)[1])<.02))
  assert.equal(doors.length,3)
  const old=JSON.stringify(doors)
  greenhousePaths(doors)
  assert.equal(JSON.stringify(doors),old)
  for(const {p,widths} of doors){
    if(widths)assert.equal(widths.length,p.length/2)
    const path=Array.from({length:p.length/2},(_,i)=>metric(grid,p[i*2],p[i*2+1]))
    follow(path)
    follow(path.reverse())
  }
})
test('canopy, parking landing and six risers share the same inner and outer levels',()=>{
  const route=[[-7.799,8.723],[-7.799,-2.93],[-11.616,-2.93],[-11.616,-4.4],[-7.479,-4.4]]
  follow(route)
  follow(route.reverse())
  for(const [u,v,y] of [[-7.65,-4.4,-.2],[-7.74,-8.917,-1.25],[-7.628,8.98,-1.25],
    [5.791,10.75,-.152],[5.832,-10.593,-.154],[-6.07,13.335,-.695],
    ...Array.from({length:5},(_,i)=>[-8.84-.28*i,-4.4,-.2-(i+1)*.175])]){
    const p=xy(u,v)
    close(world.deck(...p),y,.014)
    close(hit(u,v,y+.212),y,.014)
    assert.ok(world.surface(...p)<y-.005,'ground covers '+[u,v])
  }
  assert.ok(world.blockedAt(...xy(-9.476,-3.75),-.64,.28))
  assert.ok(g.pos.every(Number.isFinite))
  assert.ok(apron<6800,apron+' apron triangles')
})
test('Ring Road stays on the pavement beneath the higher returns at the lawn edge',()=>{
  for(const lane of [-2.24,0,2.24]){
    let last
    for(let v=-41;v<42;v+=.207){
      const p=xy(ringU(v)+lane,v),h=world.deck(...p)
      if(last!==undefined)close(h,last,.023)
      close(h,world.surface(...p),.03)
      last=h
    }
  }
})
