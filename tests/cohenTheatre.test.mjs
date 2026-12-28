import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DoubleSide, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { modules } from './load.mjs'

const [sites,mesh,{Inscriptions},{cohenTheatre},{cohenTheatreCourt},hall,{ducts}]=await modules(
  'world/surveySites','world/mesh','world/craft','world/cohenTheatre',
  'world/cohenTheatreCourt','world/cohenTheatrePlan','world/cohenTheatreRoof')
const {cohenTheatreGrid:grid,plan}=sites
const solid=new mesh.Batch(),distant=new mesh.Batch(),ground=new mesh.Batch()
cohenTheatre(solid,new Inscriptions())
cohenTheatre(distant)
cohenTheatreCourt(ground)
const mat=new MeshBasicMaterial({side:DoubleSide})
const near=solid.mesh(mat),far=distant.mesh(mat),court=ground.mesh(mat)
function close(a,b,tolerance,where=''){
  assert.ok(Math.abs(a-b)<=tolerance,a+' differs from '+b+' '+where)
}
const axis=([a,h,b])=>new Vector3(grid.c*a-grid.s*b,h,grid.s*a+grid.c*b).normalize()
function ray(u,v,y,dir,model=near){
  const [x,z]=plan(grid,u,v)
  return new Raycaster(new Vector3(x,y,z),axis(dir)).intersectObject(model,false)[0]
}
function down(u,v,top=30,model=near){
  const hit=ray(u,v,top,[0,-1,0],model)
  assert.ok(hit,'no surface at '+u+', '+v)
  return hit.point.y
}
const finish=hit=>hit.object.geometry.getAttribute('finish').getX(hit.face.a)
const both=[['near',near],['far',far]]

