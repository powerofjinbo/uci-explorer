import {gateGarden} from './studentGateGarden'
import {balconyPlanting} from './studentBalcony'
import {maGarden} from './studentAtriumGarden'
import {dohenyBeds} from './studentDohenyGarden'
import {diningPots} from './studentFood'
import {cafeGarden} from './studentCafeGarden'
import {hillPots} from './studentBookCourt'
import {loadingPlants} from './studentDockLandscape'
import {streetGarden} from './studentStreetGarden'
import type {BankPlant} from './flowerBanks'
import {studentGrid,studentMainGrid,metric,plan} from './surveySites'
import {westY as floor} from './studentSouthPlan'
import {steelFrames,westTrellisX,westTrellisZ} from './studentPergolas'
import {terraceY} from './studentSouthPlan'
import {flights,flightY} from './studentSite'

export function studentGarden(list:BankPlant[],rng:()=>number){
  streetGarden(list,rng)
  loadingPlants(list)
  gateGarden(list)
  balconyPlanting(list)
  function shrub(u:number,v:number,y:number,w:number,h:number,bloom=0,clipped=true){
    const [x,z]=plan(studentGrid,u,v)
    list.push({x,z,w,d:w*(.784+.229*rng()),base:y,top:h,yaw:rng()*6.283,
      low:true,flower:bloom,light:.696+.348*rng(),hedge:clipped})
  }
  for(let x=20.445;x<74.761;x+=.491){
    const tall=1.209+.108*Math.sin(x*.281)
    shrub(x,49.679+.073*rng(),floor-.134,1.202+.173*rng(),tall+.069*rng())
  }
  for(let z=27.934;z<40.3;z+=.476){
    const f=flights.findIndex(p=>p.landing>=z)
    if(f<0)continue
    const a=flights[f].start
    const x=a-.665
    if(z<=flights[f].to){
      const level=flightY(f+Math.min(1,(z-flights[f].from)/(flights[f].to-flights[f].from)))
      shrub(x,z,Math.max(floor-.128,level-.543),1.062,1.126+.314*rng(),rng()>.84?.205:0,false)
    }
  }
  const vine=(u:number,v:number,y:number,t:number,red:boolean)=>{
    const column=(a:number,b:number,h:number,w:number,d:number,col:number)=>{
      const [x,z]=plan(studentGrid,a,b)
      list.push({x,z,w,d:w*.94,base:h,top:d,yaw:rng()*Math.PI,low:false,
        light:.683+.285*rng(),flower:col,relative:true})
    }
    const start=rng()*6.28
    for(let j=0;j<6;j++){
      const a=j*.946+start
      const h=y+.494+(t-y-.698)*j/6
      if(j===2&&rng()>.5)continue
      const r=j<3?.317:.464
      column(u+.158*Math.cos(a),v+.157*Math.sin(a),h,r+.176*rng(),.528+.331*rng(),red&&j>2?.754+.217*rng():.136)
    }
    for(let j=0;j<3;j++){
      const a=j*2.326+rng()
      const h=t-.478+.138*j
      column(u+.262*Math.cos(a),v+.267*Math.sin(a),h,.627+rng()*.372,.496+.251*rng(),red?.672+.31*rng():.156)
    }
  }
  for(const [u,v] of diningPots)vine(u,v,-.104,1.793,false)
  for(const [u,v] of hillPots){
    const [a,b]=metric(studentGrid,...plan(studentMainGrid,u,v))
    vine(a,b,.152,3.007,false)
  }
  cafeGarden(list,rng)
  for(const [u,v] of [[51.84,56.659],[56.28,56.671],[65.45,56.734]]){
    const [x,z]=metric(studentGrid,...plan(studentMainGrid,u,v))
    vine(x,z,-.09,2.695,true)
  }
  for(const x of steelFrames){
    for(const sign of [-1,1]){
      vine(x+sign*2.184,4.433,terraceY,3.461,sign===1)
      vine(x+sign*2.184,7.237,terraceY,3.336,sign===-1)
    }
  }
  for(const [j,v] of westTrellisZ.entries()){
    for(let i=0;i<westTrellisX.length;i++){
      if((i+j)%2===0)vine(westTrellisX[i],v,floor,floor+3.68-(j===2?.503:0),true)
    }
  }
  for(let j=0;j<4;j++){
    const x=-9.743+j*2.237,z=32.215+.436*rng()
    for(let k=0;k<3;k++)shrub(x+.258*rng(),z+.489*k,floor-.174,1.398+.568*rng(),1.133+.265*rng(),0,false)
  }
  dohenyBeds(list,rng)
  maGarden(list)
}
