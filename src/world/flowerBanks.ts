import {airbGrid,plan as atAirb} from './surveySites'
import {educationPlanting} from './undergradGarden'
import {brandywinePlants} from './brandywinePlants'
import {adminGrid,bedHeight} from './administrationGrade'
import {bioStairPlants} from './bioStairBeds'
import {merageCampusPlants} from './merageCampusGarden'
import {musicMediaPlants} from './musicMediaGarden'
import {trevorCourtPlants} from './trevorCourtPlants'
import {artsServiceGarden} from './artsServiceGarden'
import {fillBed} from './gardenBeds'
import {beds as trailerBeds,trailerField} from './socialTrailerSite'
import {trailerGrid} from './surveySites'
import {artStudioPlants} from './artStudioGarden'
import {humanitiesMallPlants} from './humanitiesMallPlants'
import {athleticsGardenPlants} from './athleticsGardenPlants'
import {beallPlants} from './beallGarden'
import {kriegerGarden,hallGarden} from './humanitiesGarden'
import {engineeringCourtGarden} from './engineeringCourtGarden'
import {biologyGarden} from './bioThreeGarden'
import {engineeringLabGarden} from './engineeringLabGarden'
import {rockwellGarden} from './rockwellGarden'
import {mstbGarden} from './mstbGarden'
import {mstbVines} from './mstbVines'
import {labPlanting} from './labPlanting'
import {scienceGardens} from './scienceGardens'
import {servicesGarden} from './servicesGarden'
import {culturalGarden} from './culturalGarden'
import {studentGarden} from './studentGarden'
import {behaviorPlanting} from './behaviorGrove'
import {oneGarden} from './ecologyOneGarden'
import {croulGarden} from './croulGarden'
import {ecologyBanks} from './ecologyGrove'
import {plazaBeds} from './plazaGrove'
import {socialBeds} from './socialGarden'
import { pavilionBeds } from './pavilionGarden'
import { scienceBeds } from './scienceSite'
import { isebBeds } from './isebBeds'
import { engineeringBeds } from './engineeringBeds'
import {parkBeds} from './parkSurvey'
import { via } from './terraces'
import { random, TAU } from './campus'
import { ringOffset } from './parkApproach'

