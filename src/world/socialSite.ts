import type {Tree} from './campus'
import {metric,plan,socialGrid,type XY} from './surveySites'
import {floor,hallV,labLevelObstacle,onLabLanding,pavement} from './socialPlan'

// The promenades do not coincide with the bare-earth surface. In the
// middle of the block two public levels occupy the same plan coordinates.
export const west=-36.664,north=-12.227,east=36.774,edge=12.284
export const walk=-6.173,inner=.073,across=30.366,front=42.515,back=85.465
export const first=37.541,risers=13,stairMouth=first+.394*risers,foot=9.019
export const accessEnd=43.289,accessFoot=10.414
export const flights:XY[]=[[12.541,17.917],[36.93,42.27]]
export const access:XY=[80.582,84.195]
export const margins=[...flights,access]
export const nearSocial=(x:number,z:number)=>x>174&&x<315&&z> -80&&z<33
export const bedEdge=31.028
export const field=[-39.639,bedEdge,8.007,46.857] as const
export const apron=[42.516,47.355,8.832,46.061] as const
// Ring Mall crosses the court at grade. Three stone pines and one
// replacement tree occupy four raised square beds of the same footprint.
export const crossing=[apron[1],73.072,7.541,47.568] as const
export const pinePads:XY[]=[[50.545,15.441],[50.545,39.258],[69.854,15.441],[69.854,39.258]]
export const pineSoil=9.354,pineRadius=2.994
export function onPinePad(u:number,v:number){
  for(const [x,z]of pinePads)if(Math.abs(x-u)<pineRadius&&Math.abs(z-v)<pineRadius)return true
  return false
}
// The central flight drops into the court, passing underneath the upper
// walk. The two adjacent stairways rise from the same street to that walk.
export const underpass=[bedEdge,43.842,21.362,33.468] as const
export const underFlights=[
  [bedEdge,34.113,pavement,pavement,0],
  [34.113,37.746,pavement,7.771,10],
  [37.746,40.404,7.771,7.801,0],
  [40.404,43.724,7.801,foot,9],
  [43.724,underpass[1],foot,foot,0],
] as const
export const shelter=[-52.844,field[0],14.174,40.743] as const
export const sunTop=6.591
export const shadeFloor=(x:number)=>sunTop+(pavement-sunTop)*(x-shelter[0])/(shelter[1]-shelter[0])
export const orchard=[-32.96,-9.74,15.896,38.833] as const
export const treeWells:XY[]=[
  [-30.539,21.357],[-21.336,21.357],[-12.174,21.357],
  [-30.539,33.477],[-21.336,33.477],[-12.174,33.477],
]
export const pepperBase=[6.698,6.732,6.626,6.65,6.635,6.622]
export const trench=11.41,trenchInner=7.786,landing=5.014
export const descent=[
  [3.812,6.164,pavement,5.452,7],
  [6.164,7.683,5.452,5.452,0],
  [7.683,8.664,5.452,landing,3],
  [8.664,11.53,landing,landing,0],
  [11.53,21.479,landing,6.191,0],
  [21.479,22.547,6.191,6.191,0],
  [22.547,23.384,6.191,pavement,2],
] as const
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
function run(a:number,b:number,x:number,y:number,n:number,u:number){
  let k=clamp((u-a)/(b-a))
  if(n)k=(x<y?Math.ceil(n*k):Math.floor(n*k))/n
  return x+(y-x)*k
}
export function trenchHeight(u:number){
  for(const [a,b,x,y,n] of descent)if(u<=b)return run(a,b,x,y,n,u)
  return pavement
}
export function stairBelow(u:number){
  for(const [a,b,x,y,n] of underFlights)if(u<=b)return run(a,b,x,y,n,u)
  return foot
}
export const flightHeight=(u:number)=>run(first,stairMouth,floor,foot,risers,u)
export const accessHeight=(u:number)=>run(east,accessEnd,floor,accessFoot,0,u)
const within=(a:readonly number[],x:number,z:number,p=0)=>
  x>=a[0]-p&&x<=a[1]+p&&z>=a[2]-p&&z<=a[3]+p
