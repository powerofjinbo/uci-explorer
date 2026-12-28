import {GradeField,divisions} from './studentGradeField'
import type {Tree} from './campus'
import type {XYZ} from './mesh'
import {annex,dock,turn} from './reinesPlan'
import {metric,reinesGrid,rect,type XY} from './surveySites'

// North and west breaks in the bare-earth survey follow the *turned*
// grid even where they run past the straight wing. Class-2 returns are
// near 9.96 on either side, with a distinct low at 8.88 on the asphalt.
const k=Math.tan(-turn),start=8.253,offset=4.239
export const curbX=(v:number)=>offset+k*v
export const curbZ=(u:number)=>start-k*u
const innerX=(v:number)=>-.267+k*v
export const bend=(start-offset*k)/(1+k*k)
export const loading=25.307
const point=curbZ(loading),tail=40.32
export const dockSteps={top:26.972,bottom:28.276,start:23.827,end:annex.south,n:5,low:9.166}
const clamp=(t:number)=>Math.max(0,Math.min(1,t))
const lerp=(a:number,b:number,t:number)=>a+(b-a)*clamp(t)

export const highWalk=(u:number,v:number)=>{
  const d=clamp((v-26.84)/13.83)
  const rise=clamp((v-bend)/2)
  return dock+rise*(.01-.69*d-(.024+.116*d)*clamp((u-innerX(v))/4.5))
}
// Elevations across the drive from successive north-south sections.
// Water runs away from the crown at the end of the loading platform.
const rows=[
  [point,8.881,8.877,8.891,8.891],
  [bend,8.873,8.906,8.898,8.928],
  [13,8.987,9.016,9.02,9.043],
  [19,9.078,9.084,9.101,9.115],
  [23.827,9.194,9.125,9.159,9.179],
  [annex.south,9.214,9.151,9.163,9.15],
  [28,9.207,9.158,9.148,9.123],
  [31,9.187,9.143,9.109,9.093],
  [34,9.174,9.139,9.067,9.047],
  [37,9.155,9.128,9.036,9.003],
  [tail,9.144,9.106,8.995,8.976],
]
function drive(){
  const g=new GradeField()
  const p=(i:number,j:number):[number,number,number]=>{
    const [v]=rows[i],x=i===0?loading:curbX(v)
    return [x+(loading-x)*j/3,rows[i][j+1],v]
  }
  for(let i=1;i<rows.length;i++)for(let j=1;j<4;j++){
    const a=p(i-1,j-1),b=p(i-1,j),c=p(i,j),d=p(i,j-1)
    g.patch(a,b,c,d,'stall')
    if(i===rows.length-1)g.side(c,d,.325,'gutter')
  }
  const lip=curbX(bend)
  g.polygon([[innerX(0),-.18],[loading,-.18],[loading,point],[lip,bend],[innerX(bend),bend]],()=>dock,'walk')
  g.side([lip,dock,bend],[loading,dock,point],1.34)
  const stations=divisions(bend,tail,2.2,[26.84])
  g.run(stations,innerX,curbX,highWalk,'walk',true)
  g.skirt(stations.map(v=>[curbX(v),v]),highWalk,1.28)
  g.skirt([[innerX(tail),tail],[curbX(tail),tail]],highWalk,.542)
  // The loading dock is not a ramp. The cross stair is cut out of
  // the south-east corner of the slab and descends towards the annex.
  const {top,bottom,start,end,n,low}=dockSteps
  const east=annex.west+.135
  g.polygon([[loading,-.18],[east,-.18],[east,start],[top,start],
    [top,end],[loading,end]],()=>dock,'walk')
  g.skirt([[loading,point],[loading,end],[top,end],[top,start],[east,start]],()=>dock,1.35)
  for(let i=0;i<n;i++){
    const a=lerp(top,bottom,i/n),b=lerp(top,bottom,(i+1)/n)
    const y=lerp(dock,low,(i+1)/n)
    g.run([a,b],()=>start,()=>end,()=>y,'step')
    g.side([b,y,start],[b,y,end],(dock-low)/n+.012)
    g.side([a,y,end],[b,y,end],.964)
  }
  g.polygon([[bottom,start],[east,start],[east,end],[bottom,end]],()=>low,'gutter')
  let prev:XYZ[]=[]
  const outer=51.654
  for(let i=5;i<rows.length;i++){
    const [v,,,c,y]=rows[i]
    const apron:XYZ[]=[
      [loading,y,v],[28.276,i===5?low:lerp(y,c,.32),v],[33.62,9.042+.0087*(tail-v),v],
      [37.32,9.119+.0123*(tail-v),v],[44.67,9.227+.0063*(tail-v),v],[outer,9.58-.022*(v-end),v],
    ]
    if(i===5)apron[2][1]=9.216
    if(i>5)for(let j=1;j<apron.length;j++){
      g.patch(prev[j-1],prev[j],apron[j],apron[j-1],'stall')
      if(i===rows.length-1)g.side(apron[j-1],apron[j],.47,'gutter')
      if(j===apron.length-1)g.side(prev[j],apron[j],.49)
    }
    prev=apron
  }
  return g
}
export const yard=drive()
// The two inventory centroids are on mechanical plant. Both recent
// orthophotos show a service enclosure here. In a 3.45 m radius, 337
// returns above the yard stop below 12.72 m, far short of either crown.
export function reinesTrees(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if((x===-18&&z===180)||(x===-13&&z===170))trees.splice(i,1)
  }
}
export const plantYard={a:36.97,b:51.514,v:25.5,d:39.514}
export const rearBarriers:{path:XY[],top:number}[]=[
  {path:rect(plantYard.a,plantYard.v,plantYard.b,plantYard.d),top:11.84},
  {path:rect(loading,point,loading+.228,24.99),top:10.973},
  {path:[[curbX(bend)-.168,bend],[curbX(31.3)-.168,31.3],
    [curbX(31.3),31.3],[curbX(bend),bend]],top:10.967},
  {path:[[curbX(bend),bend-.16],[loading,point-.16],
    [loading,point],[curbX(bend),bend]],top:10.967},
]
export function yardLevel(x:number,z:number){
  if(x< -62||x>2||z<154||z>222)return
  return yard.level(...metric(reinesGrid,x,z))
}
export function belowYard(x:number,z:number,raw:number){
  if(x< -64||x>4||z<152||z>224)return raw
  const [u,v]=metric(reinesGrid,x,z)
  if(u<innerX(v)-1.6||u>53.16||v< -1.68||v>tail+1.42)return raw
  if(u>=curbX(v)-1.46&&v>curbZ(u)-1.46&&
    (u<loading+1.46||v>dockSteps.start-1.5)){
    const base=v<7?8.85:v<20?8.85+.0145*(v-7):v<27?9.024:9.024-.012*(v-27)
    const east=clamp((u-32)/20)
    return Math.min(raw,base-.128+east*.29)
  }
  if(u<30.41)return Math.min(raw,highWalk(u,v)-.215)
  return raw
}