// The shield of tall red flowers faces Inner Ring. Ground on the uphill
// side rises more than a metre under the same crown. Keep the observed
// height of its top separate from the individual stem lengths.
// Each row gives u, v, approximate top elevation and the flowering fraction.
const outline=[
 [144.46,-28.55,2.418,.38],[143.9,-25.83,1.367,.95],
 [144.92,-23.47,1.576,.87],[144.34,-21.19,1.934,.48],
 [144.89,-18.96,2.212,.53],[145.24,-16.84,2.534,.69],
 [145.56,-14.45,3.069,.46],[145.42,-12.27,3.086,.82],
 [145.83,-10.28,3.124,.73],[146.44,-8.323,2.781,.94],
 [145.71,-6.011,3.012,.93],[146.15,-3.748,3.048,.97],
 [146.41,-1.762,2.929,.86],[146.82,.44,2.779,.74],
 [146.21,2.511,2.82,.72],[146.27,4.71,2.898,.82],
 [146.72,6.916,2.647,.96],[146.29,8.72,2.863,.76],
 [145.41,10.827,2.523,.65],[144.82,12.752,2.671,.29],
 [144.34,14.416,2.46,.45],[145.236,16.377,2.057,.26],
 [144.4,18.145,2.882,.37],[143.68,20.327,3.163,.37],
 [143.399,22.355,2.559,.68],[143.576,24.234,2.34,.75],
 [143.08,26.276,2.018,.43],[142.983,28.552,1.578,.22],
]
export type BankPlant={
  x:number
  z:number
  w:number
  d:number
  top:number
  yaw:number
  low:boolean
  flower:number
  gold?:boolean
  light:number
  ivy?:boolean
  hedge?:boolean
  trained?:boolean
  climber?:boolean
  elevated?:boolean
  base?:number
  relative?:boolean
}
function layout(){
  const plant:BankPlant[]=[]
  const rng=random(41821)
  function at(u:number,v:number,top:number,w:number,d:number,flower:number,low=false) {
    const [x,z]=via(u,v)
    plant.push({x,z,top,w,d,yaw:rng()*TAU,flower,low,light:.823+.343*rng()})
  }
  for(const [u,v,h,b] of outline){
    const r=(Math.abs(v)<15?3.036:2.653)
    at(u,v,h,r+.6*rng(),r+.304*rng(),b)
    // A lower cascade towards the asphalt, in front of the highest stems.
    const a=ringOffset(v)+4.184
    at(a+.658*rng()-.153,v+.28+.545*rng(),h-.358-.577*rng(),2.684+.543*rng(),2.602+.83*rng(),b*(.51+.467*rng()))
    if(Math.abs(v)<17.51)at(148.187+.19*rng(),v-.415,h-.199*rng(),2.464,2.26+.646*rng(),b*.543)
  }
  // The much shorter, silver-green thicket across the bicycle path.
  // The lawn wraps round its irregular lower edge.
  for(let j=-13;j<=15;j++){
    const v=2.009*j+.81*rng()
    const band=Math.sin(j*1.408)*.731
    const height=.61+.415*rng()+.38*Math.cos((j-6)*.923)
    const u=ringOffset(v)
    for(let k=0;k<3;k++){
      if(k===2&&(j<=-11||rng()<.198))continue
      const x=u-6.317-k*2.429+band+.41*rng()
      at(x,v-1.147*rng(),Math.max(.552,height+.341*rng()-.125*k),3.327+1.18*rng(),3.44+1.05*rng(),0,true)
    }
  }
  for(const [x,z,a,b,w,h] of parkBeds) {
    const n=Math.ceil(Math.hypot(a-x,b-z)/Math.min(1.11,w*.65))
    for(let i=0;i<=n;i++){
      const t=i/n
      plant.push({x:x+(a-x)*t,z:z+(b-z)*t,w:w*(.926+.082*rng()),d:w*(.891+.057*rng()),top:h*(.97+.071*rng()),yaw:rng()*TAU,low:true,hedge:true,light:.636+.136*rng(),flower:0})
    }
  }
  engineeringBeds(plant,rng)
  isebBeds(plant,rng)
  scienceBeds(plant,rng)
  pavilionBeds(plant,rng)
  socialBeds(plant,rng)
  plazaBeds(plant,rng)
  ecologyBanks(plant,rng)
  oneGarden(plant,rng)
  behaviorPlanting(plant,rng)
  studentGarden(plant,rng)
  croulGarden(plant,rng)
  culturalGarden(plant,rng)
  servicesGarden(plant,rng)
  scienceGardens(plant,random(417411))
  labPlanting(plant,random(517512))
  biologyGarden(plant,random(519519))
  mstbVines(plant,random(415))
  mstbGarden(plant,random(415415))
  rockwellGarden(plant,random(311311))
  engineeringLabGarden(plant,random(323323))
  engineeringCourtGarden(plant,random(321313))
  kriegerGarden(plant,random(600601))
  hallGarden(plant,random(601600))
  musicMediaPlants(plant)
  athleticsGardenPlants(plant)
  beallPlants(plant)
  humanitiesMallPlants(plant)
  artStudioPlants(plant)
  const ivy=random(203103)
  for(const bed of trailerBeds)fillBed(plant,ivy,trailerGrid,bed,
    (x,z)=>trailerField.level(x,z),{ivy:true,h:.248,spacing:.824,light:.763,skip:0})
  artsServiceGarden(plant)
  trevorCourtPlants(plant)
  merageCampusPlants(plant)
  bioStairPlants(plant)
  fillBed(plant,random(11128),adminGrid,[[-22.96,30.6],[-7.7,30.6],[-7.7,33.94],[-22.96,34.98]],
    bedHeight,{h:.328,spacing:.81,ivy:true,light:.86})
  brandywinePlants(plant)
  // The two borders start outside the ramp and leave the stair axis clear.
  const bloom=random(653653)
  for(const [u,v,dx,dz,count] of [[-50.627,3.463,-.026,.691,12],[-50.89,-.214,-.637,.003,7],[-51.354,3.18,-.69,.03,6]]){
    for(let i=0;i<count;i++){
      const [x,z]=atAirb(airbGrid,u+dx*i+.1*bloom(),v+dz*i+.11*bloom())
      plant.push({x,z,w:1.02,d:.887,top:.26+.14*bloom(),yaw:TAU*bloom(),low:true,
        light:.718+.254*bloom(),flower:.719+.213*bloom()})
    }
  }
  educationPlanting(plant,random(230233))
  return plant
}
export const bankPlants=layout()

// Share the solid part of the planting between collision and route planning.
// The end gaps connect both accessible approaches to Inner Ring.
export const bankLines=[
  ...parkBeds.map(([x,z,a,b,w])=>({r:w*.389,line:[[x,z],[a,b]] as [number,number][]})),
  {r:1.28,line:outline.map(([u,v])=>via(u,v))},
  {r:.841,line:outline.map(([,v])=>via(ringOffset(v)+4.378,v))},
  {r:1.363,line:[via(148.016,-15.661),via(148.016,14.514)]},
  {r:2.197,line:Array.from({length:15},(_,i)=>{const v=-24+i*3.743;return via(ringOffset(v)-8.877,v)})},
]
