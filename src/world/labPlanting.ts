import type {BankPlant} from './flowerBanks'
import {plan,naturalOneGrid,bonneyGrid,quresheyGrid,type XY} from './surveySites'
import {frontCourt,bedsN1} from './naturalOneSite'
import {bonneyLevel,bonneyBeds} from './bonneySite'
import {entryBeds,entrance} from './herklotzSite'
import {clippedHedge} from './scienceGardens'
import {fillBed} from './gardenBeds'

export function labPlanting(plant:BankPlant[],rand:()=>number){
  const qr=(x:number,z:number)=>bonneyLevel(...plan(quresheyGrid,x,z))
  const lab=(x:number,z:number)=>bonneyLevel(...plan(bonneyGrid,x,z))
  for(const {name,path} of bonneyBeds){
    // Two trimmed banks stop short of the steel posts on either
    // side of the doors. Both are aligned with the oblique glass wall.
    if(name.endsWith('lobby hedge')){
      const [a,b]=name.startsWith('north')?[-2.09,.959]:[9.838,14.381]
      clippedHedge(plant,rand,quresheyGrid,qr,{
        line:[[a,10.472],[b,10.472]],width:1.015,h:.782})
      continue
    }
    const slope=name.endsWith('slope'),grove=name==='north grove'||name==='west windows'
    const border=name==='memory lane south'||name==='bench grove'||name==='memorial tree'
    fillBed(plant,rand,bonneyGrid,path,lab,{
      h:border?.605:slope?.513:grove?.273:.443,
      spacing:slope?.79:border?.897:1.086,ivy:grove||slope,
      skip:grove?.174:.037,light:grove?.885:.692,
    })
  }

  // Herklotz sign wall. The continuous planting stops at the double
  // doors. The centre strip and the lower lawn by the mall stay open.
  const soil=(u:number,v:number)=>entrance.level(u,v)
  const edge=(line:XY[],width:number,h:number)=>
    clippedHedge(plant,rand,bonneyGrid,soil,{line,width,h})
  edge([[7.161,30.714],[7.161,36.337]],1.694,.848)
  edge([[7.825,23.151],[7.825,25.875]],.833,.659)
  edge([[13.617,25.89],[20.965,25.89]],1.095,.776)
  edge([[17.56,32.039],[22.005,32.039],[24.221,32.511]],1.042,.775)
  for(const [i,path] of entryBeds.entries()){
    if(i===1)continue
    fillBed(plant,rand,bonneyGrid,path,soil,{h:i?.281:.223,spacing:.997,
      light:.782,ivy:true,skip:i?.143:.413,
      avoid:[[7.603,27.077],[6.706,23.583],[15.16,25.02],[23.24,24.75],[27.05,24.44]]})
  }
  // On the road side, a low band of shrubs continues beyond the
  // retaining cut onto the unpaved hillside. Follow the relief there.
  for(let i=0;i<17;i++){
    const v=-8.87+i*1.044
    const u=21.062+.587*Math.cos(.328*v)+.172*rand()
    for(let j=0;j<(i>5?3:2);j++){
      const q=u-j*1.146,d=v+.185*(rand()-.5)
      if(Math.hypot(q-19.627,d+3.811)<.575||Math.hypot(q-20.478,d-9.467)<1.17)continue
      const [x,z]=plan(quresheyGrid,q,d)
      plant.push({x,z,w:1.315+.282*rand(),d:1.315+.18*rand(),top:.517+.269*rand(),
        yaw:rand()*6.283,low:true,hedge:true,flower:0,light:.586+.194*rand()})
    }
  }
  const at=(u:number,v:number)=>frontCourt.level(u,v)
  const stems:XY[]=[[50.345,4.161],[51.921,1.742],[51.092,7.439],[38.732,16.594],[52.248,16.817]]
  for(const [name,path] of Object.entries(bedsN1)){
    const low=name==='right'
    fillBed(plant,rand,naturalOneGrid,path,at,{
      h:low?.343:name==='left'?.498:.219,ivy:low,light:low?.897:.778,
      skip:low?.103:.018,spacing:name==='island'?.783:.912,avoid:stems,
    })
  }
}
