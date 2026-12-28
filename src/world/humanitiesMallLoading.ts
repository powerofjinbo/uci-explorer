import type {Section} from './construction'
import {ALUMINUM,EXPOSED,FORMED,SANDED,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {aisle,line,type Station} from './humanitiesMallPlan'
import {corridor,dockDeck,dockEnd,dockStair,driveway,rampLip,serviceHeight} from './humanitiesMallBay'
import {mallGrade} from './humanitiesMallSite'
import {course,guard} from './humanitiesMallWalls'

const stone='#c9b8a1',wall='#b6957f',paint='#d8d6bb',steel='#6d736e'
function retaining(s:Section){
  // Continue the bridge's retaining wall as far as the five risers.
  s.block(aisle-.231,aisle+.052,-1.74,1.543,0,dockStair.v,wall,FORMED)
  s.block(aisle-.268,aisle+.069,1.542,1.642,0,dockStair.v,stone,SANDED)
  const lip:Station[]=[[dockEnd,-13.981,-1.23],[dockEnd,-3.973,-1.128],[dockEnd,.39,-1.027],
    [dockEnd,5.75,-.913],[dockEnd,10.817,-.813]]
  course(s,lip,.17,-.619,0,stone,EXPOSED)
  const turn:Station[]=[[-7.989,-14.436,-.648],[-10.484,-14.42,-.849],[-15.003,-13.594,-1.504]]
  course(s,turn,.194,-1.531,0,'#b8a184',FORMED)
  for(const k of [0,2]){
    const edge=driveway.map(row=>row[k])
    course(s,edge,.183,-.583,.132,'#c2b59f',EXPOSED)
    course(s,edge,.204,.132,.162,'#c8b59b')
  }

  const walk=corridor.map((z):Station=>[rampLip-.091,z,serviceHeight(z)])
  course(s,walk,.211,-.988,.105,wall,FORMED)
  course(s,walk,.224,.105,.149,stone,EXPOSED)
  guard(s,walk.slice(2),1.093,4,steel)
  const dock=dockDeck.slice(1,7).map(([x,z,h]):Station=>[x,z+.03,h])
  dock.push([-10.421,12.342,-.118])
  course(s,dock,.247,-1.387,.092,wall,FORMED)
  course(s,dock,.273,.092,.125,stone,EXPOSED)
  guard(s,dock,1.046,5,steel)

  const {x,end,v,z,lo,hi,count}=dockStair
  const edges=line(x,end,count-1)
  for(const d of [v+.081,z-.073]){
    const flight:Station[]=[[x-.441,d,lo],[x,d,lo+(hi-lo)/count],[end,d,hi],[end+.427,d,hi]]
    guard(s,flight,.887,2,steel)
    for(const a of [flight[0],flight[3]])s.pipe([a[0],a[2]+.89,d],[a[0],a[2]+.64,d],.026,steel)
    for(const [j,a] of edges.entries()){
      const h=lo+(hi-lo)*(j+1)/count
      s.box(a+.048,h+.003,d===v+.081?v+.791:v+.263,.049,.006,d===v+.081?.919:.149,'#ab9c65')
    }
  }
}

function serviceYard(s:Section){
  const mark=(a:XY,b:XY,w=.108,tint=paint,dy=.008)=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1])
    const xy=(t:number,k:number):XYZ=>{
      const x=a[0]+(b[0]-a[0])*t-(b[1]-a[1])*k*w/l
      const z=a[1]+(b[1]-a[1])*t+(b[0]-a[0])*k*w/l
      const h=mallGrade.level(x,z)!
      return s.at(x,h+dy,z)
    }
    const n=Math.ceil(l/1.516)
    for(let i=1;i<=n;i++){
      const p=(i-1)/n,q=i/n
      s.g.quad(xy(p,-.5),xy(p,.5),xy(q,.5),xy(q,-.5),tint)
    }
  }
  for(let i=0;i<=12;i++){
    const x=-27.691+i*1.299
    mark([x,-3.83],[x+1.269,-2.406])
  }
  for(const z of [3.072,5.851,7.212])mark([-15.948,z],[-10.673,z],.131)
  mark([-15.927,5.809],[-15.927,7.25],.131)
  for(let i=0;i<4;i++){
    const x=-15.864+i*1.246
    mark([x,7.081],[x+1.066,5.981],.143)
  }
  for(const [u,v] of [[-24.22,.185],[-15.32,-.932]]){
    const point=(x:number,z:number):XY=>[u-z,v+x]
    for(const t of [-.615,.615]){
      mark(point(-.644,t),point(.644,t),.107)
      mark(point(t,-.644),point(t,.644),.108)
    }
    for(let i=0;i<16;i++){
      const a=(k:number)=>point(-.119+.294*Math.cos(k),.131+.29*Math.sin(k))
      mark(a(.429+i*.284),a(.721+i*.284),.082)
    }
    mark(point(-.116,-.298),point(-.068,.009),.088)
    mark(point(-.083,-.02),point(.181,-.02),.084)
    mark(point(.175,-.02),point(.328,.212),.081)
    mark(point(-.176,-.433),point(-.175,-.385),.146)
  }
  for(const v of [-1.741,3.121]){
    const y=mallGrade.level(-11.248,v)!
    s.box(-11.248,y+.048,v,.156,.162,1.741,'#bfb8a8',EXPOSED)
    s.box(-11.248,y+.131,v,.12,.037,1.642,'#cbbea7',SANDED)
  }
  for(const [x,z] of [[-13.063,7.941],[-13.21,9.953]]){
    const y=mallGrade.level(x,z)!
    const p=s.turn(x,z)
    for(const a of [-1.336,1.336])for(const b of [-.538,.538])p.box(a,y+.111,b,.149,.227,.161,'#343532')
    p.box(0,y+.732,0,3.11,1.167,1.451,'#787368',ALUMINUM)
    p.box(0,y+1.414,0,3.182,.209,1.518,'#514f4d',ALUMINUM)
    for(const a of [-1.444,-.718,0,.718,1.444])p.box(a,y+.83,0,.052,.936,1.501,'#878175',ALUMINUM)
    for(const a of [-.792,.792])p.box(a,y+1.536,0,1.54,.078,1.527,'#545452',ALUMINUM)
  }
}
export function loading(s:Section){
  retaining(s)
  serviceYard(s)
}
