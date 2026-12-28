import type {Section} from './construction'
import {ALUMINUM,ASPHALT,EXPOSED,GATEWAY_PAVING,HALL_PAVING,MULCH,PLAZA_PAVING,
  SANDED,PERFORATED_STEEL,type XYZ} from './mesh'
import type {Finish} from './studentGradeField'
import type {XY} from './surveySites'
import {merageGrades as field} from './merageCampusSite'
import {between,SW,toOne} from './merageCampusPlan'
import {rows,along} from './merageCampusCentral'
import {wells} from './merageCampusWest'
import {ringLip,returnCount,returnZ,returnY,riseKnots,eastWalkBed,eastIsland} from './merageCampusSouth'

export const curb='#c6bbae',cap='#d2c7b8',metal='#929595',shadow='#706966'
type FinishStyle=[string,number]
const surfacing:Record<Finish,FinishStyle>={
  walk:['#c7bbaa',PLAZA_PAVING],stone:['#b7aa98',EXPOSED],earth:['#73553f',MULCH],
  curb:['#c6b8a6',SANDED],road:['#aea394',EXPOSED],gutter:['#998a79',EXPOSED],
  stall:['#525154',ASPHALT],red:['#b48b71',GATEWAY_PAVING],step:['#cac1ad',EXPOSED],
}
function style(x:number,z:number,finish:Finish):FinishStyle{
  if(finish==='walk'&&z>=-26.32&&z< -10&&x>SW[0]&&x<32.71){
    if(x>=-17.914&&x<29.735&&rows.some(v=>Math.abs(z-v)<along))return ['#99847a',HALL_PAVING]
    return ['#c1b49f',HALL_PAVING]
  }
  if(finish==='walk'&&z>9.919)return ['#c3b39d',HALL_PAVING]
  if(finish==='earth'&&z< -31.17&&toOne(x,z)[1]< -18)return ['#7a633e',MULCH]
  return surfacing[finish]
}
export const floor=(u:number,v:number)=>{
  const y=field.level(u,v)
  if(y===undefined)throw new RangeError('Outside the Merage forecourts at '+u+', '+v)
  return y
}

function grade(s:Section){
  const {at,g}=s
  const point=([u,y,v]:XYZ,h=0)=>at(u,y-h,v)
  const key=([u,y,v]:XYZ)=>[u,y,v].map(x=>Math.round(x*1e4)).join()
  const pair=(a:XYZ,b:XYZ)=>{
    const p=key(a),q=key(b)
    return p<q?p+'/'+q:q+'/'+p
  }
  const surface=new Map<string,number>()
  for(const {a,b,c,finish} of field.faces){
    if(finish==='step')continue
    g.tri(point(a),point(b),point(c),...style((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3,finish))
    for(const k of [pair(a,b),pair(b,c),pair(c,a)])surface.set(k,(surface.get(k)??0)+1)
  }
  // Omit the sides shared by flush panels. Keep both sides of an exposed
  // rim because a hillside or a lower flight can be viewed from below.
  const cuts=new Map<string,typeof field.edges[number]>()
  for(const e of field.edges){
    const k=pair(e.a,e.b)
    if(surface.get(k)!==2&&(cuts.get(k)?.drop??0)<e.drop)cuts.set(k,e)
  }
  for(const {a,b,drop} of cuts.values()){
    g.quad(point(a,drop),point(a),point(b),point(b,drop),curb,SANDED)
    g.quad(point(b,drop),point(b),point(a),point(a,drop),curb,SANDED)
  }
}

// A battered retaining edge, tread light strip or flush stone inlay.
// The crown follows each endpoint, so neither end floats on a sloped pad.
export function lip(s:Section,a:XYZ,b:XYZ,w:number,h:number,c=cap,m=SANDED,ends=false){
  const x=b[0]-a[0],z=b[2]-a[2],k=w/(2*Math.hypot(x,z)),{g,at}=s
  const p=([u,y,v]:XYZ,n:number,drop=0)=>at(u-z*k*n,y-drop,v+x*k*n)
  g.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),c,m)
  if(!h)return
  g.quad(p(a,1,h),p(b,1,h),p(b,1),p(a,1),c,m)
  g.quad(p(b,-1,h),p(a,-1,h),p(a,-1),p(b,-1),c,m)
  if(ends){
    g.quad(p(b,-1,h),p(b,-1),p(b,1),p(b,1,h),c,m)
    g.quad(p(a,1,h),p(a,1),p(a,-1),p(a,-1,h),c,m)
  }
}
export function mark(s:Section,a:XY,b:XY,width=.016,c='#887b6f',lift=.005,pitch=1.064){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/pitch)
  const knot=(t:number):XYZ=>{
    const [u,v]=between(a,b,t)
    return [u,floor(u,v)+lift,v]
  }
  for(let i=1;i<=n;i++)lip(s,knot((i-1)/n),knot(i/n),width,0,c)
}

