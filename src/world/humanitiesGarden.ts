import type {Tree} from './campus'
import type {BankPlant} from './flowerBanks'
import {kriegerGrid,plan,type XY} from './surveySites'
import {kriegerBeds,kriegerTreeWell as well,kriegerSoil} from './kriegerSite'
import {clippedHedge} from './scienceGardens'
import {bedSpots,fillBed} from './gardenBeds'
import {humanitiesHallBeds,paving} from './humanitiesHallSite'

// The east end wall, upper deck and two short pieces of the north
// parapet were picked up as trees. Both orthophotos show the bare
// roof and paved apron. The southern group has six square pits: the
// extra peak over the southwest colonnade belongs to the first crown.
const roofPeaks=[[-51,-162],[-57.49,-155.42],[-72,-211],[-69,-204],[-121,-184]]
export function humanitiesTrees(trees:Tree[]){
  for(let i=trees.length-1;i>=0;i--){
    const t=trees[i],[x,z]=t
    if(x< -152||x> -42||z< -232||z> -141)continue
    if(roofPeaks.some(([a,b])=>x===a&&z===b)){
      trees.splice(i,1)
    }else if(x===-95.4&&z===-226.7){
      // One compact crown over the centre of the round seat wall.
      // Low returns occupy only the middle 2.8 m of its diameter.
      t.splice(0,t.length,...plan(kriegerGrid,well.u+.036,well.v-.053),
        3.928,'oak',4.371,3.908,kriegerGrid.angle,1,14,undefined,undefined,undefined)
    }
  }
}

export function kriegerGarden(plant:BankPlant[],rand:()=>number){
  const band=(line:XY[],width:number,h:number)=>
    clippedHedge(plant,rand,kriegerGrid,kriegerSoil,{line,width,h})
  band([[-37.329,2.356],[-37.329,12.94]],1.225,.987)
  band([[-37.329,-2.356],[-37.329,-7.395]],1.228,1.004)
  band([[-37.337,-7.413],[-40.53,-8.628],[-44.971,-10.682]],.908,.74)
  const wellLine:XY[]=Array.from({length:40},(_,i)=>{
    const a=i*Math.PI/20
    return [well.u+(well.inside-.048)*Math.cos(a),well.v+(well.inside-.048)*Math.sin(a)]
  })
  fillBed(plant,rand,kriegerGrid,wellLine,kriegerSoil,{h:.246,spacing:.873,
    light:.841,ivy:true,avoid:[[well.u,well.v]]})
  for(const {path,name} of kriegerBeds){
    const entry=name.startsWith('entry')
    const plaza=name==='plazaBank'||name==='parkBank'
    fillBed(plant,rand,kriegerGrid,path,(u,v)=>{
      // Leave a trim line behind the two front hedges and room for the
      // stairs, the service apron and the columns supporting the deck.
      if(entry&&(u< -36.356&&v> -8.734||v< -7.83&&v> -11.18&&u< -38))return
      if(!entry&&!plaza&&(Math.abs(v)<10.147&&u<35.641))return
      if(plaza&&v<10.227)return
      return kriegerSoil(u,v)
    },{h:plaza?.354:entry?.233:.321,spacing:plaza?1.081:1.246,
      ivy:!plaza,light:plaza?.653:.803,skip:plaza?.278:entry?.214:.32})
  }
}

const floor=(u:number,v:number)=>paving.level(u,v)
const wells=['seat ','flush ']
const oakStems:XY[]=[[-1.81,30.33],[2.36,30.5],[6.4,29.96],[12.53,30.53],[17.72,30.33]]
const northStems:XY[]=[[-2.32,12.99],[13.81,13.65],[18.93,14.11]]

// The freestanding benches surround open square tree holes. Keep the
// earth visible at each trunk and underneath the low round seats.
export function hallGarden(plant:BankPlant[],rand:()=>number){
  for(const {path,name} of humanitiesHallBeds){
    if(wells.some(s=>name.startsWith(s)))continue
    const rear=name.startsWith('rear'),east=name.startsWith('east')
    const slope=name==='west slope'||name==='garden shoulder'
    const low=name==='pines'||name==='plaza oaks'
    fillBed(plant,rand,kriegerGrid,path,floor,{
      avoid:oakStems,spacing:rear?.81:low?1.235:east?1.386:1.162,
      h:low?.271:slope?.536:east?.381:.405,
      ivy:low||east,skip:low?.28:east?.212:.07,light:low?.773:.678,
    })
  }
}

export function* plazaGrasses(rand:()=>number){
  // Long clumps on both sides of the sunken plaza. The soil in the
  // west garden rises over two metres in the space of a few strides.
  for(const b of [...kriegerBeds,...humanitiesHallBeds]){
    const north=b.name==='plazaBank',slope=b.name==='west slope'
    if(!north&&!slope&&b.name!=='plaza oaks')continue
    for(const {u,v,base,gap} of bedSpots(rand,b.path,north?kriegerSoil:floor,.853,
        slope?.561:.211,north?northStems:oakStems)){
      const size=(.473+rand()*.31)*Math.min(1,.561+gap*.571)
      yield {grid:kriegerGrid,u,v,base:base-.017,size,width:(gap+.122)/.801}
    }
  }
}
