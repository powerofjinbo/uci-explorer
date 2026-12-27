import type {BankPlant} from './flowerBanks'
import {hedgeGrade,bedLevel,behaviorLevel,curbX} from './behaviorSite'
import {towerT} from './behaviorPlan'
import type {Tree} from './campus'
import {behaviorGrid,metric,plan} from './surveySites'

// Recover crowns next to the mechanical wings and narrow street trees
// omitted where the building and canopy returns overlap. The five tall
// false positives are the triangular stair, two eaves and the east stair.
const crowns=[
  [-3.18,19.38,-5.447,-15.742,6.084,5.19,4.355,1,22],
  [2.52,15.20,3.553,-15.783,8.705,5.671,4.919,1,23],
  [-4.51,-12.80,-24.675,16.896,10.719,5.825,4.774,0,26],
  [-45.03,-5.88,-51.592,2.396,7.657,4.303,4.186,1,22],
  [47.91,-10.20,45.636,-16.19,5.862,4.516,4.145,1,19],
  [-50.87,-3.98,-50.878,-6.572,8.057,5.257,4.43,1,27],
  [-52.94,4.93,-52.578,7.277,7.536,4.792,4.899,1,23],
  [14.11,-15.26,12.794,-15.981,8.563,5.934,4.886,1,24],
  [20.86,-15.45,21.237,-16.098,7.45,5.499,4.797,1,24],
  [25.09,15.24,24.317,15.754,5.871,5.855,5.558,1,19],
  [30.26,16.52,30.012,16.532,5.533,6.257,5.127,1,18],
  [36.19,16.61,35.765,16.553,4.56,4.77,3.759,1,14],
  [40.69,17.47,40.474,16.876,4.778,5.558,4.131,1,18],
]
export function behaviorTrees(trees:Tree[]){
  for(const t of trees){
    if(t[0]<275||t[0]>405||t[1]< -210||t[1]> -109)continue
    const [u,v]=metric(behaviorGrid,t[0],t[1])
    const item=crowns.find(([x,z])=>Math.abs(u-x)<.071&&Math.abs(v-z)<.071)
    if(!item)continue
    const [,,x,z,h,w,d,habit,trunk]=item
    const start=z>14&&x>0?.517:.38
    const p=(128<<24 | Math.round(255*start)<<16 | 128<<8 | 128)>>>0
    t.splice(0,t.length,...plan(behaviorGrid,x,z),h,'oak',w,d,
      behaviorGrid.angle+.154,habit,trunk,p,undefined,undefined)
  }
}
export function behaviorPlanting(bank:BankPlant[],rng:()=>number){
  function hedging(u:number,v:number,y:number,r:number,h:number,bloom=0){
    const [x,z]=plan(behaviorGrid,u,v)
    bank.push({x,z,w:r,d:r*(.884+.273*rng()),base:y,top:h,yaw:rng()*6.28,
      low:true,flower:bloom,light:.542+.361*rng(),hedge:!bloom})
  }
  for(let u=-22.245;u<51.663;u+=.51){
    if(u>38.661&&u<40.497)continue
    hedging(u,-19.948+(rng()-.5)*.169,hedgeGrade(u),1.324+.331*rng(),.713+.118*rng())
  }
  for(let u=-5.7;u<44.21;u+=.554)for(const v of [-16.298,-15.609,-14.991]){
    const z=v+.165*rng()
    const h=u<23?.427+.228*rng():.499+.202*rng()+.134*Math.max(0,(u-33)/11)
    hedging(u,z,bedLevel(u,z)-.051,1.028+.417*rng(),h,rng()>.852?.104:0)
  }
  for(let v=-11.967;v<12.831;v+=.469){
    const inner=v< -5.966?48.681:v< -1.164?49.32+(v+5.966)*.382
      :v<3.921?51.127+(v+1.164)*.167:v<8.72?52.156:52.156+(v-8.72)*.142
    const edge=curbX(v)-.812
    for(let u=inner+.143*rng();u<edge;u+=.485+.286*rng()){
      const z=v+.167*rng()
      const y=behaviorLevel(u,z)
      if(y===undefined)continue
      const drift=Math.sin(v*1.27+u*.713)
      const h=.296+.267*rng()+.178*(drift+.593)
      if((u<52.411&&v< -5.9)||drift>-.48||u>edge-.61)
        hedging(u,z,y-.087,.89+rng()*.524,h,drift>.391&&v<5?.156:0)
    }
  }
  for(let j=0;j<3;j++){
    for(let u=3.899;u<7.999;u+=.437){
      const v=-.269+j*.372+.067*rng(),c=Math.cos(towerT),s=Math.sin(towerT)
      hedging(-5.72+c*u-s*v,21.81+s*u+c*v,6.358,.634+.163*rng(),.321+.258*rng(),.143)
    }
  }
}
