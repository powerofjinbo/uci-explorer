import {ecologyLane} from './ecologyLane'
import {ShapeUtils,Vector2} from 'three'
import {Section} from './construction'
import {ALUMINUM,EXPOSED,LIGHT,MULCH,PLAZA_PAVING,type Batch} from './mesh'
import {bench} from './fixtures'
import {bed,bell,bins,postLamp,stands} from './plazaGarden'
import {railing,slope} from './plazaRails'
import {ecologyGrid,metric,outlineAt,type XY} from './surveySites'
import {turn} from './plazaPlan'
import {meadow,westEdges,lantern,lanternNeck,hangingLamp,grassSlope,grassLevel,lowerPolygon,platform,landingEnd,drainAt,southApron,northApron,plazaFloor as low,
  terraceHeight as high,stairLeft,stairRight,lip,rise,flightCount} from './ecologySite'

const granite='#a69b8f',coping='#cbbeaa',iron='#373636'

function paving(s:Section){
  const {g,at}=s
  const u=[-42.716,stairLeft,-30.208,stairRight,-28.416,-26.187,-22.655]
  const v=[-13.341,drainAt,-4.991,lip(0),3.91,13.173]
  const p=(x:number,z:number)=>at(x,northApron(x,z),z)
  for(let j=0;j<v.length-1;j++){
    for(let i=j===4?4:j>=2?1:0;i<u.length-1;i++){
      const x=u[i],a=u[i+1],z=v[j],b=v[j+1]
      g.tri(p(x,z),p(x,b),p(a,b),'#bfae99',PLAZA_PAVING)
      g.tri(p(x,z),p(a,b),p(a,z),'#bfae99',PLAZA_PAVING)
    }
  }
  const vertices=platform.map(([x,z])=>at(x,southApron(z),z))
  const faces=ShapeUtils.triangulateShape(platform.map(([x,z])=>new Vector2(x,z)),[])
  for(const [a,b,c] of faces)g.tri(vertices[c],vertices[b],vertices[a],'#b7aa98',PLAZA_PAVING)
  function sides(path:XY[],height:(x:number,z:number)=>number){
    s.edges(path,(t,_i,d)=>{
      const [x,z]=metric(s.grid,t.grid.x,t.grid.z)
      const angle=t.grid.angle-s.grid.angle
      const a=height(x,z),b=height(x+d*Math.cos(angle),z+d*Math.sin(angle))
      const p=t.at
      g.quad(p(d,6.486,0),p(d,b,0),p(0,a,0),p(0,6.486,0),granite,EXPOSED)
    })
  }
  sides(platform,(_,v)=>southApron(v))
  sides(lowerPolygon,northApron)
}