function westRing(s:Section){
  // Pale circular band across the brick pavement in front of the two
  // round planters. It stops at the Ecology curb and the new colonnade.
  const x=-43.839,z=-40.836,r=14.672,n=120
  const knot=(i:number):XYZ=>{
    const a=i*2*Math.PI/n,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
    return [u,field.level(u,v)??-10,v]
  }
  for(let i=1;i<=n;i++){
    const a=knot(i-1),b=knot(i)
    if(Math.min(a[1],b[1])<0||Math.abs(a[1]-b[1])>.105)continue
    const u=(a[0]+b[0])/2,v=(a[2]+b[2])/2
    if(u> -31.918||wells.some(p=>Math.hypot(p.x-u,p.z-v)<p.r+.17))continue
    a[1]+=.013;b[1]+=.013
    lip(s,a,b,.318,.028,'#cfbca1',EXPOSED)
  }
}
function drainage(s:Section){
  for(const [x,z] of [[-23.972,-14.341],[-7.711,-16.293],[.741,-16.293],[14.113,-16.293],[23.81,-16.293]]){
    const y=floor(x,z)
    s.box(x,y-.006,z,.432,.037,.426,'#6c6761',ALUMINUM)
    s.box(x,y+.011,z,.38,.006,.376,'#393936',PERFORATED_STEEL)
    for(let i=-3;i<=3;i++)s.box(x+i*.048,y+.016,z,.013,.009,.372,'#7e7971',ALUMINUM)
  }
  for(const x of [-13.716,-6.858,0,6.858,13.716,20.574,27.432]){
    mark(s,[x,-11.369],[x,-10.012],.012)
  }
}

export function meragePaving(s:Section){
  grade(s)
  westRing(s)
  drainage(s)
  for(const z of [-21.114,-19.175,-14.463,-12.524])mark(s,[-17.742,z],[26.158,z],.026,'#81746a',.006,1.264)
  for(const x of [-15.372,-9.282,-3.104,3.106,9.306])mark(s,[x,-23.573],[x,-10.036],.018)
  for(let i=0;i<returnCount;i++)for(let j=1;j<riseKnots.length;j++){
    const point=(x:number):XYZ=>[x,returnY(x,i+1)+.006,returnZ(i)+.045]
    lip(s,point(riseKnots[j-1]),point(riseKnots[j]),.031,0,'#817363')
  }
  for(const {ring,height} of [eastWalkBed,eastIsland]){
    const p=([x,z]:XY):XYZ=>[x,height(x,z)+.051,z]
    for(let i=0;i<ring.length;i++)lip(s,p(ring[i]),p(ring[(i+1)%ring.length]),.104,.212,cap,SANDED,true)
  }
  for(let j=-35.83;j<28.21;j+=.543){
    const knot=(x:number):XYZ=>[x,floor(x,ringLip(x)+.024)+.009,ringLip(x)+.024]
    lip(s,knot(j),knot(Math.min(28.29,j+.543)),.086,.018,'#cdbc9f')
  }
  for(const z of [18.242,21.901])mark(s,[-35.92,z],[Math.sqrt((z-16.8074)/.005106)-6.55,z],.019)
  for(let i=-9;i<=7;i++){
    const x=3.6576*i,z=ringLip(x)+.089
    mark(s,[x,z],[x,23.058],.021)
    for(const d of [-.201,.201])mark(s,[x+d,z],[x+d,23.058],.07,'#ccbea9',.006,2.145)
  }
  for(const z of [-7.008,-4.987,-2.423,-.403])mark(s,[38.96,z],[44.821,z],.066,'#ddd3c1',.013,.621)
  mark(s,[38.96,-7.008],[38.96,-.403],.066,'#ddd3c1',.013,.693)
}
