import {random} from './campus'
import type {Section} from './construction'
import {shade} from './mesh'
import {athleticsSoil,bronze} from './athleticsGardenPlants'

// The dark red fans at the lamp are conspicuous against the buff
// masonry. Each blade has a folded ridge and a separate sunlit edge.
export function athleticsLeaves(s:Section){
  const rand=random(62527)
  const palette=['#492624','#5d3026','#693f31','#55342c','#4d482e','#333720']
  for(const [u,v,r,h] of bronze){
    const y=athleticsSoil(u,v)!
    const count=r>.8?45:28
    for(let j=0;j<count;j++){
      const age=j/count,angle=j*2.39996+rand()*.49,x=Math.cos(angle),z=Math.sin(angle)
      const reach=(.08+.85*age)*r*(.86+.21*rand()),rise=h*(1.036-.63*age**2)*(.847+.268*rand())
      const w=r*(.021+rand()*.026),twist=(rand()-.5)*.24*r
      const blade=(t:number,k:number)=>{
        const d=.069*age*r+reach*t**1.45
        const a=t*twist+k*w*(1-t**3)
        const b=rise*t*(1.173-t*.173)-Math.abs(k)*w*(1-t)*.475
        return s.at(u+d*x-z*a,y+b-.045,v+d*z+x*a)
      }
      const tint=palette[Math.floor(rand()*(r>.8?5:6))]
      for(const k of [-1,1]){
        for(const [a,b] of [[0,.42],[.42,.76]]){
          const p=blade(a,0),q=blade(b,0),c=blade(b,k),d=blade(a,k)
          s.g.quad(p,q,c,d,shade(tint,.647+a+.095*k))
          s.g.quad(d,c,q,p,shade(tint,.756+.85*a-.081*k))
        }
        const e=blade(.76,0),f=blade(.76,k),tip=blade(1,0)
        s.g.tri(e,f,tip,shade(tint,1.136+.157*k))
        s.g.tri(f,e,tip,shade(tint,1.32-.073*k))
      }
    }
  }
}
