// Grading around the suspended first floor of Steinhaus Hall. The 1 m
// terrain cannot carry the kerbs, dock faces or individual stair treads.
// Use each surveyed triangle for both the drawn surface and foot height.
import { metric, steinhausGrid, type XY } from './surveySites'
import { core, deck, terrace, upper } from './steinhausPlan'

export type Node=[u:number,v:number,y:number]
export type Finish='walk'|'asphalt'|'dock'|'step'|'lawn'|'bed'
type Face={a:Node,b:Node,c:Node,finish:Finish,left:number,right:number,n:number,s:number,
  du:number,dv:number}
export const surfaces:Face[]=[]
export const nosings:[Node,Node][]=[]
export const rails:{a:Node,b:Node}[]=[]
const linear=(a:number,b:number,k:number)=>a+(b-a)*k
const mix=(a:Node,b:Node,k:number):Node=>[linear(a[0],b[0],k),linear(a[1],b[1],k),linear(a[2],b[2],k)]
const cross=(a:Node,b:Node,u:number,v:number)=>(b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0])
function triangle(a:Node,b:Node,c:Node,finish:Finish){
  const d=cross(a,b,c[0],c[1])
  if(Math.abs(d)<1e-7)throw RangeError('Empty Steinhaus grade')
  const du=((b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]))/d
  const dv=((c[2]-a[2])*(b[0]-a[0])-(b[2]-a[2])*(c[0]-a[0]))/d
  const left=Math.min(a[0],b[0],c[0]),right=Math.max(a[0],b[0],c[0])
  const n=Math.min(a[1],b[1],c[1]),s=Math.max(a[1],b[1],c[1])
  surfaces.push({a,b:d>0?b:c,c:d>0?c:b,finish,left,right,n,s,du,dv})
}
function slab(a:Node,b:Node,c:Node,d:Node,f:Finish='walk'){
  triangle(a,b,c,f)
  triangle(a,c,d,f)
}
type Grade=number|((u:number,v:number)=>number)
function pad(x:number,z:number,end:number,front:number,h:Grade,f:Finish='walk'){
  const node=(u:number,v:number):Node=>[u,v,typeof h==='number'?h:h(u,v)]
  slab(node(x,z),node(end,z),node(end,front),node(x,front),f)
}
function grid(xs:number[],zs:number[],h:number[][],f:Finish){
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
    slab([xs[i],zs[j],h[j][i]],[xs[i+1],zs[j],h[j][i+1]],
      [xs[i+1],zs[j+1],h[j+1][i+1]],[xs[i],zs[j+1],h[j+1][i]],f)
  }
}

type Cut=[Node,Node]
function cut(p:Node,[x,z]:XY):Cut{
  return [[p[0]-x,p[1]-z,p[2]],[p[0]+x,p[1]+z,p[2]]]
}
function stretch(a:Cut,b:Cut,steps=0,inset=.066){
  if(steps){
    for(let i=1;i<steps;i++){
      const edge=(side:0|1,k:number):Node=>{
        const p=mix(a[side],b[side],k/(steps-1))
        p[2]=linear(a[side][2],b[side][2],i/steps)
        return p
      }
      slab(edge(0,i-1),edge(1,i-1),edge(1,i),edge(0,i),'step')
      const top=a[0][2]>b[0][2]?i-.139:i-.861
      nosings.push([edge(0,top),edge(1,top)])
    }
  }else slab(a[0],a[1],b[1],b[0])
  if(inset)for(const i of [0,1]){
    const inside=(c:Cut)=>mix(c[i],c[1-i],inset/Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1]))
    rails.push({a:inside(a),b:inside(b)})
  }
}

// The staircase beside the common plaza descends east in two runs.
// The first flight has a 1.33 m landing before the second nosing.
export const short={a:25.42,mid:28.59,next:29.917,b:32.801,
  north:terrace.z,south:25.4,east:36.8,inset:.244,top:9.52,half:7.616,low:5.898}
function eastSteps(){
  const {a,mid,next,b,north,south,east,top,half,low,inset}=short
  const at=(x:number,h:number):Cut=>[[x,north,h],[x,south,h]]
  stretch(at(a,top),at(mid,half),12,inset)
  stretch(at(mid,half),at(next,half),0,inset)
  stretch(at(next,half),at(b,low),10,inset)
  stretch(at(b,low),at(east,5.84),0,0)
}
eastSteps()

