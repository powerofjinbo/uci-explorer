import type {Section} from './construction'
import type {BankPlant} from './flowerBanks'
import {BUFF_BLOCK,EXPOSED,MULCH,GLAZED_TILE} from './mesh'
import {studentMainGrid,plan} from './surveySites'
import {strip,type Grade} from './studentDockPaving'
import {dockEast,dockWest,storeSet,driveGrade,plantingEdge,walk,lowZ,lot} from './studentDockGrade'
import {bedStations,bedKnee,bedLeft,bankFold,bankRear,bankY,bankStart,vergeY} from './studentDockBeds'

// Build the continuous planting surface above the retaining wall and
// return the coping around the flared mouth. Do not bridge the asphalt.
const kerb='#c2ae91',unit='#b49b78',soil='#68513c',reveal='#795341'
export const lipHeight=(x:number)=>Math.max(bankY(x,plantingEdge)+.063,driveGrade(x,plantingEdge)+.158)

function wall(t:Section){
  const xs=[bedKnee,...lot.x.filter(x=>x>bedKnee&&x<dockEast),
    14.48,24.393,29.207,dockEast].sort((a,b)=>a-b)
  const z=plantingEdge,v=z-.257
  const cap:Grade=x=>lipHeight(x)
  for(let j=1;j<xs.length;j++){
    const x=xs[j-1],u=xs[j],a=lipHeight(x)-.132,b=lipHeight(u)-.132
    const p=t.at(x,a,z),q=t.at(u,b,z)
    t.g.quad(t.at(u,-5.951,z),q,p,t.at(x,-5.951,z),unit,BUFF_BLOCK,u-x,5.95+(a+b)*.5)
    strip(t,x,u,()=>v-.046,()=>z+.043,cap,kerb,EXPOSED,[],3.835,.135)
    if(j<2)continue
    const h=driveGrade(x,z)-.088
    t.box(x,(a+h)*.5,z+.006,.027,a-h,.015,reveal)
    if(a-h>.839){
      t.box(x,h+.683,z+.011,.226,.179,.043,'#87614a',GLAZED_TILE)
      t.box(x,h+.689,z+.038,.098,.082,.033,'#434039')
    }
  }
  t.block(dockEast-.023,dockEast+.277,-5.956,lipHeight(dockEast),-36.413,z,unit,BUFF_BLOCK)
  t.block(dockEast-.065,dockEast+.301,lipHeight(dockEast),lipHeight(dockEast)+.095,-36.34,z+.024,kerb)
}

export function loadingBank(t:Section){
  const arc=Array.from({length:13},(_,i)=>bedLeft+(bedKnee-bedLeft)*((i+1)/14)**2)
  for(const [a,b] of [[bedLeft,dockEast],[dockEast+.001,storeSet]]){
    const cuts=[...arc,...bedStations]
    // Closely spaced samples around the arc keep the rear edge on the
    // same curve as the mouth cut in the yard.
    const ends=(x:number)=>bankRear(Math.min(b,Math.max(a,x)))
    const grade:Grade=(x,z)=>bankY(Math.min(b,Math.max(a,x)),z)
    for(let i=0;i<7;i++){
      const offset=(x:number,k:number)=>{
        const start=bankStart(x),end=ends(x),fold=bankFold(x)
        return k<=4?start+(fold-start)*k/4:fold+(end-fold)*(k-4)/3
      }
      strip(t,a,b,x=>offset(x,i),x=>offset(x,i+1),grade,soil,MULCH,cuts,1.327,0,false)
    }
  }
  // Follow the flare with a separate low curb up to the retaining wall.
  const first=walk(bedLeft),last=bankRear(bedLeft)
  for(let i=0;i<7;i++){
    const a=first+(last-first)*i/7,b=first+(last-first)*(i+1)/7
    strip(t,bedLeft,bedLeft+.189,()=>a,()=>b,(_x,z)=>driveGrade(bedLeft,z)+.159,
      kerb,EXPOSED,[],1,.73)
  }
  const edge=(x:number)=>bankRear(x)
  const y:Grade=(x,z)=>driveGrade(x,z)+.163
  strip(t,bedLeft,bedKnee,x=>edge(x)-.155,edge,y,kerb,EXPOSED,arc,.407)
  wall(t)
}

export function loadingPlants(plants:BankPlant[]){
  const add=(u:number,v:number,w:number,d:number,h:number,base:number,hedge=true)=>{
    const [x,z]=plan(studentMainGrid,u,v)
    const f=Math.sin(6.52*u-2.752*v)
    plants.push({x,z,w,d,base,top:h,yaw:studentMainGrid.angle+.133*f,low:true,flower:0,
      light:.704+.081*f,hedge,relative:true})
  }
  for(let j=0;j<41;j++){
    const z=-40.929+.697*j
    if(z>lowZ-.388)break
    const x=dockWest-.669+.061*Math.sin(5.74*j)
    add(x,z,.88,1.187,.75+.121*Math.sin(6.714*j),vergeY(z)-.036)
  }
  for(let i=0;i<43;i++){
    const x=bedKnee+.264+i*.545,z=plantingEdge-.595
    add(x,z,.948,.831,.695+.157*Math.sin(i*1.347),bankY(x,z)-.039)
  }
  for(let i=0;i<50;i++){
    const x=bedLeft+.535+i*.696,z=walk(x)+.669
    add(x,z,1.125,.852,.481+.138*Math.cos(i*1.977),bankY(x,z)-.048)
    if(i%3===1)continue
    const a=z+1.445+.506*Math.sin(7.314*i)
    add(x,a,1.134,1.255,1.058+.338*Math.cos(i*2.167),bankY(x,a)-.073,false)
  }
}
