import {plazaTree} from './croulMall'
import type {Tree} from './campus'
import type {BankPlant} from './flowerBanks'
import {croulGrid,metric,plan} from './surveySites'
import {fountain,hallLevel,onPad,planter,terrace} from './croulSite'

// Three crowns lay on the roof edge: 10.8 to 11.2 m returns from the eaves,
// eleven metres above grade. Neither orthophoto shows a tree at those spots.
const eaveReturns=[[-23.23,21.7],[-7.98,22.38],[11.93,17.03]]
// The magnolia in the round planter, sized against the pier behind it.
const magnolia=[29.45,7.42]
// One of the evenly spaced young trees along the mall is absent from the
// survey. Laser returns and the orthophoto both show its crown.
const mallTree=[-4.25,33.62],mallTwin=[-13.38,34.05]

export function croulTrees(trees:Tree[]){
  let twin:Tree|undefined,present=false
  for(let i=trees.length-1;i>=0;i--){
    const t=trees[i]
    if(Math.abs(t[0]+172)>51||Math.abs(t[1]-242)>51)continue
    const [u,v]=metric(croulGrid,t[0],t[1])
    const at=([a,b]:number[],r=.11)=>Math.hypot(u-a,v-b)<r
    if(eaveReturns.some(p=>at(p)))trees.splice(i,1)
    else if(at(magnolia)){
      ;[t[0],t[1]]=plan(croulGrid,planter.u,planter.v)
      t[2]=6.6;t[4]=4.3;t[5]=4.1
    }else if(at(mallTwin))twin=t
    else if(at(mallTree,1.2))present=true
  }
  // The canopy occupies almost the full paving module on the Ring Road
  // crossing. Both city images show a single crown here. A cluster of
  // 728 elevated returns provides its axes, lean and directional radii.
  // The last three words use the profile packing in scripts/crowns.py.
  const [x,z]=plan(croulGrid,plazaTree.u,plazaTree.v)
  if(!trees.some(t=>Math.hypot(x-t[0],z-t[1])<3))
    trees.push([x,z,7.933,'oak',9.708,8.959,1.04,0,42,3110829176,2391248493,1986823564])
  if(!twin||present)return
  const tree=[...twin] as Tree
  ;[tree[0],tree[1]]=plan(croulGrid,mallTree[0],mallTree[1])
  tree[2]=3.6;tree[4]=3.4;tree[5]=3.1;tree[6]=.83
  trees.push(tree)
}

// Clipped shrubs in rows. Each area gives u, v, end u, end v, the row
// spacing, crown width, height, and brightness of the foliage.
type Row=[a:number,v:number,b:number,d:number,step:number,w:number,h:number,light:number]
const hedges:Row[]=[
  [-24.9,20.9,-22.6,33.1,.98,1.23,.72,.57],[-10.7,26.3,-6.3,28.4,.98,1.24,.68,.56],
  [-7.6,29,-4.6,35.2,.98,1.25,.7,.56],[7.7,26.4,11.3,28.4,.98,1.21,.66,.56],
  [11.2,29.3,16.3,35.3,1.01,1.28,.68,.55],[9.4,16.5,11.5,22.6,1.03,1.24,.71,.57],
  [-25.1,2.1,-23.8,10.7,.9,1.28,.77,.75],[-25.1,-16.9,-23.8,-6.6,.9,1.27,.74,.75],
  [-22.6,-16.9,2.2,-15.4,.92,1.23,.61,.69],
  [28.2,-10.8,31.2,-8,1.02,1.31,.56,.66],[30.4,-3.7,31.1,1.4,.94,1.24,.49,.71],
  [29.1,1.9,31.2,5,.79,1.07,.17,1.02],
]
const onTerrace=(u:number,v:number,r=.55)=>Math.hypot(u-terrace.u,v-terrace.v)<terrace.r+r

