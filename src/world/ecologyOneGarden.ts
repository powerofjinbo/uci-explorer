import {plan,metric,ecologyOneGrid} from './surveySites'
import type {BankPlant} from './flowerBanks'
import {terraceBeds,treeWells} from './ecologyOneSite'
import type {Tree} from './campus'

export function oneTrees(trees:Tree[]){
  for(const t of trees){
    if(t[0]<300||t[0]>342||t[1]< -51||t[1]>13)continue
    const [u,v]=metric(ecologyOneGrid,t[0],t[1])
    const p=treeWells.find(q=>Math.abs(q.x-u)<.072&&Math.abs(q.z-v)<.072)
    if(p)[t[0],t[1]]=plan(ecologyOneGrid,p.u,p.v)
  }
}

export function oneGarden(list:BankPlant[],rng:()=>number){
  function shrub(u:number,v:number,y:number,r:number,h:number,flower=0){
    const [x,z]=plan(ecologyOneGrid,u,v)
    list.push({x,z,w:r,d:r*(.827+.261*rng()),base:y,top:h,yaw:rng()*6.283,
      low:true,flower,light:.647+.317*rng(),hedge:!flower})
  }
  for(const p of terraceBeds){
    for(let z=p.v+.692;z<p.d-.346;z+=1.436)
      shrub(p.x,z,p.soil,.803+rng()*.267,.357+rng()*.224,.092)
    for(let x=p.b+.685;x<p.e-.224;x+=1.394)
      shrub(x,(p.c+p.d)*.5,p.soil,.732+rng()*.262,.385+rng()*.237,.078)
    shrub(p.e-.828,p.back-.616,p.soil,.792,.417,.082)
  }
  for(let i=0;i<41;i++){
    const z=38.843+.5132*i
    shrub(-14.736+(rng()-.5)*.22,z,8.652,1.097,.864+rng()*.146)
  }
  for(let i=0;i<11;i++){
    const x=-27.541+i*.686
    shrub(x,42.55+.366*rng(),9.542,1.36,.438+rng()*.297,.347)
  }
  for(let i=0;i<41;i++){
    const u=-27.931+rng()*7.547,v=43.262+rng()*4.457
    shrub(u,v,9.495,.722+.746*rng(),.228+rng()*.544,i%3?.172:0)
  }
  for(let u=6.419;u<24.5;u+=.847){
    const y=8.671+.061*(u-3.41)
    shrub(u,64.984+.733*rng(),y-.058,.915+.553*rng(),.403+.343*rng(),.093)
  }
}
