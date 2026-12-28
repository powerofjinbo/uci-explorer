import type {BankPlant} from './flowerBanks'
import {engineeringGatewayGrid as gateway,engineeringAnnexGrid as annex,type XY} from './surveySites'
import {engineeringGatewayBeds,gatewayGrades} from './engineeringGatewaySite'
import {beds,field} from './engineeringAnnexSite'
import {bank} from './engineeringGatewayForecourt'
import {fillBed} from './gardenBeds'
import {clippedHedge} from './scienceGardens'

const palmStems:XY[]=[[-73.58,46.28],[-73.27,50.27],[-73.64,54.7]]
const soil=(u:number,v:number)=>gatewayGrades.level(u,v)

// The palms stand in turf at the north end. South of the bridge the
// same row continues in a narrower, mulched bed below the glass rail.
export function engineeringCourtGarden(plant:BankPlant[],rand:()=>number){
  for(const {name,ring} of engineeringGatewayBeds){
    if(name==='palm court'||name==='annex lawn')continue
    if(name==='south palms'){
      fillBed(plant,rand,gateway,ring,soil,{h:.235,spacing:1.176,skip:.51,light:.824,
        avoid:palmStems,ivy:true})
      continue
    }
    const slope=name==='west slope'
    fillBed(plant,rand,gateway,ring,soil,{h:slope?.355:.245,spacing:slope?1.242:1.108,
      skip:slope?.167:.09,light:slope?.656:.727,ivy:true})
  }
  // Follow the three returns of the stepped wall, leaving the exposed
  // coping and the passage behind the planting free.
  for(let i=0;i<6;i+=2){
    const [a,u]=bank[i],[b]=bank[i+1]
    clippedHedge(plant,rand,gateway,soil,{line:[[u-.498,a+.11],[u-.498,b-.11]],width:.833,h:.55})
  }

  // HORIBA service fence. The ground drops toward the loading court.
  const edge:XY[]=[[-43.348,74.07],[-17.571,74.07],[-17.571,76.298],[-43.348,76.298]]
  const strip:BankPlant[]=[]
  fillBed(strip,rand,gateway,edge,soil,{h:.668,spacing:1.04,light:.766,skip:.094})
  for(const shrub of strip)plant.push({...shrub,flower:rand()>.64?.33:0})

  const grade=(u:number,v:number)=>field.level(u,v)
  fillBed(plant,rand,annex,beds.annexBank,grade,{h:.319,spacing:1.091,light:.721,
    ivy:true,avoid:[[-3.5,-13.5],[-10.6,-13.4]]})
  fillBed(plant,rand,annex,beds.alley,grade,{h:.42,spacing:1.129,skip:.233,
    light:.682,ivy:true,avoid:[[15.3,-.4],[15.4,-8]]})
}
