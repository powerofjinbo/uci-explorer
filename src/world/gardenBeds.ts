import {inside,nearestOnLine} from './campus'
import type {BankPlant} from './flowerBanks'
import {plan,type Axis,type XY} from './surveySites'

type BedStyle={
  h:number
  spacing?:number
  skip?:number
  light?:number
  ivy?:boolean
  avoid?:XY[]
}
type Soil=(u:number,v:number)=>number|undefined

// A staggered nursery spacing gives an even cover without hard rows.
// Ground height is evaluated for each root, including the banks which
// climb a complete storey along the laboratory service entrances.
export function* bedSpots(rand:()=>number,poly:XY[],soil:Soil,
    spacing:number,skip=0,avoid:XY[]=[]){
  const ring=poly.flat(),xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
  const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs)
  const m=Math.ceil((b-a)/spacing),n=Math.ceil((d-c)/(spacing*.889))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const u=a+(b-a)*(j+(i%2?.741:.267)+.183*(rand()-.5))/m
    const v=c+(d-c)*(i+.5+.174*(rand()-.5))/n
    if(!inside(u,v,ring)||rand()<skip)continue
    const gap=nearestOnLine(u,v,ring,true).distance
    if(gap<spacing*.203||avoid.some(([x,z])=>Math.hypot(u-x,v-z)<.47))continue
    const base=soil(u,v)
    if(base===undefined)continue
    yield {u,v,base,gap}
  }
}

export function fillBed(plant:BankPlant[],rand:()=>number,grid:Axis,poly:XY[],soil:Soil,
    {h,spacing=1.034,skip=.04,light=.741,ivy=false,avoid=[]}:BedStyle){
  for(const {u,v,base,gap} of bedSpots(rand,poly,soil,spacing,skip,avoid)){
    const [x,z]=plan(grid,u,v)
    const w=Math.min((1.194+.19*rand())*spacing,gap*2.18+.149)
    const top=h*(.84+.276*rand())*Math.min(1,.761+gap*.376)
    plant.push({x,z,base,w,d:w*(.87+.123*rand()),top,low:true,flower:0,
      ivy,hedge:!ivy,yaw:rand()*Math.PI*2,light:light*(.892+.232*rand())})
  }
}
