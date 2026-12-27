import type {Section} from './construction'
import {ASPHALT,CONCRETE,SANDED,MULCH,EXPOSED,type XYZ} from './mesh'
import {
  apronEdge,dockWest,dockEast,walk,laneY,curb,lot,approach,roadStations,serviceZ,
  plantingEdge,joinRoad,yardY,driveGrade,rightOfDrive,belowShop,insideBreak,dockY,frontSteps,
  lowX,lowZ,lowApron,storeSet,returnZ,highFace,lowReturn,highBay,rampFront,
} from './studentDockGrade'

export type Grade=(x:number,z:number)=>number
type Distance=(x:number)=>number
const tar='#48484a',pavement='#b6a99c',kerb='#b2aca0',edge='#8e8179'
const points=(a:number,b:number,step:number,extra:number[]=[])=>{
  const n=Math.ceil((b-a)/step)
  // Preserve both endpoints verbatim. Recomputing the last sample
  // as a+(b-a) and then de-duplicating close cuts can drop a full
  // interval, even when the mismatch is just one unit in the last place.
  const c=new Set([a,b,...extra.filter(q=>q>a&&q<b)])
  for(let i=1;i<n;i++){
    const x=a+(b-a)*i/n
    if(!extra.some(q=>Math.abs(q-x)<.045))c.add(x)
  }
  return Array.from(c).sort((x,y)=>x-y)
}

export function strip(t:Section,a:number,b:number,l:Distance,r:Distance,grade:Grade,
    tint:string,finish:number,cuts:number[]=[],step=1.47,depth=0,drop=true){
  const xs=points(a,b,step,cuts)
  const {s,c}=t.grid
  const n=(x:number,z:number):XYZ=>{
    const u=grade(x-.041,z)-grade(x+.041,z),v=grade(x,z-.041)-grade(x,z+.041)
    const m=Math.hypot(.082,u,v)
    return [(c*u-s*v)/m,.082/m,(s*u+c*v)/m]
  }
  const p=(x:number,z:number,d=0)=>t.at(x,grade(x,z)-d,z)
  for(let j=1;j<xs.length;j++){
    const x=xs[j-1],u=xs[j],z=l(x),v=r(x),A=l(u),B=r(u)
    const a=p(x,z),b=p(x,v),d=p(u,A),e=p(u,B)
    t.g.smoothPanel([a,b,e,d],[n(x,z),n(x,v),n(u,B),n(u,A)],tint,finish,
      x+98,z+52,u-x,.5*(v-z+B-A))
    if(!depth)continue
    if(drop)t.g.quad(p(x,z,depth),a,d,p(u,A,depth),kerb)
    t.g.quad(p(u,B,depth),e,b,p(x,v,depth),edge)
  }
  if(depth)for(const x of [a,b]){
    const [z,v]=x===a?[r(x),l(x)]:[l(x),r(x)]
    t.g.quad(p(x,z,depth),p(x,z),p(x,v),p(x,v,depth),kerb)
  }
}

function walkLane(t:Section){
  const cuts=[...roadStations.map(([x])=>x),-19.626,-7.701,dockWest,-4.665,-3.352,
    -2.921,0,1.367,4.706,5.921,7.284]
  const inside=(x:number)=>curb(x)+.178
  const left=joinRoad,right=storeSet
  strip(t,left,right,curb,inside,laneY,kerb,CONCRETE,cuts,1.24,.914)
  const bends=[inside,(x:number)=>curb(x)+1.197,(x:number)=>curb(x)+2.225,walk]
  for(const [a,b] of [[left,-7.701],[-7.701,7.284],[7.284,right]]){
    if(a!==-7.701){
      strip(t,a,b,inside,walk,laneY,pavement,CONCRETE,cuts,1.24,.936,false)
      continue
    }
    // Break the crossfall only around the curb cut. The two end
    // sections are linear and meet the long sidewalk exactly.
    for(let j=1;j<bends.length;j++)
      strip(t,a,b,bends[j-1],bends[j],laneY,pavement,CONCRETE,cuts,.742,j===3?.936:0,false)
  }
}

