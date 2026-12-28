import type {BankPlant} from './flowerBanks'
import {engineeringLabGrid as grid,type XY} from './surveySites'
import {field,hedge,slopingHedge,treeWell,wallLine} from './engineeringLabSite'
import {clippedHedge} from './scienceGardens'
import {fillBed} from './gardenBeds'

export function engineeringLabGarden(plant:BankPlant[],rand:()=>number){
  const soil=(u:number,v:number)=>field.level(u,v)
  const {u,v,inner}=treeWell
  const rim=Array.from({length:32},(_,i):XY=>{
    const a=i*Math.PI/16
    return [u+inner*Math.cos(a),v+inner*Math.sin(a)]
  })
  fillBed(plant,rand,grid,rim,soil,{h:.269,ivy:true,spacing:.894,light:.76,
    avoid:[[-26.58,-26.67],[-25.32,-27.25],[-25.585,-25.415]]})
  // Leave the handrail and the two rounded door approaches exposed.
  const mid=(hedge.z+hedge.v)*.5
  clippedHedge(plant,rand,grid,soil,{line:[[hedge.x,mid],[hedge.u,mid]],
    width:hedge.v-hedge.z-.094,h:.608})
  const start=slopingHedge[1][0]
  clippedHedge(plant,rand,grid,soil,{line:[[start,wallLine(start)-.605],
    [hedge.x,wallLine(hedge.x)-.605]],width:1.111,h:.576})
  fillBed(plant,rand,grid,slopingHedge,soil,{spacing:.661,h:.359,ivy:true})
}
