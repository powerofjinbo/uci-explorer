import type {BankPlant} from './flowerBanks'
import {random} from './campus'
import {type XY} from './surveySites'
import {fillBed} from './gardenBeds'
import {clippedHedge} from './scienceGardens'
import {east,line,mallBowls,mallGrid,mallWells,offset,polarPoint,star,starPlan,type Station} from './humanitiesMallPlan'
import {mallGrade} from './humanitiesMallSite'
import {rampBanks} from './humanitiesMallRamp'
import {ringRail} from './humanitiesMallRing'
import {groveCentre} from './humanitiesMallGrovePlan'
import {gatewayBeds,lowerRing,westSeam} from './humanitiesMallGateway'
import {bankPath,frontBed} from './humanitiesMallApproach'
import {laneRight,planterLine,planterLip,southRing,walkwayLeft} from './humanitiesMallSouth'

// Trees are registered separately so each trunk only has one owner.
export function humanitiesMallPlants(plant:BankPlant[],rand=random(6100611)){
  const ground=(u:number,v:number)=>mallGrade.level(u,v)
  const bed=(p:XY[],h:number,spacing:number,ivy=false)=>
    fillBed(plant,rand,mallGrid,p,ground,{h,spacing,ivy,light:.71})
  const hedge=(p:XY[],w:number,h:number,base=ground)=>
    clippedHedge(plant,rand,mallGrid,base,{line:p,width:w,h})
  for(const {u,v,inner,soil,outer} of [...mallWells,...mallBowls,...gatewayBeds]){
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
  bed([east(21.436,26.39),east(34.01,26.397),east(34.01,30.376),east(21.439,30.376)],.319,.829,true)
  hedge([east(22.23,29.732),east(33.492,29.731)],1.296,.966)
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

  // The five long-wall crowns are separate trees. At the curved end
  // the low return and both photographs show shrubs beneath the windows.
  bed([...planterLine,...planterLip.slice().reverse()].map(xy),.491,.956)
  bed([[-36.23,70.603],[-32.203,70.772],[-32.241,73.219],[-36.21,73.998]],.922,.876)
  bed([...lowerRing,...frontBed.slice().reverse().map(xy)],.384,.803)
  bed([[-10.928,16.221],[-9.795,16.221],[-9.795,42.818],[-10.933,42.818]],.33,.671)
  hedge([[-9.206,-14.039],[-9.206,-7.712],[-9.206,-1.39],[-9.206,5.83],[-9.206,10.357]],2.227,2.982,()=>-1.128)
  bed([...southRing.slice(4),...bankPath.slice(1),...westSeam.slice(3,10)].map(xy),.216,1.386,true)
  bed([...laneRight,...walkwayLeft.slice(2,-1).reverse()].map(xy),.412,.905,true)
  bed([[-71.624,59.038],[-70.972,66.659],[-72.809,64.27],[-74.994,60.32]],.455,.81)
  bed([[-74.387,49.241],[-67.701,48.115],[-70.047,51.374],[-73.898,55.216],[-77.159,54.842]],.462,1.082)
  bed([[-27.876,-11.57],[-25.546,-10.45],[-23.535,-4.46],[-27.841,-4.216]],.272,.818,true)
  bed([[-11.134,-12.891],[-10.829,-4.496],[-15.973,-4.45],[-17.713,-10.122]],.233,.923,true)

  // The low crescent is broken at each end for access from the arcade.
  const edge=(a:number,b:number,r:number)=>line(a,b,8).map(t=>polarPoint(groveCentre,r,t))
  bed([...edge(61,159,5.187),...edge(159,61,6.689)],.534,.795)
  bed([...edge(-66,-22,3.595),...edge(-22,-66,5.063)],.477,.725)
  bed([[-90.116,72.616],[-87.576,70.952],[-86.144,71.871],[-89.409,74.056]],.877,.832)
  bed([[-85.991,73.866],[-82.923,71.75],[-82.178,72.737],[-85.079,74.596]],.571,.619)
  bed([[-94.193,50.712],[-86.385,49.073],[-87.63,55.828],[-91.73,53.096]],.527,1.134)
  bed([[-98.132,45.862],[-95.077,45.834],[-94.471,50.148],[-97.802,48.769]],.373,.88,true)
}
