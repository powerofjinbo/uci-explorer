import {calGrid,metric,plan} from './surveySites'
import type {Tree} from './campus'

export const courtX=28.239,courtZ=-22.57
export const firstStep=8.39,landing=9.711
export const archLow=14.623,archTop=15.166
export const spanStart=.628,spanEnd=2.661
export const boundary=(x:number)=>courtZ+Math.sqrt(Math.max(0,landing**2-(x-courtX)**2))
export const lowerWalk=(z:number)=>14.38+.0161*(Math.min(-14.179,z)+30.685)
export function atCalit(x:number,z:number) {
  return x>124&&x<185&&z>286&&z<332
}
export function courtDeck(u:number,v:number){
  if(u<16.449||u>40.13||v> -2.824||v< -32.275)return
  if(v< -30.685&&u>20.562&&u<36.891){
    return 13.917+Math.ceil(3*(v+32.275)/1.59)*(.463/3)
  }
  const dx=u-courtX,dz=v-courtZ
  if(dz>=0){
    const a=Math.atan2(dz,dx)
    if(a>spanStart&&a<spanEnd){
      const r=Math.hypot(dx,dz)
      if(r>=landing)return archTop
      if(r>=firstStep)return archLow+Math.ceil(3*(r-firstStep)/(landing-firstStep))*(archTop-archLow)/3
    }
    if(v>=boundary(u))return archTop
  }
  if(v>=-30.685&&u>=18.102&&u<39.074)return lowerWalk(v)
}

export function courtGround(x:number,z:number,y:number){
  const [u,v]=metric(calGrid,x,z)
  if(u<15.785||u>40.531||v> -2.127||v< -32.703)return y
  if(v< -29.798&&u>19.86&&u<37.792)return Math.min(y,13.802)
  if(v< -30.92)return y
  const upper=v>=boundary(u)+1.545||v> -11.451
  return Math.min(y,(upper?archTop:lowerWalk(v))-.169)
}

// July tree inventory: Lagerstroemia indica. The two rows coincide with
// small disconnected crown returns in the scan. Keep each slender stem
// on its own grating. Heights follow the returns in this court.
export const myrtles=[
  [32.914,-12.582,4.176,3.651,2.844,.61],
  [29.517,-18.07,5.949,4.615,3.885,2.382],
  [33.772,-19.439,5.757,4.48,3.813,-.48],
  [29.381,-21.541,6.047,4.894,3.923,1.734],
  [33.571,-23.307,4.91,3.722,3.126,.954],
  [29.289,-25.906,6.895,4.687,3.826,-2.411],
  [33.539,-27.331,5.941,4.25,3.983,-.083],
  [29.274,-29.459,5.296,3.646,3.487,1.644],
]
export function calitTrees(trees:Tree[]){
  // A group of returns at the portico is the steelwork and brick pier.
  // The tree census places the woody stems beyond the open row of piers.
  const bad=trees.findIndex(t=>{
    if(t[7]!==1)return false
    const [u,v]=metric(calGrid,t[0],t[1])
    return Math.abs(u-34.55)<.24&&Math.abs(v+4.89)<.24
  })
  if(bad>=0)trees.splice(bad,1)
  for(const [u,v,h,w,d,t] of myrtles){
    const [x,z]=plan(calGrid,u,v)
    if(trees.some(a=>Math.abs(a[0]-x)<.1&&Math.abs(a[1]-z)<.1))continue
    trees.push([x,z,h,'bloom',w,d,t,22,16,0x886c8180,0x779a8b70,0x87988389])
  }
}
