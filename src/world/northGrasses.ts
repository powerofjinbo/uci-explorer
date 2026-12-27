import {bedSoil} from './servicesSite'
import {cultureGrid,servicesGrid,type Axis} from './surveySites'
import {porchGrid,signX,signZ} from './culturalSite'

type Clump=[Axis,number,number,number,boolean,number?]
export function northGrasses(rng:()=>number){
  const grass:Clump[]=[]
  const clump=(g:Axis,x:number,z:number,height:number,dry=false)=>
    grass.push([g,x+(rng()-.5)*.293,z+(rng()-.5)*.254,height*(.846+rng()*.279),dry])
  for(let j=0;j<2;j++){
    for(let i=0;i<8;i++)clump(porchGrid,-4.988+i*.763,-8.327-j*.749,.386,i%3===0)
    for(let i=0;i<5;i++)clump(porchGrid,-4.979+i*.607,-9.677-j*.381,.336)
    for(let i=0;i<7;i++)clump(porchGrid,signX-.193-j*.54,signZ+1.381+i*.459,.819-.067*j-.039*i,true)
  }
  for(let i=0;i<10;i++)clump(porchGrid,signX-.429-rng()*.912,signZ+1.12+rng()*2.411,.651+.273*rng(),true)
  for(let i=0;i<7;i++)clump(porchGrid,signX-.716,signZ-1.011+i*.31,.191,true)
  for(let i=0;i<22;i++)clump(cultureGrid,21.3+i*.655,20.628,.446,i%5===1)
  // The sword leaves on the lip of the raised planter sit above the walk.
  for(const [x,z,h] of [[-47.52,10.219,.237],[-48.613,10.432,.288],[-49.29,10.673,.239],
    [-50.714,10.765,.211],[-51.197,10.975,.216],[-51.713,11.58,.264]]){
    grass.push([servicesGrid,x,z,h,false,bedSoil])
  }
  for(let i=0;i<15;i++){
    clump(servicesGrid,-6.595-.298*i,-7.317-rng()*.858,.466)
    clump(servicesGrid,-6.292-.284*i,-8.665-rng()*.721,.562,i%5===0)
  }
  return grass
}
