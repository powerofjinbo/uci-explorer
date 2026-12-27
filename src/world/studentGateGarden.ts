import type {BankPlant} from './flowerBanks'
import {plan,studentMainGrid} from './surveySites'
import {buildingPath,planter} from './studentBookApproach'
import {bookstoreSurface,laneEdge,wallX} from './studentLaneGrade'

// Keep the low growth below the long runs of glass. Centres are in
// the sloping strip, never on the adjoining sidewalk or nosing.
export function gateGarden(plants:BankPlant[]){
  const dot=(u:number,v:number,w:number,d:number,h:number,formal=false,bloom=0,y?:number)=>{
    const grade=y??bookstoreSurface(u,v)
    if(grade===undefined)throw RangeError('Plant outside shop bed')
    const [x,z]=plan(studentMainGrid,u,v)
    const light=.713+.088*Math.sin(4.213*u+3.614*v)
    const yaw=studentMainGrid.angle+.182*Math.cos(3.091*v+.594*u)
    plants.push({x,z,w,d,top:h,yaw,base:grade-.047,low:true,light,hedge:formal,relative:true,flower:bloom})
  }
  for(let j=0;j<25;j++){
    const a=j*2.39997
    const r=Math.sqrt(j+1)*.296
    dot(planter.x+r*Math.cos(a),planter.z+r*Math.sin(a),
      .687+.151*Math.sin(j*4.334),.781,.439+.131*Math.cos(a),false,j%5===0?.4:0,-1.17)
  }
  for(let j=0;j<28;j++){
    const x=42.007+j*.68,z=buildingPath(x)
    dot(x,z+.571,.985,.912,.474+.083*Math.sin(j*.631),true)
    for(let i=0;i<2;i++){
      const v=z+1.776+i*1.776+.241*Math.sin(j*5.127+i)
      if(v> -36.819||(j+2*i)%3===2)continue
      dot(x+.058*Math.cos(j),v,1.563,1.31,.618+.316*Math.cos(j*2.972+i*1.571))
    }
  }
  for(let j=0;j<74;j++){
    const z=-34.229+j*.771
    const x=z< -30.344?70.018:z< -14.45?69.687:z<6.2?70.563:z<16.864?71.115:71.918
    if(z<21.93)dot(x+.139*Math.sin(j*.11),z,1.017,1.224,.811+.241*Math.sin(2.145*j),z>5)
    if(z> -32&&z<22.336&&j%4!==2){
      const u=72.301+.107*Math.cos(j*1.884)
      dot(u,z,.939,1.28,.548+.297*Math.cos(1.718*j))
    }
    if(z> -29.871&&z< -15.36&&j%4!==0)
      dot(71.196,z+.157,1.532,1.494,1.179+.288*Math.cos(1.397*j))
  }
  for(let j=0;j<29;j++){
    const z=29.46+j*.771,x=wallX(z),d=laneEdge(z)-x-.141
    dot(x+.491,z,.836,1.184,.669+.162*Math.cos(j*.471),true)
    if(d>2.048&&j%4!==1)
      dot(x+d-.838,z,1.405,1.51,.977+.282*Math.cos(j*2.155))
  }
  for(const [x,z] of [[85.651,-34.614],[83.438,2.513],[83.476,10.138],[82.825,23.839]]){
    for(let j=0;j<7;j++){
      const a=x-1.601+.591*j,v=z+.265*Math.sin(2.499*j)
      dot(a,v,1.281,1.246,.585+.278*Math.cos(j*1.968),false,j%4===2?.314:0)
    }
  }
}