// Every number in the next three tests was read from the laser returns
// before the model was built. None is taken from cohenTheatrePlan.
test('four roof levels agree with the laser returns in both meshes',()=>{
  for(const [name,m] of both){
    for(const [u,v,y] of [[-18.5,-8.5,4.02],[-18.5,4,4.04],[-6.5,4,4],[-12.6,1.2,4.31],[-9,-2,4.29]])
      close(down(u,v,30,m),y,.09,name+' theatre roof '+[u,v])
    for(const [u,v,y] of [[3,1,2.48],[10,-3,2.5],[16,6,2.52],[8,10,2.59],[1,11,2.61],[-2,7,2.55]])
      close(down(u,v,30,m),y,.05,name+' studio roof '+[u,v])
    for(const [u,v,y] of [[5,-14.5,1.33],[9,-12.1,1.28],[13.7,-11.5,1.26],[9.5,-7.3,1.18]])
      close(down(u,v,30,m),y,.04,name+' plant deck '+[u,v])
    close(down(21,12.7,30,m),-.93,.03,name+' stair roof')
  }
})
test('ducts and plant stand at their measured heights and clear the rim',()=>{
  for(const [name,m] of both)for(const [u,v,y] of [[-10,-7.22,5.39],[-7,-7.22,5.38],[-12.7,-5,5.6],[-12.7,-3.4,5.71],
    [-3.5,-9,2.77],[2.48,-8.7,2.93],[2.5,-5,3.82],[.5,-3.1,3.87],[-3.9,-4.86,3.67],[-4.27,.5,3.6],
    [-2,-11,3.58],[9,-9.3,3.04],[-1.87,4.62,3.32]])
    close(down(u,v,30,m),y,.13,name+' at '+[u,v])
  // Two aerials show four outlets, each a pair of bends off the trunk.
  for(const [u,v] of [[-13.75,-2.75],[-11.65,-2.75],[-13.7,-1.67],[-11.7,-1.67]])
    for(const [,m] of both)close(down(u,v,30,m),5.52,.16,'outlet '+[u,v])
  for(const u of [-13.7,-11.7])assert.ok(down(u,-2.2)<4.75,'the outlets have merged')
  const main=ducts[0]
  const under=ray(hall.east-.15,-7.25,hall.theatreRim+.004,[0,1,0])
  assert.ok(under.point.y>hall.theatreRim+.005,'the main duct cuts through the rim')
  assert.ok(main.r>.5&&main.r<.56)
})
test('wall planes lie on the fitted laser planes',()=>{
  for(const [name,m] of both)for(const [u,v,y,d,k,at,tol] of [
    [-30,1,0,[1,0,0],0,-20.605,.06],[-19,12,3,[0,0,-1],1,5.673,.02],[-15,-15,0,[0,0,1],1,-10.04,.02],
    [-12,8,-1,[1,0,0],0,-8.03,.03],[-6,16,0,[0,0,-1],1,10.107,.03],[30,12.6,-4,[-1,0,0],0,24.44,.03],
    [22,20,-4,[0,0,-1],1,14.68,.03],[30,-11,-6,[-1,0,0],0,14.47,.08]]){
    const hit=ray(u,v,y,d,m)
    assert.ok(hit,name+' has no wall from '+[u,v,y])
    const s=d[0]+d[2],p=(k?v:u)+s*hit.distance
    close(p,at,tol,name+' wall from '+[u,v,y])
  }
})
test('no visible face is turned inside out and the shell has no holes',()=>{
  const bad=[],holes=[]
  const look=(u,v,y,d,model)=>{
    const hit=ray(u,v,y,d,model)
    if(hit&&hit.face.normal.dot(axis(d))>.02)bad.push([u,v,y].map(x=>x.toFixed(2)).join(' ')+' towards '+d)
    return hit
  }
  for(const [,m] of both){
    for(let u=-20.51;u<18.8;u+=1.171)for(let v=-15.83;v<12.1;v+=1.093){
      const inside=u<hall.east?v>hall.north&&v<hall.south:v>hall.wing.n&&v<hall.porch.v
      if(!look(u,v,30,[0,-1,0],m)&&inside)holes.push([u,v].join(' '))
    }
    for(let y=-3.07;y<5.5;y+=.677){
      for(let u=-24.3;u<24.4;u+=1.137){look(u,40,y,[0,0,-1],m);look(u,-40,y,[0,0,1],m)}
      for(let v=-15.8;v<14.6;v+=1.119){look(-60,v,y,[1,0,0],m);look(50,v,y,[-1,0,0],m)}
    }
    // Upwards from the gallery and from under the eaves.
    for(let v=-15.7;v<11.9;v+=.83)look(v<-5.7?14.7:17.7,v,-2,[0,1,0],m)
  }
  for(let u=-22.4;u<-8.2;u+=.713)for(let v=.31;v<18.4;v+=.677)look(u,v,.9,[0,-1,0],court)
  assert.deepEqual(bad,[])
  assert.deepEqual(holes,[])
})
test('both painted doors sit in recesses at the finished floor',()=>{
  const wall=ray(-14,12,-2.5,[0,0,-1]),leaf=ray(-9.6,12,-2.5,[0,0,-1])
  close(12-wall.distance,5.675,.002)
  assert.ok(leaf.distance>wall.distance+.08,'the south doors are painted on')
  const side=ray(-30,-.5,-2.5,[1,0,0]),west=ray(-30,-2.6,-2.5,[1,0,0])
  assert.ok(west.distance>side.distance+.08,'the west doors are painted on')
  // Heads and jambs measured in the entrance photograph.
  for(const y of [-1.4,-1.53]){
    const hit=ray(-9.6,12,y,[0,0,-1])
    assert.equal(hit.distance>wall.distance+.03,y<-1.475)
  }
  for(const [u,open] of [[-10.25,false],[-10.09,true],[-8.29,true],[-8.12,false]])
    assert.equal(ray(u,12,-2.2,[0,0,-1]).distance>wall.distance+.03,open,'jamb at '+u)
  // One step out of the door the landing is flush with the threshold.
  const sill=ray(-9.1,5.62,-3,[0,-1,0]).point.y
  close(sill,-3.6,.03)
  close(ray(-9.1,6.1,-3,[0,-1,0],court).point.y,sill,.03)
})
test('the east gallery is a deep, column-free space over a full lower storey',()=>{
  for(const [,m] of both){
    for(let v=-4;v<8;v+=1.7){
      const wall=ray(30,v,-1,[-1,0,0],m),roof=ray(30,v,2.4,[-1,0,0],m)
      assert.ok(wall.distance-roof.distance>2.3,'no recess at '+v)
      const base=ray(30,v,-5.2,[-1,0,0],m),slab=ray(30,v,-3.8,[-1,0,0],m)
      close(30-slab.distance,19.65,.03)
      assert.ok(base.distance>slab.distance+3)
    }
    // The studio's south wall stands at least three metres inside its roof.
    assert.ok(ray(6,20,0,[0,0,-1],m).distance-ray(6,20,2.4,[0,0,-1],m).distance>3)
    close(down(17.5,2,1,m),-3.6,.02)
    close(ray(17.5,2,-1,[0,1,0],m).point.y,2.15,.02)
  }
  // The guard is open between its bars but has a continuous top rail.
  let gaps=0
  for(let y=-3.45;y<-2.6;y+=.037)if(ray(30,4.05,y,[-1,0,0]).distance>12)gaps++
  assert.ok(gaps>15)
  for(let v=-5;v<10;v+=.9)close(down(19.45,v,0),-2.5,.04)
})
test('the lettered beam cantilevers freely in front of the theatre',()=>{
  const {sign,signWords}=hall
  assert.equal(signWords.map(([w])=>w).join(' '),'CLAIRE TREVOR SCHOOL OF THE ARTS')
  const all=signWords.flatMap(([w,at])=>{
    assert.equal(w.length,at.length)
    return at
  })
  for(let i=1;i<all.length;i++)assert.ok(all[i]-all[i-1]>1&&all[i]-all[i-1]<2.6)
  assert.ok(all[0]-.3>sign.a&&all.at(-1)+.3<sign.b)
  for(const [,m] of both){
    // Seven metres hang past the only post, with air between beam and wall.
    close(ray(-15.65,14,-1,[0,0,-1],m).distance,14-sign.v-sign.radius,.02)
    for(const u of [-20,-12.5,-9.5])assert.ok(ray(u,14,0,[0,0,-1],m).distance>3.8,'support at '+u)
    close(down(-19,10.75,1.9+.6,m),2.04,.02)
    assert.ok(ray(-18.6,10.75,1.4,[0,-1,0],m)===undefined,'the beam rests on something')
  }
  // The counters of the letters are open: rays pass through both rounds.
  for(const u of [-21.28,-26.3,-24.9])
    assert.equal(ray(u,16,2.04+.3175,[0,0,-1]),undefined,'the O is filled at '+u)
  for(const side of [-1,1]){
    // Walk outwards from the centre until the ray meets the stroke.
    let hit,du=0
    while(!hit&&du<.4)hit=ray(-21.28+side*(du+=.01),16,2.04+.3175,[0,0,-1])
    assert.ok(hit&&du>.15&&du<.33,'stroke of the O at '+du)
    close(16-hit.distance,10.75,.08)
    assert.equal(finish(hit),mesh.ALUMINUM)
  }
  close(down(-21.28,10.75),2.04+.64,.02)
})
test('raised names stand proud of the red wall in the photographed places',()=>{
  const rows=new Set()
  let proud=0
  for(let u=-20.5;u<-14.4;u+=.021){
    const hit=ray(u,8,1.2+.11,[0,0,-1]),v=8-hit.distance
    if(v>5.69){proud++;rows.add(hall.nameLine.words.findIndex(([,a,b])=>u>a-.02&&u<b+.02));assert.ok(v<5.76)}
  }
  assert.ok(proud>50&&proud<170,'letter strokes '+proud)
  assert.deepEqual([...rows].sort(),[0,1,2])
  assert.equal(ray(-17,8,1.65,[0,0,-1]).distance,ray(-17,8,.9,[0,0,-1]).distance)
})
test('registration carries the surveyed axis, plan and levels',()=>{
  const survey=sites.surveys['713']
  assert.equal(survey.axis,grid)
  assert.equal(survey.base,-3.6)
  assert.deepEqual(survey.outline,hall.cohenTheatreOutline)
  assert.deepEqual(survey.groundWalls,hall.cohenTheatreWalls)
  // Batch.pos copies the whole array, so it is read once.
  const pos=solid.pos
  let high=-99
  for(let i=1;i<pos.length;i+=3)high=Math.max(high,pos[i])
  assert.ok(survey.top>high-.2&&survey.top<high+.2,'top '+high)
})
test('the distant mesh is light and shares the silhouette of the near one',()=>{
  const n=near.geometry.index.count/3,f=far.geometry.index.count/3
  assert.ok(n<26000&&f<3200&&f*5<n,n+' and '+f)
  for(const b of [solid,distant,ground]){
    const p=b.pos
    assert.ok(p.length>0&&p.length%3===0&&p.every(Number.isFinite))
  }
  for(let u=-20.3;u<18.6;u+=2.17)for(let v=-9.7;v<9.9;v+=1.83){
    if(u>hall.east-1.8&&u<3.4&&v<3.6||u<-10&&v<0&&v>-8.5||u>4&&v<-8||u<hall.porch.u&&v>5.6||u>hall.deck.e&&v<hall.wing.n)continue
    close(down(u,v,30,far),down(u,v),.12,'silhouette '+[u.toFixed(2),v.toFixed(2)])
  }
})
