import {Color,Vector3} from 'three'
import {random,TAU} from './campus'
import {along,type Geometry} from './branch'

// Open, small-leaved trees in the arts courts. Much of the light passes
// between the five leaders. Keep those forks and the lean of the trunk
// in the same places even when the fine twigs leave the picture.
export function fineBranches(wood:Geometry,leaves:Geometry,lod:number,trunk:Color){
  const rng=random(7215),detail=random(11852),texture=random(1024)
  const tone=()=>new Color(.81+.24*texture(),.9+.21*texture(),.89+.25*texture())
  const limb=(row:Vector3[],widths:number[],n:number)=>
    wood.limb(row,widths,n,trunk.clone().multiplyScalar(.89+texture()*.23),texture())
  const root=new Vector3(-.01,-.04,.004),foot=new Vector3(0,.023,0)
  const knee=new Vector3(.017,.176,-.011),fork=new Vector3(.056,.34,-.019)
  const main=new Vector3(.064,.431,-.013)
  limb([root,foot,knee,fork,main],[.023,.016,.012,.0108,.0076],[12,7,5,4][lod])
  for(let i=0;i<7;i++){
    const a=i*TAU*.381966+.63
    const start=i%3===0?main:fork
    const spread=i<4?.316+rng()*.033:.154+rng()*.092
    const rise=(i<4?.634:.827)+.094*rng()-start.y
    const knee=along(start,a+.46,spread*.267,rise*.467)
    const joint=along(knee,a-.359,spread*.39,rise*.311)
    const end=along(joint,a,spread*.343,rise*.222)
    const t=.0048+.0016*rng()
    if(lod<2)limb([start,knee,joint,end],[t,t*.72,t*.39,t*.148],lod===0?7:4)
    else limb([start,knee,end],[t,t*.75,t*.217],3)
    for(let j=0;j<6;j++){
      const f=j/6,b=a+(j%2===0?-1:1)*(.45+1.42*rng())
      const base=f<.5?knee.clone().lerp(joint,f*2):joint.clone().lerp(end,(f-.5)*2)
      const tip=along(base,b,.063+.079*rng(),.073+rng()*.078)
      const turn=base.clone().lerp(tip,.59)
      turn.x+=.018*Math.sin(b)
      turn.y-=.023
      if(lod>1){
        if(j%2===0||lod===2){
          leaves.spray(base,along(tip,b,.054,.037),lod===2?.195:.29,b,10,tone(),1,0)
          if(lod===2)leaves.spray(turn,along(tip,b+.77,.061,.024),.143,b+1.39,19,tone(),1,0)
        }
        continue
      }
      if(lod===0)limb([base,turn,tip],[.0021,.0014,.00057],4)
      else limb([base,tip],[.0022,.00087],3)
      if(lod===1){
        for(let k=0;k<3;k++){
          const angle=b+(k-1)*1.4
          leaves.spray(turn,along(tip,angle,.078,.043),.111,angle,k===1?10:19,tone(),1,.008)
        }
        continue
      }
      for(let k=0;k<5;k++){
        const angle=b+2.4*k
        const pos=turn.clone().lerp(tip,.192*k)
        const bud=along(pos,angle,.042+.042*detail(),.109*detail()-.03)
        limb([pos,bud],[.00084,.00025],3)
        for(let m=0;m<3;m++){
          const from=pos.clone().lerp(bud,.338*m)
          const dest=along(bud,angle+m*2.367,.031+detail()*.037,.071*detail()-.033)
          leaves.spray(from,dest,.053+.037*detail(),detail()*TAU,m===2?2:19,tone(),2,.007)
        }
      }
    }
  }
}
