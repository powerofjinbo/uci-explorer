import type {Section} from './construction'
import type {Campus} from './campus'
import type {BankPlant} from './flowerBanks'
import {plan,studentMainGrid} from './surveySites'
import {bookstoreSurface} from './studentLaneGrade'
import {cornerStations,bedX as east,bedEnd,bedJoin as rear,lemonSoil as soilHeight,
  farLane,rimLine,turnIn,turnV,seatLine} from './studentCafeReturn'
import {EXPOSED,MULCH,SANDED,type XYZ} from './mesh'

// The bed between Starbucks and the red paving flares out into the
// planting beside Ring Mall. The high hedge follows the straight inside
// edge. The exposed curb kinks at the first street tree.
const west=51.465,turn=56.766,bend=63.342
function edge(u:number){
  return u<turn?61.302+(u-west)*.323:
    u<bend?63.014+(u-turn)*.237:64.573-(u-bend)*.732
}
// Close the outside edges against the original relief. The lowered
// substrate continues a little beyond the measured patches to keep
// soil and paving clear even over diagonally split terrain cells.
function outerSeam(t:Section,world:Campus){
  const width=2.126
  const x0=rimLine(bedEnd),x1=farLane(bedEnd)
  const edgePoint=(u:number,z:number,h:number,f:number):XYZ=>{
    const [x,,v]=t.at(u,0,z)
    if(!Number.isFinite(h))throw Error('Missing apron grade at '+[u,z])
    if(f===0)return [x,h,v]
    const raw=world.surface(x,v)
    const walk=world.ground(x,v)
    return [x,f===1?raw-.041:Math.max(raw+.018,h+(walk-h)*Math.min(1,2*f)),v]
  }
  const offsets=[0,.29,.67,1]
  function strip(knots:number[],at:(s:number,f:number)=>XYZ){
    for(let i=1;i<knots.length;i++)for(let j=1;j<offsets.length;j++){
      const l=knots[i-1],r=knots[i],a=offsets[j-1],b=offsets[j]
      t.g.quad(at(l,a),at(l,b),at(r,b),at(r,a),'#ae9d8e',EXPOSED)
    }
  }
  const tail=(z:number,f:number)=>edgePoint(farLane(z)+width*f,z,bookstoreSurface(farLane(z),z)!,f)
  strip([...cornerStations].reverse(),tail)
  // Continue around the exterior corner and across the end of the
  // planted bed. Both strips share the vertices at the bend.
  const xs=[east-1.997,east-1.49775,east-.9985,east-.49925,east]
  for(let j=0;j<=8;j++)xs.push(x0+(x1-x0)*j/8)
  const turns=[...xs,...offsets.slice(1).map(f=>x1+width*f)]
  strip(turns,(x,f)=>{
    let z=bedEnd,h=0
    if(x>x1){
      const p=tail(z,(x-x1)/width)
      if(f===0)return p
      h=p[1]
    }else if(x<east){
      z=edge(x)
      const [u,,v]=t.at(x,0,z)
      h=Math.max(world.surface(u,v)+.025,soilHeight(x,z))-.01
    }else h=bookstoreSurface(x,z)!
    return edgePoint(x,z+width*f,h,f)
  })
}
export function cafeBed(t:Section,world:Campus){
  outerSeam(t,world)
  const point=(u:number,v:number):XYZ=>{
    const z=rear+v*(edge(u)-rear)
    const x=u+Math.max(0,1-(u-west)/2.106)*(1-v)*.752
    const [a,,b]=t.at(x,0,z)
    return [a,Math.max(world.surface(a,b)+.025,soilHeight(x,z)),b]
  }
  const rim=(a:XYZ,b:XYZ)=>{
    const [x,h,z]=a,[i,y,j]=b
    const dx=i-x,dz=j-z
    const l=Math.hypot(dx,dz)
    const A:XYZ=[x-dz/l*.084,h-.018,z+dx/l*.084]
    const B:XYZ=[i-dz/l*.084,y-.018,j+dx/l*.084]
    const lower=(p:XYZ):XYZ=>[p[0],p[1]-.633,p[2]]
    t.g.quad(a,A,B,b,'#9e8977',SANDED)
    t.g.quad(A,lower(A),lower(B),B,'#b3a088',EXPOSED)
  }
  for(const [start,end,n] of [[west,turn,11],[turn,bend,14],[bend,east,8]]){
    for(let i=0;i<n;i++){
      const x=start+(end-start)*i/n,a=start+(end-start)*(i+1)/n
      for(let j=0;j<10;j++){
        const l=j/10,r=(j+1)/10
        const p=point(x,l),q=point(x,r),b=point(a,r),c=point(a,l)
        t.g.quad(p,q,b,c,'#6b523b',MULCH)
        if(j===9)rim(q,b)
        if(x===west)rim(p,q)
        // At the east end the soil continues around the corner.
      }
    }
  }
}

