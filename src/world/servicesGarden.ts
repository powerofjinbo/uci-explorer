import type {BankPlant} from './flowerBanks'
import {servicesGrid,plan} from './surveySites'
import {includes} from './plazaSite'
import {bedLip,bedSoil,eastBed,eastSoil,careerArm,careerCourt,porchGrades} from './servicesSite'
import {officeTurn,wing} from './servicesPlan'

// West name wall, the two paths around the counseling hedge, and the
// planted edge either side of the path to the Career Center.
export function servicesGarden(out:BankPlant[],rng:()=>number){
  function plant(u:number,v:number,w:number,d:number,h:number,flower:number,base?:number,
    yaw=0,hedge=false){
    if(base===undefined&&porchGrades.some(p=>includes(p.path,u,v)))return
    const [x,z]=plan(servicesGrid,u,v)
    out.push({x,z,w,d,top:h,low:true,base,light:.631+.288*rng(),flower,
      yaw:servicesGrid.angle+yaw+.155*(rng()-.5),hedge})
  }
  for(const [u,v,w,h] of [
    [-52.047,11.452,1.301,.841],[-52.374,12.281,1.481,1.628],
    [-52.05,13.212,1.583,2.293],[-51.279,12.827,.885,.685],
    [-50.427,11.854,.781,.344],[-48.083,10.694,.618,.205],
    [-47.415,10.565,.683,.294],
  ]){
    if(includes(bedLip,u,v))plant(u,v,w,w*.957,h,.036,bedSoil)
  }
  for(let i=0;i<6;i++){
    for(const k of [0,1]){
      const [u,v]=wing(-7.521+.742*k,-17.868+i*.765+.141*k)
      if(includes(eastBed,u,v))
        plant(u,v,1.012,.972,.72+.132*rng(),.013,eastSoil(u,v)-.03,officeTurn,true)
    }
  }
  for(let i=0;i<14;i++){
    const x=-6.105-.472*i,rngZ=-4.93-.343*rng()
    for(let j=0;j<3;j++){
      const v=rngZ-.739*j
      if(x< -10.688&&v< -5.27)continue
      if(!includes(careerCourt,x,v))plant(x,v,.767,.797,.478+.123*rng(),.372)
    }
  }
  for(let i=0;i<11;i++){
    const v=-5.121-.482*i
    const u=-2.354+Math.max(0,-v-6.67)*.361+.11*rng()
    if(!includes(careerArm,u,v))plant(u,v,.842,.872,.491+.126*rng(),.621)
    plant(u+.661,v+.214,1.187,.89,.394+.12*rng(),.526)
  }
  for(let i=0;i<6;i++){
    const v=-7.337-.559*i
    const u=-5.671+(-v-7.337)*.27
    plant(u,v,.801,.994,.403+.153*rng(),.287)
    plant(u-.656,v+.216,.838,.807,.486+.072*rng(),.103)
  }
  for(let i=0;i<6;i++)plant(-1.577+i*.584,-4.933+.134*i,.836,.773,.56+.167*rng(),.575)
}
