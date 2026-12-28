import type {Tree} from './campus'
import type {BankPlant} from './flowerBanks'
import {mstbGrid,plan,type XY} from './surveySites'
import {mstbBeds,approachBeds,mstbField} from './mstbSite'
import {clippedHedge} from './scienceGardens'
import {bedSpots,fillBed} from './gardenBeds'
import {setTrunk} from './trunkSurvey'

const soil=(u:number,v:number)=>mstbField.level(u,v)
const sapling:XY=[8.75,-30.91]
const westStem:XY=[-45.24,-5.36]
export function mstbTrees(trees:Tree[]){
  // Low hits are in the southern half of the opening. Keep the crown
  // centred over the older survey so it still shades the west tables.
  const t=trees.find(t=>t[0]===-201.92&&t[1]===425.62)
  if(t)setTrunk(t,...plan(mstbGrid,...westStem))
}

export function mstbGarden(plant:BankPlant[],rand:()=>number){
  const band=(line:XY[],width:number,h:number)=>
    clippedHedge(plant,rand,mstbGrid,soil,{line,width,h})
  for(const side of [-1,1]){
    band([[3.73*side,-22.423],[21.76*side,-22.423]],.886,.609)
    band([[21.76*side,-22.423],[40.11*side,-22.423]],.917,.698)
  }
  // The longer return borders the walls, the shorter one wraps the
  // planted strip around a trunk at the edge of the outdoor tables.
  band([[-41.27,-18.24],[-41.27,-3.67]],1.05,.875)
  band([[-46.19,-3.72],[-46.19,-11.146],[-44.352,-11.146]],.853,.525)
  for(const [i,path] of mstbBeds.entries()){
    const south=i===2,front=i<2,west=i>4
    fillBed(plant,rand,mstbGrid,path,(u,v)=>{
      if(front&&v< -21.702||south&&v<19.204||i===5&&Math.abs(u+41.27)<.734)return
      return soil(u,v)
    },{h:south?.321:west?.341:front?.262:.438,spacing:1.134,
      skip:south?.39:.115,light:.858,ivy:true,avoid:[westStem,[-45.98,-16.86],[-45.86,-21.23]]})
  }
  for(const path of approachBeds)fillBed(plant,rand,mstbGrid,path,soil,
    {h:.487,spacing:1.432,skip:.735,light:.792,avoid:[sapling]})
}

// Taller blades towards the middle of each of the four triangular beds,
// with a lower fringe beside the curb cuts and pedestrian ramp.
export function* mstbGrasses(rand:()=>number){
  for(const [i,path] of approachBeds.entries()){
    for(const {u,v,gap,base} of bedSpots(rand,path,soil,.777,.077,[sapling])){
      const size=(.476+.177*rand()+.065*(i%2))*Math.min(1,.598+.63*gap)
      yield {grid:mstbGrid,u,v,size,base:base-.019,width:(gap+.073)/.808}
    }
  }
}
