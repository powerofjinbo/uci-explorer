import type {BankPlant} from './flowerBanks'
import {cultureGrid,plan,type Axis} from './surveySites'
import {porchGrid,signX,signZ,signW} from './culturalSite'

// The planting is in the soil outside the seat walls. Keep the walk
// past the monument and both approaches to the entry free of foliage.
export function culturalGarden(out:BankPlant[],rng:()=>number){
  function bush(g:Axis,u:number,v:number,w:number,d:number,h:number,color:number,angle=0,hedge=false,gold=false){
    const [x,z]=plan(g,u,v)
    out.push({x,z,w,d,yaw:g.angle+angle+.09*rng(),low:true,top:h,flower:color,
      light:(gold?1.138:.706)+rng()*.326,hedge,gold})
  }
  // A lower, looser planting around the name monument, and a short
  // clipped hedge beneath the first opening. Preserve both paved arms.
  for(let i=0;i<5;i++){
    const v=signZ+signW*.5+.482+.569*i
    bush(porchGrid,signX-.023-.094*rng(),v,.713,.845,.231+.136*rng(),.746)
    bush(porchGrid,signX-.799-.188*rng(),v+.082,.896,.822,.175+.141*rng(),.813)
  }
  for(let i=0;i<6;i++){
    const x=-4.776+.342*i
    for(const v of [-11.832,-11.118])
      bush(porchGrid,x,v+.084*rng(),.901,.899,.773+.064*rng(),.012,0,true)
  }
  for(let i=0;i<10;i++){
    bush(porchGrid,-3.833+i*.594,-8.91-rng()*.173,.81,.953,.329+.121*rng(),.352)
  }
  // Low sprays of yellow flowers show through the straw-coloured
  // planting at the monument and spill down the sunny side of the walk.
  for(let i=0;i<8;i++){
    const x=-5.024+.376*(i%4)+.151*rng()
    bush(porchGrid,x,-9.527-.598*Math.floor(i/4)+.121*rng(),
      .818,.872,.355+.132*rng(),.786+.214*rng(),.32*i,false,true)
  }
  for(let i=0;i<6;i++){
    const z=signZ+1.572+.346*i
    bush(porchGrid,signX-.228-.388*rng(),z,.563,.681,.53+.161*rng(),.659+.334*rng(),i,false,true)
  }
  for(let i=0;i<18;i++){
    const u=.39+i*.887
    bush(porchGrid,u,-9.586-rng()*.312,1.207,1.391,.978+.497*rng(),.012,.088,true)
    if(i%2) bush(porchGrid,u-.192,-10.42-rng()*.072,1.294,1.139,.927+.397*rng(),.026,.054,true)
  }
  for(let j=0;j<7;j++){
    const x=-4.124-.415*rng()
    bush(porchGrid,x,j*.511-2.02,.865,.737,.494+.152*rng(),.337,.84)
  }
  for(let i=0;i<6;i++){
    const z=7.874+.937*i
    bush(cultureGrid,35.872,z,1.42,1.628,2.303+.354*rng(),.038,0,true)
    bush(cultureGrid,36.369,z+.169,1.027,1.362,1.392+.363*rng(),.127)
  }
  for(let j=0;j<7;j++)
    bush(cultureGrid,21.197+2.12*j,20.996,1.983,1.262,.646+rng()*.324,.182)
}