// The upper dogleg of the north-west path has two short stepped
// sections across the bank. Mitred landings meet both runs exactly.
const westWalk=-29.044,lowerWalk=-33.469
function westSteps(){
  const w=.764
  const top=(v:number,h:number)=>cut([westWalk,v,h],[w,0])
  const base=(v:number,h:number)=>cut([lowerWalk,v,h],[w,0])
  const a:Node=[westWalk,-35.174,4.268],b:Node=[lowerWalk,-37.568,3.048]
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
  const normal:XY=[-w*dz/len,w*dx/len]
  const mitre:XY=[w,w*dx/(len-dz)]
  const diagonal=(d:number,h:number)=>cut([a[0]+d*dx/len,a[1]+d*dz/len,h],normal)
  stretch(top(-21.77,5.817),top(-31.282,6.042),0,0)
  stretch(top(-31.282,6.042),top(-34.432,4.268),11)
  stretch(top(-34.432,4.268),cut(a,mitre))
  stretch(cut(a,mitre),diagonal(.831,4.268))
  stretch(diagonal(.831,4.268),diagonal(1.805,3.658),4)
  stretch(diagonal(1.805,3.658),diagonal(len-1.805,3.658))
  stretch(diagonal(len-1.805,3.658),diagonal(len-.831,3.048),4)
  stretch(diagonal(len-.831,3.048),cut(b,mitre))
  stretch(cut(b,mitre),base(-38.224,3.048))
  stretch(base(-38.224,3.048),base(-40.142,1.892),7)
  stretch(base(-40.142,1.892),base(-41.174,1.892))
  stretch(base(-41.174,1.892),base(-44.209,.364),10)
  stretch(base(-44.209,.364),base(-45.239,.348),0,0)
}
westSteps()

// Service road, dock and the ascending side path above the east wall.
export const dock={west:-4.086,ramp:18.311,east:22.634,front:-23.151,
  north:-29.813,far:-32.056,y:2.236}
export const road=(u:number,v:number)=>1.312477+.011828*u+.013281*v
function service(){
  const {west,ramp,east,front,north,far,y}=dock
  pad(west,north,ramp,front,road,'asphalt')
  pad(west,front,east,-core.z,y,'dock')
  pad(ramp,north,east,front,y,'dock')
  // The asphalt apron broadens into the road along the north slope.
  slab([west,north,road(west,north)],[10.4,north,road(10.4,north)],
    [5.25,-31.55,.958],[west,-36.579,.787],'asphalt')
  triangle([west,-36.579,.787],[5.25,-31.55,.958],[5.25,-33.87,.886],'asphalt')
  slab([5.25,-33.87,.886],[10.4,far,1.409],[10.4,north,1.409],[5.25,-31.55,.958])
  pad(10.4,far,ramp,north,u=>linear(1.409,y,(u-10.4)/(ramp-10.4)))
  pad(ramp,far,east,north,y,'dock')
  const edge=(u:number,h:number)=>cut([u,far-.823,h],[0,.823])
  stretch(edge(12.64,1.648),edge(14.247,1.786),0,0)
  stretch(edge(14.247,1.786),edge(17.713,3.814),12,.176)
  stretch(edge(17.713,3.814),edge(19.156,3.814),0,.176)
  stretch(edge(19.156,3.814),edge(east,5.842),12,.176)
  pad(east,far-1.646,24.565,-21.77,(_u,v)=>5.842-.0024*(v-far))
  pad(24.565,-27.088,31.104,-21.77,(u,v)=>5.842-.0024*(v-far)-.01*(u-24.565),'lawn')
  // West bank. The inset service enclosure has a lower pad by the dock.
  grid([-13.597,-10.09,-8.645],[-24.969,-21.77,-core.z],[
    [5.854,4.127,2.236],[5.836,4.023,2.236],[5.84,4.018,2.236],
  ],'bed')
  pad(-8.645,-24.969,west,-core.z,y,'dock')
  pad(-30.962,-21.77,-13.597,-core.z,(u,v)=>5.817+.002*(v+21.77)+.0011*(u-westWalk))
  pad(east,-21.77,31.104,-core.z,(u,v)=>5.817+.002*(v+21.77)-.007*(u-east))
}
service()