function apron(t:Section){
  const line=apronEdge-.679
  const cutZ=[...lot.z,rampFront,line,lowZ,returnZ,highFace]
  const cutX=[...lot.x,highBay,12.1,8.318,10.136,24.822,13.032,frontSteps.left]
  const rows=points(plantingEdge,line,1.653,cutZ)
  for(let j=1;j<rows.length;j++){
    const z=rows[j-1],v=rows[j]
    strip(t,dockWest,dockEast,()=>z,()=>v,yardY,tar,ASPHALT,cutX,1.549)
  }
  // The upper shop continues over a covered yard. The drainage crease
  // runs directly under the row of columns, then levels out inside.
  const back=points(returnZ,highFace,1.697,lot.z)
  for(let j=1;j<back.length;j++)
    strip(t,dockEast,storeSet,()=>back[j-1],()=>back[j],belowShop,'#777372',CONCRETE,[insideBreak],1.723)
  for(let i=0;i<2;i++){
    const side=i?apronEdge:line,far=i?-7.42:apronEdge
    const h:Grade=i?()=>lowApron:(x,z)=>dockY(Math.min(x,frontSteps.left-.001),z)
    strip(t,dockWest,frontSteps.left,()=>side,()=>far,h,'#a59b89',CONCRETE,cutX,1.423,.411)
  }
  for(const [a,b] of [[lowZ,lowZ+.914],[lowZ+.914,line],[line,apronEdge]])
    strip(t,lowX,dockWest,()=>a,()=>b,lowReturn,pavement,CONCRETE,[],1.257,.713)
  strip(t,lowX,dockWest,()=>apronEdge,()=>-7.45,()=>lowApron,pavement,CONCRETE,[],1.257,.626)
  t.block(4.686,10.863,lowApron-.482,lowApron,-7.58,-5.813,pavement,CONCRETE)
  for(const z of [line,apronEdge]){
    for(let i=1;i<26;i++){
      const x=dockWest+i*.587
      const y=dockY(x,z)
      t.box(x,y+.003,z,.552,.009,.037,'#b5924b',SANDED)
    }
  }
}

function entrance(t:Section){
  const cuts=[...approach.x,-3.352,-4.665,0,4.706,5.921]
  const rows=points(0,1,.093,approach.z)
  // Offset transverse stations from the sloping sidewalk. The throat
  // flares at the last four rows where it enters the lower court.
  const x0=5.921
  for(let j=1;j<rows.length;j++){
    const a=rows[j-1],b=rows[j]
    const front=(x:number)=>serviceZ(x,a),end=(x:number)=>serviceZ(x,b)
    strip(t,dockWest,x0,front,end,driveGrade,tar,ASPHALT,cuts,1.224)
    const left=front(x0),right=end(x0)
    const patch=(z:number)=>{
      const x=rightOfDrive(z)
      return t.at(x,driveGrade(x,z),z)
    }
    if(rightOfDrive(right)>x0+.0001){
      const p=t.at(x0,driveGrade(x0,left),left)
      const q=t.at(x0,driveGrade(x0,right),right)
      if(rightOfDrive(left)<x0+.0001)t.g.tri(p,q,patch(right),tar,ASPHALT)
      else t.g.quad(p,q,patch(right),patch(left),tar,ASPHALT)
    }
  }
}

function verge(t:Section){
  // A narrow planting slot follows the three offsets of Crystal Cove.
  const h:Grade=(_x,z)=>driveGrade(dockWest,z)+.123
  for(const [a,z,v] of [[-9.824,-42.702,-34.861],[-8.691,-34.861,-26.528],[-7.946,-26.528,lowZ]]){
    const nodes=points(z,v,1.337,[...lot.z,plantingEdge])
    for(let j=1;j<nodes.length;j++){
      const p=nodes[j-1],q=nodes[j]
      strip(t,a,dockWest-.18,()=>p,()=>q,h,'#6f543f',MULCH,[],3.72)
      const A=t.at(dockWest,h(dockWest,p),p),B=t.at(dockWest,h(dockWest,q),q)
      const C=t.at(dockWest-.184,h(dockWest,q),q),D=t.at(dockWest-.184,h(dockWest,p),p)
      t.g.quad(D,C,B,A,kerb,EXPOSED)
      t.g.quad(t.at(dockWest,A[1]-.31,p),A,B,t.at(dockWest,B[1]-.31,q),edge,EXPOSED)
    }
  }
}

export function loadingPaving(t:Section){
  walkLane(t)
  entrance(t)
  apron(t)
  verge(t)
}