export function bottom(u:number,v:number){
  if(onLabLanding(u,v))return pavement
  if(within(field,u,v)){
    const z=Math.abs(v-hallV)
    if(z<=trench&&z>=trenchInner)return trenchHeight(u)
    if(within(orchard,u,v)){
      const i=treeWells.findIndex(([x,z])=>Math.abs(u-x)<=2.266&&Math.abs(v-z)<=2.266)
      if(i>=0)return pepperBase[i]
    }
    return pavement
  }
  if(within(underpass,u,v))return stairBelow(u)
  if(within(shelter,u,v))return shadeFloor(u)
  if(within(apron,u,v))return foot
  if(within(crossing,u,v))return onPinePad(u,v)?pineSoil:foot
  if(u>=walk&&u<=3.406&&v>=field[3]&&v<=back)return pavement
}
export function elevated(u:number,v:number){
  if(v<north||v>back||u<west||u>accessEnd)return
  if(u>east){
    if(v>=access[0]&&v<=access[1])return accessHeight(u)
    if(u<=stairMouth)for(const [a,b] of flights)if(v>=a&&v<=b)return flightHeight(u)
    return
  }
  if(v<=edge||u>=walk&&(u<=inner||u>=across||v>=front))return floor
}
export function socialLevel(x:number,z:number,previous?:number,ceiling?:number){
  const [u,v]=metric(socialGrid,x,z),top=elevated(u,v)
  if(top!==undefined){
    // Descending from the second floor follows the actual treads. Street
    // level continues below the two bridges into the open central court.
    if((previous!=null&&previous<top-.84)||(ceiling!=null&&ceiling<top)){
      if(u<east)return bottom(u,v)
    }
    return top
  }
  return bottom(u,v)
}
export function socialGround(x:number,z:number,raw:number){
  const [u,v]=metric(socialGrid,x,z)
  // Leave the planted slopes visible below the north and east parapets.
  if(onLabLanding(u,v,1.34))return Math.min(raw,pavement-.273)
  if(within(field,u,v,.781)){
    const q=Math.abs(v-hallV)
    if(q>trenchInner-1.4&&q<trench+1.4&&u>2.33&&u<24.984)
      return Math.min(raw,Math.min(trenchHeight(u-1.31),trenchHeight(u+1.31))-.174)
    const drop=.15+.204*clamp((u-28.421)*.337)
    return Math.min(raw,pavement-drop)
  }
  if(within(underpass,u,v,.839))return Math.min(raw,stairBelow(u-1.308)-.154)
  if(within(shelter,u,v,.783))return Math.min(raw,shadeFloor(u)-.167)
  if(within(apron,u,v,.775)||within(crossing,u,v,.756))return Math.min(raw,foot-.123)
  if(u>=walk-.67&&u<=4.22&&v>=45.801&&v<=back+.727)return Math.min(raw,pavement-.174)
  if(u>=east-.75&&u<=accessEnd+.798&&v>access[0]-.64&&v<access[1]+.64)
    return Math.min(raw,accessHeight(u)-.192)
  if(u>east-.928&&u<stairMouth+.798){
    for(const [a,b] of flights)if(v>=a-.54&&v<=b+.54)return Math.min(raw,flightHeight(u+1.38)-.521)
  }
  return raw
}

