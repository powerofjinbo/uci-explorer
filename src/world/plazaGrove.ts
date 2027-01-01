import type {Tree} from './campus'
import {rect} from './plazaPlan'
import type {BankPlant} from './flowerBanks'
import {metric,plan,plazaGrid,socialLectureGrid,type XY} from './surveySites'
import {nearPlaza,lowerLevel,upperLevel,incline,lectureBeds,westRetaining,poolPots,northBed,pavers,southTree,bikeLamp,bikeRow,includes,rampPoint,slopeLevel} from './plazaSite'

// Roof edges, stair landings and the bridge were the source of six
// spurious crown envelopes. Use the neighbouring surveyed planting
// locations instead. Keep the order and count of the forest stable.
const registrations:[number,number,number,number,number,number,number,Tree[3],number,number][]=[
  [19.43,1.16,20.447,1.473,5.441,5.311,5.756,'oak',1,23],
  [10.60,-10.54,32.39,-15.49,10.68,6.34,5.87,'pine',6,29],
  [10.28,13.65,20.15,-6.90,10.73,6.65,5.922,'gum',2,34],
  [65.95,34.48,48.54,38.41,8.63,5.15,4.799,'oak',1,24],
  [-10.98,35.94,-16.24,29.97,6.18,4.841,4.26,'oak',1,22],
  [8.53,33.60,-16.78,27.05,6.01,4.369,4.192,'oak',1,19],
  [14.17,29.33,-16.86,23.98,5.963,4.311,4.073,'oak',1,18],
  [36.39,22.93,35.58,22.53,9.064,9.679,8.28,'oak',0,37],
  [2.1,42.66,3.548,43.809,7.524,8.566,9.35,'oak',0,27],
  [-8.75,43.26,-8.67,44.113,10.34,3.429,3.279,'pine',9,24],
  [48.99,42.89,48.51,42.21,10.34,6.944,6.758,'oak',1,26],
  [54.27,42.99,53.33,42.14,9.16,6.19,5.732,'oak',1,25],
  [52.31,41.20,53.13,38.31,8.657,5.988,5.143,'oak',1,26],
  [59.58,42.97,57.97,42.1,8.282,5.929,5.681,'oak',1,25],
]
export function plazaTrees(trees:Tree[]){
  for(const t of trees){
    if(!nearPlaza(t[0],t[1]))continue
    const [u,v]=metric(plazaGrid,t[0],t[1])
    const slot=registrations.find(([x,z])=>Math.abs(x-u)<.082&&Math.abs(z-v)<.082)
    if(!slot)continue
    const [,,x,z,h,w,d,key,habit,diameter]=slot
    t.splice(0,t.length,...plan(plazaGrid,x,z),h,key,w,d,t[6]??0,habit,diameter,undefined,undefined,undefined)
  }
}

// The lower step is bordered by two small raised beds. Their canopy
// returns stop below 9.0 m, well below the live oak to the east.
export const lowBeds=[
  [23.542,22.972,8.958,3.504,3.287],
  [28.732,22.081,8.842,3.589,3.344],
]
type Planter=[u:number,v:number,w:number,d:number,y:number,h:number,soil:number]
export const planters:Planter[]=[
  ...lowBeds.map(([x,z]):Planter=>[x,z,1.313,1.307,lowerLevel,.449,6.784]),
  [northBed.x,northBed.z,northBed.w,northBed.d,pavers,northBed.top-pavers,northBed.soil],
  [35.58,22.53,1.769,1.749,lowerLevel,.361,6.663],
  [-11.759,37.683,1.552,.516,upperLevel,.387,7.941],
  [southTree.x,southTree.z,southTree.w,southTree.d,upperLevel,.397,southTree.soil],
  [9.614,38.168,1.741,.568,upperLevel,.387,7.941],
  [47.817,36.863,.504,2.152,6.519,.392,6.756],
]
export const plazaFixtures=planters.map(([x,z,w,d,y,h])=>({
  outline:[[x-w,z-d],[x-w,z+d],[x+w,z+d],[x+w,z-d]] as XY[],top:y+h
}))
const [poleX,poleZ]=bikeLamp
for(const [x,z,y] of poolPots)
  plazaFixtures.push({outline:rect(x-.285,z-.285,x+.285,z+.285),top:y+.824})
