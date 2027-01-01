import {ShapeUtils,Vector2} from 'three'
import type {Luminaire} from './siteField'
import {Section} from './construction'
import {crawfordHallGrid,plan,type XY} from './surveySites'
import {ALUMINUM,CONCRETE,EXPOSED,LIGHT,MOWN,MULCH,SANDED,TERRACE_PAVING,type Batch} from './mesh'
import {courtyardTable,umbrella} from './terraceFurniture'
import {courtyardLamps,garden,southGarden,westTables} from './crawfordSite'
import {lampBanks} from './aquaticsPlan'
import {deck,linkU} from './crawfordHallPlan'
import {first,inner,last} from './crawfordGrade'

function planting(s:Section,ring:XY[],y:number){
  const shape=ring.map(q=>new Vector2(...q))
  const points=ring.map(([a,b])=>s.at(a,y,b))
  for(const [i,j,k] of ShapeUtils.triangulateShape(shape,[]))
    s.g.tri(points[i],points[k],points[j],'#655037',MULCH)
  s.edges(ring,(t,_,w)=>{
    t.box(w/2,(y+deck)/2,0,w+.068,y-deck+.051,.138,'#b6ab94',EXPOSED)
    t.box(w/2,y+.043,0,w+.119,.057,.182,'#d0c2ac',SANDED)
  })
}

const lampTop=5.445
export function courtyardLights():Luminaire[]{
  const poolLights=lampBanks.map(([u,v])=>{
    const [x,z]=plan(crawfordHallGrid,u,v-.347)
    return {x,z,y:14.522,reach:17.42,intensity:.294}
  })
  return poolLights.concat(courtyardLamps.map(([u,v])=>{
    const [x,z]=plan(crawfordHallGrid,u,v)
    return {x,z,y:lampTop-.044,reach:6.422,intensity:.496}
  }))
}
function lamps(s:Section,detail:boolean){
  for(const [u,v] of courtyardLamps){
    s.post(u,deck,v,.086,lampTop-deck-.194,'#514d46',detail?9:5,.054,ALUMINUM)
    s.post(u,lampTop-.204,v,.103,.167,'#f6e6c8',detail?10:5,.146,LIGHT)
    s.post(u,lampTop-.044,v,.219,.075,'#55504b',detail?10:5,.102,ALUMINUM)
    if(!detail)continue
    s.post(u,deck,v,.123,.36,'#716c66',10,.093,ALUMINUM)
    s.post(u,deck,v,.165,.056,'#4e4944',10,.15,ALUMINUM)
    s.post(u,lampTop-.306,v,.067,.118,'#59534f',10,.125,ALUMINUM)
    for(const d of [-.084,.084])s.box(u+d,lampTop-.104,v,.012,.215,.014,'#544a3d',ALUMINUM)
  }
}

// A stepped chevron pattern separates the lighter crosswalk from
// the two darker seating areas. The east court has rectangular pours.
function paving(s:Section,detail:boolean){
  const h=deck+.008
  const line=(a:number,b:number,v:number,d:number,w=.017)=>s.run(a,v,b,d,h+.002,w,.004,'#8b796d')
  const drain=(u:number,v:number)=>{
    s.box(u,h+.003,v,.424,.012,.579,'#575349',ALUMINUM)
    if(detail)for(let i=0;i<9;i++)s.box(u,h+.015,v-.234+i*.059,.401,.012,.024,'#8a8474',ALUMINUM)
  }
  const pitch=.29
  const turn=(x:number)=>x< -22.3?20.15+(x+24.94)*1.049:x< -14?22.74+(x+22.3)*.386:26.057+(x+14)*.073
  const a=-27.976
  s.lid(-inner,a,first,last,h,'#ae8e74',TERRACE_PAVING)
  s.lid(a,-25.18,first,last,h,'#ddbaa1',TERRACE_PAVING)
  for(let i=0;i<67;i++){
    const x=-25.18+i*pitch,d=Math.min(-linkU,x+pitch)
    const z=turn(x)+(.34*Math.abs(3-i%6))
    const r=Math.max(29.745,55.685-z)
    s.lid(x,d,z,r,h,'#dabba0',TERRACE_PAVING)
  }
  s.lid(6.926,28.16,31.63,last,h,'#587b43',MOWN)
  s.lid(linkU,7.732,first,31.63,h,'#71904c',MOWN)
  s.lid(linkU,28.16,first,18.043,h,'#9e856c',EXPOSED)
  s.lid(28.16,inner,first,last,h,'#a98068',TERRACE_PAVING)
  s.lid(7.732,28.16,18.043,31.63,h,'#c9bea5',CONCRETE)
  for(const u of [-24.092,23.066]){
    drain(u,24.86)
    drain(u,31.145)
  }
  if(!detail)return
  for(let i=1;i<6;i++){
    const u=7.732+i*3.405
    line(u,18.09,u,31.63)
  }
  for(const v of [21.494,24.927,28.325,31.621])line(7.748,v,28.156,v)
  for(const v of [20.793,24.109,26.644,29.248,31.575,34.178,37.114]){
    line(-inner,v,-27.986,v)
    line(28.184,v,inner,v)
  }
  // Ribbed entry mats in the shade at the end of the gym.
  for(const u of [-27.21,-25.778]){
    s.box(u,h+.016,18.712,1.324,.027,1.465,'#494747')
    for(let i=0;i<14;i++)s.box(u,h+.035,18.081+.099*i,1.29,.011,.032,'#605f5b')
  }
}
export function crawfordYard(g:Batch,detail:boolean){
  const s=new Section(g,crawfordHallGrid)
  paving(s,detail)
  planting(s,garden,1.518)
  planting(s,southGarden,1.466)
  lamps(s,detail)
  for(const [i,[u,v]] of westTables.entries()){
    if(detail){
      courtyardTable(s,u,deck+.009,v,.456+i*.439,()=>deck+.009)
      umbrella(s,u,deck+.009,v,1.284,.464+.117*i,'#283451',0,false,2.918)
    }else{
      s.post(u,deck,v,.048,2.823,'#464a4c',5)
      s.post(u,deck+.671,v,.555,.09,'#848986',8)
      s.post(u,deck+2.306,v,1.284,.539,'#273455',8,.075)
    }
  }
}
