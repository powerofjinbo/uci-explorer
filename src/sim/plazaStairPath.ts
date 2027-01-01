import {nearPlaza} from '../world/plazaSite'
import {middle,plazaTowers,stairPoint} from '../world/plazaStairPlan'
import {plan,plazaGrid} from '../world/surveySites'
import type {Footpoint} from './watsonPath'

type Stop=Required<Footpoint>
type Clear=(a:Footpoint,b:Footpoint)=>boolean
type Search=(a:Footpoint,b:Footpoint)=>Footpoint[]|undefined

// Multiple turns occupy the same grid cell. Mark a point on each
// landing and swing a little wider around the projecting glazed corner.
// For searches from the opposite side of the garden, approach in
// front of each opening. Leave room to turn beyond the handrail ends.
const towers=plazaTowers.map(t=>{
  const q=t.turns[0]
  const [x,z]=q.k===-3?plan(plazaGrid,...stairPoint(q,-middle,-3.661))
    :plan(plazaGrid,...stairPoint(q,-3.457,-middle))
  return [{x,z,y:t.entry},...t.turns.map(q=>{
    const turn=q.bridge?1.52:middle
    const [x,z]=plan(plazaGrid,...stairPoint(q,-turn,-turn))
    return {x,z,y:q.y}
  })]
})

function join(stops:Stop[],p:Footpoint,clear:Clear,enter:boolean){
  let best=17,index=-1
  if(p.y==null)return index
  for(const [i,stop] of stops.entries()){
    const dy=p.y-stop.y
    if(Math.abs(dy)>1.06)continue
    const cost=(p.x-stop.x)**2+(p.z-stop.z)**2+dy*dy*2
    if(cost<best&&(enter?clear(p,stop):clear(stop,p))){
      index=i
      best=cost
    }
  }
  return index
}

export function plazaStairRoute(from:Footpoint,to:Footpoint,clear:Clear,search:Search){
  if(from.y==null||to.y==null||Math.abs(from.y-to.y)<.32||
    !nearPlaza(from.x,from.z)&&!nearPlaza(to.x,to.z))return
  for(const stops of towers){
    let i=join(stops,from,clear,true),j=join(stops,to,clear,false)
    if(i<=1&&j<=1)continue
    let approach:Footpoint[]=[],finish:Footpoint[]=[to]
    if(i<0){
      const path=search(from,stops[0])
      if(!path)continue
      i=0
      approach=path.slice(0,-1)
    }else if(j<0){
      // Sample from the selected point on the ground in either direction.
      // The grid interval is close to the clearance at a handrail return.
      const path=search(to,stops[0])
      if(!path)continue
      j=0
      finish=[...path.slice(0,-1).reverse(),to]
    }
    const between=i<=j?stops.slice(i,j+1):stops.slice(j,i+1).reverse()
    const route:Footpoint[]=[]
    let prev=from
    for(const p of [...approach,...between,...finish]){
      if(!clear(prev,p)){route.length=0;break}
      if(Math.hypot(prev.x-p.x,prev.z-p.z)>.01)route.push(p)
      prev=p
    }
    if(route.length)return route
  }
}
