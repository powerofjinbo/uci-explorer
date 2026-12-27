import type {Section} from './construction'
import type {BankPlant} from './flowerBanks'
import type {XYZ} from './mesh'
import {mstbGrid,plan} from './surveySites'
import {trellis} from './mstbPlan'
import {walkY} from './mstbApproach'

// In the two aerials the rectangular openings remain visible through
// the leaves. Concentrate the creepers on the steel network and vary
// the lengths of the hanging tips. The row nearer the wall is denser.
const {cols,far,near,top}=trellis
const amount=(i:number,side:number,v:number)=>{
  const j=side===1?i:cols.length-1-i
  return (v===far?[.28,.63,.85,.38,.79,.48,.95]:[.73,.95,.8,.96,.77,.91,.93])[j]
}

export function mstbVines(plant:BankPlant[],rand:()=>number){
  function spray(u:number,v:number,y:number,w:number,d:number,h:number,shade:number,climber=false){
    const [x,z]=plan(mstbGrid,u,v)
    plant.push({x,z,w,d,base:y,top:h,yaw:mstbGrid.angle+(rand()-.5)*(climber?.715:.337),
      flower:0,low:false,hedge:true,light:shade*(.682+rand()*.238),
      relative:true,trained:true,climber,elevated:true})
  }
  for(const k of [-1,1]){
    for(const [j,x] of cols.entries()){
      const u=k*x
      for(const v of [far,near]){
        const density=amount(j,k,v)
        const root=walkY(u,v)
        if(density>.51){
          // Some of the steel is visible between the ascending runners.
          // Heavy foliage hangs below only the mature ends of the beam.
          const deep=density>.854
          for(let l=density>.785?0:1;l<3;l++){
            const y=root+(deep?.142:.289)+l*1.173+(rand()-.5)*.256
            const r=(.488+.38*density+.202*rand())*(deep?1:.814)
            const h=(.814+.485*density)*(.751+.391*rand())
            spray(u+.198*(rand()-.5),v+.184*(rand()-.5),y,r,r*(.782+.248*rand()),h,.71+.107*l,true)
          }
        }else{
          spray(u,v,top-1.253,.817,.937,1.472,.881,true)
        }
        if(j===0)continue
        for(let i=0;i<2;i++){
          const x=u-k*(.708+i*1.562)+.161*(rand()-.5)
          const d=.611+rand()*.249
          const drop=.118+.336*rand()+.216*density
          spray(x,v+.062*(rand()-.5),top-drop,1.766+.28*rand(),d,drop+.317+.21*rand(),.975)
          if(rand()<density*.65)
            spray(x+.503*k,v+.081,top-drop-.612*rand(),.611,.637,drop+.232,.818,true)
        }
      }
      // Cross-beam growth leaves the centre of each bay open to the sky.
      for(const v of [far+.788,near-.788]){
        const r=.647+.206*rand(),drop=.246+.293*rand()
        spray(u+.079*(rand()-.5),v,top-drop,r,1.626+.19*rand(),drop+.279+rand()*.173,.963)
      }
    }
  }
}

// The bare woody stems continue to the planting pockets even where
// individual leaf sprays thin out. Their paths stay outside the four
// faces of the piers and clear of the walking lane.
export function mstbStems(s:Section){
  const bark='#664331',shoot='#785036'
  for(const k of [-1,1])for(const [i,x] of cols.entries()){
    const u=k*x
    for(const v of [far,near]){
      const h=walkY(u,v),q=v===far?-1:1
      const m=amount(i,k,v),side=i%2?-1:1
      const r=.016+.017*m
      const path:XYZ[]=[[u-.181*side,h-.062,v+q*.383],[u-.124*side,h+.995,v+q*.394],
        [u+.193*side,h+1.82,v+q*.338],[u+.339*side,h+2.385,v+q*.31],
        [u+.342*side,19.538,v+q*.038],[u+.17*side,20.119,v+q*.073]]
      for(let j=1;j<path.length;j++)
        s.pipe(path[j-1],path[j],r*(1-.097*j),bark,4,r*(1-.097*(j+1)))
      const fork:XYZ=[u-.329*side,19.267,v+q*.351]
      s.pipe(path[2],fork,.014,bark,3,.01)
      s.pipe(fork,[u-.045*side,20.192,v+q*.074],.011,bark,3,.008)
      if(!i)continue
      const end=u-k*1.502
      const shoulder:XYZ=[end,top-.24,v+q*.104]
      s.pipe(path[5],shoulder,.014,bark,3,.01)
      s.pipe(shoulder,[end-k*1.291,top-.052,v+.026*q],.011,bark,3,.008)
      for(const offset of [.65,1.91]){
        const a=u-k*offset,z=v+q*.074
        const tip:XYZ=[a,k*.077+top-.388,z+.132*q]
        s.pipe([a,top-.081,z],tip,.009,shoot,3,.007)
        s.pipe(tip,[a+.119,top-.35-.37*m,z+.114*q],.007,shoot,3,.002)
      }
    }
  }
}
