import {vehicleDock} from './vehicleDock'
import {vehicleYard} from './vehicleYard'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE} from './mesh'
import {courtPaving} from './highBayPaving'
import {dock,stairs,stairTop,toe,vehicleField} from './vehicleSite'
import {bankEdge,edgeHeight,highEdge,lowEdge,retaining} from './vehicleWalk'

function stair(s:Section){
  const rail='#777676',l=stairs.start,r=dock.right
  for(let i=0;i<stairs.n;i++){
    const z=dock.turn+(i+1)*stairs.run
    s.lid(l,r,z-.062,z-.012,stairTop(i)+.003,'#e5d9ad')
  }
  for(const x of [l+.044,r-.047]){
    for(const z of [dock.turn-.227,toe+.217]){
      const y=z<toe?dock.high:dock.low
      s.box(x,y+.019,z,.122,.042,.107,rail,ALUMINUM)
      s.post(x,y,z,.023,.93,rail,7)
    }
    for(const [h,d] of [[.929,.029],[.503,.021]]){
      s.pipe([x,dock.high+h,dock.turn-.251],[x,dock.high+h,dock.turn],d,rail)
      s.pipe([x,dock.high+h,dock.turn],[x,dock.low+h,toe],d,rail)
      s.pipe([x,dock.low+h,toe],[x,dock.low+h,toe+.242],d,rail)
    }
  }
}

function coping(s:Section){
  const p=(u:number,n:boolean,h=0)=>s.at(u,edgeHeight(u)+h,n?bankEdge(u)-.018:lowEdge(u)+.018)
  for(let j=1;j<retaining.length;j++){
    const a=retaining[j-1],b=retaining[j]
    const c='#ded5c4'
    s.g.quad(p(a,true),p(a,false),p(b,false),p(b,true),c,CONCRETE)
    s.g.quad(p(a,false,-.065),p(b,false,-.065),p(b,false),p(a,false),c)
    s.g.quad(p(b,true,-.065),p(a,true,-.065),p(a,true),p(b,true),c)
  }
}

export function vehicleCourt(s:Section){
  const mark=courtPaving(s,vehicleField,()=>true)
  vehicleDock(s)
  vehicleYard(s)
  stair(s)
  coping(s)
  for(const v of [-11.48,-8.204,-4.939,-1.655,1.624]){
    mark([25.821,v],[31.541,v],.072,'#cbb573')
  }
  for(let i=0;i<=6;i++){
    const u=52.647+i*2.791
    mark([u,-8.637],[u,-4.267],.089,'#d9d8cd')
  }
  // The hatch is a short parallelogram between the bay and the turn.
  for(let i=0;i<5;i++){
    const u=49.605+i*.537,v=-8.062+i*.435
    mark([u,v],[u+.873,v-1.082],.094,'#d8d4bd')
  }
  mark([53.57,4.392],[65.174,4.392],.151,'#ae6053',.011)
  for(const u of [18.91,22.328,25.718,28.953,31.92,35.26,38.573,41.96,45.3,48.66,52,55.33]){
    mark([u,lowEdge(u)+.049],[u,highEdge(u)-.044],.017,'#948c81')
  }
}
