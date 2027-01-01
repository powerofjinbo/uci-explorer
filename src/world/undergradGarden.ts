import type {BankPlant} from './flowerBanks'
import {antGrid,plan,undergradGrid,type Axis} from './surveySites'

// The hedge along the low wing is a narrow strip of returns from 13.4
// to 13.7 m. The much higher returns above the same eaves are tree crowns.
export function educationPlanting(list:BankPlant[],rand:()=>number){
  function bush(g:Axis,u:number,v:number,base:number,h:number,w:number,d:number){
    const [x,z]=plan(g,u,v)
    list.push({x,z,base,top:h,w,d,yaw:g.angle+.222*(rand()-.5),low:true,flower:0,
      light:.681+.27*rand(),hedge:true})
  }
  for(let i=0;i<20;i++){
    const u=1.721+i*.792
    bush(undergradGrid,u,-3.428+.09*rand(),12.551+.013*u,.902+.176*rand(),.722+.173*rand(),.539+.134*rand())
  }
  // Taller clipped planting at the closed end of the covered walk,
  // leaving the entire door, two post bays and both flights unobstructed.
  for(const [x,z,h,w,d] of [[-5.45,4.176,3.614,1.016,1.094],[-4.586,5.151,3.697,.991,1.031],
    [-4.659,6.391,3.521,1.112,1.184],[-4.432,7.331,3.167,1.028,.958],[-5.821,6.543,2.876,1.09,1.13],
    [5.235,2.882,1.887,.821,.91],[6.114,3.147,.817,.814,.694],[10.758,2.81,1.165,.929,.759]]){
    bush(antGrid,x,z,12.019,h,w,d)
  }
  for(const x of [5.371,6.184])bush(antGrid,x,7.633,12.221,1.117,.746,.579)
}
