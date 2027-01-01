import { engineeringGrid, metric } from './surveySites'

// Continuous pedestrian deck between ICS and the Engineering Tower. Its
// park edge stands above a second, lower walk. The DEM merges the two.
export const plinth=7.225
// The top rail spans 25.52–26.10 m in cross sections through the dock.
// Five small fabric canopies form a line on the public side of the rail.
export const deckEnd=26.089
export const towerTables=[-20.866,-11.155,.056,11.196,20.681]
export const tableLine=23.232
export const stairAxis=-36.42
export const terraces=[
  [-27.13,-9.054,9.98,10.019],
  [-27.13,9.054,9.98,10.019],
  [-44.52,-9.054,8.47,10.019],
  [-44.52,9.054,8.47,10.019],
]
export const quadSteps:[number,number,number,number,number,number][]=[
  [-28.617,-23.33,5.124,plinth,14,7.673],
  [23.33,27.409,plinth,8.667,10,8.021],
  [39.488,43.63,8.667,10.193,10,8.021],
]
export function inEngineering(x:number,z:number){
  return x>44&&x<208&&z>98&&z<242
}
// The covered entry is a diagonal cut through two lecture rooms.
export function hallGrade(u:number,v:number) {
  return 10.44+.0133*u-.0061*(v-56.6)
}
export const rackGrade=(u:number,v:number)=>10.411+.0226*u-.0063*(v-66.23)
export function inHallWalk(u:number,v:number){
  return u>=-15.515&&u<=15.1&&v>=43.811&&v<=60.217
}
export function quadTop(u:number,v:number){
  if(inHallWalk(u,v))return hallGrade(u,v)
  if(u>=-11.64&&u<=2.34&&v>=63.728&&v<=70.772)return rackGrade(u,v)
  if(u>=-106.79&&u<=deckEnd&&Math.abs(v)<=23.33){
    for(const [a,b,w,d] of terraces){
      const gap=Math.max(Math.abs(u-a)-w/2,Math.abs(v-b)-d/2)
      if(gap<.851)return plinth+(gap<.026?3:gap<.441?2:1)*.163
    }
    return plinth
  }
  if(Math.abs(u-stairAxis)<8.025){
    for(const [a,b,lo,hi,n,half] of quadSteps)if(Math.abs(u-stairAxis)<half&&v>=a&&v<=b)
      return lo+(hi-lo)*Math.min(n,Math.max(0,Math.ceil((v-a)*n/(b-a))))/n
    if(v>27.409&&v<39.488)return 8.667
    if(v>43.63&&v<46.023)return 10.193
    if(v>=-32.046&&v< -28.617&&Math.abs(u-stairAxis)<7.673)return 5.124
  }
}
export function quadGround(x:number,z:number,y:number){
  const [u,v]=metric(engineeringGrid,x,z)
  if(u>=-16.231&&u<=15.939&&v>=43.162&&v<=61.087)y=Math.min(y,hallGrade(u,v)-.148)
  if(u>=-12.44&&u<=3.031&&v>=63.041&&v<=71.428)y=Math.min(y,rackGrade(u,v)-.126)
  if(u< -110||u>29||v< -33||v>46.2)return y
  if(u> -108.02&&u<26.34&&Math.abs(v)<24.495){
    y=Math.min(y,plinth-.199)
    if(v< -12||u> -9||u< -96)y=Math.min(y,2.636)
  }
  if(Math.abs(u-stairAxis)<9.307){
    if(v>22.39&&v<45.872&&Math.abs(u-stairAxis)<8.24){
      const a=quadTop(stairAxis,v-.721)
      if(a!==undefined)y=Math.min(y,a-.171)
    }
    if(v< -21.439&&v> -32.44)y=Math.min(y,5.024)
  }
  return y
}
