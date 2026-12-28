import {random} from './campus'
import type {BankPlant} from './flowerBanks'
import {fillBed} from './gardenBeds'
import {clippedHedge} from './scienceGardens'
import {artStudioGrid as grid} from './surveySites'
import {rect} from './trevorCourtPlan'
import {aprons,laneBed,laneGrade} from './artsServiceGrade'

export function artsServiceGarden(plant:BankPlant[]){
  const rand=random(727728)
  const soil=(x:number,z:number)=>laneGrade.level(x,z)!
  const hedge=(x:number,z:number,x1:number,z1:number,width:number,h:number)=>
    clippedHedge(plant,rand,grid,soil,{line:[[x,z],[x1,z1]],width,h})
  fillBed(plant,rand,grid,laneBed,soil,{h:.28,spacing:.631,light:1.308,avoid:[[-52.34,-55.18]]})
  // The north row changes height by almost two metres across the wall.
  // The upper hedge stops at the accessible route by the studio doors.
  for(const [l,r] of [[-54.74,-34.01],[-32.05,-16.68],[-12.52,16.15]]){
    hedge(l,-76.64,r,-76.64,1.12,l< -16?.658:.922)
  }
  fillBed(plant,rand,grid,rect(-53,-80.68,20.86,-78.26),soil,{h:.53,spacing:1.211,skip:.24,light:.76,ivy:true})
  for(const [x,z,u,v] of aprons){
    if(z> -57){
      hedge(x+.24,(v+z)/2,u-.27,(v+z)/2,(v-z)*.79,.83)
    }else{
      fillBed(plant,rand,grid,rect(x+.11,z+.07,u-.09,v-.1),soil,
        {h:x>41?.416:.291,spacing:.946,skip:x>41?.078:.35,light:.864})
    }
  }
  fillBed(plant,rand,grid,rect(24.21,-76.93,47.25,-74.74),soil,{h:.334,spacing:1.052,skip:.33,light:1.04})
  fillBed(plant,rand,grid,rect(19.84,-74.32,21.25,-60.92),soil,{h:.289,spacing:.76,ivy:true})
}
