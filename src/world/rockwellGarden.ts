import type {BankPlant} from './flowerBanks'
import {rockwellGrid as grid,plan,type XY} from './surveySites'
import {rockwellField} from './rockwellSite'
import {backZ,brick,dining,endX,farZ,palm,sign,sill} from './rockwellCoreGrade'
import {bedZ,landingX,rampX,serviceX,turnX} from './rockwellLowerGrade'
import {clippedHedge} from './scienceGardens'
import {fillBed} from './gardenBeds'

type Box=readonly [number,number,number,number]
const plot=([a,b,c,d]:Box):XY[]=>[[a,c],[b,c],[b,d],[a,d]]
const soil=(u:number,v:number)=>rockwellField.level(u,v)

export function rockwellGarden(plant:BankPlant[],rand:()=>number){
  // Individual trailing plants in the pot at the glass entrance.
  for(let j=0;j<5;j++){
    const a=j*2.4,r=.131*Math.sqrt(j)
    const [x,z]=plan(grid,-.274+r*Math.cos(a),13.233+r*Math.sin(a))
    plant.push({x,z,base:13.006,top:.447-.044*j,w:.481,d:.413,yaw:a,
      low:true,flower:0,ivy:true,light:.857+.057*rand()})
  }
  // Wax-leaf hedge wraps around the freestanding brick name pillar.
  // Keep its top below the bronze letters and its corner clear of the door.
  const hedge=(line:XY[],width:number,h:number)=>clippedHedge(plant,rand,grid,soil,{line,width,h})
  hedge([[1.394,19.85],[1.394,22.206],[3.267,22.206],[3.267,19.85]],.728,.564)
  fillBed(plant,rand,grid,plot(sign),soil,{h:.221,spacing:.626,ivy:true})
  hedge([[-20.7,-3.72],[-20.7,2.123]],1.079,.644)
  fillBed(plant,rand,grid,plot([-14.21,15.36,-7.7,-5.86]),soil,
    {h:.331,spacing:1.115,skip:.364,ivy:true,light:.83})
  fillBed(plant,rand,grid,plot(palm),soil,{h:.531,spacing:.841,light:.962,
    skip:.141,avoid:[[12.49,10.54],[17.26,10.51],[21.08,10.75]]})
  fillBed(plant,rand,grid,plot(dining),soil,{h:.392,spacing:.885,
    avoid:[[18.74,18.37],[23.38,17.99],[15.93,18.98]],light:.921})
  // The beds at the back of the auditorium meet different landings.
  for(const [a,b,v] of [[serviceX,turnX,bedZ],[turnX,landingX,sill]])
    fillBed(plant,rand,grid,[[a,brick(a)],[b,brick(b)],[b,v],[a,v]],soil,
      {h:.356,spacing:.96,skip:.087,ivy:true,avoid:[[-22.27,20.46],[-15.48,20.95],[-10.62,21.52]]})
  fillBed(plant,rand,grid,plot([-37.341,-35.392,3.62,backZ]),soil,
    {h:.447,spacing:.865,avoid:[[-36.44,14.26],[-36.44,10.65]]})
  fillBed(plant,rand,grid,[[rampX,farZ],[endX(farZ),farZ],[endX(backZ),backZ],[rampX,backZ]],soil,
    {h:.359,spacing:.908,ivy:true,avoid:[[-29.86,15.17]]})
}
