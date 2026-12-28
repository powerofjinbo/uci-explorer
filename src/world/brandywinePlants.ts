import {random} from './campus'
import type {BankPlant} from './flowerBanks'
import {plan,type XY} from './surveySites'
import {diningGrid} from './brandywineSite'
import {includes} from './plazaSite'
import {eastBeds} from './brandywineApproach'
import {filterBeds,recess} from './brandywineCascade'
import {cornerBed,lipBed,lowerGrade,outsideBed,sideBed,southPlanter,stairBeds} from './brandywineForecourt'
import {terraceBeds,terraces,terraceSoil} from './brandywineCommonsPlan'
import {gardenPavers,grating} from './brandywineGardenPlan'
import {brow,gardenBack,gardenEast,gardenFront,gardenY,northStudio,southStudio,stairLeft,upperRoof,wells} from './brandywinePlan'

function edgeDistance(p:XY[],x:number,z:number) {
  let best=Infinity
  for(let i=0,j=p.length-1;i<p.length;j=i++) {
    const [a,b]=p[i],dx=p[j][0]-a,dz=p[j][1]-b
    const t=Math.max(0,Math.min(1,(dx*(x-a)+dz*(z-b))/(dx*dx+dz*dz)))
    best=Math.min(best,Math.hypot(x-a-dx*t,z-b-dz*t))
  }
  return best
}

// Keep the existing campus trees. Plant only the low layers visible in
// the entry and terrace photographs, at their own finished soil levels.
export function brandywinePlants(list:BankPlant[]) {
  const rng=random(781126068)
  function at(a:number,b:number,y:number|undefined,w:number,h:number,flower=0) {
    if(y===undefined)throw new RangeError('Brandywine planting outside measured bed')
    const [x,z]=plan(diningGrid,a,b)
    list.push({x,z,base:y,relative:true,w,d:w*(.724+.232*rng()),top:h,
      yaw:6.283*rng(),low:!flower,flower,light:.74+rng()*.338})
  }
  type Scatter=(x:number,z:number,w:number)=>void
  function bed(ring:XY[],pitch:number,callback:Scatter) {
    const a=ring.map(p=>p[0]),b=ring.map(p=>p[1])
    const end=Math.max(...a),side=Math.max(...b)
    for(let u=Math.min(...a)+.41*pitch;u<end;u+=pitch){
      for(let v=Math.min(...b)+.38*pitch;v<side;v+=pitch*.913){
        const x=u+(.5-rng())*.52*pitch,z=v+(.5-rng())*.458*pitch
        if(!includes(ring,x,z))continue
        const w=Math.min(pitch*(.491+.51*rng()),edgeDistance(ring,x,z)*1.93)
        if(w>.289)callback(x,z,w)
      }
    }
  }
  for(const ring of [cornerBed,outsideBed,sideBed,lipBed]){
    bed(ring,1.542,(x,z,w)=>at(x,z,lowerGrade.level(x,z),w,.223+.318*rng()))
  }
  for(const ring of eastBeds)bed(ring,1.037,(x,z,w)=>at(x,z,lowerGrade.level(x,z),w,.247+.154*rng()))
  for(const ring of stairBeds) {
    bed(ring,.907,(x,z,w)=>{
      if(Math.hypot(x+35.463,z-44.426)<.658)return
      const pink=x< -33.98?x> -36.6:x< -28.455
      at(x,z,lowerGrade.level(x,z),w,pink?.558+.392*rng():.238+.395*rng(),pink?.873:0)
    })
  }
  for(const [x,z] of [[-34.49,44.195],[-34.963,43.469],[-29.438,43.642],[-28.624,43.31]])
    at(x,z,lowerGrade.level(x,z),1.229,.897,.953)
  for(let a=southPlanter.start+.42;a<31.803;a+=1.402) {
    const z=gardenFront(a)+.574+.99*rng()
    at(a,z,lowerGrade.level(a,z),.575+.518*rng(),.223+.33*rng())
  }
  terraces.forEach(([a,b,left,h],i)=>{
    const right=(i===3||i===7)?-4.277:stairLeft
    for(let v=left+.633;v<right-.28;v+=1.154){
      at((a+b)/2,v,h-.087,Math.min(.741+.377*rng(),b-a-.232),.427+.36*rng())
    }
  })
  terraceBeds.forEach((ring,i)=>bed(ring,i===5?.731:1.865,(x,z,w)=>{
    if(wells.some(([a,b])=>Math.hypot(x-a,z-b)<1.009+.519*w))return
    if(i===4&&gardenPavers.level(x,z)!==undefined)return
    at(x,z,terraceSoil,w,.217+.463*rng())
  }))
  for(const ring of [northStudio,southStudio]){
    bed(ring,2.549,(x,z,w)=>at(x,z,upperRoof,w*.932,.113+.122*rng()))
  }
  for(let u=brow+.73;u<gardenEast-.75;u+=2.194){
    for(let v=gardenBack(u)+.684;v<gardenFront(u)-.654;v+=1.653){
      const x=u+.649*(rng()-.5),z=v+.633*(rng()-.5),w=.487+.691*rng()
      if(z>gardenFront(x)-.53||z<gardenBack(x)+.298)continue
      if(x>grating.x-.61&&z<grating.front+.76)continue
      let clear=true
      for(let i=0;i<7;i++){
        const t=2*Math.PI*i/7
        if(gardenPavers.level(x+.53*w*Math.cos(t),z+.53*w*Math.sin(t))!==undefined){clear=false;break}
      }
      if(clear&&gardenPavers.level(x,z)===undefined)at(x,z,gardenY(x),w,.179+.431*rng())
    }
  }
  filterBeds.forEach((ring,i)=>bed(ring,i===0?.916:.782,(x,z,w)=>{
    // Leave the two short weirs in the narrow channel clear.
    if(i===2&&(Math.abs(z+9.861)<.374||Math.abs(z+8.791)<.355))return
    at(x,z,lowerGrade.level(x,z),w,.196+.28*rng())
  }))
  bed(recess,1.28,(x,z,w)=>at(x,z,lowerGrade.level(x,z),w,.361+.623*rng()))
}
