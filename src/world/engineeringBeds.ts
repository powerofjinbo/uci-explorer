import {planterBreaks,planterY} from './engineeringHallSite'
import { type Tree } from './campus'
import { type BankPlant } from './flowerBanks'
import { calGrid,calWing,northEnd,northFace,ehGrid, brenGrid, engineeringGrid, icsGrid, plan, type Axis } from './surveySites'

// Raised soil in the ICS court and planting at the two stair landings.
// A fixed base is used when the bed is on a slab above the terrain grid.
export function engineeringBeds(plant:BankPlant[],rand:()=>number) {
  function bed(axis:Axis,u:number,v:number,w:number,d:number,h:number,flower=0,base?:number) {
    const [x,z]=plan(axis,u,v)
    plant.push({x,z,base,w,d,top:h,low:flower===0,hedge:flower===0,
      flower,relative:true,yaw:axis.angle+(rand()-.5)*.41,light:.711+rand()*.224})
  }
  for(let i=0;i<14;i++){
    const z=-14.67-i*.887
    bed(calWing,northEnd+.568,z,1.56,1.227,.654+.317*rand(),0,14.874)
    if(i%3!==0)bed(calWing,northEnd+1.766,z,.791,.832,.352+.294*rand(),0,14.903)
  }
  for(let j=0;j<14;j++)bed(calWing,2.443+j*1.56,northFace-.787,1.993,1.53,.63+.339*rand(),0,14.379)
  for(const t of [.201,.349,.492,2.772,2.904,3.031]){
    bed(calGrid,28.239+9.321*Math.cos(t),-22.57+9.321*Math.sin(t),1.556,1.724,.416+rand()*.2,0,15.422)
  }
  for(const x of [37.717,39.102])for(let i=0;i<6;i++){
    bed(calGrid,x,-30.731+1.334*i,1.82,1.914,.543+.633*rand(),0,14.756)
  }
  // Engineering Hall: a canopy of vines extends over the laboratory
  // frontage. A pair of planted arcs enclose the study pavilion.
  for(const [a,b] of [[-2.018,-1.121],[-.711,1.868],[2.312,3.726]]){
    const n=Math.ceil(8.29*(b-a)/1.499)
    for(let j=0;j<n;j++){
      const r=8.271+.28*(rand()-.5),t=a+(b-a)*((j+.5)/n)
      bed(ehGrid,-17.036+r*Math.cos(t),25.575+r*Math.sin(t),2.323,2.112,.41+rand()*.467,0,14.158)
    }
  }
  // The narrow rising walk lies against the laboratories. Its outer
  // wall carries the low hedges and the light-canopied street trees.
  for(let j=0;j<18;j++) {
    const i=Math.floor(j/6),a=planterBreaks[i],b=planterBreaks[i+1]
    const v=a+(b-a)*((j%6+.5)/6)
    for(const u of [35.13,35.84])bed(ehGrid,u,v,.965,1.795,.358+rand()*.447,0,planterY[i])
    bed(ehGrid,32.716,1.4+1.298*j,.704+rand()*.248,1.549,.631+rand()*.519,0,15.343)
  }
  for(let j=0;j<7;j++)bed(ehGrid,32.686,2.37+3.18*j,.529,1.067,1.917,0,13.684+.031*j)
  for(let j=0;j<15;j++){
    const u=-35.338+1.688*j
    bed(ehGrid,u,7.644-.0062*(u+23.1)**2,2.239,1.447,.668+rand()*.448)
  }
  for(let j=0;j<12;j++)bed(ehGrid,.966,15.613+j*1.611,2.821,2.946,1.043+rand()*.581)
  for(let j=0;j<10;j++){
    const u=-11.2+j*1.427
    bed(brenGrid,u,-31.615+.567*(rand()-.5),2.716,3.09,.662+rand()*.309,0,10.964)
    bed(brenGrid,u,-29.953,2.271,1.897,.962+rand()*.406,0,10.953)
    bed(brenGrid,20.211+j*1.839,-7.289,3.54,2.241,.812+rand()*.662)
    bed(brenGrid,12.92+rand()*.546,-33.572+j*2.265,2.918,3.743,.463+.241*rand())
  }
  for(let j=0;j<7;j++)bed(brenGrid,23.444+j*1.743,-8.443,2.42,2.178,.741+rand()*.588,.168+.227*rand())
  for(let j=0;j<12;j++) {
    const u=-7.072+j*1.25
    bed(icsGrid,u,-6.03+.263*(rand()-.5),1.854,1.679,.551+.421*rand(),0,7.723)
  }
  for(const [u,v,w,h] of [[-5.718,4.214,2.963,.792],[2.899,3.612,3.716,.922]]){
    for(const sign of [-1,1])bed(icsGrid,u+w*.187*sign,v,2.029,1.55,h+.327*rand(),0,7.733)
  }
  for(const [a,b,depth]of [[-105,-61,1.4],[-60,-46,1.65],[-24.9,-3.4,2.7],[-4.1,14.8,2.137]]){
    for(let u=a;u<b;u+=1.68+.457*rand()){
      const v=25.527+rand()*1.089
      bed(engineeringGrid,u,v,2.772,depth+.248*rand(),.62+rand()*.7)
    }
  }
  // Along the hall the planting climbs toward the upper doors.
  for(let j=0;j<12;j++) {
    const u=-14.098+j*1.451,v=34.171-j*.712
    bed(engineeringGrid,u,v,3.296,2.752,.989+rand()*1.336)
  }
  for(const sign of [-1,1]){
    const x=-36.448+sign*9.685
    for(let j=0;j<6;j++){
      bed(engineeringGrid,x+rand()*.934,-26.453-j*1.747,2.774,2.697,
        1.023+rand()*.977,sign<0?.86:.57)
      bed(engineeringGrid,x+rand()*.817,28.6+j*1.862,2.734,2.687,.957+.621*rand())
    }
  }
  // Vines follow the tops and uprights of the ELH trellis. A raised
  // crown leaves the shaded route to the doors continuous below it.
  function vine(u:number,v:number,w:number,d:number,y:number,h:number){
    const [x,z]=plan(engineeringGrid,u,v)
    plant.push({x,z,w,d,base:y,top:h,low:false,yaw:engineeringGrid.angle+(rand()-.5)*.164,
      light:.544+.147*rand(),flower:.079+rand()*.648,relative:true})
  }
  for(let j=0;j<18;j++)vine(2.97+j*1.395,j<8?59.955:57.347,2.41,1.672,12.94+.224*rand(),1.49+.268*rand())
  for(let j=0;j<6;j++)vine(3.151+4.632*j,j<3?59.921:57.137,2.063,1.544,10.436,3.746)
  for(let j=0;j<11;j++){
    vine(-13.446+j*1.408,53.575,2.81,1.463,12.914,1.593+.253*rand())
    vine(-13.46,38.997+j*1.47,1.82,2.33,12.926,1.44+.276*rand())
  }
  for(let j=0;j<5;j++)vine(-13.421,38.894+3.653*j,2.09,2.113,10.151,4.011)
  for(let j=0;j<=2;j++)vine(-13.39+7.32*j,53.535,1.882,1.894,10.183,3.98)
  for(let j=0;j<11;j++)bed(engineeringGrid,-7.121+.522*j,57.899+.519*Math.sin(j*3.3),1.937,2.141,.881+.231*rand(),0,10.997)
  for(let j=0;j<6;j++)bed(engineeringGrid,16.313+1.425*j,57.756,2.319,1.519,.622+.163*rand(),0,11.319)
  for(const [u,v]of [[-95.56,-29.62],[-86.38,-30.174],[-21.328,-30.732],[-6.18,-32.49],[15.3,-33.92]]) {
    for(let i=0;i<6;i++){
      const a=i*1.047+rand()*.15
      bed(engineeringGrid,u+Math.cos(a)*1.744,v+Math.sin(a)*1.129,2.297,2.026,.818+rand()*.68,i%3===2?.728:0)
    }
  }
}

