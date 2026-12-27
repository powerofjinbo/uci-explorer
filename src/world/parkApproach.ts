// Parameterised from the centre of the low-intensity road returns in
// 3DEP, with a separate vertical fit on each side of the plaza.
export const plazaLip=[[153.72,-15.239],[150.315,-15.239],[150.315,15.239],[153.71,15.239]] as const
export const approaches=[
  {sign:1,u:135.052,v:14.819,r:21.766,width:4.32,
    levels:[1.757,1.489,1.199,.903,.67,.55,.474,.408,.351,.32]},
  {sign:-1,u:135.706,v:14.807,r:21.53,width:4.264,
    levels:[1.751,1.512,1.223,.886,.636,.325,-.056,-.559,-.995,-1.243]},
]
export type Approach=typeof approaches[number]
export function edgeSite(b:Approach,k:number,offset=0):[number,number] {
  const angle=k*Math.PI*.5
  return [b.u+(b.r+offset)*Math.cos(angle),b.sign*(b.v+(b.r+offset)*Math.sin(angle))]
}
export function edgeGrade(b:Approach,k:number){
  const q=Math.max(0,Math.min(9,k<.111?Math.max(0,k-.017)*10.615:k*9))
  const a=Math.min(8,Math.floor(q))
  return b.levels[a]+(b.levels[a+1]-b.levels[a])*(q-a)
}

// Blend into adjacent mulch. Keep surveyed crossfall small on asphalt.
// The inner loop runs across the feet of both curved paths.
export const ringOffset=(v:number)=>140.62-.00357*(v+.92)**2
export function smoothApproach(u:number,v:number,raw:number) {
  const z=Math.abs(v)
  const b=approaches[v>=0?0:1]
  if(u<132||u>164||z>43)return raw
  const x=u-b.u,y=z-b.v
  const angle=Math.atan2(y,x)
  const at=angle*2/Math.PI
  let h=raw
  if(at>=-.075&&at<1.077&&x>-.6){
    const dr=Math.hypot(x,y)-b.r
    const w=Math.min(1,Math.max(0,(b.width*.5+1.817-Math.abs(dr))/1.757))
    const grade=edgeGrade(b,at)+.014*dr
    h+=w*(grade-h)
  }
  const ringU=ringOffset(v)
  const offset=u-ringU
  const road=Math.min(1,Math.max(0,(4.28-Math.abs(offset))/1.629))
  const near=Math.min(1,Math.max(0,(43-z)/5))
  const rise=v>0?.017*v-.000141*v*v:.0162*v-.000415*v*v
  const surface=-.067+rise+.007*offset
  return h+(surface-h)*road*near
}

