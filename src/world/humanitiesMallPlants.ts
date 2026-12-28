import type {BankPlant} from './flowerBanks'
import {random} from './campus'
import {type XY} from './surveySites'
import {fillBed} from './gardenBeds'
import {clippedHedge} from './scienceGardens'
import {east,mallBowls,mallGrid,mallWells,offset,star,starPlan,type Station} from './humanitiesMallPlan'
import {mallGrade} from './humanitiesMallSite'
import {rampBanks} from './humanitiesMallRamp'
import {ringRail} from './humanitiesMallRing'

// Trees are registered separately so each trunk only has one owner.
export function humanitiesMallPlants(plant:BankPlant[],rand=random(6100611)){
  const ground=(u:number,v:number)=>mallGrade.level(u,v)
  const bed=(p:XY[],h:number,spacing:number,ivy=false)=>
    fillBed(plant,rand,mallGrid,p,ground,{h,spacing,ivy,light:.71})
  const hedge=(p:XY[],w:number,h:number,base=ground)=>
    clippedHedge(plant,rand,mallGrid,base,{line:p,width:w,h})
  for(const {u,v,inner,soil,outer} of [...mallWells,...mallBowls]){
    const points=Array.from({length:28},(_,k)=>offset([u,v],k*Math.PI/14,inner-.071))
    const large=outer>2
    fillBed(plant,rand,mallGrid,points,()=>soil,
      {h:large?.513:.245,spacing:large?.774:.468,skip:.043,ivy:!large,avoid:[[u,v]]})
  }
  fillBed(plant,rand,mallGrid,starPlan(star.inner-.22),()=>star.soil,
    {h:.37,spacing:.916,skip:.07,ivy:true,avoid:[[-2.51,78.05],[2.43,77.55]]})
  hedge([[-1.391,80.16],[-1.391,82.925],[1.529,82.925],[1.529,80.16]],1.02,.671,()=>star.soil)

  // The clipped hedge turns beside the entry stair. A gap on each
  // side of the longer bed leaves the accessible entrances open.
  hedge([east(-1.51,21.73),east(-.483,24.44),east(1.216,27.7)],1.147,1.089)
  bed([east(-1.03,21.7),east(4.269,21.672),east(4.27,27.933),east(1.991,27.993)],.186,.739,true)
  bed([east(6.52,21.57),east(17.272,21.593),east(17.27,27.985),east(6.513,27.98)],.286,.806,true)
  hedge([east(7.023,22.732),east(7.027,27.446),east(16.969,27.446)],1.211,.637)
  bed([east(21.09,26.39),east(34.01,26.397),east(34.01,30.376),east(21.11,30.376)],.319,.829,true)
  hedge([east(21.64,29.732),east(33.492,29.731)],1.296,.966)
  bed([east(21.075,39.048),east(34.075,39.048),east(34.075,42.413),east(21.075,42.413)],.52,.716)
  const rail=ringRail.slice(0,11).map(([u,v]):XY=>[u-.525,v])
  hedge(rail,.874,.729)
  hedge([east(42.419,23.029),east(43.689,26.459),east(43.77,28.718),east(42.915,29.869)],1.024,1.067)
  const xy=([x,z]:Station):XY=>[x,z]
  for(const [i,b] of rampBanks.entries()){
    const p=[...b.left,...b.right.slice().reverse()].map(xy)
    bed(p,i%2?.503:.291,.695,!(i%2))
  }
  bed([[26.51,12.55],[29.373,11.729],[31.375,15.28],[30.467,28.255],[28.59,29.117],[27.136,26.335]],
    .24,.916,true)
}
