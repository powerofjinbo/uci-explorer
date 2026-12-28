import type {Tree} from './campus'
import type {BankPlant} from './flowerBanks'
import {bioThreeEastGrid as grid,plan,type XY} from './surveySites'
import {bandN,bandS,hallField,southBeds,median} from './bioThreeSite'
import {setTrunk} from './trunkSurvey'
import {fillBed} from './gardenBeds'
import {clippedHedge} from './scienceGardens'

// Crown frame and three packed words fitted with scripts/crowns.py.
// Each tree retains the surveyed stem and height. The profile stores
// the canopy offset, base, foliage tint and eight directional radii.
export function biologyTrees(trees:Tree[]){
  for(let j=trees.length-1;j>=0;j--){
    const t=trees[j],[x,z]=t
    if(x< -276||x> -236||z<18||z>89)continue
    // The tall peak next to the east doors coincides with a return of
    // the laboratory eave. Both aerials show pavement at the rail.
    if(x===-264.2&&z===37.38){
      trees.splice(j,1)
      continue
    }
    // Several crowns straddled the path. Their lower returns are in
    // the narrow strip inside the clipped hedge, 3–5 m above the soil.
    if(x===-260.6&&z===67)
      t.splice(0,t.length,...plan(grid,50.678,4.742),4.29,'oak',3.6901,2.8828,2.1717,1,12,0x506b3e90,0x5f186061,0x45193b71)
    if(x===-258.36&&z===75.59)
      t.splice(0,t.length,...plan(grid,53.136,12.804),3.81,'bloom',2.8672,2.4499,2.4394,22,10,0x617b5a89,0x545e5462,0x5f4d5a66)
    if(x===-262&&z===83)
      t.splice(0,t.length,...plan(grid,50.748,20.951),4.331,'oak',4.3412,3.6143,1.6674,1,13,0xa8841459,0x7b685966,0x456b5e46)
    if(x===-265.17&&z===18.42)setTrunk(t,...plan(grid,46.916,-44.211))
    if(x===-249.08&&z===63.67)setTrunk(t,...plan(grid,median(1.31)+3.36,1.31))
  }
}
export function biologyGarden(list:BankPlant[],rand:()=>number){
  const y=(u:number,v:number)=>hallField.level(u,v)
  const hedge=(line:XY[],width:number,h:number)=>
    clippedHedge(list,rand,grid,y,{line,width,h})
  // A thin bank below the north rail runs uphill to meet the trellis.
  fillBed(list,rand,grid,bandN,y,{spacing:.832,h:.279,ivy:true,light:.781})
  hedge([[50.443,-22.935],[50.443,-16.9],[50.723,-7.03]],1.142,.444)
  hedge([[49.266,-16.308],[49.182,-7.05]],1.188,.475)
  // The southern bank covers the view of the plinth up to about y=8.30.
  // An access path separates the hedge from the recessed door at 519.
  fillBed(list,rand,grid,bandS,y,{h:.31,spacing:.871,skip:.096,ivy:true})
  for(const u of [48.647,49.779,50.934])
    hedge([[u,2.212],[u,17.486]],1.237,.821)
  fillBed(list,rand,grid,southBeds[0],y,{h:.31,spacing:.938,skip:.122,ivy:true,avoid:[[50.748,20.951]]})
  hedge([[42.242,19.986],[42.242,22.974],[50.821,22.974]],1.119,.67)
  for(const n of [0,1]){
    const u=median(-34)+n*6.768
    const x=median(-32.98)+(n?6.27:.51)
    hedge([[u+(n?-.272:.272),-34.352],[x,-32.981]],.808,.612)
  }
}
