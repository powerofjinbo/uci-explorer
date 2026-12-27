import {ecoBeds,gallery} from './ecologyWalk'
import type {BankPlant} from './flowerBanks'
import type {Tree} from './campus'
import {ecologyGrid,metric,plan} from './surveySites'

// In the low court, both terraces and the open north stair can look
// like crowns in nadir imagery. Repartition the canopy by elevation.
// Coordinates are the post-registration centres, in the vault frame.
type Plant=[u:number,v:number,x:number,z:number,height:number,width:number,depth:number,
  habit:number,diameter:number,firstLeaf:number,angle:number]
const slots:Plant[]=[
  // A young street tree projects above the silver grasses, in front of
  // a much higher canopy across the path. Retain two distinct profiles.
  [-43.92,-2.66,-41.034,-3.724,6.343,3.346,2.743,12,11,.359,1.482],
  [-46.13,-8.14,-44.546,-6.721,8.516,3.844,3.187,9,17,.27,1.167],
  [7.36,-10.34,-48.538,-2.781,10.792,11.331,9.267,0,36,.508,1.327],
  [-27.77,11.19,-26.819,11.475,7.601,3.337,2.878,1,15,.421,.775],
  // Lower crowns stop short of the soffit of the single link to B.
  [11.95,-19.52,14.987,-18.641,7.525,5.478,4.362,1,22,.397,.962],
  [11.93,-15.72,15.217,-15.208,7.661,4.363,4.019,1,23,.332,.255],
  [16.75,-15.79,18.01,-15.365,8.783,5.728,4.314,1,22,.402,-.141],
  [16.54,-19.62,19.264,-18.947,8.652,4.581,4.175,1,24,.463,-.32],
  [22.18,-14.95,22.937,-18.456,7.967,4.908,4.157,1,26,.411,1.451],
  // The easternmost canopy is on the bank along the south return.
  [50.57,5.73,47.394,9.576,6.631,5.283,3.713,0,25,.388,-.093],
  [50.67,-2.33,45.286,-8.919,3.594,2.642,1.539,1,11,.234,-.285],
  [49.49,11.02,49.082,11.73,6.143,6.515,4.562,0,21,.357,.144],
]
export function ecologyTrees(trees:Tree[]){
  for(const t of trees){
    if(t[0]<283||t[0]>401||t[1]< -106||t[1]> -42)continue
    const [u,v]=metric(ecologyGrid,t[0],t[1])
    const match=slots.find(([a,b])=>Math.abs(a-u)<.08&&Math.abs(b-v)<.08)
    if(!match)continue
    const [,,x,z,h,w,d,habit,dbh,start,theta]=match
    const profile=(136<<24 | Math.round(255*start)<<16 | 128<<8 | 128)>>>0
    t.splice(0,t.length,...plan(ecologyGrid,x,z),h,habit===9?'pine':'oak',w,d,
      ecologyGrid.angle+theta,habit,dbh,profile,undefined,undefined)
  }
}

export function ecologyBanks(list:BankPlant[],rng:()=>number){
  function plant(u:number,v:number,base:number,h:number,r:number){
    const [x,z]=plan(ecologyGrid,u,v)
    list.push({x,z,w:r,d:r*(.821+.301*rng()),top:h,yaw:rng()*6.283,
      low:true,hedge:true,flower:0,light:.544+.386*rng(),base})
  }
  for(const [k,p] of ecoBeds.entries()){
    const countX=Math.max(1,Math.floor((2*p.w-.44)/.631))
    const countZ=Math.max(1,Math.floor((2*p.d-.44)/.576))
    for(let j=0;j<countZ;j++)for(let i=0;i<countX;i++){
      const x=p.x+(2*(i+.5)/countX-1)*(p.w-.185)
      const z=p.z+(2*(j+.5)/countZ-1)*(p.d-.186)
      const h=k===2?.598:k<2?.732:k===6?.481:.261
      plant(x+.11*(rng()-.5),z+.12*(rng()-.5),p.soil,h+.154*rng(),.765+.271*rng())
    }
  }
  for(let x=5.982;x<15.61;x+=.497){
    plant(x,13.376+.23*rng(),8.774,.343+.174*rng(),.826+.313*rng())
  }
  for(let x=19.311;x<49.189;x+=.522){
    const h=gallery(x,14.61)+.243+Math.min(1.154,(x-19)*.036)
    plant(x,14.735+.084*rng(),h-.27,.35+.431*rng(),.711+.426*rng())
  }
}
