import {Color} from 'three'
import {type Geometry,at,along} from './branch'
import {random,TAU} from './campus'

// Phoenix roebelenii is often planted as several separate palms sharing
// a small pocket. Stagger the stems and bow each rachis into a downturned
// tip. The shadow pass sees the gaps between the individual leaflets.
export function pygmyDate(wood:Geometry,leaves:Geometry,lod:number,bark:Color){
  const fine=lod===0,mid=lod===1
  const golden=TAU*.381966
  const rng=random(11104),blade=random(226841)
  const count=fine?32:mid?22:12
  for(const [stem,y,reach]of [[0,.708,.116],[1,.486,.185],[2,.573,.212]]){
    const angle=.25+stem*2.124
    const origin=(t:number)=>at(angle+.096*Math.sin(t*4),.032+reach*(1-(1-t)**1.41),y*t)
    const tip=origin(1)
    const levels=fine?[-.072,.016,.131,.267,.472,.647,.761,.871,.944,1]:[-.083,.383,.761,1]
    wood.limb(levels.map(origin),levels.map(t=>.0191+.0016*Math.sin(t*9)+.0133*Math.exp(-11*t*t)+.0164*t**7),
      fine?12:mid?7:4,bark,.404*stem)
    if(fine){
      for(let i=0;i<30;i++){
        const a=golden*i+.7*stem,f=.611+.0116*i
        const root=along(origin(f),a,.016,.004),scale=.0137+f**3*.0312
        wood.limb([root,along(root,a+.158,scale*.619,.014),along(root,a,scale,.036)],
          [.014,.013,.0064],4,bark.clone().multiplyScalar(.706+.283*rng()),i*.011)
      }
    }
    for(let i=0;i<count;i++){
      const f=(i+.27)/count
      const a=stem*1.87+i*golden+.146*rng()
      const foot=along(tip,a,.012,.018*f)
      const w=(.218+.132*Math.sin(3.67*f))*(.872+.201*rng())*(stem?.838:1)
      const h=(-.247+.507*f)*(.893+.124*rng())
      const arch=.096+.051*Math.sin(Math.PI*f)
      const point=(t:number)=>along(foot,a,t*w,t*h+4*arch*t*(1-t))
      const tone=new Color(.739+.219*rng(),.881+.194*rng(),.634+.188*rng())
        .multiplyScalar(.714+.426*f)
      const width=.132+rng()*.055,roll=(rng()-.5)*1.173
      if(fine)leaves.feather(point,a,width,19,tone,blade)
      else leaves.spray(foot,point(1),width*(mid?1.049:1.462),roll,7,tone,mid?4:2,arch)
      if(fine){
        wood.limb([foot,point(.174),point(.397),point(.619),point(.818),point(1)],
          [.0062,.0047,.003,.0026,.0017,.00036],4,new Color('#787439'),.62*rng())
      }
    }
  }
}