plazaFixtures.push(...westRetaining,
  {outline:rect(poleX-.107,poleZ-.107,poleX+.107,poleZ+.107),top:upperLevel+4.47})
for(let i=0;i<bikeRow.n;i++){
  const x=bikeRow.x,z=bikeRow.z+(i-(bikeRow.n-1)/2)*bikeRow.spacing
  plazaFixtures.push({outline:rect(x-.078,z-.228,x+.078,z+.228),top:upperLevel+.948})
}
for(const k of [-1,1]){
  const u=k*incline.r,a=u-.235,b=u+.235,n=incline.length
  plazaFixtures.push({
    outline:[rampPoint(a,0),rampPoint(a,n),rampPoint(b,n),rampPoint(b,0)],top:slopeLevel(n)+1.178
  })
}
export function plazaBeds(plant:BankPlant[],random:()=>number){
  for(const p of lectureBeds){
    const [x,z]=p.outer.reduce(([u,v],[a,b])=>[u+a/p.outer.length,v+b/p.outer.length],[0,0])
    for(let i=0;i<51;i++){
      const u=x+(random()-.5)*5.49,v=z+(random()-.5)*4.831
      if(!includes(p.outer,u,v)||!includes(p.outer,u+.312,v+.236)||!includes(p.outer,u-.336,v-.311))continue
      if(Math.hypot(u-10.11,v-12.61)<.53)continue
      const [a,b]=plan(socialLectureGrid,u,v)
      plant.push({x:a,z:b,w:.31+random()*.437,d:.453+random()*.434,base:p.soil,
        top:.193+.236*random(),flower:0,yaw:random()*6.283,low:true,hedge:true,light:.566+.454*random()})
    }
  }
  // A continuous low crown along the return hides the retaining wall.
  // Keep the shared planting sequence stable beyond the court.
  for(const [x,z,top] of [[21.592,2.368,10.118],[20.527,3.649,10.207],
    [22.31,4.104,9.436],[21.472,5.66,9.646],[20.619,7.667,8.422],[22.142,7.729,9.114]]){
    for(let i=0;i<5;i++){
      const a=i*2.3999+z,r=Math.sqrt(i/5)
      const [u,v]=plan(plazaGrid,x+.753*Math.cos(a)*r,z+.831*Math.sin(a)*r)
      plant.push({x:u,z:v,w:1.971+.163*Math.sin(a),d:1.849+.156*Math.cos(a),
        base:northBed.soil+.127,top:top-.327*r*r,flower:0,yaw:a,
        low:false,hedge:true,light:.751+.115*Math.sin(2*a)})
    }
  }
  for(const [x,z,top,w,d] of lowBeds){
    const soil=6.784
    for(let i=0;i<14;i++){
      const a=i*2.3999
      const r=Math.sqrt(i/14)
      const [px,pz]=plan(plazaGrid,x+Math.cos(a)*w*.283*r,z+Math.sin(a)*d*.284*r)
      plant.push({x:px,z:pz,w:1.718+.208*random(),d:1.556+.281*random(),
        base:soil+.476,top:top-.384*r*r+.125*random(),flower:0,yaw:random()*6.283,
        low:false,hedge:true,light:.653+.296*random()})
    }
  }
  for(const [x,z,w,d,n,base] of [
    [-11.759,37.691,2.633,.671,15,7.941],[9.614,37.92,2.447,.808,7,7.941],
    [34.406,23.551,.581,.457,5,6.663],[36.678,21.414,.661,.425,5,6.663],
    [47.817,36.863,.313,4.256,9,6.756],
    [southTree.x,southTree.z,southTree.w*1.67,southTree.d*1.65,43,southTree.soil],
  ]){
    for(let i=0;i<n;i++){
      const [u,v]=plan(plazaGrid,x+(random()-.5)*w,z+(random()-.5)*d)
      plant.push({x:u,z:v,w:.547+random()*.453,d:.49+random()*.467,
        base,top:.373+.451*random(),flower:0,yaw:random()*6.283,low:true,
        hedge:true,light:.581+.372*random()})
    }
  }
}