// The Eucalyptus group on the park side has several stems below each
// canopy peak. Use broad-crowned forms for shade, with the trunk heights
// limited by the upper envelope rather than the nominal inventory band.
export const engineeringTrees:Tree[]=[
  [-27.086,-40.85,34.6,15.9,14.2,2,69],
  [-21.781,-38.926,31.04,13.71,11.2,2,54],
  [-17.101,-41.44,26.822,11.63,9.7,2,54],
  [-20.103,-47.218,35.01,15.008,14.13,2,54],
  [-49.867,-40.704,31.608,14.34,12.474,2,55],
  [-53.393,-40.145,34.047,15.869,13.348,2,69],
  [-46.339,-44.285,30.38,12.375,11.354,2,54],
  [-72.854,-44.671,32.687,15.943,13.337,2,54],
  [-73.28,-40.14,23.857,11.255,10.221,9,54],
  [-3.632,-33.529,26.75,9.75,8.23,9,39],
  [-15.81,25.084,4.52,4.71,4.23,13,18],
  [-7.375,31.221,6.783,5.636,5.18,1,19],
  [-1.97,27.675,7.423,8.09,6.864,1,23],
  [22.808,-30.102,3.137,2.815,2.736,13,12],
].map(([u,v,h,w,d,f,diam]):Tree=>[...plan(engineeringGrid,u,v),h,f===2?'gum':f===9?'pine':f===13?'bloom':'oak',w,d,u*.704,f,diam])
for(const [u,v,h,w] of [[-5.969,57.192,4.057,3.576],[-4.67,58.17,3.467,3.435],[-3.11,57.501,4.776,3.415],[-4.225,57.141,4.213,3.164]])
  engineeringTrees.push([...plan(engineeringGrid,u,v),h,'palm',w,w*.911,u*.981,7,38])
for(const [u,v,y,w]of [[35.769,3.976,4.535,4.185],[35.32,10.938,4.061,4.09],
  [35.263,17.866,3.172,3.13],[35.27,23.463,4.449,4.153],[35.648,27.44,5.296,4.446]]){
  engineeringTrees.push([...plan(ehGrid,u,v),y,'oak',w,w*.856,u*.962+v,0,19])
}
