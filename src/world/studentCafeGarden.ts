import type {Section} from './construction'
import type {Campus} from './campus'
import type {BankPlant} from './flowerBanks'
import {plan,studentMainGrid} from './surveySites'
import {EXPOSED,MULCH,SANDED,type XYZ} from './mesh'

// The bed between Starbucks and the red paving flares out into the
// planting beside Ring Mall. The high hedge follows the straight inside
// edge. The exposed curb kinks at the first street tree.
const west=51.465,turn=56.766,bend=63.342,east=67.336,rear=57.425
function edge(u:number){
  return u<turn?61.302+(u-west)*.323:
    u<bend?63.014+(u-turn)*.237:64.573-(u-bend)*.732
}
function soilHeight(u:number,v:number){
  const y=.325+(u-west)*.0334
  const f=Math.min(1,Math.max(0,(v-rear)/(2.423+.008*(u-west))))
  return .127+(y-.127)*f
}
export function cafeBed(t:Section,world:Campus){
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
        if(i===n-1&&end===east)rim(b,c)
      }
    }
  }
}

// Use the observed canopy and keep lower clumps clear of its stems.
export function cafeGarden(list:BankPlant[],rng:()=>number){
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