function cornerPlants(list:BankPlant[]){
  // Dense growth against the wall and a clipped edge beside Ring Mall.
  // Keep this variation local so other banks keep their original seeds.
  const plant=(a:number,b:number,w:number,d:number,h:number,clipped:boolean)=>{
    const base=bookstoreSurface(a,b)
    if(base===undefined)throw Error('Café planting outside bed at '+[a,b])
    const [x,z]=plan(studentMainGrid,a,b)
    const k=Math.sin(a*6.35+b*18.513)
    list.push({x,z,w,d,base:base-.064,top:h+.091*k,low:true,relative:true,
      hedge:clipped,light:.834+.144*k,yaw:studentMainGrid.angle+.237*k,flower:0})
  }
  for(let i=0;i<13;i++){
    const v=52.28+i*.593
    const x=rimLine(v)-.557
    plant(x,v,1.276,1.315,1.196+.242*Math.sin(v*1.81),true)
  }
  for(let i=0;i<9;i++){
    const z=52.325+i*.569
    const x=z<turnV?seatLine(z)+.492:turnIn+.463
    plant(x,z,.989,1.115,.874+.183*Math.sin(3.831*i),true)
  }
  for(let i=0;i<4;i++)plant(66.893+.601*i,turnV+.431,1.14,.915,.922,true)
  for(let j=0;j<9;j++){
    const z=52.577+j*.829
    const start=z<turnV?seatLine(z)+1.131:z<rear?turnIn+1.277:east+.392
    for(let x=start;x<rimLine(z)-.851;x+=.821){
      const k=Math.sin(x*7.137+z*5.84)
      plant(x+.166*k,z+.144*k,1.197+.134*k,1.21-.236*k,.575+.217*k,false)
    }
  }
}

// Use the observed canopy and keep lower clumps clear of its stems.
export function cafeGarden(list:BankPlant[],rng:()=>number){
  cornerPlants(list)
  function plant(u:number,v:number,w:number,h:number,row=false){
    if(Math.hypot(u-52.2,v-60.44)<.522||Math.hypot(u-57.03,v-60.25)<.526)return
    const [x,z]=plan(studentMainGrid,u,v)
    const base=soilHeight(u,v)-.082
    list.push({x,z,base,top:h,w,d:w*(.77+.29*rng()),yaw:6.28*rng(),low:true,
      hedge:row,flower:row?0:.186*rng(),light:.651+.434*rng()})
  }
  for(let i=0;i<24;i++){
    const x=52.43+i*.626
    plant(x,58.299+.149*rng(),1.294+.336*rng(),.761+.241*rng(),true)
    for(let v=59.179;v<edge(x)-.316;v+=.798){
      plant(x+.316*rng(),v+.266*rng(),.791+.379*rng(),.417+.608*rng())
    }
    plant(x,edge(x)-.401,.824+.341*rng(),.48+.231*rng(),true)
  }
}
