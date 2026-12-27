import {isebGrid,plan} from './surveySites'
import {byCroulPads,walkAxis,porchEdge,southGrade,westGrade} from './isebSite'
import type {BankPlant} from './flowerBanks'

// Drought-tolerant planting on the two sides of the tiled mall,
// between the laboratory stairs and in the orchard outside the link.
export function isebBeds(plants:BankPlant[],random:()=>number){
  function patch(u:number,v:number,w:number,d:number,h:number,base?:number){
    const [x,z]=plan(isebGrid,u,v)
    const yaw=isebGrid.angle+(random()-.5)*.85,light=.638+.547*random()
    if(byCroulPads(u,v))return
    plants.push({x,z,base,w,d,top:h,low:true,hedge:true,relative:true,flower:0,
      yaw,light})
  }
  for(let i=0;i<16;i++){
    const u=-37.256+i*1.512
    patch(u,-21.421,1.989,1.657,.577+random()*.433,14.501)
    if(i%3!==2)patch(u+.216,-19.961,1.809,1.47,.469+random()*.438,14.505)
  }
  for(let i=0;i<4;i++){
    const x=-45.566+i*1.145
    for(let k=0;k<2;k++)patch(x,-17.278+k*1.525,1.577,1.657,.48+.335*random(),westGrade(x)-.017)
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    patch(-48.871+i*2.395,15.866+j*1.448,2.676,2.314,.532+.33*random())
  }
  for(let j=0;j<31;j++){
    const v=-38.795+j*1.917
    if(v> -15.567&&v< -9.32)continue
    for(const sign of [-1,1]){
      if(sign<0&&v>2.71&&v<7.36)continue
      const u=walkAxis(v)+sign*(5.288+random()*.453)
      patch(u,v,2.697,2.331,.478+random()*.459)
      if(v< -16||sign===1||v>=-7&&v<21)patch(u+sign*1.953,v+.581,2.638,2.417,.416+random()*.616)
    }
  }
  for(let j=0;j<16;j++){
    const v=-8.717+j*1.901
    if(v<2.651||v>7.522)patch(-75.049,v,2.661,2.513,.479+.359*random())
    for(let k=0;k<2;k++) {
      const u=-57.723+k*2.301
      if(u<porchEdge(v)-2.799)patch(u,v,2.72,2.51,.436+.522*random())
    }
  }
  for(let i=0;i<17;i++){
    const v=-8.521+i*1.749
    patch(porchEdge(v)-3.417,v,2.549,2.623,.459+.25*random())
    if(v>14.863)patch(porchEdge(v)+1.296,v,2.331,2.266,.599+random()*.299)
  }
  for(let j=0;j<53;j++){
    const x=-40.184+1.484*j
    if(x>4.426&&x<11.754)continue
    patch(x,20.934,1.861,1.414,.359+random()*.291,southGrade(x)-.011)
  }
  for(let j=0;j<10;j++){
    patch(32.693,-34.22+j*1.428,2.264,1.934,.429+.364*random())
  }
}
