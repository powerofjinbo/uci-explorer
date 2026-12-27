import {metric,plan,scienceGrid} from './surveySites'
import type {BankPlant} from './flowerBanks'
import type {Tree} from './campus'
import {inner,nose,porch} from './sciencePlan'

export const nearScience=(x:number,z:number)=>x> -424&&x< -231&&z> -18&&z<37
const sat=(x:number)=>Math.max(0,Math.min(1,x))
const mix=(a:number,b:number,f:number)=>a+(b-a)*sat(f)
export const padR=10.753,seatR=11.114
export const avenue=[54.664,63.761,72.911]
export const treeLine=7.578
export const westEnd=-61.544
export const mallEnd=112.891,star=96.354
export const northLimit=-18.381,southLimit=15.106
export const westRamp=(u:number)=>u< -42?
  mix(3.174,3.759,(u-westEnd)/(-42-westEnd)):
  u< -31.488?mix(3.759,3.826,(u+42)/10.512):
  mix(3.826,4.394,(u+31.488)/24.966)

// Both paths fall gently between the two doors and the east stoa.
// The dais is level across its centre. A ramp reaches it from the west
// through a break in the retaining wall.
export function rotunda(u:number,v:number){
  const a=Math.atan2(Math.max(0,u),Math.abs(v)),r=Math.hypot(u,v)
  if(u< -6.522&&Math.abs(v)<3.343)return westRamp(u)
  if(r<padR+.0001)return 4.384+.047*sat((r-4.9)/5.855)
  const grade=4.465-Math.min(.717,.562*a)
  return u<0?mix(4.431,grade+.046*(r-seatR)/3.342,(r-padR)/1.34):grade
}

export function stoa(u:number,v:number){
  if(u<26.943)return mix(3.747,3.495,(u-14.03)/12.913)
  if(u<34)return mix(3.495,3.718,(u-26.943)/7.057)
  if(u<81.662){
    const y=2.1582+.045895*u
    const fallV=Math.max(0,v-3.441)
    const south=.056*fallV*sat((u-45)/6)*sat((66.2-u)/15.2)
      -.034*fallV*sat((u-66.2)/9.24)
    const north=Math.min(0,v+3.441)*.0085
    return y+south+north
  }
  const w=5.906+.092*sat(1-Math.abs(u-star)*.073)-Math.max(0,u-99.511)*.013
  const y=w-Math.max(0,Math.abs(v)-1.693)*.014
  const border=2.1582+.045895*81.662+Math.min(0,v+3.441)*.0085-.034*Math.max(0,v-3.441)
  return mix(border,y,(u-81.662)/6.338)
}

export function scienceDeck(u:number,v:number){
  if(u>=westEnd&&u< -14.046&&Math.abs(v)<(u< -40.75?10.186:3.401))return westRamp(u)
  if(Math.hypot(u,v)<inner+.021)return rotunda(u,v)
  if(u>=14.04&&u<26.943&&Math.abs(v)<3.421)return stoa(u,v)
  if(u>=26.943&&u<nose&&Math.abs(v)<porch+.115)return stoa(u,v)
  if(u>=nose&&u<mallEnd&&v>northLimit&&v<southLimit)return stoa(u,v)
}

// The raised dais ends in a continuous seat wall on its east half.
// The two crescent-shaped walks rise past the ends of the bench.
export function onRotundaSeat(x:number,z:number,radius:number){
  if(Math.abs(x-scienceGrid.x)>14 || Math.abs(z-scienceGrid.z)>14)return false
  const [u,v]=metric(scienceGrid,x,z)
  const r=Math.hypot(u,v)
  return u>=-radius&&r>=padR-.038-radius&&r<=seatR+.029+radius
}

export function scienceGround(x:number,z:number,raw:number){
  const [u,v]=metric(scienceGrid,x,z)
  const r=Math.hypot(u,v)
  if(r<inner+2.091)return Math.min(raw,rotunda(u,v)-.287,u>6?3.617:4.031)
  if(u>=westEnd-1&&u< -14&&Math.abs(v)<(u< -39?10.675:5.68))return Math.min(raw,westRamp(u)-.117)
  if(u>13.4&&u<26&&Math.abs(v)<6.981)return Math.min(raw,stoa(u,v)-.137)
  if(u>=26&&u<nose-1&&Math.abs(v)<11.323)return Math.min(raw,stoa(u,v)-.15)
  if(u>=nose-1&&u<mallEnd+.847&&v>northLimit-.698&&v<southLimit+.731){
    return Math.min(raw,stoa(u,v)-.165)
  }
  return raw
}

// Preserve the measured crown profiles and stem diameters. Ground returns
// locate the six tree wells better than the high points of the crowns.
const wells=[
  [52.7,-8.97,0,-1,6.254],[61.94,-8.9,1,-1,7.032],[71.56,-9.89,2,-1,7.687],
  [53.13,5.92,0,1,6.428],[62.55,5.85,1,1,5.531],[71.04,4.97,2,1,5.528],
]
export function scienceTrees(trees:Tree[]){
  for(const t of trees){
    if(!nearScience(t[0],t[1]))continue
    const [u,v]=metric(scienceGrid,t[0],t[1])
    const hit=wells.find(([x,z])=>Math.hypot(x-u,z-v)<.109)
    if(!hit)continue
    const [,,j,side,h]=hit
    const [x,z]=plan(scienceGrid,avenue[j],side*treeLine)
    t[0]=x
    t[1]=z
    t[2]=h
  }
}

// The little plants below the six live oaks share the branch and leaf
// models used by the other gardens. Base refers to soil in the raised well.
export function scienceBeds(plants:BankPlant[],rng:()=>number){
  const plant=(u:number,v:number,w:number,h:number,base:number,light:number,az:number)=>{
    const [x,z]=plan(scienceGrid,u,v)
    plants.push({x,z,w,d:w*(.82+.14*rng()),yaw:az,top:h,base,low:true,flower:0,light,hedge:true})
  }
  for(const u of avenue)for(const side of [-1,1]){
    const v=treeLine*side,y=stoa(u,v)+.097
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6+.063*rng()
      plant(u+Math.cos(a)*1.028,v+Math.sin(a)*.897,
        .764+.216*rng(),.344+.196*rng(),y,.761+.33*rng(),a)
    }
  }
  for(const [u,v] of [[85.296,-16.068],[87.19,12.09],[109.44,10.63],[106.95,-17]]){
    const y=stoa(u,v)+.121
    for(let j=0;j<15;j++){
      const a=j*2.39996,b=.438*Math.sqrt(j+1)
      plant(u+b*Math.cos(a),v+b*Math.sin(a),1.011+.218*rng(),.317+.431*rng(),y,.69+.27*rng(),a)
    }
  }
}
