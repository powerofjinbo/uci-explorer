// Five reversing runs below the north pavilion. The outside paths follow
// circles. The two return legs are straight. Their different alignments
// give the planted strips between them a pronounced taper.
import type {MallGrade} from './humanitiesMallGrade'
import {hub,type Station} from './humanitiesMallPlan'
import {stairFoot,stairRight} from './humanitiesMallWalk'

const x=[29.94,32.34,34.6,36.9,39.3,41.65,43.7,45.27,47.04]
const levels=[-4.36,-4.94,-5.471,-6.027,-6.54,-7.092]
function turn(u:number,k:number){
  const r=[84.84,0,91.26,0,97.58][k]
  return r?hub[1]-Math.sqrt(r*r-(u-hub[0])**2):.324*(u-32)-(k===1?.61:7.41)
}
function row(k:number,side:number){
  return x.map((u,j):Station=>{
    const v=turn(u,k)
    const delta=Math.min(.851,(turn(u,k-(k%2?1:0))-turn(u,k+(k%2?0:1))-.203)*.5)
    const half=k===4?.857:delta
    const t=Math.min(1,Math.max(0,(u-x[1])/(x[x.length-2]-x[1])))
    const f=k%2?t:1-t
    const h=levels[k]+(levels[k+1]-levels[k])*f
    return [u,v+side*half,h+(j>1&&j<7?.009*side:0)]
  })
}
export const rampPaths=levels.slice(0,5).map((_,k)=>({low:row(k,-1),high:row(k,1)}))
export const rampEdges=[0,2,4].map(k=>rampPaths[k].high)
export const rampBanks:{left:Station[],right:Station[]}[]=[]
export const rampStart:Station[]=[
  [...stairFoot,-3.8],[27.89,5.863,-3.842],[29.94,6.04,-3.893],[32.34,6.42,-3.942],
  [34.6,6.917,-3.99],[36.9,7.392,-4.053],[39.3,7.967,-4.127],[41.65,8.588,-4.211],
  [43.7,9.137,-4.291],[45.27,9.66,-4.36],[47.04,10.46,-4.36],
]
export const rampExit:Station[]=[
  [...stairRight,-3.8],[27.89,9.037,-3.849],[29.94,8.786,-3.893],[32.34,8.756,-3.951],
  [34.6,9.08,-4.01],[36.9,9.383,-4.066],[39.3,9.895,-4.137],[41.65,10.55,-4.229],
  [43.7,11.066,-4.289],[45.27,11.515,-4.36],[47.04,12.365,-4.37],
]
const bank=(a:Station[],b:Station[],f:MallGrade)=>{
  const left=a.map(([u,v,h],i):Station=>[u,v,Math.max(h,b[i][2])-.079])
  const right=b.map(([u,v],i):Station=>[u,v,left[i][2]])
  f.strip(left,right,'earth')
  rampBanks.push({left,right})
}
export function northernRamps(f:MallGrade){
  // North end of the accessible walk. A narrow planting strip follows
  // the rear wall of the pavilion above the end of the last run.
  const end=rampPaths[4].low
  f.strip(end.slice(0,3),[[29.94,-15.53,-7.114],[32.34,-15.29,-7.117],[34.6,-15.035,-7.098]],'walk')
  f.strip(rampStart,rampExit,'walk')
  for(const [k,{low,high}] of rampPaths.entries()){
    f.strip(low,high,'walk')
    if(!k)continue
    const next=rampPaths[k-1].low
    const a=k%2?0:7
    f.strip(next.slice(a,a+2),high.slice(a,a+2),'walk')
    const select=(r:Station[])=>k%2?r.slice(1):r.slice(0,8)
    bank(select(next),select(high),f)
  }
  const back=rampStart.slice(2)
  const front=rampPaths[0].high
  f.strip(back.slice(7),front.slice(7),'walk')
  bank(back.slice(1,8),front.slice(1,8),f)
  f.strip(back.slice(0,2),[[29.94,3.18,-3.873],[32.34,3.19,-3.934]],'walk')
  f.strip(rampStart.slice(0,3),[[stairFoot[0],3.382,-3.827],[27.89,3.382,-3.859],[29.94,3.18,-3.873]],'walk')
  f.strip([[29.94,3.18,-3.873],[32.34,3.19,-3.934]],front.slice(0,2).map(([u,v]):Station=>[u,v,-3.943]),'curb')
  const edge:Station[]=[
    [29.94,3.18,-3.873],...rampPaths.flatMap(({high,low})=>[high[0],low[0]]),
    [29.94,-15.53,-7.114],
  ]
  const wall=edge.map(([u,v,h]):Station=>[u-1.86,v,h])
  wall[0]=[28.08,3.358,-3.856]
  wall[1][2]=-4.11
  wall[2][2]=-4.899
  f.strip(edge,wall,'earth')
}