// The entrance is a full flight below the south side of the path.
// Let the landing itself form the last tread so its top never overlaps.
function steps(s:Section){
  const a=stairLeft,b=stairRight,w=b-a
  for(let k=0;k<flightCount;k++){
    const y=low+rise*(k+1),z=lip(k)
    if(k<flightCount-1){
      s.lid(a,b,z,lip(k+1),y,'#bcae99',EXPOSED)
      s.turn(0,z,Math.PI).face(-b,-a,y-rise-.004,y,0,'#92877b',EXPOSED)
    }
    s.lid(a,b,z+.059,z+.114,y+.004,'#514d49',0)
    s.box((a+b)/2,y-.012,z+.011,w,.024,.039,coping)
    for(let x=a+w/4;x<b-.01;x+=w/4){
      s.lid(x-.005,x+.005,z+.134,z+.413,y+.003,'#837667',0)
    }
  }
  for(const x of [a+.165,-34.96,-34.698,b-.153]){
    const t=s.turn(x,lip(0),turn)
    const run=lip(7)-lip(0),u=low+rise+.899,v=high+.899
    t.pipe([-.345,u,0],[0,u,0],.025,iron,9)
    t.pipe([0,u,0],[run,v,0],.025,iron,9)
    t.pipe([run,v,0],[run+.364,v,0],.025,iron,9)
    for(const [x,h,y] of [[-.345,u,low],[run/2,(u+v)/2,low+rise*4],[run+.364,v,high]]){
      t.post(x,y-.015,0,.026,h-y+.041,iron,8)
      t.post(x,y-.008,0,.065,.024,iron,9,.057,ALUMINUM)
    }
  }
}
function wall(s:Section){
  const parapet=high+.091
  const sillEnd=southApron(12.952)+.091
  for(const p of westEdges.slice(0,2)){
    s.edges(p,(t,_i,d)=>{
      t.face(0,d,low-.414,parapet-.016,0,'#afa18d',EXPOSED)
      t.box(d/2,parapet-.024,-.076,d,.048,.169,coping,EXPOSED)
      for(let i=1.62;i<d;i+=1.625)t.face(i-.005,i+.005,low,parapet-.053,.004,'#6e6358')
    })
    s.g.cap(outlineAt(s.grid,p),[],parapet,'#c7b9a3',EXPOSED)
  }
  for(const z of [1.09,2.877]){
    const y=low+rise*((z-lip(0))/.416+1)+.322
    // Cast recessed lights set into the exposed aggregate cheek.
    const u=stairRight-.007
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7,b=a+Math.PI/7
      s.pipe([u,y+.124*Math.cos(a),z+.124*Math.sin(a)],
        [u,y+.124*Math.cos(b),z+.124*Math.sin(b)],.017,'#a1988d',6)
    }
    s.turn(u,z,turn).face(-.077,.077,y-.074,y+.074,.002,'#e9debd',LIGHT)
    for(const d of [-.05,-.013,.024,.061])
      s.box(u-.013,y+d,z,.024,.014,.167,'#72675f',ALUMINUM)
  }
  const t=s.turn(landingEnd,3.576,turn)
  t.block(-2.759,-.117,low-.25,parapet,-.157,.183,granite,EXPOSED)
  railing(t,-2.703,0,parapet,parapet,0,true)
  slope(t,-.12,9.376,parapet-.028,sillEnd-.028,0,.331,1.723,'#a69786')
  slope(t,-.12,9.376,parapet,sillEnd,0,.367,.056,coping)
  railing(t,0,9.356,parapet,sillEnd,0,true)
  railing(s,stairRight+.155,landingEnd,parapet,parapet,3.576,true)
  s.box(landingEnd,sillEnd+.511,12.932,.059,1.066,.059,'#dfdbd1',ALUMINUM)
  stands(s.turn(landingEnd-.978,8.443,turn),7,1.231,x=>southApron(x+8.443))
}

function grassCourt(s:Section){
  const {x,z,w,d}=meadow[0],a=x-w,b=x+w,c=z-d,f=z+d
  const {at,g}=s
  s.lid(-48.688,a,-5.101,5.003,8.853,'#706a60',EXPOSED)
  s.turn(a,0,-turn).face(-5.003,5.101,7.239,8.853,0,granite,EXPOSED)
  const p=(x:number,z:number)=>at(x,grassLevel(x,z,0),z)
  g.quad(p(a,c),p(a,f),p(b,f),p(b,c),'#61452e',MULCH)
  for(const v of [c+.108,f-.099]){
    const y=grassSlope(a)+.155,h=grassSlope(b)+.245
    slope(s,a,b,y,h,v,.218,1.269,granite)
    slope(s,a,b,y+.032,h+.032,v,.242,.063,coping)
  }
  for(const u of [a+.121,b-.115]){
    const y=grassSlope(u)+(u<x?.212:.296)
    s.box(u,y-.711,z,.217,1.391,2*d,granite,EXPOSED)
    s.box(u,y-.03,z,.253,.062,2*d,coping,EXPOSED)
  }
}
export function ecologyCourt(g:Batch){
  const s=new Section(g,ecologyGrid)
  ecologyLane(s)
  paving(s)
  grassCourt(s)
  for(const p of meadow.slice(1))bed(s,p.x,p.z,p.w,p.d,low-.086,p.top-low+.086,p.soil)
  steps(s)
  wall(s)
  bins(s.turn(-26.368,-7.243,turn),northApron(-26.368,-7.243))
  for(const z of [-6.951,-9.111,-11.316]){
    const x=-40.655
    const [u,y,v]=s.at(x,northApron(x,z),z)
    bench(g,[],u,y,v,s.grid.angle+turn)
  }
  bell(s.turn(hangingLamp[0],hangingLamp[1],hangingLamp[3]),hangingLamp[2])
  postLamp(s.turn(lantern[0],lantern[1]),lantern[2],lanternNeck)
}
