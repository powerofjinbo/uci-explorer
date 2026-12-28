import {bankLimit,parkBank,treeBed} from './bioStairNorth'
import {random} from './campus'
import type {BankPlant} from './flowerBanks'
import {mcgaughGrid as grid,plan} from './surveySites'
import {bioStairField as field,back,bay,crest,edge,planterA,planterB,turn} from './bioStairPlan'

// Keep the centre of the hillside lighter and sparser than either lip.
// Three separate bands of planting are visible from the lower flight.
export function bioStairPlants(plant:BankPlant[]){
  const rand=random(503501)
  function plantAt(u:number,v:number,w:number,d:number,top:number,light:number,
      style:'ivy'|'low'|'trim',angle=rand()*6.283){
    const base=field.level(u,v)
    if(base===undefined)return
    const [x,z]=plan(grid,u,v)
    plant.push({x,z,base,w,d,top,light:light*(.884+.21*rand()),flower:0,low:true,
      ivy:style==='ivy',hedge:style!=='ivy',trained:style==='trim',yaw:grid.angle+angle})
  }
  function hedge(a:number,b:number,k:number,width:number,height:number,light:number,along=false){
    const n=Math.ceil((b-a)/.946),size=(b-a)/n
    for(let j=0;j<n;j++){
      const x=a+size*(j+.5)
      plantAt(along?k:x,along?x:k,size*1.053,width*(.947+.087*rand()),
        height*(.966+.061*rand()),light,'trim',along?Math.PI/2:0)
    }
  }
  hedge(turn+.204,bay(2)-.163,(back+planterA)*.5,.817,.446,.56)
  hedge(-46.106,bay(4)-.169,(planterA+planterB)*.5,.861,.582,.6)
  hedge(-39.91,-36.85,-45.715,.795,.556,.624,true)
  hedge(-49.49,-36.883,-48.939,.867,.931,.598,true)
  for(let i=0;i<16;i++){
    const u=-45.067+(i%2)*.795+rand()*.138
    const v=-39.866+Math.floor(i/2)*.402
    plantAt(u,v,.832,.618,.27+.146*rand(),.654,'ivy')
  }
  for(let i=0;i<16;i++){
    const v=-49.459+.765*i
    if(v> -44&&rand()<.53)continue
    plantAt(-49.639+.203*rand(),v,.641,.713,.15+.217*rand(),.682,'ivy')
  }

  for(let i=0;i<20;i++){
    const v=-58.943+i*.783
    plantAt(crest-.542+rand()*.17,v,.996,1.042,.565+.174*rand(),.594,'low')
    plantAt(edge+.514+.145*rand(),v+.203,.781,.811,.231+.135*rand(),.583,'ivy')
  }
  for(let i=0;i<22;i++){
    const v=-59.297+i*.717
    // The bare bark in the stair photograph falls between two groups
    // of shrubs. The lowest stems turn down along the sloping curb.
    for(let j=0;j<3;j++){
      const u=-3.982+j*.763+(rand()-.5)*.338,t=v+rand()*.464
      if((t> -53&&t< -49.24&&j<2)||(t> -51.46&&t< -48.39&&j===2)||rand()<.188)continue
      plantAt(u,t,.766+.197*rand(),.674+.248*rand(),.282+.287*rand(),.622,j===1?'low':'ivy')
    }
  }
  for(let i=0;i<9;i++)for(let j=0;j<3;j++){
    const u=crest+.605+i*.954,v=-60.772+j*1.126+.294*rand()
    if(Math.abs(u-5.35)<.92&&v> -59.47)continue
    plantAt(u,v,1.318,1.252,.34+.259*rand(),.675,'ivy')
  }

  // Low border either side of the broad stair. The centre of the north
  // planter is comparatively open. The south bank fills the corner
  // between the terrace trees and the red lecture-hall paving.
  hedge(-4.969,8.201,-79.168,1.383,.778,.603)
  hedge(-86.855,-79.401,-4.541,1.156,.861,.612,true)
  for(let j=0;j<5;j++)for(let i=0;i<9;i++){
    if(rand()<.214||(j>=2&&j<4&&i>1&&i<5))continue
    const u=-3.351+1.304*i+rand()*.361,v=-86.403+1.309*j+rand()*.274
    plantAt(u,v,1.154+.412*rand(),1.083+.285*rand(),.246+.171*rand(),.692,'ivy')
  }
  for(let j=0;j<5;j++)for(let i=0;i<14;i++){
    const u=edge+.493+i*.913+(rand()-.5)*.267,v=-65.877+.84*j+(rand()-.5)*.193
    plantAt(u,v,.93+.248*rand(),.829+.254*rand(),.33+.251*rand(),.621,j===0||i===0?'low':'ivy')
  }
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const u=edge+.566+i*.917,v=-61.128+.739*j
    plantAt(u,v,1.097,1.111,.343+.173*rand(),.608,'ivy')
  }
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const u=treeBed.x+.551+i*1.105+rand()*.121,v=treeBed.a+.529+j*1.032+rand()*.131
    if((u+11.07)**2+(v+80.42)**2<1.057||rand()<.262)continue
    plantAt(u,v,1.061,1.063,.332+.31*rand(),.622,'low')
  }

  // The retaining wall on the park side carries a clipped hedge.
  // The tree and lower, irregular groundcover sit inside the curve.
  hedge(29.027,36.286,-56.796,.89,.862,.611)
  for(let k=1;k<parkBank.length;k++){
    const [u,v]=parkBank[k-1],[x,z]=parkBank[k]
    const d=Math.hypot(x-u,z-v),pieces=Math.ceil(d/1.074)
    for(let i=0;i<pieces;i++){
      const t=(i+.5)/pieces
      plantAt(u+(x-u)*t-.548,v+(z-v)*t+.091,d/pieces*1.109,.897,
        .824+.068*rand(),.636,'trim',Math.atan2(z-v,x-u))
    }
  }
  for(let j=0;j<8;j++){
    const v=-55.511+1.198*j
    for(let u=29.47;u<bankLimit(v)-1.455;u+=1.136){
      if((u-29.18)**2+(v+48.91)**2<1.38||rand()<.181)continue
      const size=1.1+.218*rand()
      plantAt(u+.26*rand(),v+.221*rand(),size,1.231,.254+.163*rand(),.662,'ivy')
    }
  }
}
