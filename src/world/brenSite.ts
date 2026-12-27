import { metric,brenGrid } from './surveySites'

export const brenSteps=[-11.668,-9.921,10.799,11.521,5,2.373] as const
export const entryAxis=8.282
export const inBren=(x:number,z:number)=>x>41&&x<119&&z>245&&z<322

export function laneY(v:number){
  if(v< -29.054)return 10.607+(v+35.059)*.0284
  if(v<brenSteps[0])return 10.785+.00081*(v+29.054)
  if(v<brenSteps[1]){
    const [a,b,y,h,n]=brenSteps
    return y+(h-y)*Math.ceil(n*(v-a)/(b-a))/n
  }
  return 11.521
}

export function brenDeck(u:number,v:number) {
  if(u>=2.723&&u<=10.67&&v>=-35.059&&v<=-4.725)return laneY(v)
  if(u>=10.67&&u<40.46&&v>=-4.84&&v<1.937)return 11.516-.0037*Math.min(19,u-10.67)
  if(u>10.67&&u<17.986&&v>=-9.921&&v< -4.84)return 11.513
  if(u>=-23.777&&u< -12.188&&v>=-33.664&&v< -29.038)return 10.471
  if(Math.hypot(u-22.367,v+16.571)<6.429)return 11.483
}
export function brenGround(x:number,z:number,y:number){
  const [u,v]=metric(brenGrid,x,z)
  if(u>4.812&&u<11.562&&v> -6.452&&v<1.185)y=Math.min(y,11.293)
  if(u>1.221&&u<6.268&&v> -29.318&&v< -24.372)y=Math.min(y,10.632)
  if(u>=1.631&&u<11.53&&v>=-35.68&&v< -4.098)y=Math.min(y,laneY(v-1.64)-.113)
  if(u>9.967&&u<41.163&&v>=-5.78&&v<2.131)y=Math.min(y,11.318)
  if(u>9.951&&u<18.691&&v>=-10.726&&v< -4.731)y=Math.min(y,11.383)
  if(Math.hypot(u-22.367,v+16.571)<7.09)y=Math.min(y,11.351)
  if(u> -24.536&&u< -11.451&&v>=-34.049&&v< -28.305)y=Math.min(y,10.387)
  return y
}

