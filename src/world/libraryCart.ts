import {Section} from './construction'
import {ALUMINUM,EXPOSED,MULCH,SANDED,type Batch,type XYZ} from './mesh'
import {cap,paving,stripe} from './trevorCourtPaving'
import {gatewayGrid} from './gatewayRampPlan'
import {carts,kerb,lane,laneY,outer} from './libraryCartPlan'

const {near,far,high,end}=lane
const shell='#d1c4b0',trim='#e0d4c0',metal='#574b43'
const right=[209.12,211.5,215.8,219,223.2,227.5,230.14,high,end]
const y=(u:number,v:number)=>carts.level(u,v)!

// The uphill outside wall doubles as the low parapet at the cycle racks.
// Side cheeks of both flights bridge the cart lane, so the lower grade
// and the stairs can be walked through in the same coordinates.
function cheek(s:Section){
  const a=[180.32,185.7,188.314,195.44,202.13,209.12,...right.slice(1,-1)]
  const edgeY=(x:number)=>x<227.5?4.3+(227.5-x)*.06/41.8:y(x,near-.013)
  for(let i=1;i<a.length;i++){
    const x=a[i-1],u=a[i]
    if(i===1||i===3||i===5)continue
    const v=near-.035,h=edgeY(x),b=edgeY(u)
    cap(s,[x,h-.005,v],[u,b-.005,v],.096,2.892,'#b5aa99',SANDED)
    if(i>5){
      cap(s,[x,h+.954,v],[u,b+.954,v],.177,1.136,shell,SANDED)
      cap(s,[x,h+.99,v],[u,b+.99,v],.204,.064,trim,SANDED)
    }
  }
  for(let i=1;i<right.length;i++){
    const x=right[i-1],u=right[i],v=far+.075
    cap(s,[x,laneY(x)+.993,v],[u,laneY(u)+.993,v],.178,1.484,shell,SANDED)
    cap(s,[x,laneY(x)+1.032,v],[u,laneY(u)+1.032,v],.204,.059,trim,SANDED)
  }
  const wallY=(x:number)=>laneY(x)+.891
  for(const side of [-1,1]){
    const v=side>0?far-.096:near+.144,n=side>0?15:14
    const run=side>0?end-.128:high-.108
    s.pipe([209.3,wallY(209.3),v],[run,wallY(run),v],.022,metal,8)
    for(let j=0;j<=n;j++){
      const x=209.3+(run-209.3)*j/n
      s.box(x,wallY(x)-.03,v+side*.062,.032,.043,.139,metal,ALUMINUM)
      s.box(x,wallY(x)-.035,v,.031,.072,.033,metal,ALUMINUM)
    }
    for(const x of [209.3,run])s.pipe([x,wallY(x),v],[x,wallY(x),v+.131*side],.022,metal,8)
  }
  // Short guard between the stair openings, independently of the ramp.
  const from=195.44,to=202.13
  for(let i=0;i<=5;i++){
    const x=from+(to-from)*i/5
    s.box(x,edgeY(x)+.454,near-.094,.044,.958,.044,metal,ALUMINUM)
  }
  for(const h of [.394,.923])s.pipe([from,edgeY(from)+h,near-.094],[to,edgeY(to)+h,near-.094],.026,metal,8)
}

function rim(s:Section,pts:number[][]){
  const p=([x,z]:number[],delta:number):XYZ=>[x,y(x,z)+delta,z]
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i]
    cap(s,p(a,.084),p(b,.084),.172,.347,shell,EXPOSED)
    cap(s,p(a,.106),p(b,.106),.192,.052,trim,SANDED)
  }
}

export function libraryCartPath(g:Batch){
  const s=new Section(g,gatewayGrid)
  paving(s,carts,(_x,_z,f)=>f==='earth'?['#806646',MULCH]:f==='road'?['#bfb2a0',EXPOSED]:
    f==='stone'?['#b9af9d',EXPOSED]:['#c1b7a6',SANDED])
  cheek(s)
  const run=[227.5,229.45,231.85,high,end,236.72,239.1,kerb]
  const ends=[8.009,10,12.9,outer,near,far,19.64,22.34,24.5]
  rim(s,run.map(x=>[x,8.097]))
  rim(s,run.slice(0,5).map(x=>[x,outer-.086]))
  rim(s,ends.map(z=>[kerb-.083,z]))
  rim(s,ends.slice(3).map(z=>[end+.097,z]))
  // At 16.16 and 17.83, the edge height is intentionally discontinuous.
  for(let i=1;i<=34;i++){
    const x=lane.begin+(end-lane.begin)*i/34-.02
    stripe(s,carts,[x,near+.081],[x,far-.044],.014)
  }
  for(const x of [228.53,230.17,231.84,233.24])
    stripe(s,carts,[x,outer+.03],[x,near-.144])
}
