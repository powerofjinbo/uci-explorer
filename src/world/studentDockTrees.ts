import type {Tree} from './campus'
import {plan,studentMainGrid as grid} from './surveySites'
import {bankY,vergeY} from './studentDockBeds'

// Original crown clusters on the two sides of the service court.
// The stem inventory distinguishes several trees per merged crown.
// Keep the first instance of each cluster at its original array index.
type Stem=[x:number,z:number,top:number,w:number,d:number,diameter:number,oldX?:number,oldZ?:number]
export const columnRow:Stem[]=[
  [-8.107,-41.087,3.976,3.767,3.998,37,-7.82,-41.38],
  [-8.122,-38.369,3.861,3.614,3.76,23],
  [-7.61,-32.361,3.152,3.439,3.78,23,-7.56,-32.85],
  [-7.526,-30.472,3.193,3.267,3.583,22,-7.48,-30.55],
  [-7.547,-28.533,3.235,3.424,3.629,25],
  [-7.184,-26.412,3.016,3.113,3.738,24],
  [-7.111,-24.578,3.066,2.994,3.71,21],
  [-7.062,-22.223,2.966,3.13,3.643,24,-6.33,-22.51],
  [-7.145,-19.785,3.225,3.183,3.736,15],
  [-7.181,-17.245,3.102,3.032,3.436,24,-6.56,-17.46],
  [-7.303,-15.327,2.513,2.44,2.591,14,-6.97,-14.82],
]
// The driveway tree sits on its own nose of soil, three metres
// behind the edge of the footpath. Low points run clear of the trunk
// picked by the original aerial segmentation.
export const entryFig:Stem=[6.898,-44.621,3.201,7.152,6.627,39,4.42,-45.05]
export const ficusRow:Stem[]=[
  [7.901,-36.163,1.744,3.292,4.626,37,7.84,-35.94],
  [10.258,-35.886,2.088,4.013,5.612,37],
  [12.577,-36.356,2.592,4.746,5.852,41,12.54,-36.32],
  [15.515,-36.326,3.136,5.161,6.063,38],
  [17.723,-35.792,3.222,5.137,5.865,39,17.70,-35.49],
  [20.493,-36.136,3.217,4.307,5.241,35],
  [22.254,-36.613,3.267,3.471,4.55,24,22.23,-36.62],
  [23.557,-36.823,3.305,3.264,4.12,21],
  [24.786,-36.247,3.641,4.112,4.74,36,24.78,-36.04],
  [25.821,-37.175,3.472,2.938,3.771,23,25.55,-38.20],
  [27.512,-37.007,3.133,3.16,4.278,24],
  [28.931,-36.998,3.26,3.855,4.429,36,28.71,-36.74],
  [30.56,-36.972,3.096,3.047,3.691,23],
  [31.532,-36.555,3.028,2.983,3.517,20],
  [31.989,-37.289,3.161,2.736,3.661,19],
  [33.198,-38.033,3.377,3.161,3.047,23,32.81,-37.67],
  [33.894,-37.213,3.483,3.443,2.472,35],
  [34.871,-37.79,3.903,2.955,2.228,24],
  [35.661,-37.396,3.945,3.14,2.251,22,35.31,-36.91],
]

export function dockTrees(trees:Tree[]){
  // Restrict matching to the two strips. Repeated application leaves
  // both the number of trees and the stable variation seeds unchanged.
  const candidates=trees.filter(([x,z])=>x>=53&&x<=110&&z>=-386&&z<=-340)
  const seek=(u:number,v:number)=>{
    const [a,b]=plan(grid,u,v)
    return candidates.find(([x,z])=>Math.abs(x-a)<.034&&Math.abs(z-b)<.034)
  }
  for(const shape of [columnRow,[...ficusRow,entryFig]]){
    const fig=shape!==columnRow
    for(const [i,[u,v,h,w,d,dbh,x,z]] of shape.entries()){
      const pos=plan(grid,u,v)
      const old=x!==undefined&&z!==undefined?seek(x,z):undefined
      const base=fig?bankY(u,v):vergeY(v)
      const variation=Math.round(9*Math.cos(i*2.737))
      const packet=((143+variation)<<24|(fig?99:52)<<16|(128+variation)<<8|(fig?134:167))>>>0
      const next:Tree=[...pos,h-base,fig?'oak':'pine',w,d,grid.angle+.006*variation,
        fig?10:15,dbh,packet,0x7779887d,0x82768b83]
      if(old)old.splice(0,old.length,...next)
      else if(!seek(u,v))trees.push(next)
    }
  }
}