// Undercroft paving steps back at the display cases. The return at
// -3.35 meets the raised common plaza. On the east an earth bank is held
// back from both the low side passage and the stairs to the ring.
export const returnWall={u:-3.35,v:18.134}
const westEdge=-30.962,eastEdge=30.197
function colonnade(){
  grid([-33.036,westEdge],[-21.77,-14,0,10,17.956],[
    [6.151,5.914],[6.103,5.891],[6.025,5.9],[5.957,5.903],[5.982,5.883],
  ],'lawn')
  grid([westEdge,-core.x],[-13.716,0,13.716],[
    [5.831,5.84],[5.828,5.84],[5.817,5.84],
  ],'walk')
  grid([westEdge,-28,-24,-16,-10,returnWall.u], [13.716,17.956,21.77],[
    [5.817,5.84,5.84,5.84,5.84,5.84],
    [5.768,5.816,5.838,5.84,5.84,5.84],
    [5.72,5.72,5.77,5.77,5.82,5.82],
  ],'walk')
  slab([-33.036,17.956,5.768],[westEdge,17.956,5.768],[westEdge,21.77,5.72],[-33.036,21.77,5.72])
  pad(returnWall.u,core.z,short.a,returnWall.v,5.84)
  pad(core.x,-core.z,eastEdge,core.z,(u,v)=>5.835-.008*(u-core.x)+.00036*v)
  pad(short.a,core.z,eastEdge,21.77,5.84)
  grid([eastEdge,31.104,33.52,35.174,short.east],[-13.716,-8.066,-6.027,-3.615,0,7,15,20.2,21.77],[
    [5.77,5.761,5.72,5.739,5.685],
    [5.78,5.786,5.823,5.933,5.937],
    [6.41,6.89,6.874,6.518,6.653],
    [7.647,7.917,7.877,7.602,7.475],
    [7.768,7.866,8.128,8.31,8.348],
    [7.732,7.805,8.062,8.152,8.065],
    [7.711,7.812,7.996,7.787,7.482],
    [7.648,7.711,7.824,7.643,7.447],
    [7.611,7.631,7.709,7.611,7.384],
  ],'bed')
}
colonnade()

function height(f:Face,u:number,v:number){
  return f.a[2]+f.du*(u-f.a[0])+f.dv*(v-f.a[1])
}
function ground(u:number,v:number){
  const e=1e-7
  for(const f of surfaces){
    if(u<f.left-e||u>f.right+e||v<f.n-e||v>f.s+e)continue
    if(cross(f.a,f.b,u,v)>=-e&&cross(f.b,f.c,u,v)>=-e&&cross(f.c,f.a,u,v)>=-e)
      return height(f,u,v)
  }
}

const close=(x:number,z:number)=>x> -232&&x< -156&&z> -81&&z< -5
const highPlaza=(u:number,v:number)=>u>=returnWall.u&&u<short.a&&v>=returnWall.v&&v<=terrace.z+1e-7
export function steinhausLevel(x:number,z:number,previous?:number,ceiling?:number){
  if(!close(x,z))return
  const [u,v]=metric(steinhausGrid,x,z)
  if(highPlaza(u,v))return deck
  // The same plan coordinates can mean the upper walk or the open
  // colonnade beneath it. Stay at grade when approached from below.
  if(Math.abs(u)<=terrace.x&&Math.abs(v)<=terrace.z&&!(ceiling!==undefined&&ceiling<deck)){
    const door=Math.abs(u)>=18.5&&Math.abs(u)<=22.63&&Math.abs(v)>core.z
    if((previous!==undefined&&previous>deck-.711)||(previous===undefined&&v>0&&u>0&&door)){
      if(Math.abs(u)>upper.x||Math.abs(v)>upper.z||door)return deck
    }
  }
  return ground(u,v)
}

// A grid vertex outside a tread can still carry a triangle across it.
// Retain the lowest neighbouring cut so high ground on the landward
// side of either retaining wall stays out of the passage below.
export function underSteinhaus(x:number,z:number,raw:number){
  if(!close(x,z))return raw
  const [u,v]=metric(steinhausGrid,x,z)
  if(Math.abs(u)<=core.x&&Math.abs(v)<=core.z)raw=Math.min(raw,5.61)
  if(highPlaza(u,v))raw=Math.min(raw,5.642)
  for(const f of surfaces){
    const pad=f.finish==='step'?1.089:1.036
    if(u<f.left-pad||u>f.right+pad||v<f.n-pad||v>f.s+pad)continue
    const behind=(a:Node,b:Node)=>cross(a,b,u,v)< -1.36*Math.hypot(a[0]-b[0],a[1]-b[1])
    if(behind(f.a,f.b)||behind(f.b,f.c)||behind(f.c,f.a))continue
    const i=Math.min(f.right,Math.max(f.left,u)),j=Math.min(f.s,Math.max(f.n,v))
    const h=height(f,i,j)
    raw=Math.min(raw,h-(f.finish==='step'?.181:.119))
  }
  return raw
}