export function croulGarden(list:BankPlant[],rng:()=>number){
  function shrub(u:number,v:number,w:number,h:number,light:number,flower=0,base=hallLevel(u,v)){
    const [x,z]=plan(croulGrid,u,v)
    list.push({x,z,w,d:w*(.93+.14*rng()),top:h,base,yaw:rng()*6.283,low:true,
      hedge:!flower,flower,light:light*(.91+.18*rng())})
  }
  for(const [a,v,b,d,step,w,h,light] of hedges){
    const n=Math.max(1,Math.round((b-a)/step)),m=Math.max(1,Math.round((d-v)/step))
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const x=a+(b-a)*i/n+(rng()-.5)*.17,z=v+(d-v)*j/m+(rng()-.5)*.17
      if(v>15&&onTerrace(x,z,1.05)||onPad(x,z,.27))continue
      shrub(x,z,w*(.94+.13*rng()),h*(.93+.15*rng()),light)
    }
  }
  // A low, clipped bed breaks the paving next to the two rows of stands.
  for(let u=23.51;u<26.36;u+=.884)for(let v=46.07;v<50.04;v+=.942)
    shrub(u,v,1.198+.071*rng(),.411+.142*rng(),.728)
  // Large rounded pittosporum between the footpath and the parking lot.
  for(let v=-14.2;v<18.2;v+=2.13){
    if(v>-.6&&v<1.3)continue
    shrub(-30.35+(rng()-.5)*.72,v+(rng()-.5)*.41,2.38+.51*rng(),1.13+.29*rng(),.94)
  }
  // Loose shrubs hold the slope between the north walk and the lane.
  for(let u=2.7;u<31;u+=1.27){
    for(const [v,h] of [[-21.05,1.21],[-22.35,.93]]){
      if(u<11&&v> -22)continue
      shrub(u+(rng()-.5)*.6,v+(rng()-.5)*.38,1.46+.62*rng(),h*(.8+.51*rng()),.67)
    }
  }
}

// Position, height, soil level and colour multiplier of each clump.
export type Tuft={u:number,v:number,size:number,base:number,tint:[number,number,number]}
// The multipliers undo the yellow green of the shared blade colours: olive
// straps, dull straw, and the burgundy brown foliage of fountain grass.
export const strap:Tuft['tint']=[.76,.88,.58],blond:Tuft['tint']=[1.5,1,1.65]
export const purple:Tuft['tint']=[1.28,.47,1.3],bronze:Tuft['tint']=[.98,.5,.95]
type Drift=[a:number,v:number,b:number,d:number,step:number,size:number,tint:Tuft['tint']]
const drifts:Drift[]=[
  // Tall evergreen clumps with straplike leaves dominate the south beds.
  [-19.7,22.4,-17.3,28,.82,.94,strap],[-16.4,21.9,-13.1,35.1,.81,1.02,strap],
  [-1.2,22.3,1,28,.83,.95,strap],[1.9,22.1,4.9,35.1,.82,1.01,strap],
  [-12.6,21.2,-2.1,25.5,1.19,.87,strap],[5.6,21.9,6.4,28.2,.92,.88,strap],
  // Fine feathery grass lies along the pad edges and mulched gaps.
  [-22,21.4,-20.7,35.3,.71,.61,blond],[-12.4,27,-11.6,35.2,.73,.58,blond],
  [-3.9,27.1,-2.1,35.3,.75,.6,blond],[5.7,29,7,35.3,.72,.59,blond],
  // Purple fountain grass by the southwest corner and the east pier.
  [-24.9,14.6,-23.8,19.4,.83,.91,purple],
  // Fifteen clumps. The other campus grasses follow in the same random
  // sequence, so a change in this number would rearrange them all.
  [fountain.a,fountain.v,fountain.b,fountain.d,1.3,1.03,purple],
  [27,-3.6,28.3,1.4,.84,.93,purple],
  // Bronze flax stands against the recessed window bays.
  [27.1,-13.6,27.3,-3.9,.75,1.12,bronze],[28.1,-13.5,28.2,-11.6,.81,1.03,bronze],
]
export function croulTufts(rng:()=>number):Tuft[]{
  const list:Tuft[]=[]
  for(const [a,v,b,d,step,size,tint] of drifts){
    const n=Math.max(1,Math.round((b-a)/step)),m=Math.max(1,Math.round((d-v)/step))
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const x=a+(b-a)*(i+.5*(j%2)*(n>1?.8:.3))/n+(rng()-.5)*.24,z=v+(d-v)*j/m+(rng()-.5)*.25
      if(v>15&&onTerrace(x,z)||onPad(x,z,.12))continue
      const base=hallLevel(x,z)
      if(base!==undefined)list.push({u:x,v:z,size:size*(.91+.17*rng()),base,tint})
    }
  }
  return list
}
