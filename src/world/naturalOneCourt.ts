import {bikeBank} from './fixtures'
import {Section} from './construction'
import {ALUMINUM,ASPHALT,EXPOSED,LIGHT,MULCH,LAB_PAVING,SANDED,type Batch,type XYZ} from './mesh'
import {naturalOneGrid,type XY} from './surveySites'
import {stations} from './bonneyGrade'
import {gradedPaving} from './studentBookPaving'
import {bedsN1,frontCourt,guards,bedGrade,islandGrade,nosing,tread,rightGrade,risers,stepAt,width} from './naturalOneSite'

// Smooth cast planter wall with separate cap and a narrow shadow gap
// underneath it. Store the mitres once so the sloping ends stay closed.
function wall(s:Section,shape:XY[],surface:(u:number,v:number)=>number,depth:number){
  const path=stations(shape),n=path.length
  let ar=0
  for(let i=0;i<n;i++){
    const [x,z]=path[i],[a,b]=path[(i+1)%n]
    ar+=x*b-a*z
  }
  const normal=(i:number)=>{
    const [x,z]=path[i],[u,v]=path[(i+1)%n],k=Math.sign(ar)/Math.hypot(u-x,v-z)
    return [(z-v)*k,(u-x)*k]
  }
  const top=path.map(([x,z],i)=>{
    const y=surface(x,z)+.078
    const a=normal((i+n-1)%n),b=normal(i),k=.187/Math.max(.42,1+a[0]*b[0]+a[1]*b[1])
    return {x,z,y,u:k*(a[0]+b[0]),v:k*(a[1]+b[1])}
  })
  for(let i=0;i<n;i++){
    const point=(j:number,dx:number,dy:number)=>{
      const p=top[j]
      return s.at(p.x+dx*p.u,p.y+dy,p.z+dx*p.v)
    }
    const j=(i+1)%n
    const strip=(a:number,b:number,c:number,d:number,color:string,m=SANDED)=>{
      const p=point(i,a,b),q=point(j,a,b),r=point(j,c,d),t=point(i,c,d)
      if(ar<0)s.g.quad(p,q,r,t,color,m)
      else s.g.quad(t,r,q,p,color,m)
    }
    strip(.004,-depth,.004,-.392,'#b0a99b')
    strip(.004,-.392,.012,-.373,'#7b7469')
    strip(.012,-.373,.004,-.363,'#867e71')
    strip(.004,-.363,.004,-.072,'#b9b1a1')
    strip(.004,-.072,.082,-.066,'#807365')
    strip(.082,-.066,.082,-.018,'#d4c7b0')
    strip(.082,-.018,.014,0,'#e1d8c5')
    strip(.014,0,1,0,'#cfc5b1',EXPOSED)
    strip(1,0,1,-.18,'#aa9c88')
  }
}
export {wall as naturalPlanterWall}

function barriers(s:Section){
  for(const [u,v] of guards){
    const y=frontCourt.level(u,v)!
    s.post(u,y-.023,v,.147,.046,'#766e61',16,.134,ALUMINUM)
    s.post(u,y+.023,v,.084,.944,'#e0dfd9',16,.084,ALUMINUM)
    s.post(u,y+.85,v,.085,.061,'#e6b428',16,.085,ALUMINUM)
    s.post(u,y+.967,v,.087,.033,'#e4e3d8',16,.055,ALUMINUM)
    s.post(u,y+1,v,.055,.012,'#d5ccbb',12,.012)
  }
}
const metal='#7e7d70'
function pole(s:Section,x:number,z:number,a:number,sign:boolean){
  const y=frontCourt.level(x,z)
  if(y===undefined)return
  const t=s.turn(x,z,a)
  t.post(0,y-.094,0,.133,.33,'#c8bca2',16,.128,EXPOSED)
  t.post(0,y+.19,0,.076,3.401,metal,16,.067,ALUMINUM)
  t.post(0,y+3.57,0,.175,.091,'#564e42',12,.197,ALUMINUM)
  t.post(0,y+3.655,0,.172,.68,'#f3f2e6',12,.172,LIGHT)
  t.post(0,y+4.33,0,.197,.058,'#777369',12,.18,ALUMINUM)
  for(const d of [0,Math.PI*.5,Math.PI,Math.PI*1.5])
    t.turn(0,0,d).box(.174,y+3.994,0,.023,.688,.025,metal,ALUMINUM)
  if(sign){
    t.box(0,y+2.118,.091,.339,.493,.027,'#d5d0bf',ALUMINUM)
    t.face(-.138,.138,y+2.26,y+2.298,.106,'#903e31')
    for(const e of [-.148,.148])t.box(e,y+2.119,.108,.009,.447,.005,'#903e31')
    for(let i=0;i<3;i++)t.face(-.101,.101,y+2.02+i*.053,y+2.038+i*.053,.109,'#5c5147')
  }
}
export const labPaving={
  red:['#967768',LAB_PAVING],step:['#c6bca7',EXPOSED],
  earth:['#594736',MULCH],gutter:['#afaba2',SANDED],stall:['#504f51',ASPHALT],
} satisfies NonNullable<Parameters<typeof gradedPaving>[2]>
export function naturalOneCourt(g:Batch){
  const s=new Section(g,naturalOneGrid)
  gradedPaving(s,frontCourt,labPaving)
  wall(s,bedsN1.right,rightGrade,1.42)
  wall(s,bedsN1.island,islandGrade,1.06)
  wall(s,bedsN1.left,bedGrade,.57)
  for(let i=0;i<risers;i++){
    const edge=(j:number,k:number):XYZ=>{
      const [x,z]=stepAt(i*tread+j,k)
      return s.at(x,nosing(i,k)+.004,z)
    }
    g.quad(edge(-.051,0),edge(-.051,width),edge(-.019,width),edge(-.019,0),'#e2d7bd',SANDED)
  }
  barriers(s)
  // The no-parking sign and the outer lamp bracket the bicycle racks
  // when viewed across the circular drive.
  pole(s,49.37,16.3,-.801,true)
  pole(s,55.875,2.702,-1.11,false)
  bikeBank(g,s.at(46.734,frontCourt.level(46.734,16.416)!,16.416),s.grid.angle+.981,4)
}