// A positive local v points to the outer face of each guard. Doorways
// to the stair flights and the southeast ramp break the east parapet.
export type Edge=[number,number,number,number]
export const guards:Edge[]=[
  [west,edge,walk,edge],[walk,edge,walk,back],[walk,back,east,back],
  [east,north,west,north],[west,north,west,edge],
  [inner,front,inner,edge],[inner,edge,across,edge],[across,edge,across,front],
  [across,front,inner,front],
  [east,flights[0][0],east,north],[east,flights[1][0],east,flights[0][1]],
  [east,access[0],east,flights[1][1]],[east,back,east,access[1]],
]
export const supports:XY[]=[]
for(const u of [-3.061,33.517])for(const v of [9.794,21.384,33.537,45.061])supports.push([u,v])
for(const v of [9.871,44.41])for(const u of [3.041,15.228,27.393])supports.push([u,v])
for(const u of [-33.486,-21.335,-9.144])supports.push([u,10.063])
for(const v of [57.993,70.169,82.373])supports.push([-3.081,v])
export function socialObstacle(x:number,z:number,y:number,r:number){
  const [u,v]=metric(socialGrid,x,z)
  if(u<west-1){
    if(!within(shelter,u,v,r+.227))return false
    return (u<shelter[0]+r+.233||u< -45.84+r&&(v<shelter[2]+r+.211||v>shelter[3]-r-.259))
  }
  if(u>accessEnd+1||v<north-1||v>back+1)return false
  if(y<floor-.63&&within(underpass,u,v,r+.168)&&u>31.38-r){
    return Math.min(Math.abs(v-underpass[2]),Math.abs(v-underpass[3]))<r+.134||
           Math.abs(v-hallV)<r+.053&&u>=33.781-r&&u<43.791+r
  }
  if(labLevelObstacle(u,v,y,r))return true
  if(y>=foot-.336){
    for(const [a,b,c,d] of guards){
      const du=Math.max(Math.min(a,c)-u,0,u-Math.max(a,c))
      const dv=Math.max(Math.min(b,d)-v,0,v-Math.max(b,d))
      if(du*du+dv*dv<(r+.177)**2)return true
    }
    if(u>east-r&&u<accessEnd+r)for(const [a,b] of margins)
      if(Math.min(Math.abs(v-a),Math.abs(v-b))<.196+r)return true
    return u>=33.473-r&&u<=35.137+r&&v>1.236-r&&v<7.882+r
  }
  for(const [a,b] of supports)if(Math.abs(u-a)<.359+r&&Math.abs(v-b)<.359+r)return true
  if(u>3.627-r&&u<23.438+r&&Math.abs(Math.abs(v-hallV)-trench)<r+.08)return true
  return false
}

// WCA distinguishes the short multi-stemmed Phoenix roebelenii here
// from the tall single-trunk palms. Separate the two overhanging eaves
// and retain only the crown returns inside the open court.
export const pygmySites=[
  [3.09,32.71,4.718,32.938,3.229,3.414,2.862],
  [2.44,20.95,4.672,21.519,3.141,3.232,2.746],
  [24.95,29.63,25.421,29.842,3.503,3.779,3.129],
  [24.70,24.40,25.36,24.711,3.262,3.228,2.844],
]
export function socialTrees(trees:Tree[]){
  // Correct two mixed roof/crown returns using the two uncovered planting
  // records. The six square raised beds indicate six pepper trees. Two
  // extra peaks between them are parts of those overlapping crowns.
  const slots:[[number,number],number][]=[
    [[-32.67,21.70],0],[[-23.93,21.74],1],[[-14.57,21.76],2],
    [[-32.24,33.30],3],[[-23.68,33.51],4],[[-14.15,33.74],5],
  ]
  for(const t of trees){
    if(!nearSocial(t[0],t[1]))continue
    const [u,v]=metric(socialGrid,t[0],t[1])
    const by=(a:number,b:number)=>Math.abs(u-a)<.074&&Math.abs(v-b)<.074
    const slot=slots.find(([[a,b]])=>by(a,b))
    const palm=pygmySites.find(([a,b])=>by(a,b))
    if(palm){
      const [,,x,z,h,w,d]=palm
      t.splice(0,t.length,...plan(socialGrid,x,z),h,'palm',w,d,socialGrid.angle+1.546,23,14,undefined,undefined,undefined)
    }else if(slot){
      const p=plan(socialGrid,...treeWells[slot[1]])
      t[0]=p[0];t[1]=p[1]
    }else if(by(49.71,17.10)){
      // The stone pine leans across the west path. Keep the oblong
      // measured crown and bring the base back within the square curb.
      const p=plan(socialGrid,50.788,15.625)
      t[0]=p[0];t[1]=p[1]
    }else if(by(-27.94,22.15)){
      t.splice(0,t.length,...plan(socialGrid,36.83,-17.67),27.53,'pine',11.133,9.824,t[6]??0,9,64,undefined,undefined,undefined)
    }else if(by(-17.76,21.52)){
      t.splice(0,t.length,...plan(socialGrid,-21.65,-21.02),26.736,'pine',10.836,9.926,t[6]??0,9,59,undefined,undefined,undefined)
    }else if(by(28,11.61)){
      t.splice(0,t.length,...plan(socialGrid,38.09,61.31),4.93,'bloom',5.117,4.687,t[6]??0,13,15,undefined,undefined,undefined)
    }else if(by(-2.58,50.84)){
      t.splice(0,t.length,...plan(socialGrid,35.43,86.85),5.17,'oak',4.97,4.106,t[6]??0,1,24,undefined,undefined,undefined)
    }
  }
}
